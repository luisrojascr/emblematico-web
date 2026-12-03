import { describe, expect, it } from "vitest";

import { groupStays, hostStatus, initials, stayNights } from "./host";
import type { HostStay } from "./types";

function stay(id: string, checkIn: string, checkOut: string, sharedAt: string | null = "2026-11-01T00:00:00Z"): HostStay {
  return {
    sharedAt,
    id,
    token: id,
    guestName: "Ana María Solís",
    checkInAt: `${checkIn}T15:00:00-06:00`,
    checkOutAt: `${checkOut}T11:00:00-06:00`,
    guests: 2,
    language: "es",
    occasion: "other",
    occasionNote: "",
    timezone: "America/Costa_Rica",
    email: "",
    phone: "",
    doorCode: "",
  };
}

// 10:00 on Nov 28 2026 in Costa Rica.
const now = new Date("2026-11-28T16:00:00Z");

describe("hostStatus", () => {
  it("says when the guest arrives, is staying or leaves", () => {
    expect(hostStatus(stay("a", "2026-12-05", "2026-12-08"), now)).toMatchObject({
      text: "Llega en {count} días",
      values: { count: 7 },
    });
    expect(hostStatus(stay("b", "2026-11-29", "2026-12-01"), now).text).toBe("Llega mañana");
    expect(hostStatus(stay("c", "2026-11-28", "2026-12-01"), now).text).toBe("Llega hoy");
    expect(hostStatus(stay("d", "2026-11-26", "2026-12-01"), now).text).toBe("Hospedado");
    expect(hostStatus(stay("e", "2026-11-25", "2026-11-28"), now).text).toBe("Sale hoy");
    expect(hostStatus(stay("f", "2026-11-20", "2026-11-25"), now).text).toBe("Terminó");
  });

  it("says 'sale mañana' from the afternoon before check-out", () => {
    const evening = new Date("2026-11-28T22:00:00Z"); // 16:00 local
    expect(hostStatus(stay("g", "2026-11-25", "2026-11-29"), evening).text).toBe("Sale mañana");
  });
});

describe("groupStays", () => {
  it("groups and orders stays the way the host reads them", () => {
    const groups = groupStays(
      [
        stay("later", "2026-12-20", "2026-12-22"),
        stay("past-old", "2026-11-01", "2026-11-03"),
        stay("here", "2026-11-27", "2026-11-30"),
        stay("soon", "2026-12-01", "2026-12-03"),
        stay("past-new", "2026-11-20", "2026-11-24"),
      ],
      now,
    );
    expect(groups.toSend).toEqual([]);
    expect(groups.now.map((s) => s.id)).toEqual(["here"]);
    expect(groups.upcoming.map((s) => s.id)).toEqual(["soon", "later"]);
    expect(groups.past.map((s) => s.id)).toEqual(["past-new", "past-old"]);
  });
});

describe("links to send", () => {
  it("puts stays whose link was never shared first, except finished ones", () => {
    const groups = groupStays(
      [
        stay("later-unsent", "2026-12-20", "2026-12-22", null),
        stay("here-unsent", "2026-11-27", "2026-11-30", null),
        stay("soon-sent", "2026-12-01", "2026-12-03"),
        stay("past-unsent", "2026-11-01", "2026-11-03", null),
      ],
      now,
    );
    expect(groups.toSend.map((s) => s.id)).toEqual(["here-unsent", "later-unsent"]);
    expect(groups.upcoming.map((s) => s.id)).toEqual(["soon-sent"]);
    expect(groups.past.map((s) => s.id)).toEqual(["past-unsent"]);
  });
});

describe("helpers", () => {
  it("counts nights and makes initials", () => {
    expect(stayNights(stay("a", "2026-12-12", "2026-12-15"))).toBe(3);
    expect(initials("Ana María Solís")).toBe("AS");
    expect(initials("james")).toBe("J");
    expect(initials("  ")).toBe("");
  });
});
