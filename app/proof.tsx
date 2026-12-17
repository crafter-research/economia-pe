import { Fragment } from "react";
import { cents, compare, money, type Scenario, UIT } from "../lib/model";
import receipt from "../public/verificacion.json";
import { Glyph } from "./glyph";

const highlight =
  /\b(theorem|def|by|constructor|intro|rintro|exact|omega|simp|only|refine|rw|unfold|have|Nat|Prop|\d+|\w+_\w+)\b/g;
export function Lean({ code }: { code: string }) {
  const tokens = code.split(highlight);
  let offset = 0;
  return (
    <pre>
      <code>
        {tokens.map((t, i) => {
          const key = `${offset}-${i % 2}`;
          offset += t.length;
          if (i % 2 === 0) return <Fragment key={key}>{t}</Fragment>;
          if (/^\d+$/.test(t)) return <span key={key}>{t}</span>;
          if (t.includes("_") || t === "Nat" || t === "Prop") return <i key={key}>{t}</i>;
          return <b key={key}>{t}</b>;
        })}
      </code>
    </pre>
  );
}

export function Proof({ scenario, code }: { scenario: Scenario; code: string }) {
  const { contract, view } = scenario,
    { law, table, differs } = compare(contract);
  const r = view === "8" ? law : table;
  const selected = differs
    ? code.slice(0, code.indexOf("theorem intervalos")).trim()
    : view === "4"
      ? code.slice(code.indexOf("def enDominio"), code.indexOf("def admiteLey")).trim()
      : code.split("\n\n")[0];
  return (
    <section className="copy">
      <h2>{differs ? "¿Cuándo cambia la respuesta?" : `El cruce está en ${money(r.crossing)}`}</h2>
      <p>
        {differs
          ? "Solo desde S/ 68,750 y antes de S/ 137,500 hay una multa que cumple el piso y el tope del 8 %, pero ninguna que cumpla también la tabla del reglamento."
          : `En el intervalo del simulador existe una multa compatible con el mínimo y el tope del ${r.rate} % si y solo si el contrato es de ${money(r.crossing)} o más. Dividimos S/ 5,500 entre ${r.rate / 100} para hallar el cruce.`}
      </p>
      <p className="spec">
        {differs
          ? `${money(contract)} está dentro de esa franja. El mínimo es ${cents(UIT)}. El 8 % da ${cents(law.cap)} y el 4 % da ${cents(table.cap)}.`
          : `Contrato de ${money(contract)}: ${cents(UIT)} ${r.gap > 0 ? ">" : r.gap === 0 ? "=" : "<"} ${cents(r.cap)}. ${r.compatible ? "Una UIT satisface ambos límites." : "No hay montos compatibles."}`}
      </p>
      <div className="meta">
        <Glyph name="check" />
        Teorema verificado con Lean {receipt.toolchain}
      </div>
      <Lean code={selected} />
      <p>
        <b>En este escenario:</b> <code>c = {contract * 100}</code> céntimos. El mínimo es de 550000
        céntimos y <code>m</code> representa una posible multa. La prueba no determina qué norma
        prevalece.
      </p>
      <details>
        <summary>Ver el archivo completo ({receipt.names.length} teoremas)</summary>
        <Lean code={code} />
      </details>
      <p>
        Al compilar, cotejamos con Lean los {receipt.checks.toLocaleString("en-US")} topes de las{" "}
        {receipt.amounts} posiciones. La interfaz calcula en tu navegador, no ejecuta Lean.
      </p>
      <div className="links">
        <a href="/Multas.lean" download>
          Descargar Multas.lean
        </a>
        <a href="/verificacion.json" download>
          Registro y SHA-256
        </a>
      </div>
    </section>
  );
}

export function Method() {
  return (
    <section className="copy">
      <h2>Del expediente a la prueba</h2>
      <h3>1. Fijamos los supuestos</h3>
      <p>
        En este caso, la oferta adjudicada a una micro o pequeña empresa (MYPE) y el contrato fueron
        de S/ 60,000. Mantenemos ambos montos iguales al simular valores desde S/ 45,000 hasta S/
        175,000 en pasos de S/ 250. Una unidad impositiva tributaria (UIT) vale S/ 5,500 en 2026.
      </p>
      <h3>2. Comparamos dos cálculos</h3>
      <p>
        <b>Ley:</b> exigimos a la vez el piso de una UIT y el tope del 8 % de la oferta económica
        del artículo 89 de la Ley 32069. <b>Con reglamento:</b> añadimos la fila de 1 % a 4 % que
        cita la Sala, según el artículo 364.6 del D. S. 009-2025-EF. No extendemos esa fila a otras
        infracciones.
      </p>
      <p>
        La curva muestra qué porcentaje del contrato representa una UIT. A la izquierda de cada
        cruce supera el tope. En el cruce hay una única multa compatible. A la derecha hay varias.
      </p>
      <h3>3. Separamos el modelo de la decisión</h3>
      <p>
        Lean comprueba propiedades del cálculo en céntimos. Redondeamos los porcentajes solo para
        mostrarlos. No modelamos vigencia, prelación, gradualidad ni descuentos. La resolución
        documenta un caso, no una fórmula general para sancionar.
      </p>
      <p>
        Este ejercicio de economía formal no es asesoría legal. Adapta pruebas del laboratorio de{" "}
        <i>leyes-pe</i>.
      </p>
      <a href="https://arxiv.org/abs/2612.23709" target="_blank" rel="noopener noreferrer">
        Referencia metodológica: FormalEcon ↗
      </a>
    </section>
  );
}
