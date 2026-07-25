import sharp from "sharp";

/**
 * Derives a 1-2 letter monogram from a project title for placeholder
 * thumbnails — e.g. "Pulse — Realtime Analytics" -> "PR", "DevFlow CLI" -> "DC".
 */
function monogramFor(title: string): string {
  const words = title.split(/\s+/).filter((w) => /^[a-zA-Z]/.test(w));
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return "?";
}

const TILE_BG = "#15161B";
const TILE_LETTER = "#3A3D46";

function tileSvg(width: number, height: number, label: string): string {
  const fontSize = Math.round(Math.min(width, height) * (label.length > 2 ? 0.16 : 0.32));
  return `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="${TILE_BG}" />
    <text x="50%" y="52%" text-anchor="middle" dominant-baseline="central"
      font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${fontSize}"
      fill="${TILE_LETTER}" letter-spacing="2">${label}</text>
  </svg>`;
}

/** Flat, muted tile with an arbitrary short label — used for gallery-slot placeholders. */
export async function renderTilePlaceholder(width: number, height: number, label: string): Promise<Buffer> {
  return sharp(Buffer.from(tileSvg(width, height, label))).png().toBuffer();
}

/** Flat, muted monogram tile derived from a project title — used for cover placeholders. */
export async function renderMonogramPlaceholder(width: number, height: number, title: string): Promise<Buffer> {
  return renderTilePlaceholder(width, height, monogramFor(title));
}

const DIAGRAM_BG = "#121319";
const DIAGRAM_BOX = "#1D2029";
const DIAGRAM_LINE = "#3B4FE0";

function diagramSvg(width: number, height: number): string {
  const nodes = [
    { x: width * 0.08, y: height * 0.38, w: width * 0.16, h: height * 0.24 },
    { x: width * 0.34, y: height * 0.12, w: width * 0.18, h: height * 0.24 },
    { x: width * 0.34, y: height * 0.62, w: width * 0.18, h: height * 0.24 },
    { x: width * 0.62, y: height * 0.12, w: width * 0.18, h: height * 0.24 },
    { x: width * 0.62, y: height * 0.62, w: width * 0.18, h: height * 0.24 },
    { x: width * 0.84, y: height * 0.38, w: width * 0.13, h: height * 0.24 },
  ];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 4],
    [3, 5],
    [4, 5],
  ];
  const center = (n: (typeof nodes)[number]) => ({ x: n.x + n.w / 2, y: n.y + n.h / 2 });
  return `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="${DIAGRAM_BG}" />
    <g stroke="${DIAGRAM_LINE}" stroke-width="1.5" opacity="0.45" fill="none">
      ${edges
        .map(([a, b]) => {
          const p1 = center(nodes[a]);
          const p2 = center(nodes[b]);
          return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" />`;
        })
        .join("")}
    </g>
    ${nodes
      .map(
        (n) =>
          `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="6" fill="${DIAGRAM_BOX}" stroke="${DIAGRAM_LINE}" stroke-width="1.25" opacity="0.8" />`,
      )
      .join("")}
  </svg>`;
}

/** Neutral architecture-diagram placeholder (boxes + connecting lines, single accent tone). */
export async function renderDiagramPlaceholder(width: number, height: number): Promise<Buffer> {
  return sharp(Buffer.from(diagramSvg(width, height))).png().toBuffer();
}
