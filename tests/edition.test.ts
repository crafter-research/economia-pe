import { expect, test } from "bun:test";
import sitemap from "../app/sitemap";
import { findingPath, site } from "../lib/catalog";
import { isAdded, legacyCase, oneSol } from "../lib/edition";
import { original, permalink } from "../lib/model";

test("La edición mueve exactamente un sol en cada modelo y mantiene la UIT fija", () => {
  const { base, net, newNet, taxChange, before, after, floor } = oneSol;
  expect([base, net, newNet, taxChange]).toEqual([27500, 2530000, 2530086, 14]);
  expect(newNet - net + taxChange).toBe(100);
  expect(after.soles - before.soles).toBe(1);
  expect(before.cap).toBe(floor - 8);
  expect(before.amounts).toEqual([]);
  expect(after.cap).toBe(floor);
  expect(after.amounts).toEqual([550000]);
});

test("Las anclas heredadas siguen llevando al caso en su idioma, no al laboratorio", () => {
  for (const hash of ["#simulador", "#fuentes", "#pruebas", "#casos"]) {
    expect(legacyCase(hash, false)).toBe("/multas");
    expect(legacyCase(hash, true)).toBe("/en/multas");
  }
  for (const hash of ["", "#experimento", "#estudios", "#metodo", "#inicio"])
    expect(legacyCase(hash, false)).toBeNull();
  expect(permalink(original)).toBe("/multas?c=60000&r=8#simulador");
});

test("El mapa incluye el laboratorio, los ocho casos y el hallazgo sin duplicados", () => {
  const urls = sitemap().map((item) => item.url);
  expect(urls).toHaveLength(11);
  expect(new Set(urls).size).toBe(11);
  for (const path of ["/", "/en", "/multas", "/en/multas", findingPath])
    expect(urls).toContain(site + path);
});

test("La comparación se puede abrir o recuperar sin confundirla con un escenario de multas", () => {
  expect(isAdded("?sol=1")).toBe(true);
  expect(isAdded("?utm_source=web&sol=1")).toBe(true);
  for (const query of ["", "?sol=0", "?c=68750&r=8", "?sol=1&sol=1", "?sol=2"])
    expect(isAdded(query)).toBe(false);
});
