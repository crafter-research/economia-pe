"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import {
  bands,
  CONTRAST,
  cents,
  compare,
  MAX,
  MIN,
  money,
  original,
  parseScenario,
  permalink,
  RECORD,
  type Scenario,
  STEP,
  UIT,
} from "../lib/model";
import { isRecord, keepFigures } from "../lib/report";
import { Chart } from "./chart";
import { Comparison } from "./comparison";
import { Glyph } from "./glyph";
import { Method, Proof } from "./proof";
import { Share } from "./share";

const titles = {
  proof: "Prueba aritmética",
  about: "Cómo se calculó",
  share: "Compartir simulación",
};
type Sheet = keyof typeof titles;

export function Laboratory({ initial, code }: { initial: Scenario; code: string }) {
  const [curve, setCurve] = useState(false);
  const [scenario, setScenario] = useState(initial);
  const { contract, view } = scenario;
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const interacted = useRef(false);
  const { law, table, differs } = compare(contract);
  const active = view === "8" ? law : table;
  const originalCase = isRecord(scenario);
  const shareLabel = originalCase ? "Compartir cálculo" : titles.share;
  useEffect(() => {
    function restore() {
      interacted.current = false;
      setScenario(parseScenario(new URLSearchParams(window.location.search)));
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => {
    if (!interacted.current) return;
    const replace = () => {
      const target = new URL(permalink(scenario), window.location.origin);
      target.hash = window.location.hash;
      window.history.replaceState(null, "", target);
    };
    const timer = setTimeout(replace, 90);
    return () => clearTimeout(timer);
  }, [scenario]);
  const change = (next: Scenario) => {
    interacted.current = true;
    setScenario(next);
  };
  const setAmount = (n: number) => change({ contract: n, view });
  function open(kind: Sheet) {
    setSheet(kind);
    dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  }
  const styles = { "--pos": `${(100 * (contract - MIN)) / (MAX - MIN)}%` } as CSSProperties;
  return (
    <>
      <section className="lab fines" id="simulador" aria-labelledby="question">
        <div className="section-head">
          <h2 id="question">La cuenta</h2>
          <span className="calc-kind" data-sim={!originalCase}>
            {originalCase ? "Cálculo sobre el expediente" : "Simulación hipotética"}
          </span>
        </div>
        <div className="labgrid">
          <div className="controls">
            <div className="row">
              <label htmlFor="contract" className="field">
                Oferta y contrato
              </label>
              <div className="stepper">
                <button
                  type="button"
                  aria-label="Restar 250 soles"
                  onClick={() => setAmount(contract - STEP)}
                  disabled={contract === MIN}
                >
                  <Glyph name="minus" />
                </button>
                <output id="amount" htmlFor="contract">
                  {money(contract)}
                </output>
                <button
                  type="button"
                  aria-label="Sumar 250 soles"
                  onClick={() => setAmount(contract + STEP)}
                  disabled={contract === MAX}
                >
                  <Glyph name="plus" />
                </button>
              </div>
            </div>
            <input
              type="range"
              min={MIN}
              max={MAX}
              step={STEP}
              id="contract"
              name="contrato"
              value={contract}
              aria-valuetext={money(contract)}
              style={styles}
              onChange={(e) => setAmount(e.currentTarget.valueAsNumber)}
            />
            <div className="row ticks" aria-hidden="true">
              <span>{money(MIN)}</span>
              <span>{money(MAX)}</span>
            </div>
            <div className="jump-actions">
              <button
                type="button"
                className="threshold flexlink"
                onClick={() => setAmount(active.crossing)}
                disabled={active.gap === 0}
              >
                <Glyph name="target" />{" "}
                {`${active.gap === 0 ? "Coinciden en" : "Probar"} ${money(active.crossing)}`}
              </button>
              <button
                type="button"
                className="back-to-record flexlink"
                disabled={originalCase}
                onClick={() => change(original)}
              >
                <Glyph name="reset" /> Caso real
              </button>
            </div>
            <details className="rates" key={initial.view} open={initial.view === "4"}>
              <summary>
                {view === "8"
                  ? "Comparar con el 4 % del reglamento"
                  : "Tope del 4 % · Cambiar referencia"}
              </summary>
              <fieldset>
                <legend className="field">Referencia para la comparación</legend>
                <div className="choices switch" data-rate={view}>
                  {bands.map((r) => (
                    <label key={r}>
                      <input
                        type="radio"
                        name="rule"
                        value={r}
                        checked={view === String(r)}
                        onChange={() => change({ contract, view: r === 8 ? "8" : "4" })}
                      />
                      <span>
                        {r === 8 ? "Ley" : "Reglamento"} <b>{r} %</b>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p>
                En el fundamento 36, la Sala calculó del 1 % al 4 % del contrato. El 8 % se calcula
                sobre la oferta. Aquí ambos montos son iguales.
              </p>
              <button type="button" onClick={() => setAmount(CONTRAST)}>
                Comparar con un contrato de {money(CONTRAST)} <Glyph name="next" />
              </button>
            </details>
          </div>
          <div className="chart-deck">
            <div className="deck-head">
              <span className="equation">
                {money(contract)} × {view} % = <b>{cents(active.cap)}</b>
              </span>
              <fieldset aria-label="Vista del cálculo" className="plot-toggle">
                <button type="button" aria-pressed={!curve} onClick={() => setCurve(false)}>
                  <Glyph name="bars" />
                  Montos
                </button>
                <button type="button" aria-pressed={curve} onClick={() => setCurve(true)}>
                  <Glyph name="chart" />
                  Curva
                </button>
              </fieldset>
            </div>
            {curve ? (
              <Chart scenario={scenario} onChange={setAmount} />
            ) : (
              <Comparison result={active} />
            )}
          </div>
        </div>
        <div className="finding">
          <div role="status" aria-live="polite" aria-atomic="true">
            <strong>
              {keepFigures(
                active.gap === 0
                  ? `El ${view} % coincide con una UIT: ${cents(UIT)}.`
                  : `Una UIT queda ${cents(Math.abs(active.gap))} ${active.gap > 0 ? "por encima" : "por debajo"} del ${view} %.`,
              )}
            </strong>
            <p>
              {keepFigures(
                originalCase
                  ? "La diferencia es un cálculo de economia-pe. La resolución prevé un descuento por pronto pago y no indica cuánto se pagó."
                  : `En el expediente, el contrato fue de ${money(RECORD)} y la multa impuesta de ${cents(UIT)}. Los controles solo cambian la simulación.`,
              )}
            </p>
          </div>
          <button className="flexlink sharebtn" type="button" onClick={() => open("share")}>
            <Glyph name="share" />
            {shareLabel}
          </button>
        </div>
        <div className="guide" id="pruebas">
          <h3>¿Cuándo cambia el resultado?</h3>
          <p>
            Desde{" "}
            <button type="button" onClick={() => change({ contract: law.crossing, view: "8" })}>
              {money(law.crossing)}
            </button>{" "}
            y antes de{" "}
            <button type="button" onClick={() => change({ contract: table.crossing, view: "4" })}>
              {money(table.crossing)}
            </button>
            , una UIT cabe bajo el 8 %, pero supera el 4 %.
          </p>
          <button
            className="flip flexlink"
            type="button"
            onClick={() =>
              change(
                differs
                  ? { contract, view: view === "4" ? "8" : "4" }
                  : { contract: CONTRAST, view: "8" },
              )
            }
          >
            {differs ? `Cambiar al ${view === "4" ? "8" : "4"} %` : "Probar con S/ 100,000"}{" "}
            <Glyph name="next" />
          </button>
        </div>
        <div className="method-links">
          <button type="button" className="flexlink" onClick={() => open("about")}>
            <Glyph name="method" /> Cómo se calculó
          </button>
          <button type="button" className="flexlink" onClick={() => open("proof")}>
            <Glyph name="code" /> Ver prueba en Lean
          </button>
        </div>
      </section>
      <dialog
        closedby="any"
        ref={dialog}
        aria-labelledby="modal-title"
        onClose={() => setSheet(null)}
      >
        <div className="row modalhead">
          <div className="eyebrow" id="modal-title">
            {sheet === "share" ? shareLabel : sheet ? titles[sheet] : ""}
          </div>
          <button
            className="close"
            type="button"
            aria-label="Cerrar"
            onClick={() => dialog.current?.close()}
          >
            <Glyph name="close" />
          </button>
        </div>
        {sheet === "proof" ? (
          <Proof scenario={scenario} code={code} />
        ) : sheet === "share" ? (
          <Share scenario={scenario} />
        ) : sheet === "about" ? (
          <Method />
        ) : null}
      </dialog>
    </>
  );
}
