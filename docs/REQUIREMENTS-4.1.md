# Iron Years: requirements for version 4.1

Release 4.1.0 makes setup lighter, lets a person combine goals, widens the targets for every level, rewards each finished set, and adds a gentle daily habit. It also corrects Farsi wording that was translated word for word. Everything a person stored in 4.0 is kept.

The automated checks in `tests/v41.js` and `tests/v41.py` are named after the IDs in this document. Releases 3.1 and 4.0 are defined in a separate requirements document; their rules still apply unless this one changes them.

## What 4.1 changes

| Area | In 4.0 | In 4.1 |
| --- | --- | --- |
| Health questions | 8 questions and their text on one long screen | One question per screen, two large buttons, a counter |
| Goals | One goal only | Up to three goals; the first one leads the plan |
| Targets | 12 fixed targets, at most 2, one fixed number (20 push-ups) | 25 targets from starter to expert, at most 3, numbers you set yourself |
| Finishing a set | The screen changes to the rest timer | A tick, a burst, a short sound, set pips and praise |
| Coming back daily | A weekly streak only | A day streak that forgives one day a week, and a small win for rest days |
| Farsi | Some phrases translated word for word | Reviewed against a glossary; an automated check keeps the fixes |

## Assumptions

- **A1. Still private and offline.** No account, no tracking, no notifications. Nothing leaves the phone.
- **A2. Still pre-written.** New texts (questions, targets, small wins) ship inside the app in English and Farsi.
- **A3. Existing features stay.** Programme views, the coach, the anatomy figure, profiles, PIN and backup codes keep working as in 4.0.
- **A4. The exercise page keeps its controls.** The same buttons stay in the same order. Only the feedback after a tap changes.
- **A5. Nobody is asked twice.** A person who already finished setup keeps every answer. New choices are offered, never forced.

## Decisions made by default

These were not specified in the request, so the proposed default was built. Each can be changed.

| Decision | Built in 4.1 | Alternative |
| --- | --- | --- |
| How many goals | Up to three; the first pick is the main goal | No limit, or equal weight for all goals |
| How many targets | Up to three at a time | Two as before, or no limit |
| What counts for the day streak | A finished workout, a logged activity or a small win | Workouts only |
| Missed days | One missed day in a week (Monday to Sunday) does not break the streak | No forgiveness, or two days |
| Top bar | The flame shows the day streak; the weekly streak is on Progress | Keep the weekly streak in the top bar |
| Word for milestones | "Targets" in English and «هدف‌ها» in Farsi; goals are «اولویت‌ها» | Keep "Goals" for both |
| Short plans with the goal "Sporty and powerful" | 20- and 30-minute plans now include the power move (4.0 left it out) | Leave as in 4.0 |

## Out of scope

- Reminders and notifications. A website cannot send them reliably on iPhone, and they would change the privacy promise.
- A live AI coach, accounts and sync between phones.
- Targets on body weight or waist. The tests stay; such targets need a health review first.
- The 3D exercise figures that were drafted separately. They are not in the repository.
- A native-speaker review of every Farsi exercise name and coach step. The list to check is in `docs/FARSI.md`.

## User stories

### Setup questions

**US-301 · Must · One health question at a time**

As a person setting up the app, I want each health question on its own screen, so that I can read it calmly and answer with one tap.

- Each of the 8 health questions has its own screen: the question in large text and two large buttons, Yes and No.
- One tap answers and moves on. Back returns to the previous question with my answer still shown.
- A counter shows where I am, for example "Question 3 of 8".
- A question that needs it has one short line of help in plain words.
- The questions keep the meaning of the PAR-Q+ readiness questions. The screen says it is not a medical assessment.
- The follow-up screen about conditions appears only when I answered Yes to something.

**US-302 · Must · Several goals at once**

As a person with more than one aim, I want to pick up to three goals, so that my plan fits the combination.

- I can pick one, two or three goals. A fourth pick is refused with a short message; nothing is dropped silently.
- The first goal I pick is the main one and is marked "Main". One tap makes another goal the main one.
- For each goal I picked, one line says what it adds to my plan.
- The plan really changes with the combination, as set out in "How goals combine".
- A plan with one goal is the same as in 4.0, apart from the one listed correction.
- My goals show on the "plan is ready" screen and under Me. I can change them at any time.

