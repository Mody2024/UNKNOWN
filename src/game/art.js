// Procedural illustration system. Everything is drawn with Canvas 2D paths:
// no external images, no remote assets, identical output offline.

export const PAL = {
  ink: '#070a0b',
  wallDark: '#171f1d',
  wall: '#212a27',
  wallLight: '#2b3532',
  woodDark: '#211812',
  wood: '#3a2b22',
  woodLight: '#58412f',
  woodHi: '#7a5b42',
  brass: '#a98749',
  brassHi: '#e3c489',
  brassDark: '#6a5226',
  porcelain: '#d6cebb',
  porcelainDark: '#a29883',
  paper: '#d3c5a4',
  paperDark: '#a2946f',
  inkText: '#2a231b',
  velvet: '#4a2e2f',
  velvetLight: '#6a4342',
  cool: '#93b2c6',
  warm: '#e8b06a',
  warmHi: '#ffd9a0',
  blood: '#8f3b2a',
  moss: '#5f7d6b',
  glass: '#cfe3e6',
};

export const VW = 1600;
export const VH = 900;

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r = 0) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function poly(ctx, pts, close = true) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

export function lg(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

export function rg(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

export function shadowEllipse(ctx, x, y, rx, ry, color = 'rgba(0,0,0,.45)') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSymbol(ctx, name, x, y, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.2, size * 0.13);
  const s = size / 2;
  if (name === 'triangle') {
    poly(ctx, [[x, y - s], [x + s * 0.92, y + s * 0.72], [x - s * 0.92, y + s * 0.72]]);
    ctx.stroke();
  } else if (name === 'circle') {
    ctx.beginPath(); ctx.arc(x, y, s * 0.86, 0, Math.PI * 2); ctx.stroke();
  } else if (name === 'square') {
    ctx.strokeRect(x - s * 0.78, y - s * 0.78, s * 1.56, s * 1.56);
  } else if (name === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 === 0 ? s : s * 0.44;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (name === 'dot') {
    ctx.beginPath(); ctx.arc(x, y, s * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

let noiseTile = null;
export function getNoiseTile() {
  if (noiseTile) return noiseTile;
  const c = document.createElement('canvas');
  c.width = c.height = 180;
  const g = c.getContext('2d');
  const img = g.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 120 + Math.random() * 120;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 26;
  }
  g.putImageData(img, 0, 0);
  noiseTile = c;
  return c;
}

export function grain(ctx, w, h, t = 0, alpha = 0.16) {
  const tile = getNoiseTile();
  const pattern = ctx.createPattern(tile, 'repeat');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'overlay';
  const ox = (t * 13) % 180;
  const oy = (t * 7) % 180;
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w + 180, h + 180);
  ctx.restore();
}

export function vignette(ctx, w, h, strength = 0.85) {
  ctx.save();
  ctx.fillStyle = rg(ctx, w / 2, h * 0.48, Math.min(w, h) * 0.28, Math.max(w, h) * 0.78, [
    [0, 'rgba(0,0,0,0)'],
    [0.55, 'rgba(0,0,0,0)'],
    [1, `rgba(2,4,5,${strength})`],
  ]);
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* room                                                                */
/* ------------------------------------------------------------------ */

export function paintRoom(ctx, st = {}) {
  const rnd = mulberry32(1337);
  ctx.save();
  drawWall(ctx, rnd, st);
  drawFloor(ctx, rnd);
  drawRug(ctx);
  drawWindow(ctx, st);
  drawDoor(ctx, st);
  drawBookshelf(ctx, rnd, st);
  drawTV(ctx, st);
  drawPainting(ctx, st);
  drawClock(ctx, st);
  drawSideTable(ctx);
  drawPhone(ctx, st);
  drawChairsBack(ctx, st);
  drawTable(ctx, st);
  drawChairsFront(ctx, st);
  drawLamp(ctx, st);
  drawLighting(ctx, st);
  if (st.chair5) drawFifthChair(ctx, st);
  ctx.restore();
}

function drawWall(ctx, rnd, st) {
  ctx.fillStyle = lg(ctx, 0, 0, 0, 660, [[0, '#26302c'], [0.6, '#2c3733'], [1, '#202a26']]);
  ctx.fillRect(0, 0, VW, 662);

  // wallpaper: faint vertical stripes
  for (let x = 0; x < VW; x += 34) {
    ctx.fillStyle = x % 68 === 0 ? 'rgba(255,255,255,.018)' : 'rgba(0,0,0,.05)';
    ctx.fillRect(x, 18, 17, 614);
  }
  // damask motifs
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = '#cfd8cd';
  ctx.lineWidth = 1.1;
  for (let y = 70; y < 620; y += 86) {
    for (let x = 46 + ((y / 86) % 2) * 34; x < VW; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, y - 13);
      ctx.bezierCurveTo(x + 13, y - 6, x + 11, y + 9, x, y + 15);
      ctx.bezierCurveTo(x - 11, y + 9, x - 13, y - 6, x, y - 13);
      ctx.stroke();
    }
  }
  ctx.restore();

  // water damage
  for (let i = 0; i < 4; i++) {
    const x = 120 + rnd() * 1360;
    const y = 40 + rnd() * 420;
    ctx.fillStyle = rg(ctx, x, y, 8, 90 + rnd() * 80, [[0, 'rgba(70,52,32,.16)'], [1, 'rgba(70,52,32,0)']]);
    ctx.beginPath();
    ctx.ellipse(x, y, 110, 90 + rnd() * 60, rnd(), 0, Math.PI * 2);
    ctx.fill();
  }

  // crown moulding + picture rail
  ctx.fillStyle = lg(ctx, 0, 0, 0, 22, [[0, '#2f3a36'], [1, '#202926']]);
  ctx.fillRect(0, 0, VW, 22);
  ctx.fillStyle = 'rgba(255,255,255,.06)';
  ctx.fillRect(0, 21, VW, 1);

  // baseboard
  ctx.fillStyle = lg(ctx, 0, 620, 0, 662, [[0, '#2a2118'], [1, '#191411']]);
  ctx.fillRect(0, 620, VW, 42);
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  ctx.fillRect(0, 620, VW, 1.5);
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.fillRect(0, 656, VW, 6);
}

function drawFloor(ctx, rnd) {
  ctx.fillStyle = lg(ctx, 0, 660, 0, 900, [[0, '#242b27'], [0.35, '#1c2320'], [1, '#101413']]);
  ctx.fillRect(0, 660, VW, 240);

  // perspective floorboards
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 1.4;
  const vp = 800;
  for (let i = -14; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(vp + i * 26, 660);
    ctx.lineTo(vp + i * 190, 900);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.028)';
  for (let i = 0; i < 6; i++) {
    const y = 680 + i * i * 7.5 + i * 12;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VW, y);
    ctx.stroke();
  }
  ctx.restore();

  // scuffs
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = '#9a8a6a';
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.ellipse(rnd() * VW, 690 + rnd() * 200, 6 + rnd() * 26, 1 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRug(ctx) {
  ctx.save();
  ctx.translate(985, 828);
  ctx.scale(1, 0.36);
  ctx.fillStyle = rg(ctx, 0, 0, 30, 340, [[0, '#432a2a'], [0.75, '#33201f'], [1, '#241615']]);
  ctx.beginPath(); ctx.arc(0, 0, 340, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(180,140,90,.14)';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 250, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(180,140,90,.09)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 250, Math.sin(a) * 250);
    ctx.lineTo(Math.cos(a) * 300, Math.sin(a) * 300);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWindow(ctx, st) {
  const x = 1062, y = 118, w = 272, h = 322;
  // frame shadow
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  rr(ctx, x - 12, y - 8, w + 24, h + 30, 8); ctx.fill();

  ctx.save();
  rr(ctx, x, y, w, h, 6);
  ctx.clip();
  ctx.fillStyle = lg(ctx, x, y, x, y + h, [[0, '#16222b'], [0.55, '#22333c'], [1, '#1a262c']]);
  ctx.fillRect(x, y, w, h);
  // moon
  ctx.fillStyle = rg(ctx, x + 210, y + 74, 6, 70, [[0, 'rgba(220,235,240,.55)'], [1, 'rgba(200,220,230,0)']]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#dfe9e6';
  ctx.beginPath(); ctx.arc(x + 210, y + 74, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,180,180,.35)';
  ctx.beginPath(); ctx.arc(x + 203, y + 68, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 217, y + 82, 3.5, 0, Math.PI * 2); ctx.fill();
  // far buildings
  ctx.fillStyle = '#0d1518';
  for (let i = 0; i < 9; i++) {
    const bw = 18 + ((i * 37) % 30);
    const bh = 40 + ((i * 53) % 90);
    ctx.fillRect(x + i * 34, y + h - bh, bw, bh);
  }
  // rain streaks
  ctx.strokeStyle = 'rgba(170,200,210,.1)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const rx = x + ((i * 61) % w);
    const ry = y + ((i * 97) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16); ctx.stroke();
  }
  ctx.restore();

  // mullions
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 9;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.42); ctx.lineTo(x + w, y + h * 0.42);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.07)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);

  // sill
  ctx.fillStyle = lg(ctx, x - 20, y + h, x - 20, y + h + 16, [[0, '#4a382a'], [1, '#241a13']]);
  ctx.fillRect(x - 20, y + h, w + 40, 16);

  // curtain
  ctx.fillStyle = lg(ctx, x - 60, y, x + 10, y, [[0, 'rgba(60,44,44,.92)'], [1, 'rgba(38,28,28,.85)']]);
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 14);
  ctx.quadraticCurveTo(x + 18, y + 40, x + 6, y + 150);
  ctx.quadraticCurveTo(x - 2, y + 240, x - 30, y + h + 24);
  ctx.lineTo(x - 70, y + h + 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.25)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 46 + i * 12, y + 6);
    ctx.quadraticCurveTo(x - 6 + i * 8, y + 150, x - 26 + i * 12, y + h + 16);
    ctx.stroke();
  }
}

