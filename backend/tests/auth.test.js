const request = require('supertest');
const app = require('../src/app');

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('registers a new user and returns a token', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Ava Chen',
        email: 'ava@example.com',
        password: 'SecurePass1',
      });

      expect(response.status).toBe(201);
      expect(response.body.token).toEqual(expect.any(String));
      expect(response.body.user).toMatchObject({
        name: 'Ava Chen',
        email: 'ava@example.com',
        role: 'user',
      });
      expect(response.body.user.password).toBeUndefined();
      expect(response.body.user.passwordHash).toBeUndefined();
    });

    it('rejects duplicate emails', async () => {
      const payload = {
        name: 'Ava Chen',
        email: 'ava@example.com',
        password: 'SecurePass1',
      };
      await request(app).post('/api/auth/register').send(payload);
      const response = await request(app).post('/api/auth/register').send(payload);

      expect(response.status).toBe(409);
      expect(response.body.message).toMatch(/already/i);
    });

    it('rejects invalid payloads', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: 'short',
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toEqual(expect.any(String));
    });

    it('creates an admin when a valid signup code is provided', async () => {
      process.env.ADMIN_SIGNUP_CODE = 'secret-admin';
      const response = await request(app).post('/api/auth/register').send({
        name: 'Lumen Admin',
        email: 'admin@example.com',
        password: 'AdminPass1',
        adminCode: 'secret-admin',
      });

      expect(response.status).toBe(201);
      expect(response.body.user.role).toBe('admin');
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in with valid credentials', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Ava Chen',
        email: 'ava@example.com',
        password: 'SecurePass1',
      });

      const response = await request(app).post('/api/auth/login').send({
        email: 'ava@example.com',
        password: 'SecurePass1',
      });

      expect(response.status).toBe(200);
      expect(response.body.token).toEqual(expect.any(String));
      expect(response.body.user.email).toBe('ava@example.com');
    });

    it('rejects wrong passwords', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Ava Chen',
        email: 'ava@example.com',
        password: 'SecurePass1',
      });

      const response = await request(app).post('/api/auth/login').send({
        email: 'ava@example.com',
        password: 'WrongPass1',
      });

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/invalid/i);
    });
  });
});
