# Iron Years: version history

Every released version has a tag on GitHub (for example `v3.1.0`), created automatically when the version number on `main` changes. To see the app's code as it was in any version, open that tag under [Releases](https://github.com/shahin-execloud/iron-years/releases).

| Version | Released | Tag | Built on branch | Stored data format |
| --- | --- | --- | --- | --- |
| 4.5.0 | 2026-12-28 | `v4.5.0` | `feature/video-links` | 5 |
| 4.4.0 | 2026-12-28 | `v4.4.0` | `feature/soft-fabric` | 5 |
| 4.3.0 | 2026-12-19 | `v4.3.0` | `feature/rest-cooldown-dates` | 5 |
| 4.2.0 | 2026-12-14 | `v4.2.0` | `feature/exercise-figures` | 4 |
| 4.1.0 | 2026-12-14 | `v4.1.0` | `feature/goals-targets-habit` | 4 |
| 4.0.0 | 2026-12-14 | `v4.0.0` | `feature/programme-views`, then `feature/anatomy-design` | 3 |
| 3.1.0 | 2026-12-13 | `v3.1.0` | `feature/offline-coach` | 2 |
| 3.0.2 | 2026-12-07 | `v3.0.2` | `main` | 1 |

Version numbers: the first number changes for a big change, the second for a new feature, the third for a bug fix. An upgrade never changes or removes what a person entered; it only adds new settings.

## 4.5.0 · 2026-12-28 · A video of every exercise, where you need it

**Open the app:** https://shahin-execloud.github.io/iron-years/

Since 4.3 the video link was only inside the How tab, where it was easy to miss.

