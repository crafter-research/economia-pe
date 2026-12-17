import type { MetadataRoute } from "next";
import { site } from "../lib/catalog";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      "*",
      "GPTBot",
      "OAI-SearchBot",
      "ChatGPT-User",
      "ClaudeBot",
      "Claude-SearchBot",
      "Claude-User",
      "PerplexityBot",
      "Perplexity-User",
      "Google-Extended",
      "Bingbot",
    ].map((userAgent) => ({ userAgent, allow: "/" })),
    sitemap: `${site}/sitemap.xml`,
  };
}
