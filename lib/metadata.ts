import type { Metadata } from "next";
import { type Case, corpus, repo, site, urlOf } from "./catalog";

export function metadataFor(id: Case, en = false): Metadata {
  const c = corpus[id];
  const title = en ? c.en : c.title;
  const description = en ? c.enDesc : c.description;
  const canonical = urlOf(id, en);
  const image = `${site}/og/${id}${en ? "-en" : ""}.png`;
  return {
    metadataBase: new URL(site),
    title,
    description,
    alternates: {
      canonical,
      languages: { "es-PE": urlOf(id), en: urlOf(id, true), "x-default": urlOf(id) },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "economia-pe",
      locale: en ? "en_US" : "es_PE",
      type: "article",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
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
        image: `${site}/og/${id}${en ? "-en" : ""}.png`,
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
