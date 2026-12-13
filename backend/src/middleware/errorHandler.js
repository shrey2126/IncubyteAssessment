const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    if (field === 'eventCode') {
      return res.status(409).json({ message: 'Event code already exists.' });
    }
    if (field === 'email') {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return res.status(409).json({ message: `Duplicate value for ${field}.` });
  }

  const status = err.status || 500;
  const message = status === 500 ? 'Something went wrong.' : err.message;
  return res.status(status).json({ message });
};

module.exports = errorHandler;
