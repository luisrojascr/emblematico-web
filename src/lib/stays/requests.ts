import { localMoment } from "./stage";
import type { Stay } from "./types";

/** Everything a guest can ask the host for from the guide. */
export const REQUEST_KINDS = [
  "early",
  "late",
  "clean",
  "broken",
  "towels",
  "other",
] as const;
export type RequestKind = (typeof REQUEST_KINDS)[number];

/** Requests offered in the help menu (early check-in and late check-out have their own cards). */
export const HELP_KINDS = ["clean", "broken", "towels", "other"] as const satisfies readonly RequestKind[];

/** How many hourly slots are offered before check-in or after check-out. */
const SLOTS = 4;
/** No early arrival is offered before this local hour. */
const EARLIEST_HOUR = 6;
/** No late departure is offered after this local hour. */
const LATEST_HOUR = 20;

function hm(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Local "HH:MM" times the guest can pick: the hours before check-in for an early
 * arrival, or the hours after check-out for a late departure. Other requests take no time.
 */
export function requestTimeOptions(
  kind: RequestKind,
  stay: Pick<Stay, "checkInAt" | "checkOutAt" | "timezone">,
): string[] {
  if (kind === "early") {
    const checkIn = localMoment(new Date(stay.checkInAt), stay.timezone).minutes;
    const options: string[] = [];
    for (let i = SLOTS; i >= 1; i--) {
      const at = checkIn - i * 60;
      if (at >= EARLIEST_HOUR * 60) options.push(hm(at));
    }
    return options;
  }
  if (kind === "late") {
    const checkOut = localMoment(new Date(stay.checkOutAt), stay.timezone).minutes;
    const options: string[] = [];
    for (let i = 1; i <= SLOTS; i++) {
      const at = checkOut + i * 60;
      if (at <= LATEST_HOUR * 60) options.push(hm(at));
    }
    return options;
  }
  return [];
}
