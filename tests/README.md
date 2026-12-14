# Tests

Automated checks. Run them before merging any change into `main`. GitHub also runs all of them on every push (see the Actions tab), and again before it tags a release.

| Script | What it checks |
| --- | --- |
| `run.js` | 150 checks first written for version 3.1, named after the requirement they prove (US-, FR-, NFR-): coach content for every exercise in both languages and all four styles, the coach panel, rest timer, voice, quick help, health cautions, language mixing, the upgrade from saved 3.0.2 data, and backup codes. |
| `v4.js` | 202 checks for versions 4.0 and 4.1 (US-201 to US-211): the view switcher, swipe and back, the Now view keeping its state, the Next strip and preview, Today, Week and Month (on a fixed test date), Farsi and the Persian calendar, design values and contrast, the anatomy figure and the muscle map for every exercise, icons with words, the three looks, and the upgrade from saved 3.1.0 and 3.0.2 data. |
| `figures.js` | 21 checks for the exercise figures (4.1): every exercise has a figure and takes its muscles from the one muscle map, every pose can be built, every main muscle can be seen, the equipment is drawn, the looks draw, and the files are small, fast and offline. Needs only Node, no install. |
| `suite.py` | 86 browser checks: three full user journeys (Farsi older beginner, English veteran with PIN and backup, a person needing medical clearance), offline use, desktop layout and the three looks, language mixing in both languages, and the voice coach. |
| `views.py` | 86 browser checks for 4.0 and 4.1: the switcher at the same height on all four views, the real back action and real swipes, painted muscle colours, button sizes, extra-large text, the giant gym timer width, reduced motion, speed, and offline use with the new files. |
| `devices.py` | The welcome screen on an emulated iPhone and Android phone: install tip, language mixing, JavaScript errors. |

`run.js` and `v4.js` run in a simulated browser, so they need only Node. `figures.js` runs in Node alone.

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
```

Each script prints its results and exits with code 0 when everything passes.

## Settings

| Variable | Default | Purpose |
| --- | --- | --- |
| `IRON_YEARS_URL` | `http://127.0.0.1:8765/` | Address of the app to test |
| `CHROME_PATH` | Playwright's own Chromium | Path to a Chrome program to use instead |
| `IRON_YEARS_OLD` | not set | Folder with the previous version's code. When set, `v4.js` also checks that the old version can open data saved by the new one (rollback). |

Screenshots taken during a run are saved to `tests/screenshots/`, which is not committed.

## Not covered

- Real phones. The checks run in desktop Chrome and a simulated browser, not in Safari on an iPhone.
- Hosting under a sub-folder (as GitHub Pages serves it) and scanning the QR codes were checked by hand for version 3.0.2.
- Whether new users understand each icon (US-208 asks five people).

## Saved data from older versions

`fixtures/v3.0.2.json`, `fixtures/v3.1.0.json` and `fixtures/v4.0.0.json` are what those versions really stored on a phone (two people, a PIN, progress, a backup code). The checks load them into the new version and compare every value. Before each release, save a fixture of the current version with `make-fixture.js` (see `docs/DEVELOPMENT.md`).
