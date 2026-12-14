# Iron Years: version history

Every released version has a tag on GitHub (for example `v3.1.0`), created automatically when the version number on `main` changes. To see the app's code as it was in any version, open that tag under [Releases](https://github.com/shahin-execloud/iron-years/releases).

| Version | Released | Tag | Built on branch | Stored data format |
| --- | --- | --- | --- | --- |
| 4.1.0 | 2026-12-14 | `v4.1.0` | `feature/goals-targets-habit` | 4 |
| 4.0.0 | 2026-12-14 | `v4.0.0` | `feature/programme-views`, then `feature/anatomy-design` | 3 |
| 3.1.0 | 2026-12-13 | `v3.1.0` | `feature/offline-coach` | 2 |
| 3.0.2 | 2026-12-07 | `v3.0.2` | `main` | 1 |

Version numbers: the first number changes for a big change, the second for a new feature, the third for a bug fix. An upgrade never changes or removes what a person entered; it only adds new settings.

## 4.1.0 · 2026-12-14 · Friendlier setup, several goals and a daily habit

**Open the app:** https://shahin-execloud.github.io/iron-years/

The requirements this release was built from are in [docs/REQUIREMENTS-4.1.md](docs/REQUIREMENTS-4.1.md) (US-301 to US-314).

### New
- **One health question at a time.** Each of the eight questions has its own screen with two large buttons, a counter and, where needed, one line of help.
- **Several goals.** Pick up to three; the first one leads the plan. The app says in one line what each goal adds, and the plan blends them.
- **Targets for every level.** 25 targets instead of 12, from getting up from the floor to a one-arm push-up, in four groups. Up to three at a time.
- **Your own numbers.** Push-ups, pull-ups, plank, squats, hanging, streaks and workouts have numbers you set yourself. A reached target offers one tap to go further.
- **A Done button that feels like a win.** A burst under the finger, a short sound and vibration, a tick with "Set 2 of 3 done", set pips, and "Exercise complete!" after the last set.
- **A day streak that forgives.** A workout, a logged activity or a small win counts the day. One missed day a week does not break the streak. Today starts with the streak and this week's seven days.
- **A small win.** One tiny task a day (14 to choose from, most under three minutes) that respects your health answers.
- **Three new badges,** and two new tests: squats in a row and hanging from a bar.

### Improved
- Setup shows a progress bar with four chapters instead of "Step 3 of 12", an icon above every heading and on every choice, and shorter helper lines.
- Every button reacts under the finger. Chosen options show a tick.
- The finish screen shows the day streak and the week.
- Today says "Next workout" on a rest day and after training.
- Farsi wording was reviewed against a glossary; about 40 word-for-word phrases were replaced (see [docs/FARSI.md](docs/FARSI.md)). Greetings now match the time of day.
- Chips, small buttons and colour dots are at least 44 px high (some were 40 px).

### Fixed
- A status message no longer blocks the button underneath it for two and a half seconds.
- Changing the goal no longer clears the chosen targets, and picking a third target no longer drops the first one without a word.
- Badges that were earned stay earned. The streak badges used to disappear when the streak ended.
- Setup pages keep their scroll position when a choice is tapped.
- The finish screen can no longer be cut off at the top on a small phone.
- "Sporty and powerful" plans of 20 and 30 minutes had no power move at all. They now have one. Every other plan with one goal is identical to 4.0.

### Kept
- Everything stored by 4.0, 3.1 or 3.0.2 is unchanged after the upgrade. The stored goal becomes the first of the goals. An untouched copy of the old data is kept on the phone.
- Version 4.0.0 can open data saved by 4.1, so a rollback is possible.
- Still private and offline: no account, no tracking, no notifications.

### Checks
- 221 new checks in a simulated browser and 234 new browser checks, named after the requirement they prove.
- All earlier checks still pass: 341 in a simulated browser and 169 in a browser, plus the device checks.

### Known gaps
- Not yet tested on a real iPhone or Android phone.
- The Farsi review was done by Claude, not by a native speaker; the list of names still to check is in `docs/FARSI.md`.
- The coaching text, the health wording and the muscle map have not been reviewed by a qualified person.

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
