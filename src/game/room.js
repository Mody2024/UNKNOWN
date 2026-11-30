// The room: cached static illustration + animated atmosphere + accessible hotspots.
import { paintRoom, VW, VH, rr, lg, rg } from './art.js';
import { h } from '../ui/dom.js';

const HOTSPOTS = [
  { id: 'tv', label: 'Television', x: 112, y: 76, w: 196, h: 146 },
  { id: 'lamp', label: 'Lamp', x: 916, y: 92, w: 190, h: 132 },
  { id: 'window', label: 'Window', x: 1046, y: 100, w: 300, h: 356 },
  { id: 'shelf', label: 'Bookshelf', x: 52, y: 196, w: 292, h: 512 },
  { id: 'painting', label: 'Painting', x: 376, y: 140, w: 266, h: 240 },
  { id: 'clock', label: 'Grandfather clock', x: 678, y: 122, w: 172, h: 640 },
  { id: 'phone', label: 'Telephone', x: 520, y: 512, w: 200, h: 210 },
  { id: 'desk', label: 'Writing desk', x: 744, y: 516, w: 500, h: 330 },
  { id: 'chair5', label: 'The fifth chair', x: 900, y: 560, w: 180, h: 260, when: 'chair5' },
  { id: 'door', label: 'Locked door', x: 1326, y: 70, w: 250, h: 630 },
];

