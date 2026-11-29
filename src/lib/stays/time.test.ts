import { describe, expect, it } from "vitest";

import { computeStage } from "./stage";
import { addDays, localParts, zonedIso } from "./time";

describe("zonedIso", () => {
  it("uses the zone's offset for the local time", () => {
    expect(zonedIso("2026-12-12", "15:00", "America/Costa_Rica")).toBe(
      "2026-12-12T15:00:00-06:00",
    );
    expect(zonedIso("2026-07-01", "11:00", "Europe/Paris")).toBe("2026-07-01T11:00:00+02:00");
    expect(zonedIso("2026-12-01", "11:00", "Europe/Paris")).toBe("2026-12-01T11:00:00+01:00");
    expect(zonedIso("2026-03-02", "09:30", "Asia/Kolkata")).toBe("2026-03-02T09:30:00+05:30");
  });

  it("round-trips through localParts", () => {
    for (const zone of ["America/Costa_Rica", "America/New_York", "Europe/Paris"]) {
      const iso = zonedIso("2026-11-01", "15:00", zone);
      expect(localParts(iso, zone), zone).toEqual({ date: "2026-11-01", time: "15:00" });
    }
  });

  it("produces instants the stage rules read on the right day", () => {
    const stay = {
      checkInAt: zonedIso("2026-12-12", "15:00", "America/Costa_Rica"),
      checkOutAt: zonedIso("2026-12-15", "11:00", "America/Costa_Rica"),
      timezone: "America/Costa_Rica",
    };
    // 23:30 on Dec 11 in Costa Rica is already Dec 12 in UTC.
    expect(computeStage(stay, new Date("2026-12-12T05:30:00Z"))).toBe("before");
    expect(computeStage(stay, new Date("2026-12-12T18:00:00Z"))).toBe("arrival");
  });
});

describe("addDays", () => {
  it("moves across months and years", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});
