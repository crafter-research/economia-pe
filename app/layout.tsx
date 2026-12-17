import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./finish.css";

export const metadata: Metadata = {
  title: "economia-pe · La economía del Perú, regla por regla",
  description:
    "Explora el caso de una multa MYPE. Compara los topes del 8 % y el 4 %, revisa el expediente y descarga las pruebas en Lean 4.",
};
export const viewport: Viewport = { themeColor: "#faf9f5", colorScheme: "light" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PE">
      <body id="inicio">{children}</body>
    </html>
  );
}
