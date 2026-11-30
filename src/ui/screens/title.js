import { h, icon, modal, toast } from '../dom.js';
import { paintRoom, VW, VH, grain, rg } from '../../game/art.js';
import { audio } from '../../core/audio.js';
import { openSettings } from '../settings.js';
import { ENDINGS } from '../../game/content.js';

export function createTitleScreen({ store, navigate }) {
  const el = h('div', { class: 'screen title-screen grain' });
  const canvas = h('canvas', { class: 'title-canvas' });
  const wordmark = h('h1', { class: 'wordmark' }, 'UNKNOWN');
  const tag = h('div', { class: 'title-tag' },
    'A cooperative mystery for one to four players. Each of you gets a different half of the same room.'
  );
  const netPip = h('span', { class: 'pip' });
  const netText = h('span', {}, navigator.onLine ? 'online' : 'offline');

  const hasSave = store.hasSave() && !(store.state.flags && store.state.flags.ended);
  const menu = h('div', { class: 'title-menu' });
  const addBtn = (label, onClick, sub) => {
    const b = h('button', { class: 'btn', onClick: () => { audio.click(); onClick(); } },
      h('span', {}, label, sub ? h('span', { class: 'tiny dim', style: { marginLeft: '10px', letterSpacing: '.1em' } }, sub) : null),
      h('span', { class: 'arr' }, '→')
    );
    menu.appendChild(b);
    return b;
  };

  if (hasSave) {
    const st = store.state;
    const who = st.mode === 'solo' ? 'solo' : st.characters.length + ' players';
    addBtn('Continue', () => navigate('game'), `· ${who}`);
  }
  addBtn(hasSave ? 'New game' : 'Begin', () => navigate('setup'));
  addBtn('Chapters', () => navigate('chapters'));
  addBtn('Endings', () => openEndings());
  addBtn('Settings', () => openSettings(store));
  addBtn('Credits', () => navigate('credits'));

  function openEndings() {
    const seen = store.meta.endings || [];
    const rows = h('div', { class: 'stack gap-8' });
    for (const e of Object.values(ENDINGS)) {
      const found = seen.includes(e.id);
      rows.appendChild(h('div', { class: 'ending-card' + (found ? '' : ' locked') },
        h('div', { class: 'label' + (found ? ' amber' : '') }, e.kicker),
        h('div', { class: 'title-sm mt-4' }, found ? e.title : '— not yet —'),
        h('div', { class: 'small muted mt-8' }, found ? e.tag : 'This ending is still in the room, somewhere.')
      ));
    }
    modal({
      title: 'Endings', kicker: `${seen.length} of 3 discovered`, body: rows,
      actions: [{ label: 'Close', kind: 'primary' }],
    });
  }

  el.append(
    canvas,
    h('div', { class: 'title-veil' }),
    h('div', { class: 'title-inner' },
      h('div', { class: 'title-top' },
        h('div', { class: 'title-mark' },
          wordmark,
          h('div', { class: 'title-sub' }, 'Chapter 01 · Somebody Is Still Here'),
          tag
        ),
        h('div', { class: 'status-line' }, netPip, netText)
      ),
      h('div', { class: 'title-menu-wrap', style: { display: 'flex', justifyContent: 'flex-start' } }, menu),
      h('div', { class: 'title-foot' },
        h('div', { class: 'status-line' },
          h('span', { class: 'dim' }, 'v1.0.0'), h('span', { class: 'dim' }, '·'),
          h('span', { class: 'dim' }, 'no network required'), h('span', { class: 'dim' }, '·'),
          h('span', { class: 'dim' }, 'made for 1–4 players')
        ),
        h('div', { class: 'row gap-8' },
          h('button', { class: 'btn sm', onClick: () => showInstall() }, icon('download'), 'Install'),
          h('button', { class: 'btn sm', onClick: () => openHelp() }, icon('info'), 'How to play')
        )
      )
    )
  );

  function openHelp() {
    modal({
      title: 'How to play', kicker: 'One room, several perspectives', wide: true,
      body: h('div', { class: 'serif-body' },
        h('p', {}, 'UNKNOWN is played on separate devices. There is no online connection between players: you talk, out loud, like people in a room.'),
        h('p', {}, 'Each player has a character with a different way of seeing. Adam notices marks and patterns. Mira reads documents. Nico understands mechanisms. Sam hears what the room is trying to hide.'),
        h('p', {}, 'No single character can finish a puzzle alone. That is the point. Tell each other what you see, and write nothing down for anyone else.'),
        h('p', {}, 'Solo mode is its own investigation: different clues, different placements, different answers. It is not a simulation of a group.'),
        h('p', { class: 'tiny muted' }, 'Progress saves automatically on this device. The game works fully offline once loaded.')
      ),
      actions: [{ label: 'Understood', kind: 'primary' }],
    });
  }

  function showInstall() {
    const prompt = window.__installPrompt;
    if (prompt) {
      prompt.prompt();
      prompt.userChoice.then((r) => {
        if (r.outcome === 'accepted') toast('Installing UNKNOWN', 'amber');
        window.__installPrompt = null;
      });
      return;
    }
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    modal({
      title: 'Install UNKNOWN', kicker: 'Play offline',
      body: h('div', { class: 'serif-body' },
        isIOS
          ? h('div', {},
            h('p', {}, 'On iPhone and iPad, open this page in Safari, tap the Share button, then choose “Add to Home Screen”.')
          )
          : h('div', {},
            h('p', {}, 'In Chrome or Edge, open the browser menu and choose “Install app”, or use the install icon in the address bar.'),
            h('p', {}, 'Once installed, UNKNOWN opens full screen and works with no connection at all.')
          ),
        h('p', { class: 'tiny muted' }, 'If the button did nothing, your browser may have already installed the game, or it may not support installation.')
      ),
      actions: [{ label: 'Close', kind: 'primary' }],
    });
  }

  /* ---------- backdrop ---------- */
  let raf = 0;
  let base = null;
  let ctx = null;
  let t0 = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const paintBase = () => {
    base = document.createElement('canvas');
    base.width = VW; base.height = VH;
    const g = base.getContext('2d');
    paintRoom(g, { t: 0, tvOn: false, phoneRinging: false, hours: 10, minutes: 10, plate: '4B' });
    g.fillStyle = 'rgba(5,8,9,.28)';
    g.fillRect(0, 0, VW, VH);
  };

  const resize = () => {
    const r = el.getBoundingClientRect();
    const w = Math.max(320, r.width), hh = Math.max(240, r.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(hh * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = hh + 'px';
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this_w = w; this_h = hh;
  };
  let this_w = 0, this_h = 0;

  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (!ctx) return;
    const t = (now - t0) / 1000;
    const w = this_w, hh = this_h;
    ctx.clearRect(0, 0, w, hh);
    if (!base) paintBase();
    const scale = Math.max(w / VW, hh / VH) * 1.08;
    const dx = Math.sin(t * 0.05) * 26;
    const dy = Math.cos(t * 0.04) * 12;
    ctx.save();
    ctx.translate(w / 2, hh / 2);
    ctx.scale(scale, scale);
    ctx.translate(-VW / 2 + dx, -VH / 2 + dy);
    ctx.drawImage(base, 0, 0);
    // slow lamp breathing
    ctx.globalCompositeOperation = 'lighter';
    const flick = 0.5 + Math.sin(t * 0.6) * 0.08 + Math.sin(t * 1.7) * 0.02;
    ctx.fillStyle = rg(ctx, 960, 210, 30, 700, [[0, `rgba(255,190,110,${0.09 * flick})`], [1, 'rgba(255,190,110,0)']]);
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();
    grain(ctx, w, hh, t, 0.05);
  };

  let glitchTimer = 0;
  const glitch = () => {
    if (store.settings.glitches === false) return;
    const letters = [...wordmark.childNodes];
    if (!letters.length) return;
    const i = 2 + Math.floor(Math.random() * 4);
    const el2 = wordmark;
    const orig = el2.textContent;
    const ch = 'UNKNOWN'[i];
    const swap = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
    el2.textContent = orig.slice(0, i) + swap + orig.slice(i + 1);
    el2.style.color = 'var(--rust-2)';
    audio.whisper(Math.random() * 1.4 - 0.7);
    setTimeout(() => { el2.textContent = orig; el2.style.color = ''; }, 480);
  };

  const netUpdate = () => {
    netText.textContent = navigator.onLine ? 'online' : 'offline';
    netPip.classList.toggle('off', !navigator.onLine);
  };
  window.addEventListener('online', netUpdate);
  window.addEventListener('offline', netUpdate);

  return {
    el,
    mount() {
      t0 = performance.now();
      resize();
      raf = requestAnimationFrame(loop);
      window.addEventListener('resize', resize);
      glitchTimer = setInterval(() => { if (Math.random() < 0.35) glitch(); }, 9000);
      setTimeout(glitch, 4200);
      if (!store.meta.introSeen) {
        store.meta.introSeen = true;
        store.saveMeta();
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      clearInterval(glitchTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('online', netUpdate);
      window.removeEventListener('offline', netUpdate);
    },
  };
}
