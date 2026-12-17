import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      { source: "/", has: [{ type: "query", key: "c" }], destination: "/multas", permanent: false },
    ];
  },
  agentRules: false,
  experimental: { agentUpgrade: false },
  outputFileTracingIncludes: { "/*": ["./public/*.lean"] },
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
};

export default config;
