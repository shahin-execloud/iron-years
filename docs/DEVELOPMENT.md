# Iron Years: how the project is organised

Plain HTML, CSS and JavaScript. No build step, no server. `main` is the live app.

## Files

| File | Holds |
| --- | --- |
| `index.html` | The app shell: one layer per screen type (`#app`, `#player`, `#coach`, sheets) |
| `js/app.js` | Logic only. `VERSION` and the data version `DATA` are at the top |
| `js/data.js` | Exercises, ladders, questions and texts in both languages |
| `js/coach.js` | Coach wording per style, advice per exercise family, health cautions, quick help |
| `js/coach-steps.js` | Set-up and steps for every exercise, English and Farsi |
| `js/icons.js` | Icons and pictograms |
| `css/app.css` | Styles and colour themes (all colours are CSS variables) |
| `sw.js` | Offline cache: `CACHE` name and the `FILES` list |
| `tests/` | Automated checks, and saved data from older versions in `tests/fixtures/` |

## Releasing

1. Work on a branch (`feature/...` or `fix/...`).
2. Raise `VERSION` in `js/app.js` and `CACHE` in `sw.js`. Add any new file to `FILES` in `sw.js`.
3. Run `cd tests && npm install && npm test`, and the browser journeys in `tests/suite.py` (see `tests/README.md`). GitHub runs all of them on every push.
4. Merge into `main`. GitHub Pages publishes it within a minute or two.
5. The owner tags the release on GitHub (`v3.1.0`).

Installed apps check for a new version each time they are opened or brought back to the front. The new files
are downloaded as one complete set and switched in at once; if the person is in the middle of a workout or
a form, the app asks first. A rollback must be published under a new, higher version number.

## Stored data never gets lost

- Storage keys: `iy.device` (people, language), `iy.p.<id>` (one person), `iy.bak` (copy kept before an upgrade).
- `DATA` in `js/app.js` counts changes to the stored format (1 = 3.0.x, 2 = 3.1). To change the format, raise
  `DATA` and add one entry to `UPGRADES`. A step may only add settings with default values.
- Before a new release, save what the current version stores:
  `git worktree add /tmp/old v3.1.0 && node tests/make-fixture.js /tmp/old tests/fixtures/v3.1.0.json`,
  then add an upgrade section for that fixture in `tests/run.js`. The 3.0.2 fixture stays, so every
  release proves it can upgrade from every earlier one.

## The coach

`coachEntry(id, lang, style)` in `js/app.js` builds the full entry for an exercise from the data files.
`openCoach(id, key)` shows any exercise in the `#coach` layer; `key` is the workout slot when it is opened
from a workout. The layer sits above the player, so the timer and the current set carry on underneath.

To add an exercise: add it to `EXD` and a ladder in `js/data.js`, then add its steps to `js/coach-steps.js`.
The tests fail if an exercise has no steps, a step is longer than 15 words, or the two languages are mixed.

## Prepared for version 4.0

- **Exercise preview** (US-201, US-202): `openCoach(id, key)` already opens any exercise without touching the
  current set. The preview can reuse it.
- **Muscle map** (FR-212): add main and supporting muscles per exercise as a new data file keyed by the same
  exercise ids, with a coverage check like the one for coach steps.
- **Themes** (US-210): map the saved `ui.skin` to a new variant in a `DATA` 3 upgrade step, and set
  `news` to show the one-time card (the 3.1 card in `renderToday` shows the pattern).
- **Views** (FR-201 to FR-207): `plan(i)` returns the session for any session number, which is what the
  Today, Week and Month views need.
