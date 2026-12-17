import { useEffect, useRef, useState } from "react";
import { money, permalink, type Scenario } from "../lib/model";
import { isRecord, shareCitation } from "../lib/report";
import { Copy } from "./copy";
import { Glyph } from "./glyph";

export function Share({ scenario }: { scenario: Scenario }) {
  const preview = useRef<HTMLCanvasElement>(null);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [url, setUrl] = useState("");
  useEffect(() => {
    const canvas = preview.current;
    if (!canvas) return;
    setUrl(new URL(permalink(scenario), window.location.origin).href);
    let active = true;
    import("../lib/poster")
      .then(({ poster }) => poster(canvas, scenario))
      .then(() => {
        if (active) setReady(true);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [scenario]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Enlace copiado.");
    } catch {
      setMessage("Selecciona el enlace para copiarlo.");
    }
  }
  function save() {
    preview.current?.toBlob((blob) => {
      if (!blob) {
        setMessage("No se pudo preparar la lámina.");
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `economia-pe-${scenario.contract}-${scenario.view}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
  }
  const local = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/)/.test(url);
  return (
    <section className="copy share">
      <p>
        {isRecord(scenario)
          ? "La Sala impuso S/ 5,500. La diferencia de S/ 700 es un cálculo de economia-pe, no un monto pagado."
          : "Simulación aritmética. La resolución original y el monto impuesto no cambian."}
      </p>
      <canvas
        hidden={failed}
        className="poster"
        width="1200"
        height="840"
        ref={preview}
        role="img"
        aria-label={`Lámina de un contrato de ${money(scenario.contract)} con el tope del ${scenario.view} %`}
      />
      {failed ? <p>No se pudo dibujar la lámina. El enlace conserva tu escenario.</p> : null}
      <div className="share-actions">
        <Copy text={shareCitation(scenario)} />
        <button type="button" disabled={!ready} onClick={save} className="proofbtn flexlink">
          <Glyph name="download" />
          Guardar PNG
        </button>
        <button type="button" className="method flexlink" onClick={copy}>
          <Glyph name="link" />
          Copiar enlace
        </button>
      </div>
      <input
        name="scenario"
        aria-label="Enlace al escenario"
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
      />
      <p role="status">
        {message}{" "}
        {local
          ? "El enlace funciona en esta computadora. Para compartir fuera, envía el PNG."
          : "El enlace abre el mismo monto y el mismo tope."}
      </p>
    </section>
  );
}
