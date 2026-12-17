"use client";
import { useEffect, useState } from "react";
import { Glyph } from "../glyph";
import { scenarioLink } from "./links";
export function ShareLink() {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  async function share() {
    const next = scenarioLink();
    next.hash = "simulador";
    const link = next.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setUrl("");
    } catch {
      setUrl(link);
      setCopied(false);
    }
  }
  return (
    <div className="copyScenario">
      <button
        type="button"
        aria-live="polite"
        data-copied={copied}
        onClick={share}
        className="sharebtn flexlink"
      >
        <Glyph name={copied ? "check" : "link"} />
        {copied ? "Enlace copiado" : "Copiar escenario"}
      </button>
      {url ? (
        <input
          aria-label="Enlace al escenario"
          value={url}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      ) : null}
    </div>
  );
}
