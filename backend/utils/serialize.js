const { computeLateDays, computeFine } = require('./fine');

// Turns a Mongoose book into the JSON the API returns.
// daysLate and fine are never stored; they are calculated on every request.
const PRIVATE_FIELDS = ['borrowerName', 'borrowerPhone', 'issuedAt', 'dueDate', 'daysLate', 'fine'];

// Visitors (isAdmin = false) never receive borrower data: it is removed here, on the server.
function serializeBook(book, isAdmin = false, now = new Date()) {
  const obj = typeof book.toObject === 'function' ? book.toObject() : { ...book };
  delete obj.__v;
  const daysLate = obj.isAvailable ? 0 : computeLateDays(obj.dueDate, now);
  obj.daysLate = daysLate;
  obj.fine = computeFine(daysLate);
  if (!isAdmin) PRIVATE_FIELDS.forEach((f) => delete obj[f]);
  return obj;
}

module.exports = { serializeBook };
