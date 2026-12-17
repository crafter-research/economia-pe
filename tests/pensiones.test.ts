import { expect, test } from "bun:test";
import {
  COMMISSION_BP,
  DEFAULT,
  descuentos,
  evaluate,
  INSURANCE_BP,
  MAX,
  MIN,
  money,
  original,
  parseScenario,
  permalink,
  rate,
  STEP,
  signed,
  soles,
  validBp,
  validSalary,
} from "../lib/pensiones";

test("Los supuestos base separan ONP y AFP", () => {
  expect([DEFAULT, INSURANCE_BP, COMMISSION_BP]).toEqual([3000, 137, 155]);
  expect(descuentos(3000, 137, 155)).toEqual([39000, 38760]);
  const r = evaluate(3000, 137, 155);
  expect([r.onp, r.afp, r.gap, r.annual]).toEqual([39000, 38760, -240, -2880]);
  expect([r.cheaper, r.breakeven, r.distance]).toEqual(["afp", false, 8]);
  expect(money(r.onp)).toBe("S/ 390.00");
  expect(money(r.afp)).toBe("S/ 387.60");
  expect(signed(r.gap)).toBe("−S/ 2.40");
  expect(signed(300)).toBe("+S/ 3.00");
  expect(signed(0)).toBe("S/ 0.00");
  expect(soles(3000)).toBe("S/ 3,000");
  expect(rate(292)).toBe("2.92 %");
});

test("Todas las posiciones y los extremos de puntos base", () => {
  for (let s = MIN; s <= MAX; s += STEP) {
    expect(validSalary(s)).toBe(true);
    for (const [prima, comision] of [
      [0, 0],
      [137, 155],
      [300, 0],
      [0, 300],
      [300, 300],
      [1, 1],
      [299, 1],
    ] as const) {
      const [onp, afp] = descuentos(s, prima, comision);
      expect(onp).toBe(13 * s);
      expect(afp).toBe(10 * s + Math.floor((s * (prima + comision)) / 100));
      expect(Number.isSafeInteger(afp)).toBe(true);
      const r = evaluate(s, prima, comision);
      expect(r.gap).toBe(afp - onp);
      expect(r.annual).toBe(12 * r.gap);
      expect(r.cheaper).toBe(r.gap < 0 ? "afp" : r.gap > 0 ? "onp" : "empate");
    }
  }
  for (const n of [MIN - STEP, MAX + STEP, 1250, 1201]) expect(validSalary(n)).toBe(false);
  expect(validBp(-1)).toBe(false);
  expect(validBp(301)).toBe(false);
  expect(() => evaluate(MIN - 1, 0, 0)).toThrow(RangeError);
  expect(() => evaluate(MIN, 301, 0)).toThrow(RangeError);
  expect(() => evaluate(Number.NaN, 0, 0)).toThrow(RangeError);
});

test("El cruce de 3,0 pp y el cambio de signo", () => {
  for (const s of [MIN, DEFAULT, 5500, MAX])
    for (const [prima, comision] of [
      [0, 300],
      [137, 163],
      [145, 155],
      [300, 0],
    ] as const) {
      const [onp, afp] = descuentos(s, prima, comision);
      expect(onp).toBe(afp);
      expect(evaluate(s, prima, comision).breakeven).toBe(true);
      expect(evaluate(s, prima, comision).cheaper).toBe("empate");
    }
  for (let s = MIN; s <= MAX; s += STEP) {
    expect(descuentos(s, 149, 150)[1]).toBeLessThan(descuentos(s, 149, 150)[0]);
    expect(descuentos(s, 150, 150)[1]).toBe(descuentos(s, 150, 150)[0]);
    expect(descuentos(s, 151, 150)[1]).toBeGreaterThan(descuentos(s, 151, 150)[0]);
    expect(evaluate(s, 151, 150).gap).toBe(s / 100);
    expect(evaluate(s, 149, 150).gap).toBe(-s / 100);
  }
  expect(evaluate(3000, 137, 155).annual).toBe(-2880);
  expect(evaluate(3000, 155, 155).gap).toBe(300);
  expect(evaluate(3000, 155, 155).cheaper).toBe("onp");
});

test("Los parámetros iniciales son seguros y vuelven al enlace", () => {
  expect(parseScenario(new URLSearchParams())).toEqual(original);
  expect(parseScenario(new URLSearchParams("sueldo=5000"))).toEqual({
    sueldo: 5000,
    prima: 137,
    comision: 155,
  });
  expect(parseScenario(new URLSearchParams("prima=0&comision=300"))).toEqual({
    sueldo: 3000,
    prima: 0,
    comision: 300,
  });
  expect(parseScenario(new URLSearchParams("sueldo=5000&comision=200&comision=250"))).toEqual({
    sueldo: 5000,
    prima: 137,
    comision: 155,
  });
  for (const q of [
    "sueldo=1250",
    "sueldo=1199",
    "sueldo=10100",
    "sueldo=3e3",
    "sueldo=3000.5",
    "sueldo=-1200",
    "prima=301",
    "comision=-1",
    "prima=",
    "sueldo=1200&sueldo=1300",
    "prima=137&prima=155",
  ])
    expect(parseScenario(new URLSearchParams(q))).toEqual(original);
  for (const s of [
    original,
    { sueldo: MIN, prima: 0, comision: 0 },
    { sueldo: MAX, prima: 300, comision: 300 },
    { sueldo: 5000, prima: 163, comision: 137 },
  ]) {
    const url = new URL(permalink(s), "https://example.org/casos/pensiones?lang=es#simulador");
    expect(url.pathname).toBe("/casos/pensiones");
    expect(url.hash).toBe("#simulador");
    expect(parseScenario(url.searchParams)).toEqual(s);
  }
});