**US-303 · Must · Targets for every level**

As a beginner or an expert, I want targets that fit my level, so that there is always something worth aiming for.

- There are at least 24 targets in four groups: everyday life, strength skills, my numbers, and habit.
- The first view suggests up to six that fit my experience, goals, equipment and health answers.
- A very experienced person is offered expert targets, such as a one-arm push-up, a full Nordic curl or a handstand push-up.
- A target I have already reached is not suggested.
- A target is never offered when my equipment or my health answers rule its exercise out.
- Each skill target shows a level word: Starter, Intermediate, Advanced or Expert.
- I can hold up to three targets at a time. A fourth pick is refused with a short message.

**US-304 · Must · My own number**

As a person who already does 20 push-ups, I want to set my own number, so that the target stretches me.

- Targets with a number have minus and plus buttons, for example 5 to 100 push-ups.
- The starting number fits my experience and my best logged test.
- Progress shows as a bar and in words on Today and on Progress.
- When I reach a target the app celebrates, keeps the achievement, and offers one tap to go further.
- Points earned for a reached target are never taken away when I raise the number.

**US-305 · Should · A lighter setup**

As an older or busy person, I want short screens with clear choices, so that setup does not feel like a form.

- Each screen holds one idea: a short heading, at most one helper line of 16 words or fewer, and the choices.
- Every choice of experience, equipment, goal, target and coach has an icon and a word.
- A progress bar with the chapter name replaces "Step 3 of 12": About you, Your health, Your training, Your coach.
- Changing my goals no longer clears the targets I had chosen.

### The feeling of achievement

**US-306 · Must · A Done button that feels like a win**

As a person who just finished a set, I want the app to mark the moment, so that I feel I achieved something.

- Tapping Done gives a small burst at the button, a short rising sound and a short vibration, each only when its setting is on.
- The next screen shows a tick, the words "Set 2 of 3 done", a row of set pips and the coach's praise.
- The last set of an exercise gets a bigger moment: "Exercise complete!".
- With animations off, or when the phone asks for reduced motion, nothing moves; the tick and the words still show.
- The exercise page keeps the same controls in the same order. Timers and logged values behave exactly as in 4.0.

**US-307 · Should · Buttons that respond**

As a person tapping a button, I want it to react under my finger, so that I know the tap landed.

- Every button shrinks slightly and darkens while pressed.
- A chosen option shows a tick; chosen goals show their order.
- A status message never blocks the button underneath it.

**US-308 · Should · A finish screen worth finishing for**

As a person who completed a workout, I want a clear summary of what I earned, so that I want to come back.

- The screen shows sets, minutes and points, my day streak with this week's days, and any new level, record, badge or reached target.
- It names the next workout and keeps the Share button.

### The daily habit

**US-309 · Should · A day streak that forgives**

As a person building a habit, I want a streak that counts every active day, so that I have a reason to open the app daily.

- A day counts when I finish a workout, log an activity or do the small win.
- Today shows my streak, my best streak and this week's seven days as dots. The Start button stays on the first screen.
- One missed day in a week does not break the streak. A second one does.
- A day that is not over yet never counts as missed.
- The wording is never blaming. After a break the app says a new streak starts today.

**US-310 · Should · A small win on any day**

As a person on a rest day, I want one tiny thing to do, so that I keep moving without overtraining.

- Until today counts, Today offers one task of one to ten minutes, such as a balance hold or a short walk. Most take three minutes or less.
- On a rest day the task sits above the next workout. On a workout day it sits below it.
- Tasks respect my health answers and sore joints. On the gentle plan only gentle tasks appear.
- "Another idea" swaps the task. Done gives 15 points, once a day.
- A walking task also adds to my active minutes; a balance task also counts as a balance day.
- The Today heading says "Next workout" instead of "Today's workout" on a rest day or after training.

**US-311 · Could · Badges that stay earned**

As a person who earned a badge, I want to keep it, so that a break does not erase my history.

- A badge that was earned stays earned. In 4.0 the streak badges disappeared when the streak ended.
- Three new badges: a 7-day streak, a 30-day streak and ten small wins.

