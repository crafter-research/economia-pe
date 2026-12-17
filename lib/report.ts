import { type Case, corpus, evidence, folio, ruling, site, urlOf } from "./catalog";
import { cents, compare, money, permalink, RECORD, type Scenario, UIT } from "./model";

export const keepFigures = (text: string) =>
  text.replaceAll("S/ ", "S/\u00a0").replaceAll(" %", "\u00a0%");

export const record = compare(RECORD).law;

export const reports = {
  multas: {
    section: "Contratación pública",
    sectionEn: "Public procurement",
    title: corpus.multas.title,
    titleEn: corpus.multas.en,
    lead: "El Tribunal de Contrataciones Públicas aplicó el mínimo de una unidad impositiva tributaria (UIT). Son S/ 700 más que el 8 % de la oferta de S/ 60,000.",
    leadEn:
      "Peru’s Public Procurement Tribunal applied the minimum of one tax unit (UIT). That’s S/ 700 more than 8% of the winning S/ 60,000 bid.",
    cite: `El 4 de noviembre de 2026, la Quinta Sala del Tribunal de Contrataciones Públicas impuso a una MYPE una multa de S/ 5,500, el mínimo de una UIT. El 8 % de la oferta adjudicada de S/ 60,000 equivale a S/ 4,800. La diferencia de S/ 700 es un cálculo de economia-pe. La resolución ${ruling} prevé un descuento por pronto pago y no indica cuánto se pagó.`,
    citeEn: `On November 4, 2026, Peru’s Public Procurement Tribunal imposed a fine of S/ 5,500, the minimum of one tax unit. Eight percent of the S/ 60,000 winning bid is S/ 4,800. The S/ 700 difference is a calculation by economia-pe. Ruling ${ruling} allows for a prompt payment discount and does not establish how much was paid.`,
  },
  renta: {
    section: "Impuesto a la renta",
    sectionEn: "Income tax",
    title: "¿Ganar un sol más puede dejarte con menos?",
    titleEn: "Can one more sol leave you with less after tax?",
    lead: "No por este impuesto. Al pasar de S/ 27,500 a S/ 27,501 de base imponible anual, solo el último sol tributa al 14 %. Quedan 86 céntimos más.",
    leadEn:
      "Not because of this tax. At S/ 27,501 of annual taxable income, only the last sol is taxed at 14%. It adds 86 céntimos to net income.",
    cite: "En la escala peruana de renta del trabajo de 2026, al subir la base imponible anual de S/ 27,500 a S/ 27,501, el impuesto aumenta S/ 0.14 y el neto S/ 0.86. Solo el excedente entra al nuevo tramo. Es un ejemplo después de deducciones, no una estimación de sueldo líquido.",
    citeEn:
      "Under Peru’s 2026 tax schedule, increasing annual taxable income from S/ 27,500 to S/ 27,501 adds S/ 0.14 in tax and S/ 0.86 in net income. Only the excess enters the new bracket. This example is after deductions, not a payroll estimate.",
  },
  pensiones: {
    section: "Pensiones",
    sectionEn: "Pensions",
    title: "AFP y ONP: ¿cuándo descuentan lo mismo?",
    titleEn: "When do AFP and ONP deduct the same amount?",
    lead: "Con la misma base salarial, el descuento de la AFP iguala al 13 % de la ONP cuando la prima y la comisión por flujo suman 3 %. La pensión futura es otra pregunta.",
    leadEn:
      "On the same salary base, AFP deductions match the ONP’s 13% when the insurance premium and wage-based fee add up to 3%. This does not compare future benefits.",
    cite: "Sobre una misma base salarial íntegramente asegurable, el descuento de una AFP con comisión por flujo iguala al de la ONP (13 %) cuando al aporte de 10 % se suma un 3 % entre prima y comisión. El cálculo compara descuentos, no pensiones futuras ni tarifas vigentes de una AFP.",
    citeEn:
      "For the same fully insurable salary base, an AFP deduction matches the ONP’s 13% if the insurance premium and wage-based fee add 3% to a 10% contribution. The calculation compares payroll deductions, not future benefits or current fees at a particular AFP.",
  },
  canon: {
    section: "Canon minero",
    sectionEn: "Mining canon",
    title: "¿Adónde va cada sol del canon minero?",
    titleEn: "Where does each sol of Peru’s mining canon go?",
    lead: "De cada sol, 75 céntimos se reparten entre tres grupos de gobiernos locales y 25 van al gobierno regional. Este es el reparto inicial, antes de las transferencias posteriores.",
    leadEn:
      "For each sol of mining canon, 75 céntimos go to three groups of local governments and 25 to the regional government. This is the initial split, before subsequent transfers.",
    cite: "En el reparto inicial del canon minero peruano, de cada sol ya destinado al canon se asignan 10, 25 y 40 céntimos a tres grupos de gobiernos locales y 25 al gobierno regional. Los grupos pueden superponerse. Son proporciones, no pagos efectivos a un municipio.",
    citeEn:
      "For each sol already in Peru’s mining canon pool, 10, 25 and 40 céntimos are allocated to three local government pools and 25 to the regional government. The groups can overlap. These are initial shares, not actual payments to a municipality.",
  },
} as const;

export const isRecord = ({ contract, view }: Scenario) => contract === RECORD && view === "8";

export function references(id: Case, en = false) {
  const sources =
    id === "multas"
      ? evidence
          .filter(({ page }) => page !== 22)
          .map(
            ({ page, name, en: label }) =>
              [`${en ? label : name} · p. ${page}`, folio(page)] as const,
          )
      : corpus[id].sources;
  return [...sources, ["economia-pe · Crafter Research", urlOf(id, en)] as const];
}

function withSources(text: string, sources: readonly (readonly [label: string, link: string])[]) {
  return [text, "", ...sources.map(([label, link]) => `${label}: ${link}`)].join("\n");
}

export function citation(id: Case, en = false) {
  const entry = reports[id];
  return withSources(en ? entry.citeEn : entry.cite, references(id, en));
}

export function shareCitation(scenario: Scenario) {
  if (isRecord(scenario)) return citation("multas");
  const { contract, view } = scenario;
  const { law, table } = compare(contract);
  const active = view === "8" ? law : table;
  const basis = view === "8" ? "de la oferta" : "del contrato";
  return withSources(
    `Simulación de economia-pe: si oferta y contrato fueran de ${money(contract)}, el ${view} % ${basis} equivaldría a ${cents(active.cap)}. El mínimo de una UIT es ${cents(UIT)}. No es una predicción de sanción.\n\nExpediente real: la Sala impuso una multa de ${cents(UIT)} en un contrato de ${money(RECORD)}. Res. ${ruling}.`,
    [...references("multas").slice(0, -1), ["Simulación", site + permalink(scenario)]],
  );
}
