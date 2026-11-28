import { addDays } from "./time";

/** A check-in and check-out pair of "YYYY-MM-DD" dates; "" while not picked. */
export type DateRange = { start: string; end: string };

/** Day of the week of a "YYYY-MM-DD" date: 0 is Sunday. */
export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

/** "YYYY-MM" moved by whole months. */
export function shiftMonth(month: string, delta: number): string {
  const [year, index] = month.split("-").map(Number) as [number, number];
  const d = new Date(Date.UTC(year, index - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

/**
 * The 42 days (six full weeks) shown for a month, starting on `weekStart` (0 Sunday,
 * 1 Monday). Always six rows, so the calendar keeps its height between months.
 */
export function monthGrid(month: string, weekStart: 0 | 1): { date: string; inMonth: boolean }[] {
  const first = `${month}-01`;
  const lead = (weekdayOf(first) - weekStart + 7) % 7;
  const start = addDays(first, -lead);
  return Array.from({ length: 42 }, (_, i) => {
    const date = addDays(start, i);
    return { date, inMonth: date.startsWith(month) };
  });
}

/**
 * Next range after the host taps a day: the first tap is the check-in, the second a
 * later day is the check-out; tapping an earlier day, or a day after a full range,
 * starts over from that day.
 */
export function pickDay(range: DateRange, day: string): DateRange {
  if (!range.start || range.end) return { start: day, end: "" };
  if (day > range.start) return { start: range.start, end: day };
  return { start: day, end: "" };
}
