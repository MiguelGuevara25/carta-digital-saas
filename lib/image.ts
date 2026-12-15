// Comprime una foto EN EL NAVEGADOR antes de subirla.
// Una foto de celular pesa 3-8 MB; después de esto, ~100-400 KB.
// Así se sube rápido con datos móviles y la carta carga rápido para el comensal.
export async function compressImage(file: File, maxSize = 1200, quality = 0.82): Promise<File> {
  // imageOrientation: respeta la rotación de las fotos tomadas con el celular
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  // WebP pesa menos; algunos Safari antiguos no saben generarlo y devuelven PNG → usamos JPEG
  let blob = await toBlob("image/webp");
  if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
  if (!blob) throw new Error("No se pudo procesar la imagen.");

  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  return new File([blob], `foto.${ext}`, { type: blob.type });
}
