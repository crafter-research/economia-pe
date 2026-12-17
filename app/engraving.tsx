"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Case } from "../lib/catalog";

const ink = "var(--engraving)";
const paper = "var(--paper)";
const lines = {
  multas: { d: "M61 31C124 124 171 167 248 205S439 278 680 295", start: 0.225 },
  renta: { d: "M61 54H130V104H280V156H430V196H538V266H680", start: 0.304 },
  pensiones: { d: "M61 275L680 44", start: 0.46 },
  canon: { d: "M61 293H123V266H278V202H526V92H680V30", start: 0.533 },
} as const;

export function Engraving({ id }: { id: Case }) {
  const path = useRef<SVGPathElement>(null);
  const cursor = useRef<SVGGElement>(null);
  const { d, start } = lines[id];
  useEffect(() => {
    const line = path.current,
      marker = cursor.current;
    const scene = line?.ownerSVGElement;
    if (!line || !marker || !scene) return;
    const trace = line;
    const length = trace.getTotalLength();
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let position: number = start,
      goal: number = start,
      frame = 0,
      last = 0;
    const place = () => {
      const p = line.getPointAtLength(position * length);
      marker.setAttribute("transform", `translate(${p.x} ${p.y})`);
      marker.setAttribute("visibility", "visible");
    };
    function tick(now: number) {
      const elapsed = last ? Math.min(60, now - last) : 16;
      last = now;
      position += (goal - position) * (1 - Math.exp(-elapsed / 75));
      if (Math.abs(goal - position) < 0.00025) position = goal;
      place();
      frame = position === goal ? 0 : requestAnimationFrame(tick);
    }
    function target(next: number) {
      goal = next;
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    }
    function move(event: PointerEvent) {
      if (media.matches || event.pointerType === "touch") return;
      const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 720;
      let low = 0,
        high = 1;
      for (let i = 0; i < 10; i++) {
        const mid = (low + high) / 2;
        if (trace.getPointAtLength(mid * length).x < x) low = mid;
        else high = mid;
      }
      target(Math.max(0.025, Math.min(0.975, low)));
    }
    const leave = () => target(start);
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      position = goal = start;
      place();
    };
    place();
    media.addEventListener("change", stop);
    scene.addEventListener("pointermove", move);
    scene.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", stop);
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerleave", leave);
    };
  }, [start]);
  return (
    <div className="landscape" aria-hidden="true">
      <div className="print">
        <div className="sun" />
        <Image
          unoptimized
          preload
          alt=""
          id="andes"
          src="/cordillera.webp"
          width={1440}
          height={696}
        />
        <svg viewBox="0 0 720 348" fill="none" className="tracing" aria-hidden="true">
          <defs>
            <clipPath id="ink-window">
              <rect className="reveal" width="720" height="348" />
            </clipPath>
            <clipPath id="guides">
              <rect x="47" y="20" width="634" height="292" />
            </clipPath>
          </defs>
          <g clipPath="url(#ink-window)" strokeLinejoin="round" strokeLinecap="round">
            {id === "pensiones" ? (
              <path d="M61 51 680 306" stroke={paper} strokeWidth="3.7" />
            ) : null}
            {id === "pensiones" ? (
              <path
                d="M61 51 680 306"
                stroke="var(--ink)"
                strokeDasharray="5 5"
                strokeWidth="1.6"
              />
            ) : null}
            <path d={d} stroke={paper} strokeWidth="5.3" />
            <path d={d} stroke={ink} strokeWidth="2.35" ref={path} />
          </g>
          <g clipPath="url(#guides)">
            <g ref={cursor} visibility="hidden">
              <g className="hairlines">
                <path d="M-720 0H0V348" stroke="var(--ink)" strokeDasharray="3 4" />
                <circle r="9" fill={paper} />
                <circle r="6" stroke={ink} strokeWidth="3" fill={paper} />
              </g>
            </g>
          </g>
          <text
            className="function-label"
            x={id === "multas" ? 85 : 60}
            y={id === "multas" ? 45 : id === "renta" ? 40 : 322}
            fontFamily="Georgia,serif"
            fontSize="18"
            fontStyle="italic"
            fill="var(--ink)"
          >
            f (x)
          </text>
        </svg>
      </div>
    </div>
  );
}
