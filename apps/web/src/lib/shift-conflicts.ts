import type { Shift } from "@financplantoes/shared";

type ConflictShift = Pick<Shift, "id" | "date" | "start_time" | "duration">;
type Interval = { id: string; start: number; end: number };

export function conflictingShiftIds(shifts: readonly ConflictShift[]) {
  const intervals: Interval[] = [];
  for (const shift of shifts) {
    const time = shift.start_time?.match(/^(\d{2}):(\d{2})/);
    const duration = Number(shift.duration);
    if (!time || !Number.isFinite(duration) || duration <= 0) continue;
    const [year, month, day] = shift.date.split("-").map(Number);
    const start = Date.UTC(year!, month! - 1, day!) / 60_000 + Number(time[1]) * 60 + Number(time[2]);
    const end = start + duration * 60;
    if (Number.isFinite(start) && Number.isFinite(end)) intervals.push({ id: shift.id, start, end });
  }
  intervals.sort((left, right) => left.start - right.start);

  const ids = new Set<string>();
  let longest: Interval | undefined;
  // O maior término anterior identifica todos os participantes, inclusive intervalos
  // contidos em outros, sem enumerar pares. Encostar no término não é conflito.
  for (const current of intervals) {
    if (longest && current.start < longest.end) {
      ids.add(longest.id);
      ids.add(current.id);
    }
    if (!longest || current.end > longest.end) longest = current;
  }
  return ids;
}
