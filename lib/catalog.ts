export const site = "https://economia-pe.crafter.ing";
export const repo = "https://github.com/crafter-research/economia-pe";
export const ruling = "09595-2026-TCP-S5";
export const folio = (page: number) =>
  `https://cdn.www.gob.pe/uploads/document/file/10918682/8796581-resolucion-n-9595-2026-tcp-s5.pdf#page=${page}`;
export const evidence = [
  {
    page: 1,
    name: "La oferta adjudicada",
    en: "Winning bid",
    detail: "S/ 60,000 por el servicio contratado",
  },
  {
    page: 21,
    name: "El 8 % y la UIT",
    en: "8% ceiling and tax unit",
    detail: "Art. 89 de la Ley 32069 y nota 9",
  },
  {
    page: 22,
    name: "La tabla del reglamento",
    en: "Regulatory table",
    detail: "Art. 364.6 y acreditación como MYPE",
  },
  {
    page: 23,
    name: "El criterio de la Sala",
    en: "Tribunal’s reasoning and contract",
    detail: "Fundamentos 34 a 36 y monto del contrato",
  },
  {
    page: 26,
    name: "La multa impuesta",
    en: "Fine imposed",
    detail: "Decisión y condiciones de pronto pago",
  },
] as const;
export const corpus = {
  multas: {
    name: "Multas MYPE",
    file: "Multas",
    title: "¿Por qué la multa fue de S/ 5,500 si el 8 % daba S/ 4,800?",
    description:
      "El Tribunal aplicó el mínimo de una UIT. Revisa la multa de S/ 5,500, el 8 % de la oferta de S/ 60,000 y de dónde sale la diferencia de S/ 700.",
    summary:
      "La Sala impuso una multa de S/ 5,500. El 8 % de la oferta adjudicada de S/ 60,000 equivale a S/ 4,800. La diferencia de S/ 700 es un cálculo propio. No consta cuánto se pagó.",
    en: "Why was the fine S/ 5,500 when 8% came to S/ 4,800?",
    enDesc:
      "Peru’s tribunal imposed a minimum fine of one tax unit. Check the ruling, the S/ 60,000 bid and the S/ 700 difference against the official record.",
    answer:
      "The tribunal imposed a S/ 5,500 fine. Eight percent of the winning S/ 60,000 bid is S/ 4,800. The S/ 700 difference is our calculation, not proof of payment.",
    method:
      "The 8% ceiling refers to the bid. The tribunal used 1% to 4% of the contract for this specific infringement. Both amounts were S/ 60,000. Keeping them equal, divide the minimum fine by 0.08 and 0.04 to find the thresholds: S/ 68,750 and S/ 137,500.",
    limit:
      "The tribunal prioritized the minimum fine of one tax unit. The ruling allows a conditional prompt payment discount. Our calculation does not establish the amount paid, the legality of the decision or how another case would be decided.",
    sources: evidence.map(
      ({ page, name }) => [`${name} · Res. ${ruling}, p. ${page}`, folio(page)] as const,
    ),
  },
  renta: {
    name: "Renta · SUNAT",
    file: "Renta",
    title: "Impuesto a la renta 2026: ¿ganar más deja menos?",
    description:
      "Simula los cinco tramos del impuesto a la renta en Perú en 2026. Comprueba cuánto cambia el impuesto por cada sol adicional de base imponible.",
    summary:
      "En la escala progresiva, cada sol adicional de base deja entre S/ 0.70 y S/ 0.92 después de este impuesto. El cambio de tasa no afecta los soles anteriores.",
    en: "Does moving up a tax bracket reduce net income in Peru?",
    enDesc:
      "Explore how Peru’s five cumulative tax brackets work in 2026 and why the next sol of taxable income increases the amount left after this tax.",
    answer:
      "No. For every extra whole sol of annual taxable income, between 70 and 92 céntimos remain after this tax. A new rate applies only to the part that enters the new bracket.",
    method:
      "We model Article 53 using a 2026 tax unit (UIT) of S/ 5,500. Rates are 8%, 14%, 17%, 20% and 30%, with cutoffs at 5, 20, 35 and 45 UIT. Raising the base from S/ 27,500 to S/ 27,501 adds S/ 0.14 in tax, not 14% on the entire base.",
    limit:
      "Start with the annual taxable base after deductions, not gross salary. This model excludes payroll withholding, credits, benefit thresholds and other income regimes.",
    sources: [
      [
        "SUNAT · Ley del Impuesto a la Renta, art. 53",
        "https://www.sunat.gob.pe/legislacion/renta/ley/capvii.pdf#page=1",
      ],
      ["SUNAT · UIT 2026, D. S. 301-2025-EF", "https://www.sunat.gob.pe/indicestasas/uit.html"],
    ],
  },
  pensiones: {
    name: "AFP y ONP",
    file: "Pensiones",
    title: "AFP y ONP: ¿cuándo se igualan los descuentos?",
    description:
      "Compara el descuento mensual de AFP con comisión por flujo y ONP en Perú. Ajusta la prima y la comisión para encontrar el punto de igualdad.",
    summary:
      "Los descuentos se igualan si la prima y la comisión por flujo suman 3 % de una misma base. El modelo compara lo que se descuenta, no la pensión futura.",
    en: "When do AFP and ONP payroll deductions match in Peru?",
    enDesc:
      "Compare payroll deductions under a Peruvian AFP wage-based fee and ONP. See how the insurance premium and fee affect the monthly difference.",
    answer:
      "Under a common salary base, the deductions match when the insurance premium and wage-based fee add up to 3%. This is a comparison of deductions, not a pension forecast.",
    method:
      "The model compares 13% for ONP with a 10% individual account contribution plus insurance and a fee on salary. On S/ 3,000 with hypothetical rates of 1.37% and 1.55%, deductions are S/ 390 and S/ 387.60, respectively.",
    limit:
      "We assume the full wage is insurable. We do not model balance-based fees, insurance caps, investment returns, contribution history, benefits or personal eligibility. The example rates are not a live quote.",
    sources: [
      [
        "SUNAT · ONP, tasa del SNP",
        "https://orientacion.sunat.gob.pe/08-tasa-y-calculo-del-aporte-al-snp-onp",
      ],
      [
        "SUNAT · SPP, concepto 0608, p. 28",
        "https://orientacion.sunat.gob.pe/sites/default/files/inline-files/Tabla%20N22%20Definici%C3%B3n%20Conceptos%20Plame_181124.pdf#page=28",
      ],
      [
        "SBS · Comisión por flujo y sobre saldo",
        "https://www.sbs.gob.pe/usuarios/migracion-hacia-la-comision-sobre-el-saldo/compara-tus-opciones",
      ],
    ],
  },
  canon: {
    name: "Canon minero",
    file: "Canon",
    title: "¿Cómo se distribuye el canon minero en Perú?",
    description:
      "Sigue cada sol del canon minero en Perú. Explora los cuatro porcentajes del reparto inicial y comprueba en Lean que conservan el monto total.",
    summary:
      "De cada sol de canon, 10, 25 y 40 céntimos van a tres grupos de gobiernos locales y 25 al gobierno regional. No se vuelve a descontar el 50 %.",
    en: "How is mining revenue shared through Peru’s canon minero?",
    enDesc:
      "Trace one sol through Peru’s mining canon allocation. The four initial shares conserve the total before transfers and local distribution weights.",
    answer:
      "Of each sol already in the mining canon pool, 10, 25 and 40 céntimos go to three local government pools and 25 to regional governments. The initial shares add to one sol.",
    method:
      "The 10% share concerns extraction districts, 25% the municipalities in producing provinces and 40% the municipalities of producing departments. The remaining 25% goes to regional governments. A S/ 100 pool thus yields S/ 10, S/ 25, S/ 40 and S/ 25.",
    limit:
      "The input is the canon pool, not mining revenue or the full income tax paid. The groups may overlap. We do not model individual municipal weights or subsequent transfers to institutions.",
    sources: [
      [
        "MINEM · Canon minero y criterios de distribución",
        "https://mapainversiones.minem.gob.pe/ComoFunciona/FAQ",
      ],
      [
        "MEF · Distribución del canon y regalía minera",
        "https://www.mef.gob.pe/contenidos/presu_publ/capacita/2022/20092022_ALCANCE_DISTRIBUCION_USO_CANON_REGALIA_MINERA.pdf",
      ],
    ],
  },
} as const;
export type Case = keyof typeof corpus;
export const cases = Object.keys(corpus) as Case[];
export const homePath = (en = false) => (en ? "/en" : "/");
export const findingPath = "/hallazgos/multas-mype";
export const pathOf = (key: Case, en = false) => `${en ? "/en" : ""}/${key}`;
export const urlOf = (key: Case, en = false) => site + pathOf(key, en);
