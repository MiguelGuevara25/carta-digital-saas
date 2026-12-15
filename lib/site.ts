// URL pública del sitio. En desarrollo: http://localhost:3000. En producción: tu dominio de Vercel.
// Se configura con NEXT_PUBLIC_SITE_URL (en .env.local y en Vercel).
export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function menuUrl(slug: string) {
  return `${siteUrl()}/${slug}`;
}
