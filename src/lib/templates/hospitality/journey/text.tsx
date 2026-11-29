import type { ReactNode } from "react";

import type { RequestKind } from "@/lib/stays/requests";
import { GUIDE_LANGUAGES, type GuideLanguage } from "@/lib/templates/i18n";

/**
 * Fixed texts of the guest journey in ES/EN/FR. Like the rest of the guide, all three
 * languages are rendered and CSS shows the chosen one (see `[data-l]` in globals.css).
 * `{name}` style placeholders are filled from `vars`.
 */
export const JOURNEY_TEXT = {
  stepBefore: { es: "Antes", en: "Before", fr: "Avant" },
  stepArrival: { es: "Llegada", en: "Arrival", fr: "Arrivée" },
  stepDuring: { es: "Estadía", en: "Stay", fr: "Séjour" },
  stepDeparture: { es: "Salida", en: "Departure", fr: "Départ" },
  stepsLabel: { es: "Etapas de tu estadía", en: "Stages of your stay", fr: "Étapes de votre séjour" },
  nights: {
    es: "{from} al {to} · {n} noches",
    en: "{from} to {to} · {n} nights",
    fr: "Du {from} au {to} · {n} nuits",
  },
  getThere: { es: "Cómo llegar", en: "Getting there", fr: "Pour venir" },
  openWaze: { es: "Abrir en Waze", en: "Open in Waze", fr: "Ouvrir dans Waze" },
  openMaps: { es: "Abrir en Maps", en: "Open in Maps", fr: "Ouvrir dans Maps" },
  doorCode: { es: "Código de la puerta", en: "Door code", fr: "Code de la porte" },
  doorLocked: {
    es: "Aparecerá aquí el {date}, desde las {time}.",
    en: "It will show up here on {date}, from {time}.",
    fr: "Il apparaîtra ici le {date}, à partir de {time}.",
  },
  doorUntil: {
    es: "Vigente hasta tu salida, el {date}.",
    en: "Valid until you leave, on {date}.",
    fr: "Valable jusqu'à votre départ, le {date}.",
  },
  doorStuck: { es: "No abre", en: "It won't open", fr: "Ça ne s'ouvre pas" },
  arrivalTitle: { es: "Tu hora de llegada", en: "Your arrival time", fr: "Votre heure d'arrivée" },
  checkInAt: {
    es: "Check-in a las {time}.",
    en: "Check-in at {time}.",
    fr: "Arrivée à partir de {time}.",
  },
  checkOutAt: {
    es: "Salida a las {time}.",
    en: "Check-out at {time}.",
    fr: "Départ à {time}.",
  },
  earlyHint: {
    es: "¿Llegas antes? Dinos a qué hora y tu anfitrión confirma.",
    en: "Arriving earlier? Tell us when and your host will confirm.",
    fr: "Vous arrivez plus tôt ? Dites-nous quand et votre hôte confirmera.",
  },
  earlyTitle: { es: "Check-in temprano", en: "Early check-in", fr: "Arrivée anticipée" },
  lateTitle: { es: "Salida tardía", en: "Late check-out", fr: "Départ tardif" },
  lateHint: {
    es: "Sujeta a disponibilidad.",
    en: "Subject to availability.",
    fr: "Selon disponibilité.",
  },
  moreTime: { es: "¿Necesitas más tiempo?", en: "Need more time?", fr: "Besoin de plus de temps ?" },
  free: { es: "Sin costo", en: "No charge", fr: "Gratuit" },
  ask: { es: "Pedir", en: "Request", fr: "Demander" },
  requested: { es: "Solicitado", en: "Requested", fr: "Demandé" },
  send: { es: "Enviar solicitud", en: "Send request", fr: "Envoyer la demande" },
  cancel: { es: "Cerrar", en: "Close", fr: "Fermer" },
  payAfter: {
    es: "Se cobra solo si tu anfitrión lo aprueba. El anfitrión coordina el pago contigo.",
    en: "You are charged only if your host approves it. Your host arranges payment with you.",
    fr: "Vous ne payez que si votre hôte accepte. Votre hôte organise le paiement avec vous.",
  },
  total: { es: "Total", en: "Total", fr: "Total" },
  timeLabel: { es: "Hora", en: "Time", fr: "Heure" },
  noteLabel: {
    es: "Nota para tu anfitrión (opcional)",
    en: "Note for your host (optional)",
    fr: "Note pour votre hôte (facultatif)",
  },
  helpButton: { es: "¿Necesitas ayuda?", en: "Need help?", fr: "Besoin d'aide ?" },
  helpTitle: { es: "¿En qué te ayudamos?", en: "How can we help?", fr: "Comment pouvons-nous aider ?" },
  helpSub: {
    es: "Tu anfitrión recibe el aviso por correo.",
    en: "Your host gets the notice by email.",
    fr: "Votre hôte reçoit l'avis par courriel.",
  },
  helpClean: { es: "Limpieza extra", en: "Extra cleaning", fr: "Ménage supplémentaire" },
  helpBroken: { es: "Algo no funciona", en: "Something is not working", fr: "Quelque chose ne marche pas" },
  helpTowels: { es: "Toallas o sábanas", en: "Towels or sheets", fr: "Serviettes ou draps" },
  helpOther: { es: "Otra solicitud", en: "Something else", fr: "Autre demande" },
  detailsLabel: { es: "Cuéntanos más", en: "Tell us more", fr: "Dites-nous en plus" },
  yourRequests: { es: "Tus solicitudes", en: "Your requests", fr: "Vos demandes" },
  pending: { es: "Pendiente", en: "Pending", fr: "En attente" },
  approved: { es: "Aprobada", en: "Approved", fr: "Acceptée" },
  declined: { es: "No disponible", en: "Not available", fr: "Indisponible" },
  pendingHint: {
    es: "Tu anfitrión responde por correo.",
    en: "Your host replies by email.",
    fr: "Votre hôte répond par courriel.",
  },
  sentToast: {
    es: "Solicitud enviada. Te avisamos por correo.",
    en: "Request sent. We will let you know by email.",
    fr: "Demande envoyée. Nous vous écrivons par courriel.",
  },
  sendFailed: {
    es: "No pudimos enviar tu solicitud. Inténtalo de nuevo o escríbele a tu anfitrión.",
    en: "We couldn't send your request. Try again or message your host.",
    fr: "Impossible d'envoyer votre demande. Réessayez ou écrivez à votre hôte.",
  },
  sendRate: {
    es: "Enviaste muchas solicitudes seguidas. Espera un rato o escríbele a tu anfitrión.",
    en: "You sent many requests in a row. Wait a while or message your host.",
    fr: "Vous avez envoyé beaucoup de demandes d'affilée. Patientez un peu ou écrivez à votre hôte.",
  },
  quickTitle: { es: "Pide lo que necesites", en: "Ask for what you need", fr: "Demandez ce qu'il vous faut" },
  beforeLeaving: { es: "Antes de salir", en: "Before you leave", fr: "Avant de partir" },
  checkLights: {
    es: "Apaga luces y aire acondicionado",
    en: "Turn off lights and air conditioning",
    fr: "Éteignez lumières et climatisation",
  },
  checkKeys: {
    es: "Deja las llaves en la entrada",
    en: "Leave the keys at the entrance",
    fr: "Laissez les clés à l'entrée",
  },
  checkDoors: {
    es: "Cierra puertas y ventanas",
    en: "Close doors and windows",
    fr: "Fermez portes et fenêtres",
  },
  checkTrash: {
    es: "Saca la basura al contenedor",
    en: "Take the trash to the bin",
    fr: "Sortez les poubelles",
  },
  progress: {
    es: "{done} de {total} listos",
    en: "{done} of {total} done",
    fr: "{done} sur {total} faits",
  },
  allDone: { es: "Todo listo. Buen viaje.", en: "All set. Safe travels.", fr: "Tout est prêt. Bon voyage." },
  rateTitle: { es: "¿Cómo estuvo tu estadía?", en: "How was your stay?", fr: "Comment était votre séjour ?" },
  rateHint: {
    es: "Toca las estrellas para calificar.",
    en: "Tap the stars to rate.",
    fr: "Touchez les étoiles pour noter.",
  },
  rateStars: { es: "{n} estrellas", en: "{n} stars", fr: "{n} étoiles" },
  thanksGood: {
    es: "Gracias, nos alegra mucho. ¿Nos ayudas contando tu experiencia?",
    en: "Thank you, that makes us happy. Would you share your experience?",
    fr: "Merci, cela nous fait plaisir. Voulez-vous partager votre expérience ?",
  },
  reviewGoogle: { es: "Reseñar en Google", en: "Review on Google", fr: "Avis sur Google" },
  reviewAirbnb: { es: "Reseñar en Airbnb", en: "Review on Airbnb", fr: "Avis sur Airbnb" },
  sorry: {
    es: "Lamentamos que no fuera perfecto. Cuéntale a tu anfitrión qué mejorar. Es privado.",
    en: "We are sorry it was not perfect. Tell your host what to improve. It stays private.",
    fr: "Désolé que ce ne soit pas parfait. Dites à votre hôte quoi améliorer. C'est privé.",
  },
  sendComment: { es: "Enviar comentario", en: "Send comment", fr: "Envoyer le commentaire" },
  commentSent: {
    es: "Gracias por contárnoslo. Tu anfitrión lo leerá.",
    en: "Thanks for telling us. Your host will read it.",
    fr: "Merci de nous le dire. Votre hôte le lira.",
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

/** A journey text in the three languages; CSS shows the active one. */
export function JT({
  k,
  vars,
}: {
  k: JourneyTextKey;
  vars?: Record<string, string | number>;
}) {
  return <L3 render={(lang) => fill(JOURNEY_TEXT[k][lang], vars)} />;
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
export function L3({ render }: { render: (lang: GuideLanguage) => ReactNode }) {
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