function drawDoor(ctx, st) {
  const x = 1348, y = 96, w = 214, h = 566;
  // frame
  ctx.fillStyle = '#241b14';
  ctx.fillRect(x - 16, y - 16, w + 32, h + 22);
  ctx.fillStyle = lg(ctx, x - 16, y - 16, x + w + 16, y, [[0, '#4a382a'], [1, '#2d2118']]);
  ctx.fillRect(x - 16, y - 16, w + 32, 10);

  // door leaf
  const open = st.doorOpen ? 0.34 : 0;
  ctx.save();
  ctx.translate(x, y);
  if (open) ctx.transform(1, 0, -open, 1, 0, 0);
  ctx.fillStyle = lg(ctx, 0, 0, w, 0, [[0, '#3c2a20'], [0.5, '#4a3527'], [1, '#2f2118']]);
  ctx.fillRect(0, 0, w, h);
  // panels
  const panels = [[26, 30, w - 52, 200], [26, 258, w - 52, 150], [26, 434, w - 52, 104]];
  panels.forEach(([px, py, pw, ph]) => {
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    rr(ctx, px, py, pw, ph, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(230,200,150,.1)';
    ctx.lineWidth = 2;
    rr(ctx, px + 6, py + 6, pw - 12, ph - 12, 2); ctx.stroke();
  });
  // name plate
  ctx.fillStyle = lg(ctx, 40, 60, 40, 130, [[0, PAL.brass], [1, PAL.brassDark]]);
  rr(ctx, 40, 66, w - 80, 54, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)';
  ctx.lineWidth = 1.5;
  rr(ctx, 44, 70, w - 88, 46, 2); ctx.stroke();
  ctx.fillStyle = 'rgba(30,22,10,.55)';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(st.plate || '4B', w / 2, 100);
  // handle + keyhole
  ctx.fillStyle = PAL.brassHi;
  ctx.beginPath(); ctx.arc(w - 34, 300, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.beginPath(); ctx.arc(w - 34, 300, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAL.brassDark;
  rr(ctx, w - 44, 322, 20, 34, 3); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.7)';
  ctx.beginPath(); ctx.arc(w - 34, 332, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(w - 36, 334, 4, 12);
  ctx.restore();

  // light seam under the door
  const seam = ctx.createLinearGradient(x, y + h - 6, x, y + h + 6);
  seam.addColorStop(0, 'rgba(255,196,120,.0)');
  seam.addColorStop(0.5, `rgba(255,196,120,${st.doorOpen ? 0.5 : 0.16})`);
  seam.addColorStop(1, 'rgba(255,196,120,0)');
  ctx.fillStyle = seam;
  ctx.fillRect(x + 4, y + h - 6, w - 8, 10);

  // knob shadow
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 8, 90, 8, 0, 0, Math.PI * 2); ctx.fill();
}

function drawBookshelf(ctx, rnd, st) {
  const x = 62, y = 206, w = 272, h = 486;
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  rr(ctx, x - 8, y - 6, w + 16, h + 16, 3); ctx.fill();
  ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, '#3b2b21'], [0.5, '#2c2018'], [1, '#221812']]);
  ctx.fillRect(x, y, w, h);
  // back panel
  ctx.fillStyle = '#17100c';
  ctx.fillRect(x + 10, y + 10, w - 20, h - 20);

  const shelves = 5;
  const sh = (h - 24) / shelves;
  const bookColors = ['#5a3a2c', '#3f4a3a', '#4a3a52', '#6a4a2e', '#2f3f46', '#5c2f2f', '#7a6440', '#3a3a30'];
  for (let s = 0; s < shelves; s++) {
    const sy = y + 12 + s * sh;
    // shelf board
    ctx.fillStyle = lg(ctx, x + 8, sy + sh - 12, x + w - 8, sy + sh, [[0, '#4a3627'], [1, '#241a12']]);
    ctx.fillRect(x + 8, sy + sh - 12, w - 16, 12);
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.fillRect(x + 8, sy + sh - 12, w - 16, 1.5);

    // books
    let bx = x + 16;
    const limit = x + w - 18;
    let guard = 0;
    while (bx < limit - 8 && guard++ < 40) {
      const bw = 8 + rnd() * 13;
      const bh = sh - 22 - rnd() * 18;
      if (bx + bw > limit) break;
      const lean = rnd() < 0.1 ? 0.16 : 0;
      ctx.save();
      ctx.translate(bx, sy + sh - 12);
      ctx.rotate(lean);
      ctx.fillStyle = bookColors[Math.floor(rnd() * bookColors.length)];
      ctx.fillRect(0, -bh, bw, bh);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(0, -bh, 1.4, bh);
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.fillRect(bw - 1.5, -bh, 1.5, bh);
      if (bw > 12) {
        ctx.fillStyle = 'rgba(210,190,140,.25)';
        ctx.fillRect(3, -bh * 0.78, bw - 6, 1.6);
        ctx.fillRect(3, -bh * 0.32, bw - 6, 1.6);
      }
      ctx.restore();
      bx += bw + 0.8;
    }
  }
  // side rails
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(x, y, 10, h);
  ctx.fillRect(x + w - 10, y, 10, h);
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  ctx.fillRect(x, y, 10, 2);

  // one book pulled out (clue)
  if (st.bookPulled) {
    ctx.save();
    ctx.translate(x + 150, y + 330);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#7a6440';
    ctx.fillRect(0, -30, 14, 84);
    ctx.fillStyle = 'rgba(255,255,255,.1)';
    ctx.fillRect(1, -30, 2, 84);
    ctx.restore();
  }
}

