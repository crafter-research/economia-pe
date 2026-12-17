import { readFile } from "node:fs/promises";
import sharp from "sharp";
import type { Case } from "../lib/catalog";

const paper = "#faf9f5";
const ink = "#1c201e";
const red = "#bb3024";
const svg = (body: string, width = 1200, height = 630) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width * 2}" height="${height * 2}" viewBox="0 0 ${width} ${height}">${body}</svg>`,
  );

const mark = (await readFile("app/icon.svg", "utf8")).replace(
  "<svg ",
  '<svg x="61" y="52" width="46" height="46" ',
);
const mountains = (await sharp("public/cordillera.webp").png().toBuffer()).toString("base64");
const landscape = `<defs>
  <pattern id="grid" width="74" height="74" patternUnits="userSpaceOnUse">
    <path d="M0 74V0H74" fill="none" stroke="${ink}" stroke-opacity=".18" stroke-width="1.5"/>
    <path d="M70 0H78M0 70V78M0 0H4M0 0V4" stroke="${ink}" stroke-opacity=".25"/>
  </pattern>
  <pattern id="lines" width="10" height="5" patternUnits="userSpaceOnUse">
    <rect width="10" height="1.5" fill="${paper}"/>
  </pattern>
  <linearGradient id="light" x2="0" y2="1"><stop stop-color="#d93b28"/><stop offset="1" stop-color="${red}"/></linearGradient>
  <linearGradient id="fade"><stop stop-color="${paper}"/><stop offset=".61" stop-color="${paper}"/><stop offset="1" stop-color="${paper}" stop-opacity="0"/></linearGradient>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${paper}"/><stop offset="1" stop-color="${paper}" stop-opacity="0"/></linearGradient>
  <linearGradient id="rays" x2="0" y2="1"><stop offset=".16" stop-color="white" stop-opacity="0"/><stop offset=".7" stop-color="white"/></linearGradient>
  <linearGradient id="ridge" x2="0" y2="1"><stop offset=".10" stop-color="white" stop-opacity="0"/><stop offset=".15" stop-color="white"/></linearGradient>
  <mask id="engraving"><rect x="426" y="94" width="1100" height="532" fill="url(#ridge)"/></mask>
  <mask id="sun"><circle cx="1010" cy="217" r="149" fill="url(#rays)"/></mask>
</defs>
<rect width="1200" height="630" fill="${paper}"/>
<rect x="440" width="760" height="520" fill="url(#grid)"/>
<rect width="1200" height="130" fill="url(#sky)"/>
<circle cx="1010" cy="217" r="149" fill="url(#light)"/>
<rect x="850" y="60" width="320" height="310" fill="url(#lines)" mask="url(#sun)"/>
<image mask="url(#engraving)" x="426" y="94" width="1100" height="532" xlink:href="data:image/png;base64,${mountains}"/>
<rect x="420" width="371" height="630" fill="url(#fade)"/>`;

const plots = {
  multas: {
    line: "M678 101C717 249 762 326 855 375S1078 441 1220 449",
    x: 855,
    y: 375,
    guide: "M667 375H1200 M667 280H1200",
  },
  renta: { line: "M665 134H741V225H879V298H1017V358H1100V467H1210", x: 1017, y: 358 },
  pensiones: { line: "M690 475L1200 172", x: 934, y: 330, guide: "M668 172L1200 488" },
  canon: { line: "M669 492H710V456H839V366H1045V222H1174V132", x: 839, y: 366 },
};

function graph(id: Case) {
  const { line, x, y } = plots[id];
  const guide = "guide" in plots[id] ? plots[id].guide : `M666 ${y}H${x}`;
  return `<g fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="${guide} M${x} ${y}V551" stroke="${paper}" stroke-width="4.5" opacity=".75"/>
    <path d="${guide} M${x} ${y}V551" stroke="${ink}" stroke-width="2.3" stroke-dasharray="5 7"/>
    <path d="${line}" stroke="${paper}" stroke-width="10"/>
    <path d="${line}" stroke="${red}" stroke-width="4.5"/>
    <circle cx="${x}" cy="${y}" r="16" fill="${paper}"/>
    <circle cx="${x}" cy="${y}" r="10" fill="${paper}" stroke="${red}" stroke-width="5"/>
  </g>`;
}

const scan = (await sharp("public/fuentes/tcp-26.webp").resize(970).png().toBuffer()).toString(
  "base64",
);
const documentCover = `
  <rect width="1200" height="630" fill="${paper}"/>
  <defs>
    <linearGradient id="edge" x2="0" y2="1"><stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/></linearGradient>
    <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1" fill="#c7c6ba"/></pattern>
    <pattern id="hatch" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="1" fill="${paper}"/></pattern>
  </defs>
  <rect x="653" y="60" width="560" height="505" fill="url(#dots)"/>
  <circle cx="1052" cy="186" r="145" fill="${red}"/>
  <circle cx="1052" cy="186" r="145" fill="url(#hatch)"/>
  <g transform="translate(667 143) rotate(4 244 167)"><rect width="502" height="345" rx="4" fill="#edeadf" stroke="#cdc8bb" stroke-width="1.5"/></g>
  <g transform="translate(650 131) rotate(-4 244 167)">
    <rect x="1" y="8" width="505" height="351" fill="#342a16" opacity=".09" rx="6"/>
    <rect width="505" height="351" rx="4" fill="white" stroke="#cbc9bf" stroke-width="1.5"/>
    <image x="10" y="16" width="485" height="313" xlink:href="data:image/png;base64,${scan}"/>
    <rect x="9" y="290" width="488" height="40" fill="url(#edge)"/>
    <path fill="#f5a657" opacity=".36" d="M278 200l65 -1 -2 13 -64 1Z"/>
    <path d="M278 213q30 -2 62 -1" stroke="${red}" stroke-width="1.8"/>
  </g>
  <text x="670" y="537" font-size="17" letter-spacing="1.4" font-family="Menlo,monospace" fill="${ink}">RES. 09595-2026-TCP-S5  ·  P. 26</text>`;

