// Partner Dashboard text in Amharic and English. Amharic is the default (changed from the
// BRIEF's English-only dashboard at the team's request); staff can switch to English. The choice is kept in localStorage (not sensitive).
// All Amharic here is a DRAFT: have a native speaker check it.
import { useSyncExternalStore } from 'react';
import type { Lang } from '../store';

const KEY = 'kova-dash-lang';
const listeners = new Set<() => void>();
const read = (): Lang => {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'am';
  } catch {
    return 'am';
  }
};
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => e.key === KEY && fn();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
};
const setLang = (l: Lang) => {
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* ignore */
  }
  listeners.forEach((f) => f());
};

export function useDashLang() {
  const lang = useSyncExternalStore(subscribe, read, read);
  return { lang, t: D[lang], setLang };
}

const STAFF_AM: Record<string, string> = {
  Hana: 'ሐና',
  Meron: 'ሜሮን',
  Sara: 'ሳራ',
  Tigist: 'ትዕግሥት',
  'Sgt. Almaz': 'ሳጅን አልማዝ',
  'Sgt. Rahel': 'ሳጅን ራሔል',
  Kova: 'ኮቫ',
};

const pad = (n: number) => String(n).padStart(2, '0');

const en = {
  toggle: 'አማርኛ',
  toggleLabel: 'Switch the dashboard to Amharic',
  staffName: (s: string) => s,
  forServices: 'for services',
  clock: (ts: number) => {
    const d = new Date(ts);
    return `${d.getHours() % 12 || 12}:${pad(d.getMinutes())}`;
  },
  justNow: 'Just now',
  minAgo: (n: number) => `${n} min ago`,
  today: (c: string) => `Today ${c}`,
  yesterday: 'Yesterday',
  daysAgo: (n: number) => `${n} days ago`,
  // sign-in
  chooseOrg: 'Choose your organisation and sign in.',
  organisation: 'Organisation',
  openCases: (n: number) => `${n} open ${n === 1 ? 'case' : 'cases'}`,
  openShort: (n: number) => `${n} open`,
  password: 'Password',
  pwPlaceholder: 'Demo password: demo',
  wrongPw: 'Wrong password. The demo password is “demo”.',
  signIn: 'Sign in',
  signInNote: 'Each service sees only the cases sent to it. No names are shown.',
  demoOnly: 'Demo only. All data is fictional.',
  // shell
  nav: { reports: 'Reports', settings: 'Settings' },
  signOut: 'Sign out',
  privateTitle: 'Private by design',
  privateText: 'Only this service can open its reports. Every view is logged. No export.',
  subtitle: (name: string) => `${name} · demo data`,
  signedInAs: 'Signed in as',
  newReport: 'New report received',
  footer: 'Only this office can open its reports. Every view is logged. No export.',
  // filters and table
  urgency: 'Urgency',
  all: 'All',
  urg: { high: 'High', medium: 'Medium', low: 'Low' } as Record<string, string>,
  callbackReq: 'Call-back request',
  status: 'Status',
  openCasesFilter: 'Open cases',
  search: 'Search by report code',
  th: { report: 'Report', waiting: 'Waiting', type: 'Type', area: 'Area', urgency: 'Urgency', progress: 'Progress', channel: 'Channel', u18: 'U18' },
  progress: { sent: 'Sent', opened: 'Opened', replied: 'Replied', closed: 'Closed' } as Record<string, string>,
  progressFilter: 'Progress',
  wait: (mins: number) => (mins < 1 ? 'under 1 min' : mins < 60 ? `${mins} min` : mins < 1440 ? `${Math.floor(mins / 60)} h ${mins % 60} min` : `${Math.floor(mins / 1440)} d`),
  forwardsIn: (to: string, s: string) => `Goes to ${to} in ${s} if not opened (demo)`,
  forwardedFrom: (from: string) => `Forwarded from ${from}`,
  forwardedNote: (from: string, at: string) => `${from} did not open it in time, so it was forwarded here at ${at}.`,
  logForward: (from: string, at: string) => `Forwarded here from ${from} at ${at}: not opened in time · logged`,
  under18: 'Under 18',
  noMatch: 'No reports match these filters.',
  openHint: 'Click a report to open it. Opening a report is logged.',
  newDot: 'New',
  chan: { app: 'App', ussd: 'USSD' } as Record<string, string>,
  // detail
  back: 'Back to reports',
  time: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' } as Record<string, string>,
  received: (r: string) => `received ${r.toLowerCase()}`,
  viaUssd: 'via USSD',
  u18Badge: 'Under 18 · add child protection',
  ussdWords: 'USSD call-back request. By design, USSD never asks what happened.',
  noWords: '[She chose not to write anything.]',
  whatHappened: 'What she wrote',
  evidence: (n: number) => `Evidence · ${n} photo${n > 1 ? 's' : ''}`,
  viewPhoto: (id: string) => `View photo ${id} (logged)`,
  evNote: 'Each view is logged.',
  callBack: 'Call back',
  anyTime: 'Any time',
  phone: 'Phone',
  otherPhone: 'Another number (given on USSD)',
  samePhone: 'The phone that dialled',
  safeWord: 'Safe word',
  skipped: '— (skipped)',
  messages: 'Messages',
  herReply: 'Her reply',
  replyLabel: 'Reply to her (she reads it in My reports)',
  sendReply: 'Send reply',
  sent: 'Reply sent. She reads it in My reports in Her App.',
  noContact: 'She asked not to be contacted. Record only.',
  callbackOnly: 'Call-back only: she has no in-app code for replies.',
  accessLog: 'Access log',
  notOpened: 'Not opened yet.',
  logOpen: (who: string, at: string) => `Opened by ${who} at ${at} · logged`,
  logPhoto: (id: string, who: string, at: string) => `Viewed photo ${id} by ${who} at ${at} · logged`,
  // photo viewer
  photo: (id: string) => `Photo ${id}`,
  photoAlt: (id: string) => `Evidence photo ${id} (demo placeholder)`,
  close: 'Close',
  added: 'Added',
  stamp: (ts: number) => {
    const d = new Date(ts);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  },
  source: 'Source',
  camera: 'Kova in-app camera',
  gallery: 'Picked from phone',
  check: 'Check',
  checking: 'Checking…',
  matches: (h: string) => `Hash matches (${h}): not changed`,
  changed: 'Hash does not match: file changed',
  viewLogged: 'This view is recorded in the access log.',
  reach: 'How to reach her',
  reachInApp: 'Inside the app only. Write in the reply box below; she reads it in My reports.',
  toReply: 'Go to the reply box',
  reachCall: 'Call her back',
  when: 'When',
  number: 'Number',
  numberApp: 'Not given',
  demoNumber: 'demo number',
  translated: 'English translation for the demo. She wrote in Amharic.',
  safeWordNone: 'None given',
  // Same meaning as USSD and Her App setup: she says the safe word when she cannot talk.
  safeReminder: 'Never say the safe word yourself. If she says it at any point, she can’t talk: say it’s a wrong number, hang up, and log “Not safe to talk”.',
  logCall: 'Log call',
  logCallQ: 'How did the call go?',
  outcome: { reached: 'Reached her', no_answer: 'No answer', not_safe: 'Not safe to talk' } as Record<string, string>,
  callLogged: (o: string) => `Call logged: ${o}`,
  logCallEntry: (o: string, who: string, at: string) => `Call: ${o} · ${who} at ${at} · logged`,
  reachNone: 'She asked not to be contacted. Do not call or message her. This report is a record only.',
  cancel: 'Cancel',
  // other views
  orgLabel: 'Organisation',
  bodyLabel: 'Type',
  forwardLabel: 'Backup',
  forwardText: 'A report not opened within 1 minute (demo; 24 hours in real use) goes to the next best office.',
  staffLabel: 'Staff',
  exportLabel: 'Export',
  exportText: 'Not available, by design.',
};

