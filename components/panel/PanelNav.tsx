"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CircleUserRound,
  House,
  Layers,
  QrCode,
  Store,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

const LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/panel", label: "Inicio", icon: House },
  { href: "/panel/platos", label: "Platos", icon: UtensilsCrossed },
  { href: "/panel/categorias", label: "Categorías", icon: Layers },
  { href: "/panel/restaurante", label: "Mi restaurante", icon: Store },
  { href: "/panel/qr", label: "Código QR", icon: QrCode },
  { href: "/panel/cuenta", label: "Mi cuenta", icon: CircleUserRound },
];

type Variant = "sidebar" | "bar"; // menú lateral (computadora) o fila deslizable (celular)

// Menú del panel. Resalta la sección en la que estás.
// La URL (usePathname) solo se conoce cuando alguien abre la página,
// así que la parte que la lee va dentro de <Suspense>. Mientras tanto
// se muestra el mismo menú sin resaltar, para que no "salte" nada.
export function PanelNav({ variant }: { variant: Variant }) {
  return (
    <Suspense fallback={<NavLinks pathname={null} variant={variant} />}>
      <ActiveNav variant={variant} />
    </Suspense>
  );
}

function ActiveNav({ variant }: { variant: Variant }) {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} variant={variant} />;
}

function NavLinks({ pathname, variant }: { pathname: string | null; variant: Variant }) {
  const sidebar = variant === "sidebar";

  return (
    <nav
      aria-label="Secciones del panel"
      className={
        sidebar
          ? "flex flex-col gap-0.5"
          : "no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 pb-3"
      }
    >
      {LINKS.map(({ href, label, icon: Icon }) => {
        // "/panel" solo está activo en el inicio; las demás también en sus subpáginas
        const isActive =
          pathname !== null &&
          (href === "/panel" ? pathname === "/panel" : pathname.startsWith(href));

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={
              sidebar
                ? `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-zinc-100 text-zinc-900"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                  }`
                : `flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700"
                  }`
            }
          >
            <Icon
              className={`size-4 ${sidebar && !isActive ? "text-zinc-400" : ""}`}
              aria-hidden="true"
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
