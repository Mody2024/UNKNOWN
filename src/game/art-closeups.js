// Close-up illustrations for each interactable prop.
import { PAL, VW, VH, rr, poly, lg, rg, drawSymbol, grain, vignette, mulberry32 } from './art.js';

function backdrop(ctx, tint = 'rgba(8,11,12,.92)') {
  ctx.fillStyle = lg(ctx, 0, 0, 0, VH, [[0, '#1c2422'], [0.55, '#141b19'], [1, '#080b0c']]);
  ctx.fillRect(0, 0, VW, VH);
  // wallpaper stripes
  for (let x = 0; x < VW; x += 46) {
    ctx.fillStyle = x % 92 === 0 ? 'rgba(255,255,255,.014)' : 'rgba(0,0,0,.06)';
    ctx.fillRect(x, 0, 23, VH);
  }
  // warm pool from the lamp above
  ctx.fillStyle = rg(ctx, VW * 0.55, -120, 40, 900, [[0, 'rgba(255,190,110,.18)'], [0.5, 'rgba(230,150,80,.05)'], [1, 'rgba(0,0,0,0)']]);
  ctx.fillRect(0, 0, VW, VH);
  // cool rim from the window
  ctx.fillStyle = lg(ctx, VW, 0, VW * 0.55, VH, [[0, 'rgba(140,175,200,.10)'], [1, 'rgba(140,175,200,0)']]);
  ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, VW, VH);
}

function surface(ctx, y, color1 = '#3a2b22', color2 = '#1b130e') {
  ctx.fillStyle = lg(ctx, 0, y, 0, VH, [[0, color1], [1, color2]]);
  ctx.fillRect(0, y, VW, VH - y);
  ctx.fillStyle = 'rgba(255,225,180,.06)';
  ctx.fillRect(0, y, VW, 2);
}