### Language and a safe update

**US-312 · Must · Farsi that reads naturally**

As a Farsi speaker, I want wording a native speaker would use, so that nothing sounds machine-translated.

- Every Farsi screen text is reviewed against the glossary in `docs/FARSI.md`.
- The word-for-word phrases listed there are replaced.
- An automated check fails if one of those phrases comes back.
- Greetings match the time of day.
- Farsi screens still show no Latin letters and use Persian digits.

**US-313 · Must · The update keeps everything I entered**

As a person who already uses the app, I want 4.1 to arrive by itself, so that I keep my answers and progress.

- The update arrives without reinstalling. No setup question is asked again.
- My stored goal becomes the first of my goals. Targets, progress, points, PIN, language, look and voice are unchanged.
- An untouched copy of my data is kept on the phone before the upgrade.
- Version 4.0 can still open data saved by 4.1, so a rollback is possible.
- Backup codes made in 3.0.2, 3.1 and 4.0 still restore.

**US-314 · Could · Tell me what is new**

As an existing user, I want a short note after the update, so that I find the new choices.

- A card appears once, in my language, and names the three changes.
- One button opens the goals screen so I can add goals. Another closes the card for good.

## Functional requirements

| ID | Requirement | Stories |
| --- | --- | --- |
| FR-301 | **Health pages.** The health step shows one question per page with Yes and No. The eight answer keys and where they are stored do not change. | US-301 |
| FR-302 | **Moving through the questions.** An answer moves to the next page after a short pause. Back returns to the previous question. Next is disabled until the current question is answered. | US-301 |
| FR-303 | **List of goals.** A person has an ordered list of one to three goals. The single stored goal always equals the first of the list, so earlier versions can still read it. If an earlier version changed the single goal, that goal leads the list again. | US-302, US-313 |
| FR-304 | **Blending.** The plan engine applies the main goal in full and each extra goal in a lighter form, as in "How goals combine". | US-302 |
| FR-305 | **Say what each goal adds.** The goals screen and the Me tab show one line per chosen goal that matches what the engine does. | US-302 |
| FR-306 | **Target catalogue.** 25 targets, each with a group, a level range, the goals it suits and how it is measured. | US-303 |
| FR-307 | **Suggestions.** The first view lists the chosen targets, then up to six suggestions: within one level of the person, possible with their equipment and health answers, less than 90% reached, main goal first, at least one habit target. | US-303 |
| FR-308 | **Numbers.** A numeric target has a range and a step. The chosen number is stored per person. The first number comes from experience and the best logged test. | US-304 |
| FR-309 | **Reached targets.** Reaching a target is recorded together with its number. "Go further" raises the number, or starts a new round, without removing earlier achievements. | US-304 |
| FR-310 | **New measures.** Two new tests (squats in a row, hang from a bar) and two new kinds of target (finish N workouts, an N-day streak). | US-303 |
| FR-311 | **Setup pages.** A progress bar with four chapter names; helper lines of 16 words or fewer; an icon above every heading, on every health question and on every choice of experience, equipment, goal, target and coach. | US-305 |
| FR-312 | **Set feedback.** After a set is logged the app gives a burst, a sound and a vibration according to the settings, and the rest screen shows the tick, the set count, the pips and the praise. A set that ends by its own timer stays quiet. | US-306 |
| FR-313 | **Press states.** All buttons, chips, option cards and toggles have a pressed state. | US-307 |
| FR-314 | **Finish screen.** Adds the day streak and the week dots to the existing summary. | US-308 |
| FR-315 | **Day streak.** Counts active days back from today, or from yesterday while today is still open. It forgives one inactive day per week (Monday to Sunday). The longest streak is stored. | US-309 |
| FR-316 | **Day strip.** Today starts with the streak, the best streak, seven day dots and one line of status. The top bar shows the day streak. | US-309 |
| FR-317 | **Small wins.** At least 12 tasks of one to ten minutes with no equipment. Tasks that load a sore area are left out; on the gentle plan only tasks marked gentle are offered. The task of the day depends on the date. | US-310 |
| FR-318 | **Doing a small win.** One per day, 15 points. Walking and balance tasks are also written to the activity log. | US-310 |
| FR-319 | **Heading by kind of day.** Today says "Today's workout" on a planned day and "Next workout" on a rest day or after training. Starting a workout stays possible on any day. | US-310 |
| FR-320 | **Badges.** Earned badges are stored with their date. Three new badges. | US-311 |
| FR-321 | **Farsi.** The glossary and the list of replaced phrases are kept in `docs/FARSI.md`. A check fails when a replaced phrase appears in any text file of the app. | US-312 |
| FR-322 | **Data format 4.** One upgrade step adds: the list of goals, target numbers, target start marks, the small-win log, earned badges and the best streak. It changes and removes nothing. | US-313 |
| FR-323 | **What is new.** A one-time card for people who upgrade; a person who starts with 4.1 does not see it. | US-314 |
| FR-324 | **Version.** The app and the offline cache both carry 4.1.0; the new file is in the offline list. | US-313 |

## Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-31 | **Touch size.** Every new control is at least 50 px high, 62 px with "Big and easy" buttons. Yes and No are at least 64 px high. No chip, small button or colour dot is under 44 px (some were 40 px in 4.0). |
| NFR-32 | **Motion.** Every new animation is off when animations are switched off or the phone asks for reduced motion. No animation lasts longer than one second, and nothing flashes. |
| NFR-33 | **Screen readers.** A new question is announced when its page opens. Set feedback and the small win are announced politely. Progress bars carry their value. |
| NFR-34 | **Contrast.** New text and symbols use the existing named colours, which meet 4.5:1 in the navy and light looks. |
| NFR-35 | **One language.** No screen mixes English and Farsi. Farsi uses Persian digits and right-to-left layout. |
| NFR-36 | **Private and offline.** The new features send nothing over the network and work in flight mode. |
| NFR-37 | **Data safety.** The upgrade from 4.0, 3.1 and 3.0.2 keeps every stored value. Version 4.0 opens data saved by 4.1. |
| NFR-38 | **Healthy habit.** No notifications, no countdown pressure, no blaming words, nothing to buy. The streak can always be restarted. |
| NFR-39 | **Proof.** Every story has automated checks named after it. All earlier checks still pass. The browser journeys end with no JavaScript error. |
| NFR-40 | **Size.** The release adds less than 60 KB to the app, so the first download stays quick. |

## How goals combine

The main goal shapes the whole plan; each extra goal adds a lighter version of its own effect. Safety rules always win: age 60 or over, health answers and the gentle plan still lower the effort whatever the goals are.

| Goal | As the main goal | As an extra goal |
| --- | --- | --- |
| Stay strong and independent | Balance practice in every session, a daily-life circuit as the finisher, more repetitions kept in reserve | Balance practice in every session |
| Health and long life | More repetitions kept in reserve on every exercise | More in reserve on the second pair and the extras |
| Build muscle | Sets in the muscle-building range, and the weekly target of about 10 hard sets per muscle | Protects one pair of exercises: under "Get stronger" the second pair keeps its muscle-building repetitions; under "Lose fat" the first pair keeps its full rest; under a gentle main goal the first pair keeps its normal effort |
| Get stronger | First and second pair: 2 to 3 fewer repetitions and 30 seconds more rest | First pair only: fewer repetitions and 15 seconds more rest |
| Lose fat and get fit | Rests 25% shorter, and a finisher in every session, short ones included | Rests 15% shorter on the second pair and the extras; a finisher in 30-minute sessions |
| Sporty and powerful | One more set of the power move; the power move is also added to 20- and 30-minute sessions | The power move is also added to 30-minute sessions |
| Move well without pain | 2 minutes more warm-up, 3 minutes more cool-down, balance practice, more repetitions kept in reserve | 2 minutes more cool-down, and balance practice |

One correction to 4.0: a 20- or 30-minute plan with the goal "Sporty and powerful" had no power move at all. In 4.1 it has one. `tests/fixtures/plans-v4.0.0.json` holds a fingerprint of 140 plans built by 4.0; the checks prove that every other plan with one goal is unchanged.

No combination of goals runs more than 5 minutes over the session length a person chose.

## Target catalogue

