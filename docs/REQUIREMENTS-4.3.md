# Iron Years: requirements for version 4.3

Release 4.3.0 makes six changes, all taken from using version 4.2: a cooldown that follows the workout, exercise figures that are reviewed, one focus per screen, a rest timer that is a choice, suggestions for active rest, and dates in both calendars. Everything a person stored in 4.2 is kept.

The automated checks in `tests/v43.js`, `tests/v43.py` and `tests/figures.js` are named after the IDs in this document. Earlier releases are defined in their own requirements documents; their rules still apply unless this one changes them.

## What 4.3 changes

| # | Change | Problem it fixes |
| --- | --- | --- |
| 1 | Workout-aware cooldown | The cooldown was the same whatever muscle groups were trained that day. |
| 2 | Accurate exercise figures | Some figures read as a different exercise, for example a triceps exercise that looked like a back exercise. |
| 3 | One focus per screen | Each page carried too much detail and felt overwhelming. |
| 4 | Optional rest timer | The timer was skipped most of the time: rests ran longer than it allowed, or the rest was spent doing something else. |
| 5 | Active rest suggestions | There was no guidance on useful strength work between exercises, such as a plank or a bar hang, and no way to record it. |
| 6 | Persian and Gregorian dates | Dates showed in one calendar only. |

Out of scope: the offline coach, the programme views, the setup questions and the look of the app and its icons. They are touched only where a screen is reorganised.

Two standing constraints apply to everything below. People who already installed the app keep their setup answers and progress. Each person uses the app in Farsi or in English, never a mix.

## User stories

Each story has acceptance criteria that can be tested on a phone without a network connection.

### Cooldown

**US-01. Cooldown matches today's workout.** As someone finishing a session, I want the cooldown to stretch the muscles I just trained, so that it is useful and not a routine I skip.

- After a leg session the cooldown targets hips, hamstrings, quads and calves, and contains no chest or triceps stretch.
- Every muscle group trained as a primary mover that day has at least one stretch in the cooldown.
- A full-body session gets a cooldown that covers each trained group once, within the usual cooldown length.

**US-02. Cooldown does not repeat.** As a regular user, I want the stretches to vary between sessions, so that the cooldown does not feel the same every day.

- Two sessions in a row that train the same muscle groups share no more than half of their stretches, where the stretch library allows it.
- Each stretch states which muscle it is for, in the person's language.

### Exercise figures

**US-03. The figure shows the right exercise.** As someone learning a movement, I want the figure to show the exercise named on the screen, so that I copy the correct position.

- Every exercise in the library has a figure reviewed against its name, equipment and body position.
- No figure is shared between two exercises unless the body position is identical.
- An exercise with no approved figure shows a neutral placeholder, never a figure of a different exercise.

**US-04. Worked muscles are red.** As a user, I want the muscles the exercise works shown in red on the figure, so that I know where I should feel it.

- Primary muscles are solid red and secondary muscles are a lighter red.
- The red areas match the muscle list stored for that exercise.
- The highlighting reads clearly on the dark blue figure at arm's length.

### Screens

**US-05. One thing per screen during a workout.** As someone mid-workout, I want the screen to show only the current move, so that I can take it in at a glance.

- The exercise screen shows the exercise name, the figure, sets and reps, and one main button. Nothing else is visible without a tap.
- The screen needs no scrolling on a small phone.

**US-06. Detail is one tap away.** As a user who wants more, I want instructions, tips and history behind clearly labelled tabs, so that the detail is there without crowding the screen.

- Secondary content sits behind no more than three tabs or sections, each labelled with a word, not only an icon.
- Returning from a tab lands back on the same exercise and set.

### Rest and timer

**US-07. Move on when ready.** As someone who rests at my own pace, I want a Ready button, so that I start the next set when my breathing has settled and not when a timer says so.

