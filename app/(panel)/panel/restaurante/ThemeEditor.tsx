"use client";

import { startTransition, useActionState, useState } from "react";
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
// Los presets no traen "layout": al elegir uno se mantiene la vista de platos que ya tenías
const PRESETS: { name: string; theme: Omit<Theme, "layout"> }[] = [
  {
    // Oscuro y elegante: negro con dorado (parrillas, bares, cocina de autor)
    name: "Nocturno",
    theme: {
      primary: "#D4A64A",
      background: "#111111",
      surface: "#1E1C19",
      accent: "#D4A64A",
      text: "#F3EEE4",
      font_heading: "Playfair Display",
      font_body: "Inter",
      header: "plain",
    },
  },
  {
    // Fresco y natural: blanco con verde oliva (cafeterías, bowls, comida saludable)
    name: "Orgánico",
    theme: {
      primary: "#4B6B3C",
      background: "#FAFAF6",
      surface: "#EEF1E6",
      accent: "#4B6B3C",
      text: "#2B2F26",
      font_heading: "Fraunces",
      font_body: "DM Sans",
      header: "plain",
    },
  },
  {
    // Vibrante: franja naranja arriba (hamburguesas, tapas, comida al paso)
    name: "Urbano",
    theme: {
      primary: "#C4471F",
      background: "#FFFFFF",
      surface: "#FBEDE6",
      accent: "#C4471F",
      text: "#1F1A17",
      font_heading: "Poppins",
      font_body: "Inter",
      header: "color",
    },
  },
  {
    name: "Terracota",
    theme: {
      primary: "#A84F38",
      background: "#FBF5EE",
      surface: "#F3E5D8",
      accent: "#A84F38",
      text: "#3A2A22",
      font_heading: "Poppins",
      font_body: "Inter",
      header: "color",
    },
  },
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
      header: "color",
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
      header: "color",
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
      header: "plain",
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
    // Se envía con onSubmit (y no con action={...}) a propósito: con action, React "resetea" el formulario
    // al terminar de guardar y los radios vuelven a su valor inicial aunque el estado diga otra cosa.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="flex flex-col gap-6 rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs"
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
            onClick={() => setTheme((prev) => ({ ...preset.theme, layout: prev.layout }))}
            className="flex items-center gap-2 rounded-full border border-zinc-200/80 shadow-xs px-3 py-1.5 text-sm font-medium hover:border-zinc-900"
          >
            <span className="flex -space-x-1" aria-hidden="true">
              {[
                preset.theme.primary,
                preset.theme.accent,
                preset.theme.background,
              ].map((c, i) => (
                <span
                  key={i} // posición fija (principal, acento, fondo): dos pueden tener el mismo color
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
                className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-zinc-200/80 shadow-xs bg-white p-1"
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

          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-medium">Cabecera</legend>
            {(
              [
                ["color", "Franja de color", "El nombre va sobre el color principal"],
                ["plain", "Sin franja", "Mismo fondo de la carta, nombre en color principal"],
              ] as const
            ).map(([value, label, hint]) => (
              <label key={value} className="flex items-start gap-2 text-sm">
                <input
                  type="radio"
                  name="header"
                  value={value}
                  checked={theme.header === value}
                  onChange={() => set("header", value)}
                  className="mt-1"
                />
                <span>
                  {label}
                  <span className="block text-xs text-zinc-500">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-medium">Vista de platos</legend>
            {(
              [
                ["cards", "Tarjeta grande", "Una foto grande por fila. Ideal si pocos platos tienen foto"],
                ["grid", "Cuadrícula", "Dos platos por fila; al tocar uno se abre su ficha. Ideal si casi todos tienen foto"],
              ] as const
            ).map(([value, label, hint]) => (
              <label key={value} className="flex items-start gap-2 text-sm">
                <input
                  type="radio"
                  name="layout"
                  value={value}
                  checked={theme.layout === value}
                  onChange={() => set("layout", value)}
                  className="mt-1"
                />
                <span>
                  {label}
                  <span className="block text-xs text-zinc-500">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {warnings.length > 0 && (
            <ul className="flex flex-col gap-1 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {warnings.map((w) => (
                <li key={w}>⚠️ {w}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Vista previa: usa las MISMAS clases que la carta real (bg-paper, text-ink, font-heading…) */}
        <div
          className={`${fontVariables} overflow-hidden rounded-xl border border-zinc-200/80 shadow-xs bg-paper font-body text-ink [font-synthesis:none]`}
          style={themeStyle(theme)}
          aria-label="Vista previa de la carta"
        >
          <div
            className={`px-4 pb-3 pt-4 text-center ${
              theme.header === "color" ? "bg-brand text-on-brand" : "text-brand"
            }`}
          >
            <p className="font-heading text-lg font-semibold uppercase leading-tight tracking-wide">
              {restaurantName}
            </p>
            <p className="text-[10px] uppercase tracking-[0.12em] opacity-80">Abierto ahora</p>
          </div>
          <div className="flex gap-3 border-b border-ink/10 px-3 text-[11px]">
            <span className="border-b-2 border-brand py-1.5 font-semibold text-brand">Entradas</span>
            <span className="py-1.5 text-ink/70">Fondos</span>
          </div>
          <div className="p-3">
            <div className="flex flex-col gap-1 rounded-xl bg-card-soft p-3 ring-1 ring-ink/5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-heading text-sm font-semibold">Plato de ejemplo</p>
                <p className="text-sm font-bold text-brand">S/ 25.00</p>
              </div>
              <p className="text-xs text-ink/75">Así se verá la descripción de tus platos.</p>
              <span className="w-fit rounded-full bg-highlight/15 px-2 py-0.5 text-[10px] font-medium text-highlight-ink">
                Recomendado
              </span>
            </div>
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
