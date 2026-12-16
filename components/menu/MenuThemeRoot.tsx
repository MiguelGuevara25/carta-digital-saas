import type { ReactNode } from "react";
import type { Json } from "@/lib/database.types";
import { fontVariables } from "@/lib/fonts";
import { parseTheme, themeStyle } from "@/lib/theme";

// Envuelve la carta y le aplica los colores y fuentes del restaurante.
// Todo lo que esté adentro puede usar las clases bg-brand, text-ink, font-heading, etc.
// [font-synthesis:none]: si una fuente no tiene negrita (p. ej. Anton), el navegador no la "inventa".
export function MenuThemeRoot({
  theme,
  lang,
  children,
}: {
  theme: Json;
  lang?: string; // idioma de la carta (el <html> siempre dice "es")
  children: ReactNode;
}) {
  return (
    <div
      lang={lang}
      className={`${fontVariables} min-h-screen bg-paper font-body text-ink antialiased [font-synthesis:none]`}
      style={themeStyle(parseTheme(theme))}
    >
      {children}
    </div>
  );
}
