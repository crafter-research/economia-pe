import type { MetadataRoute } from "next";
import { cases, findingPath, homePath, site, urlOf } from "../lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [null, ...cases].flatMap((key) => {
    const es = key ? urlOf(key) : site + homePath();
    const en = key ? urlOf(key, true) : site + homePath(true);
    return [es, en].map((url) => ({
      url,
      alternates: { languages: { "es-PE": es, en, "x-default": es } },
    }));
  });
  return [...pages, { url: site + findingPath }];
}
