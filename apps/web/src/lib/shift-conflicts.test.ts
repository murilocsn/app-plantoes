import { describe, expect, it } from "vitest";
import { conflictingShiftIds } from "./shift-conflicts";

const shift = (id: string, start_time: string | null, duration = 12, date = "2026-09-15") =>
  ({ id, date, start_time, duration });

describe("conflitos da agenda", () => {
  it("preserva horários consecutivos e registros de outros dias", () => {
    expect([...conflictingShiftIds([
      shift("manha", "07:00"), shift("noite", "19:00"),
      shift("dia-seguinte", "07:00", 12, "2026-09-16"),
    ])]).toEqual([]);
  });

  it("identifica todos os participantes em sobreposições encadeadas e fora de ordem", () => {
    expect(conflictingShiftIds([
      shift("terceiro", "16:00", 4), shift("isolado", "22:00", 1),
      shift("primeiro", "07:00", 6), shift("segundo", "12:00", 6),
    ])).toEqual(new Set(["primeiro", "segundo", "terceiro"]));
  });

  it("inclui intervalos contidos e inícios iguais sem marcar um intervalo isolado", () => {
    expect(conflictingShiftIds([
      shift("longo", "00:00", 24), shift("curto", "00:00", 1),
      shift("dentro", "10:00", 1), shift("isolado", "01:00", 1, "2026-09-17"),
    ])).toEqual(new Set(["longo", "curto", "dentro"]));
  });

  it("preserva conflitos na virada do dia e durações fracionadas", () => {
    expect(conflictingShiftIds([
      shift("noturno", "19:00", 12), shift("madrugada", "06:30", 0.5, "2026-09-16"),
      shift("consecutivo", "07:00", 2, "2026-09-16"),
    ])).toEqual(new Set(["noturno", "madrugada"]));
  });

  it("ignora horários ausentes e intervalos inválidos", () => {
    expect(conflictingShiftIds([
      shift("sem-hora", null), shift("invalido", "inválido"), shift("zero", "07:00", 0),
      shift("negativo", "07:00", -1), shift("infinito", "07:00", Infinity),
      shift("data-invalida", "07:00", 12, "inválida"), shift("valido", "07:00"),
    ])).toEqual(new Set());
  });

  it("não modifica registros nem sua ordem", () => {
    const records = Object.freeze([Object.freeze(shift("tarde", "12:00")), Object.freeze(shift("cedo", "07:00"))]);
    expect(conflictingShiftIds(records)).toEqual(new Set(["tarde", "cedo"]));
    expect(records.map((item) => item.id)).toEqual(["tarde", "cedo"]);
  });

  it("corresponde à comparação independente de pares em uma agenda extensa", () => {
    const records = Array.from({ length: 300 }, (_, index) => {
      const minute = (index * 137) % 1440;
      return shift(String(index), `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`,
        0.25 + index % 36, `2026-09-${String(1 + index % 28).padStart(2, "0")}`);
    });
    const expected = new Set<string>();
    const intervals = records.map((record) => {
      const start = Date.parse(`${record.date}T${record.start_time}:00Z`);
      return { id: record.id, start, end: start + record.duration * 3_600_000 };
    });
    for (const left of intervals) for (const right of intervals) {
      if (left.id !== right.id && left.start < right.end && right.start < left.end) expected.add(left.id);
    }
    expect(conflictingShiftIds(records)).toEqual(expected);
  });
});
