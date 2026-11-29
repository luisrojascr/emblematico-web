import { z } from "zod";

import { requiredText, text, whatsappPhone } from "@/lib/templates/common";
import { GUIDE_LANGUAGES } from "@/lib/templates/i18n";

import { nightsBetween } from "./stage";
import { localParts, zonedIso } from "./time";
import { OCCASIONS, type HostStay } from "./types";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Longest stay a link can cover, so a mistyped year never keeps a door code open. */
export const MAX_NIGHTS = 90;

/** What the host types to create or edit a stay. */
export const stayFormSchema = z
  .object({
    guest_name: requiredText(80),
    check_in_date: z.string().regex(DATE, "Elige la fecha de llegada"),
    check_in_time: z.string().regex(TIME, "Elige la hora de llegada"),
    check_out_date: z.string().regex(DATE, "Elige la fecha de salida"),
    check_out_time: z.string().regex(TIME, "Elige la hora de salida"),
    guests: z
      .number({ error: "Escribe cuántas personas vienen" })
      .int("Escribe cuántas personas vienen")
      .min(1, "Escribe cuántas personas vienen")
      .max(30, "Máximo 30 personas"),
    language: z.enum(GUIDE_LANGUAGES),
    occasion: z.enum(OCCASIONS),
    occasion_note: text(300),
    email: z
      .string()
      .trim()
      .max(200, "Máximo 200 caracteres")
      .refine((value) => value === "" || z.email().safeParse(value).success, {
        message: "Correo no válido",
      }),
    phone: whatsappPhone,
    /** Only for this stay; empty uses the property's door code. */
    door_code: text(40),
  })
  .superRefine((form, ctx) => {
    if (!DATE.test(form.check_in_date) || !DATE.test(form.check_out_date)) return;
    const nights = nightsBetween(form.check_in_date, form.check_out_date);
    if (form.check_out_date <= form.check_in_date) {
      ctx.addIssue({
        code: "custom",
        path: ["check_out_date"],
        message: "La salida debe ser al menos un día después de la llegada",
      });
    } else if (nights > MAX_NIGHTS) {
      ctx.addIssue({
        code: "custom",
        path: ["check_out_date"],
        message: "Una estancia puede durar hasta 90 noches",
      });
    }
  });

export type StayFormInput = z.input<typeof stayFormSchema>;
export type StayFormValues = z.output<typeof stayFormSchema>;

/** First error message per field, for showing next to each input. */
export function stayFormErrors(error: z.ZodError): Partial<Record<keyof StayFormInput, string>> {
  const out: Partial<Record<keyof StayFormInput, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof StayFormInput | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** An empty form, with the guide's check-in and check-out times when it has them. */
export function blankStayForm(
  defaults: { checkIn: string; checkOut: string; language: StayFormInput["language"] },
): StayFormInput {
  return {
    guest_name: "",
    check_in_date: "",
    check_in_time: TIME.test(defaults.checkIn) ? defaults.checkIn : "15:00",
    check_out_date: "",
    check_out_time: TIME.test(defaults.checkOut) ? defaults.checkOut : "11:00",
    guests: 2,
    language: defaults.language,
    occasion: "other",
    occasion_note: "",
    email: "",
    phone: "",
    door_code: "",
  };
}

export function stayToForm(stay: HostStay): StayFormInput {
  const checkIn = localParts(stay.checkInAt, stay.timezone);
  const checkOut = localParts(stay.checkOutAt, stay.timezone);
  return {
    guest_name: stay.guestName,
    check_in_date: checkIn.date,
    check_in_time: checkIn.time,
    check_out_date: checkOut.date,
    check_out_time: checkOut.time,
    guests: stay.guests,
    language: stay.language,
    occasion: stay.occasion,
    occasion_note: stay.occasionNote,
    email: stay.email,
    phone: stay.phone,
    door_code: stay.doorCode,
  };
}

export function formToStay(
  values: StayFormValues,
  base: Pick<HostStay, "id" | "token" | "timezone" | "sharedAt">,
): HostStay {
  return {
    ...base,
    guestName: values.guest_name,
    checkInAt: zonedIso(values.check_in_date, values.check_in_time, base.timezone),
    checkOutAt: zonedIso(values.check_out_date, values.check_out_time, base.timezone),
    guests: values.guests,
    language: values.language,
    occasion: values.occasion,
    occasionNote: values.occasion_note,
    email: values.email,
    phone: values.phone,
    doorCode: values.door_code,
  };
}
