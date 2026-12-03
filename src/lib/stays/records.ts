import { z } from "zod";

import type { Database } from "@/lib/supabase/database.types";
import { GUIDE_LANGUAGES } from "@/lib/templates/i18n";

import { REQUEST_KINDS } from "./requests";
import {
  OCCASIONS,
  REQUEST_STATUSES,
  type HostRequest,
  type HostStay,
  type RequestStatus,
  type Stay,
} from "./types";
import { formToStay, type StayFormValues } from "./form";

type StayRow = Database["public"]["Tables"]["stays"]["Row"];
type StayInsert = Database["public"]["Tables"]["stays"]["Insert"];
type RequestRow = Database["public"]["Tables"]["stay_requests"]["Row"];

/** Columns the panel reads for each stay. */
export const STAY_COLUMNS =
  "id, token, guest_name, check_in_at, check_out_at, guests, language, occasion, occasion_note, guest_email, guest_phone, timezone, door_code, link_shared_at";

/** Columns the panel reads for each request. */
export const REQUEST_COLUMNS = "id, stay_id, kind, requested_time, note, status, created_at";

type StayColumns = Pick<
  StayRow,
  | "id"
  | "token"
  | "guest_name"
  | "check_in_at"
  | "check_out_at"
  | "guests"
  | "language"
  | "occasion"
  | "occasion_note"
  | "guest_email"
  | "guest_phone"
  | "timezone"
  | "door_code"
  | "link_shared_at"
>;

const language = z.enum(GUIDE_LANGUAGES);
const occasion = z.enum(OCCASIONS);
const kind = z.enum(REQUEST_KINDS);
const status = z.enum(REQUEST_STATUSES);

/** Timestamps from PostgREST, as ISO strings JavaScript parses the same everywhere. */
function iso(value: string): string {
  return new Date(value).toISOString();
}

/** A stored stay as the panel shows it, or null if the row holds a value the app does not know. */
export function hostStayOf(row: StayColumns): HostStay | null {
  const lang = language.safeParse(row.language);
  const occ = occasion.safeParse(row.occasion);
  if (!lang.success || !occ.success) return null;
  return {
    id: row.id,
    token: row.token,
    guestName: row.guest_name,
    checkInAt: iso(row.check_in_at),
    checkOutAt: iso(row.check_out_at),
    guests: row.guests,
    language: lang.data,
    occasion: occ.data,
    occasionNote: row.occasion_note,
    email: row.guest_email,
    phone: row.guest_phone,
    timezone: row.timezone,
    doorCode: row.door_code ?? "",
    sharedAt: row.link_shared_at ? iso(row.link_shared_at) : null,
  };
}

export function hostRequestOf(
  row: Pick<RequestRow, "id" | "stay_id" | "kind" | "requested_time" | "note" | "status" | "created_at">,
): HostRequest | null {
  const k = kind.safeParse(row.kind);
  const s = status.safeParse(row.status);
  if (!k.success || !s.success) return null;
  return {
    id: row.id,
    stayId: row.stay_id,
    kind: k.data,
    time: row.requested_time,
    note: row.note,
    createdAt: iso(row.created_at),
    status: s.data,
  };
}

type StayFields = Required<
  Pick<
    StayInsert,
    | "guest_name"
    | "check_in_at"
    | "check_out_at"
    | "guests"
    | "language"
    | "occasion"
    | "occasion_note"
    | "guest_email"
    | "guest_phone"
    | "timezone"
    | "door_code"
  >
>;

/** The editable columns of a stay, from what the host typed. */
export function stayFieldsOf(values: StayFormValues, timezone: string): StayFields {
  const stay = formToStay(values, { id: "", token: "", timezone, sharedAt: null });
  return {
    guest_name: stay.guestName,
    check_in_at: stay.checkInAt,
    check_out_at: stay.checkOutAt,
    guests: stay.guests,
    language: stay.language,
    occasion: stay.occasion,
    occasion_note: stay.occasionNote,
    guest_email: stay.email,
    guest_phone: stay.phone,
    timezone,
    door_code: stay.doorCode === "" ? null : stay.doorCode,
  };
}

/** A new stay row. The id and token come from the panel, so the link exists before the save. */
export function stayInsertOf(
  businessId: string,
  ids: { id: string; token: string },
  values: StayFormValues,
  timezone: string,
  sharedAt: string | null,
): StayInsert {
  return {
    ...stayFieldsOf(values, timezone),
    id: ids.id,
    token: ids.token,
    business_id: businessId,
    link_shared_at: sharedAt,
  };
}

/** A request as the guest's guide lists it. */
export type GuestRequestRecord = {
  kind: HostRequest["kind"];
  time: string | null;
  status: RequestStatus;
  createdAt: string;
};

/** What get_stay_guide returns, checked. */
export type StayGuide = {
  stayId: string;
  businessId: string;
  slug: string;
  stay: Stay;
  /** Only present from the check-in day until shortly after check-out. */
  doorCode: string | null;
  requests: GuestRequestRecord[];
};

const stayGuideSchema = z.object({
  stay_id: z.string(),
  business_id: z.string(),
  slug: z.string(),
  guest_name: z.string(),
  check_in_at: z.string(),
  check_out_at: z.string(),
  guests: z.number().int(),
  language,
  occasion,
  timezone: z.string(),
  door_code: z.string().nullable(),
  requests: z.array(
    z.object({
      kind,
      time: z.string().nullable(),
      status,
      created_at: z.string(),
    }),
  ),
});

export function parseStayGuide(data: unknown): StayGuide | null {
  if (data == null) return null;
  const parsed = stayGuideSchema.safeParse(data);
  if (!parsed.success) return null;
  const g = parsed.data;
  return {
    stayId: g.stay_id,
    businessId: g.business_id,
    slug: g.slug,
    stay: {
      guestName: g.guest_name,
      checkInAt: iso(g.check_in_at),
      checkOutAt: iso(g.check_out_at),
      guests: g.guests,
      language: g.language,
      occasion: g.occasion,
      // The host's private note never reaches the guest.
      occasionNote: "",
      timezone: g.timezone,
    },
    doorCode: g.door_code,
    requests: g.requests.map((r) => ({
      kind: r.kind,
      time: r.time,
      status: r.status,
      createdAt: iso(r.created_at),
    })),
  };
}
