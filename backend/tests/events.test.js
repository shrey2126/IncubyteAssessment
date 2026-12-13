const request = require('supertest');
const app = require('../src/app');
const {
  registerAndLogin,
  authHeader,
  createAdminDirectly,
  sampleEvent,
  futureDate,
} = require('./helpers');

describe('Events API', () => {
  it('rejects unauthenticated access', async () => {
    const response = await request(app).get('/api/events');
    expect(response.status).toBe(401);
  });

  it('lets an admin create an event', async () => {
    const { token } = await createAdminDirectly();
    const response = await request(app)
      .post('/api/events')
      .set(authHeader(token))
      .send(sampleEvent());

    expect(response.status).toBe(201);
    expect(response.body.event).toMatchObject({
      eventCode: 'LUM-001',
      name: 'Midnight Orchestra',
      venue: 'Lyceum Hall',
      category: 'concert',
      ticketPrice: 45,
      seatsAvailable: 120,
    });
    expect(response.body.event.id).toEqual(expect.any(String));
  });

  it('forbids non-admins from creating events', async () => {
    const { token } = await registerAndLogin(app);
    const response = await request(app)
      .post('/api/events')
      .set(authHeader(token))
      .send(sampleEvent());

    expect(response.status).toBe(403);
  });

  it('rejects a duplicate event code', async () => {
    const { token } = await createAdminDirectly();
    await request(app).post('/api/events').set(authHeader(token)).send(sampleEvent());
    const response = await request(app)
      .post('/api/events')
      .set(authHeader(token))
      .send(sampleEvent({ name: 'Other Show' }));

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/event code/i);
  });

  it('lists only upcoming events', async () => {
    const { token: adminToken } = await createAdminDirectly();
    await request(app)
      .post('/api/events')
      .set(authHeader(adminToken))
      .send(sampleEvent({ eventCode: 'FUT-1', dateTime: futureDate(10) }));
    await request(app)
      .post('/api/events')
      .set(authHeader(adminToken))
      .send(
        sampleEvent({
          eventCode: 'PAST-1',
          name: 'Yesterday',
          dateTime: new Date(Date.now() - 86400000).toISOString(),
        })
      );

    const { token } = await registerAndLogin(app);
    const response = await request(app).get('/api/events').set(authHeader(token));

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe('FUT-1');
  });

  it('searches events by name, venue, category, date and price range', async () => {
    const { token: adminToken } = await createAdminDirectly();
    await request(app)
      .post('/api/events')
      .set(authHeader(adminToken))
      .send(
        sampleEvent({
          eventCode: 'CON-1',
          name: 'Jazz Night',
          venue: 'Blue Note',
          category: 'concert',
          ticketPrice: 30,
          dateTime: futureDate(5),
        })
      );
    await request(app)
      .post('/api/events')
      .set(authHeader(adminToken))
      .send(
        sampleEvent({
          eventCode: 'SPT-1',
          name: 'City Derby',
          venue: 'Arena',
          category: 'sports',
          ticketPrice: 80,
          dateTime: futureDate(20),
        })
      );

    const { token } = await registerAndLogin(app);
    const byName = await request(app)
      .get('/api/events/search')
      .query({ name: 'jazz' })
      .set(authHeader(token));
    const byVenue = await request(app)
      .get('/api/events/search')
      .query({ venue: 'arena' })
      .set(authHeader(token));
    const byCategory = await request(app)
      .get('/api/events/search')
      .query({ category: 'sports' })
      .set(authHeader(token));
    const byPrice = await request(app)
      .get('/api/events/search')
      .query({ minPrice: 20, maxPrice: 40 })
      .set(authHeader(token));
    const byDate = await request(app)
      .get('/api/events/search')
      .query({ dateFrom: futureDate(15), dateTo: futureDate(25) })
      .set(authHeader(token));

    expect(byName.body.events.map((e) => e.eventCode)).toEqual(['CON-1']);
    expect(byVenue.body.events.map((e) => e.eventCode)).toEqual(['SPT-1']);
    expect(byCategory.body.events.map((e) => e.eventCode)).toEqual(['SPT-1']);
    expect(byPrice.body.events.map((e) => e.eventCode)).toEqual(['CON-1']);
    expect(byDate.body.events.map((e) => e.eventCode)).toEqual(['SPT-1']);
  });

  it('lets an admin update an event and rejects duplicate codes on update', async () => {
    const { token } = await createAdminDirectly();
    const first = await request(app)
      .post('/api/events')
      .set(authHeader(token))
      .send(sampleEvent({ eventCode: 'AAA-1' }));
    await request(app)
      .post('/api/events')
      .set(authHeader(token))
      .send(sampleEvent({ eventCode: 'BBB-1', name: 'Second' }));

    const updated = await request(app)
      .put(`/api/events/${first.body.event.id}`)
      .set(authHeader(token))
      .send({ name: 'Renamed Orchestra', ticketPrice: 55 });

    expect(updated.status).toBe(200);
    expect(updated.body.event.name).toBe('Renamed Orchestra');
    expect(updated.body.event.ticketPrice).toBe(55);

    const clash = await request(app)
      .put(`/api/events/${first.body.event.id}`)
      .set(authHeader(token))
      .send({ eventCode: 'BBB-1' });

    expect(clash.status).toBe(409);
  });

  it('lets an admin delete an event', async () => {
    const { token } = await createAdminDirectly();
    const created = await request(app)
      .post('/api/events')
      .set(authHeader(token))
      .send(sampleEvent());

    const deleted = await request(app)
      .delete(`/api/events/${created.body.event.id}`)
      .set(authHeader(token));

    expect(deleted.status).toBe(200);
    const list = await request(app).get('/api/events').set(authHeader(token));
    expect(list.body.events).toHaveLength(0);
  });
});
