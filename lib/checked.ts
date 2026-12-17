import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import receipt from "../public/pruebas.json";

export async function checkedSource(file: keyof typeof receipt.files) {
  const source = await readFile(`${process.cwd()}/public/${file}.lean`, "utf8");
  const entry = receipt.files[file];
  if (createHash("sha256").update(source).digest("hex") !== entry.sha256)
    throw new Error(`Prueba desactualizada: ${file}`);
  return { source, ...entry };
}
