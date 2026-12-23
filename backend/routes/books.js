const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');
const { serializeBook } = require('../utils/serialize');
const { validateBookFields, validateBorrower, validateDays } = require('../utils/validate');
const { computeDueDate, computeLateDays, computeFine } = require('../utils/fine');

const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET is public (borrower data is stripped); every write needs a valid token.
router.use((req, res, next) => (req.method === 'GET' ? optionalAuth : requireAuth)(req, res, next));

const badId = (id) => !mongoose.isValidObjectId(id);
const serverError = (res, err) => {
  console.error(err);
  return res.status(500).json({ message: 'Something went wrong on the server' });
};

// GET /api/books - list all books
router.get('/', async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.status(200).json(books.map((b) => serializeBook(b, req.isAdmin)));
  } catch (err) {
    serverError(res, err);
  }
});

// GET /api/books/:id
router.get('/:id', async (req, res) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ message: 'Invalid book id' });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.status(200).json(serializeBook(book, req.isAdmin));
  } catch (err) {
    serverError(res, err);
  }
});

// POST /api/books - add a book
router.post('/', async (req, res) => {
  try {
    const { errors, data } = validateBookFields(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });
    const book = await Book.create(data);
    res.status(201).json(serializeBook(book, req.isAdmin));
  } catch (err) {
    serverError(res, err);
  }
});

// PUT /api/books/:id - edit title, author, genre, year (borrower data untouched)
router.put('/:id', async (req, res) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ message: 'Invalid book id' });
    const { errors, data } = validateBookFields(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    Object.assign(book, data);
    await book.save();
    res.status(200).json(serializeBook(book, req.isAdmin));
  } catch (err) {
    serverError(res, err);
  }
});

// DELETE /api/books/:id - an issued book cannot be deleted
router.delete('/:id', async (req, res) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ message: 'Invalid book id' });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (!book.isAvailable) {
      return res.status(400).json({ message: 'Return the book before deleting it' });
    }
    await book.deleteOne();
    res.status(200).json({ message: 'Book deleted' });
  } catch (err) {
    serverError(res, err);
  }
});

const LIBRARY_NAME = 'Library Book Manager';

// Fine slip data, built from the book BEFORE it is extended or returned.
// Only produced when the book is late (late days >= 1).
function buildSlip(book, action, now) {
  const daysLate = computeLateDays(book.dueDate, now);
  if (daysLate < 1) return null;
  return {
    libraryName: LIBRARY_NAME,
    slipDate: now,
    title: book.title,
    borrowerName: book.borrowerName,
    borrowerPhone: book.borrowerPhone,
    issuedAt: book.issuedAt,
    dueDate: book.dueDate,
    daysLate,
    fine: computeFine(daysLate),
    action,
  };
}

// PATCH /api/books/:id/issue - lend an available book
router.patch('/:id/issue', async (req, res) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ message: 'Invalid book id' });
    const b = validateBorrower(req.body);
    const d = validateDays(req.body && req.body.days);
    const errors = [...b.errors, ...d.errors];
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (!book.isAvailable) return res.status(400).json({ message: 'Book is already issued' });
    const now = new Date();
    // issuedAt and dueDate are set by the server, never taken from the client.
    Object.assign(book, b.data, {
      isAvailable: false,
      issuedAt: now,
      dueDate: computeDueDate(now, d.days),
    });
    await book.save();
    res.status(200).json(serializeBook(book, true, now));
  } catch (err) {
    serverError(res, err);
  }
});

// PATCH /api/books/:id/extend - new loan period counted from today
router.patch('/:id/extend', async (req, res) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ message: 'Invalid book id' });
    const d = validateDays(req.body && req.body.days);
    if (d.errors.length) return res.status(400).json({ message: d.errors.join('. ') });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (book.isAvailable) return res.status(400).json({ message: 'Book is not issued' });
    const now = new Date();
    const slip = buildSlip(book, 'Extended', now);
    book.dueDate = computeDueDate(now, d.days);
    await book.save();
    res.status(200).json({ ...serializeBook(book, true, now), slip });
  } catch (err) {
    serverError(res, err);
  }
});

// PATCH /api/books/:id/return - book becomes available, borrower cleared
router.patch('/:id/return', async (req, res) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ message: 'Invalid book id' });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (book.isAvailable) return res.status(400).json({ message: 'Book is not issued' });
    const now = new Date();
    const slip = buildSlip(book, 'Returned', now);
    book.isAvailable = true;
    book.borrowerName = undefined;
    book.borrowerPhone = undefined;
    book.issuedAt = undefined;
    book.dueDate = undefined;
    await book.save();
    res.status(200).json({ ...serializeBook(book, true, now), slip });
  } catch (err) {
    serverError(res, err);
  }
});

// PATCH /api/books/:id/borrower - fix name/phone; due date does not change
router.patch('/:id/borrower', async (req, res) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ message: 'Invalid book id' });
    const b = validateBorrower(req.body);
    if (b.errors.length) return res.status(400).json({ message: b.errors.join('. ') });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (book.isAvailable) return res.status(400).json({ message: 'Book is not issued' });
    Object.assign(book, b.data);
    await book.save();
    res.status(200).json(serializeBook(book, req.isAdmin));
  } catch (err) {
    serverError(res, err);
  }
});


module.exports = router;