### New
- **While you do the exercise.** A **Video** button sits beside the set number, under the name of the exercise. One tap, with no tab to open first. The screen is no taller than before, so everything still fits the first screen of a small phone.
- **While you rest.** Under the Next strip, **Video of the next exercise** stands beside *Coach for the next exercise*.
- **In the preview.** Every preview (from the Next strip, from Today, a day's sheet or the library) has **Watch a video** right under the name of the exercise.
- The video opens YouTube in a new tab with a search for that exercise, in English or Farsi, so the set, the rest and the timer carry on in the app. It needs an internet connection; everything else still works offline.
- The link in the How tab stays.

### Stored data
- Format 5, unchanged. The update adds and changes nothing that is stored.

### Checks
- `tests/v45.js` (27 checks): the button on the exercise screen, on the rest screen and in the preview, each for the right exercise, in English and Farsi; a link for every exercise; one main button per screen as before; and the update from saved 4.4.0 and 4.3.0 data. `tests/fixtures/v4.4.0.json` is new.
- `tests/v45.py`: browser checks that the buttons are on the first screen of four phone sizes, are large enough to tap and are not cut off.

## 4.4.0 · 2026-12-28 · A soft look in your own colours

**Open the app:** https://shahin-execloud.github.io/iron-years/

### New
- **Soft fabric, the new default look.** Cards look like soft graphite cloth with a fine weave and a gentle light from above. Corners are rounder, cards are raised on a soft shadow, and fields are pressed into the cloth. Sections stand further apart, so you look at one thing at a time.
- **Energetic colours.** Ember orange for actions and electric blue for details. Red is still kept for the muscles you train, and warnings are still amber.
- **Your own colours.** Under Me (and in the setup's look step), choose a main colour and a second colour from six energetic ones (ember orange, electric blue, fire red, lime, magenta, sunshine) or any colour of your own. Each person on the phone has their own. A colour is lightened just enough to stay readable, and the words on a coloured button switch between dark and white to read well. With red chosen, a short note says the muscles then stand out a little less.
- Deep blue, light and high contrast are unchanged and one tap away. Your colours belong to soft fabric; the high-contrast look is never coloured by them.
- **Told once.** A person who already uses the app keeps their look and sees one card about soft fabric, with *Try the soft look* and *Got it*.

### Stored data
- Format 5, as in 4.3. The only new setting, `ui.accent` (the person's own colours), is stored only once someone picks a colour. The update adds nothing to what is stored.
- 4.3.0 opens data saved by 4.4: it shows soft fabric as deep blue and ignores the colours (checked in `tests/v44.js` with `IRON_YEARS_PREV43`).

### Checks
- `tests/v44.js` (48 checks): the soft fabric values and their contrast, the raised and pressed shadows, corners and section space, red for muscles only, the colour picker in both languages, readable colours for any choice, the setup step, and the update from saved 4.3.0, 4.2.0 and 4.1.0 data. `tests/fixtures/v4.3.0.json` is new.
- Earlier checks that named the version, the three looks or the deep blue default were brought up to date.

## 4.3.0 · 2026-12-19 · Rest your way, a cooldown that fits, both calendars

**Open the app:** https://shahin-execloud.github.io/iron-years/

The requirements this release was built from are in [docs/REQUIREMENTS-4.3.md](docs/REQUIREMENTS-4.3.md) (US-01 to US-12, FR-01 to FR-22). They came from using 4.2.

### New
- **Ready when you are.** After a set the rest screen shows one main button, Ready. Nothing counts you down and nothing moves on by itself. The screen shows how long you have rested.
- **The rest timer is a choice.** A switch on the rest screen and in Me turns the countdown on or off. With it on, reaching zero gives a sound and says the time is up, then waits for you. −15 and +15 are still there.
- **Something to do while you rest.** Between two exercises the app offers up to three options, such as a plank, a hang from the bar, a wall sit or a one-leg stand, each with a suggested time or count and a figure. One tap logs it; a second tap corrects the amount. Simply resting is always an equal choice, and the suggestions can be switched off in Me.
- The suggestions never work the main muscles of the next exercise, never use the grip before an exercise that needs it (no hang before pull-ups), use only equipment you have, and follow your health answers. While a doctor's clearance is pending, only steadying holds are offered.
- **Extras count.** What you did while resting is shown in the workout summary, in Progress and on the day's sheet.
- **A cooldown that follows the workout.** The stretches are chosen for the muscles you trained that day, each main muscle at least once. Each stretch says which muscles it is for, in words and on a small figure. 25 stretches, all done with a chair, a wall, a step or a door frame.
- **A cooldown that changes.** Stretches used in the last two sessions are avoided where another one does the same job. Stretches that a sore area rules out are left out.
- **Both calendars.** Every date shows in the Persian solar calendar and the Gregorian calendar: the week, the month (heading and both day numbers in every cell), a day's sheet, the history in Progress and the history of an exercise. In Farsi the Persian date comes first, in English the Gregorian one.
- People who already use the app are told once what is new.

### Changed
- **One thing per screen.** The exercise screen shows the figure, the name, the set, the repetitions and Done. Everything else is one tap away behind three tabs labelled with a word: **How** (coach, steps, spoken tips, video), **Adjust** (weight, easier, harder, swap, more) and **History** (your last sessions with this exercise).
- The Next strip moved from the exercise screen to the rest screen, where the next exercise is decided. It is still on the warm-up, finisher and cooldown screens.
- The exercise screen now fits the first screen of a 360 × 640 phone with the tabs, with nothing to scroll.
- "Skip rest" is now "Ready".
- **For people who already use the app the rest timer stays on.** The only difference is at zero: the app waits for Ready and no longer starts the next set by itself. New people start with the timer off.
- A cooldown that needs more stretches than usual to reach every trained muscle (a long session that trains nearly the whole body) uses holds of 15 or 20 seconds, so it stays within its minutes.

### Fixed
- **Band triceps push-down** was drawn with straight arms, seen from behind, and looked like a straight-arm pull for the back. It now shows bent elbows and the band coming from above in front.
- The Persian date no longer depends on the phone's own calendar support: it is worked out by the app, and checked day by day against the system calendar from 2000 to 2060.

### Figures
- All 134 exercise figures were looked at again next to the exercise's name, equipment and position, and are on a reviewed list (`approved` in `js/figure-data.js`). The app shows a posed figure only for an exercise on that list. An exercise with a new or unreviewed pose gets the neutral flat figure with its muscles, never the picture of another exercise.
- A check now fails if two exercises share one picture, unless the body position really is the same (the two suspension rows; pull-up and hang).

### Kept
- Everything stored by 4.2, 4.1, 4.0, 3.1 or 3.0.2 is unchanged after the upgrade. An untouched copy of the old data is kept on the phone.
- The update adds five settings with their defaults: rest timer (on for existing people), rest suggestions (on), the stretches of the last two cooldowns, and the last amount and the count of each extra.
- Version 4.2.0 can open data saved by 4.3, so a rollback is possible.
- Still private and offline: no account, no tracking, no notifications. One language at a time.
- The coach, the programme views, goals, targets, the day streak, small wins, profiles, PIN and backup codes work as in 4.2.

### Under the hood
- Two new files, about 22 KB together: `js/recover.js` (stretches, the rule that chooses them, the options for active rest) and `js/dates.js` (both calendars). The release adds 40 KB in all. Both files are saved for offline use.
- Stored-data format 5. How long each rest really lasted is kept with the set and, as an average, in the exercise's history. Nothing uses it yet.
- 314 new checks: 121 in a simulated browser (`tests/v43.js`), 188 in Chrome (`tests/v43.py`), including a real update from an installed 4.2.0 with a workout under way, and 5 for the figures. With the earlier ones, 763 simulated and 697 browser checks run on every change. The earlier checks were updated where this release changes behaviour on purpose (the tabs, the Next strip, the timer at zero).

### Known gaps
- Checked in desktop Chrome and a simulated browser, not on a real iPhone or Android phone.
- No trainer or physiotherapist has reviewed the stretches, the options for active rest or their suggested amounts. The figures were reviewed by Claude from pictures, not by a trainer.
- The stretches have a flat front-and-back figure with the target muscles lit, not a figure in the stretch position.
- A session that trains more than six muscle groups leaves less room for variety: reaching every muscle comes first, and at least one stretch changes from one such session to the next.
- The look of the app and its icons were not changed in this release.
- The new Farsi texts were written with Claude and checked only by the automated rules (no Latin letters, Persian digits). A native speaker has not read them.
- The pictures of the screens in the README still show 4.2.

## 4.2.0 · 2026-12-14 · Exercise figures

**Open the app:** https://shahin-execloud.github.io/iron-years/

### New
- **Every exercise in its position.** All 134 exercises now have a 3D figure that shows the position from two angles, with the equipment: weights, bands, suspension straps, pull-up bar, chairs, benches, walls and steps.
- **Trained muscles in red.** Main muscles are red and supporting muscles a lighter red on the posed figure, with the names in words underneath as before. The view that shows more of the main muscles comes first.
- The figures are on the exercise screen, the preview, the Next strip, Today's list, the library, the swap list and the progress tab, and they follow the deep blue, light and high-contrast looks.
- Some second views look up from floor level, to show muscles that face the floor, such as the chest in a push-up.
- People who already use the app are told once about the figures. Nobody is told twice: a person who has not yet closed the 4.1 card reads about the figures on that card.

### Improved
- **Done stays within reach on small phones.** On short screens the exercise screen is packed tighter, so the figure, the exercise name and Done fit on the first screen of a 360 × 640 phone. Before, Done was below the edge on phones shorter than about 740 px.
- Where Done still cannot fit (extra-large text, or a set with weight buttons), a new set opens scrolled just far enough to show it.
- On short screens the rest ring is smaller, so Skip rest is on the first screen.
- Figures in a list are drawn shortly before they scroll into view, where the browser supports it.

### Fixed
- Every new screen of a workout (the next set, a rest, the finish) now starts at its top. Before, it kept the scroll position of the screen before it.
- In the preview, a long word such as "equipment" no longer runs over the edge of its box.
- In the preview and the coach, the rest timer no longer covers the title on a narrow screen with large text.
- `figures.html` opens as its own page on a phone that has the app installed. The offline cache would have answered with the app.

### Unchanged
- Everything from 4.1: the setup, several goals, targets, the feedback after a set, the day streak and the small win.
- The flat front-and-back figure still shows today's muscles and the weekly body map.
- Nothing new is stored on the phone, and the data format stays 4. Data saved by 4.1.0 opens as it is; upgrades from 4.0.0, 3.1.0 and 3.0.2 work as they did in 4.1.
- Version 4.1.0 can open data saved by 4.2, so a rollback is possible.

### Under the hood
- The figures are drawn by the app from one short pose entry per exercise (`js/figure-data.js`). There are no image files; the two new files add about 88 KB and work offline.
- Adding a figure for a new exercise is one line. `figures.html` shows every figure and lets you try a new one; `docs/FIGURES.md` explains the format, for people and for an AI assistant.
- The figures were built on 4.0.0 on a branch first numbered 4.1.0. That number went to the release above, so the work was brought onto 4.1.0 and released as 4.2.0.
- 169 new checks: 21 for the figures themselves (`tests/figures.js`), 49 in a simulated browser (`tests/v42.js`) and 99 in Chrome (`tests/v42.py`), including a real update from an installed 4.1.0. With the earlier ones, 636 simulated and 505 browser checks run on every change.

### Known gaps
- The figures were checked by eye and in desktop Chrome, not on a real iPhone or Android phone.
- On a slow phone a large figure may take about half a second to appear the first time it is shown, and the very first one about a second (measured in Chrome slowed down four to six times). The screen itself appears at once, and a figure that was shown before appears at once too.
- No trainer has reviewed the poses. The muscle map is unchanged from 4.0 and has not been reviewed by a trainer either.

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
