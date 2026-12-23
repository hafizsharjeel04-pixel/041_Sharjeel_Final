const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');
const { serializeBook } = require('../utils/serialize');
const { validateBookFields } = require('../utils/validate');

const router = express.Router();

const badId = (id) => !mongoose.isValidObjectId(id);
const serverError = (res, err) => {
  console.error(err);
  return res.status(500).json({ message: 'Something went wrong on the server' });
};

// GET /api/books - list all books
router.get('/', async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.status(200).json(books.map((b) => serializeBook(b)));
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
    res.status(200).json(serializeBook(book));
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
    res.status(201).json(serializeBook(book));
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
    res.status(200).json(serializeBook(book));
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

// ROUTES-ISSUE

module.exports = router;
