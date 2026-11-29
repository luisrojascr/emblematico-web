import { PANEL_EDITOR_TEXT } from "./editor-messages";
import { PANEL_PLAN_TEXT } from "./plan-messages";
import { PANEL_STAYS_TEXT } from "./stays-messages";

export const PANEL_LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
] as const;

export type PanelLanguage = (typeof PANEL_LANGUAGES)[number]["value"];
export const PANEL_LANGUAGE_COOKIE = "emblematico-panel-language";
export const PANEL_LOCALES: Record<PanelLanguage, string> = {
  es: "es-CR",
  en: "en-US",
};

export function isPanelLanguage(value: unknown): value is PanelLanguage {
  return PANEL_LANGUAGES.some((language) => language.value === value);
}

export function panelLanguage(value: unknown): PanelLanguage {
  return isPanelLanguage(value) ? value : "es";
}

// Spanish source strings are also the fallback. Only interface copy belongs
// here: property names, guide content and other customer data stay verbatim.
export const PANEL_TEXT: Readonly<Record<string, { en: string }>> =
  {
    ...PANEL_EDITOR_TEXT,
    ...PANEL_PLAN_TEXT,
    ...PANEL_STAYS_TEXT,
    "Idioma del panel": {
      en: "Dashboard language",
    },
    Inicio: { en: "Home" },
    Cuenta: { en: "Account" },
    Original: { en: "Original" },
    "Disponible en los planes de pago.": {
      en: "Available on the paid plans.",
    },
    "Ejemplo: 2222 3333": { en: "Example: 2222 3333" },
    "Producto": { en: "Product" },
    "Precio": { en: "Price" },
    "Ejemplo: $3 o ₡1.500": { en: "Example: $3 or ₡1,500" },
    "Pregunta": { en: "Question" },
    "Respuesta": { en: "Answer" },
    "Información de limpieza": { en: "Cleaning information" },
    "Horarios, cambio de sábanas, qué deben dejar listo…": { en: "Schedule, linen changes, what guests should leave ready…" },
    "Agregar tour": { en: "Add tour" },
    "Agregar lugar": { en: "Add place" },
    "Agregar parqueo": { en: "Add parking" },
    "Agregar contacto": { en: "Add contact" },
    "Agregar compañía": { en: "Add company" },
    "Agregar producto": { en: "Add product" },
    "Agregar pregunta": { en: "Add question" },
    "Bienestar y gimnasio": { en: "Wellness and gym" },
    "Compras y servicios": { en: "Shopping and services" },
    "Emergencias": { en: "Emergencies" },
    "Limpieza": { en: "Cleaning" },
    "Taxi": { en: "Taxi" },
    "Excursiones y actividades que recomiendas.": { en: "Tours and activities you recommend." },
    "Spa, bienestar y gimnasios cercanos.": { en: "Nearby spas, wellness and gyms." },
    "Supermercados, farmacias y licorerías cercanas.": { en: "Nearby supermarkets, pharmacies and liquor stores." },
    "Números de emergencia y hospitales más cercanos.": { en: "Emergency numbers and the nearest hospitals." },
    "Información sobre la limpieza para los huéspedes.": { en: "Cleaning information for guests." },
    "Qué hay en el minibar y cuánto cuesta.": { en: "What is in the minibar and what it costs." },
    "Compañías de taxi con teléfonos y enlaces.": { en: "Taxi companies with phone numbers and links." },
    "Dónde estacionar cerca de la casa.": { en: "Where to park near the house." },
    "Respuestas a lo que más te preguntan.": { en: "Answers to what guests ask most." },
    "{done} de {total} textos al día": {
      en: "{done} of {total} texts up to date",
    },
    "Editar guía": { en: "Edit guide" },
    "Código QR": { en: "QR code" },
    "Ver guía ↗": { en: "View guide ↗" },
    "1 lugar": { en: "1 place" },
    "Se quitará al guardar.": {
      en: "It will be removed when you save.",
    },
    "Foto actual": { en: "Current photo" },
    "Subir foto": { en: "Upload photo" },
    Deshacer: { en: "Undo" },
    "Otro color": { en: "Other color" },
    "Elegir otro color": { en: "Pick another color" },
    "Se usa en la portada y en los botones de tu guía.": {
      en: "Used on the cover and on your guide's buttons.",
    },
    Verde: { en: "Green" },
    "Verde azulado": { en: "Teal" },
    Arena: { en: "Sand" },
    Dorado: { en: "Gold" },
    Terracota: { en: "Terracotta" },
    Azul: { en: "Blue" },
    Violeta: { en: "Violet" },
    Rosa: { en: "Pink" },
    "Mis hospedajes": { en: "My properties" },
    Productos: { en: "Products" },
    Configuración: { en: "Settings" },
    "Mi cuenta": { en: "My account" },
    Panel: { en: "Dashboard" },
    Administración: { en: "Administration" },
    Salir: { en: "Sign out" },
    "Cerrar sesión": { en: "Sign out" },
    "emblemático, inicio del panel": {
      en: "emblemático, dashboard home",
    },
    "Cargando...": { en: "Loading..." },
    "Buenos días": { en: "Good morning" },
    "Buenas tardes": { en: "Good afternoon" },
    "Buenas noches": { en: "Good evening" },
    "Crea tu primera guía": {
      en: "Create your first guide",
    },
    "Una página que tus huéspedes abren al escanear un código en la pared. Empieza con el nombre: lo demás puede esperar.":
      {
        en: "A page your guests open by scanning a code on the wall. Start with the name: the rest can wait.",
      },
    "+ Crear guía": { en: "+ Create guide" },
    "Crear guía": { en: "Create guide" },
    "Tu plan no incluye más hospedajes. Escríbenos para ampliarlo.": {
      en: "Your plan does not include more properties. Contact us to upgrade.",
    },
    "Toma cerca de un minuto. Tu código funciona desde que existe la guía.": {
      en: "It takes about a minute. Your code works as soon as the guide exists.",
    },
    "Tus hospedajes": { en: "Your properties" },
    "Ver todos": { en: "View all" },
    "Aún no tienes hospedajes.": {
      en: "You don’t have any properties yet.",
    },
    "{count} hospedajes. {live} publicados.": {
      en: "{count} properties. {live} published.",
    },
    "1 hospedaje. {live} publicados.": {
      en: "1 property. {live} published.",
    },
    "+ Agregar hospedaje": {
      en: "+ Add property",
    },
    "Agregar hospedaje": { en: "Add property" },
    "Ya usaste los hospedajes de tu plan.": {
      en: "You have used all the properties included in your plan.",
    },
    "Escríbenos para ampliarlo": {
      en: "Contact us to upgrade",
    },
    Borrador: { en: "Draft" },
    Publicada: { en: "Published" },
    Despublicada: { en: "Unpublished" },
    "Fuera de línea": { en: "Offline" },
    Suspendido: { en: "Suspended" },
    Archivado: { en: "Archived" },
    Activo: { en: "Active" },
    "Sin borrador": { en: "No draft" },
    "Guía publicada": { en: "Guide published" },
    "Borrador sin publicar": {
      en: "Unpublished draft",
    },
    Ruta: { en: "Breadcrumb" },
    "Abrir guía ↗": { en: "Open guide ↗" },
    "Contenido de la guía": { en: "Guide content" },
    "Vista previa": { en: "Preview" },
    "Compartir y QR": { en: "Share and QR" },
    Guía: { en: "Guide" },
    "Secciones del hospedaje": {
      en: "Property sections",
    },
    "Las piezas físicas de tus hospedajes y otras ideas para tus huéspedes.": {
      en: "Physical products for your properties and more ideas for your guests.",
    },
    "Tus productos": { en: "Your products" },
    "Todavía no tienes productos físicos.": {
      en: "You don’t have any physical products yet.",
    },
    "La pieza de bienvenida 3D con tu código QR es la favorita de los anfitriones. Cuando hagas un pedido, aquí verás su estado.":
      {
        en: "The 3D welcome piece with your QR code is a host favorite. Once you place an order, you can track its status here.",
      },
    Hospedaje: { en: "Property" },
    Solicitado: { en: "Requested" },
    "En producción": { en: "In production" },
    Enviado: { en: "Shipped" },
    Entregado: { en: "Delivered" },
    "Recomendados para ti": {
      en: "Recommended for you",
    },
    "Ver catálogo completo": {
      en: "View full catalog",
    },
    Solicitar: { en: "Request" },
    "Ver detalle": { en: "View details" },
    CUENTA: { en: "ACCOUNT" },
    "Tu correo ({email}) lo cambia el equipo de emblemático: escríbenos si lo necesitas.":
      {
        en: "The emblemático team can change your email ({email}): contact us if needed.",
      },
    Contraseña: { en: "Password" },
    "Cambiar contraseña": {
      en: "Change password",
    },
    SUSCRIPCIÓN: { en: "SUBSCRIPTION" },
    "Plan actual": { en: "Current plan" },
    "Se renueva o vence": {
      en: "Renews or expires",
    },
    "LO QUE TIENES": { en: "WHAT’S INCLUDED" },
    "CAMBIAR DE PLAN": { en: "CHANGE PLAN" },
    "Tu plan": { en: "Your plan" },
    Cotiza: { en: "Get a quote" },
    "al año": { en: "per year" },
    "al mes": { en: "per month" },
    "Periodo de facturación": {
      en: "Billing period",
    },
    Anual: { en: "Yearly" },
    Mensual: { en: "Monthly" },
    "Ahorra hasta": { en: "Save up to" },
    Ahorras: { en: "You save" },
    "Por ahora los cambios de plan se confirman con nuestro equipo: elige uno y te contactamos para el pago (tarjeta o SINPE Móvil). Cambiar a un plan menor conserva todo lo que escribiste.":
      {
        en: "Plan changes are currently confirmed with our team: choose one and we’ll contact you for payment (card or SINPE Móvil). Downgrading keeps everything you’ve written.",
      },
    Nombre: { en: "Name" },
    "Guardando...": { en: "Saving..." },
    Guardar: { en: "Save" },
    "Tu contraseña": { en: "Your password" },
    "Bienvenido. Crea una contraseña para entrar la próxima vez con tu correo.":
      {
        en: "Welcome. Create a password to sign in with your email next time.",
      },
    "Elige una contraseña nueva para entrar con tu correo.": {
      en: "Choose a new password to sign in with your email.",
    },
    "Contraseña nueva": { en: "New password" },
    "Al menos 8 caracteres.": {
      en: "At least 8 characters.",
    },
    "Repite la contraseña": {
      en: "Repeat password",
    },
    "Guardar contraseña": {
      en: "Save password",
    },
    "Escribe tu nombre.": {
      en: "Enter your name.",
    },
    "Máximo 120 caracteres.": {
      en: "Maximum 120 characters.",
    },
    "No pudimos guardar tu nombre.": {
      en: "We couldn’t save your name.",
    },
    "Nombre guardado.": { en: "Name saved." },
    "Usa al menos 8 caracteres.": {
      en: "Use at least 8 characters.",
    },
    "Usa como máximo 72 caracteres.": {
      en: "Use no more than 72 characters.",
    },
    "Las contraseñas no coinciden.": {
      en: "Passwords do not match.",
    },
    "Esa ya es tu contraseña. Elige una distinta.": {
      en: "That is already your password. Choose a different one.",
    },
    "Esa contraseña es muy débil o aparece en filtraciones. Prueba otra.": {
      en: "That password is too weak or has appeared in data breaches. Try another.",
    },
    "Por seguridad, cierra sesión y usa “¿Olvidaste tu contraseña?” para cambiarla.":
      {
        en: "For security, sign out and use “Forgot your password?” to change it.",
      },
    "No pudimos guardar la contraseña. Intenta de nuevo.": {
      en: "We couldn’t save your password. Try again.",
    },
  };

export type PanelTranslator = (
  text: string,
  values?: Record<string, string | number>,
) => string;

export function panelTranslator(language: PanelLanguage): PanelTranslator {
  return (text, values) => {
    const key = text.replace(/\s+/g, " ").trim();
    const maxCharacters = /^Máximo (\d+) caracteres$/.exec(key);
    if (maxCharacters)
      return panelTranslator(language)("Máximo {count} caracteres", {
        count: maxCharacters[1]!,
      });
    let translated =
      language === "es" ? text : (PANEL_TEXT[key]?.[language] ?? text);
    for (const [name, value] of Object.entries(values ?? {})) {
      translated = translated.replaceAll(`{${name}}`, () => String(value));
    }
    return translated;
  };
}
