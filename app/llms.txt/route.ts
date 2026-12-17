import { cases, corpus, findingPath, repo, site, urlOf } from "../../lib/catalog";
export const dynamic = "force-static";
export function GET() {
  return new Response(
    `# economia-pe\n\n> Laboratorio abierto de economía peruana. Ponemos a prueba reglas económicas con ejemplos, fuentes oficiales y pruebas reproducibles. Railly Hugo, Crafter Research (Crafter Station). Modelos aritméticos verificables con Lean 4, no asesoría legal, tributaria ni previsional.\n\n[¿Qué cambia por un sol?](${site}/) · [English](${site}/en)\n\n[Cuando la multa mínima supera el tope](${site}${findingPath}): tres ofertas hipotéticas separadas por un sol admiten 0, 1 y 9 importes al exigir a la vez una UIT y el tope del 8 %.\n\n${cases.map((id) => `- [${corpus[id].title}](${urlOf(id)}): ${corpus[id].summary} [English](${urlOf(id, true)})`).join("\n")}\n\n- [Fuentes, supuestos y alcance](${site}/llms-full.txt)\n- [Código y licencia MIT](${repo})\n- [Teoremas y huellas](${site}/pruebas.json)\n`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
