import { h, icon } from '../dom.js';
import { CREDITS } from '../../game/content.js';

export function createCreditsScreen({ store, navigate }) {
  const el = h('div', { class: 'screen grain' });
  const body = h('div', { class: 'screen-body' });
  const wrap = h('div', { class: 'credits-scroll' });
  wrap.appendChild(h('div', { class: 'label amber mb-8' }, 'Credits'));
  wrap.appendChild(h('h1', { class: 'title-lg mb-16' }, 'UNKNOWN'));
  for (const block of CREDITS) {
    wrap.appendChild(h('h3', {}, block.head));
    for (const line of block.lines) wrap.appendChild(h('p', { class: 'names' }, line));
  }
  wrap.appendChild(h('div', { class: 'divider mt-32' }));
  wrap.appendChild(h('p', { class: 'tiny muted' },
    'Every illustration in this game is drawn with canvas paths at runtime. Every sound is synthesised with WebAudio. Nothing is downloaded after the first visit.'));
  body.appendChild(wrap);
  el.append(
    h('div', { class: 'screen-head' },
      h('button', { class: 'btn icon ghost', 'aria-label': 'Back', onClick: () => navigate('title') }, icon('back')),
      h('div', { class: 'grow' }, h('div', { class: 'label amber' }, 'UNKNOWN'), h('h1', { class: 'title-lg' }, 'Credits'))
    ),
    body,
    h('div', { class: 'screen-foot' },
      h('button', { class: 'btn ghost', onClick: () => navigate('title') }, 'Back to title'),
      h('div', { class: 'flex1' }),
      h('button', { class: 'btn sm', onClick: () => body.scrollTo({ top: 0, behavior: 'smooth' }) }, 'Top')
    )
  );
  return { el, mount() {}, destroy() {} };
}
