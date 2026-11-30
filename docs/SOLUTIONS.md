# Solutions — Chapter 01

**Spoilers.** This file exists for QA and for anyone unstuck at the last resort.
The in-game hint system gives three graduated hints per stage and is the better
first stop.

The game has two answer sets. **Solo** players get their own codes, time, order
and telephone number. **Co-op** (2, 3 or 4 players) shares one set, because the
clues are split across characters and must be combined out loud.

---

## Stage 1 — Four Cups (drawer keypad)

Each cup has an engraved number on its base and belongs to a guest. The
photograph gives the order the guests arrived. Reading the base numbers in
arrival order produces the drawer code.

| | Solo | Co-op |
| --- | --- | --- |
| Drawer code | `8462` | `7395` |

Facts needed: `cup_guest` (whose cup is whose), `arrival` (arrival order),
`base` (numbers stamped under the cups).

## Stage 2 — Missing Photograph (book-safe strip)

The photograph in the painting is incomplete: three strips are missing and are
hidden in the bookshelf (a loose book, a hollowed volume, an envelope between
pages). The back of the painting carries the mirror-written layout, which fixes
which strip sits where.

| | Solo | Co-op |
| --- | --- | --- |
| Strip order | `A C B` | `B C A` |

Facts needed: `photo_loc` (where the strips are), `strip_order` (layout from the
back of the painting).

## Stage 3 — Grandfather Clock

The clock must be wound to the time written in the room. In co-op the hour comes
from the photograph and the minute from the mirrored number on the back of the
painting; in solo the same two sources point at a different time on the dial.

| | Solo | Co-op |
| --- | --- | --- |
| Time | `09:10` | `04:15` |

Fact needed: `clock_time`. Opening the case afterwards yields the tape.

## Stage 4 — Someone Is Calling (telephone)

The telephone rings. Answering gives the "wrong number" exchange. The number to
dial is on the dial card inside the desk drawer, or on the tape label found in
the clock. The call connects to a recording; the tape tuner must be set to the
frequency the characters can hear (62) to make the voice audible.

| | Solo | Co-op |
| --- | --- | --- |
| Number | `553 8462` | `553 7395` |
| Tuner | 62 | 62 |

Fact needed: `dial`.

## Stage 5 — Forgotten Name (the door)

Four letters are scattered through the room — one on the door plate (reversed),
one in the ledger, one on the tape, one in the guest list. Together they spell
the name the door wants.

| | Solo | Co-op |
| --- | --- | --- |
| Name | `ELIAS` | `ELIAS` |

Facts needed: `name_as`, `name_e`, `name_li`, `name_confirm`.

The name is the one fixed point of the story and is the same in both routes;
everything that leads to it differs.

---

## Finale

After the name is spoken the door opens and the room changes: a fifth chair
appears at the table. Three endings are available from the final choice:

1. **The Guest** — take the photograph and leave.
2. **The Fifth Chair** — sit down.
3. **The Wrong Number** — dial the number one last time.

All three are recorded in the endings list on the title screen, and the chapter
is replayable from the chapter select.
