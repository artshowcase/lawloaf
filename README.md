# Law Life

Single-file browser life sim. Open `index.html` (public build) to play; enable GitHub Pages on the repo root to host it.

## Build
`python3 build.py` joins `src/*.js`, `src/style.css`, `src/shell.html` and the `data/` + `assets/` JSON into `dist/lawlife.html` (public), `dist/lawlife-dev.html` (with the dev panel) and `index.html` (copy of the public build).

## Test
Needs playwright. Each takes the full path of a built page, e.g. `node tools/check.js $PWD/dist/lawlife.html`.

| Script | What it checks |
|---|---|
| `tools/check.js` | Asserts debt, bankruptcy, save/reload, rewind, age limits, stock list, export/import, careers, casino limit, business, treasury, map. Exits 1 on failure |
| `tools/soak.js <page> 3` | Plays whole lives and reports errors |
| `tools/smoke.js` | Basic start-up |
| `tools/extras.js`, `tabs.js`, `social.js`, `defects.js` | Print results for money/war, hub tabs, NPCs and old defects (dev build) |

`tools/map.py` rebuilds the map outlines from Natural Earth (public domain).

`tools/shot.js` takes screenshots.

`tools/hair.py` regenerates `assets/hair.json` from `assets/image2.jpeg` and `image3.jpeg` (it writes PNG; `assets/hair.json` is stored as WebP, so convert after regenerating). `tools/sprites.py` writes PNG atlases; the build uses the WebP versions.
