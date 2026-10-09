# Week 3 Presentation Guide and Outline

> **Project:** PixelRack - Hot Wheels Pixel Art Hub  
> **Student Name:** Garcia, Seane Karl S.  
> **Section:** CS - 401  
> **Course:** Applications Development and Emerging Technologies (6APSI-2203)  
> **Institution:** Holy Angel University - School of Computing  
> **Repository:** [https://github.com/rxikou/PixelRack](https://github.com/rxikou/PixelRack)  

---

## Part 1: Canvas Submission Checklist

| Deliverable | Points | Format | Specific Requirements |
| :--- | :--- | :--- | :--- |
| **Video Presentation** | 60 pts | Public Google Drive Link | 3 to 5 minutes duration. Show face (webcam) and use voice. App walkthrough, code walkthrough, engineering choices. |
| **Slide Deck** | 25 pts | Link or PDF | The Problem, Demo overview, Tech Stack, Key Challenges, Future Roadmap. |
| **Square Image** | 15 pts | PNG file (1080 x 1080 px) | Project title, student name, screenshot or logo. Ready for social media. |

> [!IMPORTANT]
> Google Drive Link Visibility: Ensure your video sharing setting is set to **"Anyone with the link can view"** before submitting to Canvas.

---

## Part 2: Video Presentation Script & Timed Flow (Target: ~4m 15s)

### Setup Checklist Before Hitting Record
1. **Screen Layout:** Open OBS or Loom with your webcam visible in the corner (circle or rectangle).
2. **Tabs Ready in Browser:**
   - Tab 1: `http://localhost:5173/` (Landing page with retro audio ready).
   - Tab 2: `http://localhost:5173/dashboard` (Collection grid with hot wheels cars).
   - Tab 3: `http://localhost:5173/garage` (Virtual Garage with slots).
   - Tab 4: `http://localhost:5173/konbini` (7-Eleven Japan with parked cars under Mt. Fuji).
3. **IDE Ready in VS Code:**
   - `client/src/components/ScenePage.jsx` (Coordinate percentage positioning and ambient color filters).
   - `server/src/utils/pixelate.js` (Upload, Gemini 2.5 Flash prompt engineering, background removal pipeline).

---

### Step-by-Step Timed Presentation Blueprint

#### Segment 1: Introduction & The Core Problem (0:00 - 0:45)
- **Visual:** Webcam + Slide 1 (Title) moving to Slide 2 (The Problem).
- **Spoken Script:**
  > "Hello everyone! My name is Seane Karl Garcia from CS-401 at Holy Angel University, and this is PixelRack, an interactive web hub for Hot Wheels and die-cast collectors.
  > 
  > As a collector with dozens of cars, I ran into a common dilemma: most die-cast cars end up stored in bins or stacked boxes because physical shelf space is limited. Traditional collection apps treat cars like static spreadsheet rows.
  > 
  > I built PixelRack to solve this: it allows collectors to photograph their real die-cast cars, convert them into cohesive 16-bit pixel art sprites via generative AI, and park them in dynamic, themed virtual environments like an arcade garage or a Japanese convenience store."

---

#### Segment 2: Live App Demonstration (0:45 - 2:20)
- **Visual:** Switch full screen to live application at `http://localhost:5173/`.

1. **Landing Page & Retro Vibe (0:45 - 1:05):**
   - Click the landing page, highlight the 16-bit arcade typography (`Jersey 10`) and toggle the chiptune soundtrack (`Midnight Velocity`).
   - Click **"Launch PixelRack"** to jump into the dashboard.

2. **Collector Rack & Dashboard (1:05 - 1:30):**
   - Show the collection stats: Total Cars, Custom Sprites, and Active Scene Placements.
   - Point out the die-cast cars on display (e.g., Mitsubishi Lancer Evo VI, Porsche 911 Carrera).
   - Click on a car card to show detail inspection and metadata (series, year, casting type).

3. **AI Pixelation Studio & Pipeline (1:30 - 1:55):**
   - Open the **"Add Car"** modal.
   - Demonstrate the integrated image cropper: isolating the vehicle profile.
   - Explain what happens on submit: the image is sent to the backend, processed by Google Gemini 2.5 Flash using structured prompt engineering to produce a side-profile 16-bit sprite, followed by automated alpha matting and background removal.

4. **Themed Interactive Scenes (1:55 - 2:20):**
   - Navigate to the **Virtual Garage (`/garage`)**:
     - Show the 2-car parking bay.
     - Click an empty slot to demonstrate `CarPickerModal` and place a car.
     - Click the parked car to trigger the **Car Wash bubble animation**.
   - Navigate to **7-Eleven Japan (`/konbini`)**:
     - Show the night scene in front of the convenience store under Mt. Fuji.
     - Click a car to demonstrate the **Arcade Gleam sparkle animation**.
     - Point out the **ambient color grading filter**: how the cars reflect the warm amber glow of the storefront and the cool dusk twilight instead of looking like flat cutouts.

---

#### Segment 3: Code Architecture & Technical Choices (2:20 - 3:30)
- **Visual:** Switch to VS Code / IDE.

1. **Frontend Architecture (`client/src/components/ScenePage.jsx`):**
   - Highlight the **reusable scene component**: instead of duplicating code for Garage and Konbini, `ScenePage` dynamically renders slots based on percentage coordinates:
     ```jsx
     style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.width}%`, height: `${pos.height}%` }}
     ```
   - Explain why: coordinate percentages ensure that sprites stay pinned to exact parking bays regardless of display resolution or aspect ratio.
   - Show the `DEFAULT_CAR_FILTERS` object:
     - Explain how CSS `brightness`, `contrast`, `saturate`, `sepia`, `hue-rotate`, and `drop-shadow` are applied to car sprites to blend them atmospherically with background lighting while keeping wash and gleam particle animations on an un-tinted layer.

2. **Backend & AI Pipeline (`server/src/utils/pixelate.js`):**
   - Walk through the Express route.
   - Point out the **Gemini 2.5 Flash API** prompt instructions: enforcing strict side-profile perspective, black pixel outlines, and high-contrast solid backgrounds.
   - Show the background removal step using @imgly/background-removal-node to clean stray boundary pixels.
   - Explain the database schema: Neon PostgreSQL connected via Prisma 7 for relational integrity between users, cars, and environment placements.

---

#### Segment 4: Engineering Challenges & How They Were Solved (3:30 - 4:15)
- **Visual:** Slide 5 (Technical Challenges).
- **Spoken Script:**
  > "During development, I tackled three main engineering challenges:
  > 
  > 1. **Background Bleed & Stray Pixels:** AI-generated sprites initially had fuzzy edges around spoilers and wheels. I resolved this by enforcing solid chroma backdrops in the prompt and adding an @imgly/background-removal-node post-processing cleanup pass.
  > 2. **Responsive Slot Placement:** Fixed pixel values broke on different screen widths. Converting the entire slot mapping to normalized percentage coordinates solved scaling across all viewports.
  > 3. **Environmental Cohesion:** Placing daytime pixel sprites into a dark dusk scene made them look jarring. Adding a scene-specific CSS filter pipeline grounded the cars with realistic night contrast and warm store reflections."

---

#### Segment 5: Future Roadmap & Closing (4:15 - 4:40)
- **Visual:** Slide 6 (Future Roadmap) + Webcam.
- **Spoken Script:**
  > "Looking ahead, the next roadmap milestones for PixelRack include:
  > - Community showroom where collectors can share their virtual racks via public URLs.
  > - Custom scene editor allowing users to upload custom pixel backdrops and define parking slots.
  > - Drag strip mini-game letting collectors race their sprites using retro acceleration physics.
  > 
  > Thank you for watching my Week 3 presentation of PixelRack! All code and documentation are available on my GitHub repository."

---

## Part 3: Slide Deck Blueprint (6 Slides)

### Slide 1: Title & Overview
- **Title:** PixelRack: Hot Wheels Pixel Art Hub & Themed Showcase
- **Subtitle:** CS-401 Applications Development and Emerging Technologies (6APSI-2203)
- **Presenter:** Garcia, Seane Karl S.
- **Institution:** Holy Angel University - School of Computing
- **Visual:** PixelRack brand logo + screenshot of 7-Eleven Japan scene.

### Slide 2: The Problem & Value Proposition
- **The Collector Dilemma:**
  - Physical shelf space constraints force 80%+ of die-cast cars into storage bins or carded boxes.
  - Existing collection trackers (Excel, generic databases) lack emotional connection and visual flair.
- **The PixelRack Solution:**
  - Transform real photos into uniform 16-bit retro pixel art sprites.
  - Interactive display environments (Rack, Garage, Japanese Konbini).
  - Gamified interactions: interactive car wash, arcade gleams, and atmospheric lighting.

### Slide 3: Live Application Features
- **Smart Image Cropper & AI Studio:** Profile crop tool + Gemini 2.5 Flash sprite synthesis.
- **Virtual Rack Dashboard:** Collection statistics, vehicle inspection modal, and slot management.
- **Interactive Themed Scenes:**
  - *Virtual Garage:* 2-slot workshop with interactive car wash water animations.
  - *7-Eleven Japan:* Dusk lot under Mt. Fuji with arcade sparkle effects and warm ambient lighting.

### Slide 4: System Architecture & Tech Stack
- **Client (Frontend):** React 19, Vite 8, Tailwind CSS v4, Retro Pixel Design System (`Jersey 10`, `Roboto Mono`).
- **Server (Backend):** Node.js 22, Express 5, Multer, REST API architecture.
- **Database & Auth:** Neon PostgreSQL, Prisma 7 with PrismaNeon adapter, Neon Auth for accounts.
- **AI & Image Processing:** Google Gemini 2.5 Flash API, `@imgly/background-removal-node` fallback, `sharp` for sprite quantization.

### Slide 5: Key Technical Challenges & Engineering Solutions
- **Challenge 1: AI Artifact & Stray Pixel Elimination**
  - *Solution:* Tightened prompt constraints with chroma-contrast isolation and @imgly/background-removal-node cleanup.
- **Challenge 2: Responsive Coordinate Pinning**
  - *Solution:* Replaced absolute pixel coordinates with normalized percentage-based positioning in `ScenePage.jsx`.
- **Challenge 3: Flat Sprite Visual Mismatch**
  - *Solution:* Engineered CSS ambient environment filter matrices (`brightness`, `contrast`, `sepia`, `hue-rotate`, `drop-shadow`).

### Slide 6: What We Would Do Next (Future Roadmap)
- **Phase 1:** Social Rack Sharing (public collector profiles and guestbook comments).
- **Phase 2:** Custom Scene Builder (upload custom pixel backdrops and define parking slots).
- **Phase 3:** Retro Drag Strip (mini-game with physics-based quarter-mile runs).

---

## Part 4: Square Presentation Image (1080 x 1080 px)

The generated image is stored in your project at:
- `PixelRack_Documentation/square_presentation_image.png`
- `PixelRack-Interface/PixelRack_Documentation/square_presentation_image.png`

### Image Specifications:
- **Dimensions:** 1080 x 1080 pixels (exact 1:1 square aspect ratio for social media).
- **Project Title:** PixelRack (official retro pixel art logo).
- **Student Name:** Garcia, Seane Karl S. (CS-401, Holy Angel University).
- **Showcase:** Real in-app screenshot of 7-Eleven Japan under Mt. Fuji with Mitsubishi Lancer Evolution VI and Porsche 911 Carrera with ambient lighting filters.
- **Tech Stack Badges:** React 19 + Vite 8, Tailwind CSS v4, Gemini 2.5 Flash AI, Neon + Prisma 7, Retro Pixel Engine.
