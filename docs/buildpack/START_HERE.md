# Start here

1. Create an empty folder (or a new GitHub repo) for the Kova demo and open it in Claude Code.
2. Copy this whole `kova-buildpack` folder into it as `docs/buildpack/`.
3. Paste this as your first message to Claude Code:

> Read `docs/buildpack/BRIEF.md` and everything it points to in `docs/buildpack/` (the screen images in `design/screens`, the HTML in `design/html`, and the JSON in `data`). Build the Kova demo it describes: Vite + React + TypeScript, front end only, offline. Work in the milestone order in section 12, and after each milestone run it and check it against the matching screen images. Copy the JSON files into `src/data/` and import them. When you finish, run through the demo script in section 10 in two browser windows and tick the checklist in section 11. Ask me before cutting anything.

4. When it's done: `npm run build`, then double-click `dist/index.html` with Wi-Fi turned off to check it works offline.

All data in this pack is fictional, except the numbers 991, 7711 and the EWLA office line. Amharic text is a draft: have a native speaker check it before the pitch.
