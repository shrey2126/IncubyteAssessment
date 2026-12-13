const request = require('supertest');
const app = require('../src/app');
const {
  registerAndLogin,
  authHeader,
  createAdminDirectly,
  sampleEvent,
  pastDate,
} = require('./helpers');

const createEvent = async (overrides = {}) => {
  const { token } = await createAdminDirectly();
  const response = await request(app)
    .post('/api/events')
    .set(authHeader(token))
    .send(sampleEvent(overrides));
  return { adminToken: token, event: response.body.event };
};

describe('Bookings API', () => {
  it('books tickets, stores a booking record, and reduces seats', async () => {
    const { event } = await createEvent({ seatsAvailable: 10, ticketPrice: 40 });
    const { token, user } = await registerAndLogin(app);

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(token))
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({
      tickets: 2,
      totalPrice: 80,
      status: 'confirmed',
    });
    expect(response.body.booking.user).toBe(user.id);
    expect(response.body.booking.event).toBe(event.id);
    expect(response.body.booking.bookedAt).toEqual(expect.any(String));

    const listed = await request(app).get('/api/events').set(authHeader(token));
    expect(listed.body.events[0].seatsAvailable).toBe(8);
  });

  it('rejects non-positive or non-integer ticket counts without changing seats', async () => {
    const { event } = await createEvent({ seatsAvailable: 10 });
    const { token } = await registerAndLogin(app);

    const zero = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(token))
      .send({ tickets: 0 });
    const fraction = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(token))
      .send({ tickets: 1.5 });

    expect(zero.status).toBe(400);
    expect(fraction.status).toBe(400);

    const listed = await request(app).get('/api/events').set(authHeader(token));
    expect(listed.body.events[0].seatsAvailable).toBe(10);
  });

  it('rejects booking more tickets than seats available', async () => {
    const { event } = await createEvent({ seatsAvailable: 2 });
    const { token } = await registerAndLogin(app);

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(token))
      .send({ tickets: 3 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/seats/i);
  });

  it('rejects booking a past event', async () => {
    const { event } = await createEvent({
      eventCode: 'PAST-9',
      dateTime: pastDate(),
      seatsAvailable: 20,
    });
    const { token } = await registerAndLogin(app);

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(token))
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/past|started/i);
  });

  it('lets an admin add seats', async () => {
    const { adminToken, event } = await createEvent({ seatsAvailable: 10 });
    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(authHeader(adminToken))
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(60);
  });

  it('forbids non-admins from adding seats', async () => {
    const { event } = await createEvent();
    const { token } = await registerAndLogin(app);
    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(authHeader(token))
      .send({ seats: 10 });

    expect(response.status).toBe(403);
  });

  it('lists only the logged-in user bookings', async () => {
    const { event } = await createEvent();
    const first = await registerAndLogin(app, { email: 'one@example.com' });
    const second = await registerAndLogin(app, {
      name: 'Bea',
      email: 'two@example.com',
    });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(first.token))
      .send({ tickets: 1 });
    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(second.token))
      .send({ tickets: 2 });

    const mine = await request(app).get('/api/bookings/me').set(authHeader(first.token));
    expect(mine.status).toBe(200);
    expect(mine.body.bookings).toHaveLength(1);
    expect(mine.body.bookings[0].tickets).toBe(1);
  });

  it('cancels a booking, restores seats, and prevents a second cancel', async () => {
    const { event } = await createEvent({ seatsAvailable: 10 });
    const { token } = await registerAndLogin(app);

    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(token))
      .send({ tickets: 3 });

    const cancelled = await request(app)
      .post(`/api/bookings/${booked.body.booking.id}/cancel`)
      .set(authHeader(token));

    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.status).toBe('cancelled');

    const listed = await request(app).get('/api/events').set(authHeader(token));
    expect(listed.body.events[0].seatsAvailable).toBe(10);

    const again = await request(app)
      .post(`/api/bookings/${booked.body.booking.id}/cancel`)
      .set(authHeader(token));
    expect(again.status).toBe(400);
    expect(again.body.message).toMatch(/already/i);
  });

  it('does not let another user cancel a booking', async () => {
    const { event } = await createEvent();
    const owner = await registerAndLogin(app, { email: 'owner@example.com' });
    const other = await registerAndLogin(app, {
      name: 'Other',
      email: 'other@example.com',
    });

    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set(authHeader(owner.token))
      .send({ tickets: 1 });

    const response = await request(app)
      .post(`/api/bookings/${booked.body.booking.id}/cancel`)
      .set(authHeader(other.token));

    expect(response.status).toBe(403);
  });
});
