import type { GuideLanguage } from "@/lib/templates/i18n";

import type { Occasion, StageOrAfter } from "./types";

type Lang3 = Record<GuideLanguage, string>;

/** How each occasion is named inside a sentence, and a short wish for the arrival screen. */
const OCCASION_COPY: Record<Occasion, { flavor: Lang3; wish: Lang3; tag: Lang3 }> = {
  birthday: {
    tag: { es: "Feliz cumpleaños", en: "Happy birthday", fr: "Joyeux anniversaire" },
    flavor: { es: "tu cumpleaños", en: "your birthday", fr: "votre anniversaire" },
    wish: {
      es: "Que tu cumpleaños empiece con calma.",
      en: "May your birthday start out calm and easy.",
      fr: "Que votre anniversaire commence en douceur.",
    },
  },
  couple: {
    tag: { es: "Escapada en pareja", en: "Couple's getaway", fr: "Escapade en couple" },
    flavor: { es: "su escapada en pareja", en: "your couple's getaway", fr: "votre escapade en couple" },
    wish: {
      es: "Disfruten estos días sin prisa.",
      en: "Enjoy these days with no rush.",
      fr: "Profitez de ces jours sans vous presser.",
    },
  },
  family: {
    tag: { es: "Viaje en familia", en: "Family trip", fr: "Voyage en famille" },
    flavor: { es: "su viaje en familia", en: "your family trip", fr: "votre voyage en famille" },
    wish: {
      es: "La casa está lista para toda la familia.",
      en: "The house is ready for the whole family.",
      fr: "La maison est prête pour toute la famille.",
    },
  },
  anniversary: {
    tag: { es: "Feliz aniversario", en: "Happy anniversary", fr: "Joyeux anniversaire de mariage" },
    flavor: { es: "su aniversario", en: "your anniversary", fr: "votre anniversaire de mariage" },
    wish: {
      es: "Que celebren con tranquilidad.",
      en: "May you celebrate in peace and quiet.",
      fr: "Célébrez en toute tranquillité.",
    },
  },
  honeymoon: {
    tag: { es: "Luna de miel", en: "Honeymoon", fr: "Lune de miel" },
    flavor: { es: "su luna de miel", en: "your honeymoon", fr: "votre lune de miel" },
    wish: {
      es: "Felicidades. Aquí empieza su historia juntos.",
      en: "Congratulations. Your story together starts here.",
      fr: "Félicitations. Votre histoire à deux commence ici.",
    },
  },
  friends: {
    tag: { es: "Viaje con amigos", en: "Trip with friends", fr: "Voyage entre amis" },
    flavor: { es: "su viaje con amigos", en: "your trip with friends", fr: "votre voyage entre amis" },
    wish: {
      es: "Que se rían mucho estos días.",
      en: "May you laugh a lot these days.",
      fr: "Que ces jours soient pleins de rires.",
    },
  },
  work: {
    tag: { es: "Viaje de trabajo", en: "Work trip", fr: "Voyage d'affaires" },
    flavor: { es: "tu viaje de trabajo", en: "your work trip", fr: "votre voyage d'affaires" },
    wish: {
      es: "Aquí tienes lo necesario para trabajar y descansar.",
      en: "Everything you need to work and rest is here.",
      fr: "Tout pour travailler et vous reposer est ici.",
    },
  },
  other: {
    tag: { es: "Tu estadía", en: "Your stay", fr: "Votre séjour" },
    flavor: { es: "tu estadía", en: "your stay", fr: "votre séjour" },
    wish: {
      es: "Esperamos que te sientas como en casa.",
      en: "We hope you feel right at home.",
      fr: "Nous espérons que vous vous sentirez chez vous.",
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
          fr: `Bonjour ${first}. Tout est prêt pour ${o.flavor.fr}`,
        }[lang],
        text: {
          es: "Aquí tienes todo para llegar sin preguntas.",
          en: "Here is everything you need to arrive with no questions.",
          fr: "Voici tout ce qu'il faut pour arriver sans question.",
        }[lang],
      };
    case "arrival":
      return {
        tag: o.tag[lang],
        title: {
          es: `Te damos la bienvenida, ${first}`,
          en: `Welcome, ${first}`,
          fr: `Bienvenue, ${first}`,
        }[lang],
        text: o.wish[lang],
      };
    case "during":
      return {
        tag: o.tag[lang],
        title: { es: `Buen día, ${first}`, en: `Good day, ${first}`, fr: `Bonjour ${first}` }[lang],
        text: {
          es: "Pídenos lo que necesites. Tu anfitrión recibe el aviso al instante.",
          en: "Ask for anything you need. Your host is notified right away.",
          fr: "Demandez ce dont vous avez besoin. Votre hôte est prévenu aussitôt.",
        }[lang],
      };
    case "departure":
      return {
        tag: {
          es: "Tu salida",
          en: "Your departure",
          fr: "Votre départ",
        }[lang],
        title: {
          es: `Gracias por tu visita, ${first}`,
          en: `Thank you for staying, ${first}`,
          fr: `Merci de votre séjour, ${first}`,
        }[lang],
        text: {
          es: "Esto es lo único que falta antes de irte.",
          en: "This is all that is left before you go.",
          fr: "Voici tout ce qu'il reste à faire avant de partir.",
        }[lang],
      };
    default:
      return {
        tag: { es: "Hasta pronto", en: "See you soon", fr: "À bientôt" }[lang],
        title: {
          es: `Gracias por visitarnos, ${first}`,
          en: `Thanks for visiting, ${first}`,
          fr: `Merci de votre visite, ${first}`,
        }[lang],
        text: {
          es: "Ojalá vuelvas pronto.",
          en: "We hope to see you again soon.",
          fr: "Nous espérons vous revoir bientôt.",
        }[lang],
      };
  }
}
