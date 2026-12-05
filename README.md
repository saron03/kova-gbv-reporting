<<<<<<< HEAD
# Kova demo

Front-end-only demo of **Kova** for the BRUH-Enat Women's Tech Innovation Hackathon 2026
(Track 01: Reporting GBV and Accessing Support). Three parts share one dummy data store in the browser:

1. **Her App** (`#/app`): the survivor app in a phone frame, hidden inside a photo board app. The public app name is **Kova**; the help inside opens only with her code.
2. **Partner Dashboard** (`#/dashboard`): where services receive and answer reports.
3. **USSD Simulator** (`#/ussd`): a basic phone that dials `*777#`.

The **Launcher** (`#/`) opens each part, shows the demo script and the demo keys, and has **Reset demo**.

No backend, no real AI, no real SMS. **All cases, people and Addis Ababa services are fictional.** Real: 991, 7711, the EWLA office number, and the service listings outside Addis Ababa (real organizations from public reports, each linked to its source and marked "Check before you go"; no phone number is listed unless a source confirmed it).

## Run it

```bash
npm install
npm run dev        # development, http://localhost:5173
npm run build      # makes dist/index.html: one file, works offline
npm run preview    # serves dist/ at http://localhost:4173
```

`dist/index.html` is a single file (fonts, code and data inlined). Double-click it with Wi-Fi off: it works.
For the live two-window demo, `npm run preview` (or any local static server) is the safest choice; it also works
from `file://` in Chrome and Edge, where both windows share `localStorage`.

## Demo keys

| What | Value |
| --- | --- |
| Kova code | set in setup (typed twice), e.g. `1234`. It is the only code: any other code goes back to the photo board, no error |
| Seed case | `K7Q2 M8PX` (listed in My reports after setup; no PIN any more) |
| USSD | `*777#` |
| Dashboard password | `demo` |

## Demo script

1. **Cover app.** Open Her App: it shows the Kova photo board. Long-press the logo, type a wrong code: back to the board. Type her code: Kova opens (no tick key: it opens after 4 digits).
2. **Find help.** Services → Medical (72-hour banner). Chat → tap "What are my options?", then type "ባለቤቴ ለረጅም ጊዜ ይመታኛል፤ በጣም ፈርቻለሁ" (or "My husband has been hitting me for a while and I am very scared"): Kova comforts her, says it is not her fault, shows 7711 and help centres, and offers to help her report. Tap **Okay** → **Start my report** (Physical is already ticked). A danger word ("ይገድለኛል") still shows the crisis card first.
3. **Sealed report.** Report abuse → consent → Physical, need "Police" → the Police CWPU is suggested (she can choose another office; the One-Stop Centre is the backup) → "Call me back" → phone number → send → the case tracking code appears once, with a red "memorize this code" warning.
4. **SOS.** Hold for 3 seconds → silent alert sent (simulated).
5. **Dashboard + backup.** In a second window, sign in as the Police CWPU: the new case is at the top with her phone number and a 1-minute countdown. Leave it unopened: it moves to the One-Stop Centre inbox ("Forwarded from…", plus an access-log line), and her timeline shows "Sent on to…". Sign in as the One-Stop Centre, open it, reply.
6. **Loop + USSD.** Back in Her App → My reports → the report is listed (her Kova code already protects the app) → open it: timeline and reply. Then USSD: dial `*777#` → 1 call me back → evening → this phone → safe word → done. It appears on the One-Stop Centre dashboard. Finish with Quick exit.

First run of Her App starts with a 4-step setup: language; one Kova code typed twice; emergency contacts picked from a demo phonebook (sample names only); a guide page with the video on how to open Kova. **Reset demo** on the Launcher
clears it and re-seeds the 13 sample cases.

## Three government offices and routing

The dashboard has exactly three fictional accounts, one per government body (password `demo`): **Police Child and
Women Protection Unit (CWPU)**, **One-Stop Centre (hospital)**, **Women, Children and Social Affairs Office**. No NGO
receives reports; EWLA and the others stay in the service directory and the chat only. The report suggests one office
and she can choose another (`src/routing.ts`):

- under 18 → Social Affairs (child protection) first
- danger now, or a crime to report → CWPU
- sexual assault in the last 72 hours, or medical need → One-Stop Centre
- needs shelter or support, or it involves a child → Social Affairs

