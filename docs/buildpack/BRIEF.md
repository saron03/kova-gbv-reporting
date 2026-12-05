# Kova demo: build brief

Build a **front-end-only demo** of Kova for the BRUH-Enat Women's Tech Innovation Hackathon 2026 (Track 01: Reporting GBV and Accessing Support). It has three parts that run side by side in the browser and share dummy data:

1. **Her App**: the survivor app, in a 390×844 phone frame, hidden inside a fake photo app.
2. **Partner Dashboard**: the web screen services use to receive and answer reports.
3. **USSD Simulator**: a basic phone that dials `*777#`.

Plus a **Launcher** page that opens each part and shows the demo script and demo keys.

No backend, no real AI, no real SMS. Everything is dummy data in the browser. **All data must be fictional.** Never add real survivor information.

---

## 1. What is in this pack

| Path | What it is |
| --- | --- |
| `BRIEF.md` | This file. The spec. |
| `design/screens/*.png` | The approved design for every screen. `01–20` = Amharic, `en-01–en-20` = English, `30` = dashboard, `31` = USSD text. Match these closely. |
| `design/html/*.html` | The same screens as plain HTML with inline styles. Use them for exact colours, sizes, spacing and **all UI text**. |
| `data/services.json` | Service directory. 3 real verified numbers (991, 7711, EWLA office), the rest are fictional "Sample …" services. |
| `data/partners-and-cases.json` | Demo keys, 3 partner organisations, 12 seed cases, labels. |
| `data/chatbot.json` | Scripted chatbot: greeting, suggestion chips, crisis keywords, 13 intents, fallback. |
| `data/learn.json` | Self-check questions and result logic, police checklist, Learn card content. |
| `data/ussd.json` | Full `*777#` menu tree in Amharic and English. |

Import the JSON files directly (`import services from './data/services.json'`). Text that is not in the JSON comes from `design/html`.

## 2. Tech choices

- **Vite + React + TypeScript**, `react-router-dom` with **HashRouter**, so the built `dist/` folder works from a USB stick or any static host.
- **No UI library.** Plain CSS (CSS modules or one stylesheet) with the design tokens below.
- **Fonts bundled locally** with `@fontsource/lexend` and `@fontsource/noto-sans-ethiopic`, so the demo works **offline**. No network requests at runtime.
- **Icons**: inline stroke SVGs (24×24, stroke 2, round caps), like the design. No emoji.
- **Languages**: Amharic is the default; English is a full switch (never both on one screen). Put all strings in `src/i18n/am.ts` and `src/i18n/en.ts`, or use the `{am, en}` objects in the JSON.

## 3. Shared demo store (how the three parts talk)

- One object in `localStorage` under the key `kova-demo-v1`: `{ cases, auditLog, setup, version }`.
- On first load, and on **Reset demo**, seed `cases` from `data/partners-and-cases.json`. Convert `receivedMinutesAgo` and `openedMinutesAgo` to real timestamps (`Date.now() - minutes*60000`) so the list always looks fresh.
- Every write goes through one `store.update(fn)` helper that saves and then notifies other windows. Use the `storage` event **and** a `BroadcastChannel('kova-demo')`, so a report sent in Her App appears live on the Dashboard in another window, like the reference video.
- Test the sync both with `npm run preview` and with `dist/index.html` opened from disk. If a browser blocks cross-window sync on `file://`, use `npm run preview` (or any local static server) for the live demo.
- Survivor-side secrets (chat, report draft, self-check answers, checklist ticks) live **only in React memory** and are cleared on Quick Exit. The only things Her App writes to storage are the setup values and the report itself (which stands in for "sent to the server").

## 4. Routes

| Route | Screen |
| --- | --- |
| `#/` | Launcher |
| `#/app/...` | Her App (inside a phone frame, centred on a neutral background) |
| `#/dashboard` | Partner sign-in (choose organisation) |
| `#/dashboard/:partnerId` | Partner dashboard |
| `#/ussd` | USSD simulator |

## 5. Launcher (`#/`)

Same idea as the reference video: a title ("Kova: safe reporting and referral demo"), a short line ("Front-end-only demo. Open Her App and the Dashboard in two browser windows side by side."), then:

- **Three cards**: Her App · Partner Dashboard · USSD Simulator. Each has **Open here** and **New window** (`window.open(url, '_blank', 'width=…')`).
- **Demo script** card: the 6 steps in section 10.
- **Demo keys** card: Kova code `1234` · cover code `0000` (any wrong code works the same) · seed case `K7Q2M8PX` / PIN `4821` · USSD `*777#` · dashboard password `demo`.
- **Reset demo** button: re-seeds the store, clears setup, and shows a small confirmation.
- Footer: "All data is fictional. No real survivor information."

