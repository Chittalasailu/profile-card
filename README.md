# Sailu Chittala — Personal Profile

A responsive, single-file profile and portfolio page for Sailu Chittala, Software Engineer · Backend, AI & Data. The page includes a professional introduction, experience, technical skills and featured projects.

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

No installation, build step or JavaScript libraries are required. Internet access is needed for the Google Fonts, hosted portrait and external links. System fonts and the SC initials appear if the fonts or portrait cannot load.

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

- **WebGL hero:** A hand-written fragment shader uses four octaves of flowing noise and a gently interpolated pointer position. Resolution is capped at 1.5× and reduced on mobile. The shader pauses off-screen and in hidden tabs. CSS aurora and the constellation canvas remain available when WebGL or motion is unavailable. The constellation animation pauses while the shader runs.
- **Theme transition:** The theme button uses the View Transitions API to expand a circle from the button. Unsupported browsers and reduced-motion users get an immediate switch. The saved theme is applied before paint.
- **Command palette:** Open with Ctrl/⌘+K or the top-bar button. Type to fuzzy-filter actions, use arrow keys to select, Enter to run and Esc to close. The dialog traps focus and returns it to the trigger.
- **Terminal:** Type `help` to list the local, read-only portfolio commands. Up/down recalls history and Tab completes commands. A whoami demo runs once on first view. Commands do not execute a system shell.
- **Live GitHub:** The page fetches the public profile and up to 100 recently updated repositories. It shows the three most recently updated, counts and primary-language distribution. Responses are cached in session storage for 30 minutes. Loading, timeout and unavailable states are handled locally.
- **Accents:** Pink, Violet and Cyan swatches update theme tokens, the shader and the constellation. The selection is saved in local storage. Light-theme shades are darkened for readable text.
- **Shortcuts:** `?` shows the shortcut list, `T` switches theme, `G` then `P` opens projects and `/` focuses the terminal. Single-key shortcuts are ignored while typing.

The page remains a single HTML file with browser APIs only. GitHub data requires an internet connection and may be unavailable due to API rate limits. Reduced-motion preferences disable animated effects and keep the content usable.

### Verification

Earlier Chrome checks above cover the original layout and interactions. The new scripts were syntax-checked and the colour pairs reviewed. Live WebGL rendering, browser transition support, API responses and assistive-technology behavior still require browser verification.
