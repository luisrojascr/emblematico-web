import { SITE } from "@/lib/site";
import { mapsHref, wazeHref } from "@/lib/templates/common";

import { localMoment } from "./stage";
import {
  DEFAULT_TIMEZONE,
  isOccasion,
  STAGES,
  type JourneyConfig,
  type Occasion,
  type Stay,
  type StageOrAfter,
} from "./types";

/** Token of the built-in example stay. Real tokens come with the database. */
export const DEMO_TOKEN = "demo";
export const DEMO_DOOR_CODE = "4821#";

/** Slug of the public demo guide (Casa Nébora). */
export const DEMO_GUIDE_SLUG = SITE.demoGuidePath.split("/").pop() ?? "";

/**
 * The example stay must never show a made-up guest and door code on a real property.
 * On the live site it is only available on the demo guide; locally and on Vercel
 * previews, on any guide (`production` means the live site, not a production build).
 */
export function isDemoAllowed(slug: string, production: boolean): boolean {
  return !production || slug === DEMO_GUIDE_SLUG;
}

export const DEMO_STAGES: readonly StageOrAfter[] = [...STAGES, "after"];

function firstValue(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : value;
}

export function parseDemoStage(value: unknown): StageOrAfter {
  const first = firstValue(value);
  return DEMO_STAGES.find((stage) => stage === first) ?? "before";
}

export function parseDemoOccasion(value: unknown): Occasion {
  const first = firstValue(value);
  return isOccasion(first) ? first : "birthday";
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Days from today to check-in and check-out that make each demo stage look right. */
const DEMO_OFFSETS: Record<StageOrAfter, [number, number]> = {
  before: [18, 21],
  arrival: [0, 3],
  during: [-1, 2],
  departure: [-2, 1],
  after: [-4, -1],
};

/**
 * Example stay for reviewing the UI. Costa Rica has no daylight saving time, so a fixed
 * -06:00 offset is right for these dates. The stage itself is forced by the caller.
 */
export function buildDemoStay(
  stage: StageOrAfter,
  occasion: Occasion,
  now: Date,
): Stay {
  const today = localMoment(now, DEFAULT_TIMEZONE).date;
  const [inDays, outDays] = DEMO_OFFSETS[stage];
  return {
    guestName: "Ana María",
    checkInAt: `${addDays(today, inDays)}T15:00:00-06:00`,
    checkOutAt: `${addDays(today, outDays)}T11:00:00-06:00`,
    guests: 2,
    language: "es",
    occasion,
    occasionNote: "",
    timezone: DEFAULT_TIMEZONE,
  };
}

const SANTA_TERESA = { lat: 9.646, lng: -85.17 };

export const DEMO_CONFIG: JourneyConfig = {
  earlyCheckIn: { mode: "free", price: 0 },
  lateCheckOut: { mode: "paid", price: 20 },
  wazeUrl: wazeHref(SANTA_TERESA.lat, SANTA_TERESA.lng),
  mapsUrl: mapsHref(SANTA_TERESA.lat, SANTA_TERESA.lng),
  reviewGoogleUrl: "https://www.google.com/maps",
  reviewAirbnbUrl: "https://www.airbnb.com/",
};

/**
 * Guide content used in development when the database cannot be reached, so the
 * journey UI can still be reviewed offline. Never used in production.
 */
export const DEMO_SAMPLE_GUIDE = {
  name: "Casa Nébora",
  content: {
    language: "es",
    tagline: "Casa de playa en Santa Teresa",
    welcome: {
      enabled: true,
      title: "Bienvenida",
      message: "Gracias por elegir Casa Nébora. Aquí tienes todo para disfrutar tu estadía.",
    },
    wifi: { enabled: true, network: "CasaNebora_Guest", password: "sol-y-mar-24", notes: "" },
    stay: { enabled: true, check_in: "15:00", check_out: "11:00", notes: "" },
    rules: {
      enabled: true,
      items: ["No se permite fumar dentro de la casa", "Silencio después de las 10 p. m."],
    },
    faq: {
      enabled: true,
      items: [
        { question: "¿Dónde dejo la basura?", answer: "Contenedor verde junto al portón. Pasan martes y viernes." },
        { question: "¿Hay supermercado cerca?", answer: "Sí, a 5 minutos en carro, abierto hasta las 8 p. m." },
      ],
    },
  },
} as const;
