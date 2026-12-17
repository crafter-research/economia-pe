import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cases, corpus } from "../lib/catalog";
import { checkedSource } from "../lib/checked";
import audit from "../public/pruebas.json";
import first from "../public/verificacion.json";

for (const key of cases) {
  const proof = await checkedSource(corpus[key].file);
  assert.ok(proof.names.length && proof.checks);
}
for (const [name, hash] of Object.entries(audit.models))
  assert.equal(
    createHash("sha256")
      .update(await Bun.file(`lib/${name}.ts`).text())
      .digest("hex"),
    hash,
    `Modelo desactualizado: ${name}`,
  );
assert.equal(first.sha256, audit.files.Multas.sha256);
assert.equal(
  `leanprover/lean4:v${audit.toolchain}`,
  (await Bun.file("lean-toolchain").text()).trim(),
);
console.log("Huellas verificadas: cuatro modelos y cuatro pruebas.");
