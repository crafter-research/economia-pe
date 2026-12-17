import { expect, test } from "bun:test";
import { cases, corpus, folio, ruling, site, urlOf } from "../lib/catalog";
import {
  cents,
  compare,
  money,
  original,
  parseScenario,
  permalink,
  RECORD,
  UIT,
} from "../lib/model";
import { citation, reports, shareCitation } from "../lib/report";

test("La nota del expediente distingue la multa, la comparación propia y el pago desconocido", () => {
  const { law } = compare(RECORD);
  const text = citation("multas");
  for (const value of [
    money(RECORD),
    cents(UIT),
    cents(law.cap),
    cents(law.gap),
    ruling,
    "4 de noviembre de 2026",
    "oferta adjudicada",
    "cálculo de economia-pe",
    "no indica cuánto se pagó",
  ])
    expect(text).toContain(value);
  expect(reports.multas.lead).toContain(cents(law.gap));
  for (const query of ["", "c=60000&r=8", "c=60000", "c=60001"]) {
    expect(shareCitation(parseScenario(new URLSearchParams(query)))).toBe(text);
  }
});

test("Cambiar el monto o la referencia solo altera el texto de la simulación", () => {
  const initial = citation("multas");
  for (const scenario of [
    { ...original, contract: 68750 },
    { ...original, view: "4" },
    { contract: 100000, view: "8" },
  ] as const) {
    const text = shareCitation(scenario);
    const { law, table } = compare(scenario.contract);
    expect(text.startsWith("Simulación")).toBe(true);
    expect(text).toContain(scenario.view === "4" ? "4 % del contrato" : "8 % de la oferta");
    expect(text).toContain(cents(scenario.view === "4" ? table.cap : law.cap));
    expect(text).toContain("Expediente real");
    expect(text).toContain(site + permalink(scenario));
    for (const page of [1, 21, 23, 26]) expect(text).toContain(`${folio(page)}\n`);
    expect(citation("multas")).toBe(initial);
  }
});

test("Cada cita incluye sus fuentes y la URL de la nota en el idioma elegido", () => {
  for (const id of cases) {
    for (const en of [false, true]) {
      const text = citation(id, en);
      expect(text.startsWith(en ? reports[id].citeEn : reports[id].cite)).toBe(true);
      expect(text.endsWith(urlOf(id, en))).toBe(true);
      const links =
        id === "multas" ? [1, 21, 23, 26].map(folio) : corpus[id].sources.map(([, link]) => link);
      for (const link of links) expect(text).toContain(`${link}\n`);
    }
  }
});
