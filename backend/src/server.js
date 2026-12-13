require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is required. Copy .env.example to .env and set a MongoDB connection string.');
  process.exit(1);
}

const start = async () => {
  await mongoose.connect(MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`Lumen API listening on port ${PORT}`);
  });
};

start().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
