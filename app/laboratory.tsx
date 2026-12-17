"use client";

import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import {
  bands,
  CONTRAST,
  cents,
  compare,
  description,
  MAX,
  MIN,
  money,
  original,
  parseScenario,
  percentage,
  permalink,
  type Scenario,
  STEP,
  UIT,
} from "../lib/model";
import { Chart } from "./chart";
import { Glyph } from "./glyph";
import { mark } from "./mark";
import { Method, Proof } from "./proof";
import { Share } from "./share";
import { ThemeSwitch } from "./theme-switch";

const titles = { proof: "Prueba aritmética", about: "Cómo funciona", share: "Compartir escenario" };
type Sheet = keyof typeof titles;
function Header({ open }: { open: (view: Sheet) => void }) {
  return (
    <header>
      <a href="#simulador" className="skip">
        Ir al simulador
      </a>
      <div className="wrap row">
        <a className="brand" translate="no" href="#inicio" aria-label="economia-pe, inicio">
          {mark}economia-pe <small>Crafter Research</small>
        </a>
        <nav aria-label="Principal">
          <a href="#simulador">Simulador</a>
          <button
            type="button"
            className="nav-proof"
            aria-label="Pruebas"
            onClick={() => open("proof")}
          >
            <Glyph name="code" />
            <span>Pruebas</span>
          </button>
          <a className="nav-sources" aria-label="Fuentes" href="#fuentes">
            <Glyph name="sources" />
            <span>Fuentes</span>
          </a>
          <Link className="lang" href="/en">
            EN
          </Link>
          <ThemeSwitch />
          <button
            type="button"
            className="method flexlink"
            onClick={() => open("about")}
            aria-label="Cómo funciona"
          >
            <Glyph name="method" />
            <span>Cómo funciona</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

export function Laboratory({
  initial,
  children,
  code,
}: {
  initial: Scenario;
  children: ReactNode;
  code: string;
}) {
  const [scenario, setScenario] = useState(initial);
  const { contract, view } = scenario;
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const interacted = useRef(false);
  const { law, table, differs } = compare(contract);
  const active = view === "8" ? law : table;
  const [prefix, value] = description(scenario);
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
      <Header open={open} />
      <main className="wrap">
        {children}
        <section className="lab fines" id="simulador" aria-labelledby="question">
          <div className="labgrid">
            <div className="controls">
              <div className="eyebrow caseLabel">
                Caso 01 <span>Contratación pública</span>
              </div>
              <h2 id="question">
                ¿Qué pasa si el mínimo <em>supera el tope?</em>
              </h2>
              <div className="row">
                <label htmlFor="contract" className="field">
                  Monto del contrato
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
              <fieldset>
                <legend className="field">Tope de la multa para una MYPE</legend>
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
                        {r === 8 ? "Ley" : "Con reglamento"} <b>{r} %</b>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="row actions">
                <button type="button" className="flexlink" onClick={() => change(original)}>
                  <Glyph name="reset" />
                  Caso real
                </button>
                <button type="button" className="preset" onClick={() => setAmount(CONTRAST)}>
                  Probar S/ 100,000
                </button>
                <button
                  type="button"
                  title={money(active.crossing)}
                  onClick={() => setAmount(active.crossing)}
                >
                  Ir al cruce <Glyph name="target" />
                </button>
              </div>
            </div>
            <Chart scenario={scenario} onChange={setAmount} />
          </div>
          <div className={`verdict ${active.compatible ? "ok" : ""}`}>
            <div className="sign" key={active.status}>
              <Glyph name={active.gap > 0 ? "difference" : active.gap === 0 ? "equal" : "check"} />
            </div>
            <div role="status" aria-live="polite" aria-atomic="true">
              <strong>
                {prefix}
                <span>{value}</span>
              </strong>
              <p>
                {differs
                  ? `Con el mismo contrato, una UIT (${cents(UIT)}) cabe bajo el 8 % (${cents(law.cap)}), pero no bajo el 4 % (${cents(table.cap)}).`
                  : `Una UIT equivale a ${cents(UIT)} (${percentage(contract)} del contrato). El tope del ${active.rate} % es ${cents(active.cap)}.`}
              </p>
            </div>
            <div className="tools">
              <button className="flexlink proofbtn" type="button" onClick={() => open("proof")}>
                <Glyph name="code" />
                Ver prueba en Lean
              </button>
              <button
                className="flexlink sharebtn"
                type="button"
                onClick={() => open("share")}
                title="Compartir escenario"
                aria-label="Compartir escenario"
              >
                <Glyph name="share" />
                <span>Compartir</span>
              </button>
            </div>
          </div>
          <div className="guide">
            <h3>Un contrato, dos respuestas.</h3>
            <p>
              Desde{" "}
              <button type="button" onClick={() => setAmount(law.crossing)}>
                {money(law.crossing)}
              </button>{" "}
              y antes de{" "}
              <button type="button" onClick={() => setAmount(table.crossing)}>
                {money(table.crossing)}
              </button>
              , cambiar el tope cambia el resultado.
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
              {differs ? `Cambiar al ${view === "4" ? "8" : "4"} %` : "Explorar la franja"}{" "}
              <Glyph name={differs ? "compare" : "next"} />
            </button>
          </div>
        </section>
      </main>
      <dialog
        closedby="any"
        ref={dialog}
        aria-labelledby="modal-title"
        onClose={() => setSheet(null)}
      >
        <div className="row modalhead">
          <div className="eyebrow" id="modal-title">
            {sheet ? titles[sheet] : ""}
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
