"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { findingPath, homePath, pathOf } from "../lib/catalog";
import { isAdded, legacyCase, type oneSol } from "../lib/edition";
import { cents, money } from "../lib/renta";
import { keepFigures } from "../lib/report";
import styles from "./edition.module.css";
import { Glyph } from "./glyph";

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener("edition:change", notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener("edition:change", notify);
  };
}
const current = () => isAdded(window.location.search);
const initial = () => false;
function useAdded() {
  return useSyncExternalStore(subscribe, current, initial);
}

export function EditionLanguage({ en, short = false }: { en: boolean; short?: boolean }) {
  const added = useAdded();
  const label = en ? "Laboratorio en español" : "Lab in English";
  return (
    <Link
      className={short ? "lang" : undefined}
      href={homePath(!en) + (added ? "?sol=1" : "")}
      aria-label={label}
      lang={en ? "es-PE" : "en"}
    >
      {short ? (en ? "ES" : "EN") : label}
    </Link>
  );
}

function Result({
  letter,
  label,
  question,
  basis,
  value,
  added,
  answer,
  detail,
  href,
  link,
}: {
  letter: string;
  label: string;
  question: string;
  basis: string;
  value: number;
  added: boolean;
  answer: string;
  detail: string;
  href: string;
  link: string;
}) {
  return (
    <article className={styles.result}>
      <div className={`eyebrow ${styles.topic}`}>
        <span>{letter}</span>
        {label}
      </div>
      <h2>{question}</h2>
      <div className={styles.values}>
        <span>{basis}</span>
        <span>
          {added && (
            <>
              <span className={styles.previous}>{money(value)}</span>
              <Glyph name="next" />
            </>
          )}
          <strong>{money(value + Number(added))}</strong>
        </span>
      </div>
      <div key={answer} className={styles.answer}>
        <b>{keepFigures(answer)}</b>
        <p>{keepFigures(detail)}</p>
      </div>
      <Link className={`flexlink ${styles.read}`} href={href}>
        {link}
        <Glyph name="next" />
      </Link>
    </article>
  );
}

export function OneSol({
  en,
  examples,
  children,
}: {
  en: boolean;
  examples: typeof oneSol;
  children: ReactNode;
}) {
  const added = useAdded();
  const controls = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function forward() {
      const { hash, search } = window.location;
      const path = legacyCase(hash, en);
      if (path) window.location.replace(`${path}${search}${hash}`);
    }
    forward();
    window.addEventListener("hashchange", forward);
    return () => window.removeEventListener("hashchange", forward);
  }, [en]);

  function toggle() {
    const url = new URL(window.location.href);
    if (added) url.searchParams.delete("sol");
    else url.searchParams.set("sol", "1");
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event("edition:change"));
    requestAnimationFrame(() => {
      if (!controls.current || !results.current) return;
      const room = controls.current.getBoundingClientRect().top - 16;
      const overflow = results.current.getBoundingClientRect().bottom - window.innerHeight;
      if (overflow <= 0 || room <= 0) return;
      window.scrollBy({
        top: window.matchMedia("(max-width: 740px)").matches ? room : Math.min(room, overflow + 24),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
  }

  const { base, net, newNet, taxChange, before, after, floor } = examples;
  const difference = newNet - net;
  const fine = money(floor / 100);
  const selected = added ? after : before;
  return (
    <section id="experimento" aria-labelledby="headline" data-added={added} className={styles.lab}>
      <div className={styles.cover}>
        {children}
        <div ref={controls} className={styles.controls}>
          <button
            type="button"
            onClick={toggle}
            aria-controls="pares"
            aria-describedby="hint"
            className={`flexlink ${styles.change}`}
          >
            <Glyph name={added ? "reset" : "plus"} />
            {added ? (en ? "Undo change" : "Restar un sol") : en ? "Add one sol" : "Sumar un sol"}
          </button>
          <span id="hint">{en ? "Two hypothetical examples" : "Dos ejemplos hipotéticos"}</span>
        </div>
      </div>
      <div id="pares" ref={results} className={styles.pair}>
        <Result
          letter="A"
          label={en ? "Income tax" : "Impuesto a la renta"}
          question={
            en ? "Does a higher bracket leave you with less?" : "¿Subir de tramo te deja con menos?"
          }
          basis={en ? "Annual taxable income" : "Renta anual imponible"}
          value={base}
          added={added}
          answer={added ? `+${difference} céntimos` : cents(net)}
          detail={
            added
              ? en
                ? `You keep ${cents(newNet)}. Only the extra sol is taxed at the new rate: ${taxChange} céntimos.`
                : `Quedan ${cents(newNet)}. Solo el sol adicional paga la nueva tasa: ${taxChange} céntimos de impuesto.`
              : en
                ? "That’s what remains after this tax. The next sol enters the 14% bracket instead of 8%."
                : "Es lo que queda tras este impuesto. El siguiente sol ya tributa al 14 % en vez del 8 %."
          }
          href={pathOf("renta", en)}
          link={en ? "See the calculation" : "Ver cómo se calcula"}
        />
        <Result
          letter="B"
          label={en ? "Small business fines" : "Multas a pequeñas empresas"}
          question={en ? "Which fine meets both limits?" : "¿Qué multa cumple los dos límites?"}
          basis={en ? "Public bid" : "Oferta al Estado"}
          value={before.soles}
          added={added}
          answer={added ? `${en ? "Only" : "Solo"} ${fine}` : en ? "None" : "Ninguna"}
          detail={
            added
              ? en
                ? `The 8% ceiling rises by ${after.cap - before.cap} céntimos to ${cents(selected.cap)}. It now matches the minimum.`
                : `El tope del 8 % sube ${after.cap - before.cap} céntimos, hasta ${cents(selected.cap)}. Ahora coincide con el mínimo.`
              : en
                ? `The minimum is ${fine}, but 8% of the bid is ${cents(selected.cap)}. That’s ${floor - selected.cap} céntimos short.`
                : `El mínimo es ${fine}, pero el tope del 8 % de la oferta es ${cents(selected.cap)}. Faltan ${floor - selected.cap} céntimos.`
          }
          href={en ? pathOf("multas", true) : `${findingPath}?oferta=${selected.soles}`}
          link={en ? "Read the case" : "Explorar el hallazgo"}
        />
      </div>
      <span className={styles.announcement} role="status" aria-atomic="true">
        {added
          ? en
            ? `Net income rises by ${difference} céntimos. Only a ${fine} fine fits.`
            : `Quedan ${difference} céntimos más. Solo una multa de ${fine} cumple ambos límites.`
          : en
            ? `Net income is ${cents(net)}. No fine meets both conditions.`
            : `Quedan ${cents(net)}. Ninguna multa cumple los dos límites.`}
      </span>
    </section>
  );
}
