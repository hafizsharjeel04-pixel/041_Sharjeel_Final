// Adds 8 sample books across all 5 genres: 2 issued, 1 of them late.
// WARNING: deletes every existing book first. Usage: npm run seed
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Book = require('../models/Book');
const { computeDueDate } = require('../utils/fine');

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY);

const books = [
  { title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', publishedYear: 1988 },
  { title: 'Things Fall Apart', author: 'Chinua Achebe', genre: 'Fiction', publishedYear: 1958 },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', genre: 'Science', publishedYear: 1988 },
  { title: 'Cosmos', author: 'Carl Sagan', genre: 'Science', publishedYear: 1980 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'History', publishedYear: 2011 },
  { title: 'Clean Code', author: 'Robert C. Martin', genre: 'Technology', publishedYear: 2008 },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', genre: 'Technology', publishedYear: 1999 },
  { title: 'Atomic Habits', author: 'James Clear', genre: 'Other', publishedYear: 2018 },
];

// Late: issued 5 days ago for 3 days -> due 3 days ago -> 3 days late, Rs 150.
const lateIssue = daysAgo(5);
books[0].isAvailable = false;
Object.assign(books[0], {
  borrowerName: 'Ayesha Khan',
  borrowerPhone: '03001234567',
  issuedAt: lateIssue,
  dueDate: computeDueDate(lateIssue, 3),
});
// On time: issued today for 7 days.
const now = new Date();
books[5].isAvailable = false;
Object.assign(books[5], {
  borrowerName: 'Bilal Ahmed',
  borrowerPhone: '03219876543',
  issuedAt: now,
  dueDate: computeDueDate(now, 7),
});

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Book.deleteMany({});
    await Book.insertMany(books);
    console.log(`Seeded ${books.length} books (2 issued, 1 late).`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
