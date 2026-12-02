# Inside MedTech

Free biomedical engineering education. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## Files
- `index.html` homepage (must keep this name: it is what a web host serves at the site root)
- `404.html` the "page not found" page (must keep this name: GitHub Pages shows it for any address that does not exist). It works out the site root by itself, so it keeps working at a deep address or on a custom domain.
- `learning-library.html`, `engineering-concepts.html`
- `pulse-oximeter.html` the module page that connects the five laboratories
- `pulse-oximeter-explorer.html` the 3D device explorer (in progress). The 3D viewer is `assets/explorer3d.js` and works for any device; the pulse oximeter's parts and text are in `assets/devices/pulse-oximeter.js`. Three.js is kept in `assets/vendor/three/` (see the README there).
- `lab-light.html`, `ppg-signal-explorer.html`, `lab-noise.html`, `lab-filter.html`, `lab-calibration.html` the five Pulse Oximeter laboratories, in order
- `assets/site.css` shared design tokens, layout, navigation and footer styles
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

## Preview locally
Open `index.html` in a browser. The fonts come from Google Fonts, so they need an internet connection.

## Publish free on GitHub Pages
1. Create a GitHub repository and upload everything in this folder (keep the `assets` folder).
2. Repository Settings > Pages > Build and deployment > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the site appears at `https://<your-username>.github.io/<repository-name>/`. A custom domain can be added later in the same Pages settings.
All links are relative, so the site works under that sub-path.

## Opening a new laboratory
Build the page, then add `href:'your-page.html'` to its entry in `assets/labs.js`. The module page and the library update by themselves.
