import { describe, expect, it } from "vitest";

import { parseCoordinates } from "./location";

describe("parseCoordinates", () => {
  it("reads coordinates copied from Google Maps", () => {
    expect(parseCoordinates("9.6460, -85.1700")).toEqual({ lat: 9.646, lng: -85.17 });
    expect(parseCoordinates(" 9.646,-85.17 ")).toEqual({ lat: 9.646, lng: -85.17 });
    expect(parseCoordinates("9.646 -85.17")).toEqual({ lat: 9.646, lng: -85.17 });
  });

  it("reads the point inside Google Maps and Waze links", () => {
    expect(
      parseCoordinates(
        "https://www.google.com/maps/place/Casa/@9.6461,-85.1702,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d9.646!4d-85.17",
      ),
    ).toEqual({ lat: 9.646, lng: -85.17 });
    expect(parseCoordinates("https://www.google.com/maps/@9.646,-85.17,15z")).toEqual({
      lat: 9.646,
      lng: -85.17,
    });
    expect(
      parseCoordinates("https://www.google.com/maps/search/?api=1&query=9.646%2C-85.17"),
    ).toEqual({ lat: 9.646, lng: -85.17 });
    expect(parseCoordinates("https://waze.com/ul?ll=9.646,-85.17&navigate=yes")).toEqual({
      lat: 9.646,
      lng: -85.17,
    });
  });

  it("rejects text without a usable point", () => {
    for (const value of [
      "",
      "Santa Teresa",
      "https://maps.app.goo.gl/AbCdEf123",
      "95, 10",
      "10, 190",
      "0, 0",
      "9.646",
    ]) {
      expect(parseCoordinates(value), value).toBeNull();
    }
  });
});
