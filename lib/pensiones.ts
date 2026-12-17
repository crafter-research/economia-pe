export const MIN = 1200;
export const MAX = 10000;
export const STEP = 100;
export const DEFAULT = 3000;
export const ONP_BP = 1300;
export const FUND_BP = 1000;
export const INSURANCE_BP = 137;
export const COMMISSION_BP = 155;
export const LIMIT_BP = 300;
export const BREAKEVEN_BP = 300;

export type Scenario = { sueldo: number; prima: number; comision: number };
export const original: Scenario = {
  sueldo: DEFAULT,
  prima: INSURANCE_BP,
  comision: COMMISSION_BP,
};

export function descuentos(s: number, prima: number, comision: number): [number, number] {
  return [13 * s, 10 * s + Math.floor((s * (prima + comision)) / 100)];
}

export const validSalary = (n: number) =>
  Number.isSafeInteger(n) && n >= MIN && n <= MAX && (n - MIN) % STEP === 0;
export const validBp = (n: number) => Number.isSafeInteger(n) && n >= 0 && n <= LIMIT_BP;

export const soles = (amount: number) => `S/ ${amount.toLocaleString("en-US")}`;
export const money = (amount: number) =>
  `S/ ${(amount / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const signed = (amount: number) =>
  `${amount < 0 ? "−" : amount > 0 ? "+" : ""}${money(Math.abs(amount))}`;
export const rate = (bp: number) => `${(bp / 100).toFixed(2)} %`;

export function evaluate(sueldo: number, prima: number, comision: number) {
  if (!validSalary(sueldo) || !validBp(prima) || !validBp(comision))
    throw new RangeError("Fuera del simulador");
  const [onp, afp] = descuentos(sueldo, prima, comision);
  const total = prima + comision;
  const gap = afp - onp;
  return {
    sueldo,
    prima,
    comision,
    onp,
    afp,
    total,
    gap,
    annual: gap * 12,
    cheaper: gap < 0 ? "afp" : gap > 0 ? "onp" : "empate",
    breakeven: total === BREAKEVEN_BP,
    distance: BREAKEVEN_BP - total,
  } as const;
}
export type Result = ReturnType<typeof evaluate>;

const read = (params: URLSearchParams, key: string) => {
  const values = params.getAll(key);
  return values.length === 1 && /^\d+$/.test(values[0]) ? Number(values[0]) : null;
};

export function parseScenario(params: URLSearchParams): Scenario {
  const sueldo = read(params, "sueldo");
  const prima = read(params, "prima");
  const comision = read(params, "comision");
  return {
    sueldo: sueldo !== null && validSalary(sueldo) ? sueldo : DEFAULT,
    prima: prima !== null && validBp(prima) ? prima : INSURANCE_BP,
    comision: comision !== null && validBp(comision) ? comision : COMMISSION_BP,
  };
}

export const permalink = ({ sueldo, prima, comision }: Scenario) =>
  `?sueldo=${sueldo}&prima=${prima}&comision=${comision}#simulador`;
