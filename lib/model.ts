export const UIT = 550000;
export const MIN = 45000;
export const MAX = 175000;
export const STEP = 250;
export const RECORD = 60000;
export const CONTRAST = 100000;
export const bands = [8, 4] as const;
export type Rate = (typeof bands)[number];
export type View = "8" | "4";
export type Scenario = { contract: number; view: View };
export const original: Scenario = { contract: RECORD, view: "8" };
const solesInCents = (soles: number) => soles * 100;
export const ratio = (contractSoles: number) => (100 * UIT) / solesInCents(contractSoles);
export const cross = (rate: Rate) => (100 * UIT) / rate / 100;
export const validAmount = (n: number) =>
  Number.isSafeInteger(n) && n >= MIN && n <= MAX && (n - MIN) % STEP === 0;
export const money = (soles: number) => `S/ ${soles.toLocaleString("en-US")}`;
export const cents = (amount: number) => money(amount / 100);
export const percentage = (contract: number) => `${ratio(contract).toFixed(2)} %`;

export function evaluate(contract: number, rate: Rate) {
  if (!validAmount(contract)) throw new RangeError("Monto fuera del simulador");
  const capCents = (solesInCents(contract) * rate) / 100;
  const gap = UIT - capCents;
  const status = gap > 0 ? "empty" : gap === 0 ? "point" : "range";
  return {
    contract,
    rate,
    cap: capCents,
    gap,
    status,
    compatible: gap <= 0,
    crossing: cross(rate),
  } as const;
}
export type Result = ReturnType<typeof evaluate>;

export function compare(contract: number) {
  const law = evaluate(contract, 8),
    table = evaluate(contract, 4);
  return { law, table, differs: law.compatible !== table.compatible };
}

export function parseScenario(params: URLSearchParams): Scenario {
  const c = params.get("c"),
    v = params.get("r") ?? "8";
  if (
    !c ||
    !/^[1-9]\d{4,5}$/.test(c) ||
    !validAmount(Number(c)) ||
    params.getAll("c").length !== 1 ||
    params.getAll("r").length > 1 ||
    !(v === "8" || v === "4")
  )
    return original;
  return { contract: Number(c), view: v };
}
export const permalink = ({ contract, view }: Scenario) =>
  `/multas?c=${contract}&r=${view}#simulador`;

export function description(s: Scenario) {
  const { law, table } = compare(s.contract);
  const r = s.view === "8" ? law : table;
  if (r.status === "empty") return ["El mínimo supera el tope en ", `${cents(r.gap)}.`];
  if (r.status === "point") return ["El mínimo y el tope coinciden en ", `${cents(UIT)}.`];
  return ["Hay multas compatibles entre ", `${cents(UIT)} y ${cents(r.cap)}.`];
}
