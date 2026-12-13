const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const futureDate = (daysAhead = 14) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  date.setHours(19, 30, 0, 0);
  return date.toISOString();
};

const pastDate = () => {
  const date = new Date();
  date.setDate(date.getDate() - 2);
  return date.toISOString();
};

const registerAndLogin = async (app, overrides = {}) => {
  const payload = {
    name: 'Ava Chen',
    email: 'ava@example.com',
    password: 'SecurePass1',
    ...overrides,
  };
  await request(app).post('/api/auth/register').send(payload);
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: payload.email, password: payload.password });
  return { token: login.body.token, user: login.body.user, payload };
};

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

const createAdminDirectly = async (overrides = {}) => {
  const user = await User.create({
    name: 'Admin',
    email: 'admin@example.com',
    passwordHash: await User.hashPassword('AdminPass1'),
    role: 'admin',
    ...overrides,
  });
  const token = jwt.sign({ id: user._id.toString(), role: user.role }, JWT_SECRET, {
    expiresIn: '1h',
  });
  return { user, token };
};

const sampleEvent = (overrides = {}) => ({
  eventCode: 'LUM-001',
  name: 'Midnight Orchestra',
  venue: 'Lyceum Hall',
  category: 'concert',
  dateTime: futureDate(21),
  ticketPrice: 45,
  seatsAvailable: 120,
  ...overrides,
});

module.exports = {
  futureDate,
  pastDate,
  registerAndLogin,
  authHeader,
  createAdminDirectly,
  sampleEvent,
  JWT_SECRET,
};
