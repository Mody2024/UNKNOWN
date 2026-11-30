// The room screen: exploration, close-ups, five puzzles, fourth-wall beats, finale.
import { h, icon, modal, toast, sleep } from './dom.js';
import { RoomView } from '../game/room.js';
import { audio } from '../core/audio.js';
import {
  paintPhoneCloseup, paintShelfCloseup, paintClockCloseup, paintPaintingCloseup,
  paintDeskCloseup, paintDoorCloseup, paintTvCloseup, paintStrip,
} from '../game/art-closeups.js';
import { VW, VH } from '../game/art.js';
import { CHARACTERS, PUZZLES, STORY, COMEDY, GHOST_ENTRIES, ENDINGS, SKILLS } from '../game/content.js';
import {
  evidenceForAction, grantEvidence, addGhost, checkAnswer, isSolved, puzzleState,
  giveItem, hasFact, missingFacts, addJournal, availableEvidence,
} from '../game/logic.js';
import { openJournal, openBoard, openInventory, openHints, openPause } from './panels.js';
import { openSettings } from './settings.js';

const PROPS = {
  desk: {
    name: 'The writing desk', title: 'Four cups · one drawer', art: paintDeskCloseup,
    actions: [
      { id: 'flip', label: 'Turn a cup over', icon: 'hand' },
      { id: 'bases', label: 'Check the bases', icon: 'wrench' },
      { id: 'tap', label: 'Tap the cups', icon: 'ear' },
      { id: 'coasters', label: 'Read the coasters', icon: 'quill' },
      { id: 'dust', label: 'Study the dust', icon: 'eye' },
      { id: 'letter', label: 'Read the log', icon: 'book' },
      { id: 'drawer', label: 'The drawer', icon: 'lock' },
    ],
  },
  shelf: {
    name: 'The bookshelf', title: 'Six books, one of them wrong', art: paintShelfCloseup,
    actions: [
      { id: 'books', label: 'Examine the books', icon: 'book' },
      { id: 'ledger', label: 'Look for papers', icon: 'quill' },
      { id: 'pull', label: 'Pull the loose book', icon: 'hand' },
    ],
  },
  painting: {
    name: 'The painting', title: 'Five figures, one erased', art: paintPaintingCloseup,
    actions: [
      { id: 'photo', label: 'Study the painting', icon: 'eye' },
      { id: 'back', label: 'Turn the photograph over', icon: 'hand' },
      { id: 'strips', label: 'Assemble the pieces', icon: 'hand' },
      { id: 'move', label: 'Move the frame', icon: 'hand' },
    ],
  },
  clock: {
    name: 'The grandfather clock', title: 'Stopped, not broken', art: paintClockCloseup,
    actions: [
      { id: 'listen', label: 'Listen', icon: 'ear' },
      { id: 'set', label: 'Set the hands', icon: 'clock' },
      { id: 'open', label: 'Open the case', icon: 'lock' },
    ],
  },
  phone: {
    name: 'The telephone', title: 'It has been ringing for a while', art: paintPhoneCloseup,
    actions: [
      { id: 'answer', label: 'Answer it', icon: 'phone' },
      { id: 'listen', label: 'Listen to the line', icon: 'ear' },
      { id: 'call', label: 'Dial a number', icon: 'phone' },
    ],
  },
  door: {
    name: 'The locked door', title: 'A plate with no name on it', art: paintDoorCloseup,
    actions: [
      { id: 'look', label: 'Examine the plate', icon: 'eye' },
      { id: 'name', label: 'Speak a name', icon: 'door' },
    ],
  },
  tv: {
    name: 'The television', title: 'No signal. Some menu.', art: paintTvCloseup,
    actions: [{ id: 'look', label: 'Watch it', icon: 'film' }],
  },
};

export class GameScreen {
  constructor({ store, navigate }) {
    this.store = store;
    this.state = store.state;
    this.navigate = navigate;
    this.prop = null;
    this.dlg = null;
    this.panel = null;
    this.sel = { strip: null, slots: [] };
    this.drawerDigits = '';
    this.clock = { h: 10, m: 10 };
    this.phoneDigits = '';
    this.tuned = 0;
    this.destroyed = false;
    this.ringTimer = null;
    if (!this.state.chapterStartedAt) this.state.chapterStartedAt = Date.now();
    this.build();
  }

  /* ------------------------------------------------------------ shell */
  build() {
    const state = this.state;
    const ch = state.mode === 'solo' ? 'Solo' : state.characters.map((c) => CHARACTERS[c].name).join(' · ');
    this.locName = h('div', { class: 'l2' }, 'Apartment 4B');
    this.el = h('div', { class: 'screen game grain' },
      (this.stage = h('div', { class: 'stage' })),
      (this.hud = h('div', { class: 'hud-zone' },
        h('div', { class: 'hud-top' },
          h('div', { class: 'hud-loc' },
            h('div', { class: 'l1' }, `Chapter 01 · ${ch}`),
            this.locName
          ),
          h('div', { class: 'hud-tools' },
            h('button', { class: 'btn icon sm', 'aria-label': 'Settings', onClick: () => openSettings(this.store) }, icon('gear')),
            h('button', { class: 'btn icon sm', 'aria-label': 'Pause', onClick: () => this.pause() }, icon('pause'))
          )
        ),
        h('div', { class: 'hud-dock' },
          this.dockBtn('journal', 'Journal', () => openJournal(this.store, this.state)),
          this.dockBtn('board', 'Board', () => openBoard(this.store, this.state)),
          this.dockBtn('bag', 'Bag', () => openInventory(this.store, this.state)),
          this.dockBtn('hint', 'Hint', () => this.hintPicker()),
          this.dockBtn('gear', 'Menu', () => this.pause())
        )
      )),
      (this.captions = h('div', { class: 'captions', 'aria-live': 'polite' })),
      (this.dlgLayer = h('div', { class: 'dlg-layer' }))
    );
    this.room = new RoomView(this.stage, {
      state, settings: this.store.settings,
      onHotspot: (id) => this.openProp(id),
    });
    this.updateHud();
  }

