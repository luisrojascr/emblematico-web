import { describe, expect, it } from "vitest";

import { monthGrid, pickDay, shiftMonth, weekdayOf } from "./calendar";

describe("monthGrid", () => {
  it("fills six weeks starting on the chosen weekday", () => {
    // December 2026 starts on a Tuesday.
    expect(weekdayOf("2026-12-01")).toBe(2);
    const sunday = monthGrid("2026-12", 0);
    expect(sunday).toHaveLength(42);
    expect(sunday[0]).toEqual({ date: "2026-11-29", inMonth: false });
    expect(sunday[2]).toEqual({ date: "2026-12-01", inMonth: true });
    const monday = monthGrid("2026-12", 1);
    expect(monday[0]!.date).toBe("2026-11-30");
    expect(monday.filter((d) => d.inMonth)).toHaveLength(31);
  });

  it("starts on the first when the month begins on the week start", () => {
    // November 2026 starts on a Sunday.
    expect(monthGrid("2026-11", 0)[0]).toEqual({ date: "2026-11-01", inMonth: true });
  });
});

describe("shiftMonth", () => {
  it("crosses years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
});

describe("pickDay", () => {
  it("picks check-in, then a later check-out, then starts over", () => {
    let range = pickDay({ start: "", end: "" }, "2026-12-12");
    expect(range).toEqual({ start: "2026-12-12", end: "" });
    range = pickDay(range, "2026-12-15");
    expect(range).toEqual({ start: "2026-12-12", end: "2026-12-15" });
    expect(pickDay(range, "2026-12-20")).toEqual({ start: "2026-12-20", end: "" });
  });

  it("moves the check-in when an earlier or the same day is tapped", () => {
    const range = { start: "2026-12-12", end: "" };
    expect(pickDay(range, "2026-12-10")).toEqual({ start: "2026-12-10", end: "" });
    expect(pickDay(range, "2026-12-12")).toEqual({ start: "2026-12-12", end: "" });
  });
});
