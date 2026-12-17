"use client";

import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import {
  BREAKEVEN_BP,
  evaluate,
  LIMIT_BP,
  MAX,
  MIN,
  money,
  original,
  parseScenario,
  permalink,
  rate,
  type Scenario,
  STEP,
  signed,
  soles,
} from "../../lib/pensiones";
import { Glyph } from "../glyph";
import { useScrub } from "../use-scrub";
import { queueScenario } from "./links";

const red = "var(--red)";
const green = "var(--green)";
const ink = "var(--ink)";
const paper = "var(--paper)";
const frame = { marginTop: 18, borderTop: "1px solid var(--hair)", paddingTop: 14 };
const content = { padding: "10px 0 0" };
const amountStyle = {
  fontSize: 23,
  fontWeight: 550,
  lineHeight: 1.3,
  letterSpacing: "-0.95px",
  fontVariantNumeric: "tabular-nums",
} as CSSProperties;
const rangeStyle = (position: number) =>
  ({ width: "100%", marginTop: 5, "--pos": `${position}%` }) as CSSProperties;

const axis = (cents: number) => `${cents < 0 ? "−" : ""}${soles(Math.abs(cents) / 100)}`;
const Amount = ({ value }: { value: number }) => (
  <span style={{ whiteSpace: "nowrap" }}>{money(value)}</span>
);

const salaries = [1200, 2000, 3000, 4000, 5000, 6000, 8000, 10000];
const labels = new Set([1200, 3000, 6000, 10000]);

