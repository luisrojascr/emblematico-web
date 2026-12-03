import type { GuideLanguage } from "@/lib/templates/i18n";

import type { Occasion, StageOrAfter } from "./types";

type ByLanguage = Record<GuideLanguage, string>;

/** How each occasion is named inside a sentence, and a short wish for the arrival screen. */
const OCCASION_COPY: Record<Occasion, { flavor: ByLanguage; wish: ByLanguage; tag: ByLanguage }> = {
  birthday: {
    tag: { es: "Feliz cumpleaños", en: "Happy birthday" },
    flavor: { es: "tu cumpleaños", en: "your birthday" },
    wish: {
      es: "Que tu cumpleaños empiece con calma.",
      en: "May your birthday start out calm and easy.",
    },
  },
  couple: {
    tag: { es: "Escapada en pareja", en: "Couple's getaway" },
    flavor: { es: "su escapada en pareja", en: "your couple's getaway" },
    wish: {
      es: "Disfruten estos días sin prisa.",
      en: "Enjoy these days with no rush.",
    },
  },
  family: {
    tag: { es: "Viaje en familia", en: "Family trip" },
    flavor: { es: "su viaje en familia", en: "your family trip" },
    wish: {
      es: "La casa está lista para toda la familia.",
      en: "The house is ready for the whole family.",
    },
  },
  anniversary: {
    tag: { es: "Feliz aniversario", en: "Happy anniversary" },
    flavor: { es: "su aniversario", en: "your anniversary" },
    wish: {
      es: "Que celebren con tranquilidad.",
      en: "May you celebrate in peace and quiet.",
    },
  },
  honeymoon: {
    tag: { es: "Luna de miel", en: "Honeymoon" },
    flavor: { es: "su luna de miel", en: "your honeymoon" },
    wish: {
      es: "Felicidades. Aquí empieza su historia juntos.",
      en: "Congratulations. Your story together starts here.",
    },
  },
  friends: {
    tag: { es: "Viaje con amigos", en: "Trip with friends" },
    flavor: { es: "su viaje con amigos", en: "your trip with friends" },
    wish: {
      es: "Que se rían mucho estos días.",
      en: "May you laugh a lot these days.",
    },
  },
  work: {
    tag: { es: "Viaje de trabajo", en: "Work trip" },
    flavor: { es: "tu viaje de trabajo", en: "your work trip" },
    wish: {
      es: "Aquí tienes lo necesario para trabajar y descansar.",
      en: "Everything you need to work and rest is here.",
    },
  },
  other: {
    tag: { es: "Tu estadía", en: "Your stay" },
    flavor: { es: "tu estadía", en: "your stay" },
    wish: {
      es: "Esperamos que te sientas como en casa.",
      en: "We hope you feel right at home.",
    },
  },
};

export type HeroCopy = { tag: string; title: string; text: string };

/** Greeting for the top of the guide, personalized by stage, occasion and guest name. */
export function heroCopy(
  stage: StageOrAfter,
  occasion: Occasion,
  name: string,
  lang: GuideLanguage,
): HeroCopy {
  const o = OCCASION_COPY[occasion];
  const first = name.trim().split(/\s+/)[0] ?? "";
  switch (stage) {
    case "before":
      return {
        tag: o.tag[lang],
        title: {
          es: `Hola, ${first}. Todo listo para ${o.flavor.es}`,
          en: `Hi, ${first}. Everything is ready for ${o.flavor.en}`,
        }[lang],
        text: {
          es: "Aquí tienes todo para llegar sin preguntas.",
          en: "Here is everything you need to arrive with no questions.",
        }[lang],
      };
    case "arrival":
      return {
        tag: o.tag[lang],
        title: {
          es: `Te damos la bienvenida, ${first}`,
          en: `Welcome, ${first}`,
        }[lang],
        text: o.wish[lang],
      };
    case "during":
      return {
        tag: o.tag[lang],
        title: { es: `Buen día, ${first}`, en: `Good day, ${first}` }[lang],
        text: {
          es: "Pídenos lo que necesites. Tu anfitrión recibe el aviso al instante.",
          en: "Ask for anything you need. Your host is notified right away.",
        }[lang],
      };
    case "departure":
      return {
        tag: {
          es: "Tu salida",
          en: "Your departure",
        }[lang],
        title: {
          es: `Gracias por tu visita, ${first}`,
          en: `Thank you for staying, ${first}`,
        }[lang],
        text: {
          es: "Esto es lo único que falta antes de irte.",
          en: "This is all that is left before you go.",
        }[lang],
      };
    default:
      return {
        tag: { es: "Hasta pronto", en: "See you soon" }[lang],
        title: {
          es: `Gracias por visitarnos, ${first}`,
          en: `Thanks for visiting, ${first}`,
        }[lang],
        text: {
          es: "Ojalá vuelvas pronto.",
          en: "We hope to see you again soon.",
        }[lang],
      };
  }
}
