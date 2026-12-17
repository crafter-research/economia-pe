import type { MetadataRoute } from "next";
import { cases, urlOf } from "../lib/catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  return cases.flatMap((key) =>
    [false, true].map((en) => ({
      url: urlOf(key, en),
      alternates: {
        languages: { "es-PE": urlOf(key), en: urlOf(key, true), "x-default": urlOf(key) },
      },
    })),
  );
}
