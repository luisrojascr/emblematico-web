import { describe, expect, it } from "vitest";

import { shareMessage, whatsappShareHref } from "./message";

const input = {
  guestName: "Ana María Solís",
  checkInAt: "2026-12-12T15:00:00-06:00",
  checkOutAt: "2026-12-15T11:00:00-06:00",
  timezone: "America/Costa_Rica",
  property: "Casa Nébora",
  link: "https://www.emblematicocr.com/negocio/casa-nebora/e/abc123",
};

describe("shareMessage", () => {
  it("greets by first name with the dates and the link, in each language", () => {
    const es = shareMessage("es", input);
    expect(es).toContain("¡Hola, Ana!");
    expect(es).toContain("del 12 de diciembre al 15 de diciembre");
    expect(es.endsWith(input.link)).toBe(true);

    const en = shareMessage("en", input);
    expect(en).toContain("Hi Ana!");
    expect(en).toContain("from December 12 to December 15");

    const fr = shareMessage("fr", input);
    expect(fr).toContain("Bonjour Ana !");
    expect(fr).toContain("du 12 décembre au 15 décembre");
  });

  it("reads the dates in the property's time zone", () => {
    // 01:00 UTC on Dec 13 is still Dec 12 in Costa Rica.
    const late = { ...input, checkInAt: "2026-12-13T01:00:00Z" };
    expect(shareMessage("en", late)).toContain("from December 12");
  });
});

describe("whatsappShareHref", () => {
  it("opens a chat with the guest when the number is known", () => {
    expect(whatsappShareHref("+1 (305) 555-0100", "Hi & welcome")).toBe(
      "https://wa.me/13055550100?text=Hi%20%26%20welcome",
    );
    expect(whatsappShareHref("", "Hola")).toBe("https://wa.me/?text=Hola");
  });
});
