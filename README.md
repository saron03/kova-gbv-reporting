# Kova

**A hidden app that helps a woman report abuse privately and get a reply from the right government office.**

Built by **Team Kova** for the **BRUH-Enat Women's Tech Innovation Hackathon 2026**,
Track 1: Reporting GBV & Accessing Support. *Her Safety, Our Innovation: Building Safer Futures.*

| | |
| --- | --- |
| **Live demo** | https://zingy-macaron-7a1f05.netlify.app/ |
| **Demo video** | https://drive.google.com/file/d/1QoOygIZ27L-WMBO25P2YBuBAwYJn-5mt/view?usp=sharing |
| **Code** | https://github.com/saron03/kova-gbv-reporting |

> **Demo mode, synthetic data only.** Every case, person and Addis Ababa service in this demo is fictional.
> No real survivor information is used anywhere.

---

## Contents

- [The problem](#the-problem)
- [What Kova does](#what-kova-does)
- [Try it in 3 minutes](#try-it-in-3-minutes)
- [The three parts](#the-three-parts)
- [Routing to the right government office](#routing-to-the-right-government-office)
- [Safety and privacy](#safety-and-privacy)
- [What works today, and what is simulated](#what-works-today-and-what-is-simulated)
- [Run it locally](#run-it-locally)
- [How it is built](#how-it-is-built)
- [Project structure](#project-structure)
- [Languages](#languages)
- [Roadmap](#roadmap)
- [Team](#team)
- [Data and credits](#data-and-credits)

---

## The problem

According to the Ethiopia Demographic and Health Survey (EDHS 2024-25), **24%** of women have experienced physical
violence, **8%** sexual violence, and **58% told no one**.

Help exists: the Police Child and Women Protection Units, hospital one-stop centres, the 7711 GBV helpline. But asking
for it is risky when the person hurting her can check her phone. Kova is built for that woman: someone who needs help
quietly, on a phone that may be watched.

## What Kova does

1. **Hidden in plain sight.** Kova looks like an ordinary photo board app. Only her own code opens the help inside.
   Any other code just shows the photo board, with no error.
2. **Report to the right office.** A few simple questions, and Kova suggests the right government office, with a
   backup office if the first one does not open the report in time. She can always choose another office.
3. **Get a reply.** The office answers inside the app, or calls her at a time she chose, with a safe word.
   Women without a smartphone can use a USSD menu (simulated in the demo).

## Try it in 3 minutes

Open the [live demo](https://zingy-macaron-7a1f05.netlify.app/). Use two browser windows side by side.

| Part | Address (add to the live link) | How to get in |
| --- | --- | --- |
| Survivor app | `/#/app` | First run: set your own 4-digit Kova code. Then long-press the photo board logo and type it |
| Partner dashboard | `/#/dashboard` | Pick an office. Password: `demo` |
| USSD simulator | `/#/ussd` | Dial `*777#` |

1. Open the survivor app. Set a Kova code, long-press the logo, enter the code.
2. Tap **Report abuse**: Physical, "Report it to the police", **Call me back**, any phone number. Send it.
3. In a second window, open the dashboard as **Police CWPU** (password `demo`). Your report is at the top, with a
   1-minute countdown.
4. Leave it unopened. After 1 minute it moves to the **One-Stop Centre**, marked "Forwarded from…", with a line in the
   access log.
5. Sign in as the One-Stop Centre, open it, reply. Back in the app, read the reply in **My reports**.

Also worth trying: **Services** (help centres in Addis Ababa and 8 more cities), **Chat** (type
"My husband has been hitting me and I am very scared"), **SOS** (hold for 3 seconds), and **Exit** (the quick exit
back to the photo board).

## The three parts

All three share one data store, so a report sent in one window appears in the other straight away.

### 1. Survivor app (`#/app`)

- **Cover app:** a photo board called Kova. A long-press on the logo opens a code pad; only her Kova code opens the help.
- **First-run setup:** language, her Kova code (typed twice), emergency contacts picked from a demo phonebook, and a
  short guide on how to open Kova.
- **Home:** Report abuse, Find a service, Talk to Kova, My reports, the 7711 and 991 hotlines, and SOS.
- **Report abuse:** consent screen → what happened (with "Are you in danger right now?" and "What do you need now?") →
  optional photos → choose the office (with Kova's suggestion and the backup) → how to reach her (in the app only,
  call me back with time and phone number, or don't contact me) → check and send. A one-time case tracking code is
  shown once, with a warning to memorize it.
- **My reports:** every report sent from this phone, with a timeline (sent, sent on to the backup, opened, replied)
  and the office's replies. "Find a report with a code" works on a new phone.
- **Find a service:** help centres by category and city, each with how to reach it. Listings outside Addis Ababa are
  real organisations from public sources, marked "Check before you go".
- **Talk to Kova:** a guide chat with fixed answers written by the team (no AI model). Danger words show 991 and 7711
  first. When she says she is being hurt, it comforts her, says it is not her fault, shows her options and offers to
  start a report.
- **Learn:** short awareness cards, a red-flag check ("Tell us about your situation"), fact or myth, and a checklist to
  get ready for a visit.
- **SOS:** hold for 3 seconds to send a silent alert to her emergency contacts (simulated in the demo).
- **Quick exit:** the Exit button, the Esc key, a 2-minute auto-lock and any reload all wipe the screen and go back to
  the photo board.

### 2. Partner dashboard (`#/dashboard`)

Three fictional accounts, one for each government body. Password: `demo`.

| Account | Body |
| --- | --- |
| Sample Police CWPU – Bole | Police Child and Women Protection Unit |
| Sample One-Stop Centre – Hospital | Hospital-based one-stop centre |
| Sample Women, Children and Social Affairs Office – Bole | Women, Children and Social Affairs Office |

- Each office sees **only its own reports**.
- **Inbox:** urgency, report type, area, time waiting, progress (sent / opened / replied / closed), channel and an
  under-18 flag. Filters for urgency and progress, and search by code. New reports appear live, highlighted.
- **Unopened reports** show a countdown to the move to the backup office; forwarded reports say where they came from.
- **Case page:** how to reach her (following her choice; for call-backs: time, phone number and safe word, and a
  "Log call" button), what she wrote, photos (each view is logged, with a SHA-256 check), status, messages, and a reply
  box with a suggested first reply for that office, in Amharic and English.
- **Access log:** every open, photo view, call and forward is recorded. There is **no export**.
- Amharic by default, with an English switch. In Amharic, times use the Ethiopian clock.

### 3. USSD simulator (`#/ussd`)

A basic phone that dials `*777#`. It asks only for a safe time to call back, which phone, and a safe word. It never
asks what happened, because USSD is not encrypted. The request appears on the One-Stop Centre dashboard.

## Routing to the right government office

The report suggests one office and explains why; she can always choose another. The rules (`src/routing.ts`):

| Situation | Suggested office |
| --- | --- |
| She is under 18 | Women, Children and Social Affairs Office (child protection) first |
| She is in danger now, or wants to report a crime | Police CWPU |
| Sexual assault in the last 72 hours, or she needs medical care | One-Stop Centre |
| She needs shelter or support, or a child is involved | Women, Children and Social Affairs Office |

The next best office becomes the **backup**. If a report is not opened in time, it moves there once, with a line in
the access log and a step in her timeline. The time limit is **1 minute in the demo** (24 hours in real use).

## Safety and privacy

- **The app hides itself.** From the outside it is a photo board. A wrong code shows the board, with no error.
- **Nothing sensitive is kept on her phone.** Chats, the report draft, self-check answers and the one-time code live
  in memory only and are wiped by Exit, Esc, the 2-minute auto-lock or a reload. The phone keeps only the setup
  values (Kova code, emergency contacts, safe word) and the codes of reports sent from it.
- **Only the office she chooses can open her report** (or the backup, if it is not opened in time). Every view is
  logged, and nothing can be exported.
- **Reports are deleted when her case is closed.**
- **No name is needed.** A phone number is asked only if she wants a call back.
- **Calls are on her terms:** she picks the time, and a safe word tells the caller she cannot talk.
- **No AI model in the demo.** The guide chat uses fixed answers written by the team, with danger words checked first.
  Real people answer every report.

## What works today, and what is simulated

| Works end to end in the live demo | Simulated in the demo | Not built yet |
| --- | --- | --- |
| Hidden app and Kova code | SOS alert (nothing is really sent) | A server, and encryption of each report |
| Report with routing and backup forwarding | USSD (a simulator in the browser) | SMS gateway for SOS and call-backs |
| Office inbox, replies, access log | Photos (sample images; no camera) | Afaan Oromo, Tigrinya, audio |
| Her report timeline in My reports | Call-backs (logged; no real call) | An AI guide |
| Amharic and English, offline single file | "Listen" button (audio coming) | Fingerprint or face unlock (optional, off by default) |

## Run it locally

Requires [Node.js](https://nodejs.org/) 18 or newer.

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm run build      # builds dist/index.html: one file, works offline
npm run preview    # serves the build at http://localhost:4173
```

`dist/index.html` is a single file with the fonts, code and data inside it. You can double-click it with Wi-Fi off
and it works. For the two-window demo, `npm run preview` (or any static server) is the safest choice.

**Deploy:** upload `dist/index.html` to any static host (the live demo uses Netlify). No server is needed.

**Reset the demo:** clear the site's storage in the browser (DevTools → Application → Local storage → delete
`kova-demo-v1`). The 13 sample cases come back on the next load.

## How it is built

- **Stack:** Vite, React 18, TypeScript, React Router (HashRouter). Front end only: no backend, no AI model, no real
  SMS. Fonts are bundled, so it runs offline.
- **Shared data store** (`src/store.ts`): one object in `localStorage` under `kova-demo-v1`
  (`{ cases, auditLog, setup, version }`). Every write goes through `store.update(fn)`, which saves and tells other
  windows through the `storage` event and a `BroadcastChannel`.
- **Survivor app state** (`src/app/ctx.tsx`): everything sensitive stays in React memory only.
- **Routing and forwarding** (`src/routing.ts`): `rank()` and `route()` pick the office and the backup;
  `forwardOverdue()` runs every second in any open window and moves overdue reports once.
- **Evidence** (`src/evidence.ts`): each photo is stored with the time added and a SHA-256 hash, checked again when an
  office opens it.
- **A real version would add:** a server that seals each report for its office (for example a libsodium sealed box),
  an SMS gateway with a registered sender ID, and a USSD code from a telecom.

## Project structure

```
src/
  App.tsx              routes: launcher, survivor app, dashboard, USSD
  Launcher.tsx         landing page with the three demo parts
  store.ts             shared demo data store (localStorage + BroadcastChannel)
  routing.ts           office suggestion, backup and forwarding timer
  evidence.ts          sample photos and SHA-256 hashing
  app/                 survivor app: cover, setup, home, report, my reports, services, chat, learn, SOS
  dashboard/           partner dashboard: sign-in, inbox, case page, Amharic/English text
  ussd/                USSD simulator
  i18n/                survivor app text: am.ts (Amharic) and en.ts (English)
  data/                demo data: offices and cases, services, chat answers
  assets/              photo board pictures, guide video slot
docs/
  team-changes.md      list of changes the team agreed on
  pitch/               pitch deck (.pptx and .pdf)
```

## Languages

Amharic is the main language; English is one tap away on every screen of the survivor app and the dashboard.
The Amharic text is a draft and is being checked by a native speaker. Afaan Oromo and Tigrinya are planned.

## Roadmap

- **Next 30 days:** native-speaker check of all Amharic text; a real server that seals each report.
- **Next 3 months:** pilot in Addis Ababa with a Police CWPU, a one-stop centre and a Women, Children and Social
  Affairs office, under an information-sharing agreement. First user tests with women, advocates and GBV workers,
  using no real case data.
- **Within a year:** SMS and USSD through a telecom, Afaan Oromo and Tigrinya, audio, and more regions.

**How we will measure success:** time to first reply, share of reports opened before the backup timer, and referrals
completed.

## Team

**Team Kova**

| Name | Role |
| --- | --- |
| Bezawit Girma | Software developer: built the app and dashboard |
| Mekdelawit Andualem | AI developer: guide chat and its safety rules |
| Saron Yitbareck | AI developer: guide chat and its safety rules |
| Milka Yitbareck | AI developer: guide chat and its safety rules |
| Melat Alamenew | Lawyer: checked referral paths, consent and legal steps |

## Data and credits

- **All cases, people and Addis Ababa services are fictional.** Demo phone numbers are fictional (+251 900 000 1xx).
- **Real:** the hotlines 7711 and 991, the EWLA office number, and the service listings outside Addis Ababa (real
  organisations from public reports, each linked to its source and marked "Check before you go"; a phone number is
  listed only when a source confirmed it).
- **Fonts:** Lexend and Noto Sans Ethiopic in the app; Poppins and Inter in the pitch deck (all SIL Open Font License).
- **Photo board pictures** come from Wikimedia Commons (500 px copies in `src/assets/board/`). None shows an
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

If you are in danger in Ethiopia, call **991** (police) or **7711** (GBV helpline).