  dockBtn(ic, label, onClick) {
    return h('button', { class: 'dock-btn', 'aria-label': label, onClick: () => { audio.click(); onClick(); } },
      icon(ic), h('span', { class: 'lb' }, label)
    );
  }

  mount(root) {
    root.appendChild(this.el);
    requestAnimationFrame(() => { if (this.room) this.room.resize(); });
    audio.startAmbience();
    audio.startMusic();
    if (!this.state.flags.introDone) {
      this.state.flags.introDone = true;
      this.store.commit('intro');
      this.runIntro();
    } else if (!this.state.flags.ended) {
      this.caption('Apartment 4B. The room has been waiting.', 4000);
      if (this.state.flags.phoneRinging) this.startRinging();
    }
    this.updateHud();
  }

  destroy() {
    this.destroyed = true;
    clearInterval(this.ringTimer);
    audio.stopRecording();
    if (this.room) this.room.destroy();
    if (this.closeupRaf) cancelAnimationFrame(this.closeupRaf);
    this.el.remove();
  }

  updateHud() {
    const dock = this.el && this.el.querySelector('.hud-dock');
    if (!dock) return;
    const btns = dock.querySelectorAll('.dock-btn');
    btns.forEach((b) => { const old = b.querySelector('.badge-dot'); if (old) old.remove(); });
    if (this.state.journal.some((j) => j.kind === 'evidence')) btns[0].appendChild(h('span', { class: 'badge-dot' }));
  }

  /* ------------------------------------------------------------ dialogue */
  caption(text, ms = 3000, kind = '') {
    this.captions.textContent = '';
    this.captions.appendChild(h('span', { class: 'cap' + (kind ? ' ' + kind : '') }, text));
    clearTimeout(this._capTimer);
    this._capTimer = setTimeout(() => { this.captions.textContent = ''; }, ms);
  }

  showDialogue(lines) {
    return new Promise((resolve) => {
      this.dlgQueue = lines.slice();
      this.dlgResolve = resolve;
      if (!this.dlg) {
        this.dlg = h('div', { class: 'dialogue', role: 'dialog', 'aria-live': 'polite' });
        this.dlgLayer.appendChild(this.dlg);
      }
      this.dlg.classList.remove('hidden');
      this._dlgAdvance = (e) => {
        if (e && e.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(e.key)) return;
        if (e && e.key === 'Escape') this.dlgQueue = [];
        this.nextLine();
      };
      this.dlg.onclick = () => this.nextLine();
      document.addEventListener('keydown', this._dlgAdvance);
      this.nextLine();
    });
  }

  nextLine() {
    const line = this.dlgQueue && this.dlgQueue.shift();
    if (!line) {
      if (this.dlg) this.dlg.classList.add('hidden');
      document.removeEventListener('keydown', this._dlgAdvance);
      const r = this.dlgResolve;
      this.dlgResolve = null;
      if (r) r();
      return;
    }
    audio.page();
    const who = line.who || this.narratorName();
    this.dlg.textContent = '';
    this.dlg.append(
      h('div', { class: 'd-who' },
        h('span', { class: 'd-name' }, who),
        h('span', { class: 'd-role' }, line.who ? 'not you' : 'you')
      ),
      h('div', { class: 'd-text' }, line.text),
      h('div', { class: 'd-next' },
        h('span', { class: 'd-hint' }, this.dlgQueue.length ? `${this.dlgQueue.length} more` : 'tap to continue'),
        h('span', { class: 'd-hint' }, '▸')
      )
    );
  }

  narratorName() {
    if (this.state.mode === 'solo') return 'You';
    return CHARACTERS[this.state.characters[0]] ? CHARACTERS[this.state.characters[0]].name : 'You';
  }

  async runIntro() {
    await sleep(500);
    await this.showDialogue([
      { who: '', text: 'The invitation arrived without a stamp, without a sender, and without a postmark.' },
      { who: '', text: '“You left something here. Come and collect it.”' },
      { who: '', text: 'Apartment 4B. The building has been empty for eleven years. The door was unlocked. That was the first thing that was wrong.' },
      { who: '', text: 'Inside: four chairs, four cups, a photograph that is not where photographs go, an old telephone, and a grandfather clock stopped at a time that is not quite a time.' },
      { who: '', text: 'On the table, a card in a stranger’s handwriting: “Sit anywhere. One of the chairs is not yours.”' },
    ]);
    giveItem(this.state, 'invitation');
    this.store.commit('intro-done');
    await sleep(900);
    this.state.flags.phoneRinging = true;
    this.store.commit('ring');
    this.startRinging();
    this.caption('The telephone starts ringing.', 3200);
    this.checkGhosts();
  }

  startRinging() {
    clearInterval(this.ringTimer);
    const ring = () => {
      if (!this.state.flags.phoneRinging || this.destroyed) return;
      audio.ring();
      this.caption('A telephone rings, somewhere behind you.', 2600, 'sfx');
    };
    ring();
    this.ringTimer = setInterval(ring, 7000);
  }

  stopRinging() {
    clearInterval(this.ringTimer);
    this.ringTimer = null;
    this.state.flags.phoneRinging = false;
    this.store.commit('ring-stop');
    this.room.invalidate();
  }

  /* ------------------------------------------------------------ close-ups */
  openProp(id) {
    if (id === 'window' || id === 'lamp' || id === 'chair5') { this.quickLook(id); return; }
    const def = PROPS[id];
    if (!def) return;
    audio.click();
    this.closeProp(true);
    this.prop = id;
    this.sel = { strip: null, slots: [] };
    this.tuned = 0;
    const canvas = document.createElement('canvas');
    const wrap = h('div', { class: 'closeup-art' }, canvas);
    const actions = h('div', { class: 'cu-actions' });
    const panel = h('div', { class: 'cu-panel' });
    const back = h('button', { class: 'btn icon ghost', 'aria-label': 'Step back', onClick: () => this.closeProp() }, icon('close'));
    this.el_ = h('div', { class: 'closeup' },
      wrap,
      panel,
      h('div', { class: 'closeup-bar' },
        h('div', { class: 'grow' },
          h('div', { class: 'closeup-title' }, 'Examining'),
          h('div', { class: 'closeup-name' }, def.name)
        ),
        actions,
        back
      )
    );
    this.el.appendChild(this.el_);
    this.closeupCanvas = canvas;
    this.closeupCtx = canvas.getContext('2d');
    this.closeupActions = actions;
    this.closeupPanel = panel;
    this.el.classList.add('in-closeup');
    this.renderActions();
    this.sizeCloseup();
    this._onCuResize = () => this.sizeCloseup();
    window.addEventListener('resize', this._onCuResize);
    this.startCloseupLoop();
    this.locName.textContent = def.name;
  }

