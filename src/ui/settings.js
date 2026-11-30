import { h, icon, modal, toast, confirmDialog } from './dom.js';
import { audio } from '../core/audio.js';

function slider(label, key, store, sub) {
  const input = h('input', {
    type: 'range', min: '0', max: '100', value: String(Math.round(store.settings[key] * 100)),
    'aria-label': label,
    onInput: (e) => {
      const v = Number(e.target.value) / 100;
      store.saveSettings({ [key]: v });
      audio.setVolumes({
        master: store.settings.master, music: store.settings.music,
        sfx: store.settings.sfx, ambience: store.settings.ambience,
      });
      if (key === 'sfx') audio.click();
    },
  });
  return h('div', { class: 'setting-row' },
    h('div', { class: 'flex1' },
      h('div', { class: 's-label' }, label),
      sub ? h('div', { class: 's-sub' }, sub) : null
    ),
    h('div', { style: { width: '150px' } }, input)
  );
}

function toggle(label, key, store, sub, onChange) {
  const input = h('input', {
    type: 'checkbox', checked: store.settings[key] ? true : false, 'aria-label': label,
    onChange: (e) => {
      store.saveSettings({ [key]: e.target.checked });
      if (onChange) onChange(e.target.checked);
    },
  });
  return h('label', { class: 'setting-row', style: { cursor: 'pointer' } },
    h('div', { class: 'flex1' },
      h('div', { class: 's-label' }, label),
      sub ? h('div', { class: 's-sub' }, sub) : null
    ),
    h('span', { class: 'switch' }, input, h('span', { class: 'track' }))
  );
}

function seg(label, key, store, options) {
  const group = h('div', { class: 'seg', role: 'group', 'aria-label': label });
  for (const opt of options) {
    const b = h('button', {
      type: 'button', 'aria-pressed': store.settings[key] === opt.value ? 'true' : 'false',
      onClick: () => {
        store.saveSettings({ [key]: opt.value });
        [...group.children].forEach((c) => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
        if (key === 'textScale') toast('Text size updated');
      },
    }, opt.label);
    group.appendChild(b);
  }
  return h('div', { class: 'setting-row' },
    h('div', { class: 'flex1' }, h('div', { class: 's-label' }, label)),
    group
  );
}

export function openSettings(store, opts = {}) {
  const body = h('div', {});
  body.append(
    h('div', { class: 'panel-title mb-8' }, 'Audio'),
    slider('Master volume', 'master', store, 'Everything, including this click'),
    slider('Music', 'music', store),
    slider('Effects', 'sfx', store),
    slider('Room ambience', 'ambience', store, 'Rain, pipes, the building breathing'),
    h('div', { class: 'divider' }),
    h('div', { class: 'panel-title mb-8' }, 'Reading & accessibility'),
    toggle('Captions for sound clues', 'captions', store, 'Audio clues are always available as text'),
    toggle('Reduce motion', 'reducedMotion', store, 'Fewer animations, no flicker'),
    toggle('High contrast', 'highContrast', store),
    toggle('Colour-blind safe marks', 'colorblind', store, 'Adds labels beside the cup symbols'),
    toggle('Show interaction markers', 'hotspots', store, 'Small dots on examinable objects'),
    seg('Text size', 'textScale', store, [
      { label: 'A', value: 0.92 }, { label: 'A', value: 1 }, { label: 'A', value: 1.12 }, { label: 'A', value: 1.25 },
    ]),
    h('div', { class: 'divider' }),
    h('div', { class: 'panel-title mb-8' }, 'Streaming & spoilers'),
    toggle('Stream-friendly mode', 'streamMode', store, 'Blurs spoiler-tagged text until you hover'),
    toggle('Clean interface', 'cleanUI', store, 'Hides the HUD until you hover the edges'),
    toggle('Unsettling effects', 'glitches', store, 'The game occasionally does things it should not'),
    h('div', { class: 'divider' }),
    h('div', { class: 'panel-title mb-8' }, 'Hints'),
    seg('Hint style', 'hints', store, [
      { label: 'Off', value: 'off' }, { label: 'Normal', value: 'normal' }, { label: 'Gentle', value: 'gentle' },
    ]),
    h('p', { class: 'tiny muted mt-8' }, 'Hints are always optional and never reveal a solution outright. Gentle mode unlocks the next hint sooner.'),
    h('div', { class: 'divider' }),
    h('div', { class: 'row wrap' },
      h('button', {
        class: 'btn sm', onClick: async () => {
          const yes = await confirmDialog({
            title: 'Erase progress?',
            message: 'This deletes your save, your journal and your discovered endings on this device. It cannot be undone.',
            confirmLabel: 'Erase everything', danger: true,
          });
          if (yes) { await store.wipe(); toast('Progress erased'); if (opts.onErase) opts.onErase(); }
        },
      }, 'Erase save'),
      h('button', {
        class: 'btn sm', onClick: () => {
          modal({
            title: 'About this build', kicker: 'Offline edition',
            body: h('div', { class: 'serif-body' },
              h('p', {}, 'UNKNOWN runs entirely on this device. There is no server, no accounts, no analytics and no network request during play.'),
              h('p', {}, 'Every illustration is drawn in code and every sound is synthesised at runtime, which is why the whole chapter works after a single download.'),
              h('p', { class: 'tiny muted' }, 'Save data lives in IndexedDB on this device. Clearing site data will erase it.')
            ),
            actions: [{ label: 'Close', kind: 'primary' }],
          });
        },
      }, 'About offline mode'),
    )
  );
  return modal({
    title: 'Settings', kicker: 'Options', body, wide: true,
    actions: [{ label: 'Done', kind: 'primary' }],
    onClose: opts.onClose,
  });
}
