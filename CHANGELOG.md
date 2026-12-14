# Iron Years: version history

Every released version has a tag on GitHub (for example `v3.1.0`), created automatically when the version number on `main` changes. To see the app's code as it was in any version, open that tag under [Releases](https://github.com/shahin-execloud/iron-years/releases).

| Version | Released | Tag | Built on branch | Stored data format |
| --- | --- | --- | --- | --- |
| 4.0.0 | 2026-12-14 | `v4.0.0` | `feature/programme-views`, then `feature/anatomy-design` | 3 |
| 3.1.0 | 2026-12-13 | `v3.1.0` | `feature/offline-coach` | 2 |
| 3.0.2 | 2026-12-07 | `v3.0.2` | `main` | 1 |

Version numbers: the first number changes for a big change, the second for a new feature, the third for a bug fix. An upgrade never changes or removes what a person entered; it only adds new settings.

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
