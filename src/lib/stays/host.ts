import { computeStage, localMoment, nightsBetween } from "./stage";
import type { HostStay, StageOrAfter } from "./types";

export type StayGroup = "toSend" | "now" | "upcoming" | "past";

export function stayGroup(stage: StageOrAfter): Exclude<StayGroup, "toSend"> {
  if (stage === "before") return "upcoming";
  if (stage === "after") return "past";
  return "now";
}

/**
 * Stays split the way the host reads them: links still to send first (soonest arrival
 * first), then stays happening now, upcoming ones and past ones (most recent first).
 */
export function groupStays(
  stays: readonly HostStay[],
  now: Date,
): Record<StayGroup, HostStay[]> {
  const groups: Record<StayGroup, HostStay[]> = { toSend: [], now: [], upcoming: [], past: [] };
  for (const stay of stays) {
    const group = stayGroup(computeStage(stay, now));
    groups[group !== "past" && !stay.sharedAt ? "toSend" : group].push(stay);
  }
  const byCheckIn = (a: HostStay, b: HostStay) => Date.parse(a.checkInAt) - Date.parse(b.checkInAt);
  groups.toSend.sort(byCheckIn);
  groups.now.sort(byCheckIn);
  groups.upcoming.sort(byCheckIn);
  groups.past.sort((a, b) => Date.parse(b.checkOutAt) - Date.parse(a.checkOutAt));
  return groups;
}

/** Short status for the host, as a Spanish panel message and its values (see PANEL_TEXT). */
export type HostStatus = {
  text: string;
  values?: Record<string, number>;
  stage: StageOrAfter;
};

export function hostStatus(stay: HostStay, now: Date): HostStatus {
  const stage = computeStage(stay, now);
  const today = localMoment(now, stay.timezone).date;
  switch (stage) {
    case "before": {
      const days = nightsBetween(today, localMoment(new Date(stay.checkInAt), stay.timezone).date);
      return days === 1
        ? { text: "Llega mañana", stage }
        : { text: "Llega en {count} días", values: { count: days }, stage };
    }
    case "arrival":
      return { text: "Llega hoy", stage };
    case "during":
      return { text: "Hospedado", stage };
    case "departure": {
      const out = localMoment(new Date(stay.checkOutAt), stay.timezone).date;
      return { text: out === today ? "Sale hoy" : "Sale mañana", stage };
    }
    case "after":
      return { text: "Terminó", stage };
  }
}

/** Nights of a stay, on the property's calendar. */
export function stayNights(stay: Pick<HostStay, "checkInAt" | "checkOutAt" | "timezone">): number {
  return nightsBetween(
    localMoment(new Date(stay.checkInAt), stay.timezone).date,
    localMoment(new Date(stay.checkOutAt), stay.timezone).date,
  );
}

/** Two initials for the guest's avatar. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0]!, words[words.length - 1]!] : words;
  return letters.map((word) => word[0]!.toUpperCase()).join("").slice(0, 2);
}