  sizeCloseup() {
    const wrap = this.el_ && this.el_.querySelector('.closeup-art');
    if (!wrap) return;
    const r = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.closeupCanvas.width = Math.max(320, Math.floor(r.width * dpr));
    this.closeupCanvas.height = Math.max(240, Math.floor(r.height * dpr));
    this.cuDpr = dpr;
    this.cuScale = Math.min(r.width / VW, r.height / VH);
  }

  startCloseupLoop() {
    cancelAnimationFrame(this.closeupRaf);
    let last = 0;
    const loop = (now) => {
      if (!this.el_ || this.destroyed) return;
      this.closeupRaf = requestAnimationFrame(loop);
      if (now - last < 33) return;
      last = now;
      this.drawCloseup(now / 1000);
    };
    this.closeupRaf = requestAnimationFrame(loop);
  }

  drawCloseup(t) {
    const ctx = this.closeupCtx;
    const def = PROPS[this.prop];
    if (!def || !ctx) return;
    const s = this.cuScale * this.cuDpr;
    const w = this.closeupCanvas.width, hgt = this.closeupCanvas.height;
    const ox = (w - VW * s) / 2, oy = (hgt - VH * s) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#05080a';
    ctx.fillRect(0, 0, w, hgt);
    ctx.setTransform(s, 0, 0, s, ox, oy);
    def.art(ctx, this.artState(t));
  }

  artState(t) {
    const f = this.state.flags;
    const mode = this.state.mode;
    switch (this.prop) {
      case 'desk':
        return {
          t, cups: ['triangle', 'circle', 'square', 'star'],
          symbolVisible: !!f.seenSymbols,
          baseVisible: !!f.seenBases,
          drawerOpen: !!f.drawerOpen,
          dials: this.drawerDigits.padEnd(4, '0').slice(0, 4).split(''),
          callNumber: f.drawerOpen ? (mode === 'solo' ? '553 - 8462' : '553 - 7395') : '553 - ????',
          selectedCup: -1,
        };
      case 'shelf':
        return { t, hoverBook: this.hoverBook, pulledBook: f.bookPulled ? (mode === 'solo' ? 'almanac' : 'tides') : null };
      case 'painting':
        return {
          t, photoHour: mode === 'solo' ? 9 : 4, back: !!f.showBack,
          backText: mode === 'solo' ? '0190' : '5140',
          caption: 'the four of us, and the chair nobody used',
          plaque: 'The Last Supper, or Something Like It',
        };
      case 'clock':
        return { t, hours: this.clock.h, minutes: this.clock.m, open: !!f.clockOpen, keyhole: !f.clockOpen };
      case 'phone':
        return { t, ringing: !!f.phoneRinging, dialAngle: 0 };
      case 'door':
        return { t, plate: f.doorName || '— — — — —' };
      case 'tv':
        return { t, menu: true, menuIndex: Math.floor(t / 2.4) % 4, footer: this.tvFooter() };
      default:
        return { t };
    }
  }

  tvFooter() {
    return this.store.meta.endings.length > 0 ? 'you have been here before' : 'you are watching yourself decide';
  }

  renderActions() {
    const def = PROPS[this.prop];
    if (!def) return;
    this.closeupActions.textContent = '';
    const f = this.state.flags;
    for (const a of def.actions) {
      if (a.id === 'back' && !f.photoAssembled) continue;
      if (a.id === 'strips' && !f.stripsFound) continue;
      this.closeupActions.appendChild(h('button', { class: 'btn sm', onClick: () => this.doAction(this.prop, a.id) }, icon(a.icon), a.label));
    }
    if (PUZZLES[this.prop] && !isSolved(this.state, this.prop)) {
      const missing = missingFacts(this.state, this.prop);
      this.closeupActions.appendChild(h('span', { class: 'chip' + (missing.length ? '' : ' amber') },
        missing.length ? `${missing.length} clue${missing.length > 1 ? 's' : ''} missing` : 'ready'
      ));
    }
  }

  closeProp(silent = false) {
    if (!this.el_) return;
    cancelAnimationFrame(this.closeupRaf);
    window.removeEventListener('resize', this._onCuResize);
    this.el_.remove();
    this.el_ = null;
    this.closeupPanel = null;
    this.prop = null;
    this.el.classList.remove('in-closeup');
    this.locName.textContent = 'Apartment 4B';
    if (!silent) audio.click();
    this.room.invalidate();
  }

  quickLook(id) {
    audio.click();
    if (id === 'chair5') {
      this.state.fourthWall.chairSeen = true;
      this.store.commit('chair');
      this.showDialogue([
        { who: '', text: 'The fifth chair is pale wood, and it is pulled up to the table as if someone has just left it.' },
        { who: 'Voice', text: 'You weren’t supposed to notice that.' },
        { who: '', text: 'The chair does not move. It does not need to. You are the one who moved.' },
      ]);
      addGhost(this.state, 'chair', 'You weren’t supposed to notice that.', 'The chair has been here since before you arrived. The journal says so in your handwriting.');
      this.store.commit('chair-note');
      return;
    }
    const nodes = evidenceForAction(this.state, id, 'look');
    if (nodes.length) this.revealNodes(nodes);
    else {
      this.showDialogue([{ who: '', text: id === 'window'
        ? 'Rain on glass, and a street doing its best impression of a street.'
        : 'A lamp with a shade the colour of old teeth. It is warm, and it is the only thing in the room trying to be kind.' }]);
    }
  }

