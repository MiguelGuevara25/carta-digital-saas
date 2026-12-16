import { z } from "zod";
import { FONTS, type FontName } from "@/lib/fonts";
import { DISH_LAYOUTS, HEADER_STYLES } from "@/lib/theme";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color inválido.");
const fontNames = Object.keys(FONTS) as [FontName, ...FontName[]];

export const themeSchema = z.object({
  primary: hex,
  background: hex,
  surface: hex,
  accent: hex,
  text: hex,
  font_heading: z.enum(fontNames, "Fuente inválida."),
  font_body: z.enum(fontNames, "Fuente inválida."),
  header: z.enum(HEADER_STYLES, "Estilo de cabecera inválido."),
  layout: z.enum(DISH_LAYOUTS, "Vista de platos inválida."),
});
