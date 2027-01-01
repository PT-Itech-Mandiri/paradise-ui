/** Days of the calendar of the phone, counted at midnight. Written with `Date` alone, so no date package is needed. */
export type WeekStart = "monday" | "sunday";
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
/** Made from year, month and number, so a night with a changed clock does not move a day. */
export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
/** The same number in the other month, or its last day when it is shorter. */
export function addMonths(d: Date, n: number) {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
}
export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();
export const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
/** Months counted from the year 0, to see which of two is later. */
export const monthNumber = (d: Date) => d.getFullYear() * 12 + d.getMonth();
/** Whole days from `b` to `a`. */
export const daysBetween = (a: Date, b: Date) =>
  Math.round(
    (Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) -
      Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) /
      86_400_000,
  );
export const startOfWeek = (d: Date, weekStart: WeekStart = "monday") =>
  addDays(startOfDay(d), -((d.getDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7));
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** The whole weeks that hold a month. */
export function monthWeeks(month: Date, weekStart: WeekStart = "monday") {
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const weeks: Date[][] = [];
  for (let day = startOfWeek(startOfMonth(month), weekStart); day <= last; day = addDays(day, 7))
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(day, i)));
  return weeks;
}
/** Where a key takes the day. `undefined` for any other key. */
export function moveDay(day: Date, key: string, weekStart: WeekStart, shift = false) {
  if (key === "ArrowLeft") return addDays(day, -1);
  if (key === "ArrowRight") return addDays(day, 1);
  if (key === "ArrowUp") return addDays(day, -7);
  if (key === "ArrowDown") return addDays(day, 7);
  if (key === "Home") return startOfWeek(day, weekStart);
  if (key === "End") return addDays(startOfWeek(day, weekStart), 6);
  if (key === "PageUp") return addMonths(day, shift ? -12 : -1);
  if (key === "PageDown") return addMonths(day, shift ? 12 : 1);
  return undefined;
}
/** A date as words, in British English unless another place is named. */
export const words = (d: Date, options: Intl.DateTimeFormatOptions, locale = "en-GB") =>
  d.toLocaleDateString(locale, options);
