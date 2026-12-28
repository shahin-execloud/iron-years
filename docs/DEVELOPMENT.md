# Iron Years: how the project is organised

Plain HTML, CSS and JavaScript. No build step, no server. `main` is the live app.

## Files

| File | Holds |
| --- | --- |
| `index.html` | The app shell: one layer per screen type (`#app`, `#player`, `#preview`, `#coach`, sheets) and the view switcher (`#vsw`) |
| `css/tokens.css` | Design values: every colour, size, spacing, corner, shading and glow, for the four looks (soft fabric, navy, light, contrast) |
| `css/app.css` | The screens. Uses only the names from `tokens.css`; the tests fail if a colour is written here |
| `js/app.js` | Logic. `VERSION` and the data version `DATA` are at the top |
| `js/views.js` | Programme views: Now, Today, Week, Month, the Next strip, the exercise preview, swipe and addresses |
| `js/habit.js` | Day streak, small wins, earned badges, and the feedback after a finished set (4.1) |
| `js/data.js` | Exercises, ladders, questions, goals, targets, small wins and texts in both languages; the list of looks |
| `js/muscles.js` | The 15 muscle groups and the main and supporting muscles of every exercise |
| `js/dates.js` | Both calendars (4.3): the Persian date worked out by arithmetic, month names, and `dualDate` / `dualHtml` that every screen uses to show a date |
| `js/recover.js` | Recovery (4.3): the cooldown stretches and the rule that chooses them, and the options for active rest and the rule that offers them |
| `js/anatomy.js` | The flat anatomy figure for the body maps (shapes and drawing), and the helpers that put a figure on a screen |
| `js/figure.js`, `js/figure-data.js` | The exercise figures (4.2): every exercise in its position from two angles, drawn from one pose entry each. See `docs/FIGURES.md` |
| `figures.html` | Shows every exercise figure, and lets you try a new one. Not part of the installed app |
| `js/coach.js`, `js/coach-steps.js` | Coach wording, advice, health cautions and the steps for every exercise |
| `js/icons.js` | Icons |
| `sw.js` | Offline cache: `CACHE` name and the `FILES` list |
| `tools/make-anatomy.js` | Authoring aid for the figure's shapes. Not needed to run the app |
| `tests/` | Automated checks, and saved data from older versions in `tests/fixtures/` |
| `CHANGELOG.md` | Every version with its tag, branch and data format |
| `docs/REQUIREMENTS-4.1.md`, `docs/REQUIREMENTS-4.3.md` | The user stories and requirements 4.1 and 4.3 were built from; the checks are named after their IDs |
| `docs/FARSI.md` | The Farsi glossary, the phrases replaced in 4.1, and what a native speaker still has to read |

## Releasing

1. Work on a branch (`feature/...` or `fix/...`).
2. Raise `VERSION` in `js/app.js` and `CACHE` in `sw.js`. Add any new file to `FILES` in `sw.js`.
3. Add a section for the version to `CHANGELOG.md` (heading: `## 4.3.0 · date · short name`). It becomes the release notes.
4. Run `cd tests && npm install && npm test`, and the browser checks (see `tests/README.md`). GitHub runs all of them on every push.
5. Merge into `main`. GitHub Pages publishes it within a minute or two.
6. GitHub tags the release by itself: `.github/workflows/release.yml` sees the new version number on `main`, runs the checks, then creates the tag (`v4.3.0`) and the release. Nobody has to create tags by hand.

Installed apps check for a new version each time they are opened or brought back to the front. The new files
are downloaded as one complete set and switched in at once; if the person is in the middle of a workout or
a form, the app asks first. A rollback must be published under a new, higher version number.

## Stored data never gets lost

- Storage keys: `iy.device` (people, language, last look), `iy.p.<id>` (one person), `iy.bak` (copy kept before an upgrade).
- 4.4 stores nothing new on upgrade: `ui.accent` appears only when a person picks a colour, so DATA stays 5 and there is no upgrade step.
- `DATA` in `js/app.js` counts changes to the stored format (1 = 3.0.x, 2 = 3.1, 3 = 4.0, 4 = 4.1 and 4.2, 5 = 4.3). To change the format, raise
  `DATA` and add one entry to `UPGRADES`. A step may only add settings with default values. It never changes a stored value:
  4.0 keeps the old theme in `ui.skin` and stores the new look next to it as `ui.look`. 4.1 keeps the single goal in
  `profile.goal` and stores the list of goals next to it as `profile.goals`; it also adds `profile.msT` (own target numbers),
  `msAt` (when a target was picked), `wins` (small wins), `badges` (earned badges) and `bestDays` (longest day streak).
  4.3 adds `ui.rtimer` (the rest timer: `true` for a person who upgrades, `false` for a new person), `ui.arest` (suggestions while resting),
  `coolLast` (the stretches of the last two cooldowns), `xlast` and `xcount` (the last amount and the count of each extra).
  A session in `log` may carry `x` (its extras), a set in `cur.sets` may carry `rest` (seconds really rested), and an entry in `hist` may carry `rest` (the average).
