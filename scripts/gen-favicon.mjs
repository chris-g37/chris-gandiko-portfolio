// Generates the CG monogram favicon from the real Fraunces Black glyph
// outlines (via opentype.js), so the mark matches the brand typeface
// exactly with no runtime font dependency. Re-run after changing the
// design constants below: `node scripts/gen-favicon.mjs`.
import opentype from "opentype.js";
import * as wawoff2 from "wawoff2";
import fs from "node:fs";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";

const ROOT = path.resolve(import.meta.dirname, "..");
const WOFF2 = path.join(
  ROOT,
  "node_modules/@fontsource/fraunces/files/fraunces-latin-900-normal.woff2"
);
const OUT = path.join(ROOT, "public");

const CREAM = "#FAF6EF";
const COFFEE = "#6F4E37";
const VIEWBOX = 512;
const FONT_SIZE = 340;
const TRACKING = -14; // px pulled in between C and G so they read as one mark

const sfnt = await wawoff2.decompress(fs.readFileSync(WOFF2));
const font = opentype.parse(sfnt.buffer.slice(sfnt.byteOffset, sfnt.byteOffset + sfnt.byteLength));

const pathC = font.getPath("C", 0, 0, FONT_SIZE);
const advanceC = font.getAdvanceWidth("C", FONT_SIZE);
const pathG = font.getPath("G", advanceC + TRACKING, 0, FONT_SIZE);

const bboxC = pathC.getBoundingBox();
const bboxG = pathG.getBoundingBox();
const bbox = {
  x1: Math.min(bboxC.x1, bboxG.x1),
  y1: Math.min(bboxC.y1, bboxG.y1),
  x2: Math.max(bboxC.x2, bboxG.x2),
  y2: Math.max(bboxC.y2, bboxG.y2),
};
const cx = bbox.x1 + (bbox.x2 - bbox.x1) / 2;
const cy = bbox.y1 + (bbox.y2 - bbox.y1) / 2;
const dx = VIEWBOX / 2 - cx;
const dy = VIEWBOX / 2 - cy;

// opentype.js's Path.toPathData() has a shorthand-quadratic optimizer that
// emits NaN control points for these glyphs — serialize commands manually.
function serializePath(p) {
  const f = (n) => n.toFixed(2);
  return p.commands
    .map((c) => {
      if (c.type === "M") return `M${f(c.x)} ${f(c.y)}`;
      if (c.type === "L") return `L${f(c.x)} ${f(c.y)}`;
      if (c.type === "Q") return `Q${f(c.x1)} ${f(c.y1)} ${f(c.x)} ${f(c.y)}`;
      if (c.type === "C") return `C${f(c.x1)} ${f(c.y1)} ${f(c.x2)} ${f(c.y2)} ${f(c.x)} ${f(c.y)}`;
      if (c.type === "Z") return "Z";
      return "";
    })
    .join(" ");
}

const dCombined = `${serializePath(pathC)} ${serializePath(pathG)}`;

function buildSvg({ radius, flatBg }) {
  const bg = flatBg
    ? `<rect width="${VIEWBOX}" height="${VIEWBOX}" fill="${CREAM}"/>`
    : `<rect width="${VIEWBOX}" height="${VIEWBOX}" rx="${radius}" fill="${CREAM}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX} ${VIEWBOX}">
${bg}
<g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)})">
<path d="${dCombined}" fill="${COFFEE}"/>
</g>
</svg>
`;
}

const roundedSvg = buildSvg({ radius: 112, flatBg: false });
const flatSvg = buildSvg({ radius: 0, flatBg: true });

fs.writeFileSync(path.join(OUT, "favicon.svg"), roundedSvg);
console.log("wrote favicon.svg");

const sizes = [16, 32, 48, 192, 512];
for (const size of sizes) {
  const png = new Resvg(roundedSvg, {
    fitTo: { mode: "width", value: size },
    font: { loadSystemFonts: false },
  })
    .render()
    .asPng();
  fs.writeFileSync(path.join(OUT, `favicon-${size}x${size}.png`), png);
  console.log(`wrote favicon-${size}x${size}.png`);
}

// apple-touch-icon: flat square, no radius (iOS applies its own mask)
const applePng = new Resvg(flatSvg, {
  fitTo: { mode: "width", value: 180 },
  font: { loadSystemFonts: false },
})
  .render()
  .asPng();
fs.writeFileSync(path.join(OUT, "apple-touch-icon.png"), applePng);
console.log("wrote apple-touch-icon.png");