function drawTV(ctx, st) {
  const x = 128, y = 96, w = 150, h = 110;
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  rr(ctx, x - 6, y + h - 6, w + 12, 14, 4); ctx.fill();
  ctx.fillStyle = lg(ctx, x, y, x, y + h, [[0, '#3a3a38'], [1, '#1d1d1c']]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.07)';
  ctx.lineWidth = 1.5;
  rr(ctx, x + 1, y + 1, w - 2, h - 2, 8); ctx.stroke();
  // screen
  const sx = x + 12, sy = y + 12, sw = w - 44, sh = h - 24;
  ctx.fillStyle = '#0a0f0e';
  rr(ctx, sx, sy, sw, sh, 8); ctx.fill();
  if (st.tvOn) {
    ctx.save();
    rr(ctx, sx, sy, sw, sh, 8); ctx.clip();
    ctx.fillStyle = 'rgba(150,190,180,.14)';
    ctx.fillRect(sx, sy, sw, sh);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = `rgba(210,230,220,${0.03 + Math.random() * 0.08})`;
      ctx.fillRect(sx, sy + Math.random() * sh, sw, 1 + Math.random() * 2);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(120,140,135,.06)';
    rr(ctx, sx + 6, sy + 6, sw * 0.3, sh * 0.4, 6); ctx.fill();
  }
  // knobs
  ctx.fillStyle = '#141414';
  ctx.beginPath(); ctx.arc(x + w - 18, y + 28, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w - 18, y + 52, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.15)';
  ctx.fillRect(x + w - 22, y + 26, 8, 2);
  // antenna
  ctx.strokeStyle = '#2a2a28';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 - 26, y - 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 + 30, y - 40); ctx.stroke();
}

