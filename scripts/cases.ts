import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { reparto } from "../lib/canon";
import { descuentos } from "../lib/pensiones";
import { renta } from "../lib/renta";
import multas from "../public/verificacion.json";

const path = (file: string) => `public/${file}.lean`;
const receipts: Record<string, { names: string[]; sha256: string; checks: number }> = {
  Multas: { names: multas.names, sha256: multas.sha256, checks: multas.checks },
};
async function verify(
  file: string,
  inputs: number[][],
  call: string,
  answer: string,
  js: (a: number[]) => number[],
) {
  const source = await Bun.file(path(file)).text();
  assert.doesNotMatch(source, /\b(sorry|admit|axiom|native_decide|unsafe)\b/);
  const names = Array.from(source.matchAll(/^theorem (\w+)/gm), (m) => m[1]);
  assert.ok(names.length, `Sin teoremas: ${file}`);
  const audit = `\n${names.map((n) => `#print axioms ${n}`).join("\n")}\n#eval do\n  for row in (${JSON.stringify(inputs)} : List (List Nat)) do\n    let s := row[0]!\n    let ${call}\n    IO.println s!"ROW ${answer}"\n`;
  const run = Bun.spawnSync(["lean", "--stdin"], { stdin: Buffer.from(source + audit) });
  const report = run.stdout.toString();
  assert.equal(run.exitCode, 0, report + run.stderr.toString());
  assert.doesNotMatch(report, /sorryAx|warning:/);
  const lines = report.split("\n");
  for (const name of names) {
    const line = lines.find((l) => l.startsWith(`'${name}' `));
    assert.ok(line, `Axiomas ${name}`);
    for (const ax of line.match(/\[(.+)\]/)?.[1]?.split(", ") ?? [])
      assert.ok(["propext", "Classical.choice", "Quot.sound"].includes(ax), ax);
  }
  const rows = lines.filter((l) => l.startsWith("ROW "));
  assert.equal(rows.length, inputs.length);
  for (const [i, line] of rows.entries()) {
    assert.deepEqual(line.slice(4).split(",").map(Number), js(inputs[i]), `${file}: ${inputs[i]}`);
  }
  receipts[file] = {
    names,
    sha256: createHash("sha256").update(source).digest("hex"),
    checks: rows.length,
  };
  console.log(`${file}: ${names.length} teoremas, ${rows.length} escenarios de control.`);
}
const brackets = [27500, 110000, 192500, 247500];
await verify(
  "Renta",
  [0, 1, ...brackets.flatMap((n) => [n - 1, n, n + 1]), 330000].map((n) => [n]),
  "a := renta s",
  "{a}",
  ([s]) => [renta(s)],
);
await verify(
  "Pensiones",
  [1200, 3000, 10000].flatMap((s) =>
    [
      [0, 0],
      [137, 155],
      [137, 162],
      [137, 163],
      [137, 164],
      [300, 300],
    ].map((pair) => [s, ...pair]),
  ),
  "(a,b) := descuentos s row[1]! row[2]!",
  "{a},{b}",
  ([s, p, c]) => descuentos(s, p, c),
);
await verify(
  "Canon",
  [1, 2, 3, 19, 100, 113, 999999, 1000000].map((n) => [n]),
  "(a,b,c,d) := reparto s",
  "{a},{b},{c},{d}",
  ([s]) => reparto(s),
);
const models = Object.fromEntries(
  await Promise.all(
    ["model", "renta", "pensiones", "canon"].map(async (name) => [
      name,
      createHash("sha256")
        .update(await Bun.file(`lib/${name}.ts`).text())
        .digest("hex"),
    ]),
  ),
);
await Bun.write(
  "public/pruebas.json",
  `${JSON.stringify({ toolchain: multas.toolchain, files: receipts, models }, null, 2)}\n`,
);
