# Iron Years: requirements for version 4.4

Release 4.4.0 changes the look of the app in three ways, all asked for after using version 4.3: sections that are easy to tell apart, a picture of its own for every button and section, and better use of images, backgrounds and buttons. Everything a person stored in 4.3 is kept, and nothing new is stored.

The look was reviewed as a design prototype before it was built. The automated checks in `tests/v44.js` and `tests/v44.py` are named after the IDs in this document. The numbering continues from `docs/REQUIREMENTS-4.3.md` (US-01 to US-12, FR-01 to FR-22); the rules of earlier releases still apply unless this one changes them.

## What 4.4 changes

| # | Change | Problem it fixes |
| --- | --- | --- |
| 7 | Distinct sections | The sections of the app looked alike and were hard to tell apart. |
| 8 | A unique picture for every button and section | Buttons and sections did not each have a picture of their own, so they could not be recognised by it. |
| 9 | Backgrounds, imagery and engaging buttons | Screens were plain: flat backgrounds, little use of images, and buttons that did not invite a tap. |

Out of scope: the plans, the coach, the exercise figures, the rest screen and all wording other than the one-time card about this release.

Standing constraints: people who already installed the app keep their setup answers and progress. Each person uses the app in Farsi or in English, never a mix. Red is only for muscles. The app works without a network connection.

## User stories

**US-13. Sections are easy to tell apart.** As a user, I want each section of the app to look clearly different, so that I know where I am at a glance.

- Each main section has its own accent colour, picture and heading, used on its tab, its heading and its cards.
- A person can name the section they are in without reading any text.
- No section uses red, which stays for muscles. The section colours work in all three looks.

**US-14. Every button and section has its own picture.** As a user, I want each button and section to have a picture of its own, so that I recognise it before I read it.

- No two different actions or sections share a picture.
- The same action has the same picture on every screen.
- Every picture sits next to a word in the person's language.

**US-15. Backgrounds and images.** As a user, I want backgrounds and images that fit each section, so that the app feels engaging and not plain.

- Each main section has its own background artwork.
- Text over artwork stays readable at arm's length. The high-contrast look keeps plain backgrounds.
- The workout screen keeps a quiet background, so the current move stays the focus.
- All artwork ships inside the app and shows without a network connection.

**US-16. Buttons that invite a tap.** As a user, I want the main buttons to stand out and respond when pressed, so that using the app feels good.

- The main button on each screen is the most prominent thing on it and carries a picture and a word.
- Pressing a button gives a visible response, and respects the reduced-motion setting.

## Functional requirements

| ID | Requirement | Story |
| --- | --- | --- |
| FR-23 | Each main section has its own accent colour, picture and heading style, used on its tab, its heading and its cards. | US-13 |
| FR-24 | Section colours are defined for each of the three looks and never use red. | US-13 |
| FR-25 | Every section and every button has a picture that no other section or action uses, and an action keeps its picture on every screen. | US-14 |
| FR-26 | Every picture is shown with a word label in the person's language. | US-14 |
| FR-27 | Each main section has its own background artwork, and text over it keeps the contrast needed to read at arm's length. | US-15 |
| FR-28 | All artwork ships inside the app and works offline. The high-contrast look uses plain backgrounds. | US-15 |
| FR-29 | The workout screen keeps a quiet background behind the exercise. | US-05, US-15 |
| FR-30 | The main button on each screen carries a picture and a word, stands out from the rest of the screen, and gives a press effect that respects the reduced-motion setting. | US-16 |

## Design decisions

These were made while building. Each can be changed.

| Decision | Choice | Why |
| --- | --- | --- |
| Section colours (deep blue look) | Today blue `#6fd0ff`, Progress green `#46e0ae`, Learn violet `#b79bff`, Me gold `#ffcf5a` | As in the reviewed prototype. Each is at least 25 degrees of hue from the others, none is red, and dark ink on each reads at 4.5 to 1 or better. |
| Section colours (light look) | Darker forms of the same four, for white surfaces | White ink on each reads at 4.5 to 1 or better. |
| Section colours (high contrast) | Yellow, green, violet, light blue on black | Me is light blue there, because yellow is already the accent of that look. |
| Artwork | Line drawings in the app, not photographs | No download, works offline, matches the figures. Photographs were not chosen by the owner and would add size. |
| Where the artwork is | Behind the heading of each section and on the level card of Progress | Today's workout card already carries the body map; a second picture there would compete with it. |
| The heading | The top bar became the heading; the name, level and points moved out of it | One place says where you are. The level and the points are on Progress and Me. |
| Week and Month | The colour of Today, their own name | They are views of the Today section. |
| Done | Green | It is told apart from the blue button that starts or continues. |
| Shared pictures | Buttons that do the same thing in different places share a picture (close, start, hear it, add, one step back) | "The same action has the same picture on every screen." The table of which button uses which picture is in `tests/v44.js`. |

## Non-functional requirements

- The release adds less than 20 KB to the installed app.
- The colours of the screens still come only from `css/tokens.css`.
- Every control a finger has to hit stays at least 44 px.
- The heading and the tabs fit a 320 px screen with extra-large text.
- The update changes no stored value. Version 4.3.0 can open data saved by 4.4.

## Not done in this release

- No photographs.
- No setting to switch the artwork off (the high-contrast look has none).
- The pictures have not been tried with five new users (still open from US-208).
- The posters still show the 3.x colours.
