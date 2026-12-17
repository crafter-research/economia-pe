import Link from "next/link";
import { notFound } from "next/navigation";
import { type Case, cases, corpus, pathOf, repo } from "../../../lib/catalog";
import { homeMetadata, metadataFor } from "../../../lib/metadata";
import { Edition } from "../../edition";
import { Footer, Header, Schema, Sources } from "../../library";
import { FurtherReading, Report } from "../../report";

type Params = { params: Promise<{ slug?: string[] }> };
const resolve = (slug?: string[]): Case | null => {
  if (!slug?.length) return null;
  const id = cases.find((key) => key === slug[0]);
  if (slug.length === 1 && id) return id;
  notFound();
};
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ slug: [] }, ...cases.map((id) => ({ slug: [id] }))];
}
export async function generateMetadata({ params }: Params) {
  const id = resolve((await params).slug);
  return id ? metadataFor(id, true) : homeMetadata(true);
}
export default async function Page({ params }: Params) {
  const id = resolve((await params).slug);
  if (!id)
    return (
      <div lang="en">
        <Edition en />
      </div>
    );
  const c = corpus[id];
  return (
    <div lang="en">
      <Schema id={id} en />
      <Header id={id} en />
      <main className="wrap study english">
        <Report id={id} en />
        <section className="source" id="simulador">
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
        <FurtherReading id={id} en />
      </main>
      <Footer id={id} en />
    </div>
  );
}
