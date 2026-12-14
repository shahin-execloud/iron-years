# Iron Years: how the project is organised

Plain HTML, CSS and JavaScript. No build step, no server. `main` is the live app.

## Files

| File | Holds |
| --- | --- |
| `index.html` | The app shell: one layer per screen type (`#app`, `#player`, `#preview`, `#coach`, sheets) and the view switcher (`#vsw`) |
| `css/tokens.css` | Design values: every colour, size, spacing, corner, shading and glow, for the three looks (navy, light, contrast) |
| `css/app.css` | The screens. Uses only the names from `tokens.css`; the tests fail if a colour is written here |
| `js/app.js` | Logic. `VERSION` and the data version `DATA` are at the top |
| `js/views.js` | Programme views: Now, Today, Week, Month, the Next strip, the exercise preview, swipe and addresses |
| `js/data.js` | Exercises, ladders, questions and texts in both languages; the list of looks |
| `js/muscles.js` | The 15 muscle groups and the main and supporting muscles of every exercise |
| `js/anatomy.js` | The flat anatomy figure for the body maps (shapes and drawing), and the helpers that put a figure on a screen |
| `js/figure.js`, `js/figure-data.js` | The exercise figures (4.1): every exercise in its position from two angles, drawn from one pose entry each. See `docs/FIGURES.md` |
| `figures.html` | Shows every exercise figure, and lets you try a new one. Not part of the installed app |
| `js/coach.js`, `js/coach-steps.js` | Coach wording, advice, health cautions and the steps for every exercise |
| `js/icons.js` | Icons |
| `sw.js` | Offline cache: `CACHE` name and the `FILES` list |
| `tools/make-anatomy.js` | Authoring aid for the figure's shapes. Not needed to run the app |
| `tests/` | Automated checks, and saved data from older versions in `tests/fixtures/` |
| `CHANGELOG.md` | Every version with its tag, branch and data format |

## Releasing

1. Work on a branch (`feature/...` or `fix/...`).
2. Raise `VERSION` in `js/app.js` and `CACHE` in `sw.js`. Add any new file to `FILES` in `sw.js`.
3. Add a section for the version to `CHANGELOG.md` (heading: `## 4.1.0 · date · short name`). It becomes the release notes.
4. Run `cd tests && npm install && npm test`, and the browser checks (see `tests/README.md`). GitHub runs all of them on every push.
5. Merge into `main`. GitHub Pages publishes it within a minute or two.
6. GitHub tags the release by itself: `.github/workflows/release.yml` sees the new version number on `main`, runs the checks, then creates the tag (`v4.1.0`) and the release. Nobody has to create tags by hand.

Installed apps check for a new version each time they are opened or brought back to the front. The new files
are downloaded as one complete set and switched in at once; if the person is in the middle of a workout or
a form, the app asks first. A rollback must be published under a new, higher version number.

## Stored data never gets lost

- Storage keys: `iy.device` (people, language, last look), `iy.p.<id>` (one person), `iy.bak` (copy kept before an upgrade).
- `DATA` in `js/app.js` counts changes to the stored format (1 = 3.0.x, 2 = 3.1, 3 = 4.0 and 4.1). To change the format, raise
  `DATA` and add one entry to `UPGRADES`. A step may only add settings with default values. It never changes a stored value:
  4.0 keeps the old theme in `ui.skin` and stores the new look next to it as `ui.look`.
- `seen` lists the "what is new" cards a person has closed. An upgrade leaves it empty so the card shows once; a new person starts with it filled.
- Before a new release, save what the current version stores:
  `git worktree add /tmp/old v4.1.0 && node tests/make-fixture.js /tmp/old tests/fixtures/v4.1.0.json`,
  then add an upgrade section for that fixture in `tests/v4.js`. The older fixtures stay, so every
  release proves it can upgrade from every earlier one.
- Rollback check: `IRON_YEARS_OLD=/tmp/old npm test` opens data saved by the new version in the old code.

## Programme views

- Addresses: `#now`, `#today`, `#week`, `#month` (and `#progress`, `#library`, `#plan` for the other tabs). `go(name)` changes view;
  the browser history gives the back action.
- Now is the workout player. `PL.open` means a workout is under way; `PL.vis` means the player is on screen. Switching view only hides
  the player, so the set, the timers and the logged values carry on.
- `schedule(from, to)` lays the counted sessions onto calendar days: past days from the log, coming days on the weekdays the person
  usually trains (`trainDays()`). `plan(i)` gives the session for any session number.
- `openPreview(id, key, i)` shows any exercise read-only in the `#preview` layer, above the player and below the coach.

## The figure and the looks

- `musclesOf(id)` reads `js/muscles.js`. To add an exercise, add one line there; the tests fail if an exercise has no main muscle.
- `figThumb(id)` is the small picture for lists and `figPair(id, lang)` the large one with the muscle names. From 4.1 both show the exercise in its
  position from two angles: they write a `<canvas data-pose="id">` that `js/figure.js` draws in the colours of the look. See `docs/FIGURES.md`.
- `figSvg(view, main, supporting)` is one view of the flat front-and-back figure. It is used for the body maps (Today's muscles, the weekly map)
  and for an exercise that has no pose yet. All flat figures on a page refer to one set of shapes that `figDefs()` puts in the page once.
- To redraw the figure, edit the point lists in `tools/make-anatomy.js` and run it. See `docs/ARTWORK.md`.
- Red (`--hot`, `--warm`) is only for muscles. Warnings use `--bad` (amber) with an icon and words.
- A new look is one more block in `css/tokens.css` with the same names, plus one line in `LOOKS` in `js/data.js`.

## The coach

`coachEntry(id, lang, style)` in `js/app.js` builds the full entry for an exercise from the data files.
`openCoach(id, key)` shows any exercise in the `#coach` layer; `key` is the workout slot when it is opened
from a workout. The layer sits above the player and the preview, so the timer and the current set carry on underneath.

To add an exercise: add it to `EXD` and a ladder in `js/data.js`, its steps to `js/coach-steps.js`, its muscles to `js/muscles.js`, and its pose to `js/figure-data.js`.
The tests fail if an exercise has no steps, a step is longer than 15 words, the two languages are mixed, it has no main muscle, or it has no figure.
