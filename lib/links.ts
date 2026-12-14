// Convierte los datos de contacto del restaurante en enlaces listos para usar.

const digits = (value: string) => value.replace(/\D/g, "");

export function whatsappUrl(number: string, restaurantName: string) {
  const text = `Hola ${restaurantName}, vi su carta digital y quisiera hacer una consulta.`;
  return `https://wa.me/${digits(number)}?text=${encodeURIComponent(text)}`;
}

export function phoneUrl(number: string) {
  return `tel:+${digits(number)}`;
}

// Usa el enlace de Google Maps si existe; si no, busca la dirección.
export function directionsUrl(mapsUrl: string | null, address: string | null) {
  if (mapsUrl) return mapsUrl;
  if (address) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return null;
}

// Acepta "@usuario", "usuario" o la URL completa.
export function socialUrl(network: "instagram" | "facebook" | "tiktok", value: string) {
  if (/^https?:\/\//.test(value)) return value;
  const user = value.replace(/^@/, "").trim();
  if (network === "instagram") return `https://instagram.com/${user}`;
  if (network === "facebook") return `https://facebook.com/${user}`;
  return `https://www.tiktok.com/@${user}`;
}
