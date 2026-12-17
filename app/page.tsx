import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { homeMetadata } from "../lib/metadata";
import { parseScenario } from "../lib/model";
import certificate from "../public/verificacion.json";
import { Cases } from "./case-nav";
import { Engraving } from "./engraving";
import { Glyph } from "./glyph";
import { Laboratory } from "./laboratory";
import { Footer, Schema } from "./library";

type Query = Record<string, string | string[] | undefined>;
type Props = { searchParams: Promise<Query> };

function scenarioQuery(params: Query) {
  const query = new URLSearchParams();
  for (const key of ["c", "r"]) {
    const value = params[key];
    if (typeof value === "string") query.set(key, value);
    else if (Array.isArray(value)) for (const v of value) query.append(key, v);
  }
  return query;
}

export async function generateMetadata({ searchParams }: Props) {
  return homeMetadata(scenarioQuery(await searchParams));
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="headline">
      <div className="title">
        <div className="eyebrow">
          <span className="flag" />
          Laboratorio de economía formal
        </div>
        <h1 id="headline">
          La economía del Perú,
          <br />
          <em>regla por regla.</em>
        </h1>
        <p>
          Explora cuatro reglas de la economía peruana. Cambia los montos, compara resultados y
          revisa las pruebas en Lean 4.
        </p>
      </div>
      <Engraving id={"multas"} />
    </section>
  );
}

const pdf =
  "https://cdn.www.gob.pe/uploads/document/file/10918682/8796581-resolucion-n-9595-2026-tcp-s5.pdf";
function Evidence() {
  return (
    <section className="source" id="fuentes" aria-label="Expediente y fuentes">
      <article>
        <div className="eyebrow caseLabel">
          Expediente real <span>4 nov 2026</span>
        </div>
        <h3>¿Por qué se impuso una UIT?</h3>
        <p>
          El contrato era de <b>S/ 60,000</b>. La Quinta Sala del Tribunal de Contrataciones
          Públicas aplicó el mínimo de una UIT e impuso <b>S/ 5,500</b>, el 9.17 % del contrato.
          Siguió el criterio mayoritario del Acuerdo de Sala Plena 01-2026/TCP.
        </p>
        <p>
          El simulador exige que los límites se cumplan a la vez. El tribunal dio prioridad al
          mínimo. Son preguntas distintas.
        </p>
        <a className="flexlink" href={`${pdf}#page=26`} target="_blank" rel="noopener noreferrer">
          Resolución 09595-2026-TCP-S5 · p. 26 <Glyph name="arrow" />
        </a>
      </article>
      <article className="documents">
        <div className="eyebrow">En la resolución</div>
        {[
          ["Ley 32069, art. 89", 21, "Mínimo y tope para MYPE"],
          ["D. S. 009-2025-EF, art. 364.6", 22, "Tramo de 1 % a 4 % del caso"],
          ["Acuerdo 01-2026/TCP", 23, "Criterio aplicado por la Sala"],
        ].map(([name, page, note]) => (
          <a key={name} href={`${pdf}#page=${page}`} target="_blank" rel="noopener noreferrer">
            <span>
              <b>{name}</b>
              <small>{note}</small>
            </span>
            <span className="page">
              p. {page} <Glyph name="arrow" />
            </span>
          </a>
        ))}
      </article>
    </section>
  );
}

export default async function Page({ searchParams }: Props) {
  const [params, code] = await Promise.all([
    searchParams,
    readFile(`${process.cwd()}/public/Multas.lean`, "utf8"),
  ]);
  if (createHash("sha256").update(code).digest("hex") !== certificate.sha256)
    throw new Error("Las pruebas cambiaron. Ejecuta bun run proof.");
  const initial = parseScenario(scenarioQuery(params));
  return (
    <>
      <Schema id="multas" />
      <Laboratory initial={initial} code={code}>
        <Hero />
        <Cases id="multas" />
      </Laboratory>
      <div className="wrap">
        <Evidence />
      </div>
      <Footer id="multas" />
    </>
  );
}
