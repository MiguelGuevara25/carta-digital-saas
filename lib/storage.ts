import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

export const IMAGES_BUCKET = "menu-images";
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB (debe coincidir con el límite del bucket)
const ALLOWED_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

type Client = SupabaseClient<Database>;

// ¿Lo que llegó es una imagen válida (tipo y tamaño)? Si devuelve true, TypeScript ya sabe que es un File.
export function validateImage(file: FormDataEntryValue | null): file is File {
  return file instanceof File && file.size > 0 && file.size <= MAX_IMAGE_BYTES && file.type in ALLOWED_TYPES;
}

// Sube la imagen a la carpeta del restaurante y devuelve su URL pública.
// Ruta: <restaurant_id>/<carpeta>/<nombre>-<fecha>.<ext>  (la fecha evita que el navegador muestre la foto vieja de caché)
export async function uploadImage(
  supabase: Client,
  restaurantId: string,
  folder: "dishes" | "brand",
  baseName: string,
  file: File
) {
  const path = `${restaurantId}/${folder}/${baseName}-${Date.now()}.${ALLOWED_TYPES[file.type]}`;

  const { error } = await supabase.storage.from(IMAGES_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000", // 1 año: el nombre cambia en cada subida, así que nunca queda "vieja"
    upsert: false,
  });
  if (error) return { url: null, error };

  const { data } = supabase.storage.from(IMAGES_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

// Borra una imagen a partir de su URL pública (si es de nuestro bucket). Los errores se ignoran:
// si no se pudo borrar, solo queda un archivo huérfano, no afecta a la carta.
export async function deleteImageByUrl(supabase: Client, url: string | null) {
  if (!url) return;
  const marker = `/object/public/${IMAGES_BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return; // una URL externa (ej. la que pegaste a mano para probar)
  await supabase.storage.from(IMAGES_BUCKET).remove([url.slice(index + marker.length)]);
}
