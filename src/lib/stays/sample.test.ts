import { describe, expect, it } from "vitest";

import { buildSampleBoard } from "./sample";
import { computeStage } from "./stage";

describe("buildSampleBoard", () => {
  it("always has stays happening now, upcoming and past", () => {
    const now = new Date("2026-11-28T16:00:00Z");
    const board = buildSampleBoard(now, { checkIn: "15:00", checkOut: "11:00" });
    const stages = board.stays.map((stay) => computeStage(stay, now));
    expect(stages).toEqual(["during", "arrival", "before", "before", "after"]);
    expect(board.stays[1]!.checkInAt).toBe("2026-11-28T15:00:00-06:00");
    expect(board.stays.map((stay) => stay.sharedAt === null)).toEqual([false, false, true, true, false]);
  });

  it("links every request to a sample stay and never uses a real phone number", () => {
    const board = buildSampleBoard(new Date(), { checkIn: "14:00", checkOut: "10:00" });
    const ids = new Set(board.stays.map((stay) => stay.id));
    for (const request of board.requests) expect(ids.has(request.stayId)).toBe(true);
    for (const stay of board.stays) expect(stay.phone).toBe("");
  });
});
