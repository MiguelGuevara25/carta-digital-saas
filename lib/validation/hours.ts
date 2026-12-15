import { z } from "zod";

export const WEEK_DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type WeekDay = (typeof WEEK_DAYS)[number];

export const DAY_LABELS: Record<WeekDay, string> = {
  mon: "Lunes",
  tue: "Martes",
  wed: "Miércoles",
  thu: "Jueves",
  fri: "Viernes",
  sat: "Sábado",
  sun: "Domingo",
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

const range = z.tuple([
  z.string().regex(TIME, "Hora inválida."),
  z.string().regex(TIME, "Hora inválida."),
]);

const day = z.array(range).max(3, "Máximo 3 turnos por día.");

export const hoursSchema = z
  .object({ mon: day, tue: day, wed: day, thu: day, fri: day, sat: day, sun: day })
  .superRefine((week, ctx) => {
    for (const d of WEEK_DAYS) {
      const label = DAY_LABELS[d];
      const ranges = [...week[d]].sort((a, b) => toMinutes(a[0]) - toMinutes(b[0]));

      for (const [i, [start, end]] of ranges.entries()) {
        if (start === end) {
          ctx.addIssue({ code: "custom", path: [d], message: `${label}: la apertura y el cierre no pueden ser a la misma hora.` });
          return;
        }
        // Un turno que cruza la medianoche (ej. 20:00 a 02:00) solo puede ser el último del día
        const crossesMidnight = toMinutes(end) < toMinutes(start);
        if (crossesMidnight && i < ranges.length - 1) {
          ctx.addIssue({ code: "custom", path: [d], message: `${label}: el turno que pasa la medianoche debe ser el último.` });
          return;
        }
        // Los turnos no se pueden cruzar entre sí
        const next = ranges[i + 1];
        if (next && toMinutes(end) > toMinutes(next[0])) {
          ctx.addIssue({ code: "custom", path: [d], message: `${label}: los turnos se cruzan.` });
          return;
        }
      }
    }
  });

export type Week = z.infer<typeof hoursSchema>;
