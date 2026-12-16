"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FONTS, fontVariables, type FontName } from "@/lib/fonts";
import { derivedColors, themeStyle, type Theme } from "@/lib/theme";
import { contrastRatio } from "@/lib/contrast";
import { updateTheme, type ThemeFormState } from "./actions";

type ColorKey = "primary" | "background" | "surface" | "accent" | "text";

const COLOR_FIELDS: { key: ColorKey; label: string; hint: string }[] = [
  {
    key: "primary",
    label: "Principal",
    hint: "Portada, pie y categoría activa",
  },
  { key: "background", label: "Fondo", hint: "Fondo de la carta" },
  { key: "surface", label: "Fondos suaves", hint: "Categorías y etiquetas" },
  {
    key: "accent",
    label: "Acento",
    hint: "Botón de WhatsApp y etiquetas destacadas",
  },
  { key: "text", label: "Texto", hint: "Descripciones y textos" },
];

// Combinaciones listas para empezar rápido
const PRESETS: { name: string; theme: Theme }[] = [
  {
    name: "Selva",
    theme: {
      primary: "#203D2E",
      background: "#F8F2E6",
      surface: "#E9DCC6",
      accent: "#A64B35",
      text: "#26312A",
      font_heading: "Fraunces",
      font_body: "DM Sans",
    },
  },
  {
    name: "Mar",
    theme: {
      primary: "#134E6F",
      background: "#F4F8FA",
      surface: "#DCEAF1",
      accent: "#C2410C",
      text: "#1B2B34",
      font_heading: "Poppins",
      font_body: "Inter",
    },
  },
  {
    name: "Café",
    theme: {
      primary: "#3B2A20",
      background: "#FAF6F1",
      surface: "#EADFD3",
      accent: "#9A5B13",
      text: "#2B211B",
      font_heading: "Playfair Display",
      font_body: "Inter",
    },
  },
  {
    name: "Moderno",
    theme: {
      primary: "#18181B",
      background: "#FFFFFF",
      surface: "#F1F1F3",
      accent: "#DC2626",
      text: "#18181B",
      font_heading: "Inter",
      font_body: "Inter",
    },
  },
  {
    // Tema oscuro: fondo negro con acentos naranja y rojo (estilo brasa)
    name: "Brasa",
    theme: {
      primary: "#E8501E",
      background: "#141010",
      surface: "#2A201C",
      accent: "#C62D1F",
      text: "#F7EFE6",
      font_heading: "Poppins",
      font_body: "Inter",
    },
  },
];

const initialState: ThemeFormState = { status: "idle" };

