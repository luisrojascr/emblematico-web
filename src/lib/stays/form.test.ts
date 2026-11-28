import { describe, expect, it } from "vitest";

import {
  blankStayForm,
  formToStay,
  stayFormErrors,
  stayFormSchema,
  stayToForm,
  type StayFormInput,
} from "./form";

const valid: StayFormInput = {
  ...blankStayForm({ checkIn: "15:00", checkOut: "11:00", language: "es" }),
  guest_name: "  Ana María  ",
  check_in_date: "2026-12-12",
  check_out_date: "2026-12-15",
  phone: "8899 7060",
};

describe("stay form", () => {
  it("accepts a complete stay and normalizes it", () => {
    const parsed = stayFormSchema.parse(valid);
    expect(parsed.guest_name).toBe("Ana María");
    expect(parsed.phone).toBe("50688997060");
  });

  it("falls back to 15:00 and 11:00 when the guide has no usable times", () => {
    const blank = blankStayForm({ checkIn: "3 pm", checkOut: "", language: "en" });
    expect([blank.check_in_time, blank.check_out_time, blank.language]).toEqual([
      "15:00",
      "11:00",
      "en",
    ]);
  });

  it("needs a name, dates and at least one night", () => {
    const result = stayFormSchema.safeParse({
      ...valid,
      guest_name: " ",
      check_out_date: "2026-12-12",
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    const errors = stayFormErrors(result.error);
    expect(errors.guest_name).toBe("Este campo es obligatorio");
    expect(errors.check_out_date).toBe("La salida debe ser al menos un día después de la llegada");
  });

  it("refuses stays longer than 90 nights, like a mistyped year", () => {
    const result = stayFormSchema.safeParse({ ...valid, check_out_date: "2027-12-15" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(stayFormErrors(result.error).check_out_date).toBe(
      "Una estancia puede durar hasta 90 noches",
    );
  });

  it("checks the optional email and guest count", () => {
    const result = stayFormSchema.safeParse({ ...valid, email: "ana@", guests: 0 });
    expect(result.success).toBe(false);
    if (result.success) return;
    const errors = stayFormErrors(result.error);
    expect(errors.email).toBe("Correo no válido");
    expect(errors.guests).toBe("Escribe cuántas personas vienen");
  });

  it("round-trips a stay through the form", () => {
    const stay = formToStay(stayFormSchema.parse(valid), {
      id: "s1",
      token: "t1",
      timezone: "America/Costa_Rica",
      sharedAt: null,
    });
    expect(stay.checkInAt).toBe("2026-12-12T15:00:00-06:00");
    expect(stay.checkOutAt).toBe("2026-12-15T11:00:00-06:00");
    expect(stayToForm(stay)).toEqual(stayFormSchema.parse(valid));
  });
});
