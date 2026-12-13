# Tests

Automated checks that drive the app in a real browser. Run them before merging any change into `main`.

| Script | What it checks |
| --- | --- |
| `suite.py` | 86 checks: three full user journeys (Farsi older beginner, English veteran with PIN and backup, a person needing medical clearance), offline use, desktop layout and colour themes, language mixing in both languages, and the voice coach. |
| `devices.py` | The welcome screen on an emulated iPhone and Android phone: install tip, language mixing, JavaScript errors. |

## Run

Needs Python 3 and Playwright.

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
