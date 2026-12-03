import type { ReactNode } from "react";

import type { RequestKind } from "@/lib/stays/requests";
import { GUIDE_LANGUAGES, type GuideLanguage } from "@/lib/templates/i18n";

/**
 * Fixed texts of the guest journey in ES/EN. Like the rest of the guide, both languages
 * are rendered and CSS shows the chosen one (see `[data-l]` in globals.css).
 * `{name}` style placeholders are filled from `vars`.
 */
export const JOURNEY_TEXT = {
  stepBefore: { es: "Antes", en: "Before" },
  stepArrival: { es: "Llegada", en: "Arrival" },
  stepDuring: { es: "Estadía", en: "Stay" },
  stepDeparture: { es: "Salida", en: "Departure" },
  stepsLabel: { es: "Etapas de tu estadía", en: "Stages of your stay" },
  stepNow: { es: "(etapa actual)", en: "(current)" },
  viewingNext: {
    es: "Así se verá esta etapa de tu estadía.",
    en: "This is how this part of your stay will look.",
  },
  viewingPast: {
    es: "Esta etapa de tu estadía ya pasó.",
    en: "This part of your stay is behind you.",
  },
  backToToday: { es: "Volver a hoy", en: "Back to today" },
  showWholeGuide: { es: "Ver toda la guía", en: "See the whole guide" },
  showStageOnly: {
    es: "Ver solo lo de esta etapa",
    en: "Show only this stage",
  },
  nights: {
    es: "{from} al {to} · {n} noches",
    en: "{from} to {to} · {n} nights",
  },
  getThere: { es: "Cómo llegar", en: "Getting there" },
  openWaze: { es: "Abrir en Waze", en: "Open in Waze" },
  openMaps: { es: "Abrir en Maps", en: "Open in Maps" },
  doorCode: { es: "Código de la puerta", en: "Door code" },
  doorLocked: {
    es: "Aparecerá aquí el {date}, desde las {time}.",
    en: "It will show up here on {date}, from {time}.",
  },
  doorUntil: {
    es: "Vigente hasta tu salida, el {date}.",
    en: "Valid until you leave, on {date}.",
  },
  doorStuck: { es: "No abre", en: "It won't open" },
  arrivalTitle: { es: "Tu hora de llegada", en: "Your arrival time" },
  checkInAt: {
    es: "Check-in a las {time}.",
    en: "Check-in at {time}.",
  },
  checkOutAt: {
    es: "Salida a las {time}.",
    en: "Check-out at {time}.",
  },
  earlyHint: {
    es: "¿Llegas antes? Dinos a qué hora y tu anfitrión confirma.",
    en: "Arriving earlier? Tell us when and your host will confirm.",
  },
  earlyTitle: { es: "Check-in temprano", en: "Early check-in" },
  lateTitle: { es: "Salida tardía", en: "Late check-out" },
  lateHint: {
    es: "Sujeta a disponibilidad.",
    en: "Subject to availability.",
  },
  moreTime: { es: "¿Necesitas más tiempo?", en: "Need more time?" },
  free: { es: "Sin costo", en: "No charge" },
  ask: { es: "Pedir", en: "Request" },
  requested: { es: "Solicitado", en: "Requested" },
  send: { es: "Enviar solicitud", en: "Send request" },
  cancel: { es: "Cerrar", en: "Close" },
  payAfter: {
    es: "Se cobra solo si tu anfitrión lo aprueba. El anfitrión coordina el pago contigo.",
    en: "You are charged only if your host approves it. Your host arranges payment with you.",
  },
  total: { es: "Total", en: "Total" },
  timeLabel: { es: "Hora", en: "Time" },
  noteLabel: {
    es: "Nota para tu anfitrión (opcional)",
    en: "Note for your host (optional)",
  },
  helpButton: { es: "¿Necesitas ayuda?", en: "Need help?" },
  helpTitle: { es: "¿En qué te ayudamos?", en: "How can we help?" },
  helpSub: {
    es: "Tu anfitrión recibe el aviso por correo.",
    en: "Your host gets the notice by email.",
  },
  helpClean: { es: "Limpieza extra", en: "Extra cleaning" },
  helpBroken: { es: "Algo no funciona", en: "Something is not working" },
  helpTowels: { es: "Toallas o sábanas", en: "Towels or sheets" },
  helpOther: { es: "Otra solicitud", en: "Something else" },
  detailsLabel: { es: "Cuéntanos más", en: "Tell us more" },
  yourRequests: { es: "Tus solicitudes", en: "Your requests" },
  pending: { es: "Pendiente", en: "Pending" },
  approved: { es: "Aprobada", en: "Approved" },
  declined: { es: "No disponible", en: "Not available" },
  pendingHint: {
    es: "Tu anfitrión responde por correo.",
    en: "Your host replies by email.",
  },
  sentToast: {
    es: "Solicitud enviada. Te avisamos por correo.",
    en: "Request sent. We will let you know by email.",
  },
  sendFailed: {
    es: "No pudimos enviar tu solicitud. Inténtalo de nuevo o escríbele a tu anfitrión.",
    en: "We couldn't send your request. Try again or message your host.",
  },
  sendRate: {
    es: "Enviaste muchas solicitudes seguidas. Espera un rato o escríbele a tu anfitrión.",
    en: "You sent many requests in a row. Wait a while or message your host.",
  },
  quickTitle: { es: "Pide lo que necesites", en: "Ask for what you need" },
  beforeLeaving: { es: "Antes de salir", en: "Before you leave" },
  checkLights: {
    es: "Apaga luces y aire acondicionado",
    en: "Turn off lights and air conditioning",
  },
  checkKeys: {
    es: "Deja las llaves en la entrada",
    en: "Leave the keys at the entrance",
  },
  checkDoors: {
    es: "Cierra puertas y ventanas",
    en: "Close doors and windows",
  },
  checkTrash: {
    es: "Saca la basura al contenedor",
    en: "Take the trash to the bin",
  },
  progress: {
    es: "{done} de {total} listos",
    en: "{done} of {total} done",
  },
  allDone: { es: "Todo listo. Buen viaje.", en: "All set. Safe travels." },
  rateTitle: { es: "¿Cómo estuvo tu estadía?", en: "How was your stay?" },
  rateHint: {
    es: "Toca las estrellas para calificar.",
    en: "Tap the stars to rate.",
  },
  rateStars: { es: "{n} estrellas", en: "{n} stars" },
  thanksGood: {
    es: "Gracias, nos alegra mucho. ¿Nos ayudas contando tu experiencia?",
    en: "Thank you, that makes us happy. Would you share your experience?",
  },
  reviewGoogle: { es: "Reseñar en Google", en: "Review on Google" },
  reviewAirbnb: { es: "Reseñar en Airbnb", en: "Review on Airbnb" },
  sorry: {
    es: "Lamentamos que no fuera perfecto. Cuéntale a tu anfitrión qué mejorar. Es privado.",
    en: "We are sorry it was not perfect. Tell your host what to improve. It stays private.",
  },
  sendComment: { es: "Enviar comentario", en: "Send comment" },
  commentSent: {
    es: "Gracias por contárnoslo. Tu anfitrión lo leerá.",
    en: "Thanks for telling us. Your host will read it.",
  },
} as const satisfies Record<string, Record<GuideLanguage, string>>;

