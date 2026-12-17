"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Glyph } from "./glyph";

export function Copy({
  text,
  en = false,
  children,
}: {
  text: string;
  en?: boolean;
  children?: ReactNode;
}) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const dialog = useRef<HTMLDialogElement>(null);
  const label = en ? "Copy with sources" : "Copiar con fuente";
  const preview = en ? "Review text and sources" : "Revisar texto y fuentes";
  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 2100);
    return () => clearTimeout(timer);
  }, [state]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("manual");
      dialog.current?.showModal();
    }
  }
  const action = (
    <button
      type="button"
      className="cite-action flexlink"
      onClick={copy}
      data-copied={state === "copied"}
    >
      <Glyph name={state === "copied" ? "check" : "copy"} />
      <span aria-live="polite">{state === "copied" ? (en ? "Copied" : "Copiado") : label}</span>
    </button>
  );
  const manual =
    state === "manual" ? (
      <label className="manual-copy">
        {en ? "Select and copy the text:" : "Selecciona y copia el texto:"}
        <textarea
          name="citation"
          readOnly
          rows={7}
          value={text}
          onFocus={(e) => e.currentTarget.select()}
        />
      </label>
    ) : null;
  return (
    <div className="citation">
      {action}
      {children ? (
        <>
          <button
            type="button"
            className="cite-preview"
            title={preview}
            aria-label={preview}
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            <Glyph name="chevron" />
          </button>
          <dialog
            className="quote-preview"
            ref={dialog}
            closedby="any"
            aria-label={preview}
            onClose={() => setState("idle")}
          >
            <div className="row modalhead">
              <span className="eyebrow">{en ? "Text and sources" : "Texto y fuentes"}</span>
              <button
                className="close"
                type="button"
                aria-label={en ? "Close" : "Cerrar"}
                onClick={() => dialog.current?.close()}
              >
                <Glyph name="close" />
              </button>
            </div>
            <div className="copy">
              {manual ?? children}
              {action}
            </div>
          </dialog>
        </>
      ) : (
        manual
      )}
    </div>
  );
}
