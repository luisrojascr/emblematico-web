import { describe, expect, it } from "vitest";

import { requestTimeOptions } from "./requests";

const stay = {
  checkInAt: "2026-12-12T15:00:00-06:00",
  checkOutAt: "2026-12-15T11:00:00-06:00",
  timezone: "America/Costa_Rica",
};

describe("requestTimeOptions", () => {
  it("offers the four hours before check-in, in local time", () => {
    expect(requestTimeOptions("early", stay)).toEqual(["11:00", "12:00", "13:00", "14:00"]);
  });

  it("offers the four hours after check-out", () => {
    expect(requestTimeOptions("late", stay)).toEqual(["12:00", "13:00", "14:00", "15:00"]);
  });

  it("keeps the minutes of the stay's times", () => {
    const halfPast = { ...stay, checkInAt: "2026-12-12T14:30:00-06:00" };
    expect(requestTimeOptions("early", halfPast)).toEqual(["10:30", "11:30", "12:30", "13:30"]);
  });

  it("never offers arrivals before 6 AM or departures after 8 PM", () => {
    const early = { ...stay, checkInAt: "2026-12-12T08:00:00-06:00", checkOutAt: "2026-12-15T18:00:00-06:00" };
    expect(requestTimeOptions("early", early)).toEqual(["06:00", "07:00"]);
    expect(requestTimeOptions("late", early)).toEqual(["19:00", "20:00"]);
  });

  it("takes no time for help requests", () => {
    expect(requestTimeOptions("towels", stay)).toEqual([]);
  });
});
