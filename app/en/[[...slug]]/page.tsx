import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type Case, cases, corpus, pathOf, repo } from "../../../lib/catalog";
import { metadataFor } from "../../../lib/metadata";
import { Cases, Footer, Header, Schema, Sources } from "../../library";

type Params = { params: Promise<{ slug?: string[] }> };
const resolve = (slug?: string[]): Case => {
  if (!slug?.length) return "multas";
  if (slug.length === 1 && (slug[0] === "renta" || slug[0] === "pensiones" || slug[0] === "canon"))
    return slug[0];
  notFound();
};
export const dynamicParams = false;
export function generateStaticParams() {
  return cases.map((id) => ({ slug: id === "multas" ? [] : [id] }));
}
export async function generateMetadata({ params }: Params) {
  return metadataFor(resolve((await params).slug), true);
}
export default async function Page({ params }: Params) {
  const id = resolve((await params).slug),
    c = corpus[id];
  return (
    <div lang="en">
      <Schema id={id} en />
      <Header id={id} en />
      <main className="wrap study english">
        <section className="hero">
          <div className="title">
            <div className="eyebrow">
              <span className="flag" />
              Formal economics · Research note
            </div>
            <h1>{c.en}</h1>
            <p>{c.answer}</p>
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
        <Cases id={id} en />
        <section className="source">
          <article>
            <h2>How the calculation works</h2>
            <p>{c.method}</p>
            <h3>What it cannot tell us</h3>
            <p>{c.limit}</p>
            <Link className="proofbtn flexlink" href={`${pathOf(id)}#simulador`}>
              Open simulator in Spanish →
            </Link>
          </article>
          <Sources id={id} en />
        </section>
        <div className="studyDetails" id="pruebas">
          <h3>Reproduce the result</h3>
          <p>
            Download the Lean file and check it with Lean 4.36.0. The formal proofs concern
            mathematical rules, not the interpretation of the underlying laws. The browser uses
            TypeScript.
          </p>
          <div className="row">
            <a href={`/${c.file}.lean`}>{c.file}.lean</a>
            <a href={`${repo}/blob/main/notebooks/peru.ipynb`}>Notebook ↗</a>
            <a href="/pruebas.json">Verification record</a>
          </div>
        </div>
      </main>
      <Footer id={id} en />
    </div>
  );
}
