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
  portada: { line: "M685 108C732 237 815 326 918 387S1114 470 1225 487", x: 918, y: 387 },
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

function graph(id: Case | "portada") {
  const { line, x, y } = plots[id];
  const guide = "guide" in plots[id] ? plots[id].guide : `M666 ${y}H${x}`;
  return `<g fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="${guide} M${x} ${y}V551" stroke="${paper}" stroke-width="4.5" opacity=".75"/>
    <path d="${guide} M${x} ${y}V551" stroke="${ink}" stroke-width="2.3" stroke-dasharray="5 7"/>
    ${id === "portada" ? `<text x="717" y="130" fill="${ink}" font-size="28" font-style="italic" font-family="Times New Roman, Liberation Serif, serif">f (x)</text>` : ""}
    <path d="${line}" stroke="${paper}" stroke-width="10"/>
    <path d="${line}" stroke="${red}" stroke-width="4.5"/>
    <circle cx="${x}" cy="${y}" r="16" fill="${paper}"/>
    <circle cx="${x}" cy="${y}" r="10" fill="${paper}" stroke="${red}" stroke-width="5"/>
  </g>`;
}

type Headline = [string, string, string, string];
const cards: Record<Case | "portada", Headline[]> = {
  portada: [["LABORATORIO DE ECONOMÍA FORMAL", "La economía", "del Perú,", "regla por regla."]],
  multas: [
    ["01   /   MULTAS MYPE", "¿Qué pasa si", "el mínimo", "supera el tope?"],
    ["01   /   PUBLIC PROCUREMENT", "Can a fine’s", "minimum", "exceed its cap?"],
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

async function headline([label, first, second, accent]: Headline) {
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
  const scale = Math.min(1.06, 1160 / info.width);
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
    const image = svg(landscape + graph(id) + (await headline(copy)));
    const { size } = await sharp(image)
      .resize(1200, 630)
      .png({ palette: true, effort: 8, colours: 96, dither: 0 })
      .toFile(path);
    console.log(path, size);
  }
}
