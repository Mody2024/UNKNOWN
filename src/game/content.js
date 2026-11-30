// All authored content: characters, evidence, puzzles, story, comedy, endings.
// The same file drives both the game and the configuration validator.

export const SKILLS = {
  VIS: { key: 'VIS', name: 'Observation', icon: 'eye', color: '#d7a05c' },
  DOC: { key: 'DOC', name: 'Documents', icon: 'quill', color: '#b9a7c9' },
  MEC: { key: 'MEC', name: 'Mechanisms', icon: 'wrench', color: '#9ab0a2' },
  AUD: { key: 'AUD', name: 'Sound', icon: 'ear', color: '#93b2c6' },
  SOLO: { key: 'SOLO', name: 'Everything', icon: 'sparkle', color: '#d7a05c' },
  ANY: { key: 'ANY', name: '—', icon: 'info', color: '#8f9994' },
};

export const CHARACTERS = {
  adam: {
    id: 'adam', name: 'Adam', initial: 'A', skill: 'VIS',
    role: 'The Observer',
    blurb: 'Notices symbols, marks and patterns. Sees what has been moved, and what has been moved back.',
    tip: 'Look for marks, stains, dust and things that do not line up.',
    guest: 'A. Adler',
  },
  mira: {
    id: 'mira', name: 'Mira', initial: 'M', skill: 'DOC',
    role: 'The Reader',
    blurb: 'Reads documents, handwriting, history and the things people write when they think nobody will read them.',
    tip: 'Read everything. Letters, logs, margins, the backs of things.',
    guest: 'M. Okonkwo',
  },
  nico: {
    id: 'nico', name: 'Nico', initial: 'N', skill: 'MEC',
    role: 'The Engineer',
    blurb: 'Understands mechanisms, construction and the honest language of hinges, springs and stamps.',
    tip: 'Check how things are made. Bases, gears, locks, wear.',
    guest: 'N. Renn',
  },
  sam: {
    id: 'sam', name: 'Sam', initial: 'S', skill: 'AUD',
    role: 'The Listener',
    blurb: 'Hears frequencies, resonances and recordings. Notices what the room says when it thinks it is alone.',
    tip: 'Tap things. Listen. Use the tuner. Sound carries information here.',
    guest: 'S. Fenn',
  },
};

export const FACT_LABELS = {
  cup_guest: 'Which guest used which cup',
  arrival: 'The order the guests arrived',
  base: 'The number stamped under each cup',
  photo_loc: 'Where the missing photograph is hidden',
  strip_order: 'How the three torn pieces fit together',
  clock_time: 'The time the clock must show',
  dial: 'The telephone number to dial',
  name_e: 'The first letter of the forgotten name',
  name_li: 'Two letters from the clock',
  name_as: 'Two letters in the margin',
  name_confirm: 'Who the fifth chair belonged to',
};

