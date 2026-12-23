const { computeLateDays, computeFine } = require('./fine');

// Turns a Mongoose book into the JSON the API returns.
// daysLate and fine are never stored; they are calculated on every request.
function serializeBook(book, now = new Date()) {
  const obj = typeof book.toObject === 'function' ? book.toObject() : { ...book };
  delete obj.__v;
  const daysLate = obj.isAvailable ? 0 : computeLateDays(obj.dueDate, now);
  obj.daysLate = daysLate;
  obj.fine = computeFine(daysLate);
  return obj;
}

module.exports = { serializeBook };
