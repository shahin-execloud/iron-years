# Artwork

All artwork in Iron Years is original and was drawn for this project. Nothing is copied from another app, an anatomy atlas or an icon library.

| Artwork | Where it lives | How it was made | Licence |
| --- | --- | --- | --- |
| Anatomy figure, front and back, with 15 muscle groups | `js/anatomy.js` (shapes), `tools/make-anatomy.js` (the hand-placed points the shapes come from) | Drawn as vector shapes from points placed by hand for this project. One stylised, neutral figure; it is a diagram, not a medical illustration. | MIT, the same as the project (see `LICENSE`) |
| Icons | `js/icons.js` | Drawn as vector paths for this project. | MIT |
| Kettlebell mark and app icons | `js/app.js` (`KBMARK`), `icons/` | Drawn for this project. | MIT |

The font is Vazirmatn (SIL Open Font License 1.1), bundled in `fonts/` so the app works offline.

To change the figure, edit the point lists in `tools/make-anatomy.js` and run `node tools/make-anatomy.js`. The muscles each exercise works are listed in `js/muscles.js`.
