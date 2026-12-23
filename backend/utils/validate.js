const { GENRES, NAME_RE, PHONE_RE } = require('../models/Book');
const { karachiYear } = require('./fine');

// Accepts a number or a numeric string; rejects '', null, booleans, decimals.
function toWholeNumber(value) {
  if (typeof value === 'number') return Number.isInteger(value) ? value : NaN;
  if (typeof value === 'string' && /^\s*-?\d+\s*$/.test(value)) return Number(value);
  return NaN;
}

const isText = (v) => typeof v === 'string' && v.trim().length > 0;

// Returns { errors: [..], data: {title, author, genre, publishedYear} }
function validateBookFields(body = {}) {
  const errors = [];
  if (!isText(body.title)) errors.push('Title is required');
  if (!isText(body.author)) errors.push('Author is required');
  if (!GENRES.includes(body.genre)) errors.push(`Genre must be one of: ${GENRES.join(', ')}`);
  const year = toWholeNumber(body.publishedYear);
  if (Number.isNaN(year) || year < 1000 || year > karachiYear()) {
    errors.push('Published year must be a whole number from 1000 to the current year');
  }
  return {
    errors,
    data: {
      title: isText(body.title) ? body.title.trim() : '',
      author: isText(body.author) ? body.author.trim() : '',
      genre: body.genre,
      publishedYear: year,
    },
  };
}

// Borrower name + phone (used by issue and edit-borrower).
function validateBorrower(body = {}) {
  const errors = [];
  const name = typeof body.borrowerName === 'string' ? body.borrowerName.trim() : '';
  const phone = typeof body.borrowerPhone === 'string' ? body.borrowerPhone.trim() : '';
  if (!name) errors.push('Borrower name is required');
  else if (!NAME_RE.test(name)) errors.push('Borrower name must be 2-50 letters and spaces');
  if (!phone) errors.push('Borrower phone is required');
  else if (!PHONE_RE.test(phone)) {
    errors.push('Phone must be a Pakistani mobile: 03 followed by 9 digits');
  }
  return { errors, data: { borrowerName: name, borrowerPhone: phone } };
}

// Loan period 1-14 whole days.
function validateDays(value) {
  const days = toWholeNumber(value);
  if (Number.isNaN(days) || days < 1 || days > 14) {
    return { errors: ['Days must be a whole number from 1 to 14'], days: NaN };
  }
  return { errors: [], days };
}

module.exports = { validateBookFields, validateBorrower, validateDays };
