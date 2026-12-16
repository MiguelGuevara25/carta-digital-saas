// Subrayado "hecho a mano" (trazo ondulado) para títulos de la carta.
// Usa el color actual del texto: ponle una clase de color al padre o al propio svg.
const PATHS = [
  "M2 6c20-4 40 3 60-1s50-3 86 1",
  "M2 5c26 3 44-3 70 0s46 2 76-1",
];

export function ChalkLine({
  variant = 0,
  className = "",
}: {
  variant?: number; // cambia un poco el trazo para que no todos se vean iguales
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      width="96"
      height="10"
      viewBox="0 0 150 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={className}
    >
      <path d={PATHS[variant % PATHS.length]} />
    </svg>
  );
}
