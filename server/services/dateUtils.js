/**
 * Shared Date Utilities — Phase 3A
 *
 * Timezone-aware helpers for day/week boundaries.
 * Enforces explicit IANA timezone usage and avoids UTC date-shifting bugs.
 */

/**
 * Convert a date to a local "YYYY-MM-DD" string in a given IANA timezone.
 *
 * @param {Date|string} date
 * @param {string} [timezone="UTC"]
 * @returns {string}
 */
function formatDateParts(d, timeZone) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(d);
  let year = "", month = "", day = "";
  for (const part of parts) {
    if (part.type === "year") year = part.value;
    if (part.type === "month") month = part.value;
    if (part.type === "day") day = part.value;
  }
  return `${year}-${month}-${day}`;
}

/**
 * Convert a date to a local "YYYY-MM-DD" string in a given IANA timezone using formatToParts.
 *
 * @param {Date|string} date
 * @param {string} [timezone="UTC"]
 * @returns {string}
 */
function toLocalDateString(date, timezone = "UTC") {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    return formatDateParts(d, timezone);
  } catch {
    // Fallback to UTC if timezone is invalid
    return formatDateParts(new Date(date), "UTC");
  }
}

/**
 * Legacy alias for toLocalDateString. Use toLocalDateString directly where possible.
 */
function dateKey(date, timezone = "UTC") {
  return toLocalDateString(date, timezone);
}

/**
 * Start of ISO week (Monday). Returns a YYYY-MM-DD string.
 * @param {Date|string} d
 * @param {string} timezone
 * @returns {string}
 */
function startOfWeekMondayStr(d, timezone = "UTC") {
  const localStr = toLocalDateString(d, timezone);
  if (!localStr) return null;
  // Parse as local noon to avoid timezone edge cases
  const localDate = new Date(`${localStr}T12:00:00`);
  const day = localDate.getDay(); // 0=Sun … 6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  localDate.setDate(localDate.getDate() + diff);
  
  // Format back to YYYY-MM-DD (don't pass timezone here as we are in local pseudo-time)
  const y = localDate.getFullYear();
  const m = String(localDate.getMonth() + 1).padStart(2, "0");
  const dd = String(localDate.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

/**
 * Start of ISO week (Monday) as a Date object.
 * @param {Date|string} d
 * @param {string} timezone
 * @returns {Date}
 */
function startOfWeekMonday(d, timezone = "UTC") {
  const mondayStr = startOfWeekMondayStr(d, timezone);
  return new Date(`${mondayStr}T00:00:00Z`); // or local if needed, but this matches legacy signature
}

/**
 * Get the start and end of a day in UTC based on a local date string.
 * This is useful for MongoDB queries.
 * @param {string} localDateStr "YYYY-MM-DD"
 * @returns {{ start: Date, end: Date }}
 */
function getDayRange(localDateStr) {
  // If we just need 00:00 to 23:59 of a day, we can use UTC as standard bounds
  // Wait, if it's for timezone-aware queries, we should use the timezone.
  // We'll keep the legacy behavior for now which assumes Date objects or strings,
  // but we should fix it if used.
  const d = new Date(localDateStr);
  const start = new Date(d);
  start.setHours(0, 0, 0, 0);
  const end = new Date(d);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

/**
 * Get the next upcoming Monday (or today if today is Monday) as a YYYY-MM-DD string.
 * Used as the plan startDate so plans always begin on a future Monday.
 *
 * Rules:
 *   Monday    → same date (0 days)
 *   Tuesday   → +6 days
 *   Wednesday → +5 days
 *   Thursday  → +4 days
 *   Friday    → +3 days
 *   Saturday  → +2 days
 *   Sunday    → +1 day
 *
 * @param {Date|string} d
 * @param {string} timezone
 * @returns {string} YYYY-MM-DD
 */
function nextMondayStr(d, timezone = "UTC") {
  const localStr = toLocalDateString(d, timezone);
  if (!localStr) return null;
  // Parse YYYY-MM-DD into components to avoid any UTC/local string-parse ambiguity
  const [year, month, dayOfMonth] = localStr.split("-").map(Number);
  // Explicit local-time construction (month is 0-based); noon avoids DST edge cases
  const localDate = new Date(year, month - 1, dayOfMonth, 12, 0, 0);
  const day = localDate.getDay(); // 0=Sun, 1=Mon … 6=Sat
  const daysUntilMonday = day === 1 ? 0 : (8 - day) % 7;
  localDate.setDate(localDate.getDate() + daysUntilMonday);
  const y = localDate.getFullYear();
  const m = String(localDate.getMonth() + 1).padStart(2, "0");
  const dd = String(localDate.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

module.exports = {
  getDayRange,
  startOfDay,
  endOfDay,
  startOfWeekMonday,
  startOfWeekMondayStr,
  nextMondayStr,
  dateKey,
  toLocalDateString,
};