## 6. Her App (`#/app`)

### 6.1 Safety behaviour (most important: 30% of the judging score)
- **First run** (setup not done) starts on Setup 1. After setup, the app **always opens on the cover app**, never on Kova.
- **Cover app = "Lemlem Board"** (design 04): a working-looking photo board with its own warm colours, always in English. Tiles can open a simple full-size view; nothing more is needed.
- **Hidden way in:** **long-press (600 ms) the Lemlem Board logo** → code pad (design 05, styled as the board's own "Board lock"). `1234` (or the code set in setup) → Kova home. **Any other code** → back to the board silently, no error message.
- **Quick exit** (the `ውጪ / Exit` pill, top right on every Kova screen) and the **Esc key**: clear all in-memory Kova state, `navigate('/app/cover', {replace: true})` so Back doesn't return to Kova, and set `document.title` to "Lemlem Board".
- **Auto-lock:** after 2 minutes without a tap, go to the cover app the same way.
- **No notifications, no sounds**, nothing in `document.title` that says Kova while in Kova screens (use "Lemlem Board" throughout).
- **Delete everything** (More): confirm dialog → remove the setup values → back to the cover app (Kova becomes just the photo board). Seed cases stay; that's partner data.

### 6.2 Screens (match `design/screens`, Amharic and English)

| # | Route | Design | Behaviour |
| --- | --- | --- | --- |
| 1 | `/app/setup/welcome` | 01 | Language picker (አማርኛ / English) switches the whole app instantly. Listen button = no-op with a small "audio coming soon" toast. |
| 2 | `/app/setup/codes` | 02 | Working keypad. Enter Kova code (4 digits), then cover code (4 digits). They must differ. Save to setup. |
| 3 | `/app/setup/contacts` | 03 | Prefilled with the 2 demo trusted contacts; safe word field. Skip or Finish → cover app. |
| 4 | `/app/cover` | 04 | Lemlem Board. Long-press logo → code pad. |
| 5 | `/app/lock` | 05 | Board lock keypad (dots fill as you type). |
| 6 | `/app/home` | 06 | 4 cards, call strip (`tel:7711`, `tel:991`), SOS bar, tab bar. |
| 7 | `/app/report/consent` | 07 | "I understand" → next. "Not now" → home. |
| 8 | `/app/report/what` | 08 | Type chips (single or multi select), optional text, voice-note button (no-op toast). Danger banner SOS → SOS screen. |
| 9 | `/app/report/service` | 09 | Recommend the partner service for the chosen type (sexual → One-Stop; physical/emotional/money/other → Legal Aid; online → Legal Aid) plus a backup. Contact choice (in app / call back + time picker / don't contact me). Under-18 yes/no. |
| 10 | `/app/report/review` | 10 | Summary. "Send privately" creates the case (see 6.3). |
| 11 | `/app/report/code` | 11 | Shows the new 8-character code **once**, with a 4-digit PIN keypad. "Back to home" clears it from memory. If she chose "Don't contact me", skip this screen: show "Recorded. Thank you." and no code. |
| 12 | `/app/chat` | 12 | Scripted chatbot (section 6.4). |
| 13 | `/app/reports` | 13 | Enter code + PIN (two inputs, then "Open"). Show service, status timeline (sent/opened/replied, from the case), messages, and a reply box that appends a message to the case. Wrong code/PIN → "Not found" without saying which part was wrong. |
| 14 | `/app/sos` | 14 | **Press and hold 3 s** with a ring that fills. Release early = cancel. On complete: a calm "Silent alert sent (demo)" sheet listing Aunt T, Selam (gym), 7711, with "Call 991" button. No sound, no siren (the siren is pitch-only). |
| 15 | `/app/learn` | 15 | Cards from `learn.json`. Each card opens a simple reader page ending with "You can ask for help". The "Your rights" card is **pitch-only**: show it with a small "coming next" tag, or hide it (team choice; default: hide). |
| 16 | `/app/learn/selfcheck` | 16 | One question per screen, progress bar, Yes / Sometimes / No, Back, Skip. Answers in memory only. |
| 17 | `/app/learn/result` | 17 | Result logic from `learn.json` (`danger`, `some`, `none`, and the `assault72` banner). Show the signs she named and the listed services. |
| 18 | `/app/learn/checklist` | 18 | Checkboxes from `learn.json`, in memory only. "Go with a legal aid worker" → report consent. |
| 19 | `/app/services` | 19 | Category chips from `services.json` (supports `?cat=`), area selector, 72-hour banner on Medical. List: partner services first, then by distance. Shelter shows no address (`hide_address`). Verified entries show a "Verified" tag; demo entries a "Demo" tag. |
| 20 | `/app/more` | 20 | Links as in the design; Language switches am/en; Delete everything as in 6.1. |

Tab bar (Home, Services, Chat, My reports, More) on screens 6, 12, 13, 15, 19, 20, as in the design.

### 6.3 Creating a case (Send privately)
```ts
{
  code: random 8 chars from 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' (display as two groups of 4, e.g. K7Q2 M8PX; accept input with or without the space),
  pin: the 4 digits she sets on screen 11 (store as entered: it's a demo),
  partner: recommended partner id, backup: backup partner id,
  channel: 'app', receivedAt: Date.now(), type, area: 'bole',
  urgency: 'high' if type is sexual or under18 or she tapped the danger banner, else 'medium',
  status: 'new', assigned: null, contact, callbackTime?, under18,
  words: her text or '', messages: [], notes: ''
}
```
Keep the lock icon line on the review screen ("Locked on this phone before sending"). Real encryption is **not** required for the demo; say in the pitch that the real version seals it with the partner's public key (libsodium sealed box).

### 6.4 Scripted chatbot
Follow the rules at the top of `data/chatbot.json`:
1. Strip runs of 6+ digits from her message before matching and show "numbers removed" under the bubble if any were removed.
2. **Crisis keywords first**: show the crisis card (red border, SOS, 991, 7711 buttons) and nothing else.
3. Then intents by keyword (Amharic `contains`, English case-insensitive `contains`). Show the answer bubble, then service cards (from `services.json` by id), then action buttons (`actionLabels`).
4. Otherwise the fallback.
5. Show the greeting and the 4 suggestion chips at the start. Tapping a chip sends that question.
6. Simulate typing with a 600 ms "…" bubble. Nothing is saved; Quick Exit clears it.

## 7. Partner Dashboard (`#/dashboard`)

- **Sign-in** (like the reference video): dark blue page "Kova for services", three cards (Sample Legal Aid Centre, Sample One-Stop Centre, Sample Women & Children Police Desk) with their open-case counts, then a password field (`demo`). Note under it: "Each service sees only the cases sent to it. No names are shown."
- **Main view** = `design/screens/30-Dashboard.png` / `design/html/30-Dashboard.html`. English UI.
  - Left nav: Reports (active), My cases, Directory, Guidelines assistant (shows a "Coming next" panel: the AI assistant is pitch-only), Settings, Sign out.
  - Header: org name, "demo data", counts (new today, open, closed).
  - Filters: urgency, type, area, status, search by code. Default sort: urgency, then newest.
  - Table: code, received (relative time), type, area, urgency badge, status badge, assigned, channel badge (`App` / `USSD`), under-18 flag.
  - **Live updates**: when a new case for this partner arrives from another window, insert it at the top with a highlight and a toast "New report received".
  - **Detail panel**: summary, her words, contact preference (and call-back time + safe word for USSD), status select, assign select (partner's staff), private note, reply box (appends a message the survivor sees in My reports), and the **access log** (each time a case is opened, add `{partner, staff, at}` to `auditLog` and show "Opened by Hana at 11:40 · logged").
  - No export button anywhere. Footer: "Only this service can open its reports. Every view is logged. Reports are deleted 7 days after hand-over (30 days at most)."
  - A user only ever sees cases where `case.partner === partnerId`.

## 8. USSD Simulator (`#/ussd`)

Like the reference video: a basic feature phone on the left, an info card on the right.

- **Phone**: small greenish LCD (monospace text), soft keys (left = Send, right = Back/Clear), green call key, red end key, 0–9, `*`, `#`. Clicking keys and the physical keyboard both work (digits, `*`, `#`, Enter = green, Backspace = clear, Esc = red).
- Idle screen shows the network name and date. Typing `*777#` + green starts the session at `main`. Any other code → `wrongCode`.
- Follow `data/ussd.json` exactly: each screen's text, `options`, `input` screens (free text, then Send), `@toggle_language`, `@end`, and `@create_callback_case`.
- `@create_callback_case` writes a case to the store: `{code: 'USSD-' + 4 digits, partner: 'onestop', channel: 'ussd', contact: 'call_back', callbackTime, safeWord, urgency: 'medium', status: 'new', type: null, words: ''}`. It appears live on the One-Stop dashboard. **Never** ask what happened on USSD.
- Show the character count of the current screen under the phone ("Screen length: 98 / 160").
- Info card: "USSD Simulator · basic phone channel", one paragraph (for women without smartphones or data; never asks what happened; only a safe time to call back), buttons **Type \*777#** (auto-types the code) and **Open dashboard**, and a "How to use" list. Note: "Simulated: no real USSD session or call is made. USSD is not end-to-end encrypted, and the dialled code can appear in call history."

## 9. Design tokens (Cerulean theme)

```css
--c-50:#F2F9FC; --c-100:#E2F1F9; --c-200:#BDE5FA; --c-300:#8ED3F6; --c-400:#55BDF1;
--c-500:#1DA7ED; --c-600:#1089C6; --c-700:#0C6997; --c-800:#094B6D; --c-900:#063147;
--ink:#063147; --sub:#3D5566; --line:#D5E6EF; --sos:#B4232A; --bg:#FFFFFF;
/* Cover app (Lemlem Board) */ --cv-bg:#FFFBF7; --cv-ink:#2B1D18; --cv-sub:#6E5A51; --cv-acc:#C8472C; --cv-chip:#F3E8E1;
font-family: 'Lexend', 'Noto Sans Ethiopic', sans-serif;
```
Buttons and banners with white text use `--c-700` (the 600 shade fails contrast with white). Radii: cards 18–22 px, buttons 16 px, pills 999 px. Touch targets ≥ 44 px. Primary button height 56 px.

## 10. Demo script (show this on the Launcher)

1. **Cover app.** Open Her App: it shows Lemlem Board. Type a wrong code: nothing happens. Long-press the logo, enter `1234`: Kova opens.
2. **Find help.** Services → Medical (72-hour banner). Chat → tap "What are my options?", then type a danger word ("ይገድለኛል") to show the crisis card.
3. **Sealed report.** Ask for help → consent → Physical → Sample Legal Aid Centre, "inside the app" → send → note the code and set a PIN.
4. **SOS.** Hold for 3 seconds → silent alert sent (simulated).
5. **Dashboard.** In a second window, sign in as Sample Legal Aid Centre: the new case is at the top. Open it (access log entry), reply, set status to In progress.
6. **Loop + USSD.** Back in Her App → My reports → enter code + PIN → read the reply. Then USSD: dial `*777#` → 1 call me back → evening → this phone → safe word → done. It appears on the One-Stop Centre dashboard. Finish with Quick exit.

## 11. Rules that must hold (check before the pitch)

- [ ] Every name, case and message is fictional. Only 991, 7711 and the EWLA office number are real.
- [ ] Her App never opens straight into Kova after setup; the cover app is always first.
- [ ] Wrong code shows the photo board with no error.
- [ ] Quick exit and Esc work from every Kova screen, and Back doesn't return to Kova.
- [ ] Chat, report draft, self-check answers and checklist ticks are gone after Quick exit or reload.
- [ ] Crisis words always show the crisis card first.
- [ ] Each partner sees only its own cases; opening a case writes to the access log; no export.
- [ ] USSD never asks what happened, and nothing is "sent by SMS".
- [ ] No network requests at runtime (check the browser's Network tab): works offline.
- [ ] Amharic is complete on every Her App screen; English switch changes every string.
- [ ] Text contrast passes WCAG AA; all buttons are real `<button>`/`<a>` with labels.

## 12. Suggested order for a 6-hour sprint

| Time | Milestone |
| --- | --- |
| 0:00–0:45 | Scaffold, tokens, fonts, i18n, demo store with seed + sync, Launcher with Reset |
| 0:45–2:45 | Her App: setup, cover, code pad, quick exit, home, report flow, report code, My reports, SOS |
| 2:45–3:45 | Dashboard: sign-in, table, filters, detail panel, reply, access log, live updates |
| 3:45–4:30 | USSD simulator |
| 4:30–5:30 | Chat, Services, Learn, self-check, checklist, More |
| 5:30–6:00 | Run the demo script end to end in two windows, fix, `npm run build`, test `dist/index.html` offline |

If time runs short, cut in this order: Learn reader pages → checklist → self-check → English switch. Never cut the cover app, quick exit, the report loop or the dashboard.

## 13. Deliverables

- `npm run dev` for development; `npm run build` produces a static `dist/` that works offline. Add `vite-plugin-singlefile` so `dist/index.html` is one file that opens by double-click with no server and no internet.
- `README.md` with how to run, the demo keys and the demo script.
- Optional: deploy `dist/` to GitHub Pages or Vercel for judges.
