import Link from "next/link";
import { folio, pathOf, ruling } from "../../../lib/catalog";
import { checkedSource } from "../../../lib/checked";
import { findingMetadata } from "../../../lib/metadata";
import { cents, cross, money, RECORD, UIT } from "../../../lib/model";
import { keepFigures, record } from "../../../lib/report";
import receipt from "../../../public/verificacion.json";
import { Folio } from "../../folio";
import { Glyph } from "../../glyph";
import { Footer } from "../../library";
import { mark } from "../../mark";
import { Lean } from "../../proof";
import { ThemeSwitch } from "../../theme-switch";
import { Experiment } from "./experiment";
import styles from "./finding.module.css";
import { ThresholdPlot } from "./plot";

export const metadata = findingMetadata();

export default async function Finding({
  searchParams,
}: {
  searchParams: Promise<{ oferta?: string | string[] }>;
}) {
  const { oferta } = await searchParams;
  const startIndex = receipt.offers.findIndex(({ soles }) => String(soles) === oferta);
  const proof = await checkedSource("Multas");
  const rule = proof.source.match(/^def admiteLey .+$/m)?.[0];
  const start = proof.source.indexOf("def montosLey");
  if (!rule || start === -1) throw new Error("Falta la demostración del umbral MYPE");
  const excerpt = `${rule}\n\n${proof.source.slice(start)}`;
  const threshold = money(cross(8));
  return (
    <>
      <header className="masthead">
        <a className="skip" href="#hallazgo">
          Ir al hallazgo
        </a>
        <div className="wrap row">
          <Link className="brand" href="/" translate="no">
            {mark}economia-pe <small>Crafter Research</small>
          </Link>
          <nav aria-label="Investigación">
            <a href="#experimento" className={styles.navExperiment}>
              Experimento
            </a>
            <a href="#expediente">Expediente</a>
            <a href="#prueba">Prueba</a>
            <ThemeSwitch />
          </nav>
        </div>
      </header>
      <main className={`wrap ${styles.paper}`}>
        <section id="hallazgo" className={styles.hero} aria-labelledby="title">
          <div className="lead">
            <div className="byline eyebrow">
              <span className="flag" aria-hidden="true" /> Hallazgo 01 <span>Multas MYPE</span>
            </div>
            <h1 id="title">
              Cuando la multa mínima <em>supera el tope</em>
            </h1>
            <p className="standfirst">
              {keepFigures(
                `Si la oferta es menor de ${threshold}, ninguna multa puede alcanzar una UIT (${cents(UIT)}) sin superar el 8 % de la oferta. ¿Qué pasa justo en ese límite?`,
              )}
            </p>
            <div className="story-actions">
              <a href="#experimento" className="proofbtn flexlink">
                Probar el límite <Glyph name="down" />
              </a>
              <a
                href={folio(21)}
                target="_blank"
                rel="noopener noreferrer"
                className="read-pdf flexlink"
              >
                Ver las reglas <Glyph name="arrow" />
              </a>
            </div>
          </div>
          <ThresholdPlot />
        </section>
        <Experiment key={startIndex} initial={Math.max(0, startIndex)} />
        <section id="expediente" className={styles.source} aria-labelledby="source-title">
          <div>
            <div className="eyebrow">Expediente real · 4 nov. 2026</div>
            <h2 id="source-title">¿Qué decidió el Tribunal?</h2>
            <p>
              En la{" "}
              <a href={folio(26)} target="_blank" rel="noopener noreferrer">
                Resolución {ruling}
              </a>
              , la Quinta Sala del Tribunal de Contrataciones Públicas impuso una multa de{" "}
              {keepFigures(cents(UIT))} a una micro o pequeña empresa (MYPE). La{" "}
              <a href={folio(1)} target="_blank" rel="noopener noreferrer">
                oferta adjudicada
              </a>{" "}
              fue de {keepFigures(money(RECORD))}.
            </p>
            <p>
              {keepFigures(
                `El 8 % de esa oferta son ${cents(record.cap)}. La diferencia de ${cents(record.gap)} es nuestra comparación. `,
              )}
              La{" "}
              <a href={folio(23)} target="_blank" rel="noopener noreferrer">
                Sala dio prioridad al mínimo
              </a>{" "}
              de una unidad impositiva tributaria (UIT). La resolución no dice cuánto se pagó.
            </p>
            <Link href={`${pathOf("multas")}#fuentes`} className="flexlink">
              Leer el caso completo <Glyph name="next" />
            </Link>
          </div>
          <Folio en={false} />
        </section>
        <section id="prueba" className={styles.proof} aria-labelledby="proof-title">
          <div>
            <div className="eyebrow">Demostración · Lean {receipt.toolchain}</div>
            <h2 id="proof-title">De dónde sale el límite</h2>
            <p>
              {keepFigures(
                `El tope alcanza el mínimo cuando el 8 % de la oferta equivale a ${cents(UIT)}. Dividir ${cents(UIT)} entre 0.08 da ${threshold}. Por debajo, ni la multa más baja cumple el tope.`,
              )}
            </p>
            <p>
              La prueba cuenta importes en céntimos, con ofertas en soles enteros y la UIT de 2026.
              Solo exige estas dos condiciones. No añade la{" "}
              <a href={folio(22)} target="_blank" rel="noopener noreferrer">
                tabla del reglamento
              </a>{" "}
              ni decide qué norma prevalece.
            </p>
          </div>
          <div className={styles.reproduce}>
            <h3>Reproducir el hallazgo</h3>
            <p>
              Lean comprueba que la lista contiene todos y solo los importes que cumplen ambas
              condiciones. Los puntos del experimento salen de esa lista, no de una estimación.
            </p>
            <div className={styles.downloads}>
              <a download href="/Multas.lean" className="flexlink">
                <Glyph name="download" /> Multas.lean
              </a>
              <a
                href="/verificacion.json"
                className="flexlink"
                target="_blank"
                rel="noopener noreferrer"
              >
                Resultados JSON <Glyph name="arrow" />
              </a>
            </div>
            <details>
              <summary>Ver los dos teoremas</summary>
              <p>
                Guarda el archivo completo y ejecuta <code>lean Multas.lean</code> con Lean{" "}
                {receipt.toolchain}. Este es el fragmento del experimento:
              </p>
              <Lean code={excerpt} />
            </details>
          </div>
        </section>
      </main>
      <Footer id="multas" />
    </>
  );
}
