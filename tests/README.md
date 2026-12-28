# Tests

Automated checks. Run them before merging any change into `main`. GitHub also runs all of them on every push (see the Actions tab), and again before it tags a release.

| Script | What it checks |
| --- | --- |
| `run.js` | 151 checks first written for version 3.1, named after the requirement they prove (US-, FR-, NFR-): coach content for every exercise in both languages and all four styles, the coach panel, rest timer, voice, quick help, health cautions, language mixing, the upgrade from saved 3.0.2 data, and backup codes. |
| `v4.js` | 194 checks for version 4.0, with the figure checks as they are since 4.2 (US-201 to US-211): the view switcher, swipe and back, the Now view keeping its state, the Next strip and preview, Today, Week and Month (on a fixed test date), Farsi and the Persian calendar, design values and contrast, the flat body maps, the exercise figures on every screen, the muscle map for every exercise, icons with words, the three looks, and the upgrade from saved 3.1.0 and 3.0.2 data. |
| `v41.js` | 222 checks for version 4.1 (US-301 to US-314): one health question per page, several goals and how they combine (all 259 combinations, and 140 plans compared with 4.0), the 25 targets and own numbers, set feedback, the day streak and small wins, badges, Farsi wording, and the upgrade from saved 4.0.0, 3.1.0 and 3.0.2 data. Three of the checks need `IRON_YEARS_PREV`. |
| `figures.js` | 26 checks for the exercise figures (4.2, with five added in 4.3: every figure is on the reviewed list, no two exercises share a picture, the band push-down): every exercise has a figure and takes its muscles from the one muscle map, every pose can be built, every main muscle can be seen, the equipment is drawn, the looks draw, and the files are small, fast and offline. Needs only Node, no install. |
| `v42.js` | 49 checks for version 4.2: the figures on the 4.1 screens (rest screen, Today with the day strip, the small win, setup), the one-time cards for people coming from 4.1, 4.0 and 3.x, the offline file list, and the upgrade from saved 4.1.0 data. One check needs `IRON_YEARS_PREV41`. |
| `v43.js` | 121 checks for version 4.3 (US-01 to US-12): the cooldown for 72 sessions of six people (every trained muscle has a stretch, none for an untrained one, variety, sore areas), the exercise screen and its three tabs, the rest screen with and without the timer, the rules for active rest on every change of exercise for six people, logging extras, both calendars on every screen and the Persian date on every day from 2000 to 2060, Farsi on the new screens, and the upgrade from saved 4.2.0, 4.1.0, 4.0.0, 3.1.0 and 3.0.2 data. Two of the checks need `IRON_YEARS_PREV42`. |
| `v44.js` | 48 checks for version 4.4 (US-41 to US-43): the soft fabric look (every value defined, contrast, the woven texture, raised cards and pressed-in fields, rounder corners, more space between sections, red for muscles only), a person's own main and second colour (the picker in English and Farsi, the setup step, any chosen colour kept readable, the look's own colours one tap away, no colours in other looks), and the update from saved 4.3.0, 4.2.0 and 4.1.0 data with the one-time card. One check needs `IRON_YEARS_PREV43`. |
| `v45.js` | 27 checks for version 4.5 (US-51 to US-54): the video button on the exercise screen, on the rest screen (for the next exercise) and in the preview, each a link for the right exercise in English and Farsi, a link for every exercise, and the update from saved 4.4.0 and 4.3.0 data. |
| `suite.py` | 87 browser checks: three full user journeys (Farsi older beginner, English veteran with PIN and backup, a person needing medical clearance), offline use, desktop layout and the three looks, language mixing in both languages, and the voice coach. |
| `views.py` | 86 browser checks for 4.0, with the figure checks as they are since 4.2: the switcher at the same height on all four views, the real back action and real swipes, painted muscle colours, button sizes, extra-large text, the giant gym timer width, reduced motion, speed, and offline use with the new files. |
| `v41.py` | 234 browser checks for 4.1: the whole setup by hand in English and Farsi, touch sizes, what fits on the first screen, a 320 px screen with extra-large text, the press and burst effects, reduced motion, the real update from 4.0 data, and offline use with the new file. |
| `v42.py` | 102 browser checks for 4.2: the figures really drawn on the 4.1 screens in both languages and the three looks, a 320 px screen with extra-large text, small phones (the figure, the name and Done on the first screen of 360 × 640, 375 × 667 and 360 × 740), a real update from an installed 4.1.0, the gallery page next to the installed app, and offline use. 12 of the checks need `IRON_YEARS_PREV41`. |
| `v43.py` | 188 browser checks for 4.3: what fits on the first screen of the exercise screen and of the rest screen (390 × 844, 360 × 640, 375 × 667, 360 × 740), button sizes, the tabs, the rest counting up and waiting, the suggestions and a logged extra, the cooldown figures, both day numbers in every cell of the month, a 320 px screen with extra-large text in both languages, contrast in the three looks, offline use with the two new files, and a real update from an installed 4.2.0 with a workout under way. 14 of the checks need `IRON_YEARS_PREV42`. |
| `v45.py` | Browser checks for 4.5: the video buttons on the first screen of the exercise screen, the rest screen and the preview (390 × 844, 360 × 640, 375 × 667, 320 × 568), their touch size, nothing cut off, in English and Farsi, and that the exercise screen still does not scroll. |
| `devices.py` | The welcome screen on an emulated iPhone and Android phone: install tip, language mixing, JavaScript errors. |

