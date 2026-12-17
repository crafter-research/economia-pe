import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { compare, MAX, MIN, STEP, UIT } from "../lib/model";

const source = await Bun.file("public/Multas.lean").text();
const toolchain = (await Bun.file("lean-toolchain").text()).trim().split(":v")[1];
const version = Bun.spawnSync(["lean", "--version"]).stdout.toString();
assert.ok(version.includes(`version ${toolchain},`), "Versión de Lean inesperada");
assert.doesNotMatch(source, /\b(sorry|admit|axiom|native_decide|unsafe)\b/);
const names = Array.from(source.matchAll(/^theorem (\w+)/gm), (m) => m[1]);
const count = (MAX - MIN) / STEP + 1;
const audit = `
${names.map((t) => `#print axioms ${t}`).join("\n")}
#eval do
  for i in List.range ${count} do
    let s := ${MIN} + i * ${STEP}
    let (a,b) := topes s
    IO.println s!"{s},{a},{b}"
  for s in [68749, 68750, 68751] do
    IO.println s!"OFFER [{s},{(topes s).1},{montosLey s}]"
`;
const run = Bun.spawnSync(["lean", "--stdin"], { stdin: Buffer.from(source + audit) });
const report = run.stdout.toString();
assert.equal(run.exitCode, 0, report + run.stderr.toString());
assert.doesNotMatch(report, /sorryAx|warning:/);
for (const name of names) {
  const line = report.split("\n").find((s) => s.startsWith(`'${name}' `));
  assert.ok(line, `Falta el resultado de ${name}`);
  const axioms = line.match(/\[(.+)\]/)?.[1]?.split(", ") ?? [];
  for (const ax of axioms)
    assert.ok(["propext", "Classical.choice", "Quot.sound"].includes(ax), ax);
}
const rows = report.split("\n").filter((s) => /^\d+,/.test(s));
assert.equal(rows.length, count);
assert.equal(UIT, 550000);
for (const [i, line] of rows.entries()) {
  const [s, cap8, cap4] = line.split(",").map(Number);
  assert.equal(s, MIN + i * STEP);
  const { law, table, differs } = compare(s);
  for (const [result, cap] of [
    [law, cap8],
    [table, cap4],
  ] as const) {
    assert.equal(result.cap, cap);
    assert.equal(result.status, cap < 550000 ? "empty" : cap === 550000 ? "point" : "range");
    assert.equal(result.compatible, cap >= 550000);
  }
  assert.equal(differs, s >= 68750 && s < 137500);
}
const sha256 = createHash("sha256").update(source).digest("hex");
const offers = report
  .split("\n")
  .filter((line) => line.startsWith("OFFER "))
  .map((line) => {
    const [soles, cap, amounts]: [number, number, number[]] = JSON.parse(line.slice(6));
    assert.equal(cap, 8 * soles);
    assert.deepEqual(
      amounts,
      Array.from({ length: Math.max(0, cap - UIT + 1) }, (_, i) => UIT + i),
    );
    return { soles, cap, amounts };
  });
assert.deepEqual(
  offers.map(({ soles }) => soles),
  [68749, 68750, 68751],
);
const certificate = { toolchain, sha256, names, amounts: count, checks: count * 2, offers };
await Bun.write("public/verificacion.json", `${JSON.stringify(certificate, null, 2)}\n`);
console.log(
  `Lean ${toolchain}: ${names.length} teoremas, ${count * 2} topes cotejados. SHA-256 ${sha256}`,
);