- `seen` lists the "what is new" cards a person has closed (`'4.0'`, `'4.1'`, `'4.2'`, `'4.3'`). An upgrade leaves it empty so the card shows once; a new person starts with it filled.
  One card is shown at a time, oldest first. A card that already mentions a later feature closes the later card with it, so nobody is told twice:
  the 4.0 and the 4.1 card both mention the exercise figures and add `'4.2'` when they are closed. A release that stores nothing new, such as 4.2, adds no upgrade step.
- Before a new release, save what the current version stores (here for 4.3.0, the version on `main`):
  `git worktree add /tmp/old v4.3.0 && node tests/make-fixture.js /tmp/old tests/fixtures/v4.3.0.json`,
  then add an upgrade section for that fixture in the newest test file. The older fixtures stay, so every
  release proves it can upgrade from every earlier one.
- Rollback check: the checks open data saved by the new version in the code of earlier versions. `IRON_YEARS_PREV` is a folder with
  the 4.0.0 code, `IRON_YEARS_PREV41` one with the 4.1.0 code and `IRON_YEARS_PREV42` one with the 4.2.0 code and `IRON_YEARS_PREV43` one with the 4.3.0 code (GitHub fetches the tags on
  every push). `tests/v42.py` and `tests/v43.py` also use the 4.1.0 and 4.2.0 folders to rehearse a real update: they install the old
  version in Chrome, then publish the new version at the same address.
- When the plan engine changes, `node tests/make-plan-fixture.js /tmp/old tests/fixtures/plans-v4.2.0.json` saves a fingerprint of the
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
- `figThumb(id)` is the small picture for lists and `figPair(id, lang)` the large one with the muscle names. From 4.2 both show the exercise in its
  position from two angles: they write a `<canvas data-pose="id">` that `js/figure.js` draws in the colours of the look. See `docs/FIGURES.md`.
