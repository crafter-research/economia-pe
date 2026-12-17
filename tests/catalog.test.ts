import { expect, test } from "bun:test";
import { cases, corpus, urlOf } from "../lib/catalog";
import { graphFor, metadataFor } from "../lib/metadata";

test("Cada caso tiene dos notas citables, enlaces alternos y una imagen propia", async () => {
  const pages = new Set<string>(),
    hashes = new Set<string>();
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
      const file = await Bun.file(`public/og/${id}${en ? "-en" : ""}.png`).arrayBuffer();
      const image = new DataView(file);
      expect([image.getUint32(16), image.getUint32(20)]).toEqual([1200, 630]);
      hashes.add(new Bun.CryptoHasher("sha256").update(file).digest("hex"));
      pages.add(urlOf(id, en));
    }
  }
  expect(hashes.size).toBe(8);
  expect(pages.size).toBe(8);
});
