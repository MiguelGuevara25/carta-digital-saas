"use client";

import { useSyncExternalStore } from "react";
import type { Json } from "@/lib/database.types";
import { getOpenStatus } from "@/lib/hours";
import type { Locale } from "@/lib/i18n";

// El estado "Abierto / Cerrado" se calcula en el NAVEGADOR, no en el servidor:
// la carta está en caché por horas, así que si se calculara en el servidor quedaría desactualizado.
// Además se recalcula cada 30 segundos mientras la carta está abierta.

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}
const getMinute = () => Math.floor(Date.now() / 60_000); // cambia una vez por minuto
const getServerMinute = () => null; // en el servidor no sabemos la hora del comensal

export function OpenStatus({
  hours,
  timezone,
  locale,
  tone = "onBrand",
}: {
  hours: Json;
  timezone: string;
  locale: Locale;
  tone?: "onBrand" | "onPaper"; // sobre la franja de color o sobre el fondo de la carta
}) {
  const soft = tone === "onBrand" ? "bg-on-brand/15" : "bg-ink/8";
  const minute = useSyncExternalStore(subscribe, getMinute, getServerMinute);

  // Mientras carga en el navegador, reservamos el espacio para que nada "salte".
  if (minute === null) {
    return (
      <span
        className={`inline-block h-8 w-56 rounded-full ${soft}`}
        aria-hidden="true"
      />
    );
  }

  const status = getOpenStatus(
    hours,
    timezone,
    new Date(minute * 60_000),
    locale,
  );

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${soft}`}>
      <span
        className={`size-2 rounded-full ${status.isOpen ? "bg-green-300" : "bg-amber-300"}`}
        aria-hidden="true"
      />
      {status.label}
    </span>
  );
}
