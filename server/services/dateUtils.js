/**
 * Shared Date Utilities — Phase 3A
 *
 * Timezone-aware helpers for day/week boundaries. Replaces duplicated
 * inline getDayRange / startOfDay / endOfDay across controllers.
 *
 * IMPORTANT: These functions currently use server-local time when no
 * timezone is provided. Phase 3B will add per-user timezone support
 * via the UserFitnessProfile.timezone field.
 */

/**
 * Get the start and end of a day (server-local time).
 * @param {Date|string} dateLike
 * @returns {{ start: Date, end: Date }}
 */
function getDayRange(dateLike) {
  const d = new Date(dateLike);
  const start = new Date(d);
  start.setHours(0, 0, 0, 0);
  const end = new Date(d);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

/**
 * Start of day (midnight).
 * @param {Date|string} d
 * @returns {Date}
 */
function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/**
 * End of day (23:59:59.999).
 * @param {Date|string} d
 * @returns {Date}
 */
function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

/**
 * Start of ISO week (Monday 00:00:00).
 * @param {Date|string} d
 * @returns {Date}
 */
function startOfWeekMonday(d) {
  const x = startOfDay(d);
  const day = x.getDay(); // 0=Sun … 6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  x.setDate(x.getDate() + diff);
  return x;
}

/**
 * ISO date key string "YYYY-MM-DD".
 * @param {Date|string} d
 * @returns {string}
 */
function dateKey(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString().slice(0, 10);
}

/**
 * Convert a date to a local "YYYY-MM-DD" string in a given IANA timezone.
 * Falls back to server-local when timezone is invalid or unavailable.
 *
 * @param {Date} date
 * @param {string} [timezone]
 * @returns {string}
 */
function toLocalDateString(date, timezone) {
  if (!timezone) return dateKey(date);
  try {
    // Intl.DateTimeFormat gives us the date parts in the target timezone
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
    return parts; // "YYYY-MM-DD" format from en-CA locale
  } catch {
    return dateKey(date);
  }
}

module.exports = {
  getDayRange,
  startOfDay,
  endOfDay,
  startOfWeekMonday,
  dateKey,
  toLocalDateString,
};
