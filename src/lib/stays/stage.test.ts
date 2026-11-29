import { describe, expect, it } from "vitest";

import { computeStage, doorCodeVisible, nightsBetween } from "./stage";

// Costa Rica is UTC-6 all year. Check-in Dec 12 3 PM, check-out Dec 15 11 AM local.
const stay = {
  checkInAt: "2026-12-12T15:00:00-06:00",
  checkOutAt: "2026-12-15T11:00:00-06:00",
  timezone: "America/Costa_Rica",
};
const at = (iso: string) => computeStage(stay, new Date(iso));

describe("computeStage", () => {
  it("is before until the check-in day starts", () => {
    expect(at("2026-12-11T23:59:00-06:00")).toBe("before");
  });

  it("is arrival for the whole check-in day, even early in the morning", () => {
    expect(at("2026-12-12T00:01:00-06:00")).toBe("arrival");
    expect(at("2026-12-12T22:00:00-06:00")).toBe("arrival");
  });

  it("is during the stay", () => {
    expect(at("2026-12-13T10:00:00-06:00")).toBe("during");
    expect(at("2026-12-14T14:59:00-06:00")).toBe("during");
  });

  it("moves to departure the afternoon before check-out", () => {
    expect(at("2026-12-14T15:00:00-06:00")).toBe("departure");
    expect(at("2026-12-15T10:00:00-06:00")).toBe("departure");
  });

  it("is after a few hours past check-out", () => {
    expect(at("2026-12-15T16:59:00-06:00")).toBe("departure");
    expect(at("2026-12-15T17:00:00-06:00")).toBe("after");
    expect(at("2026-12-16T09:00:00-06:00")).toBe("after");
  });

  it("uses the property's calendar, not UTC", () => {
    // 2026-12-12T03:00Z is still Dec 11 at 9 PM in Costa Rica.
    expect(at("2026-12-12T03:00:00Z")).toBe("before");
  });

  it("keeps arrival over departure on a one-night stay", () => {
    const oneNight = {
      checkInAt: "2026-12-12T15:00:00-06:00",
      checkOutAt: "2026-12-13T11:00:00-06:00",
      timezone: "America/Costa_Rica",
    };
    expect(computeStage(oneNight, new Date("2026-12-12T18:00:00-06:00"))).toBe(
      "arrival",
    );
    expect(computeStage(oneNight, new Date("2026-12-13T08:00:00-06:00"))).toBe(
      "departure",
    );
  });
});

describe("doorCodeVisible", () => {
  it("hides the code before arrival and after the stay", () => {
    expect(doorCodeVisible("before")).toBe(false);
    expect(doorCodeVisible("after")).toBe(false);
    expect(doorCodeVisible("arrival")).toBe(true);
    expect(doorCodeVisible("during")).toBe(true);
    expect(doorCodeVisible("departure")).toBe(true);
  });
});

describe("nightsBetween", () => {
  it("counts whole nights", () => {
    expect(nightsBetween("2026-12-12", "2026-12-15")).toBe(3);
    expect(nightsBetween("2026-12-15", "2026-12-12")).toBe(0);
  });
});
