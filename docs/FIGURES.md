# Iron Years: anatomy figures

Every exercise has a figure: a 3D body in the exercise position, shown from two angles, with the main muscles in red and the supporting muscles in a lighter red. The figures are drawn by the app from a short data entry per exercise. There are no image files. They are part of the app from version 4.2.

| File | Holds |
| --- | --- |
| `js/figure.js` | The drawing engine: body, muscles, equipment, cameras, checks, and drawing on the app's screens |
| `js/figure-data.js` | One pose entry per exercise, the base poses and the camera pairs |
| `js/muscles.js` | The main and supporting muscles of every exercise, and the muscle names in both languages. The one muscle map of the app |
| `js/anatomy.js` | `figThumb` and `figPair`, which put a figure on a screen, and the flat front-and-back figure used for the body maps |
| `figures.html` | A page that shows every figure, with a box to try a new one |
| `tests/figures.js` | Automated checks. Run with `node tests/figures.js` |
| `tests/figure-sheet.js` | Saves figures as PNG pictures without a browser |

## Add a figure for a new exercise

1. Add the exercise to `EXD` in `js/data.js` as usual.
2. In `js/muscles.js`, add its muscles under the same id, main muscles before the bar and supporting muscles after it:

   ```js
   goblet_split:'quads,glutes|hamstrings,abs',
   ```

3. In `js/figure-data.js`, add one pose entry to `figures` under the same id. Start from the closest existing pose with `base` and change only what differs:

   ```js
   goblet_split: { base: 'split', h: { c: [0.22, -0.12, 0.06], e: [0, -1, 0.5] }, props: [{ t: 'kb', on: 'hM' }] },
   ```

4. Look at it: open `figures.html`, or run `node tests/figure-sheet.js out.png goblet_split`.
5. Add the id to the `approved` list at the end of `js/figure-data.js`. Do this only after step 4: the list means "this picture was looked at next to the exercise's name, equipment and position". Until an id is on the list, the app shows the flat front-and-back figure for it.
6. Run `node tests/figures.js`. It fails with a plain sentence if the exercise has no figure, a limb cannot reach, a joint is under the floor, a muscle name is wrong, a main muscle is hidden in both views, or the equipment is not drawn.

The "Add a figure" box at the bottom of `figures.html` shows the picture and the same checks while you type. In that box, and in any entry you only want to try, the muscles can be written in the entry itself as `m: [...]` and `s: [...]`.

An exercise without a pose entry, or with a pose that is not on the `approved` list, still works in the app: it gets the flat front-and-back figure with its muscles. It never gets the picture of another exercise.

Two exercises may share one picture only where the body position is identical. `tests/figures.js` lists those pairs (`SAME_POSITION`) and fails for any other pair.

After changing a pose, look at the picture again (`node tests/figure-sheet.js out.png id`) before leaving its id on the list. `node tests/figure-sheet.js --all folder` saves every figure for a full review; the last one was on 2026-12-19.

### Asking an AI assistant to add figures

Give it this file, `js/figure-data.js` and `js/muscles.js`, and say: "Add figures for these new exercises. Add their muscles to `js/muscles.js`, copy the closest base pose, draw the equipment, then run `node tests/figures.js` and `node tests/figure-sheet.js` and look at the pictures before you finish." The checks and the pictures catch most mistakes without a person.

## How a pose is written

Units are metres. `x` is forward, `y` is up, `z` is the figure's right. The floor is `y = 0`. A standing figure faces `+x`. A face-down figure has its head towards `+x`, a face-up figure towards `-x`.

Body sizes: hip to ankle 0.86, hip to shoulder line 0.47, shoulder to palm 0.63, standing hip height 0.93, ankle height 0.075.

### The trunk

| Key | Meaning |
| --- | --- |
| `hip: [x, y]` or `[x, y, z]` | Middle of the hips. Default: standing at `[0, 0.93]` |
| `lean` | Forward tilt of the trunk in degrees. 0 upright, 90 face down, -90 face up, 180 upside down |
| `sh: [x, y]` | Instead of `lean`: where the shoulders are. The trunk points from `hip` towards it |
| `curl` | Rounding of the spine in degrees. Negative arches the back |
| `bend`, `twist` | Side bend and rotation of the chest against the hips |
| `roll` | Turns the whole body about its long axis. 90 puts the right side down (side plank) |
| `tilt` | Tips the whole body sideways |
| `head`, `turn` | Chin down (positive) or up, and head turn |
| `line: { at: [x, y], ang, face, m, w }` | A straight body from the feet, for planks, push-ups and leaning rows. `at` is where the feet touch, `ang` the angle above the floor, `face` `'up'` for face-up, `m` the foot contact (`'toe'`, `'heel'`, `'flat'`), `w` half the stance width. It sets `hip`, `lean` and the feet |

### Arms and legs

`h` and `f` describe both hands and both feet: write the right side, the left is mirrored. `hR`, `hL`, `fR`, `fL` describe one side in true coordinates (left is negative `z`).

