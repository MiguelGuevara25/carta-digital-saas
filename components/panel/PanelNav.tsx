"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/panel", label: "Inicio" },
  { href: "/panel/platos", label: "Platos" },
  { href: "/panel/categorias", label: "Categorías" },
  { href: "/panel/restaurante", label: "Mi restaurante" },
  { href: "/panel/qr", label: "Código QR" },
  { href: "/panel/cuenta", label: "Mi cuenta" },
];

// Menú del panel. Resalta la sección en la que estás.
// La URL (usePathname) solo se conoce cuando alguien abre la página,
// así que la parte que la lee va dentro de <Suspense>. Mientras tanto
// se muestra el mismo menú sin resaltar, para que no "salte" nada.
export function PanelNav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <ActiveNav />
    </Suspense>
  );
}

function ActiveNav() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Secciones del panel" className="no-scrollbar -mb-px flex gap-1 overflow-x-auto">
      {LINKS.map((link) => {
        // "/panel" solo está activo en el inicio; las demás también en sus subpáginas
        const isActive =
          pathname !== null &&
          (link.href === "/panel" ? pathname === "/panel" : pathname.startsWith(link.href));

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "border-zinc-900 text-zinc-900"
                : "border-transparent text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
