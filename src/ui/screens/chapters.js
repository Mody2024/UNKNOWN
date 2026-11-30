import { h, icon, confirmDialog, toast } from '../dom.js';
import { CHAPTERS } from '../../game/content.js';
import { audio } from '../../core/audio.js';

export function createChaptersScreen({ store, navigate }) {
  const el = h('div', { class: 'screen grain' });
  const body = h('div', { class: 'screen-body' });
  const wrap = h('div', { class: 'wrap-narrow' });
  body.appendChild(wrap);

  const saved = store.state;
  const ended = saved && saved.flags && saved.flags.ended;

  wrap.appendChild(h('div', { class: 'label amber mb-8' }, 'Chapter select'));
  wrap.appendChild(h('p', { class: 'serif-body mb-16' },
    'Room 1 is the whole of this release. The other chapters are written down and not yet built, which is a promise and not a button.'
  ));

  for (const c of CHAPTERS) {
    const isOpen = c.open;
    const done = isOpen && ended;
    wrap.appendChild(h('button', {
      class: 'chapter-row' + (done ? ' done' : ''),
      disabled: !isOpen || undefined,
      onClick: () => {
        if (!isOpen) return;
        audio.click();
        if (saved && !ended) navigate('game');
        else navigate('setup');
      },
    },
      h('div', { class: 'ch-num' }, done ? '✓' : c.n),
      h('div', { class: 'flex1' },
        h('div', { class: 'ch-t' }, c.title),
        h('div', { class: 'ch-s' }, c.sub)
      ),
      isOpen ? h('span', { class: 'chip amber' }, saved && !ended ? 'continue' : done ? 'replay' : 'play') : h('span', { class: 'chip' }, 'locked')
    ));
  }

  if (saved && !ended) {
    wrap.appendChild(h('div', { class: 'panel mt-16' },
      h('div', { class: 'label mb-8' }, 'Saved game'),
      h('p', { class: 'serif-body' },
        `${saved.mode === 'solo' ? 'Solo' : saved.characters.length + ' players'} · ${saved.journal.filter((j) => j.kind === 'evidence').length} pieces of evidence · ${Object.values(saved.puzzles || {}).filter((p) => p.solved).length} puzzles solved`),
      h('div', { class: 'row gap-8 mt-12 wrap' },
        h('button', { class: 'btn primary sm', onClick: () => navigate('game') }, 'Continue'),
        h('button', {
          class: 'btn sm danger',
          onClick: async () => {
            const yes = await confirmDialog({ title: 'Start over?', message: 'Your current save will be replaced when you begin a new chapter. Discovered endings stay unlocked.', confirmLabel: 'Start over', danger: true });
            if (yes) navigate('setup');
          },
        }, 'Start over')
      )
    ));
  }

  el.append(
    h('div', { class: 'screen-head' },
      h('button', { class: 'btn icon ghost', 'aria-label': 'Back', onClick: () => navigate('title') }, icon('back')),
      h('div', { class: 'grow' }, h('div', { class: 'label amber' }, 'UNKNOWN'), h('h1', { class: 'title-lg' }, 'Chapters'))
    ),
    body,
    h('div', { class: 'screen-foot' }, h('button', { class: 'btn ghost', onClick: () => navigate('title') }, 'Back to title'))
  );
  return { el, mount() {}, destroy() {} };
}
