import { z } from "zod";

// Texto opcional: si queda vacío se guarda como null
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres.`)
    .transform((v) => v || null);

// Teléfono / WhatsApp: acepta "+51 987 654 321", "51-987-654-321"... y guarda solo los dígitos.
// Debe incluir el código de país (wa.me lo necesita).
const optionalPhone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()+.]/g, ""))
  .pipe(
    z
      .string()
      .regex(/^(\d{10,15})?$/, "Escribe el número con código de país, por ejemplo 51 987 654 321.")
  )
  .transform((v) => v || null);

// Enlace opcional (Google Maps)
const optionalUrl = z
  .string()
  .trim()
  .transform((v) => v || null)
  .pipe(z.url({ protocol: /^https$/, error: "Pega un enlace que empiece con https://" }).nullable());

export const restaurantInfoSchema = z.object({
  name: z.string().trim().min(2, "El nombre es muy corto.").max(60, "Máximo 60 caracteres."),
  tagline: optionalText(100),
  whatsapp: optionalPhone,
  phone: optionalPhone,
  address: optionalText(200),
  maps_url: optionalUrl,
  instagram: optionalText(100),
  facebook: optionalText(100),
  tiktok: optionalText(100),
});

export type RestaurantInfoField = keyof z.infer<typeof restaurantInfoSchema>;

export function restaurantInfoFromFormData(formData: FormData) {
  const get = (key: string) => String(formData.get(key) ?? "");
  return {
    name: get("name"),
    tagline: get("tagline"),
    whatsapp: get("whatsapp"),
    phone: get("phone"),
    address: get("address"),
    maps_url: get("maps_url"),
    instagram: get("instagram"),
    facebook: get("facebook"),
    tiktok: get("tiktok"),
  };
}
