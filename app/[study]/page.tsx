import Image from "next/image";
import { notFound } from "next/navigation";
import { type Case, corpus } from "../../lib/catalog";
import { checkedSource } from "../../lib/checked";
import { metadataFor } from "../../lib/metadata";
import { Canon } from "../cases/canon";
import { Pensiones } from "../cases/pensiones";
import { Renta } from "../cases/renta";
import { ShareLink } from "../cases/share-link";
import { Cases, Footer, Header, Schema, Sources } from "../library";
import { Lean } from "../proof";

const studies = { renta: Renta, pensiones: Pensiones, canon: Canon } as const;
const context = {
  renta:
    "Usamos una UIT de S/ 5,500 y la base anual después de deducciones. Los cinco tramos terminan en 5, 20, 35 y 45 UIT, más el exceso. Solo gravamos cada tramo a su tasa. No estimamos retenciones, créditos ni beneficios que puedas perder al superar un límite.",
  pensiones:
    "Comparamos un aporte ONP del 13 % con un aporte AFP del 10 % más prima y comisión sobre el sueldo. Los valores editables son supuestos, no tarifas actualizadas. Suponemos que toda la remuneración es asegurable. No incluimos la comisión sobre saldo ni el rendimiento del fondo.",
  canon:
    "Partimos del monto ya destinado al canon minero, no del total del impuesto a la renta. Los gobiernos locales de una zona productora pueden participar en varios grupos. No calculamos índices por municipio ni las transferencias posteriores a instituciones educativas.",
};
function resolve(study: string): Exclude<Case, "multas"> {
  if (study === "renta" || study === "pensiones" || study === "canon") return study;
  notFound();
}
type Params = { params: Promise<{ study: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(studies).map((study) => ({ study }));
}
export async function generateMetadata({ params }: Params) {
  return metadataFor(resolve((await params).study));
}
export default async function Page({
  params,
  searchParams,
}: Params & { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const id = resolve((await params).study);
  const c = corpus[id],
    Lab = studies[id];
  const [query, proof] = await Promise.all([searchParams, checkedSource(c.file)]);
  const initial: Record<string, string> = {};
  for (const key of ["base", "sueldo", "prima", "comision", "canon"]) {
    const value = query[key];
    if (typeof value === "string" && /^\d{1,7}$/.test(value)) initial[key] = value;
  }
  return (
    <>
      <Schema id={id} />
      <Header id={id} />
      <main className="wrap study">
        <section className="hero">
          <div className="title">
            <div className="eyebrow">
              <span className="flag" />
              Laboratorio de economía formal
            </div>
            <h1>{c.title}</h1>
            <p>{c.summary}</p>
          </div>
          <div className="landscape" aria-hidden="true">
            <Image
              unoptimized
              preload
              alt=""
              id="andes"
              src="/andes.webp"
              width={1440}
              height={696}
            />
          </div>
        </section>
        <Cases id={id} />
        <Lab initial={initial} />
        <div id="pruebas" className="studyDetails">
          <div className="row">
            <a href={`/${c.file}.lean`} download>
              Descargar {c.file}.lean
            </a>
            <ShareLink />
          </div>
          <details>
            <summary>Ver prueba en Lean 4 · {proof.names.length} teoremas</summary>
            <p>
              El archivo demuestra propiedades del modelo. No prueba la interpretación de la norma
              ni el código de la interfaz. <a href="/pruebas.json">Registro de verificación ↗</a>
            </p>
            <Lean code={proof.source} />
          </details>
        </div>
        <section className="source">
          <article>
            <h3>¿Qué supone el cálculo?</h3>
            <p>{context[id]}</p>
            <p>Ejercicio educativo. No sustituye asesoría profesional.</p>
          </article>
          <Sources id={id} />
        </section>
      </main>
      <Footer id={id} />
    </>
  );
}
