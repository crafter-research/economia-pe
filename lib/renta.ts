export const UIT = 5500;
export const MAX = 330000;
export const DEFAULT = 27500;

export type Tramo = { desde: number; hasta: number; tasa: number; etiqueta: string };

export const tramos: readonly Tramo[] = [
  { desde: 0, hasta: 27500, tasa: 8, etiqueta: "Hasta 5 UIT" },
  { desde: 27500, hasta: 110000, tasa: 14, etiqueta: "5 a 20 UIT" },
  { desde: 110000, hasta: 192500, tasa: 17, etiqueta: "20 a 35 UIT" },
  { desde: 192500, hasta: 247500, tasa: 20, etiqueta: "35 a 45 UIT" },
  { desde: 247500, hasta: MAX, tasa: 30, etiqueta: "45 UIT a más" },
];

export function renta(s: number): number {
  if (!Number.isSafeInteger(s) || s < 0 || s > MAX) throw new RangeError("Base imponible inválida");
  let total = 0;
  let piso = 0;
  for (const tramo of tramos) {
    const techo = Math.min(s, tramo.hasta);
    if (techo > piso) total += (techo - piso) * tramo.tasa;
    if (s <= tramo.hasta) break;
    piso = tramo.hasta;
  }
  return total;
}

export function marginal(s: number): number {
  if (!Number.isSafeInteger(s) || s < 0 || s > MAX) throw new RangeError("Base imponible inválida");
  return tramos.find((tramo) => s < tramo.hasta)?.tasa ?? 30;
}

export const neto = (s: number) => 100 * s - renta(s);
export const efectiva = (s: number) => (s === 0 ? 0 : renta(s) / s);
export const retenido = (s: number) => 100 - marginal(s);

export const money = (soles: number) => `S/ ${soles.toLocaleString("en-US")}`;
export const cents = (centimos: number) =>
  `S/ ${(centimos / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const soles = (centimos: number) => cents(centimos);

export function parseBase(raw: string | undefined): number {
  if (!raw || !/^\d{1,6}$/.test(raw)) return DEFAULT;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n >= 0 && n <= MAX ? n : DEFAULT;
}

export const permalink = (base: number) => `?base=${base}#simulador`;