const sol = (await sharp("public/sol.svg").resize(740).png().toBuffer()).toString("base64");
const coinCover = `${landscape}
  <path d="M640 477Q800 528 962 428T1170 226" stroke="${red}" fill="none" stroke-width="2"/>
  <circle cx="640" cy="477" r="5" fill="${paper}" stroke="${red}" stroke-width="2"/>
  <circle cx="1170" cy="226" r="5" fill="${paper}" stroke="${red}" stroke-width="2"/>
  <image x="690" y="134" width="362" height="362" transform="rotate(-12 871 315)" xlink:href="data:image/png;base64,${sol}"/>`;

type Headline = [string, string, string, string];
const cards: Record<Case | "portada" | "simulacion" | "umbral", Headline[]> = {
  portada: [
    ["LABORATORIO DE ECONOMÍA PERUANA", "¿Qué", "cambia por", "un sol?"],
    ["PERUVIAN ECONOMICS LAB", "What", "changes with", "one sol?"],
  ],
  simulacion: [["SIMULACIÓN   /   MULTAS MYPE", "¿Cuándo se", "alcanza el mínimo", "de una UIT?"]],
  umbral: [["HALLAZGO 01   /   MULTAS MYPE", "Cuando la", "multa mínima", "supera el tope"]],
  multas: [
    ["MULTA A UNA MYPE", "¿Por qué S/ 5,500", "si el 8 % daba", "S/ 4,800?"],
    ["PUBLIC PROCUREMENT", "Why S/ 5,500", "when 8% was", "S/ 4,800?"],
  ],
  renta: [
    ["02   /   IMPUESTO A LA RENTA", "¿Ganar más", "puede dejarte", "con menos?"],
    ["02   /   INCOME TAX", "Higher tax", "bracket, lower", "net income?"],
  ],
  pensiones: [
    ["03   /   PENSIONES", "AFP y ONP:", "¿cuándo pagas", "lo mismo?"],
    ["03   /   PAYROLL DEDUCTIONS", "When do AFP", "and ONP take", "the same cut?"],
  ],
  canon: [
    ["04   /   CANON MINERO", "¿Adónde va", "cada sol", "del canon?"],
    ["04   /   MINING CANON", "Where does", "each sol of the", "canon go?"],
  ],
};

async function headline([label, first, second, accent]: Headline, cover: boolean) {
  const lines = [first, second, accent]
    .map(
      (line, i) =>
        `<text x="10" y="${89 + 96 * i}" font-size="${i === 2 ? 105 : 100}" letter-spacing="-4.8" font-family="Times New Roman, Liberation Serif, serif" font-style="${i === 2 ? "italic" : "normal"}" fill="${i === 2 ? red : ink}">${line}</text>`,
    )
    .join("");
  const { info } = await sharp(svg(lines, 1000, 340))
    .trim({ threshold: 2 })
    .png()
    .toBuffer({ resolveWithObject: true });
  const scale = Math.min(1.06, (cover ? 1080 : 1160) / info.width);
  return `${mark}
    <text x="121" y="88" fill="${ink}" font-family="Helvetica Neue, Arial, sans-serif" font-weight="bold" letter-spacing="-1.7" font-size="37">economia-pe</text>
    <path stroke="#c8c8bf" stroke-width="1.5" d="M360 58V93"/>
    <text x="383" y="84" font-family="Helvetica Neue, Arial, sans-serif" font-size="24" fill="#525650" letter-spacing="-.55">Crafter Research</text>
    <g transform="translate(63 ${342 - 166 * scale})" fill="${red}">
      <path d="M0 0H10V20H0ZM20 0H30V20H20Z"/>
      <text x="46" y="17" font-size="20" font-family="Menlo, monospace" letter-spacing="1.3">${label}</text>
    </g>
    <g transform="translate(46 ${342 - 100 * scale}) scale(${scale})">${lines}</g>`;
}

for (const id of Object.keys(cards) as (keyof typeof cards)[]) {
  for (const [index, copy] of cards[id].entries()) {
    const path = `public/og/${id}${index ? "-en" : ""}.png`;
    const art =
      id === "portada"
        ? coinCover
        : id === "multas"
          ? documentCover
          : landscape + graph(id === "simulacion" || id === "umbral" ? "multas" : id);
    const image = svg(art + (await headline(copy, art === documentCover)));
    const { size } = await sharp(image)
      .resize(1200, 630)
      .png({ palette: true, effort: 8, colours: 96, dither: 0 })
      .toFile(path);
    console.log(path, size);
  }
}