- The rest screen always shows a Ready button that starts the next set.
- Nothing forces a wait, and nothing moves on without the person tapping.
- The actual rest time is recorded quietly for later use.

**US-08. The timer is optional.** As a user, I want to turn the rest timer on or off, so that it is there only if I use it.

- A setting switches the timer on or off, and it can be changed from the rest screen.
- With the timer on, reaching zero gives a gentle cue and does not move to the next set.
- New installs start with the timer off. Existing users keep it on until they change it.

**US-09. Suggestions for active rest.** As someone who likes to stay busy between exercises, I want the app to suggest a strength-building option, such as a plank or a bar hang, so that my rest adds something.

- Between exercises the rest screen offers one to three options, each with a suggested hold time or count.
- No suggestion works the main muscles or grip that the next exercise needs. A bar hang is not offered before pull-ups.
- Suggestions use only equipment the person said they have.
- Resting with no extra is always an equal choice, and suggestions can be switched off.

**US-10. Extras count.** As a user, I want to log the plank or hang I did during a rest, so that it shows in my progress.

- An extra is logged in at most two taps, with its duration or count.
- Logged extras appear in the session summary and in history.

### Dates

**US-11. Both calendars.** As a user, I want every date shown in the Persian solar calendar and the Gregorian calendar, so that I can read it either way.

- Every date in the app shows both calendars.
- In Farsi the Persian date comes first, with Persian digits and month names. In English the Gregorian date comes first.
- Both dates are correct across Nowruz, the Gregorian new year and leap years.

### Updating

**US-12. Nothing is lost on update.** As an existing user, I want the new version to keep my setup answers, plan and history, so that I carry on where I left off.

- After the update the person is not asked the setup questions again.
- Past sessions still show in history, now with both dates.

## Functional requirements

| ID | Requirement | Story |
| --- | --- | --- |
| FR-01 | Every exercise records its primary and secondary muscle groups. | US-01, US-04 |
| FR-02 | Every cooldown stretch records the muscle groups it targets, its hold time and any equipment it needs. | US-01 |
| FR-03 | The app builds each cooldown from the muscle groups trained in that day's session, primary muscles first. | US-01 |
| FR-04 | The cooldown covers every primary group trained, within a fixed number of stretches. | US-01 |
| FR-05 | When choosing between stretches for the same group, the app prefers ones not used in the last two sessions. | US-02 |
| FR-06 | Each stretch shows its target muscle and a figure, in the person's language. | US-02 |
| FR-07 | Every exercise has its own figure, reviewed and marked approved against the exercise name, equipment and position. | US-03 |
| FR-08 | An exercise without an approved figure shows a neutral placeholder. | US-03 |
| FR-09 | Figures highlight primary muscles in solid red and secondary muscles in lighter red, driven by the exercise's stored muscle list. | US-04 |
| FR-10 | The exercise screen shows only the name, figure, sets and reps, and one main action. | US-05 |
| FR-11 | Instructions, tips and history are reached through labelled tabs or sections, and returning keeps the current exercise and set. | US-06 |
| FR-12 | The rest screen shows a Ready button that starts the next set at any time. | US-07 |
| FR-13 | The app records the actual rest time between sets. | US-07 |
| FR-14 | A setting turns the rest timer on or off, and the rest screen offers the same switch. | US-08 |
| FR-15 | With the timer on, reaching zero gives a sound or vibration cue and does not advance. | US-08 |
| FR-16 | Every active-rest option records the muscles and grip it loads, its equipment and a suggested hold or count. | US-09 |
| FR-17 | Between exercises the rest screen suggests one to three active-rest options that do not load the next exercise's primary muscles or grip, and that fit the person's equipment. | US-09 |
| FR-18 | A setting turns active-rest suggestions on or off. | US-09 |
| FR-19 | The person can log an active-rest extra with its duration or count in at most two taps. | US-10 |
| FR-20 | Logged extras appear in the session summary and in history. | US-10 |
| FR-21 | Every date shows in both the Persian solar and Gregorian calendars, Persian first in Farsi and Gregorian first in English, with digits and month names in the person's language. | US-11 |
| FR-22 | Updating keeps setup answers, plan, history and settings, and adds the new settings with their defaults. | US-12 |

