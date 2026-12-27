/**
 * Explain a 5-field cron expression in plain English and compute its next
 * run time. Supports star, lists (1,15), ranges (1-5) and steps (every 15)
 * for minute, hour, day-of-month, month and day-of-week. No dependencies.
 *
 * Usage:
 *   explainCron("0 9 * * 1-5");
 *   // "At 09:00, Monday through Friday"
 *   nextCronRun(every15Minutes, new Date());
 *   // Date of the next quarter-hour boundary
 */
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

function parseField(field, min, max) {
  const values = new Set();
  for (const part of field.split(",")) {
    const [range, stepRaw] = part.split("/");
    const step = stepRaw ? Number(stepRaw) : 1;
    let lo = min, hi = max;
    if (range !== "*") {
      const [a, b] = range.split("-").map(Number);
      lo = a;
      hi = b ?? a;
    }
    if (!Number.isInteger(step) || step < 1 || Number.isNaN(lo) || Number.isNaN(hi)) {
      throw new Error(`Invalid cron field: ${field}`);
    }
    for (let v = lo; v <= hi; v += step) {
      if (v < min || v > max) throw new Error(`Cron value out of range: ${v}`);
      values.add(v);
    }
  }
  return values;
}

function parseCron(expr) {
  const fields = String(expr).trim().split(/\s+/);
  if (fields.length !== 5) throw new Error("Cron expression must have 5 fields");
  return {
    minute: parseField(fields[0], 0, 59),
    hour: parseField(fields[1], 0, 23),
    dayOfMonth: parseField(fields[2], 1, 31),
    month: parseField(fields[3], 1, 12),
    dayOfWeek: parseField(fields[4], 0, 7),
    raw: fields,
  };
}

export function explainCron(expr) {
  const c = parseCron(expr);
  const [minF, hourF, domF, monthF, dowF] = c.raw;
  const parts = [];

  if (minF.startsWith("*/") && hourF === "*") parts.push(`Every ${minF.slice(2)} minutes`);
  else if (c.minute.size === 1 && c.hour.size === 1) {
    const hh = String([...c.hour][0]).padStart(2, "0");
    const mm = String([...c.minute][0]).padStart(2, "0");
    parts.push(`At ${hh}:${mm}`);
  } else parts.push(`At minute ${minF} of hour ${hourF}`);

  if (dowF !== "*") {
    const days = [...c.dayOfWeek].map((d) => DAYS[d % 7]);
    parts.push(days.length > 1 && dowF.includes("-")
      ? `${days[0]} through ${days[days.length - 1]}`
      : `on ${days.join(", ")}`);
  }
  if (domF !== "*") parts.push(`on day ${domF} of the month`);
  if (monthF !== "*") {
    parts.push(`in ${[...c.month].map((m) => MONTHS[m - 1]).join(", ")}`);
  }
  if (dowF === "*" && domF === "*" && monthF === "*") parts.push("every day");
  return parts.join(", ");
}

export function nextCronRun(expr, from = new Date()) {
  const c = parseCron(expr);
  const date = new Date(from);
  date.setSeconds(0, 0);
  date.setMinutes(date.getMinutes() + 1);

  // Brute force minute-by-minute; worst case about a year of iterations.
  for (let i = 0; i < 366 * 24 * 60; i += 1) {
    const dow = date.getDay();
    const domMatch = c.dayOfMonth.has(date.getDate());
    const dowMatch = c.dayOfWeek.has(dow) || (dow === 0 && c.dayOfWeek.has(7));
    // Standard cron: when both day fields are restricted, either may match.
    const dayMatch = c.raw[2] !== "*" && c.raw[4] !== "*"
      ? domMatch || dowMatch
      : domMatch && dowMatch;
    if (
      c.minute.has(date.getMinutes()) &&
      c.hour.has(date.getHours()) &&
      c.month.has(date.getMonth() + 1) &&
      dayMatch
    ) return date;
    date.setMinutes(date.getMinutes() + 1);
  }
  throw new Error("No run found within a year");
}
