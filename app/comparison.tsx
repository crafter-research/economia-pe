import { cents, money, RECORD, type Result, UIT } from "../lib/model";
import { record } from "../lib/report";

export function Comparison({ result }: { result: Result }) {
  const { rate, contract, cap, gap } = result;
  const limit = Math.max(UIT, cap);
  const position = (value: number) => value / limit;
  return (
    <figure
      className="ruler"
      aria-label={`Una UIT: ${cents(UIT)}. El ${rate} % de ${money(contract)}: ${cents(cap)}.`}
    >
      <div className="bar-label">
        <span>Mínimo de una UIT</span>
        <b>{cents(UIT)}</b>
      </div>
      <div className="bar-bed">
        <div className="bar-ink" style={{ transform: `scaleX(${position(UIT)})` }} />
      </div>
      <div className="bar-label">
        <span>
          {rate} % de {money(contract)}
        </span>
        <b>{cents(cap)}</b>
      </div>
      <div className="bar-bed measure">
        <div className="bar-ink" style={{ transform: `scaleX(${position(cap)})` }} />
        {contract !== RECORD && rate === record.rate ? (
          <span
            className="actual-tick"
            style={{ transform: `translateX(${position(record.cap) * 100}%)` }}
          />
        ) : null}
      </div>
      <figcaption>
        {gap !== 0 ? <span className="hatch-key" /> : null}
        {gap === 0 ? "Las dos cantidades coinciden" : `Diferencia: ${cents(Math.abs(gap))}`}
        {contract !== RECORD && rate === record.rate ? (
          <span className="actual-key">8 % de la oferta real: {cents(record.cap)}</span>
        ) : null}
      </figcaption>
    </figure>
  );
}
