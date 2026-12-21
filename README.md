# Law Life

Single-file browser life sim. Open `index.html` (public build) to play; enable GitHub Pages on the repo root to host it.

## Build
`python3 build.py` joins `src/*.js`, `src/style.css`, `src/shell.html` and the `data/` + `assets/` JSON into `dist/lawlife.html` (public) and `dist/lawlife-dev.html` (with the dev panel). Copy `dist/lawlife.html` to `index.html` to publish.

## Test
`node tools/soak.js $PWD/dist/lawlife-dev.html 3` (needs playwright). `tools/extras.js` tests money and war.

`tools/hair.py` regenerates `assets/hair.json` from `assets/image2.jpeg` and `image3.jpeg`.