export type JourneyTextKey = keyof typeof JOURNEY_TEXT;

/** Title of each request kind, shared by the cards, the sheet and the request list. */
export const REQUEST_TITLE: Record<RequestKind, JourneyTextKey> = {
  early: "earlyTitle",
  late: "lateTitle",
  clean: "helpClean",
  broken: "helpBroken",
  towels: "helpTowels",
  other: "helpOther",
};

function fill(template: string, vars: Record<string, string | number> | undefined): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}

/** A journey text in both languages; CSS shows the active one. */
export function JT({
  k,
  vars,
}: {
  k: JourneyTextKey;
  vars?: Record<string, string | number>;
}) {
  return <EachLanguage render={(lang) => fill(JOURNEY_TEXT[k][lang], vars)} />;
}

/** Plain string in one language (for attributes such as aria-label). */
export function jt(
  k: JourneyTextKey,
  lang: GuideLanguage,
  vars?: Record<string, string | number>,
): string {
  return fill(JOURNEY_TEXT[k][lang], vars);
}

/** Renders `render(lang)` once per language so CSS can pick the visible one. */
export function EachLanguage({ render }: { render: (lang: GuideLanguage) => ReactNode }) {
  return (
    <>
      {GUIDE_LANGUAGES.map((lang) => (
        <span key={lang} data-l={lang} lang={lang}>
          {render(lang)}
        </span>
      ))}
    </>
  );
}

/** "12 de diciembre" in each language, in the property's time zone. */
export function formatDay(iso: string, lang: GuideLanguage, timeZone: string): string {
  return new Intl.DateTimeFormat(lang, {
    day: "numeric",
    month: "long",
    timeZone,
  }).format(new Date(iso));
}

/** "3:00 PM" style time of an instant in the property's time zone. */
export function formatClock(iso: string, lang: GuideLanguage, timeZone: string): string {
  return new Intl.DateTimeFormat(lang, {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
}

/** A local "HH:MM" time as the guest reads it ("2:00 PM", "14:00"). */
export function formatHm(hm: string, lang: GuideLanguage): string {
  const [hours, minutes] = hm.split(":").map(Number);
  return new Intl.DateTimeFormat(lang, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, 0, 1, hours, minutes)));
}
