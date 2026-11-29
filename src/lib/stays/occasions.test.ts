import { describe, expect, it } from "vitest";

import { GUIDE_LANGUAGES } from "@/lib/templates/i18n";

import { heroCopy } from "./occasions";
import { OCCASIONS } from "./types";

describe("heroCopy", () => {
  it("greets by first name only", () => {
    expect(heroCopy("arrival", "birthday", "Ana María Soto", "es").title).toBe(
      "Te damos la bienvenida, Ana",
    );
  });

  it("changes the pre-arrival line with the occasion", () => {
    const birthday = heroCopy("before", "birthday", "Ana", "es").title;
    const family = heroCopy("before", "family", "Ana", "es").title;
    expect(birthday).toContain("tu cumpleaños");
    expect(family).toContain("su viaje en familia");
  });

  it("has copy for every occasion, stage and language", () => {
    for (const occasion of OCCASIONS) {
      for (const stage of ["before", "arrival", "during", "departure", "after"] as const) {
        for (const lang of GUIDE_LANGUAGES) {
          const copy = heroCopy(stage, occasion, "Ana", lang);
          expect(copy.title.length).toBeGreaterThan(0);
          expect(copy.text.length).toBeGreaterThan(0);
        }
      }
    }
  });
});