`run.js`, `v4.js`, `v41.js`, `v42.js`, `v43.js`, `v44.js` and `v45.js` run in a simulated browser, so they need only Node. `figures.js` runs in Node alone.

`node tests/figure-sheet.js out.png pushup goblet` saves figures as a picture without a browser, and `--all folder` saves every exercise. See `docs/FIGURES.md`.

## Run

```
cd tests
npm install
npm test
```

The browser checks need Python 3, Playwright and Pillow.

```
pip install playwright pillow
playwright install chromium

# 1. Serve the app from the project folder
python3 -m http.server 8765

# 2. In a second terminal, from the project folder
python3 tests/suite.py
python3 tests/devices.py
python3 tests/views.py
python3 tests/v41.py
python3 tests/v42.py
python3 tests/v43.py
python3 tests/v45.py
```

Each script prints its results and exits with code 0 when everything passes.

## Settings

| Variable | Default | Purpose |
| --- | --- | --- |
| `IRON_YEARS_URL` | `http://127.0.0.1:8765/` | Address of the app to test |
| `CHROME_PATH` | Playwright's own Chromium | Path to a Chrome program to use instead |
| `IRON_YEARS_PREV` | not set | Folder with the 4.0.0 code (`git worktree add /tmp/iy400 v4.0.0`). When set, `v41.js` also checks that 4.0.0 can open data saved by 4.1 (rollback). GitHub sets it on every push. |
| `IRON_YEARS_PREV41` | not set | Folder with the 4.1.0 code (`git worktree add /tmp/iy410 v4.1.0`). When set, `v42.js` checks that 4.1.0 can open data saved by 4.2, and `v42.py` installs 4.1.0 in Chrome and then publishes the new version at the same address, to rehearse a real update. GitHub sets it on every push. |
| `IRON_YEARS_PREV42` | not set | Folder with the 4.2.0 code (`git worktree add /tmp/iy420 v4.2.0`). When set, `v43.js` checks that 4.2.0 can open data saved by 4.3, and `v43.py` installs 4.2.0 in Chrome and then publishes the new version at the same address, to rehearse a real update. GitHub sets it on every push. |
| `IRON_YEARS_PREV43` | not set | Folder with the 4.3.0 code (`git worktree add /tmp/iy430 v4.3.0`). When set, `v44.js` checks that 4.3.0 can open data saved by 4.4, soft fabric and own colours included (rollback). GitHub sets it on every push. |
| `IRON_YEARS_OLD` | not set | Folder with the 3.1.0 code. When set, `v4.js` runs the same rollback check for 3.1.0. |

Screenshots taken during a run are saved to `tests/screenshots/`, which is not committed.

## Not covered

- Real phones. The checks run in desktop Chrome and a simulated browser, not in Safari on an iPhone.
- Scanning the QR codes was checked by hand for version 3.0.2. Hosting under a sub-folder (as GitHub Pages serves it) is covered by the update rehearsal in `v42.py`; the other checks run at the top of a local address.
- Whether new users understand each icon (US-208 asks five people).

## Saved data from older versions

`fixtures/v3.0.2.json`, `fixtures/v3.1.0.json`, `fixtures/v4.0.0.json`, `fixtures/v4.1.0.json` `fixtures/v4.2.0.json` and `fixtures/v4.3.0.json` are what those versions really stored on a phone (two people, a PIN, progress, targets, a backup code). The checks load them into the new version and compare every value. Before each release, save a fixture of the current version with `make-fixture.js` (see `docs/DEVELOPMENT.md`).

`fixtures/plans-v4.0.0.json` is a fingerprint of 140 plans built by 4.0.0, one goal each. `v41.js` rebuilds them and proves that a person with one goal still gets the same plan (`make-plan-fixture.js`).