  /* ------------------------------------------------------------ actions */
  async doAction(prop, action) {
    const f = this.state.flags;
    audio.click();
    if (prop === 'desk' && action === 'flip') f.seenSymbols = true;
    if (prop === 'desk' && action === 'bases') f.seenBases = true;
    if (prop === 'painting' && action === 'back') f.showBack = true;
    if (prop === 'painting' && action === 'move' && !f.paintingMoved) {
      f.paintingMoved = true;
      this.room.invalidate();
      audio.drawer();
      await this.showDialogue([{ who: '', text: 'The frame comes away from the wall with a sound like an apology. Behind it: a hook, a rectangle of unfaded wallpaper, and nothing else. The photograph was taken out and put somewhere paper belongs.' }]);
      this.store.commit('painting');
      this.drawCloseup(performance.now() / 1000);
      this.renderActions();
      return;
    }
    if (prop === 'shelf' && action === 'pull') {
      if (!hasFact(this.state, 'photo_loc')) {
        audio.drawer();
        await this.showDialogue([{ who: '', text: 'You pull a book at random. It is a book. It contains sentences. None of them are for you. You put it back, and the shelf seems to judge you.' }]);
        return;
      }
      f.bookPulled = true;
      f.stripsFound = true;
      this.hoverBook = this.state.mode === 'solo' ? 'almanac' : 'tides';
      audio.unlockSfx();
      this.store.commit('book');
      this.room.invalidate();
      await this.showDialogue([{ who: '', text: 'The book comes out easily, the way a book does when it has been taken out many times. Between the pages: three torn pieces of a photograph, pressed flat.' }]);
      this.openPhotoPuzzle();
      this.drawCloseup(performance.now() / 1000);
      this.renderActions();
      return;
    }
    if (prop === 'clock' && action === 'open' && !f.clockOpen) {
      await this.showDialogue([{ who: '', text: 'The case is locked. The clock is not asking for a key. It is asking what time it is.' }]);
      return;
    }
    if (prop === 'clock' && action === 'set') { this.openClockPuzzle(); return; }
    if (prop === 'desk' && action === 'drawer') {
      if (!f.drawerOpen) { this.openDrawerPuzzle(); return; }
      const nodes = evidenceForAction(this.state, 'desk', 'drawer');
      if (nodes.length) { this.revealNodes(nodes); return; }
      await this.showDialogue([{ who: '', text: 'The drawer is open. Inside: a letter, a brass winding key, a call card, and the smell of someone else’s cigarettes.' }]);
      return;
    }
    if (prop === 'phone' && action === 'answer') {
      if (this.state.flags.phoneAnswered) {
        await this.showDialogue([{ who: '', text: 'The line is dead. It has been dead since the second call. Dead lines do not usually sound relieved.' }]);
        return;
      }
      this.state.flags.phoneAnswered = true;
      this.stopRinging();
      await this.showDialogue(COMEDY.wrongNumber);
      addGhost(this.state, 'answered', 'You picked up', '“Sorry. I forgot to ask who you are.” — the telephone, twice.');
      this.store.commit('answered');
      this.checkGhosts();
      return;
    }
    if (prop === 'phone' && action === 'call') { this.openPhonePuzzle(); return; }
    if (prop === 'door' && action === 'name') { this.openDoorPuzzle(); return; }
    if (prop === 'painting' && action === 'strips') {
      if (!f.stripsFound) {
        await this.showDialogue([{ who: '', text: 'You have nothing to assemble yet. Somewhere in this room there are three pieces of a photograph, and they are not in the frame.' }]);
        return;
      }
      this.openPhotoPuzzle();
      return;
    }
    if (prop === 'tv' && action === 'look') {
      f.tvOn = true;
      this.state.fourthWall.tvMenu = true;
      this.store.commit('tv');
      this.room.invalidate();
      await this.showDialogue([
        { who: '', text: 'The television is on. It is showing a menu: CONTINUE. NEW GAME. SETTINGS. CREDITS.' },
        { who: '', text: 'The cursor is on CONTINUE. You have not touched the television.' },
        { who: '', text: 'The cursor moves to SETTINGS. Then back to CONTINUE. It is waiting for you to decide something.' },
      ]);
      addGhost(this.state, 'tv', 'The television', 'It is showing this game’s menu. The cursor is on CONTINUE. You are not holding a controller.');
      this.store.commit('tv-note');
      return;
    }
    const nodes = evidenceForAction(this.state, prop, action);
    if (nodes.length) {
      this.revealNodes(nodes);
    } else {
      const all = availableEvidence(this.state).filter((n) => n.prop === prop && n.action === action);
      if (all.length) {
        await this.showDialogue([{ who: '', text: 'You look, and look, and the information refuses to become knowledge. This is not your kind of noticing. Someone at this table would understand it immediately.' }]);
        const skills = [...new Set(all.map((n) => n.skill))].map((s) => SKILLS[s] && SKILLS[s].name).filter(Boolean);
        if (skills.length) this.caption('This is a job for: ' + skills.join(', '), 4000);
      } else {
        await this.showDialogue([{ who: '', text: 'Nothing here responds to that. The room is patient, but it is not infinite.' }]);
      }
    }
  }

  revealNodes(nodes) {
    let gained = [];
    const texts = [];
    for (const n of nodes) {
      const r = grantEvidence(this.state, n);
      if (r.isNew) {
        gained = gained.concat(r.facts);
        texts.push(n.text);
      }
    }
    if (texts.length) {
      audio.page();
      this.store.commit('evidence');
      this.showDialogue(texts.map((tx) => ({ who: '', text: tx })));
      if (gained.length) setTimeout(() => { audio.success(); toast('New deduction recorded', 'amber'); }, 350);
      this.updateHud();
      this.checkGhosts();
    }
    return gained;
  }

  checkGhosts() {
    const f = this.state.flags;
    const solved = Object.keys(PUZZLES).filter((k) => isSolved(this.state, k)).length;
    if (this.state.found.length >= 3 && !f.ghost1) {
      f.ghost1 = true;
      addGhost(this.state, 'first', GHOST_ENTRIES.first.title, GHOST_ENTRIES.first.text);
      this.store.commit('ghost1');
      audio.whisper(0.3);
      toast('The journal has a new entry you did not write', 'rust', 4200);
    }
    if (solved >= 2 && !f.ghost2) {
      f.ghost2 = true;
      addGhost(this.state, 'second', GHOST_ENTRIES.second.title, GHOST_ENTRIES.second.text);
      this.store.commit('ghost2');
      audio.whisper(-0.3);
      toast('The journal is writing ahead of you', 'rust', 4200);
    }
    if (solved >= 3 && !f.ghost3) {
      f.ghost3 = true;
      addGhost(this.state, 'third', GHOST_ENTRIES.third.title, GHOST_ENTRIES.third.text);
      this.store.commit('ghost3');
      audio.whisper(0);
      toast('You weren’t supposed to notice that.', 'rust', 5000);
    }
  }

