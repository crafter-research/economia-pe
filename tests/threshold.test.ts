import { expect, test } from "bun:test";
import { cross, UIT, validAmount } from "../lib/model";
import receipt from "../public/verificacion.json";

test("Los tres ejemplos de Lean cambian la oferta en un sol sin alterar el simulador", () => {
  const boundary = cross(8);
  expect(receipt.names).toContain("montos_compatibles");
  expect(receipt.names).toContain("tres_ofertas");
  expect(receipt.offers.map(({ soles }) => soles)).toEqual([boundary - 1, boundary, boundary + 1]);
  expect(receipt.offers.map(({ soles }) => validAmount(soles))).toEqual([false, true, false]);
  expect(receipt.offers.map(({ cap }) => cap)).toEqual([549992, 550000, 550008]);
  expect(receipt.offers.map(({ amounts }) => amounts.length)).toEqual([0, 1, 9]);
});

test("La lista incluye los dos extremos y cada céntimo intermedio admisible", () => {
  for (const { soles, cap, amounts } of receipt.offers) {
    expect(cap * 100).toBe(8 * soles * 100);
    for (let m = Math.min(cap, UIT) - 1; m <= Math.max(cap, UIT) + 1; m++) {
      expect(amounts.includes(m)).toBe(m >= UIT && 100 * m <= 8 * soles * 100);
    }
  }
});
