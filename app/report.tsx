import Link from "next/link";
import { type Case, cases, folio, pathOf } from "../lib/catalog";
import { citation, keepFigures, references, reports } from "../lib/report";
import { Copy } from "./copy";
import { Engraving } from "./engraving";
import { Folio } from "./folio";
import { Glyph } from "./glyph";

const spot = {
  multas: ["S/ 5,500", "Multa impuesta", "Fine imposed"],
  renta: ["S/ 0.86", "De un sol adicional", "From one extra sol"],
  pensiones: ["3 %", "Prima + comisión", "Insurance + fee"],
  canon: ["75 %", "Gobiernos locales", "Local governments"],
} as const;

export function Report({ id, en = false }: { id: Case; en?: boolean }) {
  const report = reports[id];
  const isFile = id === "multas";
  const title = en ? report.titleEn : report.title;
  const accent = {
    multas: "S/ 4,800?",
    renta: en ? "less after tax?" : "con menos?",
    pensiones: en ? "the same amount?" : "lo mismo?",
    canon: en ? "mining canon go?" : "del canon minero?",
  }[id];
  const date = new Intl.DateTimeFormat(en ? "en-US" : "es-PE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date("2026-11-04"));
  return (
    <section
      className={`report ${isFile ? "file-report" : "data-report"}`}
      aria-labelledby="headline"
    >
      <div className="lead">
        <div className="byline eyebrow">
          <span className="flag" aria-hidden="true" />
          {en ? report.sectionEn : report.section}
          {isFile ? (
            <time dateTime="2026-11-04">{date}</time>
          ) : (
            <span>{en ? "Peru · 2026" : "Perú · 2026"}</span>
          )}
        </div>
        <h1 id="headline">
          {title.endsWith(accent) ? (
            <>
              {keepFigures(title.slice(0, -accent.length))}
              <em>{keepFigures(accent)}</em>
            </>
          ) : (
            keepFigures(title)
          )}
        </h1>
        <p className="standfirst">{keepFigures(en ? report.leadEn : report.lead)}</p>
        <div className="story-actions">
          <Copy text={citation(id, en)} en={en}>
            <p className="quote-body">{keepFigures(en ? report.citeEn : report.cite)}</p>
            <div className="quote-links">
              {references(id, en).map(([name, url]) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                  {name} <Glyph name="arrow" />
                </a>
              ))}
            </div>
          </Copy>
          {isFile ? (
            <a
              href={folio(26)}
              className="read-pdf flexlink"
              target="_blank"
              rel="noopener noreferrer"
            >
              {en ? "Read ruling" : "Ver resolución"} <Glyph name="arrow" />
            </a>
          ) : (
            <a href="#fuentes" className="read-pdf flexlink">
              {en ? "Check sources" : "Ver fuentes"} <Glyph name="down" />
            </a>
          )}
        </div>
      </div>
      {isFile ? <Folio en={en} /> : <Engraving id={id} />}
    </section>
  );
}

export function FurtherReading({ id, en = false }: { id: Case; en?: boolean }) {
  return (
    <section className="related" aria-labelledby="other-stories" id="casos">
      <h2 id="other-stories">{en ? "More cases" : "Más casos"}</h2>
      <div className="related-list">
        {cases
          .filter((key) => key !== id)
          .map((key) => {
            const item = reports[key];
            const [amount, label, labelEn] = spot[key];
            return (
              <Link
                href={pathOf(key, en)}
                key={key}
                transitionTypes={[
                  cases.indexOf(key) > cases.indexOf(id) ? "next-case" : "prev-case",
                ]}
              >
                <span className="eyebrow">
                  {en ? item.sectionEn : item.section} <Glyph name="next" />
                </span>
                <h3>{keepFigures(en ? item.titleEn : item.title)}</h3>
                <span className="teaser-stat">
                  <b>{amount}</b> {en ? labelEn : label}
                </span>
              </Link>
            );
          })}
      </div>
    </section>
  );
}