  /* ------------------------------------------------------------ puzzle: drawer */
  openDrawerPuzzle() {
    this.panel = 'drawer';
    this.drawerDigits = '';
    this.renderDrawerPanel();
  }

  renderDrawerPanel() {
    const p = this.closeupPanel;
    if (!p) return;
    p.textContent = '';
    const readout = h('div', { class: 'readout' }, this.drawerDigits.padEnd(4, '·'));
    const pad = h('div', { class: 'keypad' });
    const press = (d) => {
      if (this.drawerDigits.length < 4) {
        this.drawerDigits += d;
        audio.dialTick();
        readout.textContent = this.drawerDigits.padEnd(4, '·');
        this.drawCloseup(performance.now() / 1000);
      }
    };
    for (const d of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) pad.appendChild(h('button', { onClick: () => press(d) }, d));
    pad.appendChild(h('button', { class: 'fn', onClick: () => { this.drawerDigits = ''; readout.textContent = '····'; audio.click(); } }, 'Clear'));
    pad.appendChild(h('button', { onClick: () => press('0') }, '0'));
    pad.appendChild(h('button', { class: 'fn', onClick: () => { this.drawerDigits = this.drawerDigits.slice(0, -1); readout.textContent = this.drawerDigits.padEnd(4, '·'); audio.click(); } }, 'Del'));
    p.append(h('div', { class: 'puzzle-card' },
      h('div', { class: 'label amber mb-8' }, 'Four brass dials'),
      h('p', { class: 'tiny muted mb-8' }, 'The drawer wants a four-digit number. The cups have been keeping it for you.'),
      readout, pad,
      h('button', { class: 'btn primary block mt-8', onClick: () => this.tryDrawer(readout) }, 'Turn the dials'),
      h('div', { class: 'row gap-8 mt-8', style: { justifyContent: 'center' } },
        h('button', { class: 'btn-text', onClick: () => this.hint('drawer') }, 'Need a nudge?'),
        h('button', { class: 'btn-text', onClick: () => { this.panel = null; p.textContent = ''; } }, 'Step away')
      )
    ));
  }

  tryDrawer(readout) {
    if (checkAnswer('drawer', this.drawerDigits, this.state.mode)) {
      this.solvePuzzle('drawer');
      if (readout) readout.classList.add('ok');
      return;
    }
    this.state.stats.wrong += 1;
    puzzleState(this.state, 'drawer').attempts += 1;
    this.store.commit('wrong');
    audio.lockFail();
    if (readout) {
      readout.classList.add('err');
      setTimeout(() => readout.classList.remove('err'), 500);
    }
    if (puzzleState(this.state, 'drawer').attempts === 3) toast('The drawer does not move. Check the order of the guests.', 'rust', 3800);
  }

  /* ------------------------------------------------------------ puzzle: photo */
  openPhotoPuzzle() {
    this.panel = 'photo';
    this.sel = { strip: null, slots: [] };
    this.renderPhotoPanel();
  }

  renderPhotoPanel() {
    const p = this.closeupPanel;
    if (!p) return;
    p.textContent = '';
    const labels = ['A', 'B', 'C'];
    const tray = h('div', { class: 'strip-row' });
    labels.forEach((lab, i) => {
      const used = this.sel.slots.includes(i);
      const cv = document.createElement('canvas');
      cv.width = 150; cv.height = 200;
      paintStrip(cv.getContext('2d'), i, 150, 200, { photoHour: this.state.mode === 'solo' ? 9 : 4, mode: this.state.mode });
      tray.appendChild(h('button', {
        class: 'strip' + (this.sel.strip === i ? ' sel' : ''),
        style: { opacity: used ? 0.35 : 1 },
        'aria-label': 'Piece ' + lab,
        onClick: () => {
          if (used) return;
          this.sel.strip = i;
          audio.click();
          this.renderPhotoPanel();
        },
      }, cv, h('span', { class: 's-num' }, lab)));
    });
    const slots = h('div', { class: 'strip-row mt-12' });
    for (let s = 0; s < 3; s++) {
      const idx = this.sel.slots[s];
      slots.appendChild(h('button', {
        class: 'seat' + (idx !== undefined ? ' filled' : ''),
        style: { width: '96px', minHeight: '64px' },
        'aria-label': 'Position ' + (s + 1),
        onClick: () => {
          if (idx !== undefined) { this.sel.slots.splice(s, 1); audio.click(); this.renderPhotoPanel(); }
        },
      },
        h('div', { class: 's-pos' }, ['left', 'middle', 'right'][s]),
        h('div', { class: 's-val' }, idx !== undefined ? labels[idx] : '—')
      ));
    }
    const add = () => {
      if (this.sel.strip === null) { toast('Pick a piece first', '', 1600); return; }
      if (this.sel.slots.includes(this.sel.strip)) { this.sel.strip = null; return; }
      if (this.sel.slots.length >= 3) { toast('All three places are filled', '', 1600); return; }
      this.sel.slots.push(this.sel.strip);
      this.sel.strip = null;
      audio.dialTick();
      this.renderPhotoPanel();
    };
    p.append(h('div', { class: 'puzzle-card' },
      h('div', { class: 'label amber mb-8' }, 'Missing photograph'),
      h('p', { class: 'tiny muted mb-8' }, 'Three pieces, three places. The print has a border. The writing on the back runs in one direction.'),
      tray, slots,
      h('div', { class: 'row gap-8 mt-12', style: { justifyContent: 'center', flexWrap: 'wrap' } },
        h('button', { class: 'btn sm', onClick: add }, 'Place selected'),
        h('button', { class: 'btn primary sm', onClick: () => this.tryPhoto() }, 'Assemble'),
        h('button', { class: 'btn-text', onClick: () => this.hint('photo') }, 'Nudge')
      ),
      h('div', { class: 'row gap-8 mt-8', style: { justifyContent: 'center' } },
        h('button', { class: 'btn-text', onClick: () => { this.panel = null; p.textContent = ''; } }, 'Step away')
      )
    ));
  }

