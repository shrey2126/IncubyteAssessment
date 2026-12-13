const User = require('../models/User');
const HttpError = require('../utils/httpError');
const { signToken } = require('../middleware/auth');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegister = ({ name, email, password }) => {
  if (!name || name.trim().length < 2) {
    throw new HttpError(400, 'Name must be at least 2 characters.');
  }
  if (!email || !EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, 'A valid email address is required.');
  }
  if (!password || password.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters.');
  }
};

const register = async ({ name, email, password, adminCode }) => {
  validateRegister({ name, email, password });

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new HttpError(409, 'An account with this email already exists.');
  }

  const isAdmin =
    process.env.ADMIN_SIGNUP_CODE && adminCode && adminCode === process.env.ADMIN_SIGNUP_CODE;

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash: await User.hashPassword(password),
    role: isAdmin ? 'admin' : 'user',
  });

  return { token: signToken(user), user: user.toPublic() };
};

const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new HttpError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await user.matchesPassword(password))) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  return { token: signToken(user), user: user.toPublic() };
};

module.exports = { register, login };
