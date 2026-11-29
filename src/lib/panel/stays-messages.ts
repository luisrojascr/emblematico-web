/** Panel copy of the guest journey: the Estancias tab and the editor's journey settings. */
export const PANEL_STAYS_TEXT: Readonly<Record<string, { en: string; fr: string }>> = {
  // Tab and page
  Estancias: { en: "Stays", fr: "Séjours" },
  "Un enlace personal para cada huésped": {
    en: "A personal link for every guest",
    fr: "Un lien personnel pour chaque voyageur",
  },
  "Crea una estancia por reserva y envíale a tu huésped su enlace: lo saluda por su nombre, le muestra cómo llegar y el código de la puerta el día de llegada, y desde ahí te pide llegada temprana, salida tardía o ayuda.":
    {
      en: "Create a stay for each booking and send your guest their link: it greets them by name, shows them how to get there and the door code on arrival day, and lets them ask you for early check-in, late check-out or help.",
      fr: "Créez un séjour par réservation et envoyez son lien à votre voyageur : il l’accueille par son prénom, lui montre comment venir et le code de la porte le jour de l’arrivée, et lui permet de vous demander une arrivée anticipée, un départ tardif ou de l’aide.",
    },
  "No pudimos cargar las estancias. Recarga la página en un momento.": {
    en: "We couldn’t load the stays. Reload the page in a moment.",
    fr: "Impossible de charger les séjours. Rechargez la page dans un instant.",
  },
  "+ Nueva estancia": { en: "+ New stay", fr: "+ Nouveau séjour" },
  "Aún no tienes estancias.": { en: "You don’t have any stays yet.", fr: "Vous n’avez encore aucun séjour." },
  Ahora: { en: "Now", fr: "En ce moment" },
  "Nadie hospedado hoy.": { en: "No one is staying today.", fr: "Personne ne séjourne aujourd’hui." },
  Próximas: { en: "Upcoming", fr: "À venir" },
  "No hay llegadas próximas.": { en: "No upcoming arrivals.", fr: "Aucune arrivée à venir." },
  "TERMINADAS ({count})": { en: "FINISHED ({count})", fr: "TERMINÉS ({count})" },
  "1 noche": { en: "1 night", fr: "1 nuit" },
  "{count} noches": { en: "{count} nights", fr: "{count} nuits" },
  "1 huésped": { en: "1 guest", fr: "1 voyageur" },
  "{count} huéspedes": { en: "{count} guests", fr: "{count} voyageurs" },
  "1 solicitud": { en: "1 request", fr: "1 demande" },
  "{count} solicitudes": { en: "{count} requests", fr: "{count} demandes" },
  "Enviar enlace": { en: "Send link", fr: "Envoyer le lien" },

  // Stay status
  "Llega mañana": { en: "Arrives tomorrow", fr: "Arrive demain" },
  "Llega en {count} días": { en: "Arrives in {count} days", fr: "Arrive dans {count} jours" },
  "Llega hoy": { en: "Arrives today", fr: "Arrive aujourd’hui" },
  Hospedado: { en: "Staying", fr: "Sur place" },
  "Sale hoy": { en: "Leaves today", fr: "Part aujourd’hui" },
  "Sale mañana": { en: "Leaves tomorrow", fr: "Part demain" },
  Terminó: { en: "Finished", fr: "Terminé" },

  // Occasions
  Cumpleaños: { en: "Birthday", fr: "Anniversaire" },
  Pareja: { en: "Couple", fr: "En couple" },
  Familia: { en: "Family", fr: "Famille" },
  Aniversario: { en: "Anniversary", fr: "Anniversaire de couple" },
  "Luna de miel": { en: "Honeymoon", fr: "Lune de miel" },
  Amigos: { en: "Friends", fr: "Entre amis" },
  Trabajo: { en: "Work", fr: "Travail" },
  Otra: { en: "Other", fr: "Autre" },
  "Ninguna en especial": { en: "Nothing special", fr: "Rien de particulier" },

  // Requests
  Solicitudes: { en: "Requests", fr: "Demandes" },
  "1 pendiente": { en: "1 pending", fr: "1 en attente" },
  "{count} pendientes": { en: "{count} pending", fr: "{count} en attente" },
  "Llegada temprana": { en: "Early check-in", fr: "Arrivée anticipée" },
  "Salida tardía": { en: "Late check-out", fr: "Départ tardif" },
  "Limpieza extra": { en: "Extra cleaning", fr: "Ménage supplémentaire" },
  "Algo no funciona": { en: "Something is not working", fr: "Quelque chose ne marche pas" },
  "Toallas o sábanas": { en: "Towels or sheets", fr: "Serviettes ou draps" },
  "Otra solicitud": { en: "Other request", fr: "Autre demande" },
  "{price} · lo cobras tú aparte": {
    en: "{price} · you charge it separately",
    fr: "{price} · vous le facturez à part",
  },
  Aprobar: { en: "Approve", fr: "Accepter" },
  Rechazar: { en: "Decline", fr: "Refuser" },
  Aprobada: { en: "Approved", fr: "Acceptée" },
  Rechazada: { en: "Declined", fr: "Refusée" },
  "Avísale a {name} por el chat donde hablan.": {
    en: "Let {name} know in the chat where you talk.",
    fr: "Prévenez {name} dans la conversation que vous utilisez.",
  },
  "Escribir por WhatsApp": { en: "Message on WhatsApp", fr: "Écrire sur WhatsApp" },
  "Solicitud aprobada.": { en: "Request approved.", fr: "Demande acceptée." },
  "Solicitud rechazada.": { en: "Request declined.", fr: "Demande refusée." },

  // Door code and settings summary
  "Código de la puerta": { en: "Door code", fr: "Code de la porte" },
  "Privado. Solo aparece en el enlace personal, desde el día de llegada hasta la salida. Nunca en la guía pública.":
    {
      en: "Private. It only appears in the personal link, from arrival day until check-out. Never in the public guide.",
      fr: "Privé. Il n’apparaît que dans le lien personnel, du jour d’arrivée jusqu’au départ. Jamais dans le guide public.",
    },
  "Código guardado.": { en: "Code saved.", fr: "Code enregistré." },
  "Código borrado.": { en: "Code removed.", fr: "Code supprimé." },
  "Ajustes del recorrido": { en: "Journey settings", fr: "Réglages du parcours" },
  "Cómo llegar": { en: "Getting there", fr: "Comment venir" },
  "Waze y Google Maps": { en: "Waze and Google Maps", fr: "Waze et Google Maps" },
  "Falta la ubicación": { en: "Location missing", fr: "Emplacement manquant" },
  Reseñas: { en: "Reviews", fr: "Avis" },
  "Google y Airbnb": { en: "Google and Airbnb", fr: "Google et Airbnb" },
  "Sin enlaces": { en: "No links", fr: "Aucun lien" },
  "No se ofrece": { en: "Not offered", fr: "Non proposé" },
  Gratis: { en: "Free", fr: "Gratuit" },
  "Cambiar ajustes": { en: "Change settings", fr: "Modifier les réglages" },
  "Se aplican a los enlaces cuando publicas la guía.": {
    en: "They apply to the links once you publish the guide.",
    fr: "Ils s’appliquent aux liens une fois le guide publié.",
  },

  // Stay form
  "Nueva estancia": { en: "New stay", fr: "Nouveau séjour" },
  "Editar estancia": { en: "Edit stay", fr: "Modifier le séjour" },
  "Guardar cambios": { en: "Save changes", fr: "Enregistrer les modifications" },
  "Eliminar estancia": { en: "Delete stay", fr: "Supprimer le séjour" },
  "Nombre del huésped": { en: "Guest name", fr: "Nom du voyageur" },
  Llegada: { en: "Check-in", fr: "Arrivée" },
  Salida: { en: "Check-out", fr: "Départ" },
  Huéspedes: { en: "Guests", fr: "Voyageurs" },
  "Idioma del huésped": { en: "Guest language", fr: "Langue du voyageur" },
  Ocasión: { en: "Occasion", fr: "Occasion" },
  "Personaliza la bienvenida que ve tu huésped.": {
    en: "Personalizes the welcome your guest sees.",
    fr: "Personnalise l’accueil que voit votre voyageur.",
  },
  "Nota para ti (opcional)": { en: "Note for you (optional)", fr: "Note pour vous (facultatif)" },
  "Solo la ves tú. Ejemplo: cumple 30 el sábado.": {
    en: "Only you see it. Example: turns 30 on Saturday.",
    fr: "Vous seul la voyez. Exemple : fête ses 30 ans samedi.",
  },
  "Elige la fecha de llegada": { en: "Choose the check-in date", fr: "Choisissez la date d’arrivée" },
  "Elige la hora de llegada": { en: "Choose the check-in time", fr: "Choisissez l’heure d’arrivée" },
  "Elige la fecha de salida": { en: "Choose the check-out date", fr: "Choisissez la date de départ" },
  "Elige la hora de salida": { en: "Choose the check-out time", fr: "Choisissez l’heure de départ" },
  "Escribe cuántas personas vienen": {
    en: "Enter how many people are coming",
    fr: "Indiquez combien de personnes viennent",
  },
  "Máximo 30 personas": { en: "30 people maximum", fr: "30 personnes maximum" },
  "Correo no válido": { en: "Invalid email", fr: "E-mail non valide" },
  "La salida debe ser al menos un día después de la llegada": {
    en: "Check-out must be at least one day after check-in",
    fr: "Le départ doit avoir lieu au moins un jour après l’arrivée",
  },
  "Una estancia puede durar hasta 90 noches": {
    en: "A stay can last up to 90 nights",
    fr: "Un séjour peut durer jusqu’à 90 nuits",
  },
  "Estancia guardada.": { en: "Stay saved.", fr: "Séjour enregistré." },
  "Estancia eliminada.": { en: "Stay deleted.", fr: "Séjour supprimé." },
  "¿Eliminar la estancia de {name}? Su enlace dejará de funcionar.": {
    en: "Delete {name}’s stay? Their link will stop working.",
    fr: "Supprimer le séjour de {name} ? Son lien ne fonctionnera plus.",
  },

  // Share dialog
  "Enviar enlace a {name}": { en: "Send the link to {name}", fr: "Envoyer le lien à {name}" },
  "Ver como huésped ↗": { en: "View as guest ↗", fr: "Voir comme le voyageur ↗" },
  "Abrir WhatsApp": { en: "Open WhatsApp", fr: "Ouvrir WhatsApp" },
  "Copiar mensaje": { en: "Copy message", fr: "Copier le message" },
  "Mensaje copiado": { en: "Message copied", fr: "Message copié" },
  "Solo sirve para esta estancia. El código de la puerta aparece el día de llegada.": {
    en: "It only works for this stay. The door code appears on arrival day.",
    fr: "Il ne sert que pour ce séjour. Le code de la porte apparaît le jour de l’arrivée.",
  },
  "Idioma del mensaje": { en: "Message language", fr: "Langue du message" },
  "Pégalo en el chat de Airbnb o Booking, o envíalo por WhatsApp. Puedes editarlo antes.": {
    en: "Paste it in the Airbnb or Booking chat, or send it on WhatsApp. You can edit it first.",
    fr: "Collez-le dans la messagerie Airbnb ou Booking, ou envoyez-le sur WhatsApp. Vous pouvez le modifier avant.",
  },

  // Editor: journey settings
  "Experiencia del huésped": { en: "Guest experience", fr: "Expérience voyageur" },
  Nuevo: { en: "New", fr: "Nouveau" },
  "Se usa en el enlace personal que envías a cada huésped desde Estancias. Tu guía pública no cambia.":
    {
      en: "Used in the personal link you send each guest from Stays. Your public guide does not change.",
      fr: "Utilisé dans le lien personnel que vous envoyez à chaque voyageur depuis Séjours. Votre guide public ne change pas.",
    },
  "Tu huésped abre Waze o Google Maps con la ubicación exacta.": {
    en: "Your guest opens Waze or Google Maps with the exact location.",
    fr: "Votre voyageur ouvre Waze ou Google Maps avec l’emplacement exact.",
  },
  "Ubicación del hospedaje": { en: "Property location", fr: "Emplacement du logement" },
  "En Google Maps, mantén presionado el punto del hospedaje y copia los números que aparecen. También puedes pegar un enlace de Google Maps.":
    {
      en: "In Google Maps, press and hold on your property and copy the numbers that appear. You can also paste a Google Maps link.",
      fr: "Dans Google Maps, appuyez longuement sur votre logement et copiez les chiffres qui s’affichent. Vous pouvez aussi coller un lien Google Maps.",
    },
  "Probar en Waze ↗": { en: "Try in Waze ↗", fr: "Essayer dans Waze ↗" },
  "Probar en Google Maps ↗": { en: "Try in Google Maps ↗", fr: "Essayer dans Google Maps ↗" },
  "No ofrecer": { en: "Don’t offer", fr: "Ne pas proposer" },
  "Con costo": { en: "Paid", fr: "Payant" },
  "Precio en dólares": { en: "Price in US dollars", fr: "Prix en dollars US" },
  "Tu huésped la pide desde su enlace y tú la apruebas. Si tiene costo, por ahora lo cobras tú aparte.":
    {
      en: "Your guest requests it from their link and you approve it. If it is paid, for now you charge it separately.",
      fr: "Votre voyageur la demande depuis son lien et vous l’acceptez. Si elle est payante, pour l’instant vous la facturez à part.",
    },
  "Igual que la llegada temprana: tú decides si la apruebas y cobras aparte si tiene costo.": {
    en: "Like early check-in: you decide whether to approve it and charge separately if it is paid.",
    fr: "Comme l’arrivée anticipée : vous décidez de l’accepter et la facturez à part si elle est payante.",
  },
  "Si tu huésped califica su estadía con 4 o 5 estrellas, le invitamos a dejar una reseña pública. Con menos, el comentario te llega solo a ti.":
    {
      en: "If your guest rates their stay 4 or 5 stars, we invite them to leave a public review. With fewer, the comment reaches only you.",
      fr: "Si votre voyageur donne 4 ou 5 étoiles à son séjour, nous l’invitons à laisser un avis public. En dessous, le commentaire n’arrive qu’à vous.",
    },
  "Enlace para dejar una reseña en Google": {
    en: "Link to leave a Google review",
    fr: "Lien pour laisser un avis Google",
  },
  "En tu perfil de negocio de Google, toca “Pedir reseñas” y copia el enlace.": {
    en: "In your Google Business Profile, tap “Ask for reviews” and copy the link.",
    fr: "Dans votre fiche d’établissement Google, touchez « Demander des avis » et copiez le lien.",
  },
  "Enlace de tu anuncio en Airbnb": { en: "Link to your Airbnb listing", fr: "Lien de votre annonce Airbnb" },
  "Enlace personal para cada huésped": {
    en: "Personal link for every guest",
    fr: "Lien personnel pour chaque voyageur",
  },
  "Bienvenida con su nombre, cómo llegar, código de la puerta y solicitudes. Disponible en los planes de pago.":
    {
      en: "A welcome with their name, directions, door code and requests. Available on the paid plans.",
      fr: "Un accueil à son nom, l’itinéraire, le code de la porte et les demandes. Disponible avec les forfaits payants.",
    },
  "Escribe un precio en dólares": { en: "Enter a price in US dollars", fr: "Indiquez un prix en dollars US" },
  "El precio máximo es $1000": { en: "The maximum price is $1000", fr: "Le prix maximum est de 1000 $" },
  "Escribe un precio mayor que cero": {
    en: "Enter a price above zero",
    fr: "Indiquez un prix supérieur à zéro",
  },
  "No encontramos coordenadas. Pega dos números, por ejemplo 9.6460, -85.1700": {
    en: "We couldn’t find coordinates. Paste two numbers, for example 9.6460, -85.1700",
    fr: "Coordonnées introuvables. Collez deux nombres, par exemple 9.6460, -85.1700",
  },

  // Faster create and share (Nov 28)
  "Crea una estancia por reserva y envíale a tu huésped su enlace personal.": {
    en: "Create a stay for each booking and send your guest their personal link.",
    fr: "Créez un séjour par réservation et envoyez à votre voyageur son lien personnel.",
  },
  "Antes de enviar enlaces": { en: "Before sending links", fr: "Avant d’envoyer des liens" },
  "Todo listo para enviar enlaces": { en: "All set to send links", fr: "Tout est prêt pour envoyer des liens" },
  "{done} de {total} listos": { en: "{done} of {total} done", fr: "{done} sur {total} prêts" },
  "Con esto tus huéspedes llegan y entran sin tener que escribirte.": {
    en: "With this, your guests arrive and get in without having to message you.",
    fr: "Ainsi, vos voyageurs arrivent et entrent sans avoir à vous écrire.",
  },
  "Ubicación para Waze y Google Maps": {
    en: "Location for Waze and Google Maps",
    fr: "Emplacement pour Waze et Google Maps",
  },
  "Ejemplo: 4821#": { en: "Example: 4821#", fr: "Exemple : 4821#" },
  "Privado: solo aparece en el enlace personal, desde el día de llegada.": {
    en: "Private: it only appears in the personal link, from arrival day.",
    fr: "Privé : il n’apparaît que dans le lien personnel, à partir du jour d’arrivée.",
  },
  "Ubicación guardada. Publica la guía para que tus huéspedes la vean.": {
    en: "Location saved. Publish the guide so your guests see it.",
    fr: "Emplacement enregistré. Publiez le guide pour que vos voyageurs le voient.",
  },
  "Ir al editor": { en: "Go to the editor", fr: "Aller à l’éditeur" },
  "Ver la ubicación en Google Maps ↗": {
    en: "See the location in Google Maps ↗",
    fr: "Voir l’emplacement dans Google Maps ↗",
  },
  "Por enviar ({count})": { en: "To send ({count})", fr: "À envoyer ({count})" },
  "Estos huéspedes todavía no tienen su enlace.": {
    en: "These guests don’t have their link yet.",
    fr: "Ces voyageurs n’ont pas encore leur lien.",
  },
  "Crea la primera con el nombre del huésped y las fechas de la reserva.": {
    en: "Create the first one with the guest’s name and the booking dates.",
    fr: "Créez le premier avec le nom du voyageur et les dates de la réservation.",
  },
  "Editar la estancia de {name}": { en: "Edit {name}’s stay", fr: "Modifier le séjour de {name}" },
  "Ver mensaje": { en: "View message", fr: "Voir le message" },
  "Estancia guardada. La encuentras en Por enviar.": {
    en: "Stay saved. You’ll find it under To send.",
    fr: "Séjour enregistré. Vous le trouverez dans À envoyer.",
  },
  "Enlace enviado a {name}.": { en: "Link sent to {name}.", fr: "Lien envoyé à {name}." },
  "Estancia creada. Comparte el mensaje cuando quieras.": {
    en: "Stay created. Share the message whenever you like.",
    fr: "Séjour créé. Partagez le message quand vous voulez.",
  },
  "Mensaje para {name} copiado. Pégalo en el chat de Airbnb o Booking.": {
    en: "Message for {name} copied. Paste it in the Airbnb or Booking chat.",
    fr: "Message pour {name} copié. Collez-le dans la messagerie Airbnb ou Booking.",
  },
  "Estancia creada. Copia el mensaje para enviárselo a {name}.": {
    en: "Stay created. Copy the message to send it to {name}.",
    fr: "Séjour créé. Copiez le message pour l’envoyer à {name}.",
  },
  "Solo guardar": { en: "Just save", fr: "Enregistrer seulement" },
  "Crear y compartir": { en: "Create and share", fr: "Créer et partager" },
  "Crear y copiar mensaje": { en: "Create and copy message", fr: "Créer et copier le message" },
  Fechas: { en: "Dates", fr: "Dates" },
  "Más detalles": { en: "More details", fr: "Plus de détails" },
  "Llega {checkIn}, sale {checkOut}": {
    en: "Arrives {checkIn}, leaves {checkOut}",
    fr: "Arrive à {checkIn}, part à {checkOut}",
  },
  "Sin ocasión especial": { en: "No special occasion", fr: "Pas d’occasion particulière" },
  "Hora de llegada": { en: "Check-in time", fr: "Heure d’arrivée" },
  "Hora de salida": { en: "Check-out time", fr: "Heure de départ" },
  "WhatsApp del huésped": { en: "Guest’s WhatsApp", fr: "WhatsApp du voyageur" },
  "Correo del huésped": { en: "Guest’s email", fr: "E-mail du voyageur" },
  "Opcionales. Para abrir el chat con un toque y avisarle cuando respondas. Se borran 30 días después de la salida.":
    {
      en: "Optional. To open the chat in one tap and let them know when you reply. Deleted 30 days after check-out.",
      fr: "Facultatifs. Pour ouvrir la conversation d’un geste et le prévenir quand vous répondez. Supprimés 30 jours après le départ.",
    },
  "Mensaje en": { en: "Message in", fr: "Message en" },
  "Toca el día de llegada.": { en: "Tap the check-in day.", fr: "Touchez le jour d’arrivée." },
  "Ahora toca el día de salida.": { en: "Now tap the check-out day.", fr: "Touchez maintenant le jour de départ." },
  "Mes anterior": { en: "Previous month", fr: "Mois précédent" },
  "Mes siguiente": { en: "Next month", fr: "Mois suivant" },
  "Fechas de la estancia": { en: "Stay dates", fr: "Dates du séjour" },
  Compartir: { en: "Share", fr: "Partager" },
  "Solo el enlace": { en: "Just the link", fr: "Le lien seul" },
  // Per-stay door code
  "Código de la puerta para esta estancia": {
    en: "Door code for this stay",
    fr: "Code de la porte pour ce séjour",
  },
  "Opcional. Déjalo vacío para usar el de la propiedad.": {
    en: "Optional. Leave it empty to use the property’s code.",
    fr: "Facultatif. Laissez-le vide pour utiliser celui du logement.",
  },
  // Saving
  "No pudimos guardar los cambios. Inténtalo de nuevo.": {
    en: "We couldn’t save the changes. Please try again.",
    fr: "Impossible d’enregistrer les modifications. Réessayez.",
  },
  "No pudimos guardar la estancia de {name}. Vuelve a crearla; el enlace anterior no funciona.": {
    en: "We couldn’t save {name}’s stay. Create it again; the previous link doesn’t work.",
    fr: "Impossible d’enregistrer le séjour de {name}. Créez-le à nouveau ; le lien précédent ne fonctionne pas.",
  },
  "No encontramos esta estancia. Recarga la página.": {
    en: "We couldn’t find this stay. Reload the page.",
    fr: "Séjour introuvable. Rechargez la page.",
  },
  "No puedes cambiar estancias en esta guía. Revisa tu plan o el estado de la guía.": {
    en: "You can’t change stays in this guide. Check your plan or the guide’s status.",
    fr: "Vous ne pouvez pas modifier les séjours de ce guide. Vérifiez votre forfait ou l’état du guide.",
  },
  "Revisa las fechas de la estancia.": {
    en: "Check the stay dates.",
    fr: "Vérifiez les dates du séjour.",
  },
  "Esta solicitud ya fue respondida o ya no existe.": {
    en: "This request was already answered or no longer exists.",
    fr: "Cette demande a déjà reçu une réponse ou n’existe plus.",
  },
};
