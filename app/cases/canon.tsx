"use client";

import { type CSSProperties, memo, useEffect, useState } from "react";
import {
  canonLink,
  formatCents,
  formatSoles,
  MAX,
  MIN,
  PRESETS,
  parseCanon,
  readAmount,
  reparto,
  STEPS,
  sliderToSoles,
  solesToSlider,
  totalCents,
} from "../../lib/canon";
import { queueScenario } from "./links";

const POOLS = [
  {
    rate: 10,
    name: "Municipalidades distritales",
    scope: "del distrito o distritos de extracción",
  },
  { rate: 25, name: "Municipalidades de la provincia", scope: "de la provincia productora" },
  { rate: 40, name: "Gobiernos locales", scope: "del departamento productor" },
  { rate: 25, name: "Gobierno regional", scope: "del departamento productor" },
] as const;

const CELLS = Array.from({ length: 100 }, (_, i) => ({
  id: `cell-${i}`,
  pool: i < 10 ? 0 : i < 35 ? 1 : i < 75 ? 2 : 3,
}));

const Allocation = memo(function Allocation({ focus }: { focus: number | null }) {
  return (
    <div className="canon-grid" aria-hidden="true">
      {CELLS.map((cell, i) => (
        <span
          key={cell.id}
          style={{ "--wave": `${(Math.floor(i / 10) + (i % 10)) * 18}ms` } as CSSProperties}
          className={`canon-cell p${cell.pool}${focus !== null && focus !== cell.pool ? " dim" : ""}`}
        />
      ))}
    </div>
  );
});

