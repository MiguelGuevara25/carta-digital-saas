// Textos de la interfaz de la carta pública en español (idioma principal).
// Los demás idiomas deben tener exactamente las mismas claves (TypeScript lo exige).
export const es = {
  htmlLang: "es",
  loading: "Cargando carta…",
  languageLabel: "Idioma",
  categoriesLabel: "Categorías de la carta",
  contactLabel: "Contacto",
  whatsapp: "WhatsApp",
  directions: "Cómo llegar",
  call: "Llamar",
  whatsappMessage: (restaurant: string) =>
    `Hola ${restaurant}, vi su carta digital y quisiera hacer una consulta.`,
  logoAlt: (restaurant: string) => `Logo de ${restaurant}`,
  soldOut: "Agotado hoy",
  welcome: (restaurant: string) => `¡Hola! Bienvenidos a ${restaurant}`,
  searchLabel: "Buscar en la carta",
  filtersLabel: "Filtrar por etiqueta",
  close: "Cerrar",
  searchPlaceholder: "Buscar un plato…",
  searchEmpty: (query: string) => `No encontramos “${query}” en la carta.`,
  searchResults: (count: number) => (count === 1 ? "1 resultado" : `${count} resultados`),
  hoursTitle: "Horario",
  poweredBy: "Carta digital por",
  // Horario (domingo primero, como Date.getDay())
  days: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
  daysShort: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
  closed: "Cerrado",
  openUntil: (time: string) => `Abierto ahora · hasta las ${time}`,
  opensToday: (time: string) => `Cerrado · abre hoy a las ${time}`,
  opensTomorrow: (time: string) => `Cerrado · abre mañana a las ${time}`,
  opensOn: (day: string, time: string) =>
    `Cerrado · abre el ${day.toLowerCase()} a las ${time}`,
};
