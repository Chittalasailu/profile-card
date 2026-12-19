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

The owner tested the final version in Chrome and confirmed:

- No horizontal overflow at 320px
- Monogram, theme toggle and Resume button remain on one line
- Skill filtering scrolls to the projects section
- Theme switching and Copy Email work
- Keyboard interactions work
- Light and dark layouts display correctly and the photo loads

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
- **Typography:** Archivo is used for the main content and IBM Plex Mono for labels, buttons and tags, with local fallback fonts.
