// Formato de precios según la moneda del restaurante.
// Cada moneda se muestra como la escriben en su país:
//   PEN → "S/ 13.00"   (Perú)
//   EUR → "13,00 €"    (España)
const LOCALE_BY_CURRENCY: Record<string, string> = {
  PEN: "es-PE",
  EUR: "es-ES",
  USD: "en-US",
};

export function priceFormatter(currency: string) {
  return new Intl.NumberFormat(LOCALE_BY_CURRENCY[currency] ?? "es-PE", {
    style: "currency",
    currency,
  });
}
