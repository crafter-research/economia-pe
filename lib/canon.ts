export const MIN = 1;
export const MAX = 1_000_000;
export const DEFAULT = 100;
export const PRESETS = [1, 100, 1_000_000] as const;
export const STEPS = 10_000;
export const SHARES = [10, 25, 40, 25] as const;

const MAX_SAFE_SOLES = Math.floor(Number.MAX_SAFE_INTEGER / 100);
const CANON_TEXT = /^\d{1,7}$/;
const AMOUNT_TEXT = /^\d{1,7}$/;

function check(s: number) {
  if (!Number.isSafeInteger(s) || s < 0 || s > MAX_SAFE_SOLES)
    throw new RangeError("Monto de canon inválido");
}

export function totalCents(s: number): number {
  check(s);
  return s * 100;
}

export function reparto(s: number): [number, number, number, number] {
  check(s);
  return [s * 10, s * 25, s * 40, s * 25];
}

export function validCanon(n: number): boolean {
  return Number.isSafeInteger(n) && n >= MIN && n <= MAX;
}

export function parseCanon(value: string | null | undefined): number {
  if (typeof value !== "string" || !CANON_TEXT.test(value)) return DEFAULT;
  const n = Number(value);
  return validCanon(n) ? n : DEFAULT;
}

export function readAmount(value: string): number | null {
  const text = value.trim();
  if (!AMOUNT_TEXT.test(text)) return null;
  const n = Number(text);
  return validCanon(n) ? n : null;
}

function group(n: number): string {
  const digits = String(n);
  let out = "";
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 === 0) out += ",";
    out += digits[i];
  }
  return out;
}

export function formatCents(cents: number): string {
  const rounded = Math.round(cents);
  const abs = Math.abs(rounded);
  const whole = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, "0");
  return `${rounded < 0 ? "-" : ""}S/ ${group(whole)}.${rest}`;
}

export function formatSoles(soles: number): string {
  return `S/ ${group(Math.round(soles))}`;
}

export function sliderToSoles(position: number): number {
  const p = Math.max(0, Math.min(STEPS, Math.round(position)));
  return Math.max(MIN, Math.min(MAX, Math.round(10 ** ((6 * p) / STEPS))));
}

export function solesToSlider(s: number): number {
  const clamped = Math.max(MIN, Math.min(MAX, Math.round(s)));
  return Math.round((STEPS * Math.log10(clamped)) / 6);
}

export function canonLink(href: string, s: number): string {
  if (!validCanon(s)) throw new RangeError("Canon fuera de rango");
  const url = new URL(href);
  url.searchParams.set("canon", String(s));
  url.hash = "simulador";
  return url.toString();
}
