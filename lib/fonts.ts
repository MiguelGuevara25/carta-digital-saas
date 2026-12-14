import { DM_Sans, Fraunces, Inter, Lora, Playfair_Display, Poppins } from "next/font/google";

// Catálogo de fuentes que un restaurante puede elegir en su tema.
// next/font exige declararlas aquí (no se pueden cargar "al vuelo" desde la base de datos).
// El navegador solo descarga las que la carta realmente usa.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", preload: false });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", preload: false });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
  preload: false,
});

// Nombre que se guarda en el theme (ej. "Fraunces") → variable CSS de esa fuente
export const FONTS = {
  Fraunces: "--font-fraunces",
  "DM Sans": "--font-dm-sans",
  "Playfair Display": "--font-playfair",
  Lora: "--font-lora",
  Inter: "--font-inter",
  Poppins: "--font-poppins",
} as const;

export type FontName = keyof typeof FONTS;

// Clases que "registran" todas las variables de fuente; se ponen en el contenedor de la carta.
export const fontVariables = [fraunces, dmSans, playfair, lora, inter, poppins]
  .map((f) => f.variable)
  .join(" ");
