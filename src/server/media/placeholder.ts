import sharp from "sharp";

type GradientOptions = { width: number; height: number; hue: number };

function gradientSvg({ width, height, hue }: GradientOptions): string {
  const c1 = `hsl(${hue}, 55%, 22%)`;
  const c2 = `hsl(${(hue + 35) % 360}, 60%, 14%)`;
  const accent = `hsla(${(hue + 200) % 360}, 80%, 65%, 0.16)`;
  return `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="100%" stop-color="${c2}" />
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#g)" />
    <circle cx="${width * 0.82}" cy="${height * 0.22}" r="${height * 0.5}" fill="${accent}" />
    <circle cx="${width * 0.12}" cy="${height * 0.85}" r="${height * 0.32}" fill="${accent}" />
    <g stroke="hsla(0,0%,100%,0.08)" stroke-width="1">
      ${Array.from({ length: 6 })
        .map((_, i) => `<line x1="0" y1="${(height / 6) * i}" x2="${width}" y2="${(height / 6) * i}" />`)
        .join("")}
    </g>
  </svg>`;
}

function diagramSvg({ width, height, hue }: GradientOptions): string {
  const bg = `hsl(${hue}, 30%, 10%)`;
  const box = `hsl(${hue}, 40%, 20%)`;
  const stroke = `hsl(${(hue + 40) % 360}, 70%, 60%)`;
  const nodes = [
    { x: width * 0.08, y: height * 0.38, w: width * 0.16, h: height * 0.24, label: "Client" },
    { x: width * 0.34, y: height * 0.12, w: width * 0.18, h: height * 0.24, label: "API" },
    { x: width * 0.34, y: height * 0.62, w: width * 0.18, h: height * 0.24, label: "Queue" },
    { x: width * 0.62, y: height * 0.12, w: width * 0.18, h: height * 0.24, label: "Service" },
    { x: width * 0.62, y: height * 0.62, w: width * 0.18, h: height * 0.24, label: "Cache" },
    { x: width * 0.84, y: height * 0.38, w: width * 0.13, h: height * 0.24, label: "DB" },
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
    <rect width="${width}" height="${height}" fill="${bg}" />
    <g stroke="${stroke}" stroke-width="1.5" opacity="0.55" fill="none">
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
          `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${box}" stroke="${stroke}" stroke-width="1.5" opacity="0.9" />`,
      )
      .join("")}
  </svg>`;
}

export async function renderGradientPlaceholder(width: number, height: number, hue: number): Promise<Buffer> {
  return sharp(Buffer.from(gradientSvg({ width, height, hue }))).png().toBuffer();
}

export async function renderDiagramPlaceholder(width: number, height: number, hue: number): Promise<Buffer> {
  return sharp(Buffer.from(diagramSvg({ width, height, hue }))).png().toBuffer();
}
