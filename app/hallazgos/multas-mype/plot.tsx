import { cents, cross, money, UIT } from "../../../lib/model";
import styles from "./finding.module.css";

export function ThresholdPlot() {
  return (
    <figure className={styles.plot}>
      <svg viewBox="0 0 560 350" role="img" aria-labelledby="chart-label">
        <title id="chart-label">
          {`El 8 % de la oferta alcanza una UIT de ${cents(UIT)} justo en ${money(cross(8))}. Antes no hay un monto que cumpla ambas condiciones.`}
        </title>
        <defs>
          <pattern id="grid" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="var(--axis)" opacity=".55" />
          </pattern>
          <pattern
            id="conflict"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(33)"
          >
            <path d="M1 0V7" stroke="var(--red)" strokeWidth="1.4" />
          </pattern>
          <pattern id="possible" width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 1H6" stroke="var(--green)" strokeWidth="1.3" />
          </pattern>
        </defs>
        <rect width="560" height="304" fill="url(#grid)" />
        <g fill="none" stroke="var(--grid)">
          <path d="M14 42H546M14 98H546M14 210H546M14 266H546M56 14V294M168 14V294M280 14V294M392 14V294M504 14V294" />
        </g>
        <g className={styles.areas}>
          <path d="M28 154H280L28 280Z" fill="var(--accent-fill)" />
          <path d="M28 154H280L28 280Z" fill="url(#conflict)" />
          <path d="M280 154H532V28Z" fill="var(--positive-fill)" />
          <path d="M280 154H532V28Z" fill="url(#possible)" />
        </g>
        <g fill="none" strokeWidth="2.5">
          <path d="M18 154H542" stroke="var(--ink)" />
          <path d="M18 285L542 23" stroke="var(--red)" className={styles.slope} />
          <path d="M280 154V301" stroke="var(--ink)" strokeDasharray="3 5" strokeWidth="1.4" />
          <path d="M18 296H544m-7 -5 7 5 -7 5" stroke="var(--axis)" strokeWidth="1.5" />
        </g>
        <g fontSize="18" fill="var(--ink)">
          <text x="26" y="98" className={styles.annotation}>
            Mínimo · 1 UIT
          </text>
          <text x="25" y="138" fontSize="38" className={styles.numeral}>
            {cents(UIT)}
          </text>
          <text
            fill="var(--red)"
            transform="translate(327 114) rotate(-26.565)"
            className={styles.annotation}
          >
            Tope · 8 % de la oferta
          </text>
          <text x="280" y="331" textAnchor="middle" fontSize="33" className={styles.numeral}>
            {money(cross(8))}
          </text>
          <text x="536" y="325" textAnchor="end" className={styles.annotation}>
            Oferta
          </text>
        </g>
        <g className={styles.point}>
          <circle
            cx="280"
            cy="154"
            r="19"
            fill="var(--paper)"
            stroke="var(--red)"
            strokeOpacity=".3"
          />
          <circle cx="280" cy="154" r="9" fill="var(--paper)" stroke="var(--red)" strokeWidth="4" />
        </g>
      </svg>
      <figcaption>
        <span>Sin solución</span>
        <span>Con solución</span>
      </figcaption>
    </figure>
  );
}
