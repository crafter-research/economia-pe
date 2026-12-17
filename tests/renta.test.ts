import { describe, expect, test } from "bun:test";
import { DEFAULT, efectiva, MAX, marginal, neto, parseBase, renta, UIT } from "../lib/renta";

const source = await Bun.file(new URL("../public/Renta.lean", import.meta.url)).text();
const cortes = [0, 27500, 110000, 192500, 247500, MAX];
const puntos = Array.from(
  new Set([
    ...cortes.flatMap((c) => [c - 1, c, c + 1]),
    1,
    DEFAULT,
    DEFAULT + 1,
    ...Array.from({ length: 91 }, (_, i) => Math.round((MAX * i) / 90)),
  ]),
).filter((n) => n >= 0 && n <= MAX);

describe("Escala del artículo 53", () => {
  test("Montos exactos en cada límite de UIT", () => {
    expect([UIT, MAX, DEFAULT]).toEqual([5500, 330000, 27500]);
    expect([renta(0), renta(27500), renta(110000)]).toEqual([0, 220000, 1375000]);
    expect([renta(192500), renta(247500), renta(330000)]).toEqual([2777500, 3877500, 6352500]);
    expect(renta(330000) / 100).toBe(63525);
    expect(() => renta(MAX + 1)).toThrow(RangeError);
  });

  test("Cada sol adicional paga la tasa marginal y conserva al menos 70 céntimos", () => {
    for (let s = 0; s < MAX; s++) {
      const tasa = marginal(s);
      expect(renta(s + 1) - renta(s)).toBe(tasa);
      expect(neto(s + 1) - neto(s)).toBe(100 - tasa);
      expect(100 - tasa).toBeGreaterThanOrEqual(70);
    }
  });

  test("El neto crece en todo el rango y el caso por defecto muestra el cruce", () => {
    expect(neto(DEFAULT)).toBe(2530000);
    expect(efectiva(DEFAULT)).toBe(8);
    expect([27499, 27500, 27501].map((s) => 100 - marginal(s))).toEqual([92, 86, 86]);
    expect([27499, 27500, 27501].map((s) => renta(s))).toEqual([219992, 220000, 220014]);
    for (let s = 0; s < MAX; s++) expect(neto(s + 1)).toBeGreaterThan(neto(s));
    expect(neto(MAX) / 100).toBe(266475);
  });

  test("La base del enlace se valida sin redondear", () => {
    expect(parseBase("27500")).toBe(27500);
    expect(parseBase("0")).toBe(0);
    expect(parseBase("330000")).toBe(MAX);
    for (const raw of [undefined, "", "27501.5", "330001", "-1", "1e5", " 27500"])
      expect(parseBase(raw)).toBe(DEFAULT);
  });
});

describe("Prueba en Lean", () => {
  test("Compila, no usa atajos y todas las muestras coinciden", () => {
    expect(source).not.toMatch(/\b(sorry|admit|axiom|native_decide|unsafe)\b/);
    const names = [...source.matchAll(/^theorem (\w+)/gm)].map((m) => m[1]);
    expect(names).toContain("neto_siguiente");
    const audit = `${names.map((n) => `#print axioms ${n}`).join("\n")}
#eval do
${puntos.map((p) => `  IO.println s!"${p},{renta ${p}}"`).join("\n")}`;
    const run = Bun.spawnSync(["lean", "--stdin"], {
      stdin: Buffer.from(`${source}\n${audit}`),
      cwd: new URL("..", import.meta.url).pathname,
    });
    const out = run.stdout.toString();
    expect(run.exitCode, out + run.stderr.toString()).toBe(0);
    expect(out).not.toMatch(/sorryAx|error:|warning:/);
    for (const name of names) {
      const line = out.split("\n").find((l) => l.startsWith(`'${name}' `));
      expect(line, `Falta ${name}`).toBeDefined();
      const axioms = line?.match(/\[(.+)\]/)?.[1]?.split(", ") ?? [];
      for (const axiom of axioms)
        expect(["propext", "Classical.choice", "Quot.sound"]).toContain(axiom);
    }
    const rows = out
      .split("\n")
      .filter((l) => /^\d+,/.test(l))
      .map((l) => l.split(",").map(Number));
    expect(rows.map(([s]) => s)).toEqual(puntos);
    for (const [s, tax] of rows) expect(tax).toBe(renta(s));
  });
});
