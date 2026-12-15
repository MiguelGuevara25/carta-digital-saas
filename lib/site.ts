// URL pública del sitio. En desarrollo: http://localhost:3000. En producción: tu dominio de Vercel.
// Se configura con NEXT_PUBLIC_SITE_URL (en .env.local y en Vercel).
export function siteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  // `||` y no `??`: si la variable existe pero está VACÍA, también usamos el respaldo.
  // Y exigimos que empiece con http(s)://; si no, el QR quedaría sin dominio.
  if (!value || !/^https?:\/\//.test(value)) return "http://localhost:3000";
  return value.replace(/\/$/, "");
}

export function menuUrl(slug: string) {
  return `${siteUrl()}/${slug}`;
}