function drawPainting(ctx, st) {
  const x = 396, y = 156, w = 246, h = 214;
  if (st.paintingMoved) {
    // dark recess and hinge
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(x + 40, y + 60, w - 80, h - 90);
    ctx.fillStyle = 'rgba(210,190,150,.06)';
    ctx.fillRect(x + 52, y + 70, w - 104, h - 110);
    // the painting now hangs askew at the left
    ctx.save();
    ctx.translate(x - 10, y + 40);
    ctx.rotate(-0.14);
    drawPaintingFrame(ctx, 0, 0, w, h, true);
    ctx.restore();
    return;
  }
  drawPaintingFrame(ctx, x, y, w, h, false);
  // glass reflection
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#dff0f2';
  poly(ctx, [[x + 30, y + 20], [x + 90, y + 20], [x + 40, y + h - 20], [x + 10, y + h - 20]]);
  ctx.fill();
  ctx.restore();
}

function drawPaintingFrame(ctx, x, y, w, h, small) {
  // outer frame
  ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, '#7d6132'], [0.4, '#b08d4f'], [0.7, '#6a5226'], [1, '#8a6c36']]);
  rr(ctx, x, y, w, h, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  ctx.lineWidth = 2;
  rr(ctx, x + 1, y + 1, w - 2, h - 2, 3); ctx.stroke();
  // inner bevel
  ctx.strokeStyle = 'rgba(255,235,190,.22)';
  ctx.lineWidth = 1.5;
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 2); ctx.stroke();
  // canvas
  const cx = x + 16, cy = y + 16, cw = w - 32, ch = h - 32;
  ctx.fillStyle = lg(ctx, cx, cy, cx, cy + ch, [[0, '#2b2a22'], [1, '#191a15']]);
  ctx.fillRect(cx, cy, cw, ch);

  // five seated figures, one erased
  const baseY = cy + ch * 0.8;
  for (let i = 0; i < 5; i++) {
    const fx = cx + cw * 0.12 + i * (cw * 0.76 / 4);
    const erased = i === 4;
    const sc = i === 2 ? 1.06 : 1;
    ctx.save();
    ctx.translate(fx, baseY);
    ctx.scale(sc, sc);
    // chair back behind the sitter
    ctx.fillStyle = 'rgba(24,20,16,.55)';
    rr(ctx, -cw * 0.058, -ch * 0.34, cw * 0.116, ch * 0.3, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(190,170,130,.1)';
    ctx.lineWidth = 1;
    rr(ctx, -cw * 0.05, -ch * 0.32, cw * 0.1, ch * 0.26, 5); ctx.stroke();
    // body
    ctx.fillStyle = erased ? 'rgba(198,190,168,.16)' : ['rgba(38,34,28,.94)', 'rgba(50,43,35,.94)', 'rgba(32,30,26,.94)', 'rgba(44,38,32,.94)'][i];
    ctx.beginPath();
    ctx.moveTo(-cw * 0.064, 0);
    ctx.quadraticCurveTo(-cw * 0.058, -ch * 0.24, -cw * 0.03, -ch * 0.29);
    ctx.quadraticCurveTo(0, -ch * 0.32, cw * 0.03, -ch * 0.29);
    ctx.quadraticCurveTo(cw * 0.058, -ch * 0.24, cw * 0.064, 0);
    ctx.closePath();
    ctx.fill();
    // collar
    ctx.fillStyle = erased ? 'rgba(220,212,190,.1)' : 'rgba(178,158,128,.22)';
    ctx.beginPath();
    ctx.ellipse(0, -ch * 0.275, cw * 0.022, ch * 0.011, 0, 0, Math.PI * 2);
    ctx.fill();
    // head
    const hy = -ch * 0.36;
    ctx.fillStyle = erased ? 'rgba(212,204,182,.15)' : 'rgba(196,168,138,.5)';
    ctx.beginPath(); ctx.arc(0, hy, cw * 0.029, 0, Math.PI * 2); ctx.fill();
    if (erased) {
      ctx.strokeStyle = 'rgba(226,216,190,.3)';
      ctx.lineWidth = 1.8;
      for (let k = 0; k < 9; k++) {
        ctx.beginPath();
        ctx.moveTo(-cw * 0.045, hy - cw * 0.04 + k * cw * 0.009);
        ctx.lineTo(cw * 0.045, hy + cw * 0.03 + k * cw * 0.007);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = 'rgba(26,22,17,.5)';
      ctx.beginPath(); ctx.arc(-cw * 0.01, hy - 2, cw * 0.004, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cw * 0.01, hy - 2, cw * 0.004, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(26,22,17,.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, hy + cw * 0.004, cw * 0.012, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
    ctx.restore();
  }
  // table line in the painting
  ctx.strokeStyle = 'rgba(180,160,120,.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 12, baseY - 8);
  ctx.lineTo(cx + cw - 12, baseY - 8);
  ctx.stroke();
  if (!small) {
    // varnish craquelure
    ctx.strokeStyle = 'rgba(255,240,200,.05)';
    ctx.lineWidth = 0.7;
    for (let i = 0; i < 14; i++) {
      const rx = cx + ((i * 53) % cw);
      const ry = cy + ((i * 71) % ch);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 12, ry + 7);
      ctx.lineTo(rx + 5, ry + 18);
      ctx.stroke();
    }
  }
}

function drawClock(ctx, st) {
  const x = 690, y = 138, w = 140, h = 604;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 4, 92, 14, 0, 0, Math.PI * 2); ctx.fill();

  // case
  ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, '#4a3526'], [0.4, '#3a2a1e'], [0.75, '#2b1f16'], [1, '#1e1510']]);
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,170,.09)';
  ctx.lineWidth = 2;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 8); ctx.stroke();

  // bonnet
  ctx.fillStyle = lg(ctx, x - 8, y - 22, x + w + 8, y + 10, [[0, '#5b422c'], [1, '#2e2117']]);
  rr(ctx, x - 10, y - 26, w + 20, 48, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,180,.1)';
  rr(ctx, x - 6, y - 22, w + 12, 4, 2); ctx.fill();
  // finials
  ctx.fillStyle = PAL.brassDark;
  ctx.beginPath(); ctx.arc(x + 18, y - 30, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w - 18, y - 30, 7, 0, Math.PI * 2); ctx.fill();

  // face
  const fx = x + w / 2, fy = y + 96, fr = 52;
  ctx.fillStyle = '#0f1210';
  ctx.beginPath(); ctx.arc(fx, fy, fr + 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lg(ctx, fx - fr, fy - fr, fx + fr, fy + fr, [[0, '#e2d6b8'], [0.6, '#cbbd9c'], [1, '#a8997a']]);
  ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
  // numerals
  ctx.save();
  ctx.fillStyle = '#2a2318';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, fx + Math.cos(a) * (fr - 13), fy + Math.sin(a) * (fr - 13));
  });
  // minute ticks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const r0 = fr - 5, r1 = fr - (i % 5 === 0 ? 10 : 7.5);
    ctx.strokeStyle = 'rgba(40,32,20,.55)';
    ctx.lineWidth = i % 5 === 0 ? 1.6 : 0.8;
    ctx.beginPath();
    ctx.moveTo(fx + Math.cos(a) * r0, fy + Math.sin(a) * r0);
    ctx.lineTo(fx + Math.cos(a) * r1, fy + Math.sin(a) * r1);
    ctx.stroke();
  }
  // hands
  const hh = st.hours ?? 10;
  const mm = st.minutes ?? 10;
  const hAng = ((hh % 12) / 12 + mm / 720) * Math.PI * 2 - Math.PI / 2;
  const mAng = (mm / 60) * Math.PI * 2 - Math.PI / 2;
  const drawHand = (ang, len, wid) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(ang);
    ctx.fillStyle = '#241d14';
    ctx.beginPath();
    ctx.moveTo(-wid / 2, 8);
    ctx.lineTo(-wid / 2, -len);
    ctx.lineTo(0, -len - 6);
    ctx.lineTo(wid / 2, -len);
    ctx.lineTo(wid / 2, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawHand(hAng, fr * 0.52, 6);
  drawHand(mAng, fr * 0.78, 4);
  ctx.fillStyle = PAL.brassHi;
  ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // pendulum window
  const wx = x + 18, wy = y + 190, ww = w - 36, wh = 320;
  ctx.fillStyle = '#0b0e0c';
  rr(ctx, wx, wy, ww, wh, 4); ctx.fill();
  ctx.save();
  rr(ctx, wx, wy, ww, wh, 4); ctx.clip();
  // back of case
  ctx.fillStyle = lg(ctx, wx, wy, wx + ww, wy + wh, [[0, '#161b18'], [1, '#0d1110']]);
  ctx.fillRect(wx, wy, ww, wh);
  if (st.clockOpen) {
    // inside: a small shelf and the brass key
    ctx.fillStyle = 'rgba(215,160,92,.12)';
    ctx.fillRect(wx, wy + wh - 70, ww, 8);
    ctx.fillStyle = PAL.brassHi;
    rr(ctx, wx + ww / 2 - 12, wy + wh - 60, 24, 9, 2); ctx.fill();
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(wx + ww / 2 - 16, wy + wh - 55, 6, 0, Math.PI * 2); ctx.stroke();
  } else {
    // pendulum
    const swing = Math.sin((st.t || 0) * 1.35) * 0.12;
    ctx.save();
    ctx.translate(wx + ww / 2, wy + 6);
    ctx.rotate(swing);
    ctx.strokeStyle = '#a98749';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, wh - 86); ctx.stroke();
    ctx.fillStyle = lg(ctx, -22, wh - 92, 22, wh - 52, [[0, '#e8c88a'], [0.5, '#b08d4f'], [1, '#6a5226']]);
    ctx.beginPath(); ctx.arc(0, wh - 72, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, wh - 72, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    // weights
    ctx.fillStyle = '#6b5a34';
    rr(ctx, wx + 14, wy + 150, 10, 90, 4); ctx.fill();
    rr(ctx, wx + ww - 24, wy + 120, 10, 110, 4); ctx.fill();
  }
  ctx.restore();
  // glass
  ctx.fillStyle = 'rgba(200,225,230,.05)';
  rr(ctx, wx, wy, ww, wh, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,235,.12)';
  ctx.lineWidth = 1.2;
  rr(ctx, wx, wy, ww, wh, 4); ctx.stroke();
  poly(ctx, [[wx + 8, wy + 10], [wx + 44, wy + 10], [wx + 16, wy + wh - 10], [wx + 4, wy + wh - 10]]);
  ctx.fillStyle = 'rgba(255,255,255,.035)';
  ctx.fill();
}

