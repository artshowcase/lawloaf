# Law Life: a free life and law simulator game

Law Life is a free browser life simulator game. Grow up, study law, become a lawyer, mayor, senator or president. Plays on phone and desktop.

**[▶ Play Law Life](https://artshowcase.github.io/lawloaf/)**

A text-and-choices life simulation (in the style of BitLife), set in 195 countries, that runs entirely in the browser. No install, no account.

- Grow from a baby to old age, with choices that fit your age
- Study law, pass the bar, fight court cases, run for office and lead a country
- Careers and hobbies: sport, boxing, music, acting, military, space, business and more
- Stock market, property, pets, family, heirs, transmigration and 100 achievements
- Interactive world map with diplomacy and war

Keywords: life simulator, life sim, law game, lawyer game, president simulator, politics game, BitLife alternative, HTML5 browser game, mobile game, JavaScript.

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
