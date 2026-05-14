import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const imageDir = join(root, "assets", "images");
mkdirSync(imageDir, { recursive: true });

const palettes = [
  ["#df695c", "#147f78", "#f2bf4d", "#fff9f1"],
  ["#6f66c9", "#df695c", "#fff3df", "#147f78"],
  ["#147f78", "#f2bf4d", "#ffffff", "#df695c"],
  ["#f2bf4d", "#6f66c9", "#fff9f1", "#292733"],
  ["#df695c", "#fff3df", "#6f66c9", "#147f78"],
  ["#147f78", "#ffffff", "#df695c", "#f2bf4d"],
];

const hexToRgb = (hex) => {
  const normalized = hex.replace("#", "");
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
};

const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

const crc32 = (buffer) => {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};

const chunk = (type, data) => {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
};

const writePng = (name, width, height, paint) => {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x += 1) {
      const offset = row + 1 + x * 4;
      const [r, g, b, a] = paint(x / (width - 1), y / (height - 1), x, y);
      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
      raw[offset + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);

  writeFileSync(join(imageDir, name), png);
};

const mix = (a, b, t) => Math.round(a + (b - a) * t);
const blend = (from, to, t) => from.map((value, index) => mix(value, to[index], t));
const softCircle = (x, y, cx, cy, radius) => Math.max(0, 1 - Math.hypot(x - cx, y - cy) / radius);

writePng("logo.png", 320, 320, (x, y) => {
  const coral = hexToRgb("#df695c");
  const teal = hexToRgb("#147f78");
  const butter = hexToRgb("#f2bf4d");
  const ink = hexToRgb("#292733");
  const center = softCircle(x, y, 0.5, 0.5, 0.42);
  const ring = softCircle(x, y, 0.52, 0.48, 0.28);
  const color = blend(blend(teal, coral, x), butter, ring * 0.45);
  const alpha = center > 0.02 ? 255 : 0;
  const stroke = Math.abs(Math.hypot(x - 0.5, y - 0.5) - 0.3) < 0.035;
  return [...(stroke ? ink : color), alpha];
});

writePng("home-hero.png", 1800, 1200, (x, y) => {
  const sky = hexToRgb("#ffe5ce");
  const coral = hexToRgb("#df695c");
  const teal = hexToRgb("#147f78");
  const violet = hexToRgb("#6f66c9");
  let color = blend(sky, coral, x * 0.55 + y * 0.22);
  const sun = softCircle(x, y, 0.72, 0.28, 0.28);
  const figure = softCircle(x, y, 0.36, 0.58, 0.23);
  const brush = softCircle(x, y, 0.57, 0.62, 0.12);
  color = blend(color, hexToRgb("#f2bf4d"), sun * 0.72);
  color = blend(color, violet, figure * 0.58);
  color = blend(color, teal, brush * 0.6);
  const paperTexture = Math.sin((x * 42 + y * 31) * Math.PI) * 4;
  return [color[0] + paperTexture, color[1] + paperTexture, color[2] + paperTexture, 255];
});

palettes.forEach((palette, index) => {
  const colors = palette.map(hexToRgb);
  writePng(`work-0${index + 1}.png`, 980, 1180, (x, y) => {
    let color = blend(colors[0], colors[1], x * 0.65 + y * 0.28);
    const portrait = softCircle(x, y, 0.5, 0.42, 0.28);
    const shoulder = softCircle(x, y, 0.5, 0.82, 0.38);
    const accent = softCircle(x, y, 0.78 - index * 0.05, 0.22 + index * 0.04, 0.18);
    const slash = Math.max(0, 1 - Math.abs(y - (0.18 + x * 0.52)) / 0.075);
    color = blend(color, colors[2], portrait * 0.52);
    color = blend(color, colors[3], shoulder * 0.36);
    color = blend(color, colors[(index + 2) % colors.length], accent * 0.7);
    color = blend(color, colors[(index + 1) % colors.length], slash * 0.2);
    return [...color, 255];
  });
});
