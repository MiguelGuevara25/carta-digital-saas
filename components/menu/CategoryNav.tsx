"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  categories: { id: string; name: string }[];
  label: string; // texto para lectores de pantalla, en el idioma de la carta
};

// Fila de categorías fija arriba:
// - se desliza de derecha a izquierda, sin barra de scroll visible
// - las categorías que no entran se desvanecen a la derecha (y el desvanecimiento se quita al llegar al final)
// - resalta la categoría que estás viendo mientras haces scroll en la carta
export function CategoryNav({ categories, label }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(categories[0]?.id);
  const [atEnd, setAtEnd] = useState(false);

  // 1. Desvanecimiento: ¿ya se llegó al final de la fila?
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const update = () =>
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    const resize = new ResizeObserver(update); // se ejecuta al montar y si cambia el tamaño

    resize.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  // 2. Categoría activa: observa qué sección está en pantalla
  useEffect(() => {
    const sections = categories
      .map((c) => document.getElementById(`cat-${c.id}`))
      .filter((s): s is HTMLElement => s !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActiveId(visible.target.id.replace("cat-", ""));
      },
      { rootMargin: "-90px 0px -65% 0px" }, // la sección "activa" es la que está justo debajo de esta barra
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [categories]);

  // 3. Si la categoría activa no se ve en la fila, desliza la fila hasta ella
  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = scroller?.querySelector<HTMLElement>(
      `[data-id="${activeId}"]`,
    );
    if (scroller && chip) {
      scroller.scrollTo({ left: chip.offsetLeft - 20, behavior: "smooth" });
    }
  }, [activeId]);

  const fade = atEnd
    ? undefined
    : "linear-gradient(to right, #000 75%, transparent)";

  return (
    <nav
      aria-label={label}
      className="sticky top-0 z-10 border-b border-ink/10 bg-paper px-5"
    >
      <div
        ref={scrollerRef}
        className="no-scrollbar -mr-5 flex gap-5 overflow-x-auto pr-12"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        {categories.map((category) => {
          const isActive = category.id === activeId;
          return (
            <a
              key={category.id}
              href={`#cat-${category.id}`}
              data-id={category.id}
              aria-current={isActive ? "true" : undefined}
              className={`-mb-px flex min-h-12 shrink-0 items-center border-b-2 text-sm transition-colors ${
                isActive
                  ? "border-brand font-semibold text-brand"
                  : "border-transparent font-medium text-ink/70"
              }`}
            >
              {category.name}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
