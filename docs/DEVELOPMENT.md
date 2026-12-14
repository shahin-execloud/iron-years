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
| `js/habit.js` | Day streak, small wins, earned badges, and the feedback after a finished set (4.1) |
| `js/data.js` | Exercises, ladders, questions, goals, targets, small wins and texts in both languages; the list of looks |
| `js/muscles.js` | The 15 muscle groups and the main and supporting muscles of every exercise |
| `js/anatomy.js` | The anatomy figure (shapes and drawing) |
| `js/coach.js`, `js/coach-steps.js` | Coach wording, advice, health cautions and the steps for every exercise |
| `js/icons.js` | Icons |
| `sw.js` | Offline cache: `CACHE` name and the `FILES` list |
| `tools/make-anatomy.js` | Authoring aid for the figure's shapes. Not needed to run the app |
| `tests/` | Automated checks, and saved data from older versions in `tests/fixtures/` |
| `CHANGELOG.md` | Every version with its tag, branch and data format |
| `docs/REQUIREMENTS-4.1.md` | The user stories and requirements 4.1 was built from; the checks are named after its IDs |
| `docs/FARSI.md` | The Farsi glossary, the phrases replaced in 4.1, and what a native speaker still has to read |

## Releasing

1. Work on a branch (`feature/...` or `fix/...`).
2. Raise `VERSION` in `js/app.js` and `CACHE` in `sw.js`. Add any new file to `FILES` in `sw.js`.
3. Add a section for the version to `CHANGELOG.md` (heading: `## 4.2.0 · date · short name`). It becomes the release notes.
4. Run `cd tests && npm install && npm test`, and the browser checks (see `tests/README.md`). GitHub runs all of them on every push.
5. Merge into `main`. GitHub Pages publishes it within a minute or two.
6. GitHub tags the release by itself: `.github/workflows/release.yml` sees the new version number on `main`, runs the checks, then creates the tag (`v4.2.0`) and the release. Nobody has to create tags by hand.

Installed apps check for a new version each time they are opened or brought back to the front. The new files
are downloaded as one complete set and switched in at once; if the person is in the middle of a workout or
a form, the app asks first. A rollback must be published under a new, higher version number.

## Stored data never gets lost

- Storage keys: `iy.device` (people, language, last look), `iy.p.<id>` (one person), `iy.bak` (copy kept before an upgrade).
- `DATA` in `js/app.js` counts changes to the stored format (1 = 3.0.x, 2 = 3.1, 3 = 4.0, 4 = 4.1). To change the format, raise
  `DATA` and add one entry to `UPGRADES`. A step may only add settings with default values. It never changes a stored value:
  4.0 keeps the old theme in `ui.skin` and stores the new look next to it as `ui.look`. 4.1 keeps the single goal in
  `profile.goal` and stores the list of goals next to it as `profile.goals`; it also adds `profile.msT` (own target numbers),
  `msAt` (when a target was picked), `wins` (small wins), `badges` (earned badges) and `bestDays` (longest day streak).
- `seen` lists the "what is new" cards a person has closed. An upgrade leaves it empty so the card shows once; a new person starts with it filled.
- Before a new release, save what the current version stores:
  `git worktree add /tmp/old v4.1.0 && node tests/make-fixture.js /tmp/old tests/fixtures/v4.1.0.json`,
  then add an upgrade section for that fixture in the newest test file. The older fixtures stay, so every
  release proves it can upgrade from every earlier one.
- Rollback check: `IRON_YEARS_PREV=/tmp/old npm test` opens data saved by the new version in the previous version's code
  (GitHub does this on every push with the `v4.0.0` tag).
- When the plan engine changes, `node tests/make-plan-fixture.js /tmp/old tests/fixtures/plans-v4.1.0.json` saves a fingerprint of the
  plans the old version builds, so the checks can prove which plans changed and which did not.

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
- `figThumb(id)` is the small picture for lists, `figPair(id, lang)` the front and back views with the muscle names, `figSvg(view, main, supporting)` one view.
  All figures on a page refer to one set of shapes that `figDefs()` puts in the page once.
- To redraw the figure, edit the point lists in `tools/make-anatomy.js` and run it. See `docs/ARTWORK.md`.
- Red (`--hot`, `--warm`) is only for muscles. Warnings use `--bad` (amber) with an icon and words.
- A new look is one more block in `css/tokens.css` with the same names, plus one line in `LOOKS` in `js/data.js`.

## Goals, targets and the daily habit (4.1)

- **Goals.** `goalsOf(profile)` returns the ordered list of one to three goals; the first is the main goal. Always read goals through it,
  never through `profile.goal` alone. `syncGoals(profile)` keeps `profile.goal` equal to the first goal, so 4.0 can still read the data.
- **How goals combine.** `pres()` (sets, repetitions, effort, rest), `layout()` (minutes per part) and `needBal()` apply the main goal in full
  and each extra goal in a lighter form. The table is in `docs/REQUIREMENTS-4.1.md`; `GOAL_FX` in `js/data.js` holds the one-line
  description of each effect. If you change the engine, change that line too: the checks compare the engine with the table, not with the text.
- **Targets** are the entries of `MILESTONES` in `js/data.js` (they were called goals before 4.1; the stored names `ms` and `msDone` are unchanged).
  To add one, add a line with its group (`th`), level range (`lv`), the goals it suits and, for a number, its range (`num`).
  `msTarget(m)` is the person's number, `msKey(m)` the name a reached target is stored under (it includes the number, so raising a number
  keeps the earlier achievement), `msSuggest()` the up to six suggestions, `targetRows()` the card on Today and Progress.
- **Setup pages.** `obPages()` lists every page in order; the health step has one page per question (`OB.hq`). `withOB(OB,fn)` runs `fn` as if the
  answers being entered were already saved. `renderOB()` keeps the scroll position while a page is only updated and moves the focus to the heading on a new page.
- **Day streak.** `dayStreak()` in `js/habit.js` counts active days back from today (or from yesterday while today is still open) and forgives
  one inactive day per week. `habitSync()` runs on every `save()`: it stores the longest streak and every badge that has been earned.
- **Small wins** are the entries of `WINS` in `js/data.js`. `no` lists sore areas that rule a task out, `cond` health conditions,
  `gentle` marks tasks that are allowed while a doctor's clearance is pending, `act` writes the task to the activity log as well.
- **Feedback.** `cheer(kind)` gives the burst, the sound and the vibration, each according to the person's settings and to reduced motion.
  `setDoneBanner()` draws the top of the rest screen from `PL.last`.
- **Farsi.** New text is checked against `docs/FARSI.md`. Add a phrase that must not come back to `BANNED` in `tests/v41.js`.

## The coach

`coachEntry(id, lang, style)` in `js/app.js` builds the full entry for an exercise from the data files.
`openCoach(id, key)` shows any exercise in the `#coach` layer; `key` is the workout slot when it is opened
from a workout. The layer sits above the player and the preview, so the timer and the current set carry on underneath.

To add an exercise: add it to `EXD` and a ladder in `js/data.js`, its steps to `js/coach-steps.js`, and its muscles to `js/muscles.js`.
The tests fail if an exercise has no steps, a step is longer than 15 words, the two languages are mixed, or it has no main muscle.