export const PUZZLES = {
  drawer: {
    id: 'drawer', stage: 1, title: 'Four Cups', subtitle: 'The writing desk',
    prop: 'desk', requires: ['cup_guest', 'arrival', 'base'],
    answer: { coop: '7395', solo: '8462' },
    hints: {
      coop: [
        'The drawer has four brass dials. Something in this room is numbered in fours, and it is not the chairs.',
        'Each cup belonged to one guest. The guests arrived in an order. The phone log remembers the order; the cups remember the digits.',
        'Take the number stamped under each cup, in order of arrival: Adler, Okonkwo, Renn, Fenn. That is the code.',
      ],
      solo: [
        'Four dials. Four cups. The drawer wants a number that the cups already know.',
        'The guest log is not on the desk in this version of the room. It is in the shelf, second row, pressed flat. Order of arrival is what matters.',
        'Stamped under the cups, in arrival order (Renn, Fenn, Adler, Okonkwo): the code is 8462.',
      ],
    },
  },
  photo: {
    id: 'photo', stage: 2, title: 'Missing Photograph', subtitle: 'The painting and the bookshelf',
    prop: 'painting', requires: ['photo_loc', 'strip_order'],
    answer: { coop: 'BCA', solo: 'ACB' },
    hints: {
      coop: [
        'A frame with nothing in it is still a frame that is telling you something. The photograph was taken out and put somewhere paper belongs.',
        'The letter in the drawer mentions a book, and a chapter about the sea. Find that book. The photograph was torn into three pieces.',
        'Assemble the strips left to right. The white border tells you the ends; the handwriting on the back tells you the rest. The order is B, C, A.',
      ],
      solo: [
        'The frame is empty. The photograph is not lost; it was filed.',
        'Check the shelf. The almanac is the only book with salt damage. Three strips are pressed inside.',
        'The strips fit A, C, B: left border first, the scratched-out figure last.',
      ],
    },
  },
  clock: {
    id: 'clock', stage: 3, title: 'Grandfather Clock', subtitle: 'The tall case',
    prop: 'clock', requires: ['clock_time'],
    answer: { coop: '04:15', solo: '09:10' },
    hints: {
      coop: [
        'The clock has stopped, but it is not broken. It is waiting to be told what time it is.',
        'The photograph shows the clock. The hour is visible. The minute was written on the back, in a mirror.',
        'Set the hands to 4:15. The hour from the photograph, the minute from the mirrored number on the back.',
      ],
      solo: [
        'The clock is a lock shaped like a clock.',
        'The almanac photograph shows the hour. The minute is written on the back, backwards.',
        'Set the hands to 9:10.',
      ],
    },
  },
  phone: {
    id: 'phone', stage: 4, title: 'Someone Is Calling', subtitle: 'The old telephone',
    prop: 'phone', requires: ['dial'],
    answer: { coop: '5537395', solo: '5538462' },
    hints: {
      coop: [
        'The telephone is not asking you to answer it. It is asking you to call back.',
        'The call card in the drawer has the first three digits. The last four are the number you already worked out for the drawer.',
        'Dial 553 7395.',
      ],
      solo: [
        'It rang for you. It will keep ringing until you ring it back.',
        'The call card is under the drawer liner. Three digits, then four that you already know.',
        'Dial 553 8462.',
      ],
    },
  },
  door: {
    id: 'door', stage: 5, title: 'Forgotten Name', subtitle: 'The locked door',
    prop: 'door', requires: ['name_e', 'name_li', 'name_as', 'name_confirm'],
    answer: { coop: 'ELIAS', solo: 'ELIAS' },
    hints: {
      coop: [
        'The door does not want a key. It wants a name. You have been collecting pieces of it without knowing.',
        'Letters hide in the photograph, the clock, and the margin of a book. The telephone can tell you who they belong to.',
        'The name is ELIAS. Type it on the brass plate.',
      ],
      solo: [
        'The door is not locked. It is waiting to be introduced.',
        'The letters are in the almanac, the clock case and the back of the photograph.',
        'The name is ELIAS.',
      ],
    },
  },
};

/* ------------------------------------------------------------------ */
/* evidence                                                            */
/* Each node: skill = who can perceive it, action = the interaction in  */
/* the close-up that reveals it, grants = facts it establishes.         */
/* ------------------------------------------------------------------ */

export { EVIDENCE } from './evidence.js';

/* ------------------------------------------------------------------ */
/* story                                                               */
/* ------------------------------------------------------------------ */

export const INTRO = [
  { who: '', text: 'The invitation arrived without a stamp, without a sender, and without a postmark. It had been hand-delivered by someone who did not want to be seen doing it.' },
  { who: '', text: '“You left something here. Come and collect it.”' },
  { who: '', text: 'Apartment 4B. The building has been empty for eleven years. The door was unlocked. That was the first thing that was wrong.' },
  { who: '', text: 'Inside: four chairs, four cups, a photograph that is not where photographs go, an old telephone, and a grandfather clock that has stopped at a time that is not quite a time.' },
  { who: '', text: 'On the table, a card in a stranger\'s handwriting: “Sit anywhere. One of the chairs is not yours.”' },
];

export const INVITATION = {
  title: 'The invitation',
  body: '“You left something here. Come and collect it.” No name. No address, except a brass plate that says 4B.',
};

export const COMEDY = {
  wrongNumber: [
    { who: 'Telephone', text: 'Hello?' },
    { who: '', text: 'You say hello back. The line is silent for a moment, the way a room is silent when someone is deciding whether to lie.' },
    { who: 'Telephone', text: 'Wrong number.' },
    { who: '', text: 'Click. Four seconds pass. The telephone rings again.' },
    { who: 'Telephone', text: 'Sorry. I forgot to ask who you are.' },
    { who: '', text: 'This time you do not get to answer. The line goes dead, and the receiver is warm, and the room is a little colder for it.' },
  ],
  clockWrong: [
    'The clock accepts the time the way a cat accepts affection: reluctantly, and only to prove it could have refused.',
    'The minute hand moves. Somewhere in the building, a pipe complains.',
    'You set the hands. The clock does not thank you. It has never thanked anyone.',
  ],
  portrait: 'The painting watches you work. When you look up, it is looking at the wall instead.',
  tv: 'The television is showing the game\'s own menu. The cursor is on CONTINUE. You are not holding a controller.',
  fifthChairFirst: 'You count the chairs. There are four. You count them again, more carefully, and there are four. You are almost certain there were four both times.',
};

