import Link from "next/link";
import type { ReactNode } from "react";
import { type Case, corpus, evidence, homePath, pathOf, repo } from "../lib/catalog";
import { graphFor } from "../lib/metadata";
import { Cases } from "./case-nav";
import { mark } from "./mark";
import { ThemeSwitch } from "./theme-switch";

export function Schema({ id, en = false }: { id: Case; en?: boolean }) {
  return (
    <script type="application/ld+json">
      {JSON.stringify(graphFor(id, en)).replace(/</g, "\\u003c")}
    </script>
  );
}
export function Header({ id, en = false }: { id: Case; en?: boolean }) {
  return (
    <header className="masthead">
      <a className="skip" href="#headline">
        {en ? "Skip to the story" : "Ir al caso"}
      </a>
      <div className="wrap row">
        <Link translate="no" className="brand" href={homePath(en)}>
          {mark}economia-pe <small>Crafter Research</small>
        </Link>
        <nav aria-label={en ? "Main" : "Principal"}>
          <Cases id={id} en={en} />
          <a className="jump" href="#simulador">
            {en ? "Calculation" : "La cuenta"}
          </a>
          <a href="#fuentes">{en ? "Sources" : "Fuentes"}</a>
          <a className="method-link" href="#pruebas">
            {en ? "Method" : "Método"}
          </a>
          <Link className="lang" href={pathOf(id, !en)}>
            {en ? "ES" : "EN"}
          </Link>
          <ThemeSwitch en={en} />
        </nav>
      </div>
    </header>
  );
}
export function Footer({
  id,
  en = false,
  language,
}: {
  id?: Case;
  en?: boolean;
  language?: ReactNode;
}) {
  return (
    <footer className="wrap row">
      <span>
        economia-pe · <a href="https://crafter.ing">Crafter Research</a> ·{" "}
        <a href="https://crafter.run">Crafter Station</a>
      </span>
      <a href="https://www.railly.dev">Railly Hugo</a>
      <a href={repo}>GitHub ↗</a>
      <a href="https://leyes-pe.crafter.ing">leyes-pe ↗</a>
      <a href="/llms.txt">llms.txt</a>
      {id ? (
        <Link href={pathOf(id, !en)}>
          {en ? "Simulador en español" : "Research note in English"}
        </Link>
      ) : (
        language
      )}
    </footer>
  );
}
export function Sources({ id, en = false }: { id: Case; en?: boolean }) {
  const c = corpus[id];
  return (
    <article className="documents" id="fuentes">
      <div className="eyebrow">{en ? "Primary sources" : "Fuentes oficiales"}</div>
      {c.sources.map(([title, url], i) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer">
          <b>{id === "multas" && en ? `${evidence[i].en} · p. ${evidence[i].page}` : title}</b>{" "}
          <span className="page">↗</span>
        </a>
      ))}
    </article>
  );
}