The next best office is the backup. A report not opened within **1 minute in the demo** (24 hours in real use) moves
there once, with a line in the access log and a step in her timeline. Each inbox shows urgency, type, area, time
waiting, progress (sent / opened / replied / closed) and, on the case page, a reply box with that office's suggested
first reply. If she allows a call back, she gives a phone number in the report and the office sees it. Demo numbers
are fictional (+251 900 000 1xx).

## How it works

- `src/store.ts`: one object in `localStorage` under `kova-demo-v1` (`{cases, auditLog, setup, version}`). Every write
  goes through `store.update(fn)`, which saves and notifies other windows with the `storage` event and a
  `BroadcastChannel('kova-demo')`.
- Her App keeps every secret (chat, report draft, self-check answers, checklist ticks, the one-time report code) in
  React memory only (`src/app/ctx.tsx`). Quick exit, Esc, the 2-minute auto-lock and a reload all wipe it and show the
  photo board. The only things Her App writes to storage are the setup values (Kova code, emergency contacts, safe word, the codes of reports sent from this phone) and the sent report. A real version would encrypt that list under the Kova code.
- Data: `src/data/*.json` (copied from `docs/buildpack/data`). Text: `src/i18n/am.ts` and `src/i18n/en.ts`.
- The "Your rights" Learn card is pitch-only and hidden: set `SHOW_RIGHTS` in `src/app/Learn.tsx` to show it with a
  "Coming next" tag.

## Before the pitch

- Amharic text is a draft. Strings not taken from the designs are marked `// DRAFT` in `src/i18n/am.ts` (plus the
  staff-name spellings in `src/app/MyReports.tsx`): have a native speaker check them.
- Real encryption is not in the demo. Say in the pitch that the real version seals each report with the partner's
  public key (libsodium sealed box).
- Biometrics are pitch-only, not in the demo. Say: fingerprint or face unlock is an option she turns on herself, off
  by default, and the Kova code always works. A code is safer than a fingerprint because an abuser can force her finger
  or face onto the phone (for example while she sleeps), and a fingerprint prompt on a photo app gives the cover away.

## Photo credits

The photo board pictures come from Wikimedia Commons (500 px copies, bundled in `src/assets/board/`). None shows an
identifiable face.

