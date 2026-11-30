import { h, icon, toast } from '../dom.js';
import { ENDINGS } from '../../game/content.js';
import { audio } from '../../core/audio.js';

export function createEndingScreen({ store, navigate, params }) {
  const id = (params && params.ending) || 'guest';
  const ending = ENDINGS[id] || ENDINGS.guest;
  const el = h('div', { class: 'screen grain' });
  const body = h('div', { class: 'screen-body' });
  const wrap = h('div', { class: 'wrap-narrow' });

  const lines = h('div', { class: 'stack gap-12' });
  ending.lines.forEach((line, i) => {
    const p = h('p', { class: 'serif-body', style: { opacity: '0', transition: 'opacity 700ms ease', transitionDelay: `${i * 420}ms` } }, line);
    lines.appendChild(p);
    setTimeout(() => { p.style.opacity = '1'; audio.page(); }, 260 + i * 420);
  });

  wrap.append(
    h('div', { class: 'label amber' }, ending.kicker),
    h('h1', { class: 'title-xl mt-8 mb-24' }, ending.title),
    lines,
    h('div', { class: 'rule mt-32 mb-16' }, h('span', {}, ending.tag)),
    h('div', { class: 'panel mt-24' },
      h('div', { class: 'label mb-8' }, 'Endings discovered'),
      h('p', { class: 'serif-body' }, `${(store.meta.endings || []).length} of 3. The room keeps a list, and so do you.`),
      h('div', { class: 'row gap-8 wrap mt-8' },
        ...Object.values(ENDINGS).map((e) => h('span', { class: 'chip' + (store.meta.endings.includes(e.id) ? ' amber' : '') },
          store.meta.endings.includes(e.id) ? e.title : '—'))
      )
    )
  );

  body.appendChild(wrap);

  const replay = () => {
    lines.querySelectorAll('p').forEach((p) => { p.style.opacity = '0'; });
    setTimeout(() => { ending.lines.forEach((_, i) => setTimeout(() => { const p = lines.children[i]; if (p) { p.style.opacity = '1'; audio.page(); } }, 200 + i * 420)); }, 200);
  };

  el.append(
    h('div', { class: 'screen-head' },
      h('button', { class: 'btn icon ghost', 'aria-label': 'Back to title', onClick: () => navigate('title') }, icon('back')),
      h('div', { class: 'grow' }, h('div', { class: 'label amber' }, 'Chapter 01 · complete'), h('h1', { class: 'title-lg' }, 'Somebody Is Still Here'))
    ),
    body,
    h('div', { class: 'screen-foot' },
      h('button', { class: 'btn', onClick: replay }, 'Replay ending'),
      h('button', { class: 'btn', onClick: () => navigate('credits') }, 'Credits'),
      h('div', { class: 'flex1' }),
      h('button', { class: 'btn primary', onClick: () => navigate('title') }, 'Return to title')
    )
  );
  return {
    el,
    mount() { audio.startMusic(); },
    destroy() {},
  };
}