  tryPhoto() {
    if (this.sel.slots.length !== 3) { toast('Three pieces, three places.', '', 2000); return; }
    const guess = this.sel.slots.map((i) => ['A', 'B', 'C'][i]).join('');
    if (checkAnswer('photo', guess, this.state.mode)) {
      this.state.flags.photoAssembled = true;
      this.solvePuzzle('photo');
      this.closeupPanel.textContent = '';
      this.panel = null;
      this.renderActions();
      this.drawCloseup(performance.now() / 1000);
      return;
    }
    this.state.stats.wrong += 1;
    this.store.commit('wrong');
    audio.lockFail();
    toast('The pieces do not sit right. Something is out of order.', 'rust', 3000);
  }

  /* ------------------------------------------------------------ puzzle: clock */
  openClockPuzzle() {
    this.panel = 'clock';
    this.renderClockPanel();
  }

  renderClockPanel() {
    const p = this.closeupPanel;
    if (!p) return;
    p.textContent = '';
    const hourVal = h('span', { class: 'cn-val' }, String(this.clock.h).padStart(2, '0'));
    const minVal = h('span', { class: 'cn-val' }, ':' + String(this.clock.m).padStart(2, '0'));
    const upd = () => {
      hourVal.textContent = String(this.clock.h).padStart(2, '0');
      minVal.textContent = ':' + String(this.clock.m).padStart(2, '0');
      this.drawCloseup(performance.now() / 1000);
    };
    const bump = (which, delta) => {
      audio.dialTick();
      if (which === 'h') this.clock.h = (this.clock.h + delta + 12) % 12 || 12;
      else this.clock.m = (this.clock.m + delta + 60) % 60;
      upd();
    };
    p.append(h('div', { class: 'puzzle-card' },
      h('div', { class: 'label amber mb-8' }, 'Set the hands'),
      h('p', { class: 'tiny muted mb-8' }, 'The clock is waiting to be told what time it is. Something in this room has already written it down.'),
      h('div', { class: 'clock-panel' },
        h('div', { class: 'clock-nudge' },
          h('span', { class: 'label' }, 'Hour'),
          h('button', { class: 'btn icon', 'aria-label': 'Hour back', onClick: () => bump('h', -1) }, '−'),
          hourVal,
          h('button', { class: 'btn icon', 'aria-label': 'Hour forward', onClick: () => bump('h', 1) }, '+')
        ),
        h('div', { class: 'clock-nudge' },
          h('span', { class: 'label' }, 'Minute'),
          h('button', { class: 'btn icon', 'aria-label': 'Minute back', onClick: () => bump('m', -5) }, '−'),
          minVal,
          h('button', { class: 'btn icon', 'aria-label': 'Minute forward', onClick: () => bump('m', 5) }, '+')
        ),
        h('button', { class: 'btn primary block mt-8', onClick: () => this.tryClock() }, 'Wind the clock')
      ),
      h('div', { class: 'row gap-8 mt-8', style: { justifyContent: 'center' } },
        h('button', { class: 'btn-text', onClick: () => this.hint('clock') }, 'Nudge'),
        h('button', { class: 'btn-text', onClick: () => { this.panel = null; p.textContent = ''; } }, 'Step away')
      )
    ));
  }

  tryClock() {
    const val = String(this.clock.h).padStart(2, '0') + String(this.clock.m).padStart(2, '0');
    if (checkAnswer('clock', val, this.state.mode)) {
      this.state.flags.clockOpen = true;
      this.solvePuzzle('clock');
      this.closeupPanel.textContent = '';
      this.panel = null;
      this.renderActions();
      this.drawCloseup(performance.now() / 1000);
      return;
    }
    this.state.stats.wrong += 1;
    this.store.commit('wrong');
    audio.chime(1);
    toast(COMEDY.clockWrong[Math.floor(Math.random() * COMEDY.clockWrong.length)], 'rust', 4200);
  }

  /* ------------------------------------------------------------ puzzle: phone */
  openPhonePuzzle() {
    this.panel = 'phone';
    this.phoneDigits = '';
    this.renderPhonePanel();
  }

  renderPhonePanel() {
    const p = this.closeupPanel;
    if (!p) return;
    p.textContent = '';
    const readout = h('div', { class: 'readout' }, this.fmtNumber(this.phoneDigits));
    const pad = h('div', { class: 'keypad' });
    for (const d of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) pad.appendChild(h('button', { onClick: () => this.pressDigit(d, readout) }, d));
    pad.appendChild(h('button', { class: 'fn', onClick: () => { this.phoneDigits = ''; readout.textContent = this.fmtNumber(''); audio.click(); } }, 'Clear'));
    pad.appendChild(h('button', { onClick: () => this.pressDigit('0', readout) }, '0'));
    pad.appendChild(h('button', { class: 'fn', onClick: () => { this.phoneDigits = this.phoneDigits.slice(0, -1); readout.textContent = this.fmtNumber(this.phoneDigits); audio.click(); } }, 'Del'));
    p.append(h('div', { class: 'puzzle-card' },
      h('div', { class: 'label amber mb-8' }, 'Dial'),
      h('p', { class: 'tiny muted mb-8' }, 'Seven digits. Three of them were printed on a card. Four of them you have already worked out once.'),
      readout, pad,
      h('button', { class: 'btn primary block mt-8', onClick: () => this.tryCall() }, 'Dial'),
      h('div', { class: 'row gap-8 mt-8', style: { justifyContent: 'center' } },
        h('button', { class: 'btn-text', onClick: () => this.hint('phone') }, 'Nudge'),
        h('button', { class: 'btn-text', onClick: () => { this.panel = null; p.textContent = ''; } }, 'Step away')
      )
    ));
  }

