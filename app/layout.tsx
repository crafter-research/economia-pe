import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { themeInit } from "../lib/theme";
import "./globals.css";
import "./finish.css";
import "./collection.css";
import "./motion.css";
import "./theme.css";
import "./editorial.css";

export const metadata: Metadata = {
  applicationName: "economia-pe",
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { colorScheme: "light dark" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PE" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#faf9f5" />
        <script>{themeInit}</script>
      </head>
      <body id="inicio">{children}</body>
    </html>
  );
}