export class RoomView {
  constructor(container, { onHotspot, state, settings }) {
    this.container = container;
    this.onHotspot = onHotspot;
    this.state = state;
    this.settings = settings;
    this.dust = [];
    this.hover = null;
    this.running = false;
    this.t = 0;
    this.last = 0;
    this.pressed = null;
    this.rings = 0;
    this.glowPulse = 0;
    this.wrap = h('div', { class: 'room-wrap', style: { position: 'relative', overflow: 'hidden' } });
    this.canvas = document.createElement('canvas');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.setAttribute('aria-label', 'Apartment 4B. Choose an object to examine.');
    this.canvas.setAttribute('role', 'img');
    this.overlay = h('div', { class: 'room-hotspots', style: { position: 'absolute', inset: '0' } });
    this.wrap.append(this.canvas, this.overlay);
    container.appendChild(this.wrap);
    this.ctx = this.canvas.getContext('2d');
    this.staticCanvas = document.createElement('canvas');
    this.staticDirty = true;
    this.buildButtons();
    this.resize();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(container);
    }
    this._onOrient = () => setTimeout(() => this.resize(), 120);
    window.addEventListener('orientationchange', this._onOrient);
    this.start();
  }

  buildButtons() {
    this.buttons = {};
    for (const hs of HOTSPOTS) {
      const btn = h('button', {
        class: 'hotspot-btn',
        type: 'button',
        'aria-label': hs.label,
        style: {
          position: 'absolute', background: 'transparent', border: '0', padding: 0, cursor: 'pointer',
          borderRadius: '6px',
        },
        onPointerEnter: () => { this.hover = hs.id; },
        onPointerLeave: () => { if (this.hover === hs.id) this.hover = null; },
        onFocus: () => { this.hover = hs.id; },
        onBlur: () => { if (this.hover === hs.id) this.hover = null; },
        onClick: () => { if (this.isVisible(hs)) this.onHotspot(hs.id); },
      });
      btn.appendChild(h('span', { class: 'sr-only' }, hs.label));
      this.overlay.appendChild(btn);
      this.buttons[hs.id] = btn;
    }
  }

  isVisible(hs) {
    if (!hs.when) return true;
    return !!this.state.flags[hs.when];
  }

  layoutButtons() {
    for (const hs of HOTSPOTS) {
      const btn = this.buttons[hs.id];
      const vis = this.isVisible(hs);
      btn.style.display = vis ? 'block' : 'none';
      btn.style.left = (hs.x / VW) * 100 + '%';
      btn.style.top = (hs.y / VH) * 100 + '%';
      btn.style.width = (hs.w / VW) * 100 + '%';
      btn.style.height = (hs.h / VH) * 100 + '%';
    }
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const availW = Math.max(320, rect.width);
    const availH = Math.max(240, rect.height);
    const scale = Math.min(availW / VW, availH / VH);
    const w = Math.floor(VW * scale);
    const hgt = Math.floor(VH * scale);
    this.wrap.style.width = w + 'px';
    this.wrap.style.height = hgt + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(hgt * dpr);
    this.dpr = dpr;
    this.cssScale = w / VW;
    const rs = Math.min(2, Math.max(1, dpr)) * 1.0;
    this.staticCanvas.width = Math.floor(VW * rs);
    this.staticCanvas.height = Math.floor(VH * rs);
    this.staticScale = rs;
    this.staticDirty = true;
    this.layoutButtons();
    this.spawnDust();
  }

  spawnDust() {
    this.dust = [];
    const n = window.innerWidth < 600 ? 26 : 46;
    for (let i = 0; i < n; i++) {
      this.dust.push({
        x: Math.random() * VW, y: Math.random() * VH,
        vx: (Math.random() - 0.5) * 5, vy: -3 - Math.random() * 9,
        r: 0.5 + Math.random() * 1.6, a: 0.06 + Math.random() * 0.22,
        ph: Math.random() * Math.PI * 2,
      });
    }
  }

  invalidate() { this.staticDirty = true; }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.t += dt;
      this.frame(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('orientationchange', this._onOrient);
    if (this._ro) this._ro.disconnect();
    this.wrap.remove();
  }

  drawStatic() {
    const c = this.staticCanvas;
    const ctx = c.getContext('2d');
    const st = {
      t: this.t,
      doorOpen: !!this.state.flags.doorOpen,
      drawerOpen: !!this.state.flags.drawerOpen,
      clockOpen: !!this.state.flags.clockOpen,
      paintingMoved: !!this.state.flags.paintingMoved,
      bookPulled: !!this.state.flags.bookPulled,
      chair5: !!this.state.flags.chair5,
      tvOn: !!this.state.flags.tvOn,
      phoneRinging: false,
      hours: this.state.flags.clockOpen ? 4 : 10,
      minutes: this.state.flags.clockOpen ? 15 : 10,
      showSymbols: false,
      plate: this.state.flags.plate || '4B',
    };
    ctx.setTransform(this.staticScale, 0, 0, this.staticScale, 0, 0);
    ctx.clearRect(0, 0, VW, VH);
    paintRoom(ctx, st);
    this.staticDirty = false;
  }

  frame(dt) {
    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    const s = this.cssScale * dpr;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, VW, VH);
    if (this.staticDirty) this.drawStatic();
    ctx.drawImage(this.staticCanvas, 0, 0, VW, VH);

    // lamp flicker (subtle, rare)
    const flick = 0.94 + Math.sin(this.t * 0.7) * 0.03 + (Math.random() < 0.004 ? -0.12 : 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rg(ctx, 960, 210, 40, 640, [[0, `rgba(255,190,110,${0.07 * flick})`], [1, 'rgba(255,190,110,0)']]);
    ctx.fillRect(0, 0, VW, 780);
    ctx.restore();

    // dust
    ctx.save();
    for (const d of this.dust) {
      d.x += d.vx * dt * 6;
      d.y += d.vy * dt * 6;
      if (d.y < -10) { d.y = VH + 10; d.x = Math.random() * VW; }
      if (d.x < -10) d.x = VW + 10;
      if (d.x > VW + 10) d.x = -10;
      const tw = 0.6 + Math.sin(this.t * 1.4 + d.ph) * 0.4;
      ctx.fillStyle = `rgba(255,225,180,${d.a * tw})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // phone ring waves
    if (this.state.flags.phoneRinging) {
      ctx.save();
      ctx.strokeStyle = 'rgba(215,160,92,.35)';
      for (let i = 0; i < 3; i++) {
        const r = 60 + ((this.t * 40 + i * 30) % 90);
        ctx.globalAlpha = 1 - (r - 60) / 90;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(617, 546, r, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
      ctx.restore();
    }

    // hover glow
    if (this.hover) {
      const hs = HOTSPOTS.find((x) => x.id === this.hover);
      if (hs && this.isVisible(hs)) {
        ctx.save();
        const pad = 10;
        ctx.fillStyle = rg(ctx, hs.x + hs.w / 2, hs.y + hs.h / 2, 10, Math.max(hs.w, hs.h) * 0.75, [
          [0, 'rgba(255,205,140,.10)'], [1, 'rgba(255,205,140,0)'],
        ]);
        ctx.fillRect(hs.x - 90, hs.y - 90, hs.w + 180, hs.h + 180);
        ctx.strokeStyle = 'rgba(240,200,140,.5)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 7]);
        rr(ctx, hs.x - pad, hs.y - pad, hs.w + pad * 2, hs.h + pad * 2, 8);
        ctx.stroke();
        ctx.restore();
      }
    }

    // hotspot markers
    if (this.settings.hotspots !== false) {
      const pulse = 0.35 + Math.sin(this.t * 1.6) * 0.15;
      for (const hs of HOTSPOTS) {
        if (!this.isVisible(hs) || hs.id === 'chair5') continue;
        if (this.hover === hs.id) continue;
        const cx = hs.x + hs.w / 2, cy = hs.y + hs.h / 2;
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = 'rgba(240,205,150,.9)';
        ctx.beginPath(); ctx.arc(cx, cy, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = pulse * 0.5;
        ctx.strokeStyle = 'rgba(240,205,150,.8)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }
}