export function ThemeEditor({
  initialTheme,
  restaurantName,
}: {
  initialTheme: Theme;
  restaurantName: string;
}) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  const [, formAction, isPending] = useActionState(
    async (prevState: ThemeFormState, formData: FormData) => {
      const result = await updateTheme(prevState, formData);
      if (result.status === "success")
        toast.success(result.message ?? "Guardado");
      else if (result.message) toast.error(result.message);
      return result;
    },
    initialState,
  );

  const set = <K extends keyof Theme>(key: K, value: Theme[K]) =>
    setTheme((prev) => ({ ...prev, [key]: value }));

  // Avisos de legibilidad (no bloquean el guardado)
  const warnings: string[] = [];
  if (contrastRatio(theme.text, theme.background) < 4.5)
    warnings.push("El texto se lee con dificultad sobre el fondo.");
  const derived = derivedColors(theme);
  if (contrastRatio(theme.primary, theme.background) < 4.5)
    warnings.push(
      "Los nombres de categorías y platos (color principal) se leen con dificultad sobre el fondo.",
    );
  if (contrastRatio(derived.onPrimary, theme.primary) < 4.5)
    warnings.push(
      "El texto de la portada se lee con dificultad sobre el color principal.",
    );
  if (contrastRatio(derived.onAccent, theme.accent) < 4.5)
    warnings.push(
      "El texto del botón de WhatsApp se lee con dificultad sobre el color de acento.",
    );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="font-semibold">Apariencia de la carta</h2>
        <p className="text-sm text-zinc-600">
          Elige una combinación o ajusta cada color. La vista previa cambia al
          instante.
        </p>
      </div>

      {/* Combinaciones listas */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => setTheme(preset.theme)}
            className="flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-sm font-medium hover:border-zinc-900"
          >
            <span className="flex -space-x-1" aria-hidden="true">
              {[
                preset.theme.primary,
                preset.theme.accent,
                preset.theme.background,
              ].map((c) => (
                <span
                  key={c}
                  className="size-4 rounded-full border border-white"
                  style={{ background: c }}
                />
              ))}
            </span>
            {preset.name}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_260px]">
        {/* Controles */}
        <div className="flex flex-col gap-4">
          {COLOR_FIELDS.map(({ key, label, hint }) => (
            <div key={key} className="flex items-center gap-3">
              <input
                id={`color-${key}`}
                type="color"
                name={key}
                value={theme[key]}
                onChange={(e) => set(key, e.target.value.toUpperCase())}
                className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1"
              />
              <div className="min-w-0">
                <Label htmlFor={`color-${key}`}>
                  {label}{" "}
                  <span className="font-mono text-xs font-normal text-zinc-500">
                    {theme[key]}
                  </span>
                </Label>
                <p className="text-xs text-zinc-500">{hint}</p>
              </div>
            </div>
          ))}

          <div className="grid grid-cols-2 gap-4">
            {(
              [
                ["font_heading", "Fuente de títulos"],
                ["font_body", "Fuente de textos"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex flex-col gap-1.5">
                <Label htmlFor={key}>{label}</Label>
                <select
                  id={key}
                  name={key}
                  value={theme[key]}
                  onChange={(e) => set(key, e.target.value as FontName)}
                  className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm"
                >
                  {(Object.keys(FONTS) as FontName[]).map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {warnings.length > 0 && (
            <ul className="flex flex-col gap-1 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {warnings.map((w) => (
                <li key={w}>⚠️ {w}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Vista previa: usa las MISMAS clases que la carta real (bg-brand, text-ink, font-heading…) */}
        <div
          className={`${fontVariables} overflow-hidden rounded-2xl border border-zinc-200 bg-paper font-body text-ink`}
          style={themeStyle(theme)}
          aria-label="Vista previa de la carta"
        >
          <div className="flex flex-col gap-1 bg-brand px-4 pb-4 pt-5 text-on-brand">
            <p className="font-heading text-xl font-semibold leading-tight">
              {restaurantName}
            </p>
            <span className="mt-1 w-fit rounded-full bg-on-brand/15 px-2 py-0.5 text-[11px]">
              ● Abierto ahora
            </span>
          </div>
          <div className="flex gap-1.5 px-3 pt-3">
            <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-medium text-on-brand">
              Entradas
            </span>
            <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-brand">
              Fondos
            </span>
          </div>
          <div className="flex flex-col gap-1 px-3 py-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-heading text-sm font-semibold text-brand">
                Plato de ejemplo
              </p>
              <p className="text-sm font-bold text-brand">S/ 25.00</p>
            </div>
            <p className="text-xs text-ink/80">
              Así se verá la descripción de tus platos.
            </p>
            <span className="w-fit rounded-full bg-highlight/15 px-2 py-0.5 text-[10px] font-medium text-highlight-ink">
              Recomendado
            </span>
          </div>
          <div className="px-3 pb-3">
            <div className="rounded-lg bg-highlight py-2 text-center text-xs font-medium text-on-highlight">
              WhatsApp
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setTheme(initialTheme)}
        >
          Deshacer cambios
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando…" : "Guardar apariencia"}
        </Button>
      </div>
    </form>
  );
}
