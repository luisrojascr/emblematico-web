import type { Stay, StageOrAfter } from "./types";

/** The departure stage starts the afternoon before check-out, at this local time. */
const DEPARTURE_EVE_MINUTES = 15 * 60;
/** The stay counts as over this long after the check-out time. */
export const CHECKOUT_GRACE_MINUTES = 6 * 60;

type LocalMoment = { date: string; minutes: number };

/** Calendar date ("YYYY-MM-DD") and minutes since midnight of an instant in a time zone. */
export function localMoment(instant: Date, timeZone: string): LocalMoment {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(instant)
      .map((part) => [part.type, part.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

function dayBefore(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Whole nights between two "YYYY-MM-DD" dates. */
export function nightsBetween(from: string, to: string): number {
  const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000));
}

/**
 * Which stage of the journey the guest is in, decided on the property's local calendar:
 * before the check-in day, the check-in day itself, the stay, the departure window (the
 * afternoon before check-out until a few hours after it) and after.
 */
export function computeStage(
  stay: Pick<Stay, "checkInAt" | "checkOutAt" | "timezone">,
  now: Date,
): StageOrAfter {
  const checkIn = localMoment(new Date(stay.checkInAt), stay.timezone);
  const checkOut = localMoment(new Date(stay.checkOutAt), stay.timezone);
  const today = localMoment(now, stay.timezone);

  if (today.date < checkIn.date) return "before";
  if (today.date === checkIn.date) return "arrival";

  const over =
    today.date > checkOut.date ||
    (today.date === checkOut.date &&
      today.minutes >= checkOut.minutes + CHECKOUT_GRACE_MINUTES);
  if (over) return "after";

  const departing =
    today.date === checkOut.date ||
    (today.date === dayBefore(checkOut.date) &&
      today.minutes >= DEPARTURE_EVE_MINUTES);
  return departing ? "departure" : "during";
}

/** The door code is revealed from the check-in day until the stay is over. */
export function doorCodeVisible(stage: StageOrAfter): boolean {
  return stage === "arrival" || stage === "during" || stage === "departure";
}
