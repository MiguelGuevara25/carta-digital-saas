"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import { Copy, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DAY_LABELS, WEEK_DAYS, type Week, type WeekDay } from "@/lib/validation/hours";
import { updateHours, type HoursFormState } from "./actions";

const MAX_RANGES = 3;
const initialState: HoursFormState = { status: "idle" };

// Editor del horario semanal. A diferencia de los otros formularios, aquí SÍ usamos useState:
// el horario es una estructura (días → turnos) que cambia mientras el dueño edita.
export function HoursEditor({ initialWeek }: { initialWeek: Week }) {
  const [week, setWeek] = useState<Week>(initialWeek);

  const [, formAction, isPending] = useActionState(
    async (prevState: HoursFormState, formData: FormData) => {
      const result = await updateHours(prevState, formData);
      if (result.status === "success") toast.success(result.message ?? "Guardado");
      else if (result.message) toast.error(result.message);
      return result;
    },
    initialState
  );

  // ---- Funciones que modifican el horario (siempre creando un objeto NUEVO, nunca mutando) ----

  function setDay(day: WeekDay, ranges: [string, string][]) {
    setWeek((prev) => ({ ...prev, [day]: ranges }));
  }

  function toggleDay(day: WeekDay, open: boolean) {
    setDay(day, open ? [["12:00", "22:00"]] : []);
  }

  function updateTime(day: WeekDay, index: number, position: 0 | 1, value: string) {
    setDay(
      day,
      week[day].map((range, i) =>
        i === index ? (position === 0 ? [value, range[1]] : [range[0], value]) : range
      )
    );
  }

  function addRange(day: WeekDay) {
    setDay(day, [...week[day], ["19:00", "23:00"]]);
  }

  function removeRange(day: WeekDay, index: number) {
    setDay(day, week[day].filter((_, i) => i !== index));
  }

  function copyToAll(day: WeekDay) {
    const ranges = week[day];
    setWeek(
      Object.fromEntries(WEEK_DAYS.map((d) => [d, ranges.map((r) => [...r])])) as Week
    );
    toast.info(`Horario del ${DAY_LABELS[day].toLowerCase()} copiado a todos los días. Recuerda guardar.`);
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs">
      <div>
        <h2 className="font-semibold">Horario de atención</h2>
        <p className="text-sm text-zinc-600">
          Tu carta mostrará &quot;Abierto ahora&quot; o &quot;Cerrado&quot; según este horario.
        </p>
      </div>

      {/* Todo el horario viaja al servidor como texto JSON en este input oculto */}
      <input type="hidden" name="hours" value={JSON.stringify(week)} />

      <ul className="divide-y divide-zinc-100">
        {WEEK_DAYS.map((day) => {
          const ranges = week[day];
          const isOpen = ranges.length > 0;

          return (
            <li key={day} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start">
              <div className="flex w-40 shrink-0 items-center gap-3 sm:h-9">
                <Switch
                  checked={isOpen}
                  onCheckedChange={(open) => toggleDay(day, open)}
                  aria-label={`${DAY_LABELS[day]} abierto`}
                />
                <span className="font-medium">{DAY_LABELS[day]}</span>
              </div>

              {!isOpen ? (
                <p className="text-sm text-zinc-400 sm:leading-9">Cerrado</p>
              ) : (
                <div className="flex flex-1 flex-col gap-2">
                  {ranges.map(([start, end], index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        type="time"
                        value={start}
                        onChange={(e) => updateTime(day, index, 0, e.target.value)}
                        aria-label={`${DAY_LABELS[day]}, turno ${index + 1}, apertura`}
                        className="w-32"
                      />
                      <span className="text-sm text-zinc-500">a</span>
                      <Input
                        type="time"
                        value={end}
                        onChange={(e) => updateTime(day, index, 1, e.target.value)}
                        aria-label={`${DAY_LABELS[day]}, turno ${index + 1}, cierre`}
                        className="w-32"
                      />
                      {ranges.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeRange(day, index)}
                          aria-label={`Quitar turno ${index + 1} del ${DAY_LABELS[day].toLowerCase()}`}
                        >
                          <X />
                        </Button>
                      )}
                    </div>
                  ))}

                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {ranges.length < MAX_RANGES && (
                      <button
                        type="button"
                        onClick={() => addRange(day)}
                        className="flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-900"
                      >
                        <Plus className="size-4" /> Agregar turno
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => copyToAll(day)}
                      className="flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-900"
                    >
                      <Copy className="size-4" /> Copiar a todos los días
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando…" : "Guardar horario"}
        </Button>
      </div>
    </form>
  );
}
