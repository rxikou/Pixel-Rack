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
* Wood Shelf: #8b4513 and dark brown grain shadows

## 3. Typography
* Headings and Badges: 'Jersey 10' (Google Fonts) for titles and primary labels.
* Body and Captions: 'Roboto Mono' (Google Fonts) for readability in dense information areas.

## 4. Spacing & Layout
* Base unit: 4px (to align with pixel grids).
* Use CSS Grid for the 'Visual Rack' display to ensure perfect alignment of pixelated cars.
* Apply strict image rendering techniques (`image-rendering: pixelated;`) to ensure pixel art remains crisp on high-DPI screens.

## 5. UI Components
* Buttons: Blocky, solid colors with a 2px bottom border (to simulate 3D depth).
* Cards: 2px solid border with primary accent color on hover.
* Panels: Rounded corners with thick borders, background translucency for depth.
