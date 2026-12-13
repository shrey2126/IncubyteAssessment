require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');

const images = {
  concert: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbb8d1b?auto=format&fit=crop&w=1600&q=80',
  conference: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&q=80',
  sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba6851?auto=format&fit=crop&w=1600&q=80',
  theatre: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1600&q=80',
};

const daysFromNow = (days, hour = 19) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 30, 0, 0);
  return date;
};

const seed = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required');
  }
  await mongoose.connect(uri);
  await Promise.all([User.deleteMany({}), Event.deleteMany({})]);

  await User.create({
    name: 'Lumen Admin',
    email: 'admin@lumen.events',
    passwordHash: await User.hashPassword('AdminPass1'),
    role: 'admin',
  });

  await User.create({
    name: 'Ava Chen',
    email: 'ava@lumen.events',
    passwordHash: await User.hashPassword('SecurePass1'),
    role: 'user',
  });

  await Event.insertMany([
    {
      eventCode: 'LUM-ORCH',
      name: 'Midnight Orchestra',
      venue: 'Lyceum Hall, Lisbon',
      category: 'concert',
      dateTime: daysFromNow(12, 20),
      ticketPrice: 48,
      seatsAvailable: 86,
      description: 'A late programme of strings, brass and a single suspended piano.',
      imageUrl: images.concert,
    },
    {
      eventCode: 'LUM-JAZZ',
      name: 'Amber Room Jazz',
      venue: 'Blue Note Annex',
      category: 'concert',
      dateTime: daysFromNow(6, 21),
      ticketPrice: 32,
      seatsAvailable: 40,
      description: 'Small-room improvisation under honeyed lights.',
      imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a986?auto=format&fit=crop&w=1600&q=80',
    },
    {
      eventCode: 'LUM-TALK',
      name: 'Designing Quiet Cities',
      venue: 'Atlas Conference House',
      category: 'conference',
      dateTime: daysFromNow(18, 10),
      ticketPrice: 95,
      seatsAvailable: 200,
      description: 'Urbanists, acousticians and architects on making rooms people stay in.',
      imageUrl: images.conference,
    },
    {
      eventCode: 'LUM-DERBY',
      name: 'River Derby',
      venue: 'Eastbank Arena',
      category: 'sports',
      dateTime: daysFromNow(9, 17),
      ticketPrice: 28,
      seatsAvailable: 12,
      description: 'A tight pitch, a loud terrace, and ninety minutes of weather.',
      imageUrl: images.sports,
    },
    {
      eventCode: 'LUM-PLAY',
      name: 'The Paper Garden',
      venue: 'Orchid Theatre',
      category: 'theatre',
      dateTime: daysFromNow(21, 19),
      ticketPrice: 55,
      seatsAvailable: 0,
      description: 'A sold-out chamber play about two botanists and one invented flower.',
      imageUrl: images.theatre,
    },
    {
      eventCode: 'LUM-BALLET',
      name: 'Saltwater Ballet',
      venue: 'Harbour Pavilion',
      category: 'theatre',
      dateTime: daysFromNow(4, 19),
      ticketPrice: 72,
      seatsAvailable: 64,
      description: 'Contemporary ballet scored for tide tables and a string quartet.',
      imageUrl: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=1600&q=80',
    },
  ]);

  console.log('Seed complete.');
  console.log('Admin: admin@lumen.events / AdminPass1');
  console.log('User:  ava@lumen.events / SecurePass1');
  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