| Tile | Photo | Author | Licence |
| --- | --- | --- | --- |
| Kitchen ideas | [Sustainable Kitchen](https://commons.wikimedia.org/wiki/File:Sustainable_Kitchen_-_Flickr_-_Jeremy_Levine_Design.jpg) | Jeremy Levine | CC BY 2.0 |
| Hair styles | [Vlecht, close-up](https://commons.wikimedia.org/wiki/File:Vlecht,_close-up.jpg) | Ciell | CC BY-SA 4.0 |
| Balcony plants | [Balcony in Stockholm 2020](https://commons.wikimedia.org/wiki/File:Balcony_in_Stockholm_2020.jpg) | Frankie Fouganthin | CC BY-SA 4.0 |
| Living room | [Cozy living room with a yellow sofa](https://commons.wikimedia.org/wiki/File:Cozy_living_room_setting_with_a_yellow_sofa_and_a_coffee_table_adorned_with_cups_and_a_flower_pot.jpg) | Shixart1985 | CC BY 2.0 |
| Weekend recipes | [Misir Wot and Gomen Besiga](https://commons.wikimedia.org/wiki/File:Misir_Wot_and_Gomen_Besiga_-_Abyssinia,_Brighton.jpg) | Andy Li | CC0 |
| Wedding outfits | [Habesha Dress](https://commons.wikimedia.org/wiki/File:Habesha_Dress.jpg) | Alexamanuel9 | CC BY-SA 4.0 |
| Coffee corner | [Ethiopian coffee ceremony, jebena and finjan](https://commons.wikimedia.org/wiki/File:Ethiopian_coffee_ceremony_jebena_and_finjan.jpg) | Miraethiopia | CC BY-SA 4.0 |
| Garden pots | [Flower pots at Rose Garden, Ooty](https://commons.wikimedia.org/wiki/File:Flower_pots_at_Rose_Garden,_Ooty.jpg) | Rangan Datta Wiki | CC BY-SA 4.0 |

## Chat: when she says she is being hurt

`disclosure` in `src/data/chatbot.json` (checked after the crisis words, before the other topics). Messages like
"my husband is hitting me", "I am being abused", "I am very scared", "ይመታኛል", "ፈርቻለሁ" get one reply that:
comforts her and says it is not her fault → "Now I can show you what you can do to move forward" → 7711, Sample Legal
Aid, One-Stop Centre, counselling → "Shall we start a private report?" with **Okay** / **Not now** buttons. A typed yes
("okay", "yes", "እሺ", "አዎ") opens the report flow with Physical pre-ticked if she mentioned being hit. The Amharic
replies are a DRAFT.

## Dashboard language and layout

- **Language:** an **አማርኛ / English** switch sits on the sign-in page and in the dashboard header. **Amharic is the
  default** (the brief said English-only; changed at the team's request). The choice is remembered in `localStorage`
  (`kova-dash-lang`). Text: `src/dashboard/i18n.ts` (Amharic is a DRAFT). In Amharic, times use the Ethiopian clock
  with the part of the day ("ጠዋት 4:02").
- **Simplified:** the list has urgency and status filters and search by code, plus the live new-report highlight and
  toast. Menu: Reports, Settings, Sign out (the guidelines assistant is not in the demo). Removed: assign, private note,
  My cases, Directory, area and type filters, header stats. One fixed staff member per partner (the first in
  `partners`) signs the access log.
- **Case page:** clicking a report opens it as a full page with **Back to reports** (filters and search are kept).
  At the top, **How to reach her** follows her contact choice:
  - in the app: points to the reply box;
  - call back: time window, number, safe word and the reminder "Never say the safe word yourself. If she says it, she can't talk…" (same
    meaning as USSD and Her App setup), plus **Log call** with
    Reached her / No answer / Not safe to talk, each added to the access log;
  - don't contact me: says so, with no call option and no reply box.
  Then her words (and evidence photos), status, messages and reply box, and the access log.
- The suggested first reply is stored in both languages, so she reads it in her own language.

## Report photos (evidence)

An optional **Add photos** step comes after "What happened" (`#/app/report/photos`, `AddPhotos` in `src/app/Report.tsx`).

- **Kova camera** and **Choose a photo** are in-app only and make placeholder images (`placeholderPhoto` in
  `src/evidence.ts`). No real camera, gallery or file is ever opened. Up to 4 photos.
- Each photo is stored with the time it was added and a SHA-256 hash of its bytes (Web Crypto, with a built-in JS
  fallback). Photos stay in memory until she sends; then they go only into her report for the chosen service.
- **Dashboard:** the report shows blurred thumbnails. Opening one shows the photo, time, source and full hash, re-checks
  the hash, and writes "Viewed photo P1 by …" to the access log.
- Emergency contacts get nothing about photos (the earlier "Evidence saved" notice was removed at the team's request).
- The step's Amharic text is a DRAFT.

## Team changes (December 2026)

The full list, with each decision, is in `docs/team-changes.md`. In short:

- **Wording, both languages:** "How we keep you safe" (ደህንነትሽን እንዴት እንጠብቃለን); "የይለፍ ቃል" for the Kova code;
  "የድንገተኛ ጊዜ ተጠሪ" / Emergency contacts; "አድኑኝ (SOS)" in Amharic; "ተቋም" replaces "አገልግሎት" (one-stop and
  counselling centre names keep "አገልግሎት ማዕከል"); "ግንዛቤ ማስጨበጫ" for Learn; "ስለ ሁኔታሽ ንገሪን" / Tell us about your
  situation; "ለተቋማት ቅድመ-ዝግጅት" / Get ready for your visit; "ፎቶ አስገቢ"; typo fix "የለበሰችው".
- **Removed:** the cover code, the reply PIN, the "money" report type (also from the seed cases), the "Evidence saved"
  notice to contacts, the phone safety card, the tick key on code pads.
- **Added:** language switch at the top of every Kova screen; Back goes to the previous page; guide page (put the
  team's video in `src/assets/guide/` as one .mp4 or .webm file and rebuild; until then a placeholder shows, and the
  guide can be opened again from More); My reports lists her reports and drops a report once its case is closed;
  progress shown as a timeline; services in 8 more cities, and every service card shows how to reach it.
- Store version is now 2, so an older saved demo state is replaced by a fresh seed on first load.
=======
# kova-gbv-reporting
>>>>>>> e21d0c2831a1a7d533edca50a6a407427d6f2806
