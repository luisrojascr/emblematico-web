import type { RequestKind } from "@/lib/stays/requests";
import type { Occasion, PolicyMode } from "@/lib/stays/types";

/** Spanish panel labels; they are translated with t() (see PANEL_STAYS_TEXT). */
export const OCCASION_LABELS: Record<Occasion, string> = {
  birthday: "Cumpleaños",
  couple: "Pareja",
  family: "Familia",
  anniversary: "Aniversario",
  honeymoon: "Luna de miel",
  friends: "Amigos",
  work: "Trabajo",
  other: "Otra",
};

export const REQUEST_LABELS: Record<RequestKind, string> = {
  early: "Llegada temprana",
  late: "Salida tardía",
  clean: "Limpieza extra",
  broken: "Algo no funciona",
  towels: "Toallas o sábanas",
  other: "Otra solicitud",
};

export const POLICY_LABELS: Record<Exclude<PolicyMode, "paid">, string> = {
  off: "No se ofrece",
  free: "Gratis",
};

export const LANGUAGE_TAGS = { es: "ES", en: "EN", fr: "FR" } as const;

/** Language names are written in their own language, so they are never translated. */
export const LANGUAGE_NAMES = { es: "Español", en: "English", fr: "Français" } as const;
