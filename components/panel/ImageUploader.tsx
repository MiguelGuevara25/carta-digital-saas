"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { compressImage } from "@/lib/image";

type Result = { ok: true } | { ok: false; error: string };

type Props = {
  imageUrl: string | null;
  alt: string;
  shape?: "square" | "wide" | "round"; // foto de plato, portada, logo
  maxSize?: number; // lado mayor en px después de comprimir
  onUpload: (formData: FormData) => Promise<Result>;
  onRemove: () => Promise<Result>;
};

const SHAPES = {
  square: "aspect-square w-32 rounded-xl",
  wide: "aspect-[16/7] w-full rounded-xl",
  round: "aspect-square w-24 rounded-full",
};

// Componente reutilizable para subir, cambiar o quitar una imagen.
export function ImageUploader({ imageUrl, alt, shape = "square", maxSize = 1200, onUpload, onRemove }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null); // foto local mientras se sube
  const [isPending, startTransition] = useTransition();

  const shown = preview ?? imageUrl;

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Elige un archivo de imagen.");
      return;
    }

    startTransition(async () => {
      const localUrl = URL.createObjectURL(file);
      setPreview(localUrl); // se ve al instante, antes de terminar de subir

      try {
        const compressed = await compressImage(file, maxSize);
        const formData = new FormData();
        formData.append("image", compressed);

        const result = await onUpload(formData);
        if (result.ok) toast.success("Imagen guardada");
        else toast.error(result.error);
      } catch {
        toast.error("No se pudo procesar la imagen. Prueba con otra.");
      } finally {
        setPreview(null);
        URL.revokeObjectURL(localUrl); // libera la memoria de la vista previa
        if (inputRef.current) inputRef.current.value = ""; // permite volver a elegir el mismo archivo
      }
    });
  }

  function handleRemove() {
    startTransition(async () => {
      const result = await onRemove();
      if (result.ok) toast.success("Imagen quitada");
      else toast.error(result.error);
    });
  }

  return (
    <div className={`flex gap-4 ${shape === "wide" ? "flex-col" : "items-center"}`}>
      <div className={`relative shrink-0 overflow-hidden bg-zinc-100 ${SHAPES[shape]}`}>
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt={alt} className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-zinc-400">
            <ImageIcon className="size-8" aria-hidden="true" />
          </div>
        )}
        {isPending && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60">
            <Loader2 className="size-6 animate-spin text-zinc-700" aria-label="Subiendo" />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <Button type="button" variant="outline" disabled={isPending} onClick={() => inputRef.current?.click()}>
          {imageUrl ? "Cambiar imagen" : "Subir imagen"}
        </Button>
        {imageUrl && (
          <Button type="button" variant="ghost" disabled={isPending} onClick={handleRemove}>
            Quitar
          </Button>
        )}
      </div>
    </div>
  );
}
