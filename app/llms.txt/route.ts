import { cases, corpus, repo, site, urlOf } from "../../lib/catalog";
export const dynamic = "force-static";
export function GET() {
  return new Response(
    `# economia-pe\n\n> Laboratorio abierto y gratuito de economía peruana de Railly Hugo, Crafter Research (Crafter Station). Modelos aritméticos verificables con Lean 4, no asesoría legal, tributaria ni previsional.\n\n${cases.map((id) => `- [${corpus[id].title}](${urlOf(id)}): ${corpus[id].summary} [English](${urlOf(id, true)})`).join("\n")}\n\n- [Fuentes, supuestos y alcance](${site}/llms-full.txt)\n- [Código y licencia MIT](${repo})\n- [Teoremas y huellas](${site}/pruebas.json)\n`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
