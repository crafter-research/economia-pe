import type { Metadata } from "next";
import { type Case, corpus, pathOf, repo, site, urlOf } from "./catalog";
import { parseScenario } from "./model";

const imageFor = (id: Case | "portada", en = false) => `${site}/og/${id}${en ? "-en" : ""}.png`;

function socialTags(
  id: Case | "portada",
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

export function homeMetadata(query: URLSearchParams): Metadata {
  const page = metadataFor("multas");
  const { contract, view } = parseScenario(query);
  if (
    query.getAll("c").length === 1 &&
    query.getAll("r").length <= 1 &&
    query.get("c") === String(contract) &&
    (query.get("r") ?? "8") === view
  ) {
    return {
      ...page,
      openGraph: { ...page.openGraph, url: `${site}/?c=${contract}&r=${view}` },
    };
  }
  return {
    ...page,
    ...socialTags(
      "portada",
      false,
      "/",
      "La economía del Perú, regla por regla.",
      "Explora cuatro simuladores de multas, renta, pensiones y canon minero con fuentes oficiales y pruebas en Lean 4.",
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
          { "@type": "ListItem", position: 1, name: "economia-pe", item: urlOf("multas", en) },
          ...(id === "multas"
            ? []
            : [{ "@type": "ListItem", position: 2, name: c.name, item: url }]),
        ],
      },
    ],
  };
}
