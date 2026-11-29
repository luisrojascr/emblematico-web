import { localMoment } from "./stage";

const DAY_MS = 86_400_000;

/** Minutes the zone is ahead of UTC at an instant (negative west of Greenwich). */
function offsetMinutes(utcMs: number, timeZone: string): number {
  const local = localMoment(new Date(utcMs), timeZone);
  const localMs = Date.parse(`${local.date}T00:00:00Z`) + local.minutes * 60_000;
  // Seconds are dropped by localMoment, so round to whole minutes.
  return Math.round((localMs - Math.floor(utcMs / 60_000) * 60_000) / 60_000);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * ISO 8601 instant with offset for a local date ("YYYY-MM-DD") and time ("HH:MM") in a
 * time zone, e.g. 2026-12-12 15:00 in Costa Rica is "2026-12-12T15:00:00-06:00".
 */
export function zonedIso(date: string, time: string, timeZone: string): string {
  const wallMs = Date.parse(`${date}T${time}:00Z`);
  // Two passes settle the offset on days when the zone changes its clocks.
  let offset = offsetMinutes(wallMs, timeZone);
  offset = offsetMinutes(wallMs - offset * 60_000, timeZone);
  const sign = offset < 0 ? "-" : "+";
  const abs = Math.abs(offset);
  return `${date}T${time}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

/** Local date ("YYYY-MM-DD") and time ("HH:MM") of an instant, for editing it. */
export function localParts(iso: string, timeZone: string): { date: string; time: string } {
  const moment = localMoment(new Date(iso), timeZone);
  return {
    date: moment.date,
    time: `${pad(Math.floor(moment.minutes / 60))}:${pad(moment.minutes % 60)}`,
  };
}

/** A "YYYY-MM-DD" date moved by whole days. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}
