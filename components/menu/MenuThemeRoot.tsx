import type { ReactNode } from "react";
import type { Json } from "@/lib/database.types";
import { fontVariables } from "@/lib/fonts";
import { parseTheme, themeStyle } from "@/lib/theme";

// Envuelve la carta y le aplica los colores y fuentes del restaurante.
// Todo lo que esté adentro puede usar las clases bg-brand, text-ink, font-heading, etc.
export function MenuThemeRoot({ theme, children }: { theme: Json; children: ReactNode }) {
  return (
    <div
      className={`${fontVariables} min-h-screen bg-paper font-body text-ink antialiased`}
      style={themeStyle(parseTheme(theme))}
    >
      {children}
    </div>
  );
}
