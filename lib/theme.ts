import type { CSSProperties } from "react";
import type { Json } from "@/lib/database.types";
import { FONTS, type FontName } from "@/lib/fonts";
import { isDark, readableOn } from "@/lib/contrast";

// Forma del campo `theme` (jsonb) de la tabla restaurants.
export type Theme = {
  primary: string; // color principal (portada, pie, categoría activa)
  background: string; // fondo de la carta
  surface: string; // fondos suaves (chips, etiquetas, foto vacía)
  accent: string; // botón principal (WhatsApp) y detalles
  text: string; // color del texto
  font_heading: FontName; // fuente de títulos
  font_body: FontName; // fuente de textos
  // Cabecera de la carta: "color" = franja del color principal; "plain" = mismo fondo de la carta, nombre en color principal
  header: HeaderStyle;
  // Cómo se ven los platos: "cards" = tarjeta grande (una por fila); "grid" = cuadrícula de 2 columnas con ficha al tocar
  layout: DishLayout;
};

export const DISH_LAYOUTS = ["cards", "grid"] as const;
export type DishLayout = (typeof DISH_LAYOUTS)[number];

export const HEADER_STYLES = ["color", "plain"] as const;
export type HeaderStyle = (typeof HEADER_STYLES)[number];

// Tema neutro: se usa cuando el restaurante no tiene tema o algún valor es inválido.
export const DEFAULT_THEME: Theme = {
  primary: "#1F2937",
  background: "#FAFAF7",
  surface: "#ECEAE4",
  accent: "#B45309",
  text: "#1F2937",
  font_heading: "Inter",
  font_body: "Inter",
  header: "color",
  layout: "cards",
};

const HEX = /^#[0-9a-f]{6}$/i;

function color(value: unknown, fallback: string) {
  return typeof value === "string" && HEX.test(value) ? value : fallback;
}

function font(value: unknown, fallback: FontName): FontName {
  return typeof value === "string" && value in FONTS
    ? (value as FontName)
    : fallback;
}

// Convierte el JSON de la base de datos en un Theme seguro:
// cada valor faltante o mal escrito se reemplaza por el del tema neutro.
export function parseTheme(raw: Json | null): Theme {
  const t = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const d = DEFAULT_THEME;
  return {
    primary: color(t.primary, d.primary),
    background: color(t.background, d.background),
    surface: color(t.surface, d.surface),
    accent: color(t.accent, d.accent),
    text: color(t.text, d.text),
    font_heading: font(t.font_heading, d.font_heading),
    font_body: font(t.font_body, d.font_body),
    // Los temas guardados antes de existir esta opción no la tienen → "color" (como se veían)
    header: HEADER_STYLES.includes(t.header as HeaderStyle) ? (t.header as HeaderStyle) : d.header,
    layout: DISH_LAYOUTS.includes(t.layout as DishLayout) ? (t.layout as DishLayout) : d.layout,
  };
}

// Colores que se calculan a partir del tema para que todo se lea bien,
// tanto en temas claros (fondo claro) como oscuros (fondo negro).
// En los temas claros salen iguales que antes: el fondo sirve de texto sobre el color principal.
export function derivedColors(theme: Theme) {
  const dark = isDark(theme.background);
  return {
    dark,
    // Texto encima del color principal (portada, pie, categoría activa)
    onPrimary: readableOn(theme.primary, [theme.background, theme.text]),
    // Texto encima del color de acento (botón de WhatsApp)
    onAccent: readableOn(theme.accent, [theme.background, theme.text]),
    // Acento usado como TEXTO sobre el fondo (etiquetas "Recomendado", "Picante"…)
    accentInk: readableOn(theme.background, [theme.accent, theme.text]),
    // Fondo de tarjetas/botones secundarios: blanco translúcido en claros, "fondos suaves" en oscuros
    card: dark ? theme.surface : "rgb(255 255 255 / 0.6)",
  };
}

// Convierte el Theme en variables CSS. globals.css las conecta con Tailwind
// (bg-brand, text-ink, text-on-brand, font-heading, etc.).
export function themeStyle(theme: Theme): CSSProperties {
  const d = derivedColors(theme);
  return {
    "--brand-primary": theme.primary,
    "--brand-background": theme.background,
    "--brand-surface": theme.surface,
    "--brand-accent": theme.accent,
    "--brand-text": theme.text,
    "--brand-on-primary": d.onPrimary,
    "--brand-on-accent": d.onAccent,
    "--brand-accent-ink": d.accentInk,
    "--brand-card": d.card,
    "--brand-font-heading": `var(${FONTS[theme.font_heading]})`,
    "--brand-font-body": `var(${FONTS[theme.font_body]})`,
    colorScheme: d.dark ? "dark" : "light",
  } as CSSProperties;
}