- `figSvg(view, main, supporting)` is one view of the flat front-and-back figure. It is used for the body maps (Today's muscles, the weekly map)
  and for an exercise that has no pose yet. All flat figures on a page refer to one set of shapes that `figDefs()` puts in the page once.
- To redraw the figure, edit the point lists in `tools/make-anatomy.js` and run it. See `docs/ARTWORK.md`.
- Red (`--hot`, `--warm`) is only for muscles. Warnings use `--bad` (amber) with an icon and words.
- A new look is one more block in `css/tokens.css` with the same names, plus one line in `LOOKS` in `js/data.js`.
- **Soft fabric (4.4)** is the default for new people and the first entry of `LOOKS`. Its block, `html[data-look=fabric]`, also sets the shape
  values that make it soft: rounder corners (`--r-s`, `--r-m`, `--r-l`), `--r-dock` (the tab bar's top corners) and `--gsec` (the space between
  sections), and the active tab as a tinted pill (`--tab-line`, `--tab-tint`, `--tab-m`). The shared block gives `--gsec:var(--g7)`, `--r-dock:0px`,
  `--tab-line:3px`, `--tab-tint:0%` and `--tab-m:0px`, so the other looks keep their spacing, square tab bar and line under the active tab.
  `--shade` carries the woven texture. `--soft` (the raised shadow of cards, sections, the hero and the tab bar) and `--well` (the pressed-in shadow
  of fields) are in every look; in navy, light and contrast they are transparent, so those looks are unchanged.
- **Own colours (4.4).** In soft fabric a person may pick a main and a second colour, stored as `ui.accent = {a, b}` (each `#rrggbb` or null) only once
  one is chosen. `applyAccent()` in `js/app.js` sets `--accent`, `--on`, `--glow`, `--hero-accent`, `--hero-on` (main colour) and `--accent2`,
  `--hero-tint` (second colour) on the page, after `readable()` has lightened each just enough to reach 4.5 to 1 on the look's surfaces and on
  the hero. In any other look the page's own values are removed. The swatches are `ACCENTS` in `js/data.js`; a swatch shows its colour through `--sw`.
  Red may be chosen; the picker then notes that the muscles stand out less. Red in the design values themselves is still for muscles only.
- A figure is drawn when it comes on or near the screen, one per turn of the event loop, and the picture is remembered, so a screen that is
  drawn again (a tick of the timer, a changed number) shows it at once. `data-drawn` on the canvas names the look it was drawn in.

## The workout player on short phones (4.2)

- `renderPlayer()` starts every new screen (the next set, a rest, the finish) at its top; `PL.scr` names the screen last drawn, so a screen
  that is only drawn again keeps its place. If Done does not fit, a new set is scrolled just far enough to show it.
- `css/app.css` packs the exercise screen tighter when the screen is under 780 px high, and again under 700 px (smaller figure, smaller gaps,
  only the main muscles named, a smaller rest ring). `tests/v42.py` measures 360 × 640, 375 × 667 and 360 × 740: the figure, the name
  and Done must be on the first screen with nothing to scroll.

## Rest, the cooldown and dates (4.3)

- **The exercise screen.** `renderPlayer()` draws the figure, the name, the set, the repetitions and Done, then three tabs (`PL.tab` is
  `'how'`, `'adjust'`, `'hist'` or `null`). All three panels are in the page; the closed ones carry `hidden`. A new set starts with the tabs closed.
- **The rest screen.** `inRest()` says whether it is up. `PL.resting` is a rest that waits for Ready, `PL.rest` the countdown (0 when the
  timer is off or has run out), `PL.restOver` a countdown that reached zero, `PL.restT0` when the rest began, `PL.restPlan` its suggested seconds.
  `advance()` is the only way on; it writes the seconds really rested to the set. Nothing but a tap calls it from a rest.
- **Active rest.** `AREST` in `js/recover.js` lists the options. Most are exercises of `EXD`, so they bring their name, figure, muscles and
  health rules. `restOptions(next, previous, turn)` applies the rules; `restExtras()` draws them; `logExtra()` writes to `cur().extras`.
  To add an option, add one line to `AREST`. An option that is not a workout exercise also needs an entry in `AREST_OWN`, its muscles in
  `js/muscles.js` and its pose in `js/figure-data.js`.
- **The cooldown.** `STRETCHES` in `js/recover.js` lists the stretches with the muscles each one is for. `coolFor()` is called by `plan()`;
  `chooseStretches()` is the rule (described in `docs/REQUIREMENTS-4.3.md`). The result is remembered per input, because `plan()` runs often.
  To add a stretch, add one line; keep at least two stretches for every muscle group.
- **Dates.** Show a date with `dualDate(d)` (text) or `dualHtml(d)` (the second calendar quieter); never format a date by hand.
  `toJalali()` is plain arithmetic and is checked against the system's Persian calendar for 2000 to 2060.
- **Figures.** A new or changed pose is shown only once its id is in `approved` in `js/figure-data.js`. See `docs/FIGURES.md`.

## The exercise video (4.5)

- `demo(e)` in `js/app.js` builds the address: a YouTube search for the exercise, in the person's language. There is no list of videos to keep up to date, and a removed video cannot break a link.
- `vidBtn(e, cls, label)` in `js/app.js` is the only place that writes the link. It is an `<a target="_blank" rel="noopener">` with no `data-act`, so the app does not catch the tap and the workout carries on.
- Three places use it: the exercise screen (`.vidchip` in `.setrow`, beside the set number), the rest screen (`#nxhelp`, beside the coach for the next exercise) and the preview (under the name). The How tab keeps its text link.
- `.vidchip` is exactly as tall as the set tag, so the exercise screen did not grow; its touch area is enlarged with `::after`. Do not give it more padding without running `tests/v43.py` and `tests/v45.py` for the small phones.
- A new exercise needs nothing: the link comes from its English and Farsi names.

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

To add an exercise: add it to `EXD` and a ladder in `js/data.js`, its steps to `js/coach-steps.js`, its muscles to `js/muscles.js`, and its pose to `js/figure-data.js`.
Look at the picture, then add the id to `approved` in `js/figure-data.js`; until then the app shows the flat figure for it.
The tests fail if an exercise has no steps, a step is longer than 15 words, the two languages are mixed, it has no main muscle, or it has no figure.
