import type { RequestKind } from "./requests";
import { localMoment } from "./stage";
import { addDays, zonedIso } from "./time";
import { DEFAULT_TIMEZONE, type HostStay, type RequestStatus } from "./types";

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

export type StayBoard = {
  stays: HostStay[];
  requests: HostRequest[];
  doorCode: string;
};

type SampleGuest = Pick<HostStay, "guestName" | "guests" | "language" | "occasion" | "occasionNote" | "email" | "phone"> & {
  /** Days from today to check-in and check-out. */
  days: [number, number];
  /** Whether the host already sent the link (two upcoming stays still need it). */
  sent: boolean;
};

const SAMPLE_GUESTS: SampleGuest[] = [
  {
    guestName: "Ana María Solís",
    guests: 2,
    language: "es",
    occasion: "birthday",
    occasionNote: "Cumple 30 el sábado",
    email: "",
    phone: "",
    days: [-1, 2],
    sent: true,
  },
  {
    guestName: "James Carter",
    guests: 2,
    language: "en",
    occasion: "honeymoon",
    occasionNote: "",
    email: "",
    phone: "",
    days: [0, 4],
    sent: true,
  },
  {
    guestName: "Camille Dubois",
    guests: 4,
    language: "fr",
    occasion: "family",
    occasionNote: "",
    email: "",
    phone: "",
    days: [6, 10],
    sent: false,
  },
  {
    guestName: "Lucía Méndez",
    guests: 1,
    language: "es",
    occasion: "work",
    occasionNote: "",
    email: "",
    phone: "",
    days: [21, 24],
    sent: false,
  },
  {
    guestName: "Tom Becker",
    guests: 3,
    language: "en",
    occasion: "friends",
    occasionNote: "",
    email: "",
    phone: "",
    days: [-6, -3],
    sent: true,
  },
];

/**
 * Example stays and requests for the panel until stays are stored in the database.
 * Dates are relative to `now`, so every group (now, upcoming, past) always has rows.
 */
export function buildSampleBoard(
  now: Date,
  times: { checkIn: string; checkOut: string },
  timezone: string = DEFAULT_TIMEZONE,
): StayBoard {
  const today = localMoment(now, timezone).date;
  const stays = SAMPLE_GUESTS.map(({ days, sent, ...guest }, index): HostStay => ({
    ...guest,
    sharedAt: sent ? new Date(now.getTime() - (index + 1) * 86_400_000).toISOString() : null,
    id: `sample-${index + 1}`,
    token: `ejemplo${index + 1}`,
    timezone,
    checkInAt: zonedIso(addDays(today, days[0]), times.checkIn, timezone),
    checkOutAt: zonedIso(addDays(today, days[1]), times.checkOut, timezone),
  }));
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();
  const requests: HostRequest[] = [
    {
      id: "request-1",
      stayId: "sample-1",
      kind: "late",
      time: "13:00",
      note: "Nuestro vuelo sale en la noche.",
      createdAt: hoursAgo(2),
      status: "pending",
    },
    {
      id: "request-2",
      stayId: "sample-2",
      kind: "early",
      time: "13:00",
      note: "",
      createdAt: hoursAgo(5),
      status: "pending",
    },
    {
      id: "request-3",
      stayId: "sample-1",
      kind: "towels",
      time: null,
      note: "Dos toallas de playa, por favor.",
      createdAt: hoursAgo(20),
      status: "approved",
    },
  ];
  return { stays, requests, doorCode: "4821#" };
}
