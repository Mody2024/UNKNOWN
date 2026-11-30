import { h, icon, toast } from '../dom.js';
import { CHARACTERS, SKILLS } from '../../game/content.js';
import { audio } from '../../core/audio.js';

const COUNTS = [
  { n: 1, title: 'Solo', desc: 'One investigator. A separate route with its own clues and answers.' },
  { n: 2, title: 'Two', desc: 'Two perspectives. Half the room each.' },
  { n: 3, title: 'Three', desc: 'Three perspectives. The room gets talkative.' },
  { n: 4, title: 'Four', desc: 'Four perspectives. The intended way to be lost.' },
];

export function createSetupScreen({ store, navigate }) {
  let count = 2;
  let selected = ['adam', 'mira'];
  const el = h('div', { class: 'screen grain' });

  const head = h('div', { class: 'screen-head' },
    h('button', { class: 'btn icon ghost', 'aria-label': 'Back to title', onClick: () => navigate('title') }, icon('back')),
    h('div', { class: 'grow' },
      h('div', { class: 'label amber' }, 'New game'),
      h('h1', { class: 'title-lg' }, 'Set the table')
    )
  );

  const body = h('div', { class: 'screen-body' });
  const wrap = h('div', { class: 'wrap' });
  body.appendChild(wrap);

  const countRow = h('div', { class: 'stack gap-8' });
  const charRow = h('div', { class: 'stack gap-8' });
  const note = h('div', { class: 'notice mt-16' });
  const startBtn = h('button', { class: 'btn primary lg' }, 'Begin chapter 01');

  const renderCounts = () => {
    countRow.textContent = '';
    for (const c of COUNTS) {
      countRow.appendChild(h('button', {
        class: 'card' + (count === c.n ? ' selected' : ''),
        'aria-pressed': count === c.n ? 'true' : 'false',
        onClick: () => {
          audio.click();
          count = c.n;
          if (count === 1) selected = ['you'];
          else {
            selected = selected.filter((s) => s !== 'you');
            const pool = ['adam', 'mira', 'nico', 'sam'].filter((x) => !selected.includes(x));
            while (selected.length > count) selected.pop();
            while (selected.length < count && pool.length) selected.push(pool.shift());
          }
          renderCounts();
          renderChars();
          updateNote();
        },
      },
        h('div', { class: 'c-kicker' }, c.n === 1 ? '1 player' : `${c.n} players`),
        h('div', { class: 'c-title' }, c.title),
        h('div', { class: 'c-desc' }, c.desc),
        h('span', { class: 'c-mark' })
      ));
    }
  };

  const renderChars = () => {
    charRow.textContent = '';
    if (count === 1) {
      charRow.appendChild(h('div', { class: 'panel' },
        h('div', { class: 'label amber mb-8' }, 'Solo investigation'),
        h('p', { class: 'serif-body' },
          'You are the one who left something. No character sheet, no partner, no shortcuts: the solo route has its own clue placements and its own answers, built to be solved by one person with all four kinds of attention.'),
        h('p', { class: 'tiny muted' }, 'If you have friends nearby, use two to four players instead. The room is different that way.')
      ));
      return;
    }
    charRow.appendChild(h('div', { class: 'label mb-8' }, `Choose ${count} characters · tap a selected one to make it you`));
    for (const c of Object.values(CHARACTERS)) {
      if (c.id === 'you') continue;
      const isSel = selected.includes(c.id);
      const isMe = selected[0] === c.id;
      charRow.appendChild(h('button', {
        class: 'card' + (isSel ? ' selected' : ''),
        'aria-pressed': isSel ? 'true' : 'false',
        onClick: () => {
          audio.click();
          if (isSel) {
            if (selected[0] === c.id && selected.length > 1) return;
            selected = selected.filter((x) => x !== c.id);
          } else {
            if (selected.length >= count) { toast(`This table seats ${count}.`, '', 1800); return; }
            selected.push(c.id);
          }
          renderChars();
          updateNote();
        },
      },
        h('div', { class: 'character-card' },
          h('div', { class: 'character-avatar' }, avatar(c)),
          h('div', { class: 'flex1' },
            h('div', { class: 'c-kicker' }, c.role + (isMe ? ' · you' : isSel ? ' · partner' : '')),
            h('div', { class: 'c-title' }, c.name),
            h('div', { class: 'c-desc' }, c.blurb),
            h('div', { class: 'skill-list' },
              h('span', { class: 'skill-tag skill-' + c.skill }, SKILLS[c.skill].name),
              h('span', { class: 'chip' }, c.tip)
            )
          ),
          h('span', { class: 'c-mark' })
        )
      ));
    }
  };

  const avatar = (c) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 108;
    const g = cv.getContext('2d');
    const cols = { adam: '#d7a05c', mira: '#b9a7c9', nico: '#9ab0a2', sam: '#93b2c6' };
    const col = cols[c.id] || '#8f9994';
    g.fillStyle = '#0b100f';
    g.fillRect(0, 0, 108, 108);
    g.fillStyle = col;
    g.globalAlpha = 0.16;
    g.beginPath(); g.arc(54, 54, 44, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    g.fillStyle = col;
    g.beginPath(); g.arc(54, 42, 15, 0, Math.PI * 2); g.fill();
    g.beginPath();
    g.moveTo(26, 96);
    g.quadraticCurveTo(30, 62, 54, 62);
    g.quadraticCurveTo(78, 62, 82, 96);
    g.closePath();
    g.fill();
    g.globalAlpha = 0.5;
    g.strokeStyle = col;
    g.lineWidth = 1;
    g.beginPath(); g.arc(54, 54, 50, 0, Math.PI * 2); g.stroke();
    return cv;
  };

  const updateNote = () => {
    note.textContent = '';
    if (count === 1) {
      note.appendChild(h('div', {},
        h('strong', {}, 'Solo. '),
        'One device, one route, no pretending. The room will still lie to you, but it will lie to you consistently.'
      ));
    } else {
      note.appendChild(h('div', {},
        h('strong', {}, 'Co-op. '),
        'Every player needs their own device and their own copy of the game. Choose the same table on every device, then talk. There is no connection between you except your voices.'
      ));
      note.appendChild(h('div', { class: 'tiny muted mt-8' },
        'Characters must not repeat. No single character can finish a puzzle alone.'
      ));
    }
    startBtn.disabled = count === 1 ? false : selected.length !== count;
  };

  startBtn.addEventListener('click', async () => {
    if (count > 1 && selected.length !== count) { toast(`Choose ${count} characters.`, '', 2000); return; }
    audio.unlock().then(() => audio.startMusic());
    audio.click();
    const chars = count === 1 ? ['you'] : selected.slice();
    store.newGame({ mode: count === 1 ? 'solo' : 'coop', playerCount: count, characters: chars });
    navigate('game');
  });

  wrap.append(
    h('div', { class: 'panel-title mb-8' }, 'How many players'),
    countRow,
    h('div', { class: 'divider' }),
    charRow,
    note
  );

  const foot = h('div', { class: 'screen-foot' },
    h('button', { class: 'btn ghost', onClick: () => navigate('title') }, 'Cancel'),
    h('div', { class: 'flex1' }),
    startBtn
  );

  el.append(head, body, foot);
  renderCounts();
  renderChars();
  updateNote();

  return { el, mount() {}, destroy() {} };
}
