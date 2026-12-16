"use client";

import { useEffect, useRef, useState } from "react";
import { MESSAGES, type Locale } from "@/lib/i18n";
import { tagInfo } from "@/lib/tags";
import { DishCard, type Dish } from "./DishCard";

type Item = { dish: Dish; priceLabel: string };
type Props = { items: Item[]; locale: Locale };

// Vista "cuadrícula": dos platos por fila (foto cuadrada, nombre y precio).
// Al tocar un plato se abre su ficha completa (foto grande, descripción, etiquetas).
// Los platos SIN foto ocupan la fila entera como tarjeta compacta (no tiene sentido un cuadro vacío).
export function DishGrid({ items, locale }: Props) {
  const t = MESSAGES[locale];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Item | null>(null);

  // Abrir/cerrar la ficha cuando cambia el plato elegido; mientras está abierta, la carta no se desplaza detrás
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    document.documentElement.style.overflow = selected ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [selected]);

  const close = () => dialogRef.current?.close();

  return (
    <>
      <ul className="grid grid-cols-2 gap-3">
        {items.map((item) => {
          const { dish, priceLabel } = item;
          const soldOut = !dish.is_available;

          if (!dish.image_url) {
            return (
              <li key={dish.id} className="col-span-2">
                <DishCard dish={dish} priceLabel={priceLabel} locale={locale} />
              </li>
            );
          }

          const badge = soldOut
            ? t.soldOut
            : dish.tags.map((tag) => tagInfo(tag, locale)).find((info) => info.tone === "highlight")?.label;

          return (
            <li key={dish.id}>
              <button
                type="button"
                onClick={() => setSelected(item)}
                aria-haspopup="dialog"
                className="flex size-full flex-col overflow-hidden rounded-xl bg-card-soft text-left ring-1 ring-ink/10 transition-transform active:scale-[0.98]"
              >
                <span className="relative block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dish.image_url}
                    alt=""
                    loading="lazy"
                    className={`aspect-square w-full object-cover ${soldOut ? "grayscale" : ""}`}
                  />
                  {badge && (
                    <span
                      className={`absolute right-2 top-2 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                        soldOut ? "bg-ink text-paper" : "bg-highlight text-on-highlight"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </span>
                <span className="flex flex-1 flex-col justify-between gap-1 p-2.5">
                  <span
                    className={`line-clamp-2 font-heading text-sm font-semibold leading-snug ${
                      soldOut ? "text-ink/60 line-through" : "text-ink"
                    }`}
                  >
                    {dish.name}
                  </span>
                  <span className={`text-sm font-bold ${soldOut ? "text-ink/60" : "text-brand"}`}>
                    {priceLabel}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Ficha del plato: hoja que sube desde abajo en el celular. Se cierra con la X, con Esc o tocando fuera. */}
      <dialog
        ref={dialogRef}
        aria-label={selected?.dish.name}
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close(); // toque en el fondo oscuro
        }}
        className="mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-paper p-0 text-ink backdrop:bg-black/60 sm:mb-auto sm:rounded-2xl"
      >
        {selected && (
          <div className="relative">
            <DishCard dish={selected.dish} priceLabel={selected.priceLabel} locale={locale} size="detail" />
            <button
              type="button"
              onClick={close}
              aria-label={t.close}
              className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-black/55 text-white"
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