  fmtNumber(d) {
    if (!d) return '___-____';
    return d.slice(0, 3).padEnd(3, '_') + '-' + d.slice(3).padEnd(4, '_');
  }

  pressDigit(d, readout) {
    if (this.phoneDigits.length >= 7) return;
    this.phoneDigits += d;
    audio.dialTick();
    if (readout) readout.textContent = this.fmtNumber(this.phoneDigits);
  }

  async tryCall() {
    if (this.phoneDigits.length !== 7) { toast('Seven digits.', '', 1800); return; }
    if (!checkAnswer('phone', this.phoneDigits, this.state.mode)) {
      this.state.stats.wrong += 1;
      this.store.commit('wrong');
      audio.lockFail();
      await this.showDialogue([{ who: 'Telephone', text: 'The number you have dialled is not in service. It is not in anything. It is a number that has never existed, and now it knows your voice.' }]);
      return;
    }
    this.state.flags.called = true;
    this.solvePuzzle('phone');
    giveItem(this.state, 'tape');
    this.closeupPanel.textContent = '';
    this.panel = null;
    this.renderActions();
    await sleep(400);
    this.openTuner();
  }

  openTuner() {
    const p = this.closeupPanel;
    if (!p) return;
    p.textContent = '';
    const rec = audio.playRecording();
    const meter = h('div', { class: 'meter' }, h('i', {}));
    const hintText = h('div', { class: 'tiny muted mt-8' }, 'The tape is mostly hiss. Turn the dial until the voice comes through.');
    const input = h('input', {
      type: 'range', min: '0', max: '100', value: '8', 'aria-label': 'Tape tuner',
      onInput: (e) => {
        const v = Number(e.target.value) / 100;
        this.tuned = v;
        if (rec) audio.setRecordingTuning(v);
        const clarity = Math.max(0, 1 - Math.abs(v - 0.62) / 0.34);
        meter.firstChild.style.width = Math.round(clarity * 100) + '%';
        if (clarity > 0.86) {
          hintText.textContent = 'The voice is clear now.';
          if (!this.tunerDone) { this.tunerDone = true; this.onTuned(); }
        }
      },
    });
    p.append(h('div', { class: 'puzzle-card' },
      h('div', { class: 'label amber mb-8' }, 'The recording'),
      h('div', { class: 'tuner' }, input,
        h('div', { class: 't-scale' }, h('span', {}, 'hiss'), h('span', {}, 'voice'), h('span', {}, 'hiss')),
        meter, hintText
      ),
      h('div', { class: 'row gap-8 mt-12', style: { justifyContent: 'center' } },
        h('button', { class: 'btn sm', onClick: () => { if (rec) audio.setRecordingTuning(this.tuned); } }, 'Play again'),
        h('button', { class: 'btn-text', onClick: () => { audio.stopRecording(); p.textContent = ''; } }, 'Stop')
      )
    ));
    this.tunerDone = false;
    this.caption('A recording is playing. Tune it.', 4000, 'sfx');
  }

  async onTuned() {
    const nodes = evidenceForAction(this.state, 'phone', 'call');
    audio.success();
    this.caption('“You chose them. We didn’t.”', 6000, 'sfx');
    const lines = [
      { who: 'Recording', text: '“…you came to my table. You left me out of the photograph.”' },
      { who: 'Recording', text: '“You have been collecting my name all evening. Put it back.”' },
      { who: 'Recording', text: '“You chose them. We didn’t.”' },
    ];
    if (this.state.mode === 'coop') {
      const me = CHARACTERS[this.state.characters[0]];
      lines.splice(2, 0, { who: 'Recording', text: `“And ${me.name} — yes. I know which one you picked. I was there when you picked it.”` });
    }
    this.state.fourthWall.phoneAddressed = true;
    this.store.commit('tuned');
    await this.showDialogue(lines);
    if (nodes.length) this.revealNodes(nodes);
    else this.caption('You hear the words, but the meaning slides off you. Someone with an ear for recordings would catch the rest.', 6000);
    this.checkGhosts();
  }

  /* ------------------------------------------------------------ puzzle: door */
  openDoorPuzzle() {
    this.panel = 'door';
    this.renderDoorPanel();
  }

  renderDoorPanel() {
    const p = this.closeupPanel;
    if (!p) return;
    p.textContent = '';
    const input = h('input', {
      type: 'text', placeholder: 'a name', maxlength: '14', 'aria-label': 'Speak the name',
      style: { textTransform: 'uppercase', textAlign: 'center', letterSpacing: '.28em', fontSize: '20px' },
      onKeydown: (e) => { if (e.key === 'Enter') submit(); },
    });
    const submit = () => {
      const val = input.value.trim();
      if (!val) { toast('The plate waits.', '', 1600); return; }
      if (checkAnswer('door', val, this.state.mode)) { this.finishChapter(); return; }
      this.state.stats.wrong += 1;
      this.store.commit('wrong');
      audio.lockFail();
      toast(STORY.doorWrong[Math.floor(Math.random() * STORY.doorWrong.length)], 'rust', 3600);
      input.value = '';
    };
    p.append(h('div', { class: 'puzzle-card' },
      h('div', { class: 'label amber mb-8' }, 'The brass plate'),
      h('p', { class: 'tiny muted mb-8' }, 'The door does not want a key. It wants to be introduced.'),
      input,
      h('button', { class: 'btn primary block mt-8', onClick: submit }, 'Speak the name'),
      h('div', { class: 'row gap-8 mt-8', style: { justifyContent: 'center' } },
        h('button', { class: 'btn-text', onClick: () => this.hint('door') }, 'Nudge'),
        h('button', { class: 'btn-text', onClick: () => { this.panel = null; p.textContent = ''; } }, 'Step away')
      )
    ));
    setTimeout(() => input.focus({ preventScroll: true }), 60);
  }

  /* ------------------------------------------------------------ solving */
  markStage(id) {
    if (!this.state.markers) this.state.markers = {};
    if (!this.state.markers[id]) this.state.markers[id] = Date.now();
  }

