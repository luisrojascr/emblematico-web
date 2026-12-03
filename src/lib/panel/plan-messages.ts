// Dashboard copy for plans, trials, limits and paused guides (phase 3 of self-serve
// signup). Spanish is the source; see PANEL_TEXT in i18n.ts.
export const PANEL_PLAN_TEXT: Readonly<
  Record<string, { en: string }>
> = {
  "En pausa por el plan": {
    en: "Paused by your plan",
  },
  "1 guía está en pausa por el límite de tu plan.": {
    en: "1 guide is paused because of your plan’s limit.",
  },
  "{count} guías están en pausa por el límite de tu plan.": {
    en: "{count} guides are paused because of your plan’s limit.",
  },
  "Nada se borró y sus códigos QR abren tu guía activa. Cambia de plan para reactivarlas.":
    {
      en: "Nothing was deleted, and their QR codes open your active guide. Change your plan to reactivate them.",
    },
  "Ver planes": { en: "See plans" },
  "Ver mi plan": { en: "See my plan" },
  "Usas {owned} de 1 hospedaje de tu plan.": {
    en: "You are using {owned} of the 1 property in your plan.",
  },
  "Usas {owned} de {limit} hospedajes de tu plan.": {
    en: "You are using {owned} of the {limit} properties in your plan.",
  },
  "Tu cuenta está en la versión básica: tu guía y tu código QR siguen funcionando.":
    {
      en: "Your account is on the basic version: your guide and QR code keep working.",
    },
  "Te queda 1 día de prueba de {plan}.": {
    en: "1 day left in your {plan} trial.",
  },
  "Te quedan {days} días de prueba de {plan}.": {
    en: "{days} days left in your {plan} trial.",
  },
  "El {date} tu cuenta pasa a la versión básica; tu guía y tu código QR siguen funcionando.":
    {
      en: "On {date} your account moves to the basic version; your guide and QR code keep working.",
    },
  "Continuar con {plan}": {
    en: "Continue with {plan}",
  },
  "Prueba gratis": { en: "Free trial" },
  "En prueba": { en: "On trial" },
  "Tu prueba termina": { en: "Your trial ends" },
  "Si no continúas, tu cuenta pasa a la versión básica: tu guía y tu código QR siguen funcionando, con 1 hospedaje y 5 servicios.":
    {
      en: "If you don’t continue, your account moves to the basic version: your guide and QR code keep working, with 1 property and 5 services.",
    },
  "El pago en línea llega pronto. Por ahora te contactamos para el pago (tarjeta o SINPE Móvil).":
    {
      en: "Online payment is coming soon. For now we contact you to arrange payment (card or SINPE Móvil).",
    },
  "Tenemos un pago pendiente de tu plan. Escríbenos para mantenerlo activo.": {
    en: "Your plan has a pending payment. Contact us to keep it active.",
  },
  Escribir: { en: "Contact us" },
  Hospedajes: { en: "Properties" },
  "{used} (sin límite)": {
    en: "{used} (no limit)",
  },
  "{used} de {limit}": { en: "{used} of {limit}" },
  "Confirma tu correo antes de crear un hospedaje.": {
    en: "Confirm your email before creating a property.",
  },
  "Creaste varios hospedajes seguidos. Espera un rato e intenta de nuevo.": {
    en: "You created several properties in a row. Wait a while and try again.",
  },
  // Online payment through Whop (step 2 of the Whop integration).
  "¡Gracias! Tu pago se recibió y tu plan {plan} está activo.": {
    en: "Thank you! Your payment went through and your {plan} plan is active.",
  },
  "¡Gracias! Recibimos tu pago. Tu plan se activa en unos segundos: si aún no lo ves, recarga la página.":
    {
      en: "Thank you! We received your payment. Your plan turns on in a few seconds: if you don’t see it yet, reload the page.",
    },
  "No pudimos abrir el pago. Intenta de nuevo en un momento o escríbenos.": {
    en: "We couldn’t open the payment page. Try again in a moment or contact us.",
  },
  "No pudimos abrir la página de tu suscripción. Intenta de nuevo en un momento o escríbenos.":
    {
      en: "We couldn’t open your subscription page. Try again in a moment or contact us.",
    },
  "o {price} al mes": { en: "or {price} per month" },
  "Pagas con tarjeta en Whop, nuestro procesador de pagos, y puedes cancelar cuando quieras. ¿Prefieres SINPE Móvil?":
    {
      en: "You pay by card on Whop, our payment processor, and you can cancel anytime. Prefer SINPE Móvil?",
    },
  Escríbenos: { en: "Contact us" },
  "No pudimos cobrar tu plan. Actualiza tu tarjeta en “Administrar suscripción” para mantenerlo activo.":
    {
      en: "We couldn’t charge your plan. Update your card in “Manage subscription” to keep it active.",
    },
  "Cancelaste tu plan: no se renovará y lo mantienes hasta el {date}. Si cambias de opinión, reactívalo antes de esa fecha.":
    {
      en: "You canceled your plan: it won’t renew and you keep it until {date}. If you change your mind, resume it before then.",
    },
  "Termina el": { en: "Ends on" },
  "Se renueva el": { en: "Renews on" },
  "Administrar suscripción": {
    en: "Manage subscription",
  },
  "Cambia tu tarjeta, cancela o reactiva tu plan en Whop, nuestro procesador de pagos.":
    {
      en: "Change your card, cancel or resume your plan on Whop, our payment processor.",
    },
  "Pagas con tarjeta en Whop, nuestro procesador de pagos. ¿Prefieres SINPE Móvil? Escríbenos desde la página de contacto. Cambiar a un plan menor conserva todo lo que escribiste.":
    {
      en: "You pay by card on Whop, our payment processor. Prefer SINPE Móvil? Write to us from the contact page. Moving to a smaller plan keeps everything you wrote.",
    },
  // Welcome piece offer on the QR page.
  "Pieza de bienvenida 3D con el código QR de la guía": {
    en: "3D welcome piece with the guide’s QR code",
  },
  "Lleva tu QR a la mesa de bienvenida": {
    en: "Bring your QR to the welcome table",
  },
  "Una pieza personalizada impresa en 3D con el código QR de tu guía, para la recepción o la habitación. Pago único, desde {price} c/u.":
    {
      en: "A custom 3D-printed piece with your guide’s QR code, for the front desk or the room. One-time payment, from {price} each.",
    },
  "Pedir pieza de bienvenida": {
    en: "Order a welcome piece",
  },
};
