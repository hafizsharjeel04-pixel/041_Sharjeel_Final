// Local / traditional hosting entry point. On Vercel the app is exported from api/index.js.
require('dotenv').config({ quiet: true });
const app = require('./app');
const connectDB = require('./db');

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set. Copy .env.example to .env and fill it in.');
    process.exit(1);
  }
  try {
    await connectDB();
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

if (require.main === module) start();

module.exports = app;
