import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  canonLink,
  DEFAULT,
  formatCents,
  formatSoles,
  MAX,
  PRESETS,
  parseCanon,
  readAmount,
  reparto,
  SHARES,
  STEPS,
  sliderToSoles,
  solesToSlider,
  totalCents,
} from "../lib/canon";

const leanSource = readFileSync(new URL("../public/Canon.lean", import.meta.url), "utf8");
const leanBinary = Bun.which("lean");
const leanTheorems = [
  "reparto_conserva",
  "reparto_porcentajes",
  "pool_local",
  "reparto_orden",
] as const;

test("El reparto exacto usa el orden 10, 25, 40 y 25", () => {
  expect(reparto(1)).toEqual([10, 25, 40, 25]);
  expect(reparto(100)).toEqual([1000, 2500, 4000, 2500]);
  expect(reparto(1100)).toEqual([11000, 27500, 44000, 27500]);
  expect(reparto(1_000_000)).toEqual([10_000_000, 25_000_000, 40_000_000, 25_000_000]);
  expect(reparto(0)).toEqual([0, 0, 0, 0]);
  for (const bad of [-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER])
    expect(() => reparto(bad)).toThrow();
});

test("Cada monto conserva el total y la bolsa local", () => {
  for (const s of [0, 1, 2, 3, 10, 99, 100, 101, 999, 1000, 1100, 999_999, 1_000_000]) {
    const shares = reparto(s);
    const total = totalCents(s);
    const sum = shares.reduce((a, b) => a + b, 0);
    expect(sum).toBe(total);
    expect(sum).toBe(100 * s);
    expect(shares[0] * 10).toBe(total);
    expect(shares[0] + shares[1]).toBe(35 * s);
    shares.forEach((part, i) => {
      expect(Number.isInteger(part)).toBe(true);
      expect(part * 100).toBe(SHARES[i] * total);
    });
  }
});

test("Los importes se leen y se formatean sin depender del locale", () => {
  expect(formatCents(0)).toBe("S/ 0.00");
  expect(formatCents(1)).toBe("S/ 0.01");
  expect(formatCents(10)).toBe("S/ 0.10");
  expect(formatCents(100)).toBe("S/ 1.00");
  expect(formatCents(100_000_000)).toBe("S/ 1,000,000.00");
  expect(formatSoles(1)).toBe("S/ 1");
  expect(formatSoles(100)).toBe("S/ 100");
  expect(formatSoles(1_000_000)).toBe("S/ 1,000,000");
  expect(PRESETS).toEqual([1, 100, 1_000_000]);
  expect(DEFAULT).toBe(100);
});

test("La consulta inicial es entera y los valores inválidos vuelven a 100", () => {
  for (const [raw, n] of [
    ["1", 1],
    ["01", 1],
    ["100", 100],
    ["0000100", 100],
    ["1100", 1100],
    ["1000000", 1_000_000],
  ] as const)
    expect(parseCanon(raw)).toBe(n);
  for (const raw of [undefined, null, "", "0", "0000000", "-1", "1.5", "1e3", "1000001", " 100"])
    expect(parseCanon(raw)).toBe(DEFAULT);
  expect(readAmount("100")).toBe(100);
  expect(readAmount("00100")).toBe(100);
  expect(readAmount(" 100 ")).toBe(100);
  expect(readAmount("1000000")).toBe(1_000_000);
  for (const raw of ["", "0", "1000001", "1.5", "-1", "1e3", "100 000"])
    expect(readAmount(raw)).toBeNull();
});

test("El control deslizante cubre 1 a 1,000,000 y vuelve cerca del monto", () => {
  expect(sliderToSoles(0)).toBe(1);
  expect(sliderToSoles(STEPS)).toBe(MAX);
  expect(sliderToSoles(STEPS / 2)).toBe(1000);
  expect(solesToSlider(1)).toBe(0);
  expect(solesToSlider(MAX)).toBe(STEPS);
  expect(solesToSlider(100)).toBe(3333);
  for (const s of [1, 2, 10, 100, 1000, 1100, 100_000, 1_000_000]) {
    const back = sliderToSoles(solesToSlider(s));
    expect(back).toBeGreaterThanOrEqual(1);
    expect(back).toBeLessThanOrEqual(MAX);
    expect(Math.abs(back - s) / s).toBeLessThan(0.01);
  }
});

test("El enlace conserva el monto y el ancla del simulador", () => {
  const link = canonLink("https://example.com/casos/canon?x=1#simulador", 1100);
  const url = new URL(link);
  expect(url.pathname).toBe("/casos/canon");
  expect(url.searchParams.get("x")).toBe("1");
  expect(url.searchParams.get("canon")).toBe("1100");
  expect(url.hash).toBe("#simulador");
  expect(() => canonLink("https://example.com/casos/canon", 0)).toThrow();
  expect(() => canonLink("https://example.com/casos/canon", 1_000_001)).toThrow();
});

test("Canon.lean compila sin sorry, admit, axiom ni native_decide", () => {
  expect(leanSource).toContain("def reparto (s : Nat) : Nat × Nat × Nat × Nat");
  expect(leanSource).toContain("(s * 10, s * 25, s * 40, s * 25)");
  expect(leanSource).not.toMatch(/\b(sorry|admit|axiom|native_decide|unsafe)\b/);
  for (const name of leanTheorems) expect(leanSource).toContain(`theorem ${name}`);
  if (!leanBinary) throw new Error("Lean no está disponible");
  const audit = `${leanSource}\n${leanTheorems.map((name) => `#print axioms ${name}`).join("\n")}\n`;
  const run = Bun.spawnSync([leanBinary, "--stdin"], { stdin: Buffer.from(audit) });
  const output = `${run.stdout.toString()}${run.stderr.toString()}`;
  if (run.exitCode !== 0) throw new Error(output);
  expect(output).not.toContain("sorryAx");
  for (const name of leanTheorems) {
    const line = output.split("\n").find((item) => item.startsWith(`'${name}'`));
    expect(line).toBeDefined();
    const axioms = line?.match(/\[(.+)\]/)?.[1]?.split(", ") ?? [];
    for (const axiom of axioms)
      expect(["propext", "Classical.choice", "Quot.sound"]).toContain(axiom);
  }
});
