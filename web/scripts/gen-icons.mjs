// Gera os ícones placeholder do PWA (fundo roxo + colcheia amarela), sem dependências.
// Uso (dentro de web/): node scripts/gen-icons.mjs
// Escreve em public/: pwa-192x192.png, pwa-512x512.png, apple-touch-icon.png (180x180).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const PURPLE = [0x7c, 0x5c, 0xff];
const YELLOW = [0xff, 0xc8, 0x3d];

// Formas em coordenadas 0..1. A nota fica dentro de ~20%–80% (zona segura do ícone maskable).
function insideNote(x, y) {
  // cabeça: elipse inclinada
  const a = -0.35; // rad
  const dx = x - 0.43;
  const dy = y - 0.67;
  const u = dx * Math.cos(a) - dy * Math.sin(a);
  const v = dx * Math.sin(a) + dy * Math.cos(a);
  if ((u * u) / (0.125 * 0.125) + (v * v) / (0.092 * 0.092) <= 1) return true;
  // haste
  if (x >= 0.525 && x <= 0.585 && y >= 0.27 && y <= 0.68) return true;
  // bandeirola (quadrilátero)
  return insidePolygon(x, y, [
    [0.585, 0.27],
    [0.73, 0.38],
    [0.73, 0.5],
    [0.585, 0.4],
  ]);
}

function insidePolygon(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function render(size) {
  const SS = 4; // supersampling 4x4 para suavizar as bordas
  const raw = Buffer.alloc((size * 3 + 1) * size); // cada linha: 1 byte de filtro + RGB
  for (let py = 0; py < size; py++) {
    const row = py * (size * 3 + 1);
    raw[row] = 0; // filtro "None"
    for (let px = 0; px < size; px++) {
      let hits = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          if (insideNote((px + (sx + 0.5) / SS) / size, (py + (sy + 0.5) / SS) / size)) hits++;
        }
      }
      const t = hits / (SS * SS);
      for (let c = 0; c < 3; c++) {
        raw[row + 1 + px * 3 + c] = Math.round(PURPLE[c] * (1 - t) + YELLOW[c] * t);
      }
    }
  }
  return raw;
}

function chunk(type, data) {
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([len, typeAndData, crc]);
}

function png(size) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // 8 bits por canal
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(render(size))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync('public', { recursive: true });
for (const [file, size] of [
  ['pwa-192x192.png', 192],
  ['pwa-512x512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  writeFileSync(`public/${file}`, png(size));
  console.log(`public/${file} (${size}x${size})`);
}
