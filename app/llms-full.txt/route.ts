import { cases, corpus, findingPath, repo, site, urlOf } from "../../lib/catalog";
export const dynamic = "force-static";
export function GET() {
  return new Response(
    `# economia-pe | Perú 2026\n\nCasos con fuentes oficiales y simulaciones de Crafter Research, Crafter Station. Autor: Railly Hugo. Código MIT. Each Lean file verifies the model, not the legal interpretation or accuracy of a government decision.\n\n[¿Qué cambia por un sol?](${site}/) · [English](${site}/en)\n\n[Cuando la multa mínima supera el tope](${site}${findingPath}): tres ofertas hipotéticas separadas por un sol admiten 0, 1 y 9 importes al exigir a la vez una UIT y el tope del 8 %.\n\n${cases
      .map((id) => {
        const c = corpus[id];
        return `## [${c.title}](${urlOf(id)})\n\n${c.summary}\n\n[${c.en}](${urlOf(id, true)})\n\n${c.answer}\n\n${c.method}\n\n${c.limit}\n\n${c.sources.map(([name, url]) => `- [${name}](${url})`).join("\n")}\n- [${c.file}.lean](${site}/${c.file}.lean)`;
      })
      .join(
        "\n\n",
      )}\n\n[Cuaderno reproducible](${repo}/blob/main/notebooks/peru.ipynb) · [Fuentes de software](${repo}) · [Huellas](${site}/pruebas.json)\n`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
