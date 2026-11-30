// Journal, evidence board, inventory, hint ladder, pause menu.
import { h, icon, modal, toast, confirmDialog, fmtTime } from './dom.js';
import { CHARACTERS, SKILLS, PUZZLES, FACT_LABELS, GHOST_ENTRIES } from '../game/content.js';
import { missingFacts, isSolved, puzzleState, hintsFor, ITEMS } from '../game/logic.js';
import { openSettings } from './settings.js';

const skillTag = (skill) => {
  const s = SKILLS[skill] || SKILLS.ANY;
  return h('span', { class: 'skill-tag skill-' + skill }, s.key === 'ANY' ? 'note' : s.name);
};

export function openJournal(store, state, opts = {}) {
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const bodyWrap = h('div', {});
  const ghostCount = state.journal.filter((j) => j.kind === 'ghost').length;
  const unreadGhost = ghostCount > (state.fourthWall.ghostSeen || 0);
  let current = opts.tab || (unreadGhost ? 'notes' : 'evidence');

  const render = () => {
    [...tabs.children].forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === current ? 'true' : 'false'));
    bodyWrap.textContent = '';
    if (current === 'evidence') {
      const entries = state.journal.filter((j) => j.kind === 'evidence');
      if (!entries.length) {
        bodyWrap.appendChild(h('div', { class: 'empty-state' }, 'Nothing yet. The room is full of things that are waiting to be noticed.'));
      } else {
        const grid = h('div', { class: 'j-grid' });
        for (const e of entries) {
          grid.appendChild(h('div', { class: 'entry' + (e.skill === 'ANY' ? '' : '') },
            h('div', { class: 'e-meta' }, skillTag(e.skill), h('span', { class: 'tiny dim mono' }, new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))),
            h('div', { class: 'e-title' }, e.title),
            h('div', { class: 'e-body spoiler' }, e.body)
          ));
        }
        bodyWrap.appendChild(grid);
      }
    } else if (current === 'notes') {
      if (ghostCount) {
        state.fourthWall.ghostSeen = ghostCount;
        store.commit('ghost-seen');
      }
      const ghosts = state.journal.filter((j) => j.kind === 'ghost');
      if (!ghosts.length) {
        bodyWrap.appendChild(h('div', { class: 'empty-state' }, 'Your own notes. There are none yet, which the journal seems pleased about.'));
      } else {
        for (const g of ghosts) {
          bodyWrap.appendChild(h('div', { class: 'entry ghost mb-8' },
            h('div', { class: 'e-meta' }, h('span', { class: 'skill-tag skill-SHARED' }, 'unwritten')),
            h('div', { class: 'e-title' }, g.title),
            h('div', { class: 'e-body' }, g.body)
          ));
        }
      }
    } else {
      const facts = state.facts;
      if (!facts.length) {
        bodyWrap.appendChild(h('div', { class: 'empty-state' }, 'No deductions yet.'));
      } else {
        const list = h('div', { class: 'stack gap-8' });
        for (const f of facts) {
          list.appendChild(h('div', { class: 'row', style: { alignItems: 'flex-start' } },
            h('span', { class: 'amber', style: { marginTop: '2px' } }, icon('check')),
            h('span', { class: 'serif-body' }, FACT_LABELS[f] || f)
          ));
        }
        bodyWrap.appendChild(list);
      }
    }
  };

  for (const [id, label] of [['evidence', 'Evidence'], ['notes', 'Notes'], ['case', 'Deductions']]) {
    tabs.appendChild(h('button', {
      role: 'tab', dataset: { tab: id }, 'aria-selected': 'false',
      onClick: () => { current = id; render(); },
    }, label));
  }
  const m = modal({
    title: 'Journal', kicker: 'Your handwriting, mostly', wide: true,
    body: h('div', {}, tabs, bodyWrap),
    actions: [{ label: 'Close', kind: 'primary' }],
  });
  render();
  return m;
}

export function openBoard(store, state) {
  const who = h('div', { class: 'row wrap gap-8 mb-16' },
    ...(state.mode === 'solo'
      ? [h('span', { class: 'chip amber' }, 'Solo investigation')]
      : state.characters.map((id, i) => h('span', { class: 'chip' + (i === 0 ? ' amber' : '') },
        CHARACTERS[id].name + (i === 0 ? ' · you' : ' · partner'),
        h('span', { class: 'skill-tag skill-' + CHARACTERS[id].skill, style: { marginLeft: '6px' } }, SKILLS[CHARACTERS[id].skill].name)
      )))
  );

  const rows = h('div', { class: 'stack gap-12' });
  for (const p of Object.values(PUZZLES)) {
    const solved = isSolved(state, p.id);
    const missing = missingFacts(state, p.id);
    const factList = h('div', { class: 'stack gap-4 mt-8' });
    for (const f of p.requires) {
      const have = !missing.includes(f);
      factList.appendChild(h('div', { class: 'row gap-8', style: { alignItems: 'flex-start' } },
        h('span', { style: { color: have ? 'var(--ok)' : 'var(--muted-2)', marginTop: '2px' } }, icon(have ? 'check' : 'lock')),
        h('span', { class: have ? 'serif-body' : 'serif-body muted' }, have ? (FACT_LABELS[f] || f) : 'Not yet — ask the table')
      ));
    }
    rows.appendChild(h('div', { class: 'panel tight' },
      h('div', { class: 'spread' },
        h('div', {},
          h('div', { class: 'label' }, 'Stage ' + p.stage),
          h('div', { class: 'title-sm' }, p.title)
        ),
        solved ? h('span', { class: 'chip ok' }, 'solved') : h('span', { class: 'chip' }, `${p.requires.length - missing.length}/${p.requires.length}`)
      ),
      factList
    ));
  }

  const pinned = state.found.length;
  return modal({
    title: 'Evidence board', kicker: `${pinned} pieces pinned`, wide: true,
    body: h('div', {},
      who,
      h('p', { class: 'tiny muted mb-16' },
        state.mode === 'solo'
          ? 'Everything you know, in one place. Nothing here is shared with anyone.'
          : 'This board only shows what YOU know. Your partner has different pieces. Talk to them.'),
      rows
    ),
    actions: [{ label: 'Close', kind: 'primary' }],
  });
}

