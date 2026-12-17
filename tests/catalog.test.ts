import { expect, test } from "bun:test";
import { cases, corpus, urlOf } from "../lib/catalog";
import { graphFor, homeMetadata, metadataFor } from "../lib/metadata";

const previewOrigin = "https://economia-pe.crafter.ing";

async function checkImage(name: string) {
  const file = await Bun.file(`public/og/${name}.png`).arrayBuffer();
  const image = new DataView(file);
  expect(image.getUint32(0)).toBe(0x89504e47);
  expect([image.getUint32(16), image.getUint32(20)]).toEqual([1200, 630]);
  expect(file.byteLength).toBeLessThan(300000);
  return new Bun.CryptoHasher("sha256").update(file).digest("hex");
}

test("Cada caso tiene dos notas citables, enlaces alternos y una imagen propia", async () => {
  const pages = new Set<string>(),
    hashes = new Set([await checkImage("portada")]);
  for (const id of cases) {
    expect(corpus[id].sources.length).toBeGreaterThan(0);
    for (const en of [false, true]) {
      const page = metadataFor(id, en);
      expect(page.alternates?.canonical).toBe(urlOf(id, en));
      expect(page.alternates?.languages?.["x-default"]).toBe(urlOf(id));
      expect(String(page.title).length).toBeLessThanOrEqual(60);
      expect(page.description?.length).toBeGreaterThanOrEqual(120);
      expect(page.description?.length).toBeLessThanOrEqual(160);
      const graph = graphFor(id, en)["@graph"];
      expect(graph.some((n) => n["@id"] === "https://crafter.run/#organization")).toBe(true);
      expect(graph.some((n) => n["@id"] === "https://www.railly.dev/#person")).toBe(true);
      const name = `${id}${en ? "-en" : ""}`;
      const url = `${previewOrigin}/og/${name}.png`;
      expect(page.openGraph?.images).toEqual([
        {
          url,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: en ? corpus[id].en : corpus[id].title,
        },
      ]);
      expect(page.twitter?.images).toEqual(page.openGraph?.images);
      expect(graph.find((n) => n["@type"] === "ScholarlyArticle")?.image).toBe(url);
      hashes.add(await checkImage(name));
      pages.add(urlOf(id, en));
    }
  }
  expect(hashes.size).toBe(9);
  expect(pages.size).toBe(8);
});

test("La portada y los escenarios compartidos de multas tienen tarjetas distintas", () => {
  for (const query of [
    "",
    "utm_source=web",
    "r=4",
    "c=100001",
    "c=60000&r=9",
    "c=60000&c=60000",
    "c=60000&r=8&r=8",
  ]) {
    const page = homeMetadata(new URLSearchParams(query));
    expect(page.openGraph?.url).toBe(`${previewOrigin}/`);
    expect(page.openGraph?.title).toBe("La economía del Perú, regla por regla.");
    expect(page.openGraph?.images).toMatchObject([{ url: `${previewOrigin}/og/portada.png` }]);
    expect(page.twitter?.images).toEqual(page.openGraph?.images);
    expect(page.alternates?.canonical).toBe(urlOf("multas"));
  }
  for (const [query, normalized] of [
    ["c=60000", "c=60000&r=8"],
    ["c=100000&r=4&utm_source=web", "c=100000&r=4"],
  ]) {
    const page = homeMetadata(new URLSearchParams(query));
    expect(page.openGraph?.url).toBe(`${previewOrigin}/?${normalized}`);
    expect(page.openGraph?.images).toEqual(metadataFor("multas").openGraph?.images);
    expect(page.twitter?.images).toEqual(page.openGraph?.images);
    expect(page.alternates?.canonical).toBe(urlOf("multas"));
  }
});
