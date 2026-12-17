"use client";
import { useState } from "react";
import { Glyph } from "../glyph";
export function ShareLink() {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  async function share() {
    const next = new URL(window.location.href);
    next.hash = "simulador";
    const link = next.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setUrl("");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setUrl(link);
      setCopied(false);
    }
  }
  return (
    <div className="copyScenario">
      <button type="button" onClick={share} className="sharebtn flexlink">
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
