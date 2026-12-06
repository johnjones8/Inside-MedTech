# Inside MedTech

Free biomedical engineering education. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## Files
- `index.html` homepage (must keep this name: it is what a web host serves at the site root)
- `404.html` the "page not found" page (must keep this name: GitHub Pages shows it for any address that does not exist). It works out the site root by itself, so it keeps working at a deep address or on a custom domain.
- `learning-library.html`, `engineering-concepts.html`
- `pulse-oximeter.html` the module page that connects the five laboratories
- `lab-light.html`, `ppg-signal-explorer.html`, `lab-noise.html`, `lab-filter.html`, `lab-calibration.html` the five Pulse Oximeter laboratories, in order
- `assets/site.css` the design system: fonts, colors, type scale, grid, section labels, figure frames, buttons, navigation and footer
- `assets/fonts/` the three typefaces (Archivo, Archivo Expanded, Martian Mono), trimmed to the characters the site uses, with their Open Font License files
- `assets/site.js` the navigation and footer for every page, and the site name (`BRAND`)
- `assets/signal.js` the synthetic PPG model shared by every page that draws a pulse
- `assets/lab.css` shared layout for laboratory pages (chart panel, sliders, readouts)
- `assets/noise.js` shared synthetic noise used by the Noise, Filtering, and Calibration labs
- `assets/spectra.js` shared hemoglobin absorption data and chart (homepage and Laboratory 1)
- `assets/quiz.js` shared knowledge check used at the end of each laboratory
- `assets/figures.js` shared annotated PPG waveform figure
- `assets/labs.js` the one list of Pulse Oximeter laboratories; marks which are open (a lab with an `href` is open) and drives every count and status on the site
- `assets/favicon.svg` browser tab icon

## Common edits
- Change the site name: edit `BRAND` at the top of `assets/site.js` (header, footer and page text). The name also appears in each page's `<title>` and `<meta>` tags, so do a find and replace across the HTML files too.
- Add a nav link or footer link: edit the `NAV` list or the `COLS` footer columns in `assets/site.js` once. The footer logo is the `MARK` line in the same file.
- Change colors: edit the `--` variables at the top of `assets/site.css`.
- Change fonts or text sizes: edit `--display`, `--text`, `--mono` and the `--h1`/`--h2`/`--h3` sizes in the same place. Every page uses them.
- Section labels (the small numbered `01 | LABEL` lines) and figure numbers (`Fig. 1`) are counted automatically by CSS. Add `class="kicker"` to a paragraph or `class="ft"` to a figure title and the number appears.

## Preview locally
Open `index.html` in a browser. Everything works offline: the fonts are stored in `assets/fonts`.

## Publish free on GitHub Pages
1. Create a GitHub repository and upload everything in this folder (keep the `assets` folder).
2. Repository Settings > Pages > Build and deployment > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the site appears at `https://<your-username>.github.io/<repository-name>/`. A custom domain can be added later in the same Pages settings.
All links are relative, so the site works under that sub-path.

## Opening a new laboratory
Build the page, then add `href:'your-page.html'` to its entry in `assets/labs.js`. The module page and the library update by themselves.
