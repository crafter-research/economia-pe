import { type PointerEvent, useEffect, useRef, useState } from "react";
import {
  bands,
  cents,
  compare,
  cross,
  MAX,
  MIN,
  money,
  percentage,
  RECORD,
  ratio,
  type Scenario,
  STEP,
  UIT,
} from "../lib/model";

const red = "#bb3024",
  paper = "#faf9f5",
  ink = "#1c201e";
const gridLines = [0, 2, 4, 6, 8, 10, 12];
const ticks = [50000, 75000, 100000, 125000, 150000, 175000];
const curvePath = (end: number) =>
  Array.from({ length: 241 }, (_, i) => {
    const v = MIN + ((end - MIN) * i) / 240;
    return `${i ? "L" : "M"}${((v - MIN) / (MAX - MIN)).toFixed(6)} ${((13 - ratio(v)) / 13).toFixed(6)}`;
  }).join(" ");
const fullPath = curvePath(MAX);
const fills = bands.map((rate) => `${curvePath(cross(rate))} L0 ${(13 - rate) / 13} Z`);

type Props = { scenario: Scenario; onChange: (n: number) => void };
export function Chart({ scenario: { contract, view }, onChange }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ width: w, height: h }, resize] = useState({ width: 620, height: 292 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      resize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const small = w < 448,
    left = small ? 29 : 37,
    right = w - (small ? 6 : 16),
    bottom = h - 29,
    top = 21;
  const width = right - left,
    height = bottom - top;
  const x = (n: number) => left + (width * (n - MIN)) / (MAX - MIN),
    y = (p: number) => bottom - (height * p) / 13;
  const { differs } = compare(contract);
  const dot = x(contract),
    cy = y(ratio(contract));
  const toLeft = dot > right - 80;
  const below = bands.some((r) => cy > y(r) && cy - y(r) < 26);
  function pick(event: PointerEvent<HTMLDivElement>) {
    const pos = (event.clientX - event.currentTarget.getBoundingClientRect().left - left) / width;
    const next = MIN + Math.round((Math.min(1, Math.max(0, pos)) * (MAX - MIN)) / STEP) * STEP;
    if (next !== contract) onChange(next);
  }
  return (
    <figure className="chart">
      <figcaption className="legend">
        <span className="key">1 UIT como % del contrato</span>
        <span className="key limit">{`Tope del ${view} %`}</span>
      </figcaption>
      <div
        id="plot"
        ref={ref}
        role="presentation"
        onPointerDown={(e) => {
          if (e.button === 0 && e.isPrimary) {
            e.currentTarget.setPointerCapture(e.pointerId);
            pick(e);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e);
        }}
      >
        <svg
          id="chart"
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label={`Para un contrato de ${money(contract)}, una UIT es el ${percentage(contract)}. El cruce con el 8 % está en S/ 68,750 y con el 4 % en S/ 137,500.`}
        >
          <title>Una UIT como porcentaje del contrato</title>
          <defs>
            <pattern
              id="hatch"
              width="5"
              height="5"
              patternTransform="rotate(38)"
              patternUnits="userSpaceOnUse"
            >
              <path d="M0 0V5" stroke={red} strokeWidth="1.3" opacity=".55" />
            </pattern>
            <clipPath id="deficit">
              <path
                transform={`translate(${left} ${top}) scale(${width} ${height})`}
                d={fills[view === "8" ? 0 : 1]}
              />
            </clipPath>
          </defs>
          <g fill="#5c635e" fontFamily="var(--mono)" fontSize={small ? 10 : 11}>
            {gridLines.map((n) => (
              <g key={n}>
                <path
                  d={`M${left} ${y(n)} H${right}`}
                  stroke={n ? "#d9dad1" : "#adb3aa"}
                  strokeDasharray={n ? "2 3" : undefined}
                />
                {n % 4 === 0 ? (
                  <text x={left - 6} y={y(n) + 4} textAnchor="end">
                    {n}%
                  </text>
                ) : null}
              </g>
            ))}
            {ticks
              .filter((_, i) => !small || i % 2 === 0)
              .map((n) => (
                <g key={n}>
                  <path d={`M${x(n)} ${y(12)} V${bottom}`} stroke="#dedfd7" strokeDasharray="2 3" />
                  <text x={x(n)} y={bottom + 19} textAnchor={n === MAX ? "end" : "middle"}>
                    {small ? `${n / 1000} mil` : n.toLocaleString("en-US")}
                  </text>
                </g>
              ))}
          </g>
          <g transform={`translate(${left} ${top}) scale(${width} ${height})`}>
            <path
              d={fullPath}
              fill="none"
              stroke={red}
              strokeWidth="2.6"
              vectorEffect="non-scaling-stroke"
            />
          </g>
          <rect
            x={left}
            y={top}
            width={width}
            height={height}
            fill="url(#hatch)"
            clipPath="url(#deficit)"
          />
          <g className="strip" opacity={differs ? 1 : 0}>
            <rect
              x={x(cross(8))}
              width={x(cross(4)) - x(cross(8))}
              y={top}
              height={height}
              fill="#ba732012"
            />
            <rect
              x={x(cross(8))}
              width={x(cross(4)) - x(cross(8))}
              y={y(8)}
              height={y(4) - y(8)}
              fill="#bb302411"
            />
          </g>
          {bands.map((r) => {
            const active = String(r) === view;
            return (
              <g key={r} opacity={active ? 1 : 0.34} className="ruleLine">
                <line
                  x1={left}
                  x2={right}
                  y1={y(r)}
                  y2={y(r)}
                  stroke={ink}
                  strokeWidth={active ? 1.55 : 1}
                  strokeDasharray={active ? "6 5" : "2 4"}
                />
                {differs ? (
                  <path
                    d={`M${x(cross(r))} ${y(r)}V${bottom}`}
                    stroke="#986942"
                    strokeDasharray="3 4"
                  />
                ) : null}
                {Math.abs(dot - x(cross(r))) > 10 ? (
                  <circle
                    cx={x(cross(r))}
                    cy={y(r)}
                    r={active ? 4.5 : 3}
                    fill={paper}
                    stroke={ink}
                    strokeWidth={1.6}
                  />
                ) : null}
              </g>
            );
          })}
          {contract >= 82000 ? (
            <g>
              <circle cx={x(RECORD)} cy={y(ratio(RECORD))} r="3" fill={ink} />
              <text
                x={x(RECORD)}
                y={y(ratio(RECORD)) - 11}
                textAnchor="middle"
                className="pointText"
                fontSize={small ? 10 : 12}
                fill={ink}
              >
                Caso real
              </text>
            </g>
          ) : null}
          <path d={`M${dot} ${cy}V${bottom}`} stroke={red} strokeDasharray="3 4" opacity=".65" />
          <circle cx={dot} cy={cy} r="11" fill="#bd2f2522" />
          <circle cx={dot} cy={cy} r="6" fill={red} stroke={paper} strokeWidth="2" />
          <text
            x={dot + (toLeft ? -12 : 12)}
            y={cy + (below ? 23 : -13)}
            textAnchor={toLeft ? "end" : "start"}
            className="pointText"
            fontSize={small ? 15 : 17}
            fontWeight="600"
            letterSpacing="-.5"
            fill={red}
          >
            {percentage(contract)}
          </text>
        </svg>
      </div>
      <div className="row chartfoot">
        <span>
          1 UIT en 2026: <b>{cents(UIT)}</b>
        </span>
        <span>
          Cruce: <b>{money(cross(view === "8" ? 8 : 4))}</b>
        </span>
      </div>
    </figure>
  );
}
