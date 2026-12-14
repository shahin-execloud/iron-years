# Iron Years: version history

Every released version has a tag on GitHub (for example `v3.1.0`), created automatically when the version number on `main` changes. To see the app's code as it was in any version, open that tag under [Releases](https://github.com/shahin-execloud/iron-years/releases).

| Version | Released | Tag | Built on branch | Stored data format |
| --- | --- | --- | --- | --- |
| 4.1.0 | 2026-12-14 | `v4.1.0` | `feature/exercise-figures` | 3 |
| 4.0.0 | 2026-12-14 | `v4.0.0` | `feature/programme-views`, then `feature/anatomy-design` | 3 |
| 3.1.0 | 2026-12-13 | `v3.1.0` | `feature/offline-coach` | 2 |
| 3.0.2 | 2026-12-07 | `v3.0.2` | `main` | 1 |

Version numbers: the first number changes for a big change, the second for a new feature, the third for a bug fix. An upgrade never changes or removes what a person entered; it only adds new settings.

## 4.1.0 · 2026-12-14 · Exercise figures

**Open the app:** https://shahin-execloud.github.io/iron-years/

### New
- **Every exercise in its position.** All 134 exercises now have a 3D figure that shows the position from two angles, with the equipment: weights, bands, suspension straps, pull-up bar, chairs, benches, walls and steps.
- **Working muscles in red.** Main muscles are red and supporting muscles a lighter red on the posed figure, with the names in words underneath as before. The view that shows more of the main muscles comes first.
- The figures are on the exercise screen, the preview, the Next strip, Today's list, the library, the swap list and the progress tab, and they follow the deep blue, light and high-contrast looks.
- Some second views look up from floor level, to show muscles that face the floor, such as the chest in a push-up.
- A one-time card tells people who already use 4.0 about the figures.

### Unchanged
- The flat front-and-back figure still shows today's muscles and the weekly body map.
- Nothing new is stored on the phone. Data saved by 4.0.0, 3.1.0 and 3.0.2 opens as it is.

### Under the hood
- The figures are drawn by the app from one short pose entry per exercise (`js/figure-data.js`). There are no image files; the two new files add about 85 KB and work offline.
- Adding a figure for a new exercise is one line. `figures.html` shows every figure and lets you try a new one; `docs/FIGURES.md` explains the format, for people and for an AI assistant.
- 21 new checks (`tests/figures.js`): every exercise has a figure, every pose can be built, every main muscle can be seen, and the equipment is drawn. 373 checks in a simulated browser and 172 browser checks now run on every change.

### Known gaps
- The figures were checked by eye and in desktop Chrome, not on a real iPhone or Android phone.
- The muscle map is unchanged from 4.0 and has not been reviewed by a trainer.

## 4.0.0 · 2026-12-14 · Programme views and new look

**Open the app:** https://shahin-execloud.github.io/iron-years/

### New
- **Now, Today, Week and Month.** One switcher in the same place on all four views. Swipe to move between them (mirrored in Farsi); the phone's back action returns to the previous view.
- **Next strip** on the exercise and rest screens: the next exercise with its sets, reps and equipment. Tap it for a read-only preview with the Coach button. The current set and timer carry on.
- **Today** lists every part of the workout with its status. **Week** shows seven days with the session focus and minutes. **Month** is a calendar of completed, planned and rest days with the training phase (the Persian calendar in Farsi).
- **Anatomy figure.** One original body figure, front and back, with 15 muscle groups. Main muscles are red, supporting muscles a lighter red, and the names are written underneath. It replaces the stick-figure pictures everywhere.
- **A map of the week:** the Week view shows every muscle trained since Monday, stronger for more work.
- **New look.** Deep navy with fine white lines. Light and high-contrast looks. Red is used only for muscles; warnings are amber with an icon and words.
- **Icons with words.** Every icon is redrawn, larger, and has a text label.

### Improved
- Colours, sizes, spacing, corners, shading and glow are defined once in `css/tokens.css`.
- Each release is now tagged on GitHub automatically after the checks pass.
- 341 checks in a simulated browser and 169 browser checks run on every change, plus the device checks.

### Kept
- Everything stored by 3.0.2 or 3.1 is unchanged after the upgrade. The earlier colour theme stays in storage and is mapped to the closest new look. An untouched copy of the old data is kept on the phone.
- Version 3.1.0 can open data saved by 4.0, so a rollback is possible.

### Known gaps
- Not yet tested on a real iPhone or Android phone.
- The coaching text has not been reviewed by a person.
- The icons have not been tried with five new users (US-208).

## 3.1.0 · 2026-12-13 · Offline exercise coach

**Open the app:** https://shahin-execloud.github.io/iron-years/

### New
- A step-by-step coach for every one of the 134 exercises, in English and Farsi, that works without internet.
- A labelled Coach button on the exercise screen, the rest screen and every exercise in the library.
- One step at a time in large text, or all steps in a list, with breathing, two common mistakes, a safety note, and an easier and a harder option.
- Read aloud with the saved voice: play, pause, repeat and three speeds.
- Quick help: It hurts, Too hard, Too easy, No equipment.
- Extra caution lines from the health answers already stored on the phone.

### Improved
- New versions download as one complete set and switch in by themselves when nobody is in the middle of a workout.
- Automated checks run on GitHub on every change: 150 checks for this version and 86 browser checks.

### Kept
- Everything stored by 3.0.2 is unchanged after the upgrade. An untouched copy of the old data is kept on the phone.

Code of this release: commit `1b3379b`.

## 3.0.2 · 2026-12-07 · First public release

### New
- A personal plan built from age, health answers, goal, experience, equipment and available time.
- Health questions based on PAR-Q+, exercise ladders, a guided workout player with a giant rest timer, a voice coach, goals, points and badges.
- Several people on one phone, each with their own plan, look, language and optional PIN.
- Private and offline: no sign-up, no tracking, and it works without internet after the first visit.

Code of this release: commit `be75589`.
