import { expect, test } from "bun:test";
import {
  compare,
  description,
  evaluate,
  MAX,
  MIN,
  original,
  parseScenario,
  percentage,
  permalink,
  STEP,
  validAmount,
} from "../lib/model";

test("El expediente y el ejemplo que separa las restricciones", () => {
  const real = compare(60000);
  expect([real.law.gap, real.table.gap]).toEqual([70000, 310000]);
  expect(percentage(60000)).toBe("9.17 %");
  const demo = compare(100000);
  expect([demo.law.cap, demo.table.cap]).toEqual([800000, 400000]);
  expect(demo.differs).toBe(true);
  expect(description({ contract: 100000, view: "4" }).join("")).toContain("S/ 1,500");
});

test("Extremos exactos y vecinos, un único monto en cada cruce", () => {
  for (const [rate, cross] of [
    [8, 68750],
    [4, 137500],
  ] as const) {
    expect([cross - 250, cross, cross + 250].map((c) => evaluate(c, rate).status)).toEqual([
      "empty",
      "point",
      "range",
    ]);
  }
  expect(compare(68750).differs).toBe(true);
  expect(compare(137500).differs).toBe(false);
});

test("Todas las posiciones, decisiones por producto cruzado y enlace reproducible", () => {
  for (let c = MIN; c <= MAX; c += STEP) {
    const { law, table, differs } = compare(c);
    const cts = 100 * c;
    expect(law.compatible).toBe(100 * 550000 <= 8 * cts);
    expect(table.compatible).toBe(100 * Math.max(550000, Math.ceil(cts / 100)) <= 4 * cts);
    expect(differs).toBe(c >= 68750 && c < 137500);
    for (const view of ["4", "8"] as const) {
      const s = { contract: c, view };
      expect(parseScenario(new URL(permalink(s), "http://localhost").searchParams)).toEqual(s);
    }
  }
});

test("Los parámetros no válidos vuelven al expediente sin redondear", () => {
  for (const q of [
    "",
    "c=100000&r=",
    "c=137499&r=4",
    "c=44000&r=8",
    "c=100000&r=9",
    "c=100000&r=8&r=4",
    "c=120000&c=100000&r=8",
    "c=1e5&r=4",
    "c=175250&r=4",
  ])
    expect(parseScenario(new URLSearchParams(q))).toEqual(original);
  expect(parseScenario(new URLSearchParams("c=100000"))).toEqual({ contract: 100000, view: "8" });
  expect(validAmount(Number.NaN)).toBe(false);
  expect(() => evaluate(68749.99, 8)).toThrow();
});
