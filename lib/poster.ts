import { bands, cents, compare, money, percentage, type Scenario, UIT } from "./model";

import { isRecord } from "./report";

export async function poster(canvas: HTMLCanvasElement, scenario: Scenario) {
  const { contract, view } = scenario;
  const real = isRecord(scenario);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No hay lienzo");
  const [andes, mark] = await Promise.all(
    ["/andes.webp", "/icon.svg"].map(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }),
  );
  const { law, table, differs } = compare(contract);
  const dark = "#1c201e",
    red = "#bb3024",
    muted = "#545c54",
    paper = "#faf9f5",
    green = "#14644f";
  const text = (s: string, x: number, y: number, font: string, color = dark, max = 1080) => {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.fillText(s, x, y, max);
  };
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  rect(0, 0, 1200, 840, paper);
  ctx.drawImage(mark, 56, 42, 43, 43);
  text("economia-pe", 115, 76, "bold 34px Arial");
  ctx.textAlign = "right";
  text("CRAFTER RESEARCH   /   PERÚ 2026", 1144, 72, "21px monospace", muted, 470);
  ctx.textAlign = "left";
  rect(56, 108, 1088, 1, dark);
  ctx.drawImage(andes, 614, 120, 545, 263);
  text(
    real ? "01   /   MULTA MYPE   ·   EXPEDIENTE REAL" : "01   /   MULTA MYPE   ·   SIMULACIÓN",
    56,
    165,
    "20px monospace",
    red,
  );
  text(`Oferta y contrato: ${money(contract)}`, 54, 241, "45px Times New Roman", dark, 560);
  text(`Una UIT pesa ${percentage(contract)}.`, 54, 307, "italic 58px Times New Roman", red, 554);
  text(`Mínimo de una UIT: ${cents(UIT)}`, 57, 362, "26px Arial", muted);
  rect(56, 405, 1088, 1, dark);
  const max = Math.max(UIT, law.cap) * 1.1;
  const scale = (n: number) => (n / max) * 424;
  for (const [i, rate] of bands.entries()) {
    const r = rate === 8 ? law : table,
      active = String(rate) === view;
    const top = 434 + i * 84,
      accent = r.compatible ? green : red;
    if (active) rect(56, top + 4, 5, 43, red);
    text(
      rate === 8 ? "Oferta · 8 %" : "Contrato · 4 %",
      76,
      top + 34,
      `${active ? "bold " : ""}25px Arial`,
      dark,
      276,
    );
    rect(377, top + 15, 424, 19, "#e8e6de");
    rect(377, top + 15, scale(r.cap), 19, accent);
    rect(377 + scale(UIT) - 1, top + 4, 3, 42, dark);
    text(cents(r.cap), 835, top + 34, "bold 25px Arial", dark);
    text(
      r.gap === 0 ? "Igual" : r.compatible ? "Cabe" : "No cabe",
      1020,
      top + 34,
      "bold 26px Arial",
      accent,
    );
  }
  const headline = differs
    ? "Una UIT cabe con el 8 %, pero no con el 4 %."
    : law.compatible
      ? "Una UIT cabe bajo los dos topes."
      : "Una UIT supera los dos topes.";
  text(
    real ? "Una UIT supera en S/ 700 al 8 % de la oferta." : headline,
    56,
    642,
    "47px Times New Roman",
    dark,
  );
  rect(56, 682, 1088, 1, dark);
  text(
    real
      ? "La Sala aplicó el mínimo de una UIT. No consta cuánto se pagó."
      : "Modelo aritmético. No determina qué regla prevalece ni predice una sanción.",
    56,
    730,
    "25px Arial",
    dark,
  );
  text(
    "Caso real: multa de S/ 5,500 sobre S/ 60,000. Res. 09595-2026-TCP-S5, pp. 1, 21, 23 y 26.",
    56,
    783,
    "20px monospace",
    muted,
  );
}
