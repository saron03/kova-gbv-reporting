# Kova demo — notes for Claude Code

- The full spec is `docs/buildpack/BRIEF.md`. Read it before changing anything.
- Design references: `docs/buildpack/design/screens/*.png` (look) and `docs/buildpack/design/html/*.html` (exact text and layout). Amharic screens have no prefix; `en-` files are the English versions.
- Demo data lives in `docs/buildpack/data/*.json`; copy it into `src/data/` and import it.
- Stack: Vite + React + TypeScript, HashRouter, front end only, must run offline (bundle fonts, no CDNs).
- Amharic is the main language; English is optional via a toggle.
- All cases and people are fictional. Real: 991, 7711, the EWLA office number, and the service listings outside Addis Ababa (real organizations from public reports, with sources; team decision, Dec 2026).
- Build in the milestone order in BRIEF.md section 12. After each milestone, run the app and compare with the matching screen images.
- Ask before cutting or changing any feature.
