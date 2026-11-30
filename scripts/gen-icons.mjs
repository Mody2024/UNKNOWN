// Generates PNG icons with no image libraries: raw pixels + zlib + CRC32.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}
function encodePNG(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const C = {
  bg1: [10, 14, 15], bg2: [22, 30, 28],
  amber: [215, 160, 92], amberHi: [241, 199, 142],
  rust: [163, 69, 47], bone: [233, 224, 205],
};

function draw(size, maskable) {
  const buf = Buffer.alloc(size * size * 4);
  const ss = 3;
  const cx = size / 2, cy = size / 2;
  const pad = maskable ? 0.30 : 0.20;
  const R = size * (0.5 - pad);
  const stroke = Math.max(2, size * 0.035);
  const hand = size * 0.012;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 255;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const px = x + (sx + 0.5) / ss, py = y + (sy + 0.5) / ss;
          const t = (px / size) * 0.55 + (py / size) * 0.45;
          let cr = C.bg1[0] + (C.bg2[0] - C.bg1[0]) * t;
          let cg = C.bg1[1] + (C.bg2[1] - C.bg1[1]) * t;
          let cb = C.bg1[2] + (C.bg2[2] - C.bg1[2]) * t;
          // warm glow
          const dGlow = Math.hypot(px - cx, py - cy * 0.85) / (size * 0.75);
          const glow = Math.max(0, 1 - dGlow) ** 2 * 0.55;
          cr += 150 * glow; cg += 95 * glow; cb += 40 * glow;
          const d = Math.hypot(px - cx, py - cy);
          // ring
          if (Math.abs(d - R) < stroke / 2) {
            const k = 1 - Math.abs(d - R) / (stroke / 2);
            cr = cr * (1 - k) + C.amber[0] * k;
            cg = cg * (1 - k) + C.amber[1] * k;
            cb = cb * (1 - k) + C.amber[2] * k;
          }
          // 12 tick marks
          const ang = Math.atan2(py - cy, px - cx);
          const tickIn = R * 0.86;
          if (d > tickIn && d < R - stroke * 0.7) {
            const idx = Math.round(((ang + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 12) % 12;
            const target = (idx / 12) * Math.PI * 2 - Math.PI / 2;
            let da = Math.abs(((ang - target + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
            da = Math.PI - da;
            if (da < 0.035) {
              cr = cr * 0.2 + C.bone[0] * 0.8;
              cg = cg * 0.2 + C.bone[1] * 0.8;
              cb = cb * 0.2 + C.bone[2] * 0.8;
            }
          }
          // hands: hour at 4, minute at 17
          const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
          const minA = (17 / 60) * Math.PI * 2 - Math.PI / 2;
          const distSeg = (ax, ay, bx, by, qx, qy) => {
            const dx = bx - ax, dy = by - ay;
            const len2 = dx * dx + dy * dy;
            let tt = ((qx - ax) * dx + (qy - ay) * dy) / len2;
            tt = Math.max(0, Math.min(1, tt));
            return Math.hypot(qx - (ax + dx * tt), qy - (ay + dy * tt));
          };
          const hx = cx + Math.cos(hourA) * R * 0.45, hy = cy + Math.sin(hourA) * R * 0.45;
          const mx = cx + Math.cos(minA) * R * 0.72, my = cy + Math.sin(minA) * R * 0.72;
          const dHand = Math.min(distSeg(cx, cy, hx, hy, px, py), distSeg(cx, cy, mx, my, px, py));
          if (dHand < hand) {
            cr = cr * 0.1 + C.bone[0] * 0.9;
            cg = cg * 0.1 + C.bone[1] * 0.9;
            cb = cb * 0.1 + C.bone[2] * 0.9;
          }
          if (d < hand * 1.8) {
            cr = cr * 0.1 + C.rust[0] * 0.9;
            cg = cg * 0.1 + C.rust[1] * 0.9;
            cb = cb * 0.1 + C.rust[2] * 0.9;
          }
          // vignette
          const v = Math.min(1, Math.hypot(px - cx, py - cy) / (size * 0.72));
          const vf = 1 - v * v * 0.35;
          r += cr * vf; g += cg * vf; b += cb * vf;
        }
      }
      const n = ss * ss;
      const i = (y * size + x) * 4;
      buf[i] = Math.max(0, Math.min(255, r / n));
      buf[i + 1] = Math.max(0, Math.min(255, g / n));
      buf[i + 2] = Math.max(0, Math.min(255, b / n));
      buf[i + 3] = a;
    }
  }
  return encodePNG(size, size, buf);
}

const outDir = path.resolve(process.cwd(), 'public/icons');
fs.mkdirSync(outDir, { recursive: true });
const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
  ['apple-touch-icon.png', 180, false],
];
for (const [name, size, maskable] of targets) {
  fs.writeFileSync(path.join(outDir, name), draw(size, maskable));
  console.log('wrote', name, size);
}