| Key | Meaning |
| --- | --- |
| `at: [x, y, z]` | Where the palm, or the foot contact, is in the room |
| `c: [front, up, right]` | Hand position measured from the middle of the shoulder line, in the chest's own directions. Good for "at the chest" |
| `s: [front, up, right]` | Hand position measured from that arm's shoulder, in the chest's own directions. `[0.03, 0.59, 0.02]` is overhead |
| `d: [x, y, z]` | Offset from the shoulder (hands) or hip joint (feet) in room directions. `[0, -0.62, 0]` hangs straight down |
| `p: [front, up, right]` | Feet only: offset from the hip joint in the pelvis's own directions. `[0, -0.855, 0]` is a straight leg in line with the trunk |
| `m` | Hands: `'flat'` for a palm on a surface (with `hd` finger direction and `hn` palm-facing direction). Feet: `'flat'`, `'toe'`, `'heel'`, `'top'` (top of the foot down, as in kneeling), `'air'` |
| `e`, `ew` | Where the elbow points: `e` in chest directions, `ew` in room directions |
| `k` | Where the knee points, in room directions |
| `elbow`, `knee` | Put the elbow or knee at an exact point, for a forearm plank or kneeling |
| `fd`, `pt` | Foot direction, and how pointed the toes are (0 to 1) |

A limb entry that gives a new position replaces the copied one. An entry that gives only `e`, `k` or `m` changes just that.

### Muscles

The muscles of each exercise are in `js/muscles.js`, with the names shown to people in English and Farsi. The figure has a region for each of the 15 groups:

`chest` `shoulders` `biceps` `triceps` `forearms` `upperback` `lats` `lowerback` `abs` `obliques` `glutes` `hips` `quads` `hamstrings` `calves`

The figure also has a region for the inner thighs (`adductors`). The app does not name that group yet; to use it, add it to `MUSCLES` in `js/muscles.js` first.

### Equipment

`props` is a list. `'props+'` adds to the copied list instead of replacing it. A place can be a point `[x, y, z]` or a body point: `hR` `hL` `hM` (hands and their midpoint), `fR` `fL` `fM` (ankles).

| Entry | Draws |
| --- | --- |
| `{ t: 'kb', on: 'hR', hang: [x, y, z] }` | A weight in a hand. `hang` is the direction from hand to weight: down by default, `[0, 1, 0]` for bottoms-up |
| `{ t: 'kb', at: [x, 0, z] }` | A weight standing on the floor |
| `{ t: 'bar', at: [x, y], w }` | A pull-up bar across the figure |
| `{ t: 'trx', a: [x, y, z], to: 'h' }` | Suspension straps from an anchor to both hands (`'h'`), both feet (`'f'`) or a list such as `['hR']` |
| `{ t: 'band', a: [x, y, z], to: 'h' }` or `{ t: 'band', from: 'f', to: 'h' }` | A resistance band from an anchor, or from the feet, to the hands. `'towel'` is the same, thicker |
| `{ t: 'box', at: [x, 0, z], s: [length, height, width] }` | A step, bench, sofa or block. `'cushion'` is a flat one |
| `{ t: 'chair', at, h, back }` and `{ t: 'table', at, h, s }` | A chair (`back: 1` or `-1` for the side of the backrest, `0` for a stool) and a table |
| `{ t: 'wall', x }` and `{ t: 'door', x, hy }` | A see-through wall or door across the room at `x` |
| `{ t: 'post', at, h }` and `{ t: 'rail', a, b }` | An upright post, and a bar between two points |

Furniture is see-through, so it never hides the body.

### Cameras

`cam` is a name from `cams` in `js/figure-data.js`, or two views written as `[[angle, height], [angle, height]]`. The angle goes round the figure: 0 from the front, 90 from its right, 180 from behind. A negative height looks up from floor level, which shows muscles that face the floor, such as the chest in a push-up. Put the clearest view of the position first: small pictures in lists show that view. In the large two-view picture the app puts the view that shows more of the main muscles first (FR-213).

## How the app shows a figure

Any `<canvas data-pose="exercise id">` on a screen is drawn automatically, when it appears, when it scrolls into view and when the look changes. `data-view="0"` draws the first view only. Two helpers in `js/anatomy.js` write that canvas for you:

```js
figThumb('pushup')            // small picture for lists: the position, one view
figPair('pushup', lang, big)  // both views, with the muscle names in words underneath
```

The colours come from the look's design values in `css/tokens.css` (`--fig-lo`, `--fig-hi`, `--fig-line`, `--hot`, `--warm`, `--panel` and so on), so a new look needs no change here. To draw one yourself: `IYFigure.draw(canvas, 'pushup', { views: 'both' })`.

A large figure takes about 0.1 to 0.3 seconds to draw the first time on a phone, so it is drawn just after the screen appears and then remembered. Both figure files are in `FILES` in `sw.js`, so they work offline.

## Checks that guard the figures

`node tests/figures.js` runs with the other tests on every push (`npm test`). It proves that every exercise has a figure that takes its muscles from the one muscle map (FR-212), the figure has a region for every muscle group the app names (FR-211), every pose can be built and every main muscle can be seen (FR-210), the view with more of the main muscles comes first (FR-213), equipment is drawn where the exercise needs it, the looks draw (FR-208, FR-215), and the files are small, fast, offline and free of outside addresses (NFR-02, NFR-03, NFR-11, NFR-12). `tests/v4.js` and `tests/views.py` check the figures on the app's screens.
