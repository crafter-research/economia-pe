import Link from "next/link";
import { type Case, corpus, pathOf, repo } from "../lib/catalog";
import { graphFor } from "../lib/metadata";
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
    <header>
      <a className="skip" href={en ? "#pruebas" : "#simulador"}>
        {en ? "Skip to proof" : "Ir al simulador"}
      </a>
      <div className="wrap row">
        <Link translate="no" className="brand" href={pathOf("multas", en)}>
          {mark}economia-pe <small>Crafter Research</small>
        </Link>
        <nav aria-label={en ? "Main" : "Principal"}>
          {en ? null : <a href="#simulador">Simulador</a>}
          <a href="#pruebas">{en ? "Proof" : "Prueba"}</a>
          <a href="#fuentes">{en ? "Sources" : "Fuentes"}</a>
          <Link className="lang" href={pathOf(id, !en)}>
            {en ? "ES" : "EN"}
          </Link>
          <ThemeSwitch en={en} />
        </nav>
      </div>
    </header>
  );
}
export function Footer({ id, en = false }: { id: Case; en?: boolean }) {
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
      <Link href={pathOf(id, !en)}>{en ? "Simulador en español" : "Research note in English"}</Link>
    </footer>
  );
}
export function Sources({ id, en = false }: { id: Case; en?: boolean }) {
  const c = corpus[id];
  return (
    <article className="documents" id="fuentes">
      <div className="eyebrow">{en ? "Primary sources" : "Fuentes oficiales"}</div>
      {c.sources.map(([title, url]) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer">
          <b>{title}</b> <span className="page">↗</span>
        </a>
      ))}
    </article>
  );
}
