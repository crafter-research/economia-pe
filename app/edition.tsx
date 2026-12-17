import Image from "next/image";
import Link from "next/link";
import {
  cases,
  corpus,
  findingPath,
  folio,
  homePath,
  pathOf,
  repo,
  site,
  urlOf,
} from "../lib/catalog";
import { oneSol } from "../lib/edition";
import { reports } from "../lib/report";
import styles from "./edition.module.css";
import { Glyph } from "./glyph";
import { Footer } from "./library";
import { mark } from "./mark";
import { EditionLanguage, OneSol } from "./one-sol";
import { ThemeSwitch } from "./theme-switch";

function Plate() {
  return (
    <div className={styles.plate} aria-hidden="true">
      <div className={styles.sun} />
      <Image
        unoptimized
        preload
        alt=""
        src="/cordillera.webp"
        width={1440}
        height={696}
        className={styles.andes}
      />
      <svg viewBox="0 0 620 370" fill="none" aria-hidden="true">
        <g stroke="var(--axis)" strokeWidth=".95">
          <ellipse
            cx="317"
            cy="194"
            rx="287"
            ry="86"
            transform="rotate(-19 317 194)"
            strokeDasharray="3 5"
          />
          <path d="M27 118h85m380 136h106M69 112v12m496 124v12M316 3v364" strokeDasharray="2 4" />
        </g>
        <g stroke="var(--red)" strokeWidth="1.8">
          <path d="M68 311Q190 330 375 244T574 119" />
          <circle cx="68" cy="311" r="5" fill="var(--paper)" />
          <circle cx="574" cy="119" r="5" fill="var(--paper)" />
        </g>
      </svg>
      <Image
        src="/sol.svg"
        alt=""
        width={576}
        height={576}
        className={styles.coin}
        unoptimized
        preload
      />
    </div>
  );
}

export function Edition({ en = false }: { en?: boolean }) {
  const graph = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "economia-pe",
    url: site + homePath(en),
    inLanguage: en ? "en" : "es-PE",
    publisher: { "@type": "Organization", name: "Crafter Research", url: "https://crafter.ing" },
    hasPart: cases.map((id) => ({
      "@type": "ScholarlyArticle",
      url: urlOf(id, en),
      headline: en ? corpus[id].en : corpus[id].title,
    })),
  };
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(graph).replace(/</g, "\\u003c")}</script>
      <header className="masthead">
        <a className="skip" href="#experimento">
          {en ? "Skip to experiment" : "Ir al experimento"}
        </a>
        <div className="wrap row">
          <Link translate="no" className="brand" href={homePath(en)}>
            {mark}economia-pe <small>Crafter Research</small>
          </Link>
          <nav aria-label={en ? "Main" : "Principal"}>
            <a href="#estudios">{en ? "More studies" : "Más estudios"}</a>
            <a href="#metodo" className={styles.methodLink}>
              {en ? "Method" : "Método"}
            </a>
            <a href={repo} className={`flexlink ${styles.codeLink}`}>
              {en ? "Code" : "Código"} <Glyph name="arrow" />
            </a>
            <EditionLanguage en={en} short />
            <ThemeSwitch en={en} />
          </nav>
        </div>
      </header>
      <main className={`wrap ${styles.edition}`}>
        <OneSol en={en} examples={oneSol}>
          <div className={`lead ${styles.intro}`}>
            <div className="eyebrow">
              <span className="flag" aria-hidden="true" />
              {en ? "Peruvian economics lab · 2026" : "Laboratorio de economía peruana · 2026"}
            </div>
            <h1 id="headline">
              {en ? "What changes" : "¿Qué cambia"}
              <br />
              {en ? "with " : "por "}
              <em>{en ? "one sol?" : "un sol?"}</em>
            </h1>
            <p className="standfirst">
              {en
                ? "We put Peru’s economic rules to the test. Add one sol to two examples: a person’s taxable income and a company’s bid for a public contract."
                : "Ponemos a prueba las reglas económicas del Perú. Suma un sol a la renta de una persona y a la oferta de una empresa al Estado."}
            </p>
          </div>
          <Plate />
        </OneSol>
        <section id="estudios" className={styles.archive} aria-labelledby="archive-title">
          <div>
            <h2 id="archive-title">{en ? "More studies" : "Otros estudios"}</h2>
            <p>
              {en
                ? "Payroll deductions and mining revenues."
                : "Descuentos en planilla y reparto del canon."}
            </p>
          </div>
          <div>
            {(["pensiones", "canon"] as const).map((id) => (
              <Link key={id} className={styles.study} href={pathOf(id, en)}>
                <span className="eyebrow">{en ? reports[id].sectionEn : reports[id].section}</span>
                <span>{en ? reports[id].titleEn : reports[id].title}</span>
                <Glyph name="next" />
              </Link>
            ))}
          </div>
        </section>
        <section id="metodo" className={styles.archive} aria-labelledby="method-title">
          <div>
            <h2 id="method-title">{en ? "Our method" : "Cómo investigamos"}</h2>
            <p>
              {en ? "An open lab by " : "Un laboratorio abierto de "}
              <a href="https://crafter.ing">Crafter Research</a>.
            </p>
          </div>
          <div>
            <p>
              {en
                ? "We start with a published rule, write it as a formula and look for the point where the outcome changes. You can check the assumptions and run the proofs yourself."
                : "Partimos de una regla publicada, la escribimos como una fórmula y buscamos el punto donde cambia el resultado. Puedes revisar los supuestos y repetir cada prueba."}
            </p>
            <details>
              <summary>
                {en
                  ? "Sources and limits of these examples"
                  : "Fuentes y límites de estos ejemplos"}
              </summary>
              <p>
                <b>{en ? "Income tax. " : "Renta. "}</b>
                {en ? "We apply " : "Aplicamos el "}
                <a href={corpus.renta.sources[0][1]}>{en ? "Article 53" : "artículo 53"}</a>
                {en
                  ? " to annual taxable income after deductions. Only the excess enters the new bracket. This is not a take-home pay estimate. "
                  : " a la base anual después de deducciones. La nueva tasa solo se aplica al exceso. No estimamos el sueldo líquido. "}
                <a href="/Renta.lean">Renta.lean</a>
              </p>
              <p>
                <b>{en ? "Fines. " : "Multas. "}</b>
                {en ? "We isolate two conditions from " : "Aislamos dos condiciones citadas en la "}
                <a href={folio(21)}>{en ? "the ruling" : "resolución"}</a>
                {en
                  ? ": a one-UIT minimum and an 8% ceiling on the bid. We exclude the additional regulatory table and do not decide which rule prevails. "
                  : ": una UIT como mínimo y el 8 % de la oferta como máximo. No aplicamos la tabla del reglamento ni decidimos qué norma prevalece. "}
                <a href="/Multas.lean">Multas.lean</a>
              </p>
              <p>
                {en
                  ? "Lean checks the arithmetic, not the legal interpretation. "
                  : "Lean verifica la aritmética, no la interpretación legal. "}
                <a href="/pruebas.json">
                  {en ? "Verification record" : "Registro de verificación"}
                </a>{" "}
                · <Link href={pathOf("multas", en)}>{en ? "Actual case" : "Expediente real"}</Link>{" "}
                ·{" "}
                <Link href={findingPath}>
                  {en ? "Experiment in Spanish" : "Ver el experimento"}
                </Link>
              </p>
            </details>
          </div>
        </section>
      </main>
      <Footer en={en} language={<EditionLanguage en={en} />} />
    </>
  );
}
