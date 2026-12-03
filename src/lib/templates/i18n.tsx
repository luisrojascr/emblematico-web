/**
 * Fixed guide texts in ES/EN. Both languages are rendered and CSS (see
 * `[data-guide-lang]` in globals.css) shows only the chosen one, so switching
 * language needs no new request and keeps the page cache intact.
 * The text the host writes is not translated yet.
 */

export const GUIDE_LANGUAGES = ["es", "en"] as const;
export type GuideLanguage = (typeof GUIDE_LANGUAGES)[number];

export const GUIDE_TEXT = {
  welcome: { es: "Bienvenida", en: "Welcome" },
  wifi: { es: "Wi‑Fi", en: "Wi‑Fi" },
  network: { es: "Red", en: "Network" },
  password: { es: "Contraseña", en: "Password" },
  stay: { es: "Tu estadía", en: "Your stay" },
  checkIn: { es: "Llegada", en: "Check-in" },
  checkOut: { es: "Salida", en: "Check-out" },
  rules: {
    es: "Reglas de la casa",
    en: "House rules",
  },
  amenities: { es: "Servicios", en: "Amenities" },
  recommendations: {
    es: "Recomendaciones",
    en: "Recommendations",
  },
  tours: {
    es: "Tours recomendados",
    en: "Recommended tours",
  },
  wellness: {
    es: "Bienestar y gimnasio",
    en: "Wellness and gym",
  },
  shopping: {
    es: "Compras y servicios",
    en: "Shopping and services",
  },
  emergency: { es: "Emergencias", en: "Emergencies" },
  cleaning: { es: "Limpieza", en: "Cleaning" },
  minibar: {
    es: "Minibar y precios",
    en: "Minibar and prices",
  },
  taxi: { es: "Taxi", en: "Taxi" },
  parking: {
    es: "Parqueos cercanos",
    en: "Nearby parking",
  },
  faq: {
    es: "Preguntas frecuentes",
    en: "Frequently asked questions",
  },
  call: { es: "Llamar", en: "Call" },
  openLink: { es: "Abrir enlace", en: "Open link" },
  whatsapp: {
    es: "Escribir por WhatsApp",
    en: "Message us on WhatsApp",
  },
  madeWith: {
    es: "Página creada con",
    en: "Page made with",
  },
  reportGuide: {
    es: "Reportar esta guía",
    en: "Report this guide",
  },
  language: { es: "Idioma", en: "Language" },
  copy: { es: "Copiar", en: "Copy" },
  copied: { es: "Copiada", en: "Copied" },
} as const satisfies Record<string, Record<GuideLanguage, string>>;

export type GuideTextKey = keyof typeof GUIDE_TEXT;

/** A fixed text in both languages; CSS shows the active one. */
export function T({ k }: { k: GuideTextKey }) {
  const text = GUIDE_TEXT[k];
  return (
    <>
      {GUIDE_LANGUAGES.map((lang) => (
        <span key={lang} data-l={lang} lang={lang}>
          {text[lang]}
        </span>
      ))}
    </>
  );
}

/** Spanish default values that are replaced by the translated text. */
const DEFAULT_WELCOME = new Set(["bienvenido", "bienvenida", "bienvenidos"]);
const DEFAULT_WHATSAPP = new Set(["escribir por whatsapp"]);

export function isDefaultWelcome(title: string): boolean {
  return !title.trim() || DEFAULT_WELCOME.has(title.trim().toLowerCase());
}

export function isDefaultWhatsapp(label: string): boolean {
  return !label.trim() || DEFAULT_WHATSAPP.has(label.trim().toLowerCase());
}
