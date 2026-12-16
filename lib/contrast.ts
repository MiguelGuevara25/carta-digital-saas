// Contraste entre dos colores (fórmula WCAG). 4.5 o más = se lee bien en texto normal.
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// Un fondo es "oscuro" si su luminancia es baja (negro, carbón, marrón muy oscuro…).
export function isDark(hex: string) {
  return luminance(hex) < 0.18;
}

// De los candidatos, devuelve el primero que llega a 4.5 de contraste sobre `bg`;
// si ninguno llega, el que más contraste tenga.
export function readableOn(bg: string, candidates: string[]) {
  const ok = candidates.find((c) => contrastRatio(c, bg) >= 4.5);
  if (ok) return ok;
  return candidates.reduce((best, c) =>
    contrastRatio(c, bg) > contrastRatio(best, bg) ? c : best,
  );
}