## Quality rules

These were not written before the build. They are the rules the release was built and checked against, in line with the earlier releases.

| Rule | Check |
| --- | --- |
| Offline: the two new files are saved with the app, and every new screen works with no internet. | `v43.js`, `v43.py` |
| One language: no Latin letters or Western digits on a Farsi screen, no Persian text on an English one, on every new screen. | `v43.js`, `v43.py` |
| Touch: every new button is at least 44 px high and wide. | `v43.py` |
| Small phones: on 360 × 640, 375 × 667 and 360 × 740 the figure, the name, Done and the tabs are on the first screen, and so are the done banner and Ready on the rest screen. | `v43.py` |
| Large text: at 320 px with extra-large text and big buttons nothing sticks out sideways, and the word on each tab fits. | `v43.py` |
| Contrast: the new texts reach at least 4.5 to 1 in all three looks. | `v43.py` |
| Design values: the new styles use only named design values. | `v43.js` |
| Size: the release adds less than 45 KB. | `v43.js` |
| Rollback: version 4.2.0 opens data saved by 4.3. | `v43.js` (with `IRON_YEARS_PREV42`) |
| Health: a suggestion or a stretch that the person's health answers or sore areas rule out is never offered. | `v43.js` |

## Decisions made by default

These were not specified, so a default was built. Each can be changed.

| Decision | Built in 4.3 | Alternative |
| --- | --- | --- |
| Where the Next strip goes | On the rest screen (and the warm-up, finisher and cooldown screens), not on the exercise screen | Keep a slim line under the tabs |
| The three tabs | How, Adjust, History | Other groupings |
| The repetitions on the exercise screen | The target range and the stepper both stay, so the real number can be recorded before Done | Move the stepper behind Adjust |
| When suggestions appear | Between two exercises only, not between sets of one exercise | Also between sets |
| How an extra is logged | One tap logs the suggested amount; − and + correct it | A timer for the hold |
| Suggested amounts | Three levels by experience; after that, the last amount the person logged | Progressive targets |
| The figure of a stretch | The flat front-and-back figure with the target muscles lit | A posed figure for each stretch |
| Cooldown length | 3, 4 or 5 stretches by minutes; up to 3 more, with shorter holds, if a trained muscle would be left out | A fixed number |
| The neutral placeholder | The flat figure with the exercise's muscles | An empty box |
| The second calendar | In brackets after the first, quieter | Two lines |
| The recorded rest time | Stored; not shown or used yet | Use it to suggest rests |

## How the cooldown is chosen

1. The muscle groups of the session are collected from its exercises: main muscles (weighted by sets), then supporting ones. Once sets are logged, only the exercises really done count.
2. Stretches that a sore area rules out are removed.
3. One stretch at a time is picked: the one that reaches the most muscles still waiting, less a penalty if it was used in the last session or the one before.
4. If avoiding recent stretches leaves a main muscle out, the choice is made again with less weight on variety, then with none, then by searching for the smallest set that reaches every main muscle.
5. If there is room left, a second stretch is added for the most-worked muscles.
6. The list is ordered from the upper body down, and starts with one minute of slow breathing.
7. From the moment the cooldown is shown in a workout it stays as it is; when the workout is finished it is remembered for next time.

## How a rest suggestion is chosen

An option is left out if it is the exercise just done or the next one, if the person's health answers rule it out, if the equipment is missing, if its main muscles are main muscles of the next exercise, or if it uses the grip and the next exercise needs the grip. While a doctor's clearance is pending only steadying holds remain. Of what is left, options that rest the muscles just worked come first, then the ones the person has logged before; no two options for the same muscle are shown while another kind is available.
