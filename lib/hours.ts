import type { Json } from "@/lib/database.types";

// Calcula si el restaurante está abierto, según su horario (campo `hours`)
// y su zona horaria. Formato de `hours`:
// { "mon": [], "fri": [["12:00","17:00"], ["19:00","23:00"]], ... }
// Un día con [] está cerrado. Un turno como ["19:00","02:00"] cruza la medianoche.

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

type Range = { start: number; end: number; startLabel: string; endLabel: string };

export type OpenStatus = { isOpen: boolean; label: string };

function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// Lee los turnos de un día, ignorando los que estén mal escritos.
function rangesFor(hours: Json | null, dayIndex: number): Range[] {
  if (!hours || typeof hours !== "object" || Array.isArray(hours)) return [];
  const day = hours[DAYS[dayIndex]];
  if (!Array.isArray(day)) return [];

  return day
    .filter(
      (r): r is [string, string] =>
        Array.isArray(r) &&
        typeof r[0] === "string" &&
        typeof r[1] === "string" &&
        TIME.test(r[0]) &&
        TIME.test(r[1])
    )
    .map(([s, e]) => ({ start: toMinutes(s), end: toMinutes(e), startLabel: s, endLabel: e }))
    .sort((a, b) => a.start - b.start);
}

// Día de la semana (0 = domingo) y minuto del día, en la zona horaria del restaurante.
function localNow(timezone: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const dayIndex = DAYS.indexOf(get("weekday").toLowerCase() as (typeof DAYS)[number]);
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  return { dayIndex, minutes };
}

export function getOpenStatus(hours: Json | null, timezone: string, now = new Date()): OpenStatus {
  const { dayIndex, minutes } = localNow(timezone, now);
  const today = rangesFor(hours, dayIndex);
  const yesterday = rangesFor(hours, (dayIndex + 6) % 7);

  // 1. ¿Sigue abierto un turno de ayer que cruzó la medianoche?
  for (const r of yesterday) {
    if (r.end <= r.start && minutes < r.end) {
      return { isOpen: true, label: `Abierto ahora · hasta las ${r.endLabel}` };
    }
  }

  // 2. ¿Estamos dentro de un turno de hoy?
  for (const r of today) {
    const crossesMidnight = r.end <= r.start;
    const inside = crossesMidnight ? minutes >= r.start : minutes >= r.start && minutes < r.end;
    if (inside) return { isOpen: true, label: `Abierto ahora · hasta las ${r.endLabel}` };
  }

  // 3. Cerrado: ¿cuándo abre?
  const laterToday = today.find((r) => r.start > minutes);
  if (laterToday) return { isOpen: false, label: `Cerrado · abre hoy a las ${laterToday.startLabel}` };

  for (let i = 1; i <= 7; i++) {
    const next = rangesFor(hours, (dayIndex + i) % 7)[0];
    if (next) {
      const when = i === 1 ? "mañana" : `el ${DAY_NAMES[(dayIndex + i) % 7]}`;
      return { isOpen: false, label: `Cerrado · abre ${when} a las ${next.startLabel}` };
    }
  }

  return { isOpen: false, label: "Cerrado" };
}

// ---------- Horario de la semana para mostrar en el pie ----------

const WEEK = [1, 2, 3, 4, 5, 6, 0]; // de lunes a domingo
const FULL = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export type WeekRow = { days: string; value: string };

// Agrupa los días seguidos con el mismo horario:
// [{ days: "Lunes", value: "Cerrado" }, { days: "Mar – Jue", value: "12:00 – 17:00" }, ...]
export function formatWeek(hours: Json | null): WeekRow[] {
  const valueFor = (day: number) => {
    const ranges = rangesFor(hours, day);
    return ranges.length === 0
      ? "Cerrado"
      : ranges.map((r) => `${r.startLabel} – ${r.endLabel}`).join(" · ");
  };

  const rows: { from: number; to: number; value: string }[] = [];
  for (const day of WEEK) {
    const value = valueFor(day);
    const last = rows[rows.length - 1];
    if (last && last.value === value) last.to = day;
    else rows.push({ from: day, to: day, value });
  }

  return rows.map(({ from, to, value }) => ({
    days: from === to ? FULL[from] : `${SHORT[from]} – ${SHORT[to]}`,
    value,
  }));
}

// ---------- Horario en formato editable (para el panel) ----------

// Convierte el JSON de la base de datos en un objeto con los 7 días siempre presentes.
export function toEditableWeek(hours: Json | null) {
  const keys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
  const week = {} as Record<(typeof keys)[number], [string, string][]>;
  for (const key of keys) {
    week[key] = rangesFor(hours, DAYS.indexOf(key)).map((r) => [r.startLabel, r.endLabel]);
  }
  return week;
}
