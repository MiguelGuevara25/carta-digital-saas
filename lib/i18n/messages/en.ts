import type { es } from "./es";

// Textos de la interfaz de la carta pública en inglés.
export const en: typeof es = {
  htmlLang: "en",
  loading: "Loading menu…",
  languageLabel: "Language",
  categoriesLabel: "Menu categories",
  contactLabel: "Contact",
  whatsapp: "WhatsApp",
  directions: "Directions",
  call: "Call",
  whatsappMessage: (restaurant) =>
    `Hi ${restaurant}, I saw your digital menu and have a question.`,
  logoAlt: (restaurant) => `${restaurant} logo`,
  soldOut: "Sold out today",
  welcome: (restaurant: string) => `Hi! Welcome to ${restaurant}`,
  searchLabel: "Search the menu",
  filtersLabel: "Filter by tag",
  close: "Close",
  searchPlaceholder: "Search for a dish…",
  searchEmpty: (query: string) => `We couldn’t find “${query}” on the menu.`,
  searchResults: (count: number) => (count === 1 ? "1 result" : `${count} results`),
  hoursTitle: "Opening hours",
  poweredBy: "Digital menu by",
  days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  closed: "Closed",
  openUntil: (time) => `Open now · until ${time}`,
  opensToday: (time) => `Closed · opens today at ${time}`,
  opensTomorrow: (time) => `Closed · opens tomorrow at ${time}`,
  opensOn: (day, time) => `Closed · opens ${day} at ${time}`,
};
