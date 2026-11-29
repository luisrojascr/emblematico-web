import { describe, expect, it } from "vitest";

import { blankStayForm, stayFormSchema } from "./form";
import { hostRequestOf, hostStayOf, parseStayGuide, stayInsertOf } from "./records";

const row = {
  id: "11111111-1111-4111-8111-111111111111",
  token: "abcdefghijkmnpqrstuv",
  guest_name: "Ana María",
  check_in_at: "2026-12-12T21:00:00+00:00",
  check_out_at: "2026-12-15T17:00:00+00:00",
  guests: 2,
  language: "es",
  occasion: "birthday",
  occasion_note: "Cumple 30",
  guest_email: "",
  guest_phone: "50688997060",
  timezone: "America/Costa_Rica",
  door_code: null,
  link_shared_at: null,
};

describe("stays as the panel reads them", () => {
  it("maps a row", () => {
    const stay = hostStayOf(row);
    expect(stay).toMatchObject({
      guestName: "Ana María",
      checkInAt: "2026-12-12T21:00:00.000Z",
      checkOutAt: "2026-12-15T17:00:00.000Z",
      occasion: "birthday",
      phone: "50688997060",
      doorCode: "",
      sharedAt: null,
    });
  });

  it("skips values the app does not know", () => {
    expect(hostStayOf({ ...row, language: "de" })).toBeNull();
    expect(hostStayOf({ ...row, occasion: "party" })).toBeNull();
  });

  it("maps a request", () => {
    expect(
      hostRequestOf({
        id: "r1",
        stay_id: row.id,
        kind: "early",
        requested_time: "13:00",
        note: "",
        status: "pending",
        created_at: "2026-12-11T12:00:00+00:00",
      }),
    ).toEqual({
      id: "r1",
      stayId: row.id,
      kind: "early",
      time: "13:00",
      note: "",
      status: "pending",
      createdAt: "2026-12-11T12:00:00.000Z",
    });
  });
});

describe("a new stay row", () => {
  it("turns the form into instants on the property's calendar", () => {
    const form = stayFormSchema.parse({
      ...blankStayForm({ checkIn: "15:00", checkOut: "11:00", language: "en" }),
      guest_name: " James ",
      check_in_date: "2026-12-12",
      check_out_date: "2026-12-15",
      door_code: "",
    });
    const insert = stayInsertOf(
      "22222222-2222-4222-8222-222222222222",
      { id: row.id, token: row.token },
      form,
      "America/Costa_Rica",
      null,
    );
    expect(insert).toMatchObject({
      business_id: "22222222-2222-4222-8222-222222222222",
      guest_name: "James",
      check_in_at: "2026-12-12T15:00:00-06:00",
      check_out_at: "2026-12-15T11:00:00-06:00",
      language: "en",
      door_code: null,
      link_shared_at: null,
    });
  });
});

describe("the guest's guide", () => {
  const data = {
    stay_id: row.id,
    business_id: "22222222-2222-4222-8222-222222222222",
    slug: "casa-nebora",
    guest_name: "Ana María",
    check_in_at: "2026-12-12T21:00:00+00:00",
    check_out_at: "2026-12-15T17:00:00+00:00",
    guests: 2,
    language: "en",
    occasion: "couple",
    timezone: "America/Costa_Rica",
    door_code: "4821#",
    requests: [{ kind: "late", time: "13:00", status: "approved", created_at: "2026-12-12T12:00:00+00:00" }],
  };

  it("parses what get_stay_guide returns", () => {
    const guide = parseStayGuide(data);
    expect(guide?.stay).toMatchObject({ guestName: "Ana María", language: "en", occasion: "couple", occasionNote: "" });
    expect(guide?.doorCode).toBe("4821#");
    expect(guide?.requests[0]).toMatchObject({ kind: "late", status: "approved" });
  });

  it("returns null for no stay or a malformed one", () => {
    expect(parseStayGuide(null)).toBeNull();
    expect(parseStayGuide({ ...data, language: "de" })).toBeNull();
    expect(parseStayGuide({ ...data, requests: "none" })).toBeNull();
  });
});
