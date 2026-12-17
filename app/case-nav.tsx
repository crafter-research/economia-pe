"use client";

import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { type Case, cases, corpus, pathOf } from "../lib/catalog";

const miniatures = {
  multas: (
    <>
      <path d="M2 3C6 14 14 19 32 21" />
      <path d="M2 14H32" strokeDasharray="2 3" opacity=".55" />
      <circle cx="10" cy="14" r="2.4" />
    </>
  ),
  renta: (
    <>
      <path d="M1 4H9V9H17V13H25V20H33" />
      <circle cx="17" cy="13" r="2.4" />
    </>
  ),
  pensiones: (
    <>
      <path d="M2 20 32 3M2 4L32 19" />
      <circle cx="17" cy="11.5" r="2.6" />
    </>
  ),
  canon: (
    <>
      <path d="M2 5H32M2 12H32M2 19H32" opacity=".35" />
      <path strokeWidth="3.5" d="M2 5H11M2 12H27M2 19H18" />
    </>
  ),
};
export function Cases({ id, en = false }: { id: Case; en?: boolean }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const anchor = sentinel.current;
    if (!anchor) return;
    const observer = new IntersectionObserver(
      ([entry]) => setPinned(entry.boundingClientRect.top <= 80),
      { rootMargin: "-80px 0px 0px 0px" },
    );
    observer.observe(anchor);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div aria-hidden="true" ref={sentinel} className="case-anchor" />
      <nav className="caseNav" aria-label={en ? "Cases" : "Casos"}>
        {cases.map((key, i) => {
          const active = id === key;
          const name = en
            ? ["Procurement", "Income tax", "AFP and ONP", "Mining canon"][i]
            : corpus[key].name;
          const short = en
            ? ["Fines", "Tax", "Pensions", "Canon"][i]
            : ["Multas", "Renta", "AFP y ONP", "Canon"][i];
          return (
            <Link
              key={key}
              href={active ? "#simulador" : `${pathOf(key, en)}${pinned ? "#simulador" : ""}`}
              aria-label={name}
              aria-current={active ? "page" : undefined}
              transitionTypes={[i > cases.indexOf(id) ? "next-case" : "prev-case"]}
            >
              <svg
                viewBox="0 0 34 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {miniatures[key]}
              </svg>
              <span className="caseName">{name}</span>
              <span className="shortName">{short}</span>
              {active ? (
                <ViewTransition name="case-line" share="case-slide" default="none">
                  <span className="activeLine" />
                </ViewTransition>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