function drawSideTable(ctx) {
  const x = 520, y = 596, w = 190, h = 12;
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, 706, 80, 10, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.fillStyle = '#2a1e16';
  ctx.fillRect(x + 14, y + 8, 8, 96);
  ctx.fillRect(x + w - 22, y + 8, 8, 96);
  // top
  ctx.fillStyle = lg(ctx, x, y, x, y + h, [[0, '#6a4d36'], [1, '#3a2a1e']]);
  rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,190,.1)';
  ctx.fillRect(x + 2, y + 1, w - 4, 1.5);
  // doily
  ctx.fillStyle = 'rgba(230,222,200,.55)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 2, 58, 12, 0, 0, Math.PI * 2); ctx.fill();
}

function drawPhone(ctx, st) {
  const cx = 615, cy = 566;
  const ring = st.phoneRinging ? Math.sin((st.t || 0) * 34) * 1.6 : 0;
  ctx.save();
  ctx.translate(cx + ring, cy);
  // base
  ctx.fillStyle = lg(ctx, -52, -20, 52, 24, [[0, '#2b2b2a'], [1, '#141414']]);
  rr(ctx, -52, -18, 104, 44, 12); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  rr(ctx, -48, -16, 96, 8, 6); ctx.fill();
  // dial
  ctx.fillStyle = '#3a3a38';
  ctx.beginPath(); ctx.arc(0, 6, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d2c0';
  ctx.beginPath(); ctx.arc(0, 6, 19, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = '#1b1b19';
    ctx.beginPath(); ctx.arc(Math.cos(a) * 13, 6 + Math.sin(a) * 13, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#8a8478';
  ctx.beginPath(); ctx.arc(0, 6, 5, 0, Math.PI * 2); ctx.fill();
  // handset
  ctx.save();
  ctx.translate(0, -24);
  ctx.fillStyle = lg(ctx, -56, -12, 56, 12, [[0, '#1f1f1e'], [0.5, '#33332f'], [1, '#141413']]);
  rr(ctx, -56, -9, 112, 18, 9); ctx.fill();
  ctx.fillStyle = '#2b2b28';
  ctx.beginPath(); ctx.ellipse(-48, 0, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(48, 0, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.06)';
  rr(ctx, -40, -8, 80, 3, 2); ctx.fill();
  ctx.restore();
  // cord
  ctx.strokeStyle = '#1c1c1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-40, 6);
  ctx.bezierCurveTo(-80, 30, -60, 56, -96, 66);
  ctx.stroke();
  ctx.restore();

  if (st.phoneRinging) {
    ctx.save();
    ctx.strokeStyle = 'rgba(215,160,92,.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 46 + i * 14 + Math.sin((st.t || 0) * 6 + i) * 3;
      ctx.beginPath();
      ctx.arc(cx, cy - 20, r, -2.5, -1.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 20, r, 1.2, 2.5);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawTable(ctx, st) {
  const cx = 985, cy = 648, rx = 218, ry = 60;
  // shadow
  shadowEllipse(ctx, cx, 782, 218, 32, 'rgba(0,0,0,.5)');
  // pedestal
  ctx.fillStyle = lg(ctx, cx - 30, 640, cx + 30, 760, [[0, '#4a3526'], [1, '#241a13']]);
  poly(ctx, [[cx - 26, cy + 20], [cx + 26, cy + 20], [cx + 42, 778], [cx - 42, 778]]);
  ctx.fill();
  ctx.fillStyle = '#241a13';
  rr(ctx, cx - 58, 774, 116, 12, 4); ctx.fill();

  // table top
  ctx.fillStyle = lg(ctx, cx - rx, cy - ry, cx + rx, cy + ry, [[0, '#7d5c42'], [0.45, '#5a4030'], [1, '#3a291f']]);
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,180,.2)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx - 8, ry - 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = rg(ctx, cx - 40, cy - 26, 10, 150, [[0, 'rgba(255,220,170,.1)'], [1, 'rgba(255,220,170,0)']]);
  ctx.beginPath(); ctx.ellipse(cx, cy, rx - 2, ry - 2, 0, 0, Math.PI * 2); ctx.fill();
  // wood grain
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx - 2, ry - 2, 0, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, (rx - 10) * i / 7, (ry - 6) * i / 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // cups
  const cupPos = [[cx - 96, cy - 6], [cx - 26, cy - 28], [cx + 56, cy - 4], [cx - 22, cy + 28]];
  cupPos.forEach(([x, y], i) => drawCup(ctx, x, y, i, st));
}

function drawCup(ctx, x, y, i, st) {
  const s = 1;
  // saucer
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 12, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lg(ctx, x - 20, y + 6, x + 20, y + 16, [[0, '#cfc7b4'], [1, '#9d937f']]);
  ctx.beginPath(); ctx.ellipse(x, y + 9, 21, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  // cup body
  ctx.fillStyle = lg(ctx, x - 12, y - 14, x + 12, y + 8, [[0, '#e2dac7'], [0.6, '#cfc6b1'], [1, '#a79d88']]);
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 12);
  ctx.quadraticCurveTo(x - 10, y + 6, x, y + 7);
  ctx.quadraticCurveTo(x + 10, y + 6, x + 12, y - 12);
  ctx.closePath();
  ctx.fill();
  // handle
  ctx.strokeStyle = '#c3b9a3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 14, y - 4, 7, -1.1, 1.4);
  ctx.stroke();
  // rim + contents
  ctx.fillStyle = '#efe8d6';
  ctx.beginPath(); ctx.ellipse(x, y - 12, 12, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = i === 0 ? 'rgba(90,60,30,.75)' : i === 1 ? 'rgba(40,60,45,.7)' : i === 2 ? 'rgba(70,30,30,.65)' : 'rgba(120,100,60,.55)';
  ctx.beginPath(); ctx.ellipse(x, y - 11.4, 9.6, 3.3, 0, 0, Math.PI * 2); ctx.fill();
  // symbol on the saucer edge (only when examined closely)
  if (st.showSymbols) {
    drawSymbol(ctx, ['triangle', 'circle', 'square', 'star'][i], x + 14, y + 14, 9, 'rgba(60,48,32,.7)');
  }
  // steam
  if (st.steam && i === 1) {
    ctx.strokeStyle = 'rgba(230,240,235,.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 18);
    ctx.bezierCurveTo(x - 6, y - 30, x + 6, y - 38, x - 2, y - 50);
    ctx.stroke();
  }
}

function drawChair(ctx, x, y, s, facing, tone) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.ellipse(0, 4, 54, 13, 0, 0, Math.PI * 2); ctx.fill();
  const wood = tone || '#3b2a24';
  if (facing === 'away') {
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-30, -56); ctx.lineTo(-37, 2);
    ctx.moveTo(30, -56); ctx.lineTo(37, 2);
    ctx.stroke();
    ctx.fillStyle = lg(ctx, -46, -64, 46, -34, [[0, wood], [1, '#241a15']]);
    ctx.beginPath(); ctx.ellipse(0, -56, 46, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lg(ctx, -38, -152, 38, -58, [[0, '#6f4d3b'], [0.5, '#543b2e'], [1, '#2a1e18']]);
    rr(ctx, -38, -152, 76, 88, 14); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    rr(ctx, -29, -143, 58, 66, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,170,.12)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-25, -128 + i * 20);
      ctx.lineTo(25, -128 + i * 20);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,220,180,.09)';
    ctx.lineWidth = 1.6;
    rr(ctx, -33, -147, 66, 76, 12); ctx.stroke();
    ctx.fillStyle = 'rgba(255,228,188,.12)';
    rr(ctx, -34, -151, 68, 5, 2); ctx.fill();
  } else {
    ctx.fillStyle = '#2a1e18';
    rr(ctx, -43, -148, 9, 82, 3); ctx.fill();
    rr(ctx, 34, -148, 9, 82, 3); ctx.fill();
    ctx.fillStyle = lg(ctx, -47, -158, 47, -132, [[0, '#5e4335'], [1, '#33241d']]);
    rr(ctx, -47, -160, 94, 27, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,228,188,.12)';
    ctx.lineWidth = 1.6;
    rr(ctx, -43, -156, 86, 4, 2); ctx.stroke();
    ctx.fillStyle = lg(ctx, -47, -82, 47, -40, [[0, '#4e372e'], [1, '#2b1f1a']]);
    ctx.beginPath(); ctx.ellipse(0, -60, 47, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,225,185,.1)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, -60, 40, 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-30, -48); ctx.lineTo(-35, 2);
    ctx.moveTo(30, -48); ctx.lineTo(35, 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChairsBack(ctx, st) {
  drawChair(ctx, 880, 606, 0.74, 'toward', '#4a342c');
  drawChair(ctx, 1090, 606, 0.74, 'toward', '#43302a');
}

function drawChairsFront(ctx, st) {
  drawChair(ctx, 862, 800, 1.04, 'away', '#43302a');
  drawChair(ctx, 1108, 800, 1.0, 'away', '#3b2a24');
}

function drawFifthChair(ctx, st) {
  const pulse = 0.5 + Math.sin((st.t || 0) * 1.6) * 0.5;
  ctx.save();
  ctx.translate(960, 742);
  ctx.globalAlpha = 0.9;
  // pale chair, slightly too tall
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  ctx.beginPath(); ctx.ellipse(0, 10, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#cfc4a8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-38, -70); ctx.lineTo(-44, 2);
  ctx.moveTo(38, -70); ctx.lineTo(44, 2);
  ctx.stroke();
  ctx.fillStyle = '#d8cdb0';
  ctx.beginPath(); ctx.ellipse(0, -66, 48, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4dac0';
  rr(ctx, -40, -176, 80, 106, 20); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  rr(ctx, -30, -166, 60, 84, 14); ctx.fill();
  // a name card on the seat
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  rr(ctx, -22, -92, 44, 22, 2); ctx.fill();
  ctx.fillStyle = 'rgba(40,32,22,.7)';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('YOU', 0, -77);
  ctx.restore();
  // halo
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rg(ctx, 960, 640, 10, 240, [[0, `rgba(215,160,92,${0.1 + pulse * 0.06})`], [1, 'rgba(215,160,92,0)']]);
  ctx.fillRect(700, 420, 520, 460);
  ctx.restore();
}

function drawLamp(ctx, st) {
  const cx = 1010;
  // cord
  ctx.strokeStyle = '#1a1a18';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, 128); ctx.stroke();
  // shade
  ctx.fillStyle = lg(ctx, cx - 78, 128, cx + 78, 200, [[0, '#5a4a34'], [1, '#2e2619']]);
  ctx.beginPath();
  ctx.moveTo(cx - 26, 126);
  ctx.lineTo(cx + 26, 126);
  ctx.lineTo(cx + 80, 196);
  ctx.lineTo(cx - 80, 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,225,170,.16)';
  ctx.beginPath();
  ctx.moveTo(cx - 22, 130);
  ctx.lineTo(cx + 22, 130);
  ctx.lineTo(cx + 66, 192);
  ctx.lineTo(cx - 66, 192);
  ctx.closePath();
  ctx.fill();
  // bulb glow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rg(ctx, cx, 200, 2, 46, [[0, 'rgba(255,240,205,.95)'], [0.35, 'rgba(255,215,150,.5)'], [1, 'rgba(255,200,120,0)']]);
  ctx.beginPath(); ctx.arc(cx, 202, 46, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawLighting(ctx, st) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // warm lamp pool
  const flick = st.flicker || 1;
  ctx.fillStyle = rg(ctx, 1010, 210, 40, 620, [[0, `rgba(255,190,110,${0.2 * flick})`], [0.5, `rgba(230,150,80,${0.07 * flick})`], [1, 'rgba(200,120,60,0)']]);
  ctx.fillRect(0, 0, VW, 760);
  // moonlight shaft from the window
  ctx.fillStyle = lg(ctx, 1200, 430, 1010, 900, [[0, 'rgba(150,190,215,.13)'], [1, 'rgba(120,160,190,.015)']]);
  poly(ctx, [[1080, 440], [1330, 440], [1245, 900], [940, 900]]);
  ctx.fill();
  // window glow
  ctx.fillStyle = rg(ctx, 1195, 275, 40, 300, [[0, 'rgba(150,190,220,.12)'], [1, 'rgba(150,190,220,0)']]);
  ctx.fillRect(950, 0, 620, 700);
  ctx.restore();

  // vignette
  vignette(ctx, VW, VH, 0.72);
  // grain
  grain(ctx, VW, VH, st.t || 0, 0.1);
}
