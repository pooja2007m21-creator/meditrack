// Reminder logic. Labels are calculated here; only Pending/Taken is stored in the database.

// A pending medicine counts as "Due Now" for this many minutes after its scheduled time.
// After that it becomes "Missed".
export const DUE_WINDOW_MINUTES = 60;

export const FILTER_OPTIONS = ["All", "Due Now", "Upcoming", "Missed", "Taken"];

const pad = (n) => String(n).padStart(2, "0");

// Today's date in the user's LOCAL time as "YYYY-MM-DD"
export function getTodayString(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// The backend sends dates like "2026-12-16T00:00:00.000Z"; the first 10 characters are the date we saved.
export function getDateString(medicine) {
  return String(medicine.date).slice(0, 10);
}

// Full local date + time of the schedule (date AND time, not just hours and minutes)
export function getScheduledDate(medicine) {
  const [year, month, day] = getDateString(medicine).split("-").map(Number);
  const [hour, minute] = medicine.time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute);
}

export function getReminderStatus(medicine, now = new Date()) {
  if (medicine.status === "Taken") return "Taken"; // Taken always wins

  const minutesSinceSchedule = (now - getScheduledDate(medicine)) / 60000;

  if (minutesSinceSchedule < 0) return "Upcoming";
  if (minutesSinceSchedule <= DUE_WINDOW_MINUTES) return "Due Now";
  return "Missed";
}

// "Due Now" -> "due-now" (used for CSS class names)
export function statusSlug(label) {
  return label.toLowerCase().replace(/\s+/g, "-");
}

export function sortByTime(list) {
  return [...list].sort((a, b) => getScheduledDate(a) - getScheduledDate(b));
}

// ---------- helpers for the dashboard / list pages ----------

// [{ medicine, label }, ...]
export function labelMedicines(list, now = new Date()) {
  return list.map((medicine) => ({ medicine, label: getReminderStatus(medicine, now) }));
}

export function countByLabel(items) {
  const counts = { All: items.length, "Due Now": 0, Upcoming: 0, Missed: 0, Taken: 0 };
  items.forEach((item) => {
    counts[item.label] += 1;
  });
  return counts;
}

// Filter by status chip and by search text (name, dosage or notes)
export function searchAndFilter(items, search, filter) {
  const text = search.trim().toLowerCase();
  return items.filter(({ medicine, label }) => {
    if (filter !== "All" && label !== filter) return false;
    if (!text) return true;
    return [medicine.medicineName, medicine.dosage, medicine.notes]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(text));
  });
}

export const SORT_OPTIONS_TODAY = [
  { value: "time-asc", label: "Time (earliest first)" },
  { value: "time-desc", label: "Time (latest first)" },
  { value: "name-asc", label: "Name (A-Z)" },
];

export const SORT_OPTIONS_ALL = [
  { value: "date-desc", label: "Date (newest first)" },
  { value: "date-asc", label: "Date (oldest first)" },
  { value: "name-asc", label: "Name (A-Z)" },
  { value: "name-desc", label: "Name (Z-A)" },
];

export function sortItems(items, sortKey) {
  const list = [...items];
  const byName = (a, b) =>
    a.medicine.medicineName.localeCompare(b.medicine.medicineName, undefined, { sensitivity: "base" });
  const byTime = (a, b) => getScheduledDate(a.medicine) - getScheduledDate(b.medicine);

  switch (sortKey) {
    case "time-desc":
    case "date-desc":
      return list.sort((a, b) => byTime(b, a));
    case "name-asc":
      return list.sort(byName);
    case "name-desc":
      return list.sort((a, b) => byName(b, a));
    default: // "time-asc", "date-asc"
      return list.sort(byTime);
  }
}

// ---------- text formatting ----------

export function formatTime(time) {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${pad(m)} ${suffix}`;
}

export function formatDate(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function humanize(minutes) {
  const total = Math.abs(Math.round(minutes));
  if (total < 1) return "less than a minute";
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours < 24) return rest ? `${hours}h ${rest}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""}`;
}

// Short helper text shown on cards, e.g. "In 25 min", "Due 10 min ago", "Missed 2h 5m ago"
export function describeTiming(medicine, label, now = new Date()) {
  if (label === "Taken") return "Completed";
  const minutesAhead = (getScheduledDate(medicine) - now) / 60000;
  if (label === "Upcoming") return `In ${humanize(minutesAhead)}`;
  if (label === "Due Now") {
    return Math.round(-minutesAhead) < 1 ? "Due right now" : `Due ${humanize(minutesAhead)} ago`;
  }
  return `Missed ${humanize(minutesAhead)} ago`;
}
