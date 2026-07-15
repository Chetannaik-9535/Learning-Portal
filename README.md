# Learning Hub — Learning Portal

A learning portal built for the **GVCC Assignment — Learning Portal Development** brief:
students watch lesson videos, drop bookmarks at exact timestamps, and jump straight back
to them later — plus a best-effort screenshot deterrence layer on the player.

Stack: **React (Vite)** on the frontend, **Node.js / Express** on the backend, with a small
file-based JSON data store standing in for a database (see [Database notes](#database-notes)
below for why, and how to swap in MongoDB).

---

## Features

**Core (from the brief)**
- Video library with a working HTML5 player
- Create **multiple bookmarks per video**, each with a timestamp + optional name
- All bookmarks for a video are listed and persist across sessions (backend API + JSON store)
- Clicking a bookmark resumes playback from that exact timestamp
- Screenshot-deterrence layer on the player (see below)
- Student-friendly, responsive UI (desktop and mobile)

**Bonus features implemented**
- Edit and delete bookmarks
- Bookmark names/notes
- Continue Watching rail on the library page
- Watch-progress indicator (per video, saved automatically every few seconds)
- Recently-watched ordering
- Lightweight authentication (name-based sign-in; see [Auth notes](#auth-notes))
- Fully responsive layout

---

## Project structure

```
learning-portal/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── src/
│   │   ├── db.js              # JSON file data layer (users/videos/bookmarks/progress)
│   │   ├── seed.js            # Seeds 6 demo lessons on first run
│   │   └── routes/
│   │       ├── auth.js        # POST /api/auth/login
│   │       ├── videos.js      # GET  /api/videos, /api/videos/:id
│   │       ├── bookmarks.js   # full CRUD on /api/bookmarks
│   │       └── progress.js    # GET/POST /api/progress (continue watching)
│   └── data/db.json           # created automatically at first run
└── frontend/
    ├── src/
    │   ├── pages/              # Login, Library, Watch
    │   ├── components/         # Navbar, VideoCard, VideoPlayer, RibbonRail,
    │   │                       # BookmarkPanel, Watermark, Icons
    │   ├── context/UserContext.jsx
    │   ├── api.js               # fetch wrapper for the backend
    │   └── index.css            # design system (tokens + components)
    └── vite.config.js           # dev server + /api proxy to the backend
```

---

## Setup instructions

Requires **Node.js 18+**. Two terminals — one for the API, one for the frontend.

### 1. Backend

```bash
cd backend
npm install
npm start
```

Runs on **http://localhost:4000**. On first run it creates `backend/data/db.json` and
seeds 6 demo lessons. Delete that file at any point to reset all data.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on **http://localhost:5173**. The dev server proxies `/api/*` to `localhost:4000`
(see `vite.config.js`), so no `.env` or CORS setup is needed for local development.

Open **http://localhost:5173**, enter any name to sign in, and use the app.

### Production build

```bash
cd frontend
npm run build     # outputs static files to frontend/dist
```

Serve `frontend/dist` with any static host, and point it at a deployed instance of
`backend` (update the API base URL in `src/api.js`, or put a reverse proxy in front of
both, mirroring the dev proxy).

---

## How the bookmark feature works

- Each bookmark is stored as `{ videoId, userId, timestamp, name }`.
- On the **Watch** page, a "Bookmark at 03:12" button captures the video's current
  `currentTime` and saves it via `POST /api/bookmarks`.
- Bookmarks render two ways at once: as a list in the right-hand panel, and as small
  ribbon-flag markers positioned along a timeline directly under the video — like tabs
  sticking out of a book. Clicking either the list item or the flag sets
  `video.currentTime` to the saved timestamp and resumes playback, exactly as described
  in the brief's example (clicking 10:45 resumes at 10:45, not 00:00).
- Bookmarks can be renamed or deleted inline.

## How Continue Watching / progress works

- While a lesson plays, the frontend saves `{ currentTime, duration }` to
  `POST /api/progress` roughly every 5 seconds of playback (throttled, not on every
  `timeupdate` event) and once more when you navigate away.
- The Library page reads `GET /api/progress` and shows unfinished videos in a
  "Continue Watching" rail, each with a thin progress bar, most-recent first.

---

## Screenshot protection — approach & limitations

The brief correctly notes that different platforms have different capabilities here, and
asks for the best solution the chosen stack supports, documented honestly. **No web
browser lets a page block OS-level screenshots or external screen recorders** — this is a
deliberate browser/OS security boundary, not a gap in this implementation. What's
implemented instead is the same layered **deterrence** approach used by platforms like
Udemy, Coursera, and most corporate LMS players:

1. **Drifting watermark** — the signed-in student's name and the date float across the
   video, repositioning every ~4.5s. Any screenshot or photo of the screen carries
   attribution back to that student.
2. **Pause on tab blur** — using the Page Visibility API, playback pauses automatically
   when the tab is hidden or loses focus (switching apps, opening dev tools in a
   separate window, etc.), which also interrupts casual screen-recording workflows.
3. **PrintScreen key detection** — a `keyup` listener watches for the `PrintScreen` key
   and shows a warning toast; it also makes a best-effort attempt to clear the clipboard.
   This only fires for the one key browsers can observe, doesn't fire for OS/phone
   shortcuts, and is a deterrent, not a block.
4. **Right-click and download disabled** on the player (`onContextMenu` prevented,
   `controlsList="nodownload noremoteplayback"`, `disablePictureInPicture`), which stops
   the easiest casual ways to save the raw video file.
5. **A visible disclosure** under every player states plainly what is and isn't
   protected, rather than implying stronger guarantees than the web platform can keep.

If this went further than an assignment demo, the next steps would be server-side:
short-lived signed video URLs, per-session HLS tokens, and (for genuinely sensitive
content) a native app where OS-level screen-recording flags are actually available.

---

## Database notes

The brief allows any stack ("MERN, Flutter, React, Angular, Vue, Django, Spring Boot,
etc.") and lists persistence options as "Database/Local Storage/Backend API." This
project uses a **backend API backed by a small JSON document store**
(`backend/src/db.js`) rather than a hosted MongoDB instance, so the whole project runs
with `npm install && npm start` and no separate database server to install or pay for.

The data layer is intentionally shaped like a MongoDB collection (`insert`, `findById`,
`updateById`, `find(predicate)`) so it's a mechanical swap to Mongoose if this needed to
scale past a single-file store — every route already calls `db.<collection>.<method>()`
rather than touching the file format directly.

## Auth notes

Sign-in is name-only: entering a name finds-or-creates a student record and stores the
id in `localStorage`. There's no password, which is appropriate for an assignment demo
but not for anything real. Hardening this later means adding password hashing (or an
OAuth provider) to `backend/src/routes/auth.js` and a real session/JWT check as
middleware on the bookmark/progress routes — the routes are already structured so that
middleware could be added in one place.

## Demo video content

The 6 seeded "lessons" use Google's public GTV sample-bucket `.mp4` files (open test
assets commonly used for video-player demos) as stand-ins for real lecture recordings,
since no real course footage was provided. Swap the `src` field in
`backend/src/seed.js` for real hosted lecture files to go to production.

---

## Evaluation criteria checklist

| Criteria | Where |
|---|---|
| Functionality (40%) | Video playback, multi-bookmark CRUD, click-to-resume, screenshot deterrence — all implemented and manually tested end to end |
| Code quality & structure (20%) | Layered backend (`routes/` → `db.js`), componentized frontend (`pages/` / `components/`), no dead code |
| UI/UX (15%) | Custom design system, responsive down to mobile, ribbon-flag bookmark metaphor, empty/loading/error states |
| Database/API design (15%) | REST API with clear resource routes, JSON store shaped for a drop-in Mongoose swap |
| Innovation & bonus features (10%) | Continue Watching, watch-progress tracking, edit/delete bookmarks, drifting watermark, pause-on-blur |
