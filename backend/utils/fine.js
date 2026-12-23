// All day maths use Pakistan time (Asia/Karachi, UTC+5, no DST) because
// Render servers run on UTC.
const KARACHI_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const FINE_PER_DAY = 50;

// Whole number of Karachi calendar days since 1970-01-01 for an instant.
function karachiDayNumber(date) {
  return Math.floor((new Date(date).getTime() + KARACHI_OFFSET_MS) / DAY_MS);
}

// Instant of 00:00:00 Karachi time on the given Karachi day number.
function karachiDayStart(dayNumber) {
  return new Date(dayNumber * DAY_MS - KARACHI_OFFSET_MS);
}

// Calendar year in Karachi.
function karachiYear(date = new Date()) {
  return new Date(new Date(date).getTime() + KARACHI_OFFSET_MS).getUTCFullYear();
}

// Due date = issue date + (days - 1); stored as the last millisecond of that
// Karachi day, so "due at the end of 25 Dec".
function computeDueDate(startDate, days) {
  const dueDay = karachiDayNumber(startDate) + (days - 1);
  return new Date(karachiDayStart(dueDay + 1).getTime() - 1);
}

// Late days = calendar days from the due date to today (Karachi); never negative.
function computeLateDays(dueDate, now = new Date()) {
  if (!dueDate) return 0;
  return Math.max(0, karachiDayNumber(now) - karachiDayNumber(dueDate));
}

function computeFine(daysLate) {
  return daysLate * FINE_PER_DAY;
}

module.exports = {
  FINE_PER_DAY,
  karachiDayNumber,
  karachiDayStart,
  karachiYear,
  computeDueDate,
  computeLateDays,
  computeFine,
};