The 25 targets, with the level they are first suggested at. Thirteen are new in 4.1. A person sets the number wherever a range is given.

| Target | Group | Suggested from | Measured by | New |
| --- | --- | --- | --- | --- |
| Get down to the floor and back up | Everyday life | Starter | Reaching that step on the balance ladder | |
| Strong legs: chair stands for your age | Everyday life | Starter | 30-second chair test | |
| Stand on one leg for 10 to 60 seconds | Everyday life | Starter | One-leg stand test | Number |
| Climb stairs with ease | Everyday life | Starter | Step-up on the ladder, plus active minutes | |
| Carry shopping with ease | Everyday life | Starter | Third step of the carry ladder | |
| Your first full push-up | Strength skills | Starter | Push-up on the ladder | |
| Your first pull-up | Strength skills | Starter | Pull-up on the ladder (needs a bar) | |
| A Turkish get-up | Strength skills | Intermediate | Carry ladder (needs a weight) | Yes |
| A single-leg squat | Strength skills | Intermediate | Squat ladder | |
| A clap push-up | Strength skills | Advanced | Upper-body speed ladder | Yes |
| A kettlebell snatch | Strength skills | Advanced | Kettlebell power ladder | Yes |
| A handstand push-up against the wall | Strength skills | Advanced | Overhead push ladder | |
| A one-arm push-up with the hand raised | Strength skills | Advanced | Top of the push ladder | Yes |
| A full Nordic curl | Strength skills | Advanced | Top of the back-of-thigh ladder | Yes |
| A leg-raise hold on handles | Strength skills | Advanced | Top of the core ladder | Yes |
| A one-arm pull-up, lowering slowly | Strength skills | Expert | Top of the pull ladder (needs a bar) | Yes |
| 5 to 100 push-ups in a row | My numbers | Intermediate | Push-up test | Number |
| 3 to 30 pull-ups in a row | My numbers | Intermediate | Pull-up test (needs a bar) | Yes |
| Hold a plank for 30 to 300 seconds | My numbers | Starter | Plank test | Yes |
| 10 to 100 squats in a row | My numbers | Starter | Squat test (new) | Yes |
| Hang from a bar for 10 to 120 seconds | My numbers | Intermediate | Hang test (new, needs a bar) | Yes |
| Train for 4 to 52 weeks in a row | Habit | Starter | Weekly streak | Number |
| 60 to 300 active minutes a week | Habit | Starter | Activity log | Number |
| Finish 4 to 100 workouts | Habit | Starter | Workouts since the target was set | Yes |
| A 7 to 98 day streak | Habit | Starter | Day streak | Yes |

Starting numbers by experience (new, a little, experienced, very experienced): push-ups 10, 20, 30, 50; pull-ups 3, 5, 10, 15; plank 30, 60, 120, 180 seconds; squats 20, 30, 50, 80; hang 15, 30, 60, 90 seconds; day streak 7, 14, 21, 28. "Finish N workouts" starts at four weeks of the person's own plan. A best test result within 10% of the starting number raises it by a quarter.

While a doctor's clearance is pending, only everyday and habit targets are suggested.

## Test plan and release checklist

- New checks named after US-301 to US-314 pass in the simulated browser (`tests/v41.js`).
- New checks pass in Chrome on a phone-sized screen, in English and Farsi, and on a 320 px screen with extra-large text (`tests/v41.py`).
- All earlier checks still pass: `run.js`, `v4.js`, `suite.py`, `views.py`, `devices.py`.
- Every combination of one, two and three goals (259) builds a valid plan for 20 to 75 minutes and 2 to 5 sessions a week.
- A plan with one goal equals the 4.0 plan, except the listed correction.
- Data saved by 4.0.0, 3.1.0 and 3.0.2 upgrades with every stored value kept.
- Version 4.0.0 opens data saved by 4.1.0.
- No Farsi screen shows Latin letters or Western digits; no English screen shows Persian text.
- The version is 4.1.0 in the app and in the offline cache, and `CHANGELOG.md` has its section.
- GitHub runs the checks on the branch and on `main`, then tags `v4.1.0`.

Not covered by this release, as before: a test on a real iPhone and Android phone, and a review of the health wording by a qualified person.
