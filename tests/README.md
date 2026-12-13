# Tests

Automated checks. Run them before merging any change into `main`. GitHub also runs all of them on every push (see the Actions tab).

| Script | What it checks |
| --- | --- |
| `run.js` | 150 checks for version 3.1, named after the requirement they prove (US-, FR-, NFR-): coach content for every exercise in both languages and all four styles, the coach panel, rest timer, voice, quick help, health cautions, language mixing, the upgrade from saved 3.0.2 data, and backup codes. Runs in a simulated browser, so it needs only Node. |
| `suite.py` | 86 checks: three full user journeys (Farsi older beginner, English veteran with PIN and backup, a person needing medical clearance), offline use, desktop layout and colour themes, language mixing in both languages, and the voice coach. |
| `devices.py` | The welcome screen on an emulated iPhone and Android phone: install tip, language mixing, JavaScript errors. |

## Run

`run.js` needs Node:

```
cd tests
npm install
npm test
```

`suite.py` and `devices.py` need Python 3 and Playwright.

```
pip install playwright
playwright install chromium

# 1. Serve the app from the project folder
python3 -m http.server 8765

# 2. In a second terminal, from the project folder
python3 tests/suite.py
python3 tests/devices.py
```

Each script prints its results and exits with code 0 when everything passes.

## Settings

| Variable | Default | Purpose |
| --- | --- | --- |
| `IRON_YEARS_URL` | `http://127.0.0.1:8765/` | Address of the app to test |
| `CHROME_PATH` | Playwright's own Chromium | Path to a Chrome program to use instead |

Screenshots taken during a run are saved to `tests/screenshots/`, which is not committed.

## Not covered yet

Hosting under a sub-folder (as GitHub Pages serves it) and scanning the QR codes were checked by hand-run scripts for version 3.0.2 and are not part of this folder.

## Saved data from older versions

`fixtures/v3.0.2.json` is what version 3.0.2 really stored on a phone (two people, a PIN, progress, a backup code). `run.js` loads it into the new version and compares every value. Before each release, save a fixture of the current version with `make-fixture.js` (see `docs/DEVELOPMENT.md`).
