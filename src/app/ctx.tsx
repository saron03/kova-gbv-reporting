// Her App in-memory session. Everything secret lives here, in React memory only,
// and is wiped by Quick exit, Esc, auto-lock and reload.
import { createContext, useContext } from 'react';
import type { Evidence } from '../evidence';
import type { CaseType, Contact, Lang } from '../store';
import type { BodyId, Need } from '../routing';
import type { Strings } from '../i18n/en';

export interface ReportDraft {
  types: CaseType[];
  words: string;
  danger: boolean;
  contact: Contact;
  callbackTime: string;
  under18: boolean;
  photos: Evidence[];
  /** Optional: what she needs now (steers which body is suggested). */
  needs: Need[];
  /** Sexual assault: did it happen in the last 3 days? null = not answered. */
  recent72: boolean | null;
  /** The body she picked instead of the suggested one. */
  choice?: BodyId;
  /** Only when she asks to be called back. */
  phone: string;
}

export interface ChatMsg {
  id: number;
  role: 'kova' | 'her';
  kind?: 'greeting' | 'answer' | 'crisis' | 'fallback' | 'typing' | 'disclosure' | 'yes' | 'no';
  /** On a disclosure: the report type her words point to (pre-ticked if she says yes). */
  hint?: string;
  text?: string;
  removed?: boolean;
  cards?: string[];
  actions?: string[];
}

export interface Session {
  unlocked: boolean;
  draft: ReportDraft;
  issued: { code: string; partner: string; contact: Contact; callbackTime: string; photos: number } | null;
  chat: ChatMsg[];
  selfcheck: { idx: number; answers: Record<string, string> };
  checklist: Record<string, boolean>;
  openReport: string | null;
}

export const emptyDraft = (): ReportDraft => ({
  types: [],
  words: '',
  danger: false,
  contact: 'in_app',
  callbackTime: 'evening',
  under18: false,
  photos: [],
  needs: [],
  recent72: null,
  phone: '',
});

export const initialSession = (): Session => ({
  unlocked: false,
  draft: emptyDraft(),
  issued: null,
  chat: [],
  selfcheck: { idx: 0, answers: {} },
  checklist: {},
  openReport: null,
});

export interface AppCtx {
  lang: Lang;
  t: Strings;
  setLang: (l: Lang) => void;
  s: Session;
  set: (fn: (s: Session) => Session) => void;
  quickExit: () => void;
  unlock: () => void;
  toast: (msg: string) => void;
}

export const Ctx = createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => useContext(Ctx);

const DAYS = {
  am: ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

/** "Mon 9:12" in English; Amharic uses Ethiopian clock hours ("ሰኞ 3:12"), as in the design. */
export function fmtDayTime(lang: Lang, ts: number) {
  const d = new Date(ts);
  const h = d.getHours();
  const hour = lang === 'am' ? (h + 18) % 12 || 12 : h % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${DAYS[lang][d.getDay()]} ${hour}:${m}`;
}
