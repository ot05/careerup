// Helpers to display dates and times in English, used by several pages.

// Turns the strings sent by Laravel into Date objects.
// "2027-01-15" is read as a local date (not UTC) so the day never shifts,
// and "2026-12-13 16:00:11" gets a "T" so every browser can read it.
function toDate(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(value + "T00:00:00");
  }
  return new Date(String(value).replace(" ", "T"));
}

// "15 Jan 2027"
export function formatDate(value) {
  if (!value) return "Not specified";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// "14:00:00" becomes "14:00"
export function formatTime(value) {
  return value ? value.slice(0, 5) : "";
}

// "Fri 15 Jan 2027 · 14:00 – 15:00"
export function formatTimeSlot(timeSlot) {
  if (!timeSlot) return "Time not set";
  const date = toDate(timeSlot.slot_date);
  const day = date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  return `${day} · ${formatTime(timeSlot.start_time)} – ${formatTime(timeSlot.end_time)}`;
}

// Day number and short month of a date, for the date blocks of the interview lists
export function dayAndMonth(value) {
  const date = toDate(value);
  return {
    day: date.toLocaleDateString("en-GB", { day: "numeric" }),
    month: date.toLocaleDateString("en-GB", { month: "short" }),
  };
}

// "Posted today", "Posted 3 days ago"...
export function formatPosted(value) {
  const date = toDate(value);
  const days = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  if (days < 30) return `Posted ${days} days ago`;
  return `Posted on ${formatDate(value)}`;
}