export const STORY = {
  phoneAnswered: 'The voice on the tape knows the name of the room before you do.',
  doorNamePrompt: 'The brass plate is blank. It is not a lock; it is a question.',
  doorWrong: [
    'The plate stays blank. Somewhere behind the door, something that is not footsteps takes an interest.',
    'The door does not open. It does, however, breathe.',
    'Nothing. The name is wrong, and the door is polite about it, which is worse.',
  ],
  finale: [
    { who: '', text: 'The plate takes the name the way a mouth takes a word. The lock does not turn. The door simply stops being locked, the way a held breath stops being held.' },
    { who: '', text: 'The room behind it is this room. The same wallpaper, the same rain, the same lamp doing its best. But the table has been moved, and there are five chairs.' },
    { who: '', text: 'Four of them are the ones you have been circling all night. The fifth one is empty, and it is warm, and it has your name on the back of it in a hand you have been reading all evening.' },
    { who: 'Voice', text: 'You chose them. We didn\'t.' },
    { who: '', text: 'You look at the fifth chair. You were not supposed to notice it. The room notices you noticing.' },
    { who: 'Voice', text: 'You weren\'t supposed to notice that.' },
  ],
};

export const ENDINGS = {
  guest: {
    id: 'guest', title: 'The Guest', kicker: 'Ending 1 of 3',
    lines: [
      'You take the photograph. You leave the key. You close the door of 4B behind you, gently, the way you would leave a room where someone is sleeping.',
      'On the stairs, you check the photograph again. There are five people in it now. You are the fifth. You have been the fifth all along, and the four of them have been waiting for you to notice.',
      'The invitation is still in your pocket. It says: “You left something here.” You did. You left yourself, and you came back for it, and you took it home.',
    ],
    tag: 'You left with something. It was not the thing you came for.',
  },
  chair: {
    id: 'chair', title: 'The Fifth Chair', kicker: 'Ending 2 of 3',
    lines: [
      'You sit down in the fifth chair. It is warm. Of course it is warm. You have been sitting in it for eleven years.',
      'The four chairs turn to face you. You know their names now, because you chose them: Adam, Mira, Nico, Sam. You chose who would look, who would read, who would understand the mechanism, who would listen.',
      '“You chose them,” says the voice, and it is your voice now. “We didn’t.”',
      'The lamp goes out. In the dark, someone sets a fifth cup on the table, and it is full, and it is for you.',
      '“You weren\'t supposed to notice that,” says the chair, from somewhere underneath you. It sounds pleased.',
    ],
    tag: 'You stayed. The table was set for five.',
  },
  number: {
    id: 'number', title: 'The Wrong Number', kicker: 'Ending 3 of 3',
    lines: [
      'You pick up the telephone one last time and dial the number again. It rings once. It rings in the room behind the door. It rings in the room you are standing in. It rings in the room you have not entered yet.',
      '“Wrong number,” says the voice, and this time you believe it, because the number was never the point.',
      'You put the receiver down. The clock starts. It is 4:18. It has never been 4:18 in this apartment before. Somewhere, a door unlocks, and it is not this one.',
      'The invitation in your pocket is blank. On the back, in fresh ink: “Try again. We’ll leave the light on.”',
    ],
    tag: 'You called back. The room will remember.',
  },
};

export const GHOST_ENTRIES = {
  first: { title: 'Not in your handwriting', text: '“I have already written this down.” You have not written anything down yet. The page is in your handwriting.' },
  second: { title: 'A note you did not take', text: '“The fourth chair is yours. You chose it.” The ink is still wet. You are alone in the room.' },
  third: { title: 'The journal corrects itself', text: '“You weren\'t supposed to notice the fifth chair.” Below it, smaller: “Ignore this. — management.”' },
  finale: { title: 'After', text: '“You chose them. We didn\'t.” The page is warm. The journal has stopped pretending.' },
};

export const CHAPTERS = [
  { n: '01', title: 'Somebody Is Still Here', sub: 'Apartment 4B · 35–55 min', open: true },
  { n: '02', title: 'The Room That Answers', sub: 'Not in this release', open: false },
  { n: '03', title: 'Five Chairs, Four Names', sub: 'Not in this release', open: false },
  { n: '04', title: 'Nobody Left To Ask', sub: 'Not in this release', open: false },
];

export const CREDITS = [
  { head: 'UNKNOWN', lines: ['Chapter 01 — Somebody Is Still Here', 'A cooperative mystery for one to four players'] },
  { head: 'Design & Writing', lines: ['The UNKNOWN Room'] },
  { head: 'Engine', lines: ['Custom Canvas 2D renderer', 'Procedural WebAudio synthesis', 'No external assets, no network calls'] },
  { head: 'Built with', lines: ['Vanilla JavaScript, Vite', 'Service worker offline cache', 'IndexedDB save system'] },
  { head: 'Special thanks', lines: ['Everyone who played the room before it was finished', 'and told us which chair was the wrong one.'] },
  { head: 'A note', lines: ['You chose them. We didn\'t.'] },
];

export function charactersFor(count) {
  const ids = ['adam', 'mira', 'nico', 'sam'];
  return ids.slice(0, count);
}
