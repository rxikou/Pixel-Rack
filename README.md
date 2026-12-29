# PixelRack

A hobby web app that turns photos of your Hot Wheels into pixel art sprites and
displays them across themed environments: a wooden rack, a virtual garage, and a
Japanese convenience store car park under Mt Fuji.

Built as coursework for Applications Development and Emerging Technologies
(APSI), Holy Angel University, BS Computer Science.

![The PixelRack landing page](PixelRack_Documentation/screenshots/starting-page.webp)

| The rack | A scene |
| -------- | ------- |
| ![The wooden rack with the demo collection](PixelRack_Documentation/screenshots/rack.webp) | ![Two cars parked in the garage scene](PixelRack_Documentation/screenshots/garage.webp) |

## Status

Working and deployable. Every feature works at zero running cost; the one paid
step is optional and off by default.

| Area                       | State                                                    |
| -------------------------- | -------------------------------------------------------- |
| Demo mode                  | Working, no account or backend needed                     |
| Accounts and sessions      | Working                                                   |
| Collection and the rack    | Working: search, sort, filter, rename, re-shelve, delete  |
| Garage and konbini scenes  | Working, placements persist per user                      |
| Instant pixelator          | Working, runs in the browser, free                        |
| AI redraw                  | Optional and off by default. See [What it costs to run](#what-it-costs-to-run) |
| Image storage              | Sprites are stored in Postgres. Photos are never stored   |
| Automated tests            | Not written yet                                           |

## Features

**Demo mode.** "Try the demo" opens a starter collection of twelve cars with no
sign-up. The whole demo lives in the visitor's `localStorage` behind the same
API functions the real app uses, so it costs nothing to serve and works even
when the API is asleep.

**Collection.** Register, sign in, and keep a personal collection. Every query is
scoped by user id, so one account cannot read or edit another's cars.

**The rack.** Your whole collection on a wooden shelf, one shelf per series, with
search, sorting and filtering. Press a car to rename it, move it to another
series, or remove it.

**Environment scenes.** Each environment is its own page rather than a backdrop
swapped behind the rack:

| Scene            | Route        | Capacity   | Interaction                     |
| ---------------- | ------------ | ---------- | ------------------------------- |
| Wooden Rack      | `/dashboard` | Whole collection | Search, sort, filter, edit |
| Virtual Garage   | `/garage`    | 2 cars     | Press a car to wash it          |
| Konbini Lot      | `/konbini`   | 3 cars     | Press a car to flash its lights |

Slots are positioned as percentages measured off the artwork, so a car lands in
an actual painted parking bay rather than an approximate spot. Placements are
saved per user and restored on the next visit. A newly placed car drives in from
the side, and each scene has ambient light layered over the painting (a
flickering tube light, lamp glow, stars, a wet car park). All of it is CSS, and
all of it stands still under `prefers-reduced-motion`.

**Two ways to pixelate.** Adding a car is a three step dialog: choose a photo,
drag a box around the car, pixelate.

- *Instant (free).* Runs entirely in the browser on a canvas: crop, stepped
  downscale to a 96x72 grid, a contrast lift, a flood fill from the edges to
  drop a plain backdrop, a 16 colour cap and an ink outline. Only the finished
  sprite, a PNG of a few kilobytes, is sent to the API.
- *AI redraw (optional, paid).* The server asks Gemini to redraw the photo as
  pixel art, then `sharp` trims it, fits it to the sprite canvas and caps the
  palette at 16 colours.

The two are honest about what they are. Filters cannot draw: the instant route
yields a tidy pixelated cut-out and depends on a plain background, while the
redraw yields a drawn sprite. In both, the colour step is a count cap rather
than a remap onto a fixed palette: remapping would force every car to the same
hue and defeat the point of recognising your own cars.

## Design

A night-drive palette taken from the logo: deep indigo surfaces, cyan for
"pixel", arcade yellow for "rack", with ember orange as the third stripe.
Headings are Jersey 10, body text is Roboto Mono, and panels keep the chunky ink
borders and hard shadows of 16-bit game menus. Navigation is a top bar on
desktop and a bottom tab bar on phones, with "Add a car" always one press away.
Route changes use the View Transitions API where the browser supports it.

The cars in the demo, the landing page traffic and every placeholder are drawn
from five small text grids in `client/src/data/sprites.js` and coloured at
render time, so a whole garage of distinct cars costs no image downloads.

## Tech stack

**Client**

- React 19 with Vite 8
- Tailwind CSS v4, configured with `@theme` tokens in CSS rather than a config file
- React Router 7 in data-router mode, with every screen behind the landing page
  loaded on demand
- PropTypes for prop validation, no TypeScript
- Jersey 10 for headings, Roboto Mono for body text, both self-hosted through
  Fontsource rather than fetched from Google Fonts
- Canvas API for the in-browser pixelator

**Server**

- Node 22 and Express 5, ESM throughout
- Prisma 7 with the `PrismaNeon` driver adapter
- `jose` for JWT verification against Neon Auth's JWKS endpoint
- `sharp` for image processing, `multer` for uploads

**Managed services**

- Neon Postgres for the database
- Neon Auth for accounts and sessions
- Gemini via `@google/genai` for the redraw step

Prisma 7 moved the connection URL out of `schema.prisma` and into
`prisma.config.mjs`, which is why the datasource block in the schema has no
`url`.

## Project structure

```
PixelRack/
├── client/                      React + Vite front end
│   └── src/
│       ├── api/                 API wrappers, auth client, demo-mode store
│       ├── assets/art/          Optimised artwork (generated, see Scripts)
│       ├── components/          Reusable UI
│       ├── context/             Auth, collection, toasts, music
│       ├── data/                Sprite grids, demo cars, scene definitions
│       ├── layouts/             Root, app and auth shells
│       ├── pages/               One file per route
│       ├── utils/               Browser pixelator and small helpers
│       ├── router.jsx           Routes and lazy loading
│       └── index.css            Design tokens, components and motion
├── server/                      Express API
│   ├── prisma/                  Schema, migrations, seed
│   ├── scripts/                 Asset preparation tools
│   └── src/
│       ├── controllers/         Request handlers
│       ├── lib/                 Env loading, Prisma client, AI allowance
│       ├── middleware/          Auth, uploads, feature flags, errors
│       ├── routes/              Route definitions
│       └── utils/               Pixelation pipeline and providers
├── assets/                      Raw art sources, not shipped to the client
├── PixelRack_Documentation/     Project documentation
├── render.yaml                  Render blueprint for the API
└── neon.ts                      Neon CLI project config
```

Raw artwork lives in `assets/` and the optimised versions the client imports live
in `client/src/assets/art/`. Keeping the two apart stops multi-megabyte sources
from being bundled.

To look around without any setup, run only the client (`cd client && npm install
&& npm run dev`) and press "Try the demo". Demo mode needs no database, no auth
and no API.

## Getting started

### Prerequisites

- Node 22.18 or newer
- A Neon account, free tier is enough
- The Neon CLI: `npm i -g neon@latest`

### Setup

```bash
git clone https://github.com/rxikou/Pixel-Rack.git
cd Pixel-Rack

# Install both workspaces
cd client && npm install && cd ..
cd server && npm install && cd ..
```

### Connect to Neon

The Neon CLI writes the database and auth values into a repo-root `.env.local`.
That file is gitignored and should never be hand edited or committed.

```bash
neon login
neon link            # writes .env.local
neon deploy          # provisions auth, regenerates .env.local
```

### Configure the app

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Then set `VITE_NEON_AUTH_URL` in `client/.env` to the same value as
`NEON_AUTH_BASE_URL` in `.env.local`.

### Prepare the database

```bash
cd server
npx prisma migrate deploy   # apply migrations
npx prisma generate         # generate the client
node prisma/seed.js         # seed the three environments
```

The seed inserts the three environments with stable string ids (`rack`,
`garage`, `konbini`) rather than UUIDs, so the client can map each one to its
scene renderer.

### Run it

Two terminals:

```bash
cd server && npm run dev    # API on http://localhost:5000
cd client && npm run dev    # UI on http://localhost:5173
```

## Environment variables

### `.env.local` (repo root, managed by the Neon CLI)

| Variable                | Purpose                                    |
| ----------------------- | ------------------------------------------ |
| `DATABASE_URL`          | Pooled connection, used at runtime         |
| `DATABASE_URL_UNPOOLED` | Direct connection, used by migrations      |
| `NEON_AUTH_BASE_URL`    | Auth service base URL                      |
| `NEON_AUTH_JWKS_URL`    | Public keys the API verifies tokens against |

### `server/.env`

| Variable               | Default    | Purpose                                          |
| ---------------------- | ---------- | ------------------------------------------------ |
| `PORT`                 | `5000`     | API port                                         |
| `PIXELATION_ENABLED`   | `false`    | Master switch for the AI redraw. On only when exactly `true` |
| `DAILY_AI_UPLOAD_LIMIT`| `5`        | AI redraws each user may make per day            |
| `PIXELATION_PROVIDER`  | `gemini`   | `gemini`, `cloudflare`, or `local`               |
| `GEMINI_API_KEY`       | none       | Required when the provider is `gemini`           |
| `MAX_CARS_PER_USER`    | `200`      | Collection size cap per account                  |
| `CORS_ORIGINS`         | unset      | Comma separated allowlist. Unset allows any origin |
| `MAX_UPLOAD_SIZE_MB`   | `5`        | Photo size cap for the AI redraw                 |

### `client/.env`

| Variable             | Purpose                            |
| -------------------- | ---------------------------------- |
| `VITE_API_URL`       | Base URL of the Express API        |
| `VITE_NEON_AUTH_URL` | Neon Auth base URL                 |

Vite bakes `VITE_` variables in at build time, so changing one needs a rebuild
rather than a restart.

## API reference

All responses use the shape `{ success, data }` or `{ success, error }`.

| Method | Endpoint                                              | Auth | Purpose                       |
| ------ | ----------------------------------------------------- | ---- | ----------------------------- |
| GET    | `/api/health`                                         | No   | Liveness check                |
| GET    | `/api/config`                                         | Optional | Which features are on, and your AI allowance |
| GET    | `/api/users/username-available`                       | No   | Check a username before signup |
| GET    | `/api/users/me`                                       | Yes  | Current profile               |
| PUT    | `/api/users/me`                                       | Yes  | Create or update profile      |
| GET    | `/api/cars`                                           | Yes  | List your cars                |
| POST   | `/api/cars/sprite`                                    | Yes  | Save a sprite made in the browser (free) |
| POST   | `/api/cars/upload`                                    | Yes  | AI redraw of a photo (paid, gated) |
| PATCH  | `/api/cars/:id`                                       | Yes  | Rename or reassign a car      |
| DELETE | `/api/cars/:id`                                       | Yes  | Delete a car                  |
| GET    | `/api/environments`                                   | No   | List environments             |
| GET    | `/api/environments/:id/placements`                    | Yes  | Your placements in a scene    |
| PUT    | `/api/environments/:id/placements/:slotIndex`         | Yes  | Place or clear a slot         |

Authentication is a Neon Auth JWT in an `Authorization: Bearer` header, verified
against Neon's JWKS endpoint.

`POST /api/cars/upload` returns **503** with `code: "FEATURE_DISABLED"` while
`PIXELATION_ENABLED` is not `true`, and **429** with `code: "AI_QUOTA_EXCEEDED"`
once a user has spent the day's allowance. Both are decided before the file is
accepted.

`POST /api/cars/sprite` takes a multipart field named `sprite`. The upload is
untrusted, so the server decodes it, rejects anything that is not a PNG of at
most 320x240, and stores its own re-encoded copy.

Sending `{ carId: null }` to the placements endpoint clears the slot. Placing a
car already in that scene moves it rather than duplicating it, handled in a
transaction.

## Database schema

Four tables. Credentials and sessions are not among them: those live in Neon
Auth's own tables, and `users.id` matches the Neon Auth user id.

**users** `id` (matches Neon Auth), `username` (unique), `email` (unique),
`created_at`

**cars** `id`, `user_id`, `original_image_url`, `pixel_image_url`, `name`,
`series`, `created_at`. `pixel_image_url` holds the sprite itself as a PNG data
URI, which is a few kilobytes, so sprites need no file storage and survive every
deploy. `original_image_url` is no longer written: photos are not kept. Both
columns are nullable: a car saves even if the AI step fails, so a failed upload
never loses the entry.

**environments** `id` (stable string key), `name`, `background_url`,
`is_premium`, `sort_order`, `slots`. A `slots` value of 0 means the scene shows
the whole collection rather than a fixed number.

**placements** `id`, `user_id`, `environment_id`, `slot_index`, `car_id`,
`created_at`. One row per filled slot; an empty slot simply has no row. Unique on
`(user, environment, slot)` and on `(user, environment, car)`.

## Scripts

**Client**

| Command           | Does                             |
| ----------------- | -------------------------------- |
| `npm run dev`     | Dev server on port 5173          |
| `npm run build`   | Production build into `dist/`    |
| `npm run preview` | Serve the built output           |
| `npm run lint`    | ESLint                           |
| `npm run format`  | Prettier                         |

**Server**

| Command           | Does                                |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Nodemon on port 5000                |
| `npm start`       | Production start                    |
| `npm run migrate` | `prisma migrate dev`                |
| `npm run lint`    | ESLint                              |
| `npm test`        | Jest, no tests written yet          |

**Utilities**

`node server/scripts/prepareIcon.mjs <input> <output> [size]` turns generated
artwork on a flat background into a trimmed transparent PNG. Background removal
is a flood fill from the image edges rather than deleting every white pixel,
because several icons contain white artwork that a global key would punch holes
through.

`node server/scripts/optimizeArt.mjs` rebuilds `client/src/assets/art/` from the
sources in `assets/`: each painting is exported as WebP at two widths so the
client can serve a small one to phones through `srcset`.

## Performance

Measured with `npm run build` before and after the revamp.

| What                              | Before            | After                         |
| --------------------------------- | ----------------- | ----------------------------- |
| JavaScript needed for first paint | 613 kB (169 kB gzip), one file | 329 kB (105 kB gzip) |
| Auth SDK                          | In the first download | 325 kB (80 kB gzip), fetched when idle |
| Logo                              | 676 kB PNG        | 13 kB or 28 kB WebP           |
| Landing artwork                   | 200 kB            | 55 kB on phones, 119 kB on desktop |
| Garage and konbini artwork        | 146 kB and 323 kB | 33 kB and 43 kB on phones, 112 kB and 175 kB on desktop |
| Theme music                       | 4.1 MB            | 2.1 MB, fetched only if played |
| Fonts                             | Google Fonts, two extra origins | Self-hosted, same origin |

`client/vercel.json` marks everything under `/assets` as immutable for a year,
which is safe because Vite puts a content hash in every file name.

## Deployment

The client deploys to Vercel as a static build and the API to Render as a web
service. The database and auth are already hosted, so only those two need doing.

Full walkthrough: **[PixelRack_Documentation/deployment.md](PixelRack_Documentation/deployment.md)**

Two steps in there are easy to miss and both fail confusingly:

- `CORS_ORIGINS` on the API must be set to the deployed client URL.
- The deployed client URL must be added as a trusted domain in Neon Auth, or
  sign-in fails with an origin error while everything else looks fine.

## What it costs to run

Nothing, by default. Vercel, Render and Neon are all on free tiers, the demo
never touches the API, and the instant pixelator does its work on the visitor's
own device.

The single paid step is the AI redraw. Gemini image generation has no free tier:
each redraw bills roughly $0.04 against the Google Cloud project behind the API
key, so an open endpoint on the public internet would spend real money for
anyone who finds the URL. Three things keep that in check:

- `PIXELATION_ENABLED` must be exactly `true`. A deployment that forgets to set
  it stays closed rather than open.
- Each user gets `DAILY_AI_UPLOAD_LIMIT` redraws a day (5 by default). A redraw
  that fails, or falls back to the free local cut-out, is handed back.
- Photos are cropped and shrunk to 1024 pixels in the browser, and again on the
  server, before they reach the model.

The client reads `/api/config` at runtime rather than keeping its own copy of the
flag, so the two cannot drift and promise something the API will refuse. With
the redraw off, the pixelator dialog shows that option as unavailable and says
why.

To turn it on: put credit on the Google Cloud project, then set
`GEMINI_API_KEY`, `PIXELATION_PROVIDER=gemini` and `PIXELATION_ENABLED=true`. The
client needs no change.

## Known limitations

**The instant pixelator needs a plain background.** It removes the backdrop with
a flood fill from the edges of the crop, so a car on a desk or a sheet of paper
cuts out cleanly, and a car still in its packaging does not.

**The AI allowance is counted in memory.** It resets when the API restarts. On a
single small instance that only ever hands a user a fresh allowance early, and it
avoids a table and a migration, but it would need a shared store to run on more
than one instance.

**Demo collections stay in one browser.** They live in `localStorage` and are not
carried over when a visitor signs up.

**No automated tests.** `audit.md` calls for Vitest and React Testing Library on
the client and Jest with Supertest on the server. Neither exists yet. Changes are
currently verified by linting, building, and driving the real app in a browser.

**Free tier hosting sleeps.** Render idles the API after about 15 minutes, and
the next request takes roughly 50 seconds to wake it.

## Documentation

| File                                                       | Contents                                  |
| ---------------------------------------------------------- | ----------------------------------------- |
| [prd.md](PixelRack_Documentation/prd.md)                   | Requirements, MVP checklist, non-goals    |
| [flow.md](PixelRack_Documentation/flow.md)                 | Architecture, schema, request flows       |
| [techstack.md](PixelRack_Documentation/techstack.md)       | Stack choices and reasoning               |
| [style.md](PixelRack_Documentation/style.md)               | Visual language and palette               |
| [deployment.md](PixelRack_Documentation/deployment.md)     | Deployment walkthrough                    |
| [audit.md](PixelRack_Documentation/audit.md)               | Quality and testing requirements          |
| [CLAUDE.md](PixelRack_Documentation/CLAUDE.md)             | AI assistant directives                   |

## Credits

Interface design is heavily inspired by PewDiePie's Tuber Simulator: chunky
bordered panels, saturated colour coded buttons, and hard pixel shadows.

Hot Wheels is a trademark of Mattel. This is a non-commercial student project and
is not affiliated with or endorsed by Mattel.

## Author

Seane Karl S. Garcia. CS-401, APSI, Holy Angel University.

## Licence

[MIT](LICENSE)
