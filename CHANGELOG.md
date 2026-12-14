# Iron Years: version history

Every released version has a tag on GitHub (for example `v3.1.0`), created automatically when the version number on `main` changes. To see the app's code as it was in any version, open that tag under [Releases](https://github.com/shahin-execloud/iron-years/releases).

| Version | Released | Tag | Built on branch | Stored data format |
| --- | --- | --- | --- | --- |
| 3.1.0 | 2026-12-13 | `v3.1.0` | `feature/offline-coach` | 2 |
| 3.0.2 | 2026-12-07 | `v3.0.2` | `main` | 1 |

Version numbers: the first number changes for a big change, the second for a new feature, the third for a bug fix. An upgrade never changes or removes what a person entered; it only adds new settings.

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