export function Canon({ initial }: { initial: Record<string, string> }) {
  const start = parseCanon(initial.canon);
  const [soles, setSoles] = useState(start);
  const [draft, setDraft] = useState(String(start));
  const [position, setPosition] = useState(() => solesToSlider(start));
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const shares = reparto(soles);
  const total = totalCents(soles);
  const focus = hovered ?? pinned;
  const fill = `${(position / STEPS) * 100}%`;
  const rangeStyle = { "--pos": fill } as CSSProperties;

  useEffect(() => {
    const restore = () => {
      const amount = parseCanon(
        new URLSearchParams(window.location.search).get("canon") ?? undefined,
      );
      setSoles(amount);
      setDraft(String(amount));
      setPosition(solesToSlider(amount));
      setHovered(null);
      setPinned(null);
    };
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    const amount = parseCanon(initial.canon);
    setSoles(amount);
    setDraft(String(amount));
    setPosition(solesToSlider(amount));
  }, [initial.canon]);

  useEffect(() => {
    if (parseCanon(new URLSearchParams(location.search).get("canon")) === soles) return;
    return queueScenario(new URL(canonLink(window.location.href, soles)));
  }, [soles]);

  const apply = (amount: number) => {
    setSoles(amount);
    setDraft(String(amount));
    setPosition(solesToSlider(amount));
  };

  const slide = (next: number) => {
    const amount = sliderToSoles(next);
    setPosition(next);
    setSoles(amount);
    setDraft(String(amount));
  };

  const type = (value: string) => {
    setDraft(value);
    const amount = readAmount(value);
    if (amount === null) return;
    setSoles(amount);
    setPosition(solesToSlider(amount));
  };

  const settle = () => {
    const amount = readAmount(draft);
    if (amount === null) setDraft(String(soles));
    else apply(amount);
  };

  const toggle = (index: number) => {
    const next = pinned === index ? null : index;
    setPinned(next);
    setHovered(next === null ? null : index);
  };

  return (
    <>
      <style>{styles}</style>
      <section className="lab" id="simulador" aria-labelledby="canon-title">
        <div className="labgrid">
          <div className="controls">
            <div className="eyebrow caseLabel">
              Caso 04 <span>Canon minero</span>
            </div>
            <h2 id="canon-title">
              ¿A quién llega <em>cada sol?</em>
            </h2>
            <div className="row canon-amount">
              <label htmlFor="canon-range" className="field">
                Canon minero
              </label>
              <output htmlFor="canon-range">{formatCents(total)}</output>
            </div>
            <input
              className="range"
              id="canon-range"
              name="canon-range"
              type="range"
              min={0}
              max={STEPS}
              step={1}
              value={position}
              style={rangeStyle}
              aria-valuetext={`${formatCents(total)} de canon minero`}
              onKeyDown={(event) => {
                const key = event.key;
                if (!["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown"].includes(key)) return;
                event.preventDefault();
                const d = key === "ArrowRight" || key === "ArrowUp" ? 1 : -1;
                apply(Math.max(MIN, Math.min(MAX, soles + d)));
              }}
              onChange={(event) => slide(event.currentTarget.valueAsNumber)}
            />
            <div className="row ticks" aria-hidden="true">
              <span>{formatSoles(MIN)}</span>
              <span>{formatSoles(1000)}</span>
              <span>{formatSoles(MAX)}</span>
            </div>
            <div className="row canon-exact">
              <label htmlFor="canon-exact" className="field">
                Monto exacto
              </label>
              <span className="canon-entry">
                <span aria-hidden="true">S/</span>
                <input
                  id="canon-exact"
                  name="canon"
                  type="text"
                  inputMode="numeric"
                  maxLength={7}
                  autoComplete="off"
                  spellCheck={false}
                  value={draft}
                  onChange={(event) => type(event.currentTarget.value)}
                  onBlur={settle}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") event.currentTarget.blur();
                  }}
                  aria-describedby="canon-exact-hint"
                />
              </span>
            </div>
            <p className="canon-hint" id="canon-exact-hint">
              Soles enteros, de 1 a 1,000,000. El monto ya es canon: no es el impuesto a la renta ni
              la regalía minera.
            </p>
            <fieldset className="canon-presets" aria-label="Montos frecuentes">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={soles === preset}
                  onClick={() => apply(preset)}
                >
                  {formatSoles(preset)}
                </button>
              ))}
            </fieldset>
          </div>
          <div className="chart">
            <div className="canon-chart-head">
              <div className="eyebrow">Reparto de primer nivel</div>
              <div className="canon-total">100 %</div>
            </div>
            <p className="canon-lede">Cada cuadrado representa el 1 % del canon.</p>
            <div className="canon-viz">
              <Allocation focus={focus} />
              <ol className="canon-pools" aria-label="Bolsas del canon y montos">
                {POOLS.map((pool, index) => (
                  <li key={pool.name}>
                    <button
                      type="button"
                      className={`canon-pool p${index}`}
                      aria-pressed={pinned === index}
                      onMouseEnter={() => setHovered(index)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(index)}
                      onBlur={() => setHovered(null)}
                      onClick={() => toggle(index)}
                    >
                      <span className="canon-dot" aria-hidden="true" />
                      <span className="canon-pool-name">
                        <b>{pool.rate} %</b>
                        <span>{pool.name}</span>
                        <small>{pool.scope}</small>
                      </span>
                      <span className="canon-pool-amount">{formatCents(shares[index])}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <p className="canon-caption">
              {focus === null ? (
                <>
                  Cada cuadrado vale <b>{formatCents(total / 100)}</b>. Elige un grupo para ver su
                  parte.
                </>
              ) : (
                <>
                  <b>{POOLS[focus].rate} de 100 cuadrados</b> · {POOLS[focus].name}:{" "}
                  {formatCents(shares[focus])}.
                </>
              )}
            </p>
          </div>
        </div>
        <div className="verdict">
          <div className="sign" aria-hidden="true">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v9h9a9 9 0 1 1-9-9Z" />
            </svg>
          </div>
          <div role="status" aria-live="polite" aria-atomic="true">
            <strong>Cada sol se parte en 10, 25, 40 y 25 céntimos.</strong>
            <p>
              Con {formatCents(total)}: {formatCents(shares[0])} al distrito,{" "}
              {formatCents(shares[1])} a la provincia, {formatCents(shares[2])} al departamento y{" "}
              {formatCents(shares[3])} a la región.
            </p>
          </div>
        </div>
        <p className="canon-caveat">
          Son bolsas de primer nivel, antes de transferencias posteriores, y no beneficiarios
          exclusivos: un mismo municipio puede recibir de más de una bolsa. No se predice qué
          municipalidad recibe cada monto ni se calcula la distribución secundaria entre municipios.
          Fuente:{" "}
          <a
            href="https://mapainversiones.minem.gob.pe/ComoFunciona/FAQ"
            target="_blank"
            rel="noopener noreferrer"
          >
            MINEM, preguntas frecuentes
          </a>
          .
        </p>
      </section>
    </>
  );
}

const styles = `
#simulador .canon-amount {
  margin-top: 20px;
  align-items: baseline;
}
#simulador .canon-amount output {
  font: 550 23px / 1.3 var(--sans);
  letter-spacing: -0.95px;
  font-variant-numeric: tabular-nums;
}
#simulador .canon-exact {
  margin-top: 16px;
  align-items: center;
}
#simulador .canon-entry {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 9px;
  border: 1px solid var(--hair);
  border-radius: 7px;
  background: var(--raised);
}
#simulador .canon-entry:focus-within {
  border-color: var(--red);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--red) 10%, transparent);
}
#simulador .canon-entry span {
  color: var(--muted);
  font: 12px var(--mono);
}
#simulador .canon-entry input {
  width: 104px;
  border: 0;

  background: transparent;
  color: var(--ink);
  cursor: text;
  font: 550 16px var(--sans);
  font-variant-numeric: tabular-nums;
  text-align: right;
}
#simulador .canon-hint {
  max-width: 42ch;
  margin-top: 7px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.45;
}
#simulador .canon-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 13px;
}
#simulador .canon-presets button {
  min-height: 36px;
  padding: 6px 11px;
  border: 1px solid var(--hair);
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 12px;
  font-weight: 550;
  line-height: 1.2;
  white-space: nowrap;
}
#simulador .canon-presets button:hover {
  border-color: var(--ink);
  color: var(--ink);
}
#simulador .canon-presets button[aria-pressed="true"] {
  border-color: var(--red);
  background: var(--accent-fill);
  color: var(--red);
}
#simulador .canon-chart-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
#simulador .canon-total {
  color: var(--muted);
  font: 500 11px var(--mono);
  letter-spacing: 0.08em;
}
#simulador .canon-lede {
  max-width: 46ch;
  margin: 6px 0 15px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.45;
}
#simulador .canon-viz {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: 24px;
  align-items: start;
}
#simulador .canon-grid {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  grid-template-rows: repeat(10, minmax(0, 1fr));
  gap: 4px;
  width: 100%;
  max-width: 320px;
  aspect-ratio: 1;
  padding: 10px;
  border: 1px solid var(--hair);
  border-radius: 9px;
  background: var(--panel);
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--ink) 4%, transparent);
}
#simulador .p0 {
  --c: var(--canon-district);
  --t: var(--canon-district-label);
}
#simulador .p1 {
  --c: var(--red);
  --t: var(--red);
}
#simulador .p2 {
  --c: var(--canon-local);
  --t: var(--canon-label);
}
#simulador .p3 {
  --c: var(--canon-region);
  --t: var(--canon-region);
}
#simulador .canon-cell {
  border-radius: 2px;
  background: var(--c);

}
#simulador .canon-cell.dim {
  opacity: 0.2;
}
#simulador .canon-pools {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}
#simulador .canon-pool {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 8px;
  border: 0;
  border-bottom: 1px solid var(--hair);
  border-radius: 6px;
  background: transparent;
  color: var(--ink);
  text-align: left;
}
#simulador .canon-pools li:last-child .canon-pool {
  border-bottom: 0;
}
#simulador .canon-pool:hover,
#simulador .canon-pool:focus-visible,
#simulador .canon-pool[aria-pressed="true"] {
  background: var(--hover);
  color: var(--ink);
}
#simulador .canon-pool:focus-visible {
  outline-offset: -2px;
}
#simulador .canon-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: var(--c);
}
#simulador .canon-pool-name {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
#simulador .canon-pool-name b {
  color: var(--t);
  font: 500 20px / 1 var(--serif);
  letter-spacing: -0.4px;
}
#simulador .canon-pool-name span {
  font-size: 13px;
  font-weight: 550;
  line-height: 1.25;
  text-wrap: pretty;
}
#simulador .canon-pool-name small {
  color: var(--muted);
  font-size: 11.5px;
  line-height: 1.3;
  text-wrap: pretty;
}
#simulador .canon-pool-amount {
  color: var(--ink);
  font: 12px var(--mono);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
#simulador .canon-caption {
  max-width: 70ch;
  margin-top: 13px;
  padding-top: 11px;
  border-top: 1px solid var(--hair);
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}
#simulador .canon-caption b {
  color: var(--ink);
  font-weight: 600;
}
#simulador .canon-caveat {
  max-width: 80ch;
  margin: 14px 0 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.55;
}
#simulador .canon-caveat a {
  color: var(--red);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}
@media (max-width: 1090px) {
  #simulador .canon-viz {
    gap: 18px;
  }
  #simulador .canon-pool {
    gap: 8px;
    padding: 9px 6px;
  }
  #simulador .canon-pool-amount {
    font-size: 11px;
  }
}
@media (max-width: 820px) {
  #simulador .canon-viz {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    gap: 22px;
  }
  #simulador .canon-grid {
    max-width: 300px;
  }
}
@media (max-width: 630px) {
  #simulador .canon-viz {
    grid-template-columns: 1fr;
    gap: 18px;
  }
  #simulador .canon-grid {
    max-width: 290px;
    margin-inline: auto;
  }
  #simulador .canon-pool {
    padding: 10px 8px;
  }
  #simulador .canon-caption {
    margin-top: 0;
  }
}
@media (max-width: 380px) {
  #simulador .canon-grid {
    max-width: 250px;
  }
  #simulador .canon-pool-name b {
    font-size: 18px;
  }
  #simulador .canon-pool-amount {
    font-size: 10.5px;
  }
}
`;
