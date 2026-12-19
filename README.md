# Sailu Chittala — Personal Profile

[![CI](https://github.com/Chittalasailu/profile-card/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Chittalasailu/profile-card/actions/workflows/ci.yml)
[![Lighthouse CI](https://github.com/Chittalasailu/profile-card/actions/workflows/lighthouse.yml/badge.svg?branch=main)](https://github.com/Chittalasailu/profile-card/actions/workflows/lighthouse.yml)

A responsive profile and portfolio page for Sailu Chittala, Software Engineer · Backend, AI & Data. The page is implemented in `index.html`, with optional PWA files for offline use and installation.

## Features

- Responsive layout with a portrait, initials fallback and mobile navigation
- Light and dark themes with a saved preference and an early theme initializer
- Animated constellation canvas, rotating wireframe cubes and a glowing hero
- Experience highlight and project cards with descriptions and technology tags
- Keyboard-accessible skill filters, active states and smooth scrolling to projects
- Copy Email with a clipboard fallback, toast and screen-reader announcements
- Resume, GitHub, LinkedIn and portfolio links
- Reduced-motion support and a current-year footer

## Open locally

1. Open this project folder in File Explorer.
2. Double-click `index.html` to open it in your browser.
3. Use the theme button, skill chips and Copy Email button to try the interactions.

No installation or build step is required. The optional semantic assistant downloads Transformers.js and its model on first opening Ask me. Internet access is also needed for Google Fonts, the hosted portrait and external links. System fonts and the SC initials appear if the fonts or portrait cannot load.

## Testing

Install Node 20 and run:

```sh
npm ci
npx playwright install
npm test
```

`npm test` runs the end-to-end suite across Chromium, Firefox, WebKit, Pixel 7 and iPhone 13, followed by axe on desktop and mobile in both themes. GitHub responses and remote visual assets are mocked. The suites cover navigation, persistence, filters, terminal, assistant, sharing, keyboard controls, responsive overflow and the built-in checks. Voice and WebGL checks skip with a reason when unsupported.

Use `npm run test:e2e` or `npm run test:axe` for individual suites. Open the HTML report with `npm run test:report`. On Linux, install browser dependencies with `npx playwright install --with-deps`.

Run `npm run lhci` for three desktop Lighthouse runs. The assertions require performance 0.90, accessibility 0.95, best practices 0.95 and SEO 0.95. Reports upload to Lighthouse temporary public storage. CI runs these checks on pushes and pull requests to main. GitHub Pages deployment remains on the main branch root.

Open `index.html?test=1` to run the built-in browser checks. A floating panel reports each result and the total. The suite checks theme and accent storage, project filtering and reset, the palette, terminal, assistant, vCard, QR canvas, Konami mode and overflow at the current viewport. It restores the original theme, accent and filter after running. Storage restrictions can cause persistence checks to fail.

Open `?debug=1` to show live LCP, CLS, approximate INP, FPS and available JS heap metrics. Core Web Vitals use the good, needs-improvement and poor thresholds. FPS uses a local heuristic and heap has no standard threshold. Close the panel to stop its observers.

### Project structure

```text
index.html                  Page, styles, scripts and built-in checks
sw.js                       Offline caching and update flow
manifest.webmanifest        PWA manifest
icon-192.png, icon-512.png    PWA icons
package.json                Development scripts and dependencies
package-lock.json           Reproducible dependency lock
playwright.config.js        Browser projects and local server
lighthouserc.json            Lighthouse CI thresholds
tests/fixtures.js           Mocked API and visual assets
tests/e2e/                  End-to-end tests
tests/axe/                  Accessibility audits
.github/workflows/         CI and reusable Lighthouse workflows
```

For PWA testing, serve this folder from localhost, for example with `python -m http.server 8000`, then open `http://localhost:8000/?test=1`. Install app appears only when the browser offers installation. Service workers require HTTPS or localhost and do not run from `file://`.

The worker uses network-first navigation with a four-second timeout and saves successful page responses for offline fallback. Manifest and icon requests use stale-while-revalidate. Fonts and the portrait use cache-first, while GitHub requests remain network-first. Offline assets and GitHub data depend on successful earlier requests.

An installed update waits for the user. The page shows a reload toast, sends `SKIP_WAITING` when Reload is selected and reloads once after the controller changes. Activation removes old `sailu-profile-` caches. Bump the version in `sw.js` when publishing changed app files. Test mode also checks registration and whether the page is controlled.

### Deployable files

- `index.html` — page, styles, scripts and test harness
- `manifest.webmanifest` — installation metadata
- `sw.js` — offline cache and network-first GitHub responses
- `icon-192.png` and `icon-512.png` — app icons
- `README.md` — project documentation

The hero font stylesheet is preloaded, and the worker attempts to cache its Latin font files during installation. Lighthouse scores depend on hosting, network and browser conditions. Run Lighthouse against the served production page to measure them.

## Manual testing

Live browser verification after the design scale-up confirmed:

- At 924px, the name is 54.8px with 118% stretch, the role is 23.7px with 110% stretch, and the bio is 18px.
- Buttons use 15px Archivo and are 44px tall.
- At 320px, the name is 42px, the top bar stays on one line and there is no horizontal overflow.
- Theme switching and persistence work, the React filter shows two projects, resetting shows three, and the footer year displays correctly.

The owner tested the final version in Chrome and confirmed:

- No horizontal overflow at 320px
- Monogram, theme toggle and Resume button remain on one line
- Skill filtering scrolls to the projects section
- Theme switching and Copy Email work
- Keyboard interactions work
- Light and dark layouts display correctly and the photo loads

## Design update

Scaled the typography and layout to match the portfolio, with a wider Archivo name heading, a refined role line, larger bio and buttons, and a 1200px content container. The hero and portrait scale responsively, with larger section headings and cards.

## Bugs found and fixed

| Issue | Cause | Fix |
| --- | --- | --- |
| Theme flash | Theme initialization and the initial page background could disagree. | Apply the validated saved theme before rendering and set the HTML background from theme tokens. The current design defaults to dark. |
| Wrong project tags | The Python and machine-learning filter also matched a project tagged broadly as AI. | Use the specific ML tag on the matching analytics project and align filter tags with the project technologies. |
| Clipboard fallback | Clipboard access may be unavailable or denied, especially for local files. | Try a selected temporary text field with the copy command, and show the email if copying fails. |
| Accessibility announcements | A hidden toast could be missed by screen readers and filter feedback lacked context. | Use persistent polite live regions for copy feedback and filter results, with native buttons and `aria-pressed` states. |

## Design decisions

- **Portfolio colours:** CSS custom properties define the supplied black, white and pink palettes. Shared tokens keep surfaces, text, borders and controls consistent across themes.
- **Canvas background:** A fixed canvas draws drifting particles, connecting lines and rotating cubes. It uses fewer particles and cubes on mobile, caps pixel density and pauses when the tab is hidden.
- **Reduced motion:** The canvas renders a static frame, CSS animations are disabled and filtering avoids automatic scrolling when the user requests reduced motion.
- **Typography:** Archivo is used for the main content and buttons, and IBM Plex Mono for the eyebrow line, skill chips and tech tags, with local fallback fonts.

## Interactive enhancements

- **WebGL hero:** The hero now renders the heading as interactive points. See the particle system notes below. The CSS aurora and constellation remain available as fallbacks.
- **Theme transition:** The theme button uses the View Transitions API to expand a circle from the button. Unsupported browsers and reduced-motion users get an immediate switch. The saved theme is applied before paint.
- **Command palette:** Open with Ctrl/⌘+K or the top-bar button. Type to fuzzy-filter actions, use arrow keys to select, Enter to run and Esc to close. The dialog traps focus and returns it to the trigger.
- **Terminal:** Type `help` to list the local, read-only portfolio commands. Up/down recalls history and Tab completes commands. A whoami demo runs once on first view. Commands do not execute a system shell.
- **Live GitHub:** The page fetches the public profile and up to 100 recently updated repositories. It shows the three most recently updated, counts and primary-language distribution. Responses are cached in session storage for 30 minutes. Loading, timeout and unavailable states are handled locally.
- **Accents:** Pink, Violet and Cyan swatches update theme tokens, the shader and the constellation. The selection is saved in local storage. Light-theme shades are darkened for readable text.
- **Shortcuts:** `?` shows the shortcut list, `T` switches theme, `G` then `P` opens projects and `/` focuses the terminal. Single-key shortcuts are ignored while typing.

The page is served from the repository root. The particle renderer and optional model worker are embedded in index.html. GitHub data requires an internet connection and may be unavailable due to API rate limits. Reduced-motion preferences disable animated effects and keep the content usable.

### Verification

Earlier Chrome checks above cover the original layout and interactions. The new scripts were syntax-checked and the colour pairs reviewed. Live WebGL rendering, browser transition support, API responses and assistive-technology behavior still require browser verification.

## Playground and portfolio tools

- **Skills globe:** A canvas projects 16 Fibonacci-sphere points with perspective, depth sizing and opacity. Drag with a mouse or touch to rotate; release to let inertia decay. Hover highlights a tag. Technology filters link to the matching projects. Tab into the alternative tag buttons for keyboard access. Reduced motion shows a static globe, and rendering pauses off-screen.
- **Playground tabs:** Terminal, Ask me and Voice use a roving tab stop. Left/right arrows, Home and End switch tabs. The terminal retains its local commands, history and completion.
- **Ask me:** On the first question, the page builds chunks from the bio, experience, skills, projects, certifications and contact details. It tokenises text, removes stop words, lightly stems words and calculates TF-IDF vectors. Cosine similarity ranks the chunks. Up to two matching excerpts are returned with section links. Queries below the similarity threshold receive an explicit no-information response. This remains the automatic fallback when semantic AI is disabled or unavailable.
- **Voice:** Click Start listening to opt in. The browser's speech recognition API maps recognised phrases to existing navigation, theme, accent and contact controls. Unsupported browsers disable the microphone. Speech processing may use the browser vendor's online service.
- **GitHub activity:** When the activity panel enters view, it requests up to 100 public events and caches them for 30 minutes in session storage. The SVG shows a 13-by-7 grid covering 90 days plus one outside-window cell. Arrow keys move between cells. This is a view of returned events, and may be incomplete when GitHub limits the response.
- **Share:** The dialog generates a QR code locally, copies the profile link, downloads a vCard and offers native sharing when available. The encoder uses QR version 4, byte mode, error correction M, two Reed–Solomon blocks and mask 0. It draws a four-module white quiet zone and uses a dark accent ink for contrast. It supports payloads up to 62 bytes.
- **Hacker mode:** Enter the Konami sequence to toggle the cosmetic green theme. A six-second canvas effect runs when motion is allowed. Escape exits the mode after closing any open dialog.
- **Print:** Choose Print / Save as PDF from the command palette. Print styles remove interactive decoration and arrange the profile, experience, skills, projects and certifications as a compact monochrome resume.
- **Discovery:** The command palette includes the new tools, sharing, print and mode actions. The question-mark overlay lists shortcuts and explains where to find the tools.

### Verification of the latest additions

All inline scripts passed JavaScript syntax checks. The QR matrix dimensions, finder pattern and Reed–Solomon parity syndromes passed local checks. Browser-based QR scanning, speech permissions, live API responses, print pagination, GPU rendering and screen-reader behavior remain to be verified. The new mobile and keyboard layouts were reviewed in CSS and JavaScript.

## Semantic assistant and particle hero

- **Semantic AI:** Opening Ask me loads the pinned Transformers.js 3.7.2 ES module in an embedded Web Worker and the quantized `Xenova/all-MiniLM-L6-v2` feature extractor. The worker prefers WebGPU and retries with WASM if necessary. Download progress appears in the panel. The model is approximately 23 MB; actual transfer size can vary. Transformers.js uses the browser cache for model files. Page content is split into short chunks and embedded once using normalized mean pooling. Questions are embedded locally and ranked by cosine similarity. The top matches are shown with source links and a confidence label. Low scores return the no-information response. No question or page text is sent to a server. The module and model files require an initial network download. If loading fails or the browser is offline, the existing TF-IDF engine answers instead. Add `?ai=off` to force keyword mode.
- **Particle hero:** The embedded renderer samples the heading and badge SVGs into target points. A raw WebGL shader draws approximately 6,000 points on desktop and 2,000 on mobile. Typed arrays simulate damped springs, pointer repulsion and the monogram burst. Hovering or focusing a badge changes the target shape. The real heading remains in the accessibility tree. Pixel density is capped at 1.5×, and rendering pauses off-screen and in hidden tabs. Reduced motion, forced colours and unavailable WebGL retain the static heading and CSS aurora.
- **Offline updates:** Service worker v3 precaches the page containing the renderer and worker. Navigations are network-first with a four-second timeout, local assets use stale-while-revalidate, and fonts and the portrait use cache-first. Updates wait for the Reload action. Model files are excluded from the service worker cache.

### Testing the upgrades

`npm test` uses `?ai=off` so routine tests never download the model. Lighthouse also uses this option. The suite checks the keyword indicator, accessible heading and static reduced-motion fallback. To opt into the real model test locally, set `RUN_AI=1` and run `npx playwright test --grep @ai --project=chromium`. The test requires access to the CDN and model host and may take several minutes. It is skipped in CI.

Serve the folder over localhost or HTTPS to use the worker and PWA reliably.

## Long-form portfolio

The sticky section navigation highlights the current section while scrolling. About
includes the profile and quick facts, followed by the count-up band, expanded
FOSSEE experience, six featured case studies and three other projects. The
existing skill filters apply to all nine project cards.

The skills section includes the globe, proficiency rings and a grouped
“Where I used it” grid. Education uses a timeline, and certifications include
dates, issuers and verification links where supplied. Activities and Contact
complete the page. The contact form validates locally and opens a prefilled
email in the visitor’s email application. It stores nothing.

The command palette links to the new sections. Terminal commands include
`about`, `education`, `contact` and `projects --all`. Both assistant engines
index the expanded content, including education and project case studies.
Print styles retain the portfolio information and hide the navigation and form.

The Playwright suite checks section navigation, case-study disclosure,
contact validation and mailto generation, count-up values, responsive
overflow and assistant retrieval of the CGPA.