export function openInventory(store, state) {
  const items = state.inventory.map((id) => ITEMS[id]).filter(Boolean);
  return modal({
    title: 'Inventory', kicker: 'What you are carrying', wide: false,
    body: items.length
      ? h('div', { class: 'stack gap-8' },
        ...items.map((it) => h('div', { class: 'panel tight' },
          h('div', { class: 'label amber mb-8' }, 'item'),
          h('div', { class: 'title-sm' }, it.name),
          h('div', { class: 'serif-body small mt-8' }, it.desc)
        )))
      : h('div', { class: 'empty-state' }, 'Your pockets are empty, apart from the invitation, which is not in your pockets.'),
    actions: [{ label: 'Close', kind: 'primary' }],
  });
}

export function openHints(store, state, puzzleId, onUnlock) {
  if (store.settings.hints === 'off') {
    return modal({
      title: 'Hints are off', kicker: 'Settings',
      body: h('p', { class: 'serif-body' }, 'You turned hints off. That is a choice a person can make. If you change your mind, the switch is in Settings.'),
      actions: [{ label: 'Close', kind: 'primary' }],
    });
  }
  const p = PUZZLES[puzzleId];
  const ps = puzzleState(state, puzzleId);
  const list = hintsFor(puzzleId, state.mode);
  const body = h('div', { class: 'hint-ladder' });
  const render = () => {
    body.textContent = '';
    list.forEach((text, i) => {
      const unlocked = i < ps.hintLevel;
      body.appendChild(h('div', { class: 'hint-step' + (unlocked ? '' : ' locked') },
        h('div', { class: 'h-num' }, `0${i + 1}`),
        h('div', { class: 'h-body' }, unlocked ? text : 'Locked. Ask for the next hint when you are ready.')
      ));
    });
    if (ps.hintLevel < list.length) {
      body.appendChild(h('button', {
        class: 'btn primary block mt-8',
        onClick: () => {
          ps.hintLevel = Math.min(list.length, ps.hintLevel + 1);
          state.stats.hintsUsed += 1;
          store.commit('hint');
          if (onUnlock) onUnlock(ps.hintLevel);
          render();
        },
      }, ps.hintLevel === 0 ? 'Give me a nudge' : 'One more hint'));
    } else {
      body.appendChild(h('div', { class: 'notice mt-8' }, 'That is everything the hint system is willing to say. The rest is in the room.'));
    }
  };
  render();
  return modal({
    title: p.title, kicker: 'Hints', body,
    actions: [{ label: 'Back to the room', kind: 'primary' }],
  });
}

export function openPause(store, state, handlers = {}) {
  const stats = state.stats;
  const playMs = Date.now() - stats.startedAt;
  return modal({
    title: 'Paused', kicker: 'Apartment 4B', dismissable: true,
    body: h('div', {},
      h('div', { class: 'row gap-8 wrap mb-16' },
        h('span', { class: 'chip' }, 'Session ' + fmtTime(playMs)),
        h('span', { class: 'chip' }, 'Hints ' + stats.hintsUsed),
        h('span', { class: 'chip' }, 'Tries ' + stats.wrong),
        h('span', { class: 'chip' }, state.mode === 'solo' ? 'Solo' : `${state.characters.length} players`)
      ),
      h('div', { class: 'stack gap-8' },
        h('button', { class: 'btn block', onClick: () => handlers.resume && handlers.resume() }, 'Resume'),
        h('button', { class: 'btn block', onClick: () => { handlers.close && handlers.close(); openJournal(store, state); } }, 'Journal'),
        h('button', { class: 'btn block', onClick: () => { handlers.close && handlers.close(); openBoard(store, state); } }, 'Evidence board'),
        h('button', { class: 'btn block', onClick: () => { handlers.close && handlers.close(); openSettings(store); } }, 'Settings'),
        h('button', {
          class: 'btn block danger', onClick: async () => {
            const yes = await confirmDialog({
              title: 'Leave the room?',
              message: 'Your progress is saved automatically. You can continue from the main menu.',
              confirmLabel: 'Leave', cancelLabel: 'Stay',
            });
            if (yes && handlers.quit) handlers.quit();
          },
        }, 'Return to title')
      ),
      h('div', { class: 'mt-16' },
        h('div', { class: 'tiny muted mb-8' }, 'Chapter markers'),
        h('div', { class: 'stack gap-4' }, ...Object.entries(PUZZLES).map(([id, p]) => {
          const at = (state.markers || {})[id];
          const elapsed = at && state.chapterStartedAt ? fmtTime(Math.max(0, at - state.chapterStartedAt)) : '—';
          return h('div', { class: 'row spread tiny' },
            h('span', { class: at ? 'muted' : 'dim' }, p.title || id),
            h('span', { class: 'mono' }, elapsed)
          );
        }))
      ),
      h('p', { class: 'tiny muted mt-16' }, 'Progress saves automatically after every discovery.')
    ),
    actions: [],
  });
}
