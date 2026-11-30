// Evidence graph.
// Every fact is reachable from two distinct skills, plus a fallback node that
// appears only when neither of those skills is at the table. That guarantees
// every 1-4 player configuration can finish the chapter, while no single
// character can solve the whole thing alone.
export const EVIDENCE = [
  /* ---------------- DRAWER · cup_guest (VIS + MEC) ---------------- */
  {
    id: 'cup-symbols', mode: 'coop', skill: 'VIS', prop: 'desk', action: 'flip',
    title: 'Marks under the saucers', grants: ['cup_guest'],
    text: 'Turned over, each saucer carries a small mark inked into the glaze: a triangle, a circle, a square, a star. The guest book on the desk pairs every mark with a name in the same careful hand. The book was written by someone who liked to be sure.',
  },
  {
    id: 'cup-repair', mode: 'coop', skill: 'MEC', prop: 'desk', action: 'bases',
    title: 'A repair docket', grants: ['cup_guest'],
    text: 'Wedged under the drawer: a repair docket. "Four cups, one set, chips repaired, marked on the base for the guests — Adler 7, Okonkwo 3, Renn 9, Fenn 5." Someone numbered their guests. Someone numbered their crockery. In this apartment those were the same act.',
  },
  {
    id: 'cup-coasters', mode: 'coop', skill: 'ANY', prop: 'desk', action: 'coasters',
    fallbackFor: 'cup_guest', hiddenWhen: ['VIS', 'MEC'],
    title: 'Coasters, and the sound of a drink', grants: ['cup_guest'],
    text: 'Four coasters, four initials: A., M., N., S. Between you, the rest assembles — each cup rings at the pitch of what it last held, and the guest book lists who drank what. Adler took black tea, Okonkwo water, Renn something bitter, Fenn nothing at all.',
  },

  /* ---------------- DRAWER · arrival (DOC + AUD) ---------------- */
  {
    id: 'arrival-log', mode: 'coop', skill: 'DOC', prop: 'desk', action: 'letter',
    title: 'The telephone log', grants: ['arrival'],
    text: 'A page from the telephone log, in the same hand: "21:40 A. Adler. 21:52 M. Okonkwo. 22:15 N. Renn. 22:31 S. Fenn." Under it, smaller: "Everyone came when they were called. Nobody came when they were asked."',
  },
  {
    id: 'arrival-pitch', mode: 'coop', skill: 'AUD', prop: 'desk', action: 'tap',
    title: 'Four notes, one order', grants: ['arrival'],
    text: 'Tap each cup and it answers at its own pitch — lowest to highest, left to right. The lowest note is the cup that has sat longest, so its owner arrived first. The room keeps the order for you: Adler, Okonkwo, Renn, Fenn.',
  },
  {
    id: 'arrival-dust', mode: 'coop', skill: 'ANY', prop: 'desk', action: 'dust',
    fallbackFor: 'arrival', hiddenWhen: ['DOC', 'AUD'],
    title: 'Rings in the dust, wear on the chairs', grants: ['arrival'],
    text: 'Four pale rings in eleven years of dust; four pressed places on the chair seats. The oldest ring and the deepest seat belong together. Working from the window inwards: Adler first, then Okonkwo, Renn, Fenn.',
  },

  /* ---------------- DRAWER · base (VIS + DOC) ---------------- */
  {
    id: 'base-scratch', mode: 'coop', skill: 'VIS', prop: 'desk', action: 'flip',
    title: 'Scratched numbers', grants: ['base'],
    text: 'Held to the lamp, each cup shows a number scratched into the foot where a thumb would rest: 7, 3, 9, 5. Not decoration. Someone wanted these read in a hurry, in the dark, by someone who was not supposed to be reading them.',
  },
  {
    id: 'base-ledger', mode: 'coop', skill: 'DOC', prop: 'shelf', action: 'ledger',
    title: 'A potter\u2019s ledger', grants: ['base'],
    text: 'A ledger page used as a bookmark: "Set of four, commissioned. Bases numbered 7, 3, 9, 5, so that the table could be set in the order the evening happened." The potter charged extra for the sentiment.',
  },
  {
    id: 'base-rings', mode: 'coop', skill: 'ANY', prop: 'desk', action: 'tap',
    fallbackFor: 'base', hiddenWhen: ['VIS', 'DOC'],
    title: 'Struck numbers', grants: ['base'],
    text: 'Nico finds the die-strikes in the unglazed foot; Sam counts them by ear. Each cup was struck a different number of times, and the pattern is a number: 7, 3, 9, 5. The potter was showing off. The host was taking notes.',
  },

  /* ---------------- PHOTO · photo_loc (VIS + AUD) ---------------- */
  {
    id: 'photo-dust', mode: 'coop', skill: 'VIS', prop: 'shelf', action: 'books',
    title: 'One book out of line', grants: ['photo_loc'],
    text: 'The shelf has been dusted by time, evenly, everywhere except one book: Tides & Other Liars. It sits a finger-width proud of the others, the way a book sits when it has been taken out and put back by someone in a hurry, or in the dark.',
  },
  {
    id: 'photo-hum', mode: 'coop', skill: 'AUD', prop: 'shelf', action: 'books',
    title: 'A book that hums', grants: ['photo_loc'],
    text: 'Put an ear to the shelf. Most of the books are silent. One is not: a papery flutter, like something breathing between pages. Tides & Other Liars. Whatever is inside is lighter than a book should be.',
  },
  {
    id: 'photo-letter', mode: 'coop', skill: 'ANY', prop: 'desk', action: 'drawer',
    fallbackFor: 'photo_loc', hiddenWhen: ['VIS', 'AUD'],
    title: 'The letter in the drawer', grants: ['photo_loc'],
    text: '"I kept the photograph somewhere paper belongs — the book about the sea, the chapter on drowning politely." Between you, the shelf gives up its secret: the book with the salt-swollen spine and a hinge worked loose from the inside. Tides & Other Liars.',
  },

  /* ---------------- PHOTO · strip_order (DOC + MEC) ---------------- */
  {
    id: 'strip-writing', mode: 'coop', skill: 'DOC', prop: 'painting', action: 'strips',
    title: 'Writing across the back', grants: ['strip_order'],
    text: 'On the back, one sentence runs across all three pieces in a slanting hand: "the four of us, and the chair nobody used." The words break at the tears. Follow the sentence and the pieces put themselves in order: B, then C, then A.',
  },
  {
    id: 'strip-tear', mode: 'coop', skill: 'MEC', prop: 'painting', action: 'strips',
    title: 'The way paper tears', grants: ['strip_order'],
    text: 'Paper tears along its grain and only mates with itself one way. Piece C has the two ragged edges that fit B and A; B carries the left border of the print, A the right. There is exactly one order in which the fibres agree: B, C, A.',
  },
  {
    id: 'strip-clock', mode: 'coop', skill: 'ANY', prop: 'painting', action: 'strips',
    fallbackFor: 'strip_order', hiddenWhen: ['DOC', 'MEC'],
    title: 'Borders and a ticking piece', grants: ['strip_order'],
    text: 'One piece carries the white left border; one carries the right; one has neither. Hold them up: only the left piece ticks, because it holds the clock from the photograph. Border, middle, border. B, C, A.',
  },

  /* ---------------- CLOCK · clock_time (VIS + AUD) ---------------- */
  {
    id: 'time-photo', mode: 'coop', skill: 'VIS', prop: 'painting', action: 'photo',
    title: 'The clock in the photograph', grants: ['clock_time'],
    text: 'In the photograph, the grandfather clock stands behind the table. Its hour hand has not yet reached the fifth numeral. It is somewhere after four. The minute hand is lost in a fold of the torn paper.',
  },
  {
    id: 'time-chime', mode: 'coop', skill: 'AUD', prop: 'clock', action: 'listen',
    title: 'Four chimes and a wait', grants: ['clock_time'],
    text: 'Put your ear to the case and the mechanism answers with the ghost of a chime: four strikes, then a pause too long to be a pause, then fifteen small ticks. Four. Fifteen. The clock is telling you what time it would like to be.',
  },
  {
    id: 'time-back', mode: 'coop', skill: 'ANY', prop: 'painting', action: 'back',
    fallbackFor: 'clock_time', hiddenWhen: ['VIS', 'AUD'],
    title: 'Written on the back, in reverse', grants: ['clock_time'],
    text: 'On the back of the photograph, in mirror-writing: 5 1 4 0. Held to the glass it reads 0 4 1 5. Four fifteen. Whoever wrote it wanted the number to be difficult, and then wrote down exactly how to make it easy.',
  },

  /* ---------------- PHONE · dial (MEC + DOC) ---------------- */
  {
    id: 'dial-card', mode: 'coop', skill: 'MEC', prop: 'desk', action: 'drawer',
    title: 'The call card', grants: ['dial'],
    text: 'A card in the drawer, printed for the telephone: "For the residents of 4B: 553 —". The last four digits have been scratched away with a fingernail. Not hidden. Withheld, in a way that invites arithmetic.',
  },
  {
    id: 'dial-ledger', mode: 'coop', skill: 'DOC', prop: 'shelf', action: 'ledger',
    title: 'A number that repeats', grants: ['dial'],
    text: 'In the ledger margin: "the exchange is 553. After that, use the cups. After that, stop writing things down." The four digits you need are the four digits you have already found once.',
  },
  {
    id: 'dial-hum', mode: 'coop', skill: 'ANY', prop: 'phone', action: 'listen',
    fallbackFor: 'dial', hiddenWhen: ['MEC', 'DOC'],
    title: 'The dial tone knows', grants: ['dial'],
    text: 'Lift the receiver. The line is dead, then not dead: a dial tone with a pulse under it, four beats, then three, then a pause. 553. The rest is the four digits the cups already gave you. The telephone is doing the remembering for you, badly, on purpose.',
  },

  /* ---------------- NAME · name_e (VIS + MEC) ---------------- */
  {
    id: 'name-e', mode: 'coop', skill: 'VIS', prop: 'painting', action: 'back',
    title: 'A letter on the back', grants: ['name_e'],
    text: 'Above the mirror-written number, a single capital in the same ink: E. Then a full stop, as if the letter were a signature that had been argued down to its first letter.',
  },
  {
    id: 'name-e-key', mode: 'coop', skill: 'MEC', prop: 'clock', action: 'open',
    title: 'Stamped on the winding key', grants: ['name_e'],
    text: 'The winding key inside the case is stamped with a single letter where the maker\u2019s mark should be: E. The key is warm, as if someone had been holding it, and then stopped.',
  },
  {
    id: 'name-e-letter', mode: 'coop', skill: 'ANY', prop: 'desk', action: 'drawer',
    fallbackFor: 'name_e', hiddenWhen: ['VIS', 'MEC'],
    title: 'How the letter ends', grants: ['name_e'],
    text: 'The letter in the drawer ends mid-word: "— E." The voice on the tape begins with the same sound. Between you, the first letter is not in doubt.',
  },

  /* ---------------- NAME · name_li (MEC + DOC) ---------------- */
  {
    id: 'name-li', mode: 'coop', skill: 'MEC', prop: 'clock', action: 'open',
    title: 'Engraved inside the case', grants: ['name_li'],
    text: 'Inside the clock case, on the brass plate behind the pendulum: L I. Two letters, engraved with the same care as the numerals. A clock that keeps time and half a name.',
  },
  {
    id: 'name-li-book', mode: 'coop', skill: 'DOC', prop: 'shelf', action: 'ledger',
    title: 'A fifth entry, scratched out', grants: ['name_li'],
    text: 'The guest book has five entries. The fifth has been scratched out so hard the paper is thin, but the pen pressed through: "E. LI—". Below, in the margin, someone has written "the one who poured".',
  },
  {
    id: 'name-li-echo', mode: 'coop', skill: 'ANY', prop: 'clock', action: 'listen',
    fallbackFor: 'name_li', hiddenWhen: ['MEC', 'DOC'],
    title: 'Two syllables in the chime', grants: ['name_li'],
    text: 'When the case opens, the clock strikes twice — two syllables, not two hours. Sam hears them as letters. Nico finds the plate they came from. L, I.',
  },

  /* ---------------- NAME · name_as (DOC + AUD) ---------------- */
  {
    id: 'name-as', mode: 'coop', skill: 'DOC', prop: 'shelf', action: 'books',
    title: 'A margin, twice underlined', grants: ['name_as'],
    text: 'In the margin of Tides & Other Liars, beside the chapter on drowning politely: "A S — the ones who stayed to the end." Below it, in a different pen: "the ones who were asked to."',
  },
  {
    id: 'name-as-tape', mode: 'coop', skill: 'AUD', prop: 'phone', action: 'call',
    title: 'The last two sounds on the tape', grants: ['name_as'],
    text: 'The recording ends with two sounds that are not words: a soft "a", a long "s", like a name being exhaled. Play it back with the hiss pulled down and they are unmistakably the last two letters of something.',
  },
  {
    id: 'name-as-plate', mode: 'coop', skill: 'ANY', prop: 'door', action: 'look',
    fallbackFor: 'name_as', hiddenWhen: ['DOC', 'AUD'],
    title: 'Scratched into the plate', grants: ['name_as'],
    text: 'The brass plate on the door is blank on the front. On the back, scratched with a pin: "A S". Someone rehearsed the name before deciding not to say it.',
  },

  /* ---------------- NAME · name_confirm (AUD + VIS) ---------------- */
  {
    id: 'name-phone', mode: 'coop', skill: 'AUD', prop: 'phone', action: 'call',
    title: 'The voice on the tape', grants: ['name_confirm'],
    text: 'Tuned through the static, a voice: "Elias. Elias Vahn. You came to my table and you left me out of the photograph." Then, quieter: "You chose them. We didn\u2019t." The tape runs out before you can ask which them.',
  },
  {
    id: 'name-confirm-photo', mode: 'coop', skill: 'VIS', prop: 'painting', action: 'photo',
    title: 'Under the scratch', grants: ['name_confirm'],
    text: 'Tilt the photograph to the lamp and the scratches on the fifth face turn from silver to shadow. Underneath, in pencil, someone wrote a name before they took it away: ELIAS VAHN. The pencil is still sharp.',
  },
  {
    id: 'name-confirm-book', mode: 'coop', skill: 'ANY', prop: 'shelf', action: 'ledger',
    fallbackFor: 'name_confirm', hiddenWhen: ['AUD', 'VIS'],
    title: 'The indent of a torn page', grants: ['name_confirm'],
    text: 'A page has been torn from the guest book, but the pen went through to the page beneath: "Elias Vahn — host". Beside it, in the same hand: "he asked us not to put him in the picture."',
  },

  /* ---------------- flavour / comedy ---------------- */
  {
    id: 'f-portrait', mode: 'coop', skill: 'ANY', prop: 'painting', action: 'photo', title: 'The portrait', grants: [],
    text: '"Could you stop staring?" says the painting, in the voice of a woman who has been stared at for eleven years. "It\u2019s uncomfortable." You apologise. It does not accept your apology, but it does seem to feel better.',
  },
  {
    id: 'f-clock', mode: 'coop', skill: 'ANY', prop: 'clock', action: 'listen', title: 'The clock', grants: [],
    text: '"Congratulations," says the clock, in the tone of a colleague. "You have successfully wasted another minute." The pendulum swings. It is not clear whether it is being sarcastic.',
  },
  {
    id: 'f-phone-1', mode: 'coop', skill: 'ANY', prop: 'phone', action: 'answer', title: 'A wrong number', grants: [],
    text: 'You lift the receiver. "Hello?" says a voice that is trying very hard to be a stranger. "Wrong number." The line goes dead. Four seconds later it rings again. "Sorry," says the same voice. "I forgot to ask who you are."',
  },
  {
    id: 'f-shelf', mode: 'coop', skill: 'ANY', prop: 'shelf', action: 'books', title: 'The shelf', grants: [],
    text: 'Tides & Other Liars. A House of Small Hours. The Guest List. On Locks and Longing. Marginalia. Cold Water Almanac. Every book is about the same three things, and the shelf knows it.',
  },
  {
    id: 'f-window', mode: 'coop', skill: 'ANY', prop: 'window', action: 'look', title: 'The window', grants: [],
    text: 'Rain on glass. Below, the street is doing its best impression of a street. One window across the way is lit, and someone is standing in it, watching this window. When you look again, the light is off.',
  },
  {
    id: 'f-lamp', mode: 'coop', skill: 'ANY', prop: 'lamp', action: 'look', title: 'The lamp', grants: [],
    text: 'A lamp with a shade the colour of old teeth. It is warm, and it is the only thing in the room that is trying to be kind.',
  },
  {
    id: 'f-tv', mode: 'coop', skill: 'ANY', prop: 'tv', action: 'look', title: 'The television', grants: [],
    text: 'The television is on. It is showing a menu: CONTINUE. NEW GAME. SETTINGS. CREDITS. The cursor is on CONTINUE. You have not touched the television. The cursor moves.',
  },
  {
    id: 'f-chair', mode: 'coop', skill: 'ANY', prop: 'desk', action: 'chairs', title: 'Four chairs', grants: [],
    text: 'Four chairs at a table set for five. The fifth place is not set; it is simply there, the way a missing tooth is there. Nobody mentions it. You are the only one in the room, and you do not mention it either.',
  },

  /* ================= SOLO ROUTE: different placements, different values ================= */
  {
    id: 's-cup-rim', mode: 'solo', skill: 'SOLO', prop: 'desk', action: 'flip',
    title: 'Marks on the rims', grants: ['cup_guest'],
    text: 'The marks are not under the saucers here. They are cut into the rims where a mouth would go: triangle, circle, square, star. The guest log is in the shelf, not on the desk, and it pairs each mark with a name: A. Adler, M. Okonkwo, N. Renn, S. Fenn.',
  },
  {
    id: 's-arrival-log', mode: 'solo', skill: 'SOLO', prop: 'shelf', action: 'ledger',
    title: 'The arrival page', grants: ['arrival'],
    text: 'Pressed flat in the almanac, a page in a careful hand: "20:10 N. Renn. 20:35 S. Fenn. 21:05 A. Adler. 21:40 M. Okonkwo." Under it: "I served them in the order they arrived. It felt important at the time. It still does."',
  },
  {
    id: 's-base', mode: 'solo', skill: 'SOLO', prop: 'desk', action: 'bases',
    title: 'Numbers in the feet', grants: ['base'],
    text: 'Each cup carries a number pressed into its foot: square 8, star 4, triangle 6, circle 2. Someone made a set that could only be read as a sentence, and then wrote the sentence down in the wrong order.',
  },
  {
    id: 's-photo-loc', mode: 'solo', skill: 'SOLO', prop: 'shelf', action: 'books',
    title: 'Salt damage', grants: ['photo_loc'],
    text: 'The Cold Water Almanac is the only book with salt damage, and the only one that is heavier than it looks. Three torn pieces of a photograph are pressed between the pages for the third week of October.',
  },
  {
    id: 's-strip', mode: 'solo', skill: 'SOLO', prop: 'painting', action: 'strips',
    title: 'Three pieces, three borders', grants: ['strip_order'],
    text: 'One piece has the left white border, one has the right, one has neither. The writing on the back reads "the four of us, and the chair nobody used" — and the sentence only runs true in the order A, C, B.',
  },
  {
    id: 's-time', mode: 'solo', skill: 'SOLO', prop: 'painting', action: 'photo',
    title: 'Nine, and a fold', grants: ['clock_time'],
    text: 'The photograph shows the clock at nine. The minute is lost in a fold. On the back, mirror-written: 0 1 9 0. Held to the glass: 0 9 1 0. Nine ten.',
  },
  {
    id: 's-dial', mode: 'solo', skill: 'SOLO', prop: 'desk', action: 'drawer',
    title: 'The call card', grants: ['dial'],
    text: 'Under the drawer liner: "For the residents of 4B: 553 —". The last four digits are the four you already read off the cups, in arrival order: 8462. Someone has written "again" beside it, and underlined it twice.',
  },
  {
    id: 's-name-e', mode: 'solo', skill: 'SOLO', prop: 'shelf', action: 'books',
    title: 'E, in the margin', grants: ['name_e'],
    text: 'In the almanac margin, beside a paragraph about cold water: "E." Then a full stop. Then, much later, in a different pen: "he never liked his name in print."',
  },
  {
    id: 's-name-li', mode: 'solo', skill: 'SOLO', prop: 'clock', action: 'open',
    title: 'Engraved in the case', grants: ['name_li'],
    text: 'Behind the pendulum, engraved into brass: L I. The clock keeps half a name and all of the time.',
  },
  {
    id: 's-name-as', mode: 'solo', skill: 'SOLO', prop: 'painting', action: 'back',
    title: 'A S, in mirror', grants: ['name_as'],
    text: 'On the back of the photograph, under the reversed digits: A S. The same slanting hand that wrote the number. The last two letters of a name, filed with the time.',
  },
  {
    id: 's-name-confirm', mode: 'solo', skill: 'SOLO', prop: 'phone', action: 'call',
    title: 'The voice on the tape', grants: ['name_confirm'],
    text: 'Tuned through the static: "Elias. Elias Vahn. You came to my table and you left me out of the photograph." A pause. "You chose them. We didn\u2019t." The tape runs out.',
  },
  {
    id: 's-portrait', mode: 'solo', skill: 'ANY', prop: 'painting', action: 'photo', title: 'The portrait', grants: [],
    text: '"Could you stop staring?" says the painting. "It\u2019s uncomfortable." You apologise. It accepts your apology immediately, which is somehow worse.',
  },
  {
    id: 's-clock-talk', mode: 'solo', skill: 'ANY', prop: 'clock', action: 'listen', title: 'The clock', grants: [],
    text: '"Congratulations," says the clock. "You have successfully wasted another minute." You check your watch. It is correct. That is the problem.',
  },
  {
    id: 's-phone-1', mode: 'solo', skill: 'ANY', prop: 'phone', action: 'answer', title: 'A wrong number', grants: [],
    text: 'You lift the receiver. "Hello?" "Wrong number." The line dies. It rings again. "Sorry," says the voice. "I forgot to ask who you are. It matters more than you think."',
  },
];
