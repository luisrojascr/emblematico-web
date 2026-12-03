import type { GuideLanguage } from "@/lib/templates/i18n";

import type { RequestKind } from "./requests";

/** Journey stages a guest goes through, in order. */
export const STAGES = ["before", "arrival", "during", "departure"] as const;
export type Stage = (typeof STAGES)[number];

/** `after` is past the check-out grace period: only the thank-you and feedback remain. */
export type StageOrAfter = Stage | "after";

export const OCCASIONS = [
  "birthday",
  "couple",
  "family",
  "anniversary",
  "honeymoon",
  "friends",
  "work",
  "other",
] as const;
export type Occasion = (typeof OCCASIONS)[number];

export function isOccasion(value: unknown): value is Occasion {
  return OCCASIONS.includes(value as Occasion);
}

/** One guest booking. Instants are ISO 8601 strings with an offset. */
export type Stay = {
  guestName: string;
  checkInAt: string;
  checkOutAt: string;
  guests: number;
  language: GuideLanguage;
  occasion: Occasion;
  /** Free text from the host or guest, e.g. "Ana's 30th birthday". Not shown yet. */
  occasionNote: string;
  /** IANA time zone of the property; stages are computed in it. */
  timezone: string;
};

/** Whether the host offers a request, and whether it costs money. */
export type PolicyMode = "off" | "free" | "paid";

export type RequestPolicy = {
  mode: PolicyMode;
  /** USD, only used when mode is "paid". */
  price: number;
};

/**
 * Public, cacheable journey settings the host edits (later stored in the guide content).
 * Check-in and check-out times live on each stay, so they are not repeated here.
 */
export type JourneyConfig = {
  earlyCheckIn: RequestPolicy;
  lateCheckOut: RequestPolicy;
  wazeUrl: string;
  mapsUrl: string;
  reviewGoogleUrl: string;
  reviewAirbnbUrl: string;
};

export const DEFAULT_TIMEZONE = "America/Costa_Rica";

/** A stay as the host manages it in the panel. The token makes the personal link. */
export type HostStay = Stay & {
  id: string;
  token: string;
  /** Optional, for replies to the guest's requests. */
  email: string;
  /** Optional WhatsApp number, digits with country code. */
  phone: string;
  /** When the host last copied or shared the link; null while it is still to send. */
  sharedAt: string | null;
  /** Door code for this stay only; empty to use the property's code. */
  doorCode: string;
};

export const REQUEST_STATUSES = ["pending", "approved", "declined"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

/** A guest's request as the host sees it in the panel. */
export type HostRequest = {
  id: string;
  stayId: string;
  kind: RequestKind;
  /** Local "HH:MM" for early check-in and late check-out. */
  time: string | null;
  note: string;
  /** ISO instant. */
  createdAt: string;
  status: RequestStatus;
};

/** Everything the Estancias tab starts from. */
export type StayBoard = {
  stays: HostStay[];
  requests: HostRequest[];
  /** The property's door code; empty when the host has not set one. */
  doorCode: string;
};
