import type { GuideLanguage } from "@/lib/templates/i18n";

import type { Stay } from "./types";

type MessageInput = Pick<Stay, "guestName" | "checkInAt" | "checkOutAt" | "timezone"> & {
  property: string;
  link: string;
};

function day(iso: string, lang: GuideLanguage, timeZone: string): string {
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", timeZone }).format(
    new Date(iso),
  );
}

/**
 * Message the host pastes in the Airbnb or Booking chat, or sends by WhatsApp, with the
 * guest's personal link. Written in the guest's language, greeting them by first name.
 */
export function shareMessage(lang: GuideLanguage, input: MessageInput): string {
  const first = input.guestName.trim().split(/\s+/)[0] ?? "";
  const from = day(input.checkInAt, lang, input.timezone);
  const to = day(input.checkOutAt, lang, input.timezone);
  const { property, link } = input;
  switch (lang) {
    case "en":
      return `Hi ${first}! We're so glad to host you at ${property}. We made a guide just for your stay, from ${from} to ${to}: directions, how to get in, the Wi-Fi and anything you may need. Open it here: ${link}`;
    case "fr":
      return `Bonjour ${first} ! Nous sommes ravis de vous accueillir à ${property}. Nous avons préparé un guide rien que pour votre séjour, du ${from} au ${to} : l'itinéraire, l'accès au logement, le Wi-Fi et tout ce dont vous aurez besoin. Ouvrez-le ici : ${link}`;
    default:
      return `¡Hola, ${first}! Qué gusto recibirte en ${property}. Preparamos una guía solo para tu estadía, del ${from} al ${to}: cómo llegar, cómo entrar, el Wi-Fi y todo lo que necesites. Ábrela aquí: ${link}`;
  }
}

/** wa.me link that opens WhatsApp with the message, to the guest's number when known. */
export function whatsappShareHref(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