export type DashStrings = typeof en;

// Amharic uses the Ethiopian clock, as in Her App, with the part of the day so times are never ambiguous.
const amClock = (ts: number) => {
  const d = new Date(ts);
  const h = d.getHours();
  const part = h >= 6 && h < 12 ? 'ጠዋት' : h >= 12 && h < 18 ? 'ከሰዓት' : h >= 18 ? 'ማታ' : 'ሌሊት';
  return `${part} ${(h + 18) % 12 || 12}:${pad(d.getMinutes())}`;
};

const am: DashStrings = {
  toggle: 'English',
  toggleLabel: 'ዳሽቦርዱን ወደ እንግሊዝኛ ቀይር',
  staffName: (s) => STAFF_AM[s] ?? s,
  forServices: 'ለተቋማት',
  clock: amClock,
  justNow: 'አሁን',
  minAgo: (n) => `ከ${n} ደቂቃ በፊት`,
  today: (c) => `ዛሬ ${c}`,
  yesterday: 'ትናንት',
  daysAgo: (n) => `ከ${n} ቀን በፊት`,
  chooseOrg: 'ድርጅትዎን ይምረጡና ይግቡ።',
  organisation: 'ድርጅት',
  openCases: (n) => `${n} ክፍት ጉዳዮች`,
  openShort: (n) => `${n} ክፍት`,
  password: 'የይለፍ ቃል',
  pwPlaceholder: 'የማሳያ የይለፍ ቃል፦ demo',
  wrongPw: 'የይለፍ ቃሉ ትክክል አይደለም። የማሳያው የይለፍ ቃል “demo” ነው።',
  signIn: 'ግባ',
  signInNote: 'እያንዳንዱ ተቋም የሚያየው ለእሱ የተላኩትን ጉዳዮች ብቻ ነው። ስሞች አይታዩም።',
  demoOnly: 'ለማሳያ ብቻ። ሁሉም መረጃ ልብ ወለድ ነው።',
  nav: { reports: 'ሪፖርቶች', settings: 'ቅንብሮች' },
  signOut: 'ውጣ',
  privateTitle: 'ሚስጥራዊነት በመሠረቱ',
  privateText: 'ሪፖርቶቹን መክፈት የሚችለው ይህ ተቋም ብቻ ነው። እያንዳንዱ እይታ ይመዘገባል። ወደ ውጪ መላክ የለም።',
  subtitle: (name) => `${name} · የማሳያ መረጃ`,
  signedInAs: 'የገቡት እንደ',
  newReport: 'አዲስ ሪፖርት ደርሷል',
  footer: 'ሪፖርቶቹን መክፈት የሚችለው ይህ ተቋም ብቻ ነው። እያንዳንዱ እይታ ይመዘገባል። ወደ ውጪ መላክ የለም።',
  urgency: 'አጣዳፊነት',
  all: 'ሁሉም',
  urg: { high: 'ከፍተኛ', medium: 'መካከለኛ', low: 'ዝቅተኛ' },
  callbackReq: 'የመልሶ መደወል ጥያቄ',
  status: 'ሁኔታ',
  openCasesFilter: 'ክፍት ጉዳዮች',
  search: 'በሪፖርት ኮድ ይፈልጉ',
  th: { report: 'ሪፖርት', waiting: 'የቆየበት ጊዜ', type: 'ዓይነት', area: 'አካባቢ', urgency: 'አጣዳፊነት', progress: 'ሂደት', channel: 'መንገድ', u18: 'ከ18 በታች' },
  progress: { sent: 'ተልኳል', opened: 'ተከፍቷል', replied: 'ተመልሷል', closed: 'ተዘግቷል' },
  progressFilter: 'ሂደት',
  wait: (mins) => (mins < 1 ? 'ከ1 ደቂቃ በታች' : mins < 60 ? `${mins} ደቂቃ` : mins < 1440 ? `${Math.floor(mins / 60)} ሰዓት ${mins % 60} ደቂቃ` : `${Math.floor(mins / 1440)} ቀን`),
  forwardsIn: (to, s) => `ካልተከፈተ በ${s} ውስጥ ወደ ${to} ይተላለፋል (ማሳያ)`,
  forwardedFrom: (from) => `ከ${from} የተላለፈ`,
  forwardedNote: (from, at) => `${from} በጊዜው ስላልከፈተው ${at} ላይ ወደዚህ ተላልፏል።`,
  logForward: (from, at) => `ከ${from} ወደዚህ ተላልፏል · ${at} · በጊዜው አልተከፈተም · ተመዝግቧል`,
  under18: 'ከ18 ዓመት በታች',
  noMatch: 'ከእነዚህ ማጣሪያዎች ጋር የሚዛመድ ሪፖርት የለም።',
  openHint: 'ለመክፈት ሪፖርት ይጫኑ። ሪፖርት መክፈት ይመዘገባል።',
  newDot: 'አዲስ',
  chan: { app: 'መተግበሪያ', ussd: 'USSD' },
  back: 'ወደ ሪፖርቶች ተመለስ',
  time: { morning: 'ጠዋት', afternoon: 'ከሰዓት', evening: 'ማታ' },
  received: (r) => `የደረሰው ${r}`,
  viaUssd: 'በUSSD',
  u18Badge: 'ከ18 ዓመት በታች · የሕፃናት ጥበቃን ያካትቱ',
  ussdWords: 'የUSSD የመልሶ መደወል ጥያቄ። USSD በመሠረቱ ምን እንደተፈጠረ አይጠይቅም።',
  noWords: '[ምንም ላለመጻፍ መርጣለች።]',
  whatHappened: 'የጻፈችው',
  evidence: (n) => `ማስረጃ · ${n} ፎቶ`,
  viewPhoto: (id) => `ፎቶ ${id}ን ይመልከቱ (ይመዘገባል)`,
  evNote: 'እያንዳንዱ እይታ ይመዘገባል።',
  callBack: 'መልሶ መደወል',
  anyTime: 'በማንኛውም ጊዜ',
  phone: 'ስልክ',
  otherPhone: 'ሌላ ቁጥር (በUSSD የተሰጠ)',
  samePhone: 'የደወለው ስልክ',
  safeWord: 'የደህንነት ቃል',
  skipped: '— (ተዘሏል)',
  messages: 'መልዕክቶች',
  herReply: 'የእሷ መልስ',
  replyLabel: 'ለእሷ ይመልሱ (በ‹ሪፖርቶቼ› ውስጥ ታነበዋለች)',
  sendReply: 'መልስ ላክ',
  sent: 'መልሱ ተልኳል። በመተግበሪያዋ ‹ሪፖርቶቼ› ውስጥ ታነበዋለች።',
  noContact: 'እንዳይገናኟት ጠይቃለች። ለመዝገብ ብቻ።',
  callbackOnly: 'መልሶ መደወል ብቻ፦ ለመልሶች የመተግበሪያ ኮድ የላትም።',
  accessLog: 'የእይታ መዝገብ',
  notOpened: 'እስካሁን አልተከፈተም።',
  logOpen: (who, at) => `ተከፍቷል · ${who} · ${at} · ተመዝግቧል`,
  logPhoto: (id, who, at) => `ፎቶ ${id} ታይቷል · ${who} · ${at} · ተመዝግቧል`,
  photo: (id) => `ፎቶ ${id}`,
  photoAlt: (id) => `የማስረጃ ፎቶ ${id} (የማሳያ ምትክ)`,
  close: 'ዝጋ',
  added: 'የተጨመረበት',
  stamp: (ts) => {
    const d = new Date(ts);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${amClock(ts)}:${pad(d.getSeconds())}`;
  },
  source: 'ምንጭ',
  camera: 'የኮቫ ካሜራ (በመተግበሪያው ውስጥ)',
  gallery: 'ከስልኩ የተመረጠ',
  check: 'ማረጋገጫ',
  checking: 'እየተረጋገጠ ነው…',
  matches: (h) => `ሃሹ ይዛመዳል (${h})፦ አልተቀየረም`,
  changed: 'ሃሹ አይዛመድም፦ ፋይሉ ተቀይሯል',
  viewLogged: 'ይህ እይታ በእይታ መዝገቡ ተመዝግቧል።',
  reach: 'እንዴት እንደምታገኟት',
  reachInApp: 'በመተግበሪያው ውስጥ ብቻ። ከታች ባለው የመልስ ሳጥን ይጻፉ፤ በ‹ሪፖርቶቼ› ውስጥ ታነበዋለች።',
  toReply: 'ወደ መልስ ሳጥኑ ይሂዱ',
  reachCall: 'መልሰው ይደውሉላት',
  when: 'መቼ',
  number: 'ስልክ ቁጥር',
  numberApp: 'አልተሰጠም',
  demoNumber: 'የማሳያ ቁጥር',
  translated: 'ለማሳያ የተተረጎመ እንግሊዝኛ። እሷ በአማርኛ ጽፋለች።',
  safeWordNone: 'አልተሰጠም',
  safeReminder: 'የደህንነት ቃሉን እርስዎ በጭራሽ አይናገሩ። በማንኛውም ጊዜ እሷ ቃሉን ከተናገረች መነጋገር አትችልም፦ የተሳሳተ ቁጥር እንደደወሉ ተናግረው ስልኩን ይዝጉ፣ ከዚያም ‹ለመነጋገር አስተማማኝ አልነበረም› ብለው ይመዝግቡ።',
  logCall: 'ጥሪውን መዝግብ',
  logCallQ: 'ጥሪው እንዴት ነበር?',
  outcome: { reached: 'ተገኝታለች', no_answer: 'አልመለሰችም', not_safe: 'ለመነጋገር አስተማማኝ አልነበረም' },
  callLogged: (o) => `ጥሪው ተመዝግቧል፦ ${o}`,
  logCallEntry: (o, who, at) => `ጥሪ፦ ${o} · ${who} · ${at} · ተመዝግቧል`,
  reachNone: 'እንዳይገናኟት ጠይቃለች። አይደውሉላት፣ መልዕክትም አይላኩ። ይህ ሪፖርት ለመዝገብ ብቻ ነው።',
  cancel: 'ይቅር',
  orgLabel: 'ድርጅት',
  bodyLabel: 'ዓይነት',
  forwardLabel: 'ተጠባባቂ',
  forwardText: 'በ1 ደቂቃ ውስጥ ያልተከፈተ ሪፖርት (ማሳያ፤ በእውነተኛ አጠቃቀም 24 ሰዓት) ወደሚቀጥለው ተስማሚ ተቋም ይተላለፋል።',
  staffLabel: 'ሰራተኞች',
  exportLabel: 'ወደ ውጪ መላክ',
  exportText: 'በመሠረቱ አይቻልም።',
};

const D: Record<Lang, DashStrings> = { en, am };

/** Suggested first reply, per office, in both languages (so she reads it in her own language). */
export const REPLY_TEMPLATES: Record<string, { am: string; en: string }> = {
  cwpu: {
    en: 'Hello. We received your report. You can file it with us, and we can arrange protection. When is a safe time to call?',
    am: 'ሰላም። ሪፖርትሽን አግኝተናል። ጉዳዩን እኛ ጋር መመዝገብ ትችያለሽ፤ ጥበቃም ልናመቻች እንችላለን። መቼ ብንደውል ይመችሻል?',
  },
  onestop: {
    en: 'Hello. We received your report. You can come to the one-stop centre for free medical care, a medical certificate and counselling. When is a safe time to call?',
    am: 'ሰላም። ሪፖርትሽን አግኝተናል። ነፃ ሕክምና፣ የሕክምና ማስረጃና ምክር ለማግኘት ወደ ማዕከሉ መምጣት ትችያለሽ። መቼ ብንደውል ይመችሻል?',
  },
  social: {
    en: 'Hello. We received your report. We can arrange a safe shelter and support for you and your children. When is a safe time to call?',
    am: 'ሰላም። ሪፖርትሽን አግኝተናል። ለአንቺና ለልጆችሽ አስተማማኝ መጠለያና ድጋፍ ልናመቻች እንችላለን። መቼ ብንደውል ይመችሻል?',
  },
};
