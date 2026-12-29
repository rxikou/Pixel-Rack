# PixelRack Styling & UX Guidelines

## 1. Visual Theme
* Aesthetic: 16-bit Retro Pixel Art mixed with modern dark mode UI.
* Inspiration: PewDiePie's Tuber Simulator for the chunky bordered panels, saturated colour coded buttons, and hard pixel shadows. Classic SNES/GBA games and modern pixel-art indies for the sprite style.

## 2. Color Palette
* Background Deep: #0b1020
* Panel Surface: #161f38
* Panel Border: #05070d (chunky 2px to 4px borders)
* Primary Accent (Arcade Yellow): #ffd214
* Secondary Accent (Retro Blue): #38bdf8
* Success/Action (Green): #4ADE80
* Text Primary: #F8FAFC
* Text Secondary: #94A3B8
* Tertiary Accent (Ember): #ff7a1a, the third stripe of the logo, used sparingly
* Wood Shelf: #8b4513 and dark brown grain shadows
* Every colour is a `@theme` token in `client/src/index.css`. Components use the tokens, never raw hex values, so the palette changes in one place.

## 3. Typography
* Headings and Badges: 'Jersey 10' for titles and primary labels.
* Body and Captions: 'Roboto Mono' for readability in dense information areas.
* Both are self-hosted through Fontsource, so no request leaves the site for a font.

## 4. Spacing & Layout
* Base unit: 4px (to align with pixel grids).
* Use CSS Grid for the 'Visual Rack' display to ensure perfect alignment of pixelated cars.
* Apply strict image rendering techniques (`image-rendering: pixelated;`) to ensure pixel art remains crisp on high-DPI screens.

## 5. UI Components
* Buttons: Blocky, solid colors with a 2px bottom border (to simulate 3D depth).
* Cards: 2px solid border with primary accent color on hover.
* Panels: Square corners with thick ink borders and a hard drop shadow (`.px-panel`); recessed areas use `.px-inset`.
* Dialogs: The native `<dialog>` element, so focus trapping and Escape come from the browser.
* Navigation: A top bar on desktop and a bottom tab bar on phones. "Add a car" is always visible.

## 6. Motion
* Motion explains something: a car drops onto its shelf, drives into its bay, or is scanned into pixels. Nothing moves only for decoration in the working screens.
* Animations use stepped or snappy easing (`--ease-arcade`) to stay in keeping with sprite animation.
* Everything respects `prefers-reduced-motion`: looping and decorative motion is removed, and content that would animate in is simply shown.
* Route changes use the View Transitions API where the browser supports it.
