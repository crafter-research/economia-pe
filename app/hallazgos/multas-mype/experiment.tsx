"use client";

import { useState } from "react";
import { money, UIT } from "../../../lib/model";
import { keepFigures } from "../../../lib/report";
import { offers } from "../../../public/verificacion.json";
import styles from "./finding.module.css";

const labels = ["Un sol menos", "En el límite", "Un sol más"];
const decimals = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const amount = (n: number) => `S/\u00a0${decimals.format(n / 100)}`;

export function Experiment({ initial }: { initial: number }) {
  const [index, setIndex] = useState(initial);
  const { cap, amounts, soles } = offers[index];
  const count = amounts.length;
  const all = offers[2].amounts;
  const explanation =
    count === 0
      ? `Al tope le faltan ${UIT - cap} céntimos para alcanzar el mínimo de ${amount(UIT)}.`
      : count === 1
        ? `El mínimo y el tope coinciden. Solo ${amount(UIT)} cumple ambos límites.`
        : `De ${amount(UIT)} a ${amount(cap)} hay ${cap - UIT} céntimos de diferencia. Al contar ambos extremos hay ${count} importes.`;
  return (
    <section className={styles.experiment} id="experimento" aria-labelledby="experiment-title">
      <div>
        <div className="eyebrow">Experimento · Ofertas hipotéticas</div>
        <h2 id="experiment-title">Un sol cambia la respuesta</h2>
        <p>
          Por cada sol adicional de oferta, el tope sube ocho céntimos. Elige una oferta y mira qué
          multas cumplen ambos límites.
        </p>
        <fieldset className={styles.steps} aria-label="Oferta hipotética">
          {offers.map((item, i) => (
            <label key={item.soles}>
              <input
                type="radio"
                name="offer"
                checked={index === i}
                onChange={() => {
                  setIndex(i);
                  const url = new URL(window.location.href);
                  url.searchParams.set("oferta", String(item.soles));
                  window.history.replaceState(null, "", url);
                }}
                value={item.soles}
              />
              <span>{labels[i]}</span>
              <b>{money(item.soles)}</b>
            </label>
          ))}
        </fieldset>
      </div>
      <div
        className={styles.result}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-none={count === 0}
      >
        <div className={styles.readout}>
          <strong>
            {count} {count === 1 ? "monto posible" : "montos posibles"}
          </strong>
          <span>
            {keepFigures(`8 % de ${money(soles)}`)}
            <b>{amount(cap)}</b>
          </span>
        </div>
        <div className={styles.coins} aria-hidden="true">
          {all.map((m, i) => (
            <div key={m} data-active={amounts.includes(m)}>
              <span style={{ transitionDelay: `${count ? i * 30 : 0}ms` }} />
              <small>{decimals.format(m / 100).slice(-3)}</small>
            </div>
          ))}
        </div>
        <p>{explanation}</p>
      </div>
    </section>
  );
}
