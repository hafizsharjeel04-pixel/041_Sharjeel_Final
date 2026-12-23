const mongoose = require('mongoose');
const { karachiYear } = require('../utils/fine');

const GENRES = ['Fiction', 'Science', 'History', 'Technology', 'Other'];
const NAME_RE = /^[A-Za-z ]{2,50}$/;
const PHONE_RE = /^03\d{9}$/;

const whenIssued = function () {
  return this.isAvailable === false;
};

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      validate: { validator: (v) => v.trim().length > 0, message: 'Title is required' },
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      validate: { validator: (v) => v.trim().length > 0, message: 'Author is required' },
    },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      enum: { values: GENRES, message: `Genre must be one of: ${GENRES.join(', ')}` },
    },
    publishedYear: {
      type: Number,
      required: [true, 'Published year is required'],
      validate: {
        validator: (v) => Number.isInteger(v) && v >= 1000 && v <= karachiYear(),
        message: 'Published year must be a whole number from 1000 to the current year',
      },
    },
    isAvailable: { type: Boolean, required: true, default: true },
    borrowerName: {
      type: String,
      trim: true,
      required: [whenIssued, 'Borrower name is required'],
      validate: {
        validator: (v) => v == null || v === '' || NAME_RE.test(v),
        message: 'Borrower name must be 2-50 letters and spaces',
      },
    },
    borrowerPhone: {
      type: String,
      trim: true,
      required: [whenIssued, 'Borrower phone is required'],
      validate: {
        validator: (v) => v == null || v === '' || PHONE_RE.test(v),
        message: 'Phone must be a Pakistani mobile: 03 followed by 9 digits',
      },
    },
    issuedAt: { type: Date, required: [whenIssued, 'issuedAt is required'] },
    dueDate: { type: Date, required: [whenIssued, 'dueDate is required'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);
module.exports.GENRES = GENRES;
module.exports.NAME_RE = NAME_RE;
module.exports.PHONE_RE = PHONE_RE;
