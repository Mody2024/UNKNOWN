// Tiny DOM kit: hyperscript, inline icon set, toasts, modals, screen transitions.
const SVGNS = 'http://www.w3.org/2000/svg';

function append(parent, children) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(parent, c);
    else parent.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k === 'ref' && typeof v === 'function') v(el);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  append(el, children);
  return el;
}

export const frag = (...children) => {
  const f = document.createDocumentFragment();
  append(f, children);
  return f;
};

const ICONS = {
  journal: ['M5 4.5h11a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2z', 'M8.5 4.5v15', 'M11.5 9h4', 'M11.5 12.5h4'],
  board: ['M4 5h16v11H4z', 'M8 16v4', 'M16 16v4', 'M7 9h4', 'M7 12h7'],
  bag: ['M6 8h12l1.2 12H4.8z', 'M9 8V6a3 3 0 0 1 6 0v2', 'M9 12h6'],
  pause: ['M9 5v14', 'M15 5v14'],
  hint: ['M9.5 18h5', 'M10.5 21h3', 'M12 3a6 6 0 0 0-3.6 10.8c.4.3.6.7.6 1.2h6c0-.5.2-.9.6-1.2A6 6 0 0 0 12 3z'],
  gear: ['M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z', 'M19.3 14.8a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1 2 2 0 1 1-4 0 1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7 2 2 0 1 1 0-4 1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1 2 2 0 1 1 4 0 1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7 2 2 0 1 1 0 4 1.6 1.6 0 0 0-1.4 1z'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  back: ['M15 6l-6 6 6 6'],
  lock: ['M6 11h12v9H6z', 'M9 11V8a3 3 0 0 1 6 0v3'],
  eye: ['M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  hand: ['M8.5 11V5.8a1.4 1.4 0 0 1 2.8 0V11', 'M11.3 11V4.6a1.4 1.4 0 0 1 2.8 0V11', 'M14.1 11V6a1.4 1.4 0 0 1 2.8 0v7.5a6 6 0 0 1-6 6h-.7a5 5 0 0 1-3.6-1.6L4 14.4a1.6 1.6 0 0 1 2.4-2.1L8.5 14'],
  wrench: ['M14.6 3a5 5 0 0 0-4.4 6.9L3 17v4h4.2l7-7.2A5 5 0 1 0 14.6 3z'],
  ear: ['M8 9.5a4.5 4.5 0 1 1 9 0c0 2.8-1.8 3.7-1.8 5.6A2.9 2.9 0 0 1 12.3 18', 'M10 9.5a2.5 2.5 0 0 1 5 0c0 1.5-1 2-1 3'],
  check: ['M5 12.5l4.5 4.5L19 7'],
  sound: ['M4 9.5h3.5L13 5.5v13l-5.5-4H4z', 'M16.5 9a4.5 4.5 0 0 1 0 6', 'M19 6.5a8 8 0 0 1 0 11'],
  mute: ['M4 9.5h3.5L13 5.5v13l-5.5-4H4z', 'M16.5 9.5l5 5', 'M21.5 9.5l-5 5'],
  play: ['M8.5 5.5l10 6.5-10 6.5z'],
  download: ['M12 3.5v12', 'M7 10.5l5 5 5-5', 'M4 20.5h16'],
  refresh: ['M20 12a8 8 0 1 1-2.4-5.7', 'M20.5 4v4.5H16'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v6', 'M12 7.6h.01'],
  film: ['M3.5 6h17v12h-17z', 'M8 6v12', 'M16 6v12', 'M3.5 12h17'],
  door: ['M6.5 3h11v18h-11z', 'M10 3v18', 'M14.6 12h.01'],
  phone: ['M5 4.2h3.6l1.8 4.4-2.5 1.7a11.6 11.6 0 0 0 5.8 5.8l1.7-2.5 4.4 1.8v3.6a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 3 6.4a2 2 0 0 1 2-2.2z'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7.5V12l3.2 2'],
  camera: ['M3.5 8h3.8l1.9-3h5.6l1.9 3h3.8v11h-17z', 'M12 16.2a3.1 3.1 0 1 0 0-6.2 3.1 3.1 0 0 0 0 6.2z'],
  quill: ['M4 20s2.2-8.4 8.4-12.6S20 4 20 4s-.8 6.4-5 10.6S4 20 4 20z', 'M4 20l6.5-6.5'],
  chair: ['M7 4.5h10v9H7z', 'M7 13.5V20', 'M17 13.5V20', 'M7 16.5h10'],
  sparkle: ['M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9-1.9 5.6-1.9-5.6L4.5 11l5.6-1.9z'],
  book: ['M4 5.5h7v14H4z', 'M13 5.5h7v14h-7z', 'M11 5.5v14'],
  pin: ['M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z', 'M12 13a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z'],
  chair5: ['M8 5h8v8H8z', 'M8 13v7', 'M16 13v7', 'M5.5 4.5h1', 'M17.5 4.5h1'],
};

export function icon(name, cls) {
  const paths = ICONS[name] || ICONS.info;
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.4');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'ic ' + (cls || ''));
  for (const d of paths) {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

/* ---------- toasts ---------- */
let toastStack = null;
export function toast(msg, kind = '', ms = 2600) {
  if (!toastStack) {
    toastStack = h('div', { class: 'toast-stack', role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(toastStack);
  }
  const t = h('div', { class: 'toast ' + kind }, msg);
  toastStack.appendChild(t);
  setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => t.remove(), 300);
  }, ms);
  return t;
}

/* ---------- modal ---------- */
let modalStack = [];
export function modal(opts = {}) {
  const { title, kicker, body, actions = [], wide = false, dismissable = true, onClose } = opts;
  const prevFocus = document.activeElement;
  const overlay = h('div', { class: 'overlay' });
  const box = h('div', {
    class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || 'Dialog',
    style: wide ? { width: 'min(760px, 100%)' } : null,
  });
  const head = h('div', { class: 'modal-head' },
    h('div', { class: 'grow' },
      kicker ? h('div', { class: 'label amber mb-8' }, kicker) : null,
      h('h2', { class: 'title-md' }, title || '')
    ),
    dismissable ? h('button', { class: 'btn icon ghost sm', 'aria-label': 'Close', onClick: () => close() }, icon('close')) : null
  );
  const bodyEl = h('div', { class: 'modal-body' });
  append(bodyEl, [body || '']);
  const foot = h('div', { class: 'modal-foot' });
  for (const a of actions) {
    if (!a) continue;
    const b = h('button', {
      class: 'btn ' + (a.kind || 'ghost'),
      onClick: async () => {
        if (a.onClick) {
          const r = await a.onClick();
          if (r === false) return;
        }
        if (a.close !== false) close();
      },
    }, a.label);
    foot.appendChild(b);
  }
  box.append(head, bodyEl);
  if (actions.length) box.appendChild(foot);
  overlay.appendChild(box);
  document.body.appendChild(overlay);
  modalStack.push(overlay);

  const keyHandler = (e) => {
    if (e.key === 'Escape' && dismissable) { e.stopPropagation(); close(); }
    if (e.key === 'Tab') {
      const f = box.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  document.addEventListener('keydown', keyHandler, true);
  if (dismissable) overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', keyHandler, true);
    overlay.remove();
    modalStack = modalStack.filter((m) => m !== overlay);
    if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
    if (onClose) onClose();
  }
  setTimeout(() => {
    const target = box.querySelector('.btn.primary, .btn, input, textarea, select');
    if (target) target.focus({ preventScroll: true });
  }, 30);
  return { close, body: bodyEl, box, overlay };
}

export function confirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    let settled = false;
    const m = modal({
      title,
      body: h('p', { class: 'serif-body' }, message),
      actions: [
        { label: cancelLabel, kind: 'ghost', onClick: () => { settled = true; resolve(false); } },
        { label: confirmLabel, kind: danger ? 'danger' : 'primary', onClick: () => { settled = true; resolve(true); } },
      ],
      onClose: () => { if (!settled) resolve(false); },
    });
    return m;
  });
}

/* ---------- screens ---------- */
export function mountScreen(host, el) {
  const prev = host.querySelector('.screen');
  if (prev) {
    prev.classList.add('leave');
    setTimeout(() => prev.remove(), 170);
  }
  el.classList.add('enter');
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.remove('enter'));
  return el;
}

export function clearHost(host) {
  host.textContent = '';
}

/* ---------- misc ---------- */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const fmtTime = (ms) => {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
};
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function pressEffect(el) {
  el.addEventListener('pointerdown', () => el.classList.add('pressed'));
  el.addEventListener('pointerup', () => el.classList.remove('pressed'));
  el.addEventListener('pointercancel', () => el.classList.remove('pressed'));
}