function handText(ctx, text, x, y, size, color = 'rgba(40,32,22,.85)', rotate = 0, maxWidth) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotate);
  ctx.fillStyle = color;
  ctx.font = `italic ${size}px "Iowan Old Style", Palatino, Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (maxWidth) ctx.fillText(text, 0, 0, maxWidth);
  else ctx.fillText(text, 0, 0);
  ctx.restore();
}

function paper(ctx, x, y, w, h, rot = 0, tone = 1) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.fillRect(6, 8, w, h);
  ctx.fillStyle = lg(ctx, 0, 0, w, h, [[0, `rgba(226,214,184,${tone})`], [1, `rgba(198,184,152,${tone})`]]);
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(120,100,70,.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
  // fold
  ctx.strokeStyle = 'rgba(120,100,70,.15)';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.52);
  ctx.lineTo(w, h * 0.5);
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------- telephone ------------------------------- */
export function paintPhoneCloseup(ctx, st = {}) {
  backdrop(ctx);
  surface(ctx, 660, '#2a2018', '#0e0a08');
  const cx = VW / 2, cy = 560;
  // doily
  ctx.save();
  ctx.translate(cx, 668);
  ctx.scale(1, 0.34);
  ctx.fillStyle = 'rgba(228,220,198,.28)';
  ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(228,220,198,.16)';
  ctx.lineWidth = 6;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 190, Math.sin(a) * 190, 22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  const ring = st.ringing ? Math.sin((st.t || 0) * 30) * 3 : 0;
  ctx.save();
  ctx.translate(cx + ring, cy);
  ctx.scale(2.4, 2.4);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.beginPath(); ctx.ellipse(0, 34, 78, 18, 0, 0, Math.PI * 2); ctx.fill();
  // base
  ctx.fillStyle = lg(ctx, -70, -40, 70, 50, [[0, '#5e5c55'], [0.45, '#3a3934'], [1, '#191917']]);
  rr(ctx, -70, -34, 140, 62, 16); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.06)';
  rr(ctx, -64, -31, 128, 12, 8); ctx.fill();
  // dial
  const dialAng = st.dialAngle || 0;
  ctx.fillStyle = '#6a6862';
  ctx.beginPath(); ctx.arc(0, 8, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfc9b8';
  ctx.beginPath(); ctx.arc(0, 8, 26, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(0, 8);
  ctx.rotate(dialAng);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = '#141412';
    ctx.beginPath(); ctx.arc(Math.cos(a) * 18, Math.sin(a) * 18, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.font = 'bold 4.6px Georgia, serif';
    ctx.textAlign = 'center';
    const num = String((i + 1) % 10);
    ctx.fillText(num, Math.cos(a) * 24.5, 8 + Math.sin(a) * 24.5);
  }
  ctx.restore();
  ctx.fillStyle = '#6a6a64';
  ctx.beginPath(); ctx.arc(0, 8, 6, 0, Math.PI * 2); ctx.fill();
  // handset
  ctx.save();
  ctx.translate(0, -44);
  ctx.fillStyle = lg(ctx, -74, -18, 74, 16, [[0, '#4c4a44'], [0.45, '#33322d'], [1, '#171715']]);
  rr(ctx, -74, -13, 148, 26, 13); ctx.fill();
  ctx.fillStyle = '#262624';
  ctx.beginPath(); ctx.ellipse(-62, 0, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(62, 0, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  rr(ctx, -54, -11, 108, 4, 2); ctx.fill();
  // earpiece holes
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-66 + i * 2.4, 0, 0.9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // cord
  ctx.strokeStyle = '#191917';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-56, 22);
  ctx.bezierCurveTo(-96, 34, -70, 54, -104, 62);
  ctx.stroke();
  ctx.restore();

  if (st.ringing) {
    ctx.save();
    ctx.strokeStyle = 'rgba(215,160,92,.45)';
    for (let i = 0; i < 4; i++) {
      const r = 190 + i * 34 + Math.sin((st.t || 0) * 5 + i) * 6;
      ctx.lineWidth = 3 - i * 0.4;
      ctx.beginPath(); ctx.arc(cx, cy - 100, r, -2.6, -1.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy - 100, r, 1.5, 2.6); ctx.stroke();
    }
    ctx.restore();
  }
  vignette(ctx, VW, VH, 0.75);
  grain(ctx, VW, VH, st.t || 0, 0.08);
}

/* --------------------------------- shelf -------------------------------- */
export const BOOKS = [
  { id: 'tides', title: 'Tides & Other Liars', h: 74, w: 26, color: '#3f4a3a' },
  { id: 'hours', title: 'A House of Small Hours', h: 88, w: 32, color: '#5a3a2c' },
  { id: 'guest', title: 'The Guest List', h: 66, w: 22, color: '#4a3a52' },
  { id: 'locks', title: 'On Locks and Longing', h: 92, w: 30, color: '#2f3f46' },
  { id: 'marg', title: 'Marginalia', h: 70, w: 24, color: '#6a4a2e' },
  { id: 'almanac', title: 'Cold Water Almanac', h: 80, w: 28, color: '#5c2f2f' },
];

export function paintShelfCloseup(ctx, st = {}) {
  backdrop(ctx);
  const x = 210, y = 110, w = 1180, h = 690;
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  rr(ctx, x - 16, y - 16, w + 32, h + 32, 6); ctx.fill();
  ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, '#3d2c21'], [0.5, '#2c2018'], [1, '#1d150f']]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#140e0a';
  ctx.fillRect(x + 22, y + 22, w - 44, h - 44);

  const shelves = 3;
  const sh = (h - 44) / shelves;
  const rnd = mulberry32(77);
  for (let s = 0; s < shelves; s++) {
    const sy = y + 22 + s * sh;
    ctx.fillStyle = lg(ctx, x + 18, sy + sh - 22, x + w - 18, sy + sh, [[0, '#543c2b'], [1, '#241a12']]);
    ctx.fillRect(x + 18, sy + sh - 22, w - 36, 22);
    ctx.fillStyle = 'rgba(255,235,190,.07)';
    ctx.fillRect(x + 18, sy + sh - 22, w - 36, 2);

    if (s === 0) {
      // the six named books, facing out
      let bx = x + 70;
      for (const b of BOOKS) {
        const hovered = st.hoverBook === b.id;
        const pulled = st.pulledBook === b.id;
        const off = pulled ? -46 : hovered ? -16 : 0;
        const bh = b.h * 3.2;
        const bw = b.w * 2.6;
        ctx.save();
        ctx.translate(bx + off, sy + sh - 22);
        // shadow
        ctx.fillStyle = 'rgba(0,0,0,.4)';
        ctx.fillRect(4, -bh + 6, bw, bh);
        ctx.fillStyle = b.color;
        ctx.fillRect(0, -bh, bw, bh);
        ctx.fillStyle = 'rgba(255,255,255,.08)';
        ctx.fillRect(0, -bh, 3, bh);
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(bw - 3, -bh, 3, bh);
        // gold bands
        ctx.fillStyle = 'rgba(220,190,130,.5)';
        ctx.fillRect(6, -bh + 26, bw - 12, 3);
        ctx.fillRect(6, -bh + 42, bw - 12, 3);
        // title
        ctx.save();
        ctx.translate(bw / 2 + 4, -bh / 2 - 10);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = 'rgba(240,225,190,.82)';
        ctx.font = `italic ${Math.min(21, bw * 0.42)}px "Iowan Old Style", Palatino, Georgia, serif`;
        ctx.textAlign = 'left';
        ctx.fillText(b.title, -bh / 2 + 30, 0, bh - 60);
        ctx.restore();
        ctx.restore();
        bx += bw + 26;
      }
    } else {
      // generic spines
      let bx = x + 40;
      while (bx < x + w - 60) {
        const bw = 14 + rnd() * 26;
        const bh = sh - 60 - rnd() * 40;
        ctx.fillStyle = ['#4a3327', '#3a4238', '#453a4d', '#5b4128', '#33424a'][Math.floor(rnd() * 5)];
        ctx.fillRect(bx, sy + sh - 22 - bh, bw, bh);
        ctx.fillStyle = 'rgba(255,255,255,.06)';
        ctx.fillRect(bx, sy + sh - 22 - bh, 2, bh);
        bx += bw + 2;
      }
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(x, y, 22, h);
  ctx.fillRect(x + w - 22, y, 22, h);

  if (st.note) {
    paper(ctx, 980, 560, 300, 180, -0.06);
    handText(ctx, st.note, 1004, 606, 21, 'rgba(50,40,28,.85)', -0.06, 250);
  }
  vignette(ctx, VW, VH, 0.8);
  grain(ctx, VW, VH, st.t || 0, 0.08);
}

/* --------------------------------- clock -------------------------------- */
export function paintClockCloseup(ctx, st = {}) {
  backdrop(ctx, 'rgba(6,9,9,.86)');
  const cx = VW / 2, cy = 400, R = 268;
  // case
  ctx.fillStyle = lg(ctx, cx - 300, 60, cx + 300, 800, [[0, '#4a3526'], [0.5, '#31231a'], [1, '#1c1410']]);
  rr(ctx, cx - 300, 50, 600, 760, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,170,.1)';
  ctx.lineWidth = 3;
  rr(ctx, cx - 288, 62, 576, 736, 20); ctx.stroke();

  // face
  ctx.fillStyle = '#0d100e';
  ctx.beginPath(); ctx.arc(cx, cy, R + 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lg(ctx, cx - R, cy - R, cx + R, cy + R, [[0, '#e8dcbe'], [0.55, '#d2c4a2'], [1, '#a99a79']]);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  // patina
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = rg(ctx, cx - 80, cy - 100, 20, 260, [[0, 'rgba(255,255,255,.16)'], [1, 'rgba(120,100,60,.14)']]);
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.restore();

  // numerals
  ctx.fillStyle = '#2a2318';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * (R - 46), cy + Math.sin(a) * (R - 46));
    ctx.rotate(a + Math.PI / 2);
    ctx.font = '42px Georgia, serif';
    ctx.fillText(n, 0, 0);
    ctx.restore();
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const r0 = R - 18, r1 = R - (i % 5 === 0 ? 34 : 26);
    ctx.strokeStyle = 'rgba(40,32,20,.5)';
    ctx.lineWidth = i % 5 === 0 ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }
  // engraved inner ring text
  ctx.save();
  ctx.strokeStyle = 'rgba(60,48,30,.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(cx, cy, R - 62, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // hands
  const hh = st.hours ?? 10;
  const mm = st.minutes ?? 10;
  const hAng = ((hh % 12) / 12 + mm / 720) * Math.PI * 2 - Math.PI / 2;
  const mAng = (mm / 60) * Math.PI * 2 - Math.PI / 2;
  const drawHand = (ang, len, wid, col = '#241d14') => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-wid / 2, 30);
    ctx.lineTo(-wid / 2, -len);
    ctx.lineTo(0, -len - 22);
    ctx.lineTo(wid / 2, -len);
    ctx.lineTo(wid / 2, 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawHand(hAng, R * 0.52, 20);
  drawHand(mAng, R * 0.8, 13);
  ctx.fillStyle = PAL.brassHi;
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();

  // brass plate under the face
  ctx.fillStyle = lg(ctx, cx - 150, 720, cx + 150, 770, [[0, PAL.brass], [0.5, PAL.brassHi], [1, PAL.brassDark]]);
  rr(ctx, cx - 150, 722, 300, 46, 4); ctx.fill();
  ctx.fillStyle = 'rgba(45,32,12,.72)';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(st.plate || 'waste the minute, keep the hour', cx, 752, 270);

  if (st.keyhole) {
    ctx.fillStyle = PAL.brassDark;
    rr(ctx, cx + 214, 722, 42, 56, 4); ctx.fill();
    ctx.fillStyle = '#0a0a08';
    ctx.beginPath(); ctx.arc(cx + 235, 740, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx + 231, 742, 8, 22);
  }

  // open case interior
  if (st.open) {
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = lg(ctx, 0, 780, 0, VH, [[0, '#0d1210'], [1, '#050707']]);
    ctx.fillRect(0, 780, VW, VH - 780);
    ctx.fillStyle = 'rgba(215,160,92,.16)';
    ctx.fillRect(0, 780, VW, 3);
    ctx.restore();
  }
  vignette(ctx, VW, VH, 0.8);
  grain(ctx, VW, VH, st.t || 0, 0.08);
}

/* -------------------------------- painting ------------------------------- */
export function paintPaintingCloseup(ctx, st = {}) {
  backdrop(ctx, 'rgba(5,7,8,.86)');
  const x = 300, y = 80, w = 1000, h = 740;
  // frame
  ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, '#8a6c36'], [0.35, '#c9a765'], [0.62, '#6a5226'], [1, '#9b7b3f']]);
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)';
  ctx.lineWidth = 3;
  rr(ctx, x + 2, y + 2, w - 4, h - 4, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,.28)';
  ctx.lineWidth = 2;
  rr(ctx, x + 24, y + 24, w - 48, h - 48, 3); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,44,18,.5)';
  ctx.lineWidth = 1.5;
  rr(ctx, x + 34, y + 34, w - 68, h - 68, 2); ctx.stroke();

  const cx = x + 44, cy = y + 44, cw = w - 88, ch = h - 128;
  ctx.fillStyle = lg(ctx, cx, cy, cx, cy + ch, [[0, '#2f2c23'], [0.55, '#232019'], [1, '#14130e']]);
  ctx.fillRect(cx, cy, cw, ch);

  ctx.save();
  ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.clip();

  // painted room behind the sitters
  ctx.fillStyle = 'rgba(64,74,66,.28)';
  ctx.fillRect(cx, cy, cw, ch * 0.72);
  ctx.fillStyle = 'rgba(30,34,30,.4)';
  ctx.fillRect(cx, cy + ch * 0.72, cw, ch * 0.28);
  // painted window (cold)
  ctx.fillStyle = 'rgba(120,155,175,.14)';
  ctx.fillRect(cx + cw * 0.7, cy + ch * 0.1, cw * 0.17, ch * 0.3);
  ctx.strokeStyle = 'rgba(20,24,24,.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + cw * 0.785, cy + ch * 0.1); ctx.lineTo(cx + cw * 0.785, cy + ch * 0.4);
  ctx.moveTo(cx + cw * 0.7, cy + ch * 0.25); ctx.lineTo(cx + cw * 0.87, cy + ch * 0.25);
  ctx.stroke();
  // painted clock
  ctx.fillStyle = 'rgba(44,34,24,.7)';
  ctx.fillRect(cx + cw * 0.09, cy + ch * 0.12, cw * 0.085, ch * 0.42);
  ctx.fillStyle = 'rgba(196,178,142,.3)';
  ctx.beginPath(); ctx.arc(cx + cw * 0.132, cy + ch * 0.21, cw * 0.026, 0, Math.PI * 2); ctx.fill();

  // the table
  const baseY = cy + ch * 0.82;
  ctx.fillStyle = 'rgba(74,52,36,.55)';
  ctx.beginPath();
  ctx.ellipse(cx + cw / 2, baseY, cw * 0.38, ch * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 5; i++) {
    const fx = cx + cw * 0.13 + i * (cw * 0.74 / 4);
    const erased = i === 4;
    const sc = i === 2 ? 1.07 : 1;
    ctx.save();
    ctx.translate(fx, baseY);
    ctx.scale(sc, sc);
    // chair back
    ctx.fillStyle = 'rgba(18,16,12,.6)';
    rr(ctx, -cw * 0.056, -ch * 0.35, cw * 0.112, ch * 0.31, 8); ctx.fill();
    // body silhouette
    ctx.fillStyle = erased ? 'rgba(206,198,176,.13)' : 'rgba(22,20,16,.95)';
    ctx.beginPath();
    ctx.moveTo(-cw * 0.066, 0);
    ctx.quadraticCurveTo(-cw * 0.06, -ch * 0.25, -cw * 0.032, -ch * 0.3);
    ctx.quadraticCurveTo(0, -ch * 0.33, cw * 0.032, -ch * 0.3);
    ctx.quadraticCurveTo(cw * 0.06, -ch * 0.25, cw * 0.066, 0);
    ctx.closePath();
    ctx.fill();
    // rim light on the left shoulder
    ctx.strokeStyle = erased ? 'rgba(220,212,190,.1)' : 'rgba(210,170,120,.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.066, -ch * 0.02);
    ctx.quadraticCurveTo(-cw * 0.06, -ch * 0.25, -cw * 0.032, -ch * 0.3);
    ctx.stroke();
    // head
    const hy = -ch * 0.375;
    ctx.fillStyle = erased ? 'rgba(206,198,176,.12)' : 'rgba(30,27,22,.98)';
    ctx.beginPath(); ctx.arc(0, hy, cw * 0.03, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = erased ? 'rgba(230,222,200,.12)' : 'rgba(214,176,128,.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, hy, cw * 0.03, -2.4, -0.5); ctx.stroke();
    if (erased) {
      ctx.strokeStyle = 'rgba(230,222,200,.35)';
      ctx.lineWidth = 2;
      for (let k = 0; k < 8; k++) {
        ctx.beginPath();
        ctx.moveTo(-cw * 0.045, hy - cw * 0.035 + k * cw * 0.0095);
        ctx.lineTo(cw * 0.045, hy + cw * 0.028 + k * cw * 0.0075);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // cups on the painted table
  for (let i = 0; i < 4; i++) {
    const px = cx + cw * 0.29 + i * cw * 0.14;
    ctx.fillStyle = 'rgba(222,212,186,.4)';
    ctx.beginPath(); ctx.ellipse(px, baseY - ch * 0.015, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(150,140,115,.35)';
    ctx.beginPath(); ctx.ellipse(px, baseY - ch * 0.015, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
  }

  // varnish + craquelure
  ctx.fillStyle = rg(ctx, cx + cw * 0.32, cy + ch * 0.22, 20, 560, [[0, 'rgba(255,235,190,.1)'], [1, 'rgba(255,235,190,0)']]);
  ctx.fillRect(cx, cy, cw, ch);
  ctx.strokeStyle = 'rgba(255,240,200,.045)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 18; i++) {
    const rx = cx + ((i * 97) % cw);
    const ry = cy + ((i * 131) % ch);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + 14, ry + 9);
    ctx.lineTo(rx + 6, ry + 22);
    ctx.stroke();
  }
  // inner vignette
  ctx.fillStyle = rg(ctx, cx + cw / 2, cy + ch / 2, ch * 0.25, ch * 0.85, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(4,6,6,.75)']]);
  ctx.fillRect(cx, cy, cw, ch);
  ctx.restore();

  // brass plaque on the bottom rail
  const pw = 420;
  ctx.fillStyle = lg(ctx, cx + cw / 2 - pw / 2, y + h - 78, cx + cw / 2 + pw / 2, y + h - 34, [[0, PAL.brass], [0.5, PAL.brassHi], [1, PAL.brassDark]]);
  rr(ctx, cx + cw / 2 - pw / 2, y + h - 78, pw, 44, 3); ctx.fill();
  ctx.fillStyle = 'rgba(40,30,14,.75)';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(st.plaque || 'The Last Supper, or Something Like It', cx + cw / 2, y + h - 55, pw - 26);
  ctx.textBaseline = 'alphabetic';

  // glass reflection
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#dff0f2';
  poly(ctx, [[cx + 40, cy], [cx + 120, cy], [cx + 30, cy + ch], [cx - 10, cy + ch]]);
  ctx.fill();
  ctx.restore();

  if (st.back) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(6,8,8,.86)';
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();
    ctx.save();
    ctx.translate(cx + cw, cy);
    ctx.scale(-1, 1);
    ctx.fillStyle = '#ded5bf';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(52,42,30,.85)';
    ctx.font = 'italic 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.backText || '5140', cw / 2, ch * 0.42);
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillStyle = 'rgba(80,64,44,.7)';
    ctx.fillText('read it in a mirror, like everything else', cw / 2, ch * 0.52);
    ctx.fillText('E.', cw * 0.2, ch * 0.3);
    ctx.restore();
  }

  vignette(ctx, VW, VH, 0.85);
  grain(ctx, VW, VH, st.t || 0, 0.09);
}

/* ---------------------------------- desk --------------------------------- */
export function paintDeskCloseup(ctx, st = {}) {
  backdrop(ctx);
  surface(ctx, 430, '#4a3526', '#150f0b');
  // table grain
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,.14)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 460 + i * 46);
    ctx.bezierCurveTo(500, 452 + i * 46, 1100, 470 + i * 46, VW, 456 + i * 46);
    ctx.stroke();
  }
  ctx.restore();

  // cups in a row
  const cups = st.cups || ['triangle', 'circle', 'square', 'star'];
  cups.forEach((sym, i) => {
    const x = 330 + i * 300;
    const y = 520;
    const sel = st.selectedCup === i;
    if (sel) {
      ctx.fillStyle = rg(ctx, x, y - 20, 10, 160, [[0, 'rgba(215,160,92,.22)'], [1, 'rgba(215,160,92,0)']]);
      ctx.fillRect(x - 160, y - 180, 320, 320);
    }
    // saucer
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(x + 4, y + 66, 108, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lg(ctx, x - 100, y + 30, x + 100, y + 80, [[0, '#ded5c1'], [1, '#a49a85']]);
    ctx.beginPath(); ctx.ellipse(x, y + 52, 104, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,50,.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 52, 88, 22, 0, 0, Math.PI * 2); ctx.stroke();
    // body
    ctx.fillStyle = lg(ctx, x - 60, y - 60, x + 60, y + 40, [[0, '#efe7d4'], [0.55, '#d8cfba'], [1, '#a79d87']]);
    ctx.beginPath();
    ctx.moveTo(x - 58, y - 40);
    ctx.quadraticCurveTo(x - 48, y + 44, x, y + 46);
    ctx.quadraticCurveTo(x + 48, y + 44, x + 58, y - 40);
    ctx.closePath();
    ctx.fill();
    // handle
    ctx.strokeStyle = '#c9bfa9';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(x + 66, y - 4, 26, -1.2, 1.3); ctx.stroke();
    // rim
    ctx.fillStyle = '#f2ebd9';
    ctx.beginPath(); ctx.ellipse(x, y - 40, 58, 20, 0, 0, Math.PI * 2); ctx.fill();
    // residue
    const residues = ['rgba(88,58,30,.72)', 'rgba(44,62,46,.7)', 'rgba(74,28,28,.62)', 'rgba(120,100,60,.5)'];
    ctx.fillStyle = residues[i % 4];
    ctx.beginPath(); ctx.ellipse(x, y - 38, 46, 15, 0, 0, Math.PI * 2); ctx.fill();
    // symbol under the saucer, visible when flipped
    if (st.symbolVisible) {
      drawSymbol(ctx, sym, x, y + 54, 34, 'rgba(52,42,28,.75)');
    }
    // serial on the base rim (mechanical)
    if (st.baseVisible) {
      ctx.fillStyle = 'rgba(40,32,20,.6)';
      ctx.font = '13px "SF Mono", Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(st.baseDigits ? st.baseDigits[i] : '', x, y + 80);
    }
  });

  // drawer
  const dx = 210, dy = 690, dw = 1180, dh = 150;
  if (st.drawerOpen) {
    // interior
    ctx.fillStyle = '#0a0806';
    rr(ctx, dx, dy - 24, dw, 90, 4); ctx.fill();
    ctx.fillStyle = 'rgba(215,160,92,.1)';
    ctx.fillRect(dx + 20, dy - 10, dw - 40, 4);
    // contents: letter, key, card
    paper(ctx, dx + 80, dy - 18, 300, 150, -0.04);
    handText(ctx, 'I kept the seats warm.', dx + 106, dy + 40, 22, 'rgba(50,40,28,.8)', -0.04);
    handText(ctx, 'You never asked for whom.', dx + 106, dy + 74, 22, 'rgba(50,40,28,.8)', -0.04);
    ctx.fillStyle = PAL.brassHi;
    rr(ctx, dx + 470, dy - 6, 90, 22, 4); ctx.fill();
    ctx.strokeStyle = PAL.brass;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(dx + 486, dy + 5, 18, 0, Math.PI * 2); ctx.stroke();
    // call card
    paper(ctx, dx + 640, dy - 16, 320, 130, 0.03);
    ctx.fillStyle = 'rgba(40,32,22,.85)';
    ctx.font = 'bold 34px "SF Mono", Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(st.callNumber || '553 - ????', dx + 800, dy + 44);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = 'rgba(80,64,44,.8)';
    ctx.fillText('the last number dialled', dx + 800, dy + 74);
  } else {
    ctx.fillStyle = lg(ctx, dx, dy, dx, dy + dh, [[0, '#4a3526'], [1, '#241a13']]);
    rr(ctx, dx, dy, dw, dh, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.4)';
    ctx.lineWidth = 2;
    rr(ctx, dx + 16, dy + 16, dw - 32, dh - 32, 3); ctx.stroke();
    // four brass dials
    for (let i = 0; i < 4; i++) {
      const px = dx + dw / 2 - 150 + i * 100;
      ctx.fillStyle = PAL.brassDark;
      ctx.beginPath(); ctx.arc(px, dy + dh / 2, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lg(ctx, px - 24, dy + dh / 2 - 24, px + 24, dy + dh / 2 + 24, [[0, PAL.brassHi], [1, PAL.brass]]);
      ctx.beginPath(); ctx.arc(px, dy + dh / 2, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a2318';
      ctx.font = 'bold 26px "SF Mono", Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String((st.dials && st.dials[i]) ?? 0), px, dy + dh / 2 + 1);
    }
    // pull
    ctx.fillStyle = PAL.brass;
    rr(ctx, dx + dw / 2 - 70, dy + dh - 26, 140, 14, 7); ctx.fill();
  }

  vignette(ctx, VW, VH, 0.82);
  grain(ctx, VW, VH, st.t || 0, 0.08);
}

/* ---------------------------------- door --------------------------------- */
export function paintDoorCloseup(ctx, st = {}) {
  backdrop(ctx, 'rgba(6,8,9,.9)');
  const x = 520, y = 20, w = 560, h = 860;
  ctx.fillStyle = lg(ctx, x - 30, y, x + w + 30, y, [[0, '#2a1e16'], [0.5, '#4a382a'], [1, '#2a1e16']]);
  ctx.fillRect(x - 30, y - 10, w + 60, h + 10);
  ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, '#4c3728'], [0.45, '#3a2a1f'], [1, '#251a13']]);
  ctx.fillRect(x, y, w, h);
  // panels
  [[40, 40, w - 80, 300], [40, 380, w - 80, 230], [40, 650, w - 80, 170]].forEach(([px, py, pw, ph]) => {
    ctx.fillStyle = 'rgba(0,0,0,.24)';
    rr(ctx, x + px, y + py, pw, ph, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(235,205,155,.09)';
    ctx.lineWidth = 3;
    rr(ctx, x + px + 10, y + py + 10, pw - 20, ph - 20, 3); ctx.stroke();
  });
  // name plate
  ctx.fillStyle = lg(ctx, x + 120, y + 96, x + w - 120, y + 170, [[0, PAL.brass], [0.45, PAL.brassHi], [1, PAL.brassDark]]);
  rr(ctx, x + 120, y + 96, w - 240, 74, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  ctx.lineWidth = 2;
  rr(ctx, x + 128, y + 104, w - 256, 58, 3); ctx.stroke();
  ctx.fillStyle = 'rgba(35,26,12,.78)';
  ctx.font = 'italic 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(st.plate || '— — — — —', x + w / 2, y + 134);
  // handle
  ctx.fillStyle = PAL.brassHi;
  ctx.beginPath(); ctx.arc(x + w - 70, y + 430, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.beginPath(); ctx.arc(x + w - 70, y + 430, 7, 0, Math.PI * 2); ctx.fill();
  // keyhole plate
  ctx.fillStyle = PAL.brassDark;
  rr(ctx, x + w - 92, y + 470, 46, 70, 5); ctx.fill();
  ctx.fillStyle = '#070706';
  ctx.beginPath(); ctx.arc(x + w - 69, y + 492, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + w - 74, y + 495, 10, 32);

  // light under the door
  ctx.fillStyle = lg(ctx, 0, y + h - 60, 0, VH, [[0, 'rgba(255,190,110,0)'], [1, 'rgba(255,190,110,.22)']]);
  ctx.fillRect(0, y + h - 60, VW, VH);
  vignette(ctx, VW, VH, 0.88);
  grain(ctx, VW, VH, st.t || 0, 0.09);
}

/* ----------------------------------- tv ---------------------------------- */
export function paintTvCloseup(ctx, st = {}) {
  backdrop(ctx, 'rgba(4,6,7,.94)');
  const x = 430, y = 130, w = 740, h = 600;
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  rr(ctx, x - 18, y - 18, w + 36, h + 36, 20); ctx.fill();
  ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, '#3c3c38'], [0.5, '#2a2a27'], [1, '#171715']]);
  rr(ctx, x, y, w, h, 18); ctx.fill();
  const sx = x + 40, sy = y + 40, sw = w - 150, sh = h - 80;
  ctx.fillStyle = '#070b0a';
  rr(ctx, sx, sy, sw, sh, 26); ctx.fill();
  ctx.save();
  rr(ctx, sx, sy, sw, sh, 26); ctx.clip();
  // static
  const rnd = mulberry32(Math.floor((st.t || 0) * 8));
  for (let i = 0; i < 90; i++) {
    const yy = sy + rnd() * sh;
    ctx.fillStyle = `rgba(200,225,215,${0.02 + rnd() * 0.09})`;
    ctx.fillRect(sx, yy, sw, 1 + rnd() * 3);
  }
  ctx.fillStyle = 'rgba(120,170,160,.05)';
  ctx.fillRect(sx, sy, sw, sh);
  if (st.menu) {
    ctx.fillStyle = 'rgba(6,10,9,.82)';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = 'rgba(220,235,225,.85)';
    ctx.font = '34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('UNKNOWN', sx + sw / 2, sy + 110);
    ctx.font = '16px "SF Mono", Menlo, monospace';
    ctx.fillStyle = 'rgba(200,220,210,.6)';
    ctx.fillText('CHAPTER 01 · SOMEBODY IS STILL HERE', sx + sw / 2, sy + 145);
    ctx.strokeStyle = 'rgba(200,220,210,.18)';
    ctx.beginPath(); ctx.moveTo(sx + 80, sy + 175); ctx.lineTo(sx + sw - 80, sy + 175); ctx.stroke();
    const items = st.menuItems || ['CONTINUE', 'NEW GAME', 'SETTINGS', 'CREDITS'];
    items.forEach((it, i) => {
      ctx.fillStyle = i === (st.menuIndex || 0) ? 'rgba(230,200,140,.95)' : 'rgba(190,205,195,.5)';
      ctx.font = '15px "SF Mono", Menlo, monospace';
      ctx.fillText((i === (st.menuIndex || 0) ? '> ' : '') + it, sx + sw / 2, sy + 225 + i * 44);
    });
    ctx.fillStyle = 'rgba(150,170,160,.4)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(st.footer || 'you are watching yourself decide', sx + sw / 2, sy + sh - 40);
  } else {
    ctx.fillStyle = 'rgba(220,235,225,.35)';
    ctx.font = '22px "SF Mono", Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NO SIGNAL', sx + sw / 2, sy + sh / 2);
  }
  // scanlines
  for (let yy = sy; yy < sy + sh; yy += 4) {
    ctx.fillStyle = 'rgba(0,0,0,.14)';
    ctx.fillRect(sx, yy, sw, 1.4);
  }
  ctx.restore();
  // knobs
  ctx.fillStyle = '#151513';
  for (let i = 0; i < 2; i++) {
    ctx.beginPath(); ctx.arc(x + w - 60, y + 120 + i * 90, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.fillRect(x + w - 84, y + 118 + i * 90, 48, 3);
    ctx.fillStyle = '#151513';
  }
  vignette(ctx, VW, VH, 0.9);
  grain(ctx, VW, VH, st.t || 0, 0.12);
}

/* ---------------------------------- photo -------------------------------- */
export function paintPhotoCloseup(ctx, st = {}) {
  backdrop(ctx, 'rgba(5,7,7,.9)');
  const x = 470, y = 110, w = 660, h = 660;
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  ctx.fillRect(x + 16, y + 18, w, h);
  ctx.fillStyle = '#e6dfcc';
  ctx.fillRect(x, y, w, h);
  const ix = x + 30, iy = y + 30, iw = w - 60, ih = h - 130;
  ctx.fillStyle = lg(ctx, ix, iy, ix, iy + ih, [[0, '#5a5a4c'], [0.5, '#3a3a30'], [1, '#26261f']]);
  ctx.fillRect(ix, iy, iw, ih);
  // room in the photo
  ctx.fillStyle = 'rgba(120,110,85,.35)';
  ctx.fillRect(ix, iy, iw, ih * 0.72);
  ctx.fillStyle = 'rgba(70,66,52,.5)';
  ctx.fillRect(ix, iy + ih * 0.72, iw, ih * 0.28);
  // the clock, showing the hour
  const clx = ix + iw * 0.14, cly = iy + ih * 0.18, clw = iw * 0.13, clh = ih * 0.5;
  ctx.fillStyle = 'rgba(60,48,34,.85)';
  ctx.fillRect(clx, cly, clw, clh);
  ctx.fillStyle = 'rgba(220,210,180,.85)';
  ctx.beginPath(); ctx.arc(clx + clw / 2, cly + clw / 2, clw * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(30,26,20,.8)';
  ctx.lineWidth = 3;
  const hourAng = ((st.photoHour ?? 4) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(clx + clw / 2, cly + clw / 2);
  ctx.lineTo(clx + clw / 2 + Math.cos(hourAng) * clw * 0.18, cly + clw / 2 + Math.sin(hourAng) * clw * 0.18);
  ctx.stroke();
  // table and figures
  ctx.fillStyle = 'rgba(90,70,50,.9)';
  ctx.beginPath();
  ctx.ellipse(ix + iw * 0.55, iy + ih * 0.74, iw * 0.34, ih * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const fx = ix + iw * 0.3 + i * iw * 0.13;
    const erased = i === 4;
    ctx.fillStyle = erased ? 'rgba(200,190,170,.22)' : 'rgba(20,18,15,.9)';
    ctx.beginPath();
    ctx.ellipse(fx, iy + ih * 0.62, iw * 0.032, ih * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = erased ? 'rgba(210,200,180,.2)' : 'rgba(170,150,125,.7)';
    ctx.beginPath(); ctx.arc(fx, iy + ih * 0.47, iw * 0.022, 0, Math.PI * 2); ctx.fill();
    if (erased) {
      ctx.strokeStyle = 'rgba(230,220,195,.4)';
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 7; k++) {
        ctx.beginPath();
        ctx.moveTo(fx - iw * 0.03, iy + ih * 0.45 + k * 3);
        ctx.lineTo(fx + iw * 0.03, iy + ih * 0.48 + k * 2.4);
        ctx.stroke();
      }
    }
  }
  // four cups
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(215,205,180,.55)';
    ctx.beginPath(); ctx.ellipse(ix + iw * 0.36 + i * iw * 0.13, iy + ih * 0.72, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // film grain + vignette on the photo
  ctx.save();
  ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
  grain(ctx, VW, VH, st.t || 0, 0.22);
  ctx.restore();

  // caption
  ctx.fillStyle = 'rgba(60,50,36,.85)';
  ctx.font = 'italic 22px "Iowan Old Style", Palatino, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(st.caption || 'the four of us, and the chair nobody used', x + w / 2, y + h - 46);

  if (st.back) {
    // the reverse: mirrored handwriting
    ctx.save();
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.fillStyle = '#e6dfcc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(50,40,28,.8)';
    ctx.font = 'italic 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.backText || '0417', w / 2, h * 0.45);
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillStyle = 'rgba(80,64,44,.7)';
    ctx.fillText(st.backNote || 'read it in a mirror, like everything else', w / 2, h * 0.55);
    ctx.restore();
  }
  vignette(ctx, VW, VH, 0.8);
  grain(ctx, VW, VH, st.t || 0, 0.09);
}

/* -------------------------------- strips --------------------------------- */
export function paintStrip(ctx, index, w, h, st = {}) {
  ctx.clearRect(0, 0, w, h);
  const rnd = mulberry32(11 + index);
  const solo = st.mode === 'solo';
  // The clock is always at the left of the photograph and the door at the right.
  const clockIdx = solo ? 0 : 1;
  const doorIdx = solo ? 1 : 0;
  const role = index === clockIdx ? 'clock' : index === doorIdx ? 'door' : 'figures';
  const border = role === 'clock' ? 'left' : role === 'door' ? 'right' : null;

  ctx.fillStyle = '#e6dfcc';
  ctx.fillRect(0, 0, w, h);
  const pad = border ? 7 : 0;
  const ix = border === 'left' ? pad : 0;
  const iw = w - pad;
  const iy = 7, ih = h - 20;
  ctx.save();
  ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
  ctx.fillStyle = lg(ctx, ix, iy, ix, iy + ih, [[0, '#5c5a4a'], [0.5, '#3c3c31'], [1, '#27271f']]);
  ctx.fillRect(ix, iy, iw, ih);
  ctx.fillStyle = 'rgba(112,104,80,.65)';
  ctx.fillRect(ix, iy, iw, ih * 0.72);
  ctx.fillStyle = 'rgba(70,66,52,.55)';
  ctx.fillRect(ix, iy + ih * 0.72, iw, ih * 0.28);

  if (role === 'clock') {
    const cx = ix + iw * 0.5, cy = iy + ih * 0.34, r = Math.min(iw, ih) * 0.27;
    ctx.fillStyle = 'rgba(60,48,34,.92)';
    ctx.fillRect(cx - r * 1.05, cy - r * 1.2, r * 2.1, r * 3.6);
    ctx.fillStyle = 'rgba(222,212,182,.92)';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(30,26,20,.85)';
    ctx.lineWidth = 2;
    const a = ((st.photoHour ?? 4) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * 0.58, cy + Math.sin(a) * r * 0.58); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - r * 0.78); ctx.stroke();
    // table edge continuing to the right
    ctx.fillStyle = 'rgba(96,72,50,.85)';
    ctx.beginPath(); ctx.ellipse(ix + iw * 0.95, iy + ih * 0.8, iw * 0.3, ih * 0.06, 0, 0, Math.PI * 2); ctx.fill();
  } else if (role === 'figures') {
    for (let i = 0; i < 3; i++) {
      const fx = ix + iw * (0.18 + i * 0.32);
      const erased = i === 2;
      ctx.fillStyle = 'rgba(22,20,16,.92)';
      ctx.beginPath(); ctx.ellipse(fx, iy + ih * 0.64, iw * 0.075, ih * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = erased ? 'rgba(212,202,180,.35)' : 'rgba(178,158,130,.8)';
      ctx.beginPath(); ctx.arc(fx, iy + ih * 0.4, iw * 0.045, 0, Math.PI * 2); ctx.fill();
      if (erased) {
        ctx.strokeStyle = 'rgba(236,226,200,.45)';
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 8; k++) {
          ctx.beginPath();
          ctx.moveTo(fx - iw * 0.05, iy + ih * 0.36 + k * 3);
          ctx.lineTo(fx + iw * 0.05, iy + ih * 0.43 + k * 2.4);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = 'rgba(96,72,50,.8)';
    ctx.beginPath(); ctx.ellipse(ix + iw * 0.5, iy + ih * 0.8, iw * 0.5, ih * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    // the door and the end of the table
    ctx.fillStyle = 'rgba(74,55,40,.9)';
    ctx.fillRect(ix + iw * 0.42, iy, iw * 0.58, ih);
    ctx.fillStyle = 'rgba(212,192,150,.5)';
    ctx.fillRect(ix + iw * 0.52, iy + ih * 0.16, iw * 0.34, ih * 0.05);
    ctx.fillStyle = 'rgba(215,205,180,.4)';
    ctx.beginPath(); ctx.ellipse(ix + iw * 0.22, iy + ih * 0.8, iw * 0.32, ih * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // torn edge opposite the border
  if (border) {
    ctx.save();
    ctx.fillStyle = '#e6dfcc';
    ctx.beginPath();
    if (border === 'left') {
      ctx.moveTo(w, 0);
      for (let y = 0; y <= h; y += 8) ctx.lineTo(w - 5 - rnd() * 9, y);
      ctx.lineTo(w, h);
    } else {
      ctx.moveTo(0, 0);
      for (let y = 0; y <= h; y += 8) ctx.lineTo(5 + rnd() * 9, y);
      ctx.lineTo(0, h);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(230,225,200,.22)';
  ctx.fillRect(w * 0.3, 0, w * 0.34, 10);
}
