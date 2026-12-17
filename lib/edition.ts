import { offers } from "../public/verificacion.json";
import { pathOf } from "./catalog";
import { UIT } from "./model";
import { DEFAULT, neto, renta } from "./renta";

export const oneSol = {
  base: DEFAULT,
  net: neto(DEFAULT),
  newNet: neto(DEFAULT + 1),
  taxChange: renta(DEFAULT + 1) - renta(DEFAULT),
  floor: UIT,
  before: offers[0],
  after: offers[1],
};

export function legacyCase(hash: string, en: boolean) {
  return ["#simulador", "#fuentes", "#pruebas", "#casos"].includes(hash)
    ? pathOf("multas", en)
    : null;
}

export function isAdded(search: string) {
  const values = new URLSearchParams(search).getAll("sol");
  return values.length === 1 && values[0] === "1";
}
