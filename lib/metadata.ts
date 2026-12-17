import type { Metadata } from "next";
import { type Case, corpus, findingPath, homePath, pathOf, repo, site, urlOf } from "./catalog";
import { cents, compare, money, parseScenario } from "./model";
import { isRecord } from "./report";

type Card = Case | "portada" | "simulacion" | "umbral";
const imageFor = (id: Card, en = false) => `${site}/og/${id}${en ? "-en" : ""}.png`;

function socialTags(
  id: Card,
  en: boolean,
  path: string,
  title: string,
  description: string,
): Metadata {
  const image = { url: imageFor(id, en), width: 1200, height: 630, type: "image/png", alt: title };
  return {
    openGraph: {
      title,
      description,
      url: site + path,
      siteName: "economia-pe",
      locale: en ? "en_US" : "es_PE",
      type: id === "portada" ? "website" : "article",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function metadataFor(id: Case, en = false): Metadata {
  const c = corpus[id];
  const title = en ? c.en : c.title;
  const description = en ? c.enDesc : c.description;
  return {
    metadataBase: new URL(site),
    title,
    description,
    alternates: {
      canonical: urlOf(id, en),
      languages: { "es-PE": urlOf(id), en: urlOf(id, true), "x-default": urlOf(id) },
    },
    ...socialTags(id, en, pathOf(id, en), title, description),
  };
}

export function homeMetadata(en = false): Metadata {
  const title = en
    ? "What changes with one sol? | economia-pe"
    : "¿Qué cambia por un sol? | economia-pe";
  const description = en
    ? "Test Peru’s economic rules. Add one sol to taxable income and a public bid, compare the results and check the sources and proofs."
    : "Ponemos a prueba las reglas económicas del Perú. Suma un sol a una renta y a una oferta al Estado y comprueba qué cambia en cada caso.";
  const home = site + homePath();
  return {
    metadataBase: new URL(site),
    title,
    description,
    alternates: {
      canonical: site + homePath(en),
      languages: { "es-PE": home, en: site + homePath(true), "x-default": home },
    },
    ...socialTags("portada", en, homePath(en), title, description),
  };
}

export function findingMetadata(): Metadata {
  const title = "Cuando la multa mínima supera el tope | economia-pe";
  const description =
    "Probamos qué ocurre al exigir a la vez una UIT y un máximo del 8 % de la oferta. Un sol cambia cuántos montos cumplen las dos condiciones.";
  return {
    title,
    description,
    alternates: { canonical: site + findingPath },
    ...socialTags("umbral", false, findingPath, title, description),
  };
}

export function fineMetadata(query: URLSearchParams): Metadata {
  const page = metadataFor("multas");
  const scenario = parseScenario(query);
  if (isRecord(scenario)) return page;
  const { contract, view } = scenario;
  const { law, table } = compare(contract);
  const active = view === "8" ? law : table;
  const title = `Simulación: el ${view} % de ${money(contract)} frente a una UIT`;
  const description = `Con oferta y contrato de ${money(contract)}, el ${view} % equivale a ${cents(active.cap)}. Compara esa cifra hipotética con el mínimo de una UIT. No es una sanción real.`;
  return {
    ...page,
    title,
    description,
    ...socialTags(
      "simulacion",
      false,
      `${pathOf("multas")}?c=${contract}&r=${view}`,
      title,
      description,
    ),
  };
}

export function graphFor(id: Case, en = false) {
  const c = corpus[id],
    url = urlOf(id, en),
    language = en ? "en" : "es-PE";
  const name = en ? c.en : c.title;
  const publisher = { "@id": "https://crafter.run/#organization" };
  const author = { "@id": "https://www.railly.dev/#person" };
  const organization = { "@id": "https://crafter.ing/#organization" };
  const software = { "@id": `${site}/#software` };
  const website = { "@id": `${site}/#website` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        ...publisher,
        name: "Crafter Station",
        url: "https://crafter.run",
      },
      {
        "@type": "Organization",
        ...organization,
        name: "Crafter Research",
        url: "https://crafter.ing",
        parentOrganization: publisher,
      },
      { "@type": "Person", ...author, name: "Railly Hugo", url: "https://www.railly.dev" },
      {
        "@type": "WebSite",
        ...website,
        name: "economia-pe",
        url: site,
        alternateName: "economia-pe.crafter.ing",
        image: imageFor("portada"),
        publisher,
        author,
        inLanguage: ["es-PE", "en"],
      },
      {
        "@type": "SoftwareSourceCode",
        ...software,
        name: "economia-pe",
        codeRepository: repo,
        url: site,
        license: `${repo}/blob/main/LICENSE`,
        programmingLanguage: ["Lean 4", "TypeScript"],
        author,
        publisher,
        provider: organization,
        isBasedOn: [
          "https://arxiv.org/abs/2612.23709",
          "https://github.com/crafter-research/leyes-pe",
        ],
      },
      {
        "@type": "ScholarlyArticle",
        "@id": `${url}#article`,
        url,
        headline: name,
        inLanguage: language,
        author,
        publisher,
        isPartOf: website,
        datePublished: "2026-12-17",
        abstract: en ? c.answer : c.summary,
        image: imageFor(id, en),
        about: [
          {
            "@type": "Country",
            name: en ? "Peru" : "Perú",
            sameAs: "https://www.wikidata.org/entity/Q419",
          },
          { "@type": "Thing", name: "Lean", sameAs: "https://www.wikidata.org/entity/Q6509476" },
        ],
        isBasedOn: [software, ...c.sources.map(([, link]) => link)],
        citation: c.sources.map(([, link]) => link),
        associatedMedia: {
          "@type": "MediaObject",
          contentUrl: `${site}/${c.file}.lean`,
          encodingFormat: "text/plain",
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "economia-pe", item: site + homePath(en) },
          { "@type": "ListItem", position: 2, name: c.name, item: url },
        ],
      },
    ],
  };
}