function Bars({ scenario, select }: { scenario: Scenario; select: (salary: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const points = salaries.map((s) => evaluate(s, scenario.prima, scenario.comision));
  const current = evaluate(scenario.sueldo, scenario.prima, scenario.comision);
  const peak = Math.max(1000, ...points.map((p) => Math.abs(p.gap)));
  const limit = Math.ceil(peak / 1000) * 1000;
  const height = 268;
  const left = width < 430 ? 56 : 62;
  const right = 12;
  const top = 26;
  const bottom = 36;
  const plot = width - left - right;
  const field = height - top - bottom;
  const mid = top + field / 2;
  const bar = Math.min(26, plot / (salaries.length * 1.6));
  const pad = bar / 2 + 4;
  const x = (s: number) => left + pad + ((plot - 2 * pad) * (s - MIN)) / (MAX - MIN);
  const y = (cents: number) => mid - (field / 2) * (cents / limit);
  function choose(e: PointerEvent<HTMLDivElement>) {
    const start = e.currentTarget.getBoundingClientRect().left + left + pad;
    const relative = Math.min(1, Math.max(0, (e.clientX - start) / (plot - 2 * pad)));
    const salary = MIN + STEP * Math.round((relative * (MAX - MIN)) / STEP);
    if (salary !== scenario.sueldo) select(salary);
  }
  const dot = x(scenario.sueldo);
  const edge = dot > width - 96 ? "end" : dot < left + 64 ? "start" : "middle";
  const tone = current.gap > 0 ? red : current.gap < 0 ? green : ink;
  const scrub = useScrub(choose);
  return (
    <figure className="chart">
      <figcaption className="legend">
        <span className="key" style={{ "--series": tone } as CSSProperties}>
          AFP − ONP por mes
        </span>
        <span>
          {current.gap === 0
            ? "Mismo descuento"
            : current.gap > 0
              ? "La ONP descuenta menos"
              : "La AFP descuenta menos"}
        </span>
      </figcaption>
      <div
        ref={ref}
        className="payplot"
        role="presentation"
        style={{ position: "relative", height, marginTop: 6 }}
        {...scrub}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Diferencia mensual entre AFP y ONP con un sueldo de ${soles(scenario.sueldo)}: ${signed(current.gap)}.`}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            overflow: "visible",
          }}
        >
          <title>Diferencia mensual entre AFP y ONP</title>
          {[limit, 0, -limit].map((v) => (
            <g key={v}>
              <path
                d={`M${left} ${y(v)} H${width - right}`}
                stroke={v ? "var(--grid)" : ink}
                strokeWidth={v ? 1 : 1.2}
                strokeDasharray={v ? "2 4" : undefined}
              />
              <text
                x={left - 8}
                y={y(v) + 4}
                textAnchor="end"
                fill="var(--muted)"
                fontSize="11"
                fontFamily="var(--mono)"
              >
                {axis(v)}
              </text>
            </g>
          ))}
          {points.map((p, i) => {
            const size = Math.abs(y(p.gap) - mid);
            return (
              <rect
                key={p.sueldo}
                className="pay-bar"
                style={
                  {
                    "--bar-delay": `${i * 32}ms`,
                    transformOrigin: p.gap < 0 ? "center top" : "center bottom",
                  } as CSSProperties
                }
                x={x(p.sueldo) - bar / 2}
                y={p.gap < 0 ? mid : mid - Math.max(size, 1)}
                width={bar}
                height={Math.max(size, 1)}
                rx="2"
                fill={p.gap > 0 ? red : green}
                opacity={p.gap === 0 ? 0.35 : 0.82}
              />
            );
          })}
          {salaries
            .filter((s) => labels.has(s))
            .map((s) => (
              <text
                key={s}
                x={x(s)}
                y={height - 14}
                textAnchor="middle"
                fill="var(--muted)"
                fontSize="11"
                fontFamily="var(--mono)"
              >
                {s / 1000} mil
              </text>
            ))}
          <path
            d={`M${dot} ${top} V${height - bottom}`}
            stroke={ink}
            strokeDasharray="3 4"
            opacity=".45"
          />
          <circle cx={dot} cy={y(current.gap)} r="5" fill={tone} stroke={paper} strokeWidth="2" />
          <text
            x={dot}
            y={current.gap > 0 ? y(current.gap) - 12 : y(current.gap) + 20}
            textAnchor={edge}
            className="pointText"
            fontSize="14"
            fontWeight="600"
            fill={tone}
          >
            {signed(current.gap)}
          </text>
        </svg>
      </div>
      <div className="row chartfoot">
        <span>
          ONP <b style={{ whiteSpace: "nowrap" }}>{money(current.onp)}</b>
        </span>
        <span>
          AFP <b style={{ whiteSpace: "nowrap" }}>{money(current.afp)}</b>
        </span>
      </div>
    </figure>
  );
}

export function Pensiones({ initial }: { initial: Record<string, string> }) {
  const [scenario, setScenario] = useState(() => parseScenario(new URLSearchParams(initial)));
  const touched = useRef(false);
  const { sueldo, prima, comision } = scenario;
  const result = evaluate(sueldo, prima, comision);

  useEffect(() => {
    const restore = () => {
      touched.current = false;
      setScenario(parseScenario(new URLSearchParams(window.location.search)));
    };
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => {
    if (!touched.current) return;
    const target = new URL(permalink(scenario), window.location.href);
    return queueScenario(target);
  }, [scenario]);

  const change = (patch: Partial<Scenario>) => {
    touched.current = true;
    setScenario((value) => ({ ...value, ...patch }));
  };
  const split = (total: number) => {
    const next = Math.min(LIMIT_BP, Math.ceil(total / 2));
    change({ prima: next, comision: total - next });
  };
  const target = result.distance < 0 ? 290 : 310;
  const per10 = sueldo / 10;

  return (
    <section className="lab" id="simulador" aria-labelledby="question">
      <div className="labgrid">
        <div className="controls">
          <div className="eyebrow caseLabel">
            Caso 03 <span>Planilla y pensiones</span>
          </div>
          <h2 id="question">
            ¿Cuánto te descuentan <em>cada mes?</em>
          </h2>
          <div className="row">
            <label htmlFor="sueldo" className="field">
              Sueldo bruto mensual
            </label>
            <output htmlFor="sueldo" style={amountStyle}>
              {soles(sueldo)}
            </output>
          </div>
          <input
            type="range"
            className="range"
            id="sueldo"
            name="sueldo"
            min={MIN}
            max={MAX}
            step={STEP}
            value={sueldo}
            aria-valuetext={soles(sueldo)}
            style={rangeStyle((100 * (sueldo - MIN)) / (MAX - MIN))}
            onChange={(e) => change({ sueldo: e.currentTarget.valueAsNumber })}
          />
          <div className="row ticks" aria-hidden="true">
            <span>{soles(MIN)}</span>
            <span>{soles(MAX)}</span>
          </div>
          <fieldset>
            <legend className="field">Tasas de ejemplo para la AFP</legend>
            <div className="row">
              <label htmlFor="prima" className="field">
                Prima de seguro
              </label>
              <output className="rate" htmlFor="prima">
                {rate(prima)}
              </output>
            </div>
            <input
              type="range"
              className="range"
              id="prima"
              name="prima"
              min={0}
              max={LIMIT_BP}
              step={1}
              value={prima}
              aria-valuetext={rate(prima)}
              style={rangeStyle((100 * prima) / LIMIT_BP)}
              onChange={(e) => change({ prima: e.currentTarget.valueAsNumber })}
            />
            <div className="row ticks" aria-hidden="true">
              <span>0 %</span>
              <span>{rate(LIMIT_BP)}</span>
            </div>
            <div className="row">
              <label htmlFor="comision" className="field">
                Comisión por flujo
              </label>
              <output className="rate" htmlFor="comision">
                {rate(comision)}
              </output>
            </div>
            <input
              type="range"
              className="range"
              id="comision"
              name="comision"
              min={0}
              max={LIMIT_BP}
              step={1}
              value={comision}
              aria-valuetext={rate(comision)}
              style={rangeStyle((100 * comision) / LIMIT_BP)}
              onChange={(e) => change({ comision: e.currentTarget.valueAsNumber })}
            />
            <div className="row ticks" aria-hidden="true">
              <span>0 %</span>
              <span>{rate(LIMIT_BP)}</span>
            </div>
          </fieldset>
          <p className="ticks">
            AFP: 10 % + {rate(prima + comision)} = {rate(1000 + prima + comision)} · ONP:{" "}
            {rate(1300)}
          </p>
          <div className="row actions">
            <button type="button" className="flexlink" onClick={() => change(original)}>
              <Glyph name="reset" />
              Supuestos base
            </button>
            <button type="button" className="preset" onClick={() => split(BREAKEVEN_BP)}>
              Igualar descuentos
            </button>
          </div>
        </div>
        <Bars scenario={scenario} select={(sueldo) => change({ sueldo })} />
      </div>
      <div className={`verdict ${result.cheaper === "afp" ? "ok" : ""}`}>
        <div key={result.cheaper} className="sign">
          <Glyph name={result.cheaper === "empate" ? "equal" : "difference"} />
        </div>
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>
            {result.cheaper === "empate" ? (
              <>
                ONP y AFP descuentan <Amount value={result.onp} />.
              </>
            ) : result.cheaper === "afp" ? (
              <>
                La AFP descuenta <Amount value={result.afp} />; la ONP,{" "}
                <Amount value={result.onp} />.
              </>
            ) : (
              <>
                La ONP descuenta <Amount value={result.onp} />; la AFP,{" "}
                <Amount value={result.afp} />.
              </>
            )}
          </strong>
          <p>
            {result.cheaper === "empate" ? (
              <>
                Prima y comisión suman {rate(result.total)}: 10 % + {rate(result.total)} = 13 %. El
                cruce se alcanza exactamente.
              </>
            ) : (
              <>
                Con estas tasas, la AFP descuenta <Amount value={Math.abs(result.gap)} />{" "}
                {result.cheaper === "afp" ? "menos" : "más"} al mes (
                <Amount value={Math.abs(result.annual)} /> en 12 meses iguales) que la ONP.
              </>
            )}
          </p>
        </div>
      </div>
      <div className="guide">
        <h3>¿Qué pasa al pasar del 3 %?</h3>
        <p>
          La ONP descuenta 13 %. La AFP parte de 10 % y suma {rate(prima + comision)} en
          componentes.
          {result.cheaper === "empate" ? (
            " Ambas descuentan lo mismo."
          ) : (
            <>
              {" "}
              La AFP descuenta <Amount value={Math.abs(result.gap)} />{" "}
              {result.cheaper === "afp" ? "menos" : "más"} al mes.
            </>
          )}
        </p>
        <button className="flip flexlink" type="button" onClick={() => split(target)}>
          Cruzar a {rate(target)} <Glyph name="compare" />
        </button>
      </div>
      <details style={frame}>
        <summary>Sensibilidad</summary>
        <div className="copy" style={content}>
          <p>
            Cada 0.10 puntos porcentuales de prima o comisión suman{" "}
            <b style={{ whiteSpace: "nowrap" }}>{money(per10)}</b> al mes y{" "}
            <b style={{ whiteSpace: "nowrap" }}>{money(per10 * 12)}</b> al año con un sueldo de{" "}
            {soles(sueldo)}.
          </p>
          <p>
            Con prima y comisión por un total de {rate(BREAKEVEN_BP)}, ambos descuentos son del 13
            %. En tu escenario suman {result.total} pb,{" "}
            {result.distance > 0
              ? `${result.distance} pb por debajo del cruce.`
              : result.distance < 0
                ? `${-result.distance} pb por encima del cruce.`
                : "el cruce exacto."}
          </p>
          <p>
            Ejemplo de cambio de signo: con 290 pb la AFP descuenta menos; con 310 pb la ONP
            descuenta menos.
          </p>
        </div>
      </details>
      <details style={frame}>
        <summary>Supuestos y alcance</summary>
        <div className="copy" style={content}>
          <p>
            <b>Componentes.</b> ONP: 13 % del sueldo bruto. AFP: 10 % al fondo, más prima de seguro
            y comisión por flujo en puntos base (1 pb = 0.01 pp). Suponemos sueldo bruto asegurable,
            sin gratificaciones, bonos ni topes; el total AFP se redondea una vez, en céntimos.
          </p>
          <p>
            <b>Alcance.</b> Mide la salida mensual de planilla. No incluye renta, Essalud, CTS ni
            aportes del empleador, y no proyecta pensiones ni recomienda afiliación.
          </p>
        </div>
      </details>
    </section>
  );
}
