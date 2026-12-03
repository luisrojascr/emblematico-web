/** Panel copy of the guest journey: the Estancias tab and the editor's journey settings. */
export const PANEL_STAYS_TEXT: Readonly<Record<string, { en: string }>> = {
  // Tab and page
  Estancias: { en: "Stays" },
  "Un enlace personal para cada huésped": {
    en: "A personal link for every guest",
  },
  "Crea una estancia por reserva y envíale a tu huésped su enlace: lo saluda por su nombre, le muestra cómo llegar y el código de la puerta el día de llegada, y desde ahí te pide llegada temprana, salida tardía o ayuda.":
    {
      en: "Create a stay for each booking and send your guest their link: it greets them by name, shows them how to get there and the door code on arrival day, and lets them ask you for early check-in, late check-out or help.",
    },
  "No pudimos cargar las estancias. Recarga la página en un momento.": {
    en: "We couldn’t load the stays. Reload the page in a moment.",
  },
  "+ Nueva estancia": { en: "+ New stay" },
  "Aún no tienes estancias.": { en: "You don’t have any stays yet." },
  Ahora: { en: "Now" },
  "Nadie hospedado hoy.": { en: "No one is staying today." },
  Próximas: { en: "Upcoming" },
  "No hay llegadas próximas.": { en: "No upcoming arrivals." },
  "TERMINADAS ({count})": { en: "FINISHED ({count})" },
  "1 noche": { en: "1 night" },
  "{count} noches": { en: "{count} nights" },
  "1 huésped": { en: "1 guest" },
  "{count} huéspedes": { en: "{count} guests" },
  "1 solicitud": { en: "1 request" },
  "{count} solicitudes": { en: "{count} requests" },
  "Enviar enlace": { en: "Send link" },

  // Stay status
  "Llega mañana": { en: "Arrives tomorrow" },
  "Llega en {count} días": { en: "Arrives in {count} days" },
  "Llega hoy": { en: "Arrives today" },
  Hospedado: { en: "Staying" },
  "Sale hoy": { en: "Leaves today" },
  "Sale mañana": { en: "Leaves tomorrow" },
  Terminó: { en: "Finished" },

  // Occasions
  Cumpleaños: { en: "Birthday" },
  Pareja: { en: "Couple" },
  Familia: { en: "Family" },
  Aniversario: { en: "Anniversary" },
  "Luna de miel": { en: "Honeymoon" },
  Amigos: { en: "Friends" },
  Trabajo: { en: "Work" },
  Otra: { en: "Other" },
  "Ninguna en especial": { en: "Nothing special" },

  // Requests
  Solicitudes: { en: "Requests" },
  "1 pendiente": { en: "1 pending" },
  "{count} pendientes": { en: "{count} pending" },
  "Llegada temprana": { en: "Early check-in" },
  "Salida tardía": { en: "Late check-out" },
  "Limpieza extra": { en: "Extra cleaning" },
  "Algo no funciona": { en: "Something is not working" },
  "Toallas o sábanas": { en: "Towels or sheets" },
  "Otra solicitud": { en: "Other request" },
  "{price} · lo cobras tú aparte": {
    en: "{price} · you charge it separately",
  },
  Aprobar: { en: "Approve" },
  Rechazar: { en: "Decline" },
  Aprobada: { en: "Approved" },
  Rechazada: { en: "Declined" },
  "Avísale a {name} por el chat donde hablan.": {
    en: "Let {name} know in the chat where you talk.",
  },
  "Escribir por WhatsApp": { en: "Message on WhatsApp" },
  "Solicitud aprobada.": { en: "Request approved." },
  "Solicitud rechazada.": { en: "Request declined." },

  // Door code and settings summary
  "Código de la puerta": { en: "Door code" },
  "Privado. Solo aparece en el enlace personal, desde el día de llegada hasta la salida. Nunca en la guía pública.":
    {
      en: "Private. It only appears in the personal link, from arrival day until check-out. Never in the public guide.",
    },
  "Código guardado.": { en: "Code saved." },
  "Código borrado.": { en: "Code removed." },
  "Ajustes del recorrido": { en: "Journey settings" },
  "Cómo llegar": { en: "Getting there" },
  "Waze y Google Maps": { en: "Waze and Google Maps" },
  "Falta la ubicación": { en: "Location missing" },
  Reseñas: { en: "Reviews" },
  "Google y Airbnb": { en: "Google and Airbnb" },
  "Sin enlaces": { en: "No links" },
  "No se ofrece": { en: "Not offered" },
  Gratis: { en: "Free" },
  "Cambiar ajustes": { en: "Change settings" },
  "Se aplican a los enlaces cuando publicas la guía.": {
    en: "They apply to the links once you publish the guide.",
  },

  // Stay form
  "Nueva estancia": { en: "New stay" },
  "Editar estancia": { en: "Edit stay" },
  "Guardar cambios": { en: "Save changes" },
  "Eliminar estancia": { en: "Delete stay" },
  "Nombre del huésped": { en: "Guest name" },
  Llegada: { en: "Check-in" },
  Salida: { en: "Check-out" },
  Huéspedes: { en: "Guests" },
  "Idioma del huésped": { en: "Guest language" },
  Ocasión: { en: "Occasion" },
  "Personaliza la bienvenida que ve tu huésped.": {
    en: "Personalizes the welcome your guest sees.",
  },
  "Nota para ti (opcional)": { en: "Note for you (optional)" },
  "Solo la ves tú. Ejemplo: cumple 30 el sábado.": {
    en: "Only you see it. Example: turns 30 on Saturday.",
  },
  "Elige la fecha de llegada": { en: "Choose the check-in date" },
  "Elige la hora de llegada": { en: "Choose the check-in time" },
  "Elige la fecha de salida": { en: "Choose the check-out date" },
  "Elige la hora de salida": { en: "Choose the check-out time" },
  "Escribe cuántas personas vienen": {
    en: "Enter how many people are coming",
  },
  "Máximo 30 personas": { en: "30 people maximum" },
  "Correo no válido": { en: "Invalid email" },
  "La salida debe ser al menos un día después de la llegada": {
    en: "Check-out must be at least one day after check-in",
  },
  "Una estancia puede durar hasta 90 noches": {
    en: "A stay can last up to 90 nights",
  },
  "Estancia guardada.": { en: "Stay saved." },
  "Estancia eliminada.": { en: "Stay deleted." },
  "¿Eliminar la estancia de {name}? Su enlace dejará de funcionar.": {
    en: "Delete {name}’s stay? Their link will stop working.",
  },

  // Share dialog
  "Enviar enlace a {name}": { en: "Send the link to {name}" },
  "Ver como huésped ↗": { en: "View as guest ↗" },
  "Abrir WhatsApp": { en: "Open WhatsApp" },
  "Copiar mensaje": { en: "Copy message" },
  "Mensaje copiado": { en: "Message copied" },
  "Solo sirve para esta estancia. El código de la puerta aparece el día de llegada.": {
    en: "It only works for this stay. The door code appears on arrival day.",
  },
  "Idioma del mensaje": { en: "Message language" },
  "Pégalo en el chat de Airbnb o Booking, o envíalo por WhatsApp. Puedes editarlo antes.": {
    en: "Paste it in the Airbnb or Booking chat, or send it on WhatsApp. You can edit it first.",
  },

  // Editor: journey settings
  "Experiencia del huésped": { en: "Guest experience" },
  Nuevo: { en: "New" },
  "Se usa en el enlace personal que envías a cada huésped desde Estancias. Tu guía pública no cambia.":
    {
      en: "Used in the personal link you send each guest from Stays. Your public guide does not change.",
    },
  "Tu huésped abre Waze o Google Maps con la ubicación exacta.": {
    en: "Your guest opens Waze or Google Maps with the exact location.",
  },
  "Ubicación del hospedaje": { en: "Property location" },
  "En Google Maps, mantén presionado el punto del hospedaje y copia los números que aparecen. También puedes pegar un enlace de Google Maps.":
    {
      en: "In Google Maps, press and hold on your property and copy the numbers that appear. You can also paste a Google Maps link.",
    },
  "Probar en Waze ↗": { en: "Try in Waze ↗" },
  "Probar en Google Maps ↗": { en: "Try in Google Maps ↗" },
  "No ofrecer": { en: "Don’t offer" },
  "Con costo": { en: "Paid" },
  "Precio en dólares": { en: "Price in US dollars" },
  "Tu huésped la pide desde su enlace y tú la apruebas. Si tiene costo, por ahora lo cobras tú aparte.":
    {
      en: "Your guest requests it from their link and you approve it. If it is paid, for now you charge it separately.",
    },
  "Igual que la llegada temprana: tú decides si la apruebas y cobras aparte si tiene costo.": {
    en: "Like early check-in: you decide whether to approve it and charge separately if it is paid.",
  },
  "Si tu huésped califica su estadía con 4 o 5 estrellas, le invitamos a dejar una reseña pública. Con menos, el comentario te llega solo a ti.":
    {
      en: "If your guest rates their stay 4 or 5 stars, we invite them to leave a public review. With fewer, the comment reaches only you.",
    },
  "Enlace para dejar una reseña en Google": {
    en: "Link to leave a Google review",
  },
  "En tu perfil de negocio de Google, toca “Pedir reseñas” y copia el enlace.": {
    en: "In your Google Business Profile, tap “Ask for reviews” and copy the link.",
  },
  "Enlace de tu anuncio en Airbnb": { en: "Link to your Airbnb listing" },
  "Enlace personal para cada huésped": {
    en: "Personal link for every guest",
  },
  "Bienvenida con su nombre, cómo llegar, código de la puerta y solicitudes. Disponible en los planes de pago.":
    {
      en: "A welcome with their name, directions, door code and requests. Available on the paid plans.",
    },
  "Escribe un precio en dólares": { en: "Enter a price in US dollars" },
  "El precio máximo es $1000": { en: "The maximum price is $1000" },
  "Escribe un precio mayor que cero": {
    en: "Enter a price above zero",
  },
  "No encontramos coordenadas. Pega dos números, por ejemplo 9.6460, -85.1700": {
    en: "We couldn’t find coordinates. Paste two numbers, for example 9.6460, -85.1700",
  },

  // Faster create and share (Nov 28)
  "Crea una estancia por reserva y envíale a tu huésped su enlace personal.": {
    en: "Create a stay for each booking and send your guest their personal link.",
  },
  "Antes de enviar enlaces": { en: "Before sending links" },
  "Todo listo para enviar enlaces": { en: "All set to send links" },
  "{done} de {total} listos": { en: "{done} of {total} done" },
  "Con esto tus huéspedes llegan y entran sin tener que escribirte.": {
    en: "With this, your guests arrive and get in without having to message you.",
  },
  "Ubicación para Waze y Google Maps": {
    en: "Location for Waze and Google Maps",
  },
  "Ejemplo: 4821#": { en: "Example: 4821#" },
  "Privado: solo aparece en el enlace personal, desde el día de llegada.": {
    en: "Private: it only appears in the personal link, from arrival day.",
  },
  "Ubicación guardada. Publica la guía para que tus huéspedes la vean.": {
    en: "Location saved. Publish the guide so your guests see it.",
  },
  "Ir al editor": { en: "Go to the editor" },
  "Ver la ubicación en Google Maps ↗": {
    en: "See the location in Google Maps ↗",
  },
  "Por enviar ({count})": { en: "To send ({count})" },
  "Estos huéspedes todavía no tienen su enlace.": {
    en: "These guests don’t have their link yet.",
  },
  "Crea la primera con el nombre del huésped y las fechas de la reserva.": {
    en: "Create the first one with the guest’s name and the booking dates.",
  },
  "Editar la estancia de {name}": { en: "Edit {name}’s stay" },
  "Ver mensaje": { en: "View message" },
  "Estancia guardada. La encuentras en Por enviar.": {
    en: "Stay saved. You’ll find it under To send.",
  },
  "Enlace enviado a {name}.": { en: "Link sent to {name}." },
  "Estancia creada. Comparte el mensaje cuando quieras.": {
    en: "Stay created. Share the message whenever you like.",
  },
  "Mensaje para {name} copiado. Pégalo en el chat de Airbnb o Booking.": {
    en: "Message for {name} copied. Paste it in the Airbnb or Booking chat.",
  },
  "Estancia creada. Copia el mensaje para enviárselo a {name}.": {
    en: "Stay created. Copy the message to send it to {name}.",
  },
  "Solo guardar": { en: "Just save" },
  "Crear y compartir": { en: "Create and share" },
  "Crear y copiar mensaje": { en: "Create and copy message" },
  Fechas: { en: "Dates" },
  "Más detalles": { en: "More details" },
  "Llega {checkIn}, sale {checkOut}": {
    en: "Arrives {checkIn}, leaves {checkOut}",
  },
  "Sin ocasión especial": { en: "No special occasion" },
  "Hora de llegada": { en: "Check-in time" },
  "Hora de salida": { en: "Check-out time" },
  "WhatsApp del huésped": { en: "Guest’s WhatsApp" },
  "Correo del huésped": { en: "Guest’s email" },
  "Opcionales. Para abrir el chat con un toque y avisarle cuando respondas. Se borran 30 días después de la salida.":
    {
      en: "Optional. To open the chat in one tap and let them know when you reply. Deleted 30 days after check-out.",
    },
  "Mensaje en": { en: "Message in" },
  "Toca el día de llegada.": { en: "Tap the check-in day." },
  "Ahora toca el día de salida.": { en: "Now tap the check-out day." },
  "Mes anterior": { en: "Previous month" },
  "Mes siguiente": { en: "Next month" },
  "Fechas de la estancia": { en: "Stay dates" },
  Compartir: { en: "Share" },
  "Solo el enlace": { en: "Just the link" },
  // Per-stay door code
  "Código de la puerta para esta estancia": {
    en: "Door code for this stay",
  },
  "Opcional. Déjalo vacío para usar el de la propiedad.": {
    en: "Optional. Leave it empty to use the property’s code.",
  },
  // Saving
  "No pudimos guardar los cambios. Inténtalo de nuevo.": {
    en: "We couldn’t save the changes. Please try again.",
  },
  "No pudimos guardar la estancia de {name}. Vuelve a crearla; el enlace anterior no funciona.": {
    en: "We couldn’t save {name}’s stay. Create it again; the previous link doesn’t work.",
  },
  "No encontramos esta estancia. Recarga la página.": {
    en: "We couldn’t find this stay. Reload the page.",
  },
  "No puedes cambiar estancias en esta guía. Revisa tu plan o el estado de la guía.": {
    en: "You can’t change stays in this guide. Check your plan or the guide’s status.",
  },
  "Revisa las fechas de la estancia.": {
    en: "Check the stay dates.",
  },
  "Esta solicitud ya fue respondida o ya no existe.": {
    en: "This request was already answered or no longer exists.",
  },
};