  async solvePuzzle(id) {
    puzzleState(this.state, id).solved = true;
    this.markStage(id);
    audio.success();
    this.store.commit('solved-' + id);
    if (id === 'drawer') {
      this.state.flags.drawerOpen = true;
      giveItem(this.state, 'letter');
      giveItem(this.state, 'key');
      giveItem(this.state, 'card');
      addJournal(this.state, {
        id: 'reward-drawer', title: 'Inside the drawer', skill: 'ANY', kind: 'evidence',
        body: 'A letter, a brass winding key and a call card. The letter says: “I kept the seats warm. You never asked for whom.” The key is stamped with an E.',
      });
      this.room.invalidate();
      await this.showDialogue([{ who: '', text: 'The dials turn with the sound of something agreeing. The drawer slides out: a letter, a brass winding key, and a call card for the residents of 4B.' }]);
      const nodes = evidenceForAction(this.state, 'desk', 'drawer');
      if (nodes.length) this.revealNodes(nodes);
    }
    if (id === 'photo') {
      giveItem(this.state, 'photograph');
      this.state.flags.showBack = false;
      this.room.invalidate();
      await this.showDialogue([
        { who: '', text: 'The pieces fit. Five people at a table, four chairs, one face scratched out with something sharp.' },
        { who: '', text: 'On the back, in mirror-writing: 5 1 4 0. Held the right way round, it is a time.' },
      ]);
      const nodes = evidenceForAction(this.state, 'painting', 'back');
      if (nodes.length) this.revealNodes(nodes);
    }
    if (id === 'clock') {
      audio.chime(4);
      this.room.invalidate();
      await this.showDialogue([{ who: '', text: 'The hands move. The mechanism clears its throat. Four chimes, and then the case unlatches itself with the sound of a held breath being put down.' }]);
      const nodes = evidenceForAction(this.state, 'clock', 'open');
      if (nodes.length) this.revealNodes(nodes);
      else await this.showDialogue([{ who: '', text: 'Inside: a brass plate, a pendulum, and a winding key that is warm to the touch.' }]);
    }
    if (id === 'phone') {
      this.state.fourthWall.phoneAddressed = true;
      this.room.invalidate();
    }
    this.renderActions();
    this.updateHud();
    this.checkGhosts();
  }

  /* ------------------------------------------------------------ hints */
  hint(puzzleId) { openHints(this.store, this.state, puzzleId, () => {}); }

  hintPicker() {
    const rows = h('div', { class: 'stack gap-8' });
    let m;
    for (const p of Object.values(PUZZLES)) {
      const solved = isSolved(this.state, p.id);
      const missing = missingFacts(this.state, p.id);
      rows.appendChild(h('button', {
        class: 'card', disabled: solved || undefined,
        onClick: () => { m.close(); setTimeout(() => this.hint(p.id), 120); },
      },
        h('div', { class: 'c-kicker' }, 'Stage ' + p.stage + (solved ? ' · solved' : '')),
        h('div', { class: 'c-title' }, p.title),
        h('div', { class: 'c-desc' }, solved ? 'Behind you.' : `${p.requires.length - missing.length} of ${p.requires.length} pieces in hand`)
      ));
    }
    m = modal({ title: 'Where are you stuck?', kicker: 'Hints', body: rows, actions: [{ label: 'Close', kind: 'ghost' }] });
  }

  /* ------------------------------------------------------------ pause */
  pause() {
    const m = openPause(this.store, this.state, {
      resume: () => m.close(),
      close: () => m.close(),
      quit: () => { this.store.flush(); this.navigate('title'); },
    });
  }

  /* ------------------------------------------------------------ finale */
  async finishChapter() {
    const f = this.state.flags;
    if (f.finaleStarted) return;
    f.finaleStarted = true;
    puzzleState(this.state, 'door').solved = true;
    this.markStage('door');
    f.doorOpen = true;
    f.doorName = 'E L I A S';
    f.plate = 'ELIAS';
    this.store.commit('door');
    this.closeProp(true);
    audio.door(true);
    audio.stopMusic();
    await sleep(700);
    await this.showDialogue(STORY.finale);
    audio.heartbeat();
    f.chair5 = true;
    this.room.invalidate();
    await sleep(900);
    this.caption('There is a fifth chair. There has always been a fifth chair.', 6000, 'sfx');
    addGhost(this.state, 'finale', GHOST_ENTRIES.finale.title, GHOST_ENTRIES.finale.text);
    this.store.commit('finale');
    await sleep(1400);
    this.endingChoice();
  }

  endingChoice() {
    let m;
    const choose = (id) => { m.close(); this.playEnding(id); };
    m = modal({
      title: 'What do you do?', kicker: 'The room is waiting', dismissable: false,
      body: h('div', {},
        h('p', { class: 'serif-body' }, 'The door is open. The table is set for five. You have time to do one thing before the room decides what you were.'),
        h('div', { class: 'stack gap-8 mt-16' },
          h('button', { class: 'card', onClick: () => choose('guest') },
            h('div', { class: 'c-kicker' }, 'Take it and go'),
            h('div', { class: 'c-title' }, 'Pick up the photograph and leave'),
            h('div', { class: 'c-desc' }, 'You came for something. It is in your hand.')
          ),
          h('button', { class: 'card', onClick: () => choose('chair') },
            h('div', { class: 'c-kicker' }, 'Stay'),
            h('div', { class: 'c-title' }, 'Sit in the fifth chair'),
            h('div', { class: 'c-desc' }, 'It is warm. It has been warm for eleven years.')
          ),
          h('button', { class: 'card', onClick: () => choose('number') },
            h('div', { class: 'c-kicker' }, 'Call back'),
            h('div', { class: 'c-title' }, 'Dial the number one last time'),
            h('div', { class: 'c-desc' }, 'The telephone has been very patient.')
          )
        )
      ),
      actions: [],
    });
  }

  playEnding(id) {
    const ending = ENDINGS[id];
    if (!ending) return;
    if (!this.state.endings.includes(id)) this.state.endings.push(id);
    if (!this.store.meta.endings.includes(id)) this.store.meta.endings.push(id);
    this.store.saveMeta();
    this.state.flags.ended = true;
    this.store.commit('ending', true);
    audio.stopRecording();
    audio.stopAmbience();
    this.navigate('ending', { ending: id, fromGame: true });
  }
}
