import Link from "next/link";
import { evidence, folio, ruling } from "../../lib/catalog";
import { checkedSource } from "../../lib/checked";
import { fineMetadata } from "../../lib/metadata";
import { parseScenario } from "../../lib/model";
import { Glyph } from "../glyph";
import { Laboratory } from "../laboratory";
import { Footer, Header, Schema } from "../library";
import { FurtherReading, Report } from "../report";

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
  return fineMetadata(scenarioQuery(await searchParams));
}

function Evidence() {
  return (
    <section className="source case-file" id="fuentes" aria-label="Expediente y fuentes">
      <article>
        <div className="eyebrow">Lectura del expediente</div>
        <h2>Lo que dice la resolución</h2>
        <p>
          La Quinta Sala del Tribunal de Contrataciones Públicas sancionó a una proveedora por
          negarse sin justificación a cumplir obligaciones posteriores al pago del contrato.
        </p>
        <p>
          La resolución cita un máximo del 8 % de la oferta para las micro y pequeñas empresas
          (MYPE). En este caso, la tabla del reglamento daba entre S/ 600 y S/ 2,400. La Sala aplicó
          el mínimo de una UIT según el Acuerdo de Sala Plena 01-2026/TCP.
        </p>
        <p>
          <strong>Para citar:</strong> se impusieron S/ 5,500. La resolución contempla un descuento
          de hasta el 30 % por pronto pago bajo ciertas condiciones. No consta cuánto se pagó.
        </p>
        <Link className="flexlink" href="/hallazgos/multas-mype">
          Hallazgo 01: cuando la multa mínima supera el tope <Glyph name="next" />
        </Link>
      </article>
      <article className="documents">
        <div className="eyebrow">Resolución {ruling} · PDF</div>
        {evidence.map(({ page, name, detail }) => (
          <a key={page} href={folio(page)} target="_blank" rel="noopener noreferrer">
            <span>
              <b>{name}</b>
              <small>{detail}</small>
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
  const [params, proof] = await Promise.all([searchParams, checkedSource("Multas")]);
  const initial = parseScenario(scenarioQuery(params));
  return (
    <>
      <Schema id="multas" />
      <Header id="multas" />
      <main className="wrap">
        <Report id="multas" />
        <Laboratory initial={initial} code={proof.source} />
        <Evidence />
        <FurtherReading id="multas" />
      </main>
      <Footer id="multas" />
    </>
  );
}
