"use client";

import Image from "next/image";
import { type KeyboardEvent, useRef, useState } from "react";
import { folio, ruling } from "../lib/catalog";
import { keepFigures } from "../lib/report";
import { Glyph } from "./glyph";

const pages = [
  {
    page: 26,
    name: "La multa impuesta",
    en: "The fine imposed",
    quote: "con una multa ascendente a S/ 5,500.00 (cinco mil quinientos con 00/100 soles)",
    note: "La Sala impuso la multa. El punto 3 contempla un posible descuento por pronto pago. No acredita que se haya pagado.",
    noteEn:
      "The tribunal imposed the fine. Item 3 allows for a possible prompt payment discount. This does not establish actual payment.",
    box: [934, 629, 188, 36],
  },
  {
    page: 23,
    name: "El mínimo de una UIT",
    en: "The one-UIT minimum",
    quote:
      "para la aplicación de multas para una MYPE en ningún caso la multa podrá ser inferior a una (1) UIT.",
    note: "En los fundamentos 34 a 36, la Sala explica por qué usó el mínimo de una UIT y consigna un contrato de S/ 60,000.",
    noteEn:
      "Paragraphs 34 to 36 explain why the tribunal used the minimum of one UIT and identify the S/ 60,000 contract.",
    box: [225, 478, 370, 47],
  },
  {
    page: 21,
    name: "El 8 % para MYPE",
    en: "The 8% ceiling",
    quote:
      "tratarse de micros y pequeñas empresas, la multa no podrá ser mayor al 8% de la oferta económica.",
    note: "El fundamento 30 cita el artículo 89.3 de la Ley 32069. El 8 % se refiere a la oferta económica. La nota 9 fija la UIT de 2026 en S/ 5,500.",
    noteEn:
      "Paragraph 30 refers to the bid, not the contract, for the 8% ceiling. Footnote 9 sets the 2026 tax unit at S/ 5,500.",
    box: [1090, 941, 368, 48],
  },
] as const;

type Page = (typeof pages)[number];
function Scan({ entry, full = false }: { entry: Page; full?: boolean }) {
  const [x, y, w, h] = entry.box;
  return (
    <span className="scan" key={entry.page}>
      <Image
        src={`/fuentes/tcp-${entry.page}.webp`}
        width={1660}
        height={1070}
        alt=""
        preload={!full && entry.page === 26}
        unoptimized
      />
      <svg viewBox="0 0 1660 1070" aria-hidden="true">
        <g transform={`translate(${x} ${y})`}>
          <path
            className="marker"
            fill="#f5ae69"
            opacity=".6"
            d={`M-12 4L${w + 10} 0l-8 ${h}L-18 ${h + 6}Z`}
          />
          <path
            className="pencil"
            stroke="#ba2d1f"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            d={`M-11 ${h + 5} Q${w * 0.5} ${h - 1} ${w + 9} ${h + 3}`}
          />
        </g>
      </svg>
    </span>
  );
}

export function Folio({ en }: { en: boolean }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const current = pages[index];
  const name = en ? current.en : current.name;
  const move = (delta: number) => setIndex((v) => (v + delta + pages.length) % pages.length);
  function turnWithKeys(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }
  const pager = (
    <div className="page-turn">
      <button
        type="button"
        aria-label={en ? "Previous excerpt" : "Recorte anterior"}
        onKeyDown={turnWithKeys}
        onClick={() => move(-1)}
      >
        <Glyph name="prev" />
      </button>
      <button
        type="button"
        aria-label={en ? "Next excerpt" : "Siguiente recorte"}
        onKeyDown={turnWithKeys}
        onClick={() => move(1)}
      >
        <Glyph name="next" />
      </button>
    </div>
  );
  return (
    <figure className="dossier">
      <button
        type="button"
        className="stack"
        data-sheet={index}
        aria-label={`${en ? "Enlarge excerpt" : "Ampliar recorte"}: ${name}, p. ${current.page}`}
        aria-haspopup="dialog"
        onKeyDown={turnWithKeys}
        onPointerDown={(e) => {
          swiped.current = false;
          touch.current =
            e.isPrimary && e.pointerType === "touch" ? { x: e.clientX, y: e.clientY } : null;
        }}
        onPointerCancel={() => {
          touch.current = null;
        }}
        onPointerUp={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          if (Math.abs(dx) < 36 || Math.abs(dx) < 1.5 * Math.abs(e.clientY - start.y)) return;
          swiped.current = true;
          move(dx < 0 ? 1 : -1);
        }}
        onClick={(e) => {
          if (!swiped.current || e.detail === 0) dialog.current?.showModal();
        }}
      >
        <span className="disc" />
        <span className="sheet" key={current.page}>
          <Scan entry={current} />
        </span>
        <span className="clip" />
        <span className="magnify">
          <Glyph name="zoom" />
        </span>
      </button>
      <figcaption>
        <button type="button" onClick={() => dialog.current?.showModal()} aria-live="polite">
          <span className="page-number">{`${en ? "p." : "pág."} ${current.page}`}</span>
          <span className="excerpt-title">
            {name}
            <small>{en ? "Excerpt · our highlight" : "Recorte · resaltado propio"}</small>
          </span>
        </button>
        {pager}
      </figcaption>
      <dialog
        className="reader"
        onKeyDown={turnWithKeys}
        ref={dialog}
        aria-labelledby="reading"
        closedby="any"
      >
        <div className="modalhead row">
          <span className="eyebrow">Res. {ruling}</span>
          <button
            type="button"
            className="close"
            aria-label={en ? "Close" : "Cerrar"}
            onClick={() => dialog.current?.close()}
          >
            <Glyph name="close" />
          </button>
        </div>
        <div className="copy">
          <div className="row">
            <h2 id="reading" aria-live="polite">
              {name}
            </h2>
            {pager}
          </div>
          <blockquote lang="es">«{keepFigures(current.quote)}»</blockquote>
          <p>{keepFigures(en ? current.noteEn : current.note)}</p>
          <a
            href={folio(current.page)}
            target="_blank"
            rel="noopener noreferrer"
            className="flexlink"
          >
            {en ? "Original PDF, page" : "PDF original, página"} {current.page}{" "}
            <Glyph name="arrow" />
          </a>
          <Scan entry={current} full />
          <small>
            {en ? "Excerpt. Highlighting by economia-pe." : "Recorte. Resaltado de economia-pe."}
            {current.page === 26 && (en ? " Personal data hidden." : " Datos personales ocultos.")}
          </small>
        </div>
      </dialog>
    </figure>
  );
}
