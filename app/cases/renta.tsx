"use client";

import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import {
  cents,
  DEFAULT,
  efectiva,
  MAX,
  marginal,
  money,
  neto,
  parseBase,
  renta,
  tramos,
  UIT,
} from "../../lib/renta";
import { Glyph } from "../glyph";
import { useScrub } from "../use-scrub";
import { queueScenario } from "./links";

const ink = "var(--ink)";
const red = "var(--red)";
const paper = "var(--paper)";
const kept = (tasa: number) => 100 - tasa;
const cortes = [0, 27500, 110000, 192500, 247500, MAX];

function StepChart({ base, onChange }: { base: number; onChange: (n: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ width: w, height: h }, resize] = useState({ width: 620, height: 286 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      resize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const small = w < 440;
  const left = small ? 24 : 32;
  const right = w - (small ? 5 : 9);
  const top = 30;
  const bottom = h - 27;
  const plotWidth = right - left;
  const plotHeight = bottom - top;
  const x = (n: number) => left + (plotWidth * n) / MAX;
  const y = (c: number) => bottom - (plotHeight * c) / 100;
  const rate = marginal(base);
  const dot = y(kept(rate));
  const anchor = x(base) > right - 96 ? "end" : "start";
  const shift = anchor === "end" ? -10 : 10;
  function pick(event: PointerEvent<HTMLDivElement>) {
    const pos =
      (event.clientX - event.currentTarget.getBoundingClientRect().left - left) / plotWidth;
    const next = Math.round(Math.min(1, Math.max(0, pos)) * MAX);
    if (next !== base) onChange(next);
  }
  const scrub = useScrub(pick);
  return (
    <figure className="chart">
      <figcaption className="legend">
        <span className="key">Por sol extra, en céntimos</span>
        <span className="key limit">Tasa marginal</span>
      </figcaption>
      <div id="plot" ref={ref} role="presentation" {...scrub}>
        <svg
          id="chart"
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label={`Con una base de ${money(base)}, cada sol adicional deja ${kept(rate)} céntimos: el impuesto marginal es ${rate} %.`}
        >
          <title>Lo que queda de cada sol adicional, por tramo</title>
          <defs>
            <pattern
              id="rentaHatch"
              width="5"
              height="5"
              patternTransform="rotate(38)"
              patternUnits="userSpaceOnUse"
            >
              <path d="M0 0V5" stroke={ink} strokeWidth="1.2" opacity=".38" />
            </pattern>
          </defs>
          <g fill="var(--muted)" fontFamily="var(--mono)" fontSize={small ? 10 : 11}>
            {[0, 70, 100].map((n) => (
              <g key={n}>
                <path
                  d={`M${left} ${y(n)} H${right}`}
                  stroke={n === 70 ? ink : n ? "var(--grid)" : "var(--axis)"}
                  strokeDasharray={n === 70 ? "4 4" : n ? "2 3" : undefined}
                />
                <text x={left - 5} y={y(n) + 4} textAnchor="end">
                  {n}
                </text>
              </g>
            ))}
          </g>
          {tramos.map((tramo, i) => {
            const from = x(tramo.desde);
            const width = Math.max(0, x(tramo.hasta) - from);
            const alto = kept(tramo.tasa);
            const active = base >= tramo.desde && (base < tramo.hasta || i === tramos.length - 1);
            return (
              <g key={tramo.etiqueta} className="tax-band" opacity={active ? 1 : 0.86}>
                <rect
                  x={from + 0.6}
                  y={top}
                  width={Math.max(0, width - 1.2)}
                  height={plotHeight}
                  fill={i % 2 ? "var(--surface)" : "var(--panel)"}
                />
                <rect
                  x={from + 0.6}
                  y={y(100)}
                  width={Math.max(0, width - 1.2)}
                  height={Math.max(0, y(alto) - y(100))}
                  fill="url(#rentaHatch)"
                />
                <rect
                  x={from + 0.6}
                  y={y(alto)}
                  width={Math.max(0, width - 1.2)}
                  height={Math.max(0, bottom - y(alto))}
                  className="tax-fill"
                  style={{ animationDelay: `${i * 40}ms` }}
                  fill={red}
                  opacity={active ? 0.16 : 0.08}
                />
                <path
                  d={`M${from + 0.6} ${y(alto)} H${from + width - 0.6}`}
                  stroke={red}
                  strokeWidth={active ? 2.4 : 1.4}
                />
                {width > 26 ? (
                  <text
                    x={from + width / 2}
                    y={y(alto / 2) + 4}
                    textAnchor="middle"
                    fill={ink}
                    fontFamily="var(--serif)"
                    fontSize={small ? 15 : width > 90 ? 19 : 17}
                    fontWeight={600}
                  >
                    {alto}
                  </text>
                ) : null}
                <text
                  x={from + width / 2}
                  y={top - 10}
                  textAnchor="middle"
                  fill={red}
                  fontFamily="var(--mono)"
                  fontSize={small ? 10 : 11}
                >
                  {tramo.tasa} %
                </text>
              </g>
            );
          })}
          <g fill="var(--muted)" fontFamily="var(--mono)" fontSize={small ? 9.5 : 10.5}>
            {cortes.map((corte, i) => (
              <text
                key={corte}
                x={x(corte)}
                y={bottom + 17}
                textAnchor={i === 0 ? "start" : i === cortes.length - 1 ? "end" : "middle"}
              >
                {corte === 0 ? "0" : `${corte / UIT} UIT`}
              </text>
            ))}
          </g>
          <path
            d={`M${x(base)} ${top} V${bottom}`}
            stroke={ink}
            strokeWidth={1.2}
            strokeDasharray="3 4"
            opacity=".65"
          />
          <circle
            cx={x(base)}
            cy={dot}
            r={9}
            fill="color-mix(in srgb, var(--red) 14%, transparent)"
          />
          <circle cx={x(base)} cy={dot} r={5} fill={red} stroke={paper} strokeWidth={2} />
          <text
            x={x(base) + shift}
            y={dot + 21}
            className="pointText"
            textAnchor={anchor}
            fill={red}
            fontFamily="var(--sans)"
            fontSize={small ? 12 : 13}
            fontWeight={600}
          >
            {kept(rate)} céntimos
          </text>
        </svg>
      </div>
      <div className="row chartfoot">
        <span>
          Tasa efectiva <b>{efectiva(base).toFixed(2)} %</b>
        </span>
        <span>
          Impuesto anual <b>{cents(renta(base))}</b>
        </span>
      </div>
    </figure>
  );
}

export function Renta({ initial }: { initial: Record<string, string> }) {
  const [base, setBase] = useState(() => parseBase(initial.base));
  const [draft, setDraft] = useState<string | null>(null);
  const interacted = useRef(false);
  useEffect(() => {
    function restore() {
      interacted.current = false;
      const raw = new URLSearchParams(window.location.search).get("base") ?? undefined;
      setDraft(null);
      setBase(parseBase(raw));
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => {
    if (!interacted.current) return;
    const url = new URL(window.location.href);
    url.searchParams.set("base", String(base));
    return queueScenario(url);
  }, [base]);
  const change = (next: number) => {
    interacted.current = true;
    setDraft(null);
    setBase(Math.min(MAX, Math.max(0, Math.round(next))));
  };
  const rate = marginal(base);
  const left = kept(rate);
  const salto = base < MAX ? base + 1 : MAX;
  const tope = base === MAX;
  return (
    <section className="lab" id="simulador" aria-labelledby="renta-question">
      <div className="labgrid">
        <div className="controls">
          <div className="eyebrow caseLabel">
            Caso 02 <span>Renta de trabajo · 2026</span>
          </div>
          <h2 id="renta-question">
            ¿Cuánto te queda <em>del siguiente sol?</em>
          </h2>
          <div className="row">
            <label htmlFor="base" className="field">
              Base imponible anual
            </label>
            <label className="baseEditor" htmlFor="base-exacta">
              <span aria-hidden="true">S/</span>
              <input
                id="base-exacta"
                name="base-exacta"
                inputMode="numeric"
                type="text"
                autoComplete="off"
                aria-label="Base imponible anual en soles"
                value={draft ?? base.toLocaleString("en-US")}
                onChange={(e) => {
                  const value = e.currentTarget.value.replaceAll(",", "");
                  if (!/^\d{0,6}$/.test(value)) return;
                  if (value !== "" && Number(value) <= MAX) change(Number(value));
                  setDraft(value);
                }}
                onFocus={(e) => {
                  setDraft(String(base));
                  e.currentTarget.select();
                }}
                onBlur={() => setDraft(null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
                }}
                aria-invalid={draft !== null && Number(draft) > MAX}
                aria-describedby="base-note"
              />
              <Glyph name="pencil" />
            </label>
          </div>
          <input
            type="range"
            className="range"
            min={0}
            max={MAX}
            step={1}
            id="base"
            name="base"
            value={base}
            style={
              {
                width: "100%",
                margin: "9px 0 0",
                "--pos": `${(100 * base) / MAX}%`,
              } as CSSProperties
            }
            aria-valuetext={`${money(base)} de base imponible`}
            onChange={(e) => change(e.currentTarget.valueAsNumber)}
          />
          <div className="row ticks" aria-hidden="true">
            <span>S/ 0</span>
            <span>{money(MAX)}</span>
          </div>
          <p id="base-note" className="baseNote" role="status">
            {draft !== null && Number(draft) > MAX
              ? `Ingresa hasta ${money(MAX)}. El cálculo sigue en ${money(base)}.`
              : "Usa la base después de deducciones, no tu sueldo bruto. Solo se descuenta este impuesto."}
          </p>
          <div className="row actions">
            <button type="button" onClick={() => change(DEFAULT)}>
              Caso base
            </button>
            <button type="button" className="preset" onClick={() => change(tope ? 247500 : salto)}>
              {tope ? "Ver 45 UIT" : "Ganar un sol más"}
            </button>
            <button type="button" onClick={() => change(tope ? MAX - 1 : MAX)}>
              {tope ? "Restar S/ 1" : "Ir al máximo"}
            </button>
          </div>
          <fieldset>
            <legend className="field">Límite y tasa del siguiente sol</legend>
            <div className="choices">
              {[27500, 110000, 192500, 247500].map((n) => (
                <label key={n}>
                  <input
                    type="radio"
                    name="cruce"
                    value={n}
                    checked={base === n}
                    onChange={() => change(n)}
                  />
                  <span>
                    {n / UIT} UIT <b>{marginal(n)} %</b>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <StepChart base={base} onChange={change} />
      </div>
      <div className="verdict ok">
        <div className="sign" key={rate}>
          <Glyph name="check" />
        </div>
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>
            {tope ? "En este tramo, cada sol extra deja " : "Un sol más te deja "}
            <span>{left} céntimos</span>
          </strong>
          <p>
            {tope
              ? `La base llega a 60 UIT (${money(MAX)}). Ni en el tramo de 30 % un sol adicional resta: pagas 30 céntimos y conservas ${left}.`
              : `Con una base de ${money(base)}, tu tasa efectiva es ${efectiva(base).toFixed(2)} %. Si la base sube a ${money(salto)}, el impuesto aumenta ${rate} céntimos y el neto pasa de ${cents(neto(base))} a ${cents(neto(salto))}.`}
          </p>
        </div>
      </div>
      <div className="guide">
        <h3>Solo cambia la tasa del excedente.</h3>
        <p>
          Al cruzar cada límite, la tasa nueva se aplica solo al excedente. En 5, 20, 35 y 45 UIT el
          sol siguiente paga 14, 17, 20 y 30 céntimos: quedan 86, 83, 80 y 70. La escala nunca llega
          al 100 %, así que el neto solo sube.
        </p>
        <button
          className="flip flexlink"
          type="button"
          onClick={() => change(base === 27500 ? 27501 : 27500)}
        >
          {base === 27500 ? "Ver el sol que cruza" : "Probar el cruce de 5 UIT"}{" "}
          <Glyph name="next" />
        </button>
      </div>
    </section>
  );
}
