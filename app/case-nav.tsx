"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { type Case, cases, pathOf } from "../lib/catalog";
import { reports } from "../lib/report";
import { Glyph } from "./glyph";

export function Cases({ id, en = false }: { id: Case; en?: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const panel = menu.current;
    if (!panel) return;
    const close = (event: Event) => {
      if (panel.open && !panel.contains(event.target as Node)) panel.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (panel.open && event.key === "Escape") {
        panel.open = false;
        panel.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);
  return (
    <details ref={menu} className="case-index">
      <summary>
        {en ? "Cases" : "Casos"}
        <Glyph name="chevron" />
      </summary>
      <div className="index-panel">
        {cases.map((key, i) => (
          <Link
            key={key}
            href={key === id ? "#inicio" : pathOf(key, en)}
            aria-current={key === id ? "page" : undefined}
            onClick={() => {
              if (menu.current) menu.current.open = false;
            }}
            transitionTypes={[i > cases.indexOf(id) ? "next-case" : "prev-case"]}
          >
            <span>0{i + 1}</span>
            {en ? reports[key].sectionEn : reports[key].section}
            <Glyph name={key === id ? "check" : "next"} />
          </Link>
        ))}
      </div>
    </details>
  );
}
