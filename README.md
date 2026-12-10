# recordcfraft — vanilla HTML / CSS / JavaScript build

An independent version of recordcfraft that runs on plain HTML5, CSS3 and ES modules.
It copies the visual direction and the dashboard behaviour of the original Next.js
project. No React, no Next.js, no JSX, no TypeScript, no Tailwind.

The original project in the parent folder is untouched.

## How to run

Open `index/index.html` with VS Code Live Server, or serve the folder with any static
server:

```bash
cd index
npx serve .            # or: python -m http.server 5173
```

Then open `http://127.0.0.1:<port>/index.html`.

ES modules and `fetch`-style imports need an `http://` origin. Opening the file directly
with `file://` will not load the JavaScript modules.

Demo flow:

1. Landing page → **Mulai Sekarang**.
2. Login: any email → any 6-digit code → your name.
3. Dashboard: upload an audio file (or pick one) → the note opens with a simulated
   processing pipeline → the workspace with four tabs.
4. Sidebar notes: `weekly-product-sync`, `design-review-sidebar`,
   `transcribing-customer-interview`, `failed-standup`, `q4-planning`.

The demo session lives in `localStorage` under `rc-session`. Notes live in
`localStorage` under `rc-notes-v1`. Logout removes the session.

## File structure

```
index/
  index.html            landing page
  login.html            three-step demo login
  dashboard.html        app shell + upload view
  note.html             note workspace (?id=<note-id>)
  css/
    styles.css          tokens, components, landing, app shell, note views
    responsive.css      breakpoints and print rules
    animations.css      keyframes, reveal states, reduced motion
  js/
    icons.js            local SVG icon set (paths from the Lucide package)
    i18n.js             Indonesian + English dictionary, Intl formatters
    theme.js            light/dark theme, persisted in localStorage
    api.js              demo data layer (session + notes in localStorage)
    app.js              preferences menu, profile menu, app shell, toast
    landing.js          navigation, scroll motion, hero preview demo
    dashboard.js        dashboard boot
    upload.js           dropzone, validation, upload simulation
    note.js             note workspace orchestration
    audio-player.js     simulated player with seek, skip and speed
    transcript.js       transcript search, highlight and click-to-seek
    action-items.js     checkbox list with progress
    mindmap.js          collapsible mind map with pan and zoom
    login.js            demo login steps
  assets/               empty in this build
```

## External dependencies

| Dependency | Used for | Notes |
|---|---|---|
| Google Fonts — Inter Tight, JetBrains Mono | UI and mono type | Loaded from `fonts.googleapis.com` |
| GSAP 3.12.5 + ScrollTrigger | scroll scenes on the landing page | Loaded from `cdnjs.cloudflare.com` |

There is no build step and no package manager. If GSAP cannot load, the landing page
still works: CSS reveal states and CSS float keyframes take over, and every scroll
animation is skipped. Icons are local, so they never depend on a network request.

## Behaviour notes

- **Language** — Indonesian and English, default Indonesian. Stored in
  `localStorage["rc-locale"]` and the `rc_locale` cookie. Dates use
  `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat`. UI text is translated; original
  meeting transcripts, summaries, mind maps, action items, note titles and speaker
  names are content and are never translated.
- **Theme** — light by default, dark stored in `localStorage["rc-theme"]`. The same
  token set as the original project (`#F5F3EB` / `#163C3A` / `#898447`, dark
  `#0B1715` / `#102320` / `#16302B`).
- **Animation** — every scroll scene is reversible: scrolling up returns the previous
  state. Floating cards combine a scroll-linked outer wrapper with an independent CSS
  float loop on an inner wrapper. `prefers-reduced-motion` disables both.
- **Auth** — local demo only. Any email and any 6-digit code are accepted. This is not
  real authentication and must not be shipped as is.

## Backend requirements (not migrated yet)

This build is a front-end demo. The following work from the PRD is still pending and
is marked as pending in the UI, not faked with real network calls:

- Supabase Auth (email magic link / OTP), HTTP-only session cookies, and route
  protection. Replaced here by `localStorage` demo session + client-side guard.
- Supabase Storage upload for audio. Replaced here by a simulated progress bar; no
  file leaves the browser.
- Supabase Postgres tables and Row-Level Security (`users`, `notes`, `action_items`).
  Replaced here by `localStorage` seed data.
- Server-side OpenAI Whisper transcription and GPT structured output for summary, mind
  map and action items. Replaced here by the seeded note content; the processing
  pipeline is a local timer.
- API routes: `POST /api/notes/upload`, `GET /api/notes`, `GET /api/notes/[id]`,
  `PATCH /api/notes/[id]`, `DELETE /api/notes/[id]`, `POST /api/notes/[id]/retry`,
  `PATCH /api/action-items/[id]`.

Never put a Supabase service role key or an OpenAI key in browser JavaScript. All AI
calls must go through a server route or a Supabase Edge Function, and audio buckets
must stay private with signed URLs.

## Environment configuration

No environment variables are needed for the demo. When the Supabase and AI work is
migrated, the browser may use only:

```
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
```

Server-only values (`SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`) belong in the
server environment, never in `index/js`.

## Quality notes

What was checked in a real browser session:

- Landing, login, dashboard and note pages load with no console errors.
- Login: email → 6-digit code → name writes the demo session and opens the dashboard.
- Dashboard: greeting uses the saved name; sidebar lists all five notes with status.
- Note: player advances, transcript search highlights and counts hits, action items
  toggle and update the badge, mind map collapses and zooms, title edits persist,
  delete dialog opens and cancels.
- Upload: a dropped file shows progress and opens the new note, which runs through
  the processing steps to a completed workspace.
- Failed note: retry returns to processing. Unknown note id: not-found screen.
- Language switch updates the landing heading, navigation and dashboard labels in
  place; the saved transcript content stays unchanged.
- Theme switch and reload persistence; layouts measured at 1440 px and 390 px with
  no horizontal overflow.

Not verified: the scroll-linked GSAP scenes and CSS float loops could not be
observed in the test browser because it suspends animation frames when the window is
not focused. Their setup is visible via `ScrollTrigger.getAll()` (11 triggers) and the
classes on the page. Check the motion by scrolling the landing page in your browser.

Reduced motion is respected through CSS media queries and a JS check.
