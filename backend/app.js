require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

const app = express();

// CORS: localhost dev + live Vercel domain(s) from FRONTEND_URL.
const allowedOrigins = [
  'http://localhost:5173',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean),
];
app.use(
  cors({
    origin(origin, cb) {
      // No Origin header = Postman / curl / server-to-server.
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
  })
);
app.use(express.json());

// Make sure the database is connected before any route runs (cached across invocations).
app.use(async (req, res, next) => {
  if (req.method === 'OPTIONS') return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    res.status(500).json({ message: 'Something went wrong on the server' });
  }
});

app.get('/', (req, res) => res.json({ message: 'Library Book Manager API is running' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', require('./routes/books'));

// Unknown route -> JSON 404
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Malformed JSON or any error that escaped a route
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

module.exports = app;
