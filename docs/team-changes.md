# Team change list

Changes the team agreed on. Claude adds each one here as it comes in and makes them all together once the list is final.

Status: **done**: all 23 items are in the app (built and checked in the browser). Still open: the team's guide video (#6) and a native speaker's check of the new Amharic text (marked DRAFT in src/i18n/am.ts). Decisions the team left to Claude are marked *(Claude's call)*.

**Rule for every item:** apply the change to both the Amharic and the English versions of the app.

| # | Area | Change | Decision / notes |
|---|------|--------|------------------|
| 1 | Her App · setup step 1 | Rename the box heading "የኛ ቃል / Our promise". | "ደህንነትሽን እንዴት እንጠብቃለን" / "How we keep you safe". |
| 2 | Her App · setup step 1 | Make the speaker icon on the "አዳምጪ / Listen" button bigger. | |
| 3 | Her App · setup codes | One code only, the Kova code; the cover code is removed. Any other code opens the board. She types the code twice to confirm it. The Amharic word for password becomes "የይለፍ ቃል". | *(Claude's call)* The team asked for "ይለፍ ቃል"; I'll use the standard spelling "የይለፍ ቃል". Settings becomes "Change my Kova code", and the "Delete everything" text is updated to match. |
| 4 | Her App · contacts | "የምታምኛቸው ሰዎች" becomes "የድንገተኛ ጊዜ ተጠሪ". Contacts are added through a fake demo contact picker, like the photo picker, with placeholder names only. | *(Claude's call)* The English becomes "Emergency contacts". |
| 5 | Her App · SOS (Amharic) | SOS shows in Amharic as "አድኑኝ (SOS)". | English stays "SOS". |
| 6 | Her App · setup | Add a guide page right after the emergency contacts step, showing how to get from the board into Kova, with the team's video. | The video is bundled for offline use; a short, compressed MP4 under about 10 MB is best. Until it arrives, the page shows a placeholder. |
| 7 | Her App · name | Rename "Lemlem Board" to "Kova". | *(Claude's call, see below)* |
| 8a | Her App · code entry | Remove the tick button; a correct code already opens Kova. | |
| 8b | Her App · everywhere | Add a አማርኛ / English switch at the top of Her App. | |
| 9 | Wording (Amharic) | Every "አገልግሎት" becomes "ተቋም". | *(Claude's call)* The English stays "Services" (natural in English). The dashboard Amharic changes too, so both sides match. |
| 10 | Her App · report deletion | Remove "30 days at most / deleted 7 days after handover". A report is deleted only when its case is closed. | Updates the consent text and the report screens. |
| 11 | Report · What happened | Remove the "money" (economic) option; she can describe it in her own words. | *(Claude's call)* Also removed from the dashboard demo cases and filters. |
| 12 | Report (Amharic) | "ፎቶ ጨምሪ" becomes "ፎቶ አስገቢ". | |
| 13 | Report | Remove the "evidence saved" notice to contacts, and the text about it. | Photos stay. |
| 14 | Report / My reports | No separate reply PIN. | *(Claude's call)* Her Kova code already protects the app, so My reports simply lists the reports sent from this phone. The report code stays as a backup: "Find a report with a code" works on a new phone or after a reset. |
| 15 | Report sent | Add a red warning: memorize your case tracking code, because it won't be shown again. | *(Claude's call)* The "tracking word" is the report code (e.g. K7Q2 M8PX). |
| 16 | Services · location | Add cities outside Addis Ababa with places that help women. | *(Claude's call)* Real organizations, researched online from official or reputable sources (government one-stop centres, EWLA branches, women's associations), in cities such as Adama, Bahir Dar, Hawassa, Dire Dawa, Mekelle, Gondar and Jimma. A phone number is added only if a source confirms it; otherwise the entry shows the address or location. Each one is marked "Check before you go". **This changes the CLAUDE.md rule that all data is fictional; the README will say so.** |
| 17 | Navigation | Back returns to the previous page everywhere (e.g. a service opened from the chat goes back to the chat). | Will check every screen. |
| 18 | Services | Every service shows how to reach it: location/address, phone, hours or directions. | Uses the same sources as item 16. Fictional Addis samples get fictional but complete details. |
| 19 | Report progress | Redesign the tracker so it no longer looks like a checklist: a timeline showing where her case is now. | |
| 20 | Red-flag check | Rename "ይህ ደህና ነው?". | **Decided:** "ስለ ሁኔታሽ ንገሪን" / "Tell us about your situation". |
| 21a | Fact or myth (Amharic) | Fix the typo "ያለበሰችው" to "የለበሰችው". | |
| 21b | Phone safety | Remove "ስልክሽን ጠብቂ / Phone safety" completely, with every link to it. | |
| 22 | Wording (Amharic) | "ተማሪ" (the Learn / awareness section) becomes "ግንዛቤ ማስጨበጫ". | English stays "Learn". |
| 23 | "Get ready" checklist | "ለፖሊስ ተዘጋጂ" becomes "ለተቋማት ቅድመ-ዝግጅት", for any service she visits, not just the police. "ፖሊስ ጣቢያ ስትደርሺ" becomes "ተቋማት ስትደርሺ". | The English becomes "Get ready for your visit" and "When you get there". Police-only lines are reworded to fit any service. |

## Item 7 decision: the app is called Kova

- **Kova becomes the public name** of the app: the name under the icon, the board title and the launcher. On the outside, Kova is a photo board app; the help part stays hidden behind her code.
- **Why this is best for the judges:** they see and remember one name throughout the demo. The story is easy to tell: "Kova looks like an ordinary photo board. Only her code opens the help."
- **Safety note for the pitch:** in a real launch, if "Kova" became widely known as a help app, the disguise would be weaker. Two answers: the app could ship under a neutral store name, or let her rename the icon. One line on this in the pitch shows the judges you thought it through.
