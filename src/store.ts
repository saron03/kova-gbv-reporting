// Shared demo store: one object in localStorage, synced across windows with the
// `storage` event and a BroadcastChannel. Survivor-side secrets never go here.
import { useSyncExternalStore } from 'react';
import seed from './data/partners-and-cases.json';
import type { Evidence } from './evidence';

export type Lang = 'am' | 'en';
export type CaseType = 'physical' | 'sexual' | 'emotional' | 'money' | 'online' | 'other';
export type Status = 'new' | 'in_progress' | 'referred' | 'closed';
export type Urgency = 'high' | 'medium' | 'low';
export type Contact = 'in_app' | 'call_back' | 'no_contact';

export interface Message {
  from: 'partner' | 'her';
  staff?: string;
  at: number;
  text?: string;
  am?: string;
  en?: string;
}

export interface Case {
  code: string;
  pin: string | null;
  partner: string;
  backup: string;
  channel: 'app' | 'ussd';
  receivedAt: number;
  openedAt?: number;
  type: CaseType | null;
  types?: CaseType[];
  area: string;
  urgency: Urgency;
  status: Status;
  assigned: string | null;
  contact: Contact;
  callbackTime?: string;
  safeWord?: string;
  callbackPhone?: string;
  under18: boolean;
  words: string;
  /** English version of her words, for seed cases only (so judges can read them in English). */
  wordsEn?: string;
  messages: Message[];
  notes: string;
  /** Photos she added (placeholders in the demo), each with its time and SHA-256 hash. */
  evidence?: Evidence[];
  /** Demo backup timer: if still unopened at this time, the report moves to `backup`. */
  forwardAt?: number;
  /** Set once a report was moved to the backup body: where it came from and when. */
  forwardedFrom?: string;
  forwardedAt?: number;
}

export interface AuditEntry {
  code: string;
  partner: string;
  staff: string;
  at: number;
  /** What happened: the report was opened (default), a photo was viewed, or a call was logged. */
  action?: 'open' | 'evidence' | 'call' | 'forward';
  /** Photo id for 'evidence'; call outcome for 'call'; the body it came from for 'forward'. */
  item?: string;
}

export interface DemoContact {
  name: string;
  nameEn: string;
  message: { am: string; en: string };
  means: { am: string; en: string } | null;
}

export interface Setup {
  done?: boolean;
  wiped?: boolean;
  lang?: Lang;
  /** The one code that opens Kova. Any other code shows the board. */
  kovaCode?: string;
  safeWord?: string;
  /** Emergency contacts she picked from the demo phonebook. */
  contacts?: DemoContact[];
  /** Codes of reports sent from this phone, so My reports can list them behind the Kova code. */
  myReports?: string[];
}

export interface DemoState {
  version: number;
  cases: Case[];
  auditLog: AuditEntry[];
  setup: Setup | null;
}

const KEY = 'kova-demo-v1';
const VERSION = 3; // 3: three government bodies, routing and forwarding, phone for call-back
const MIN = 60000;

export function seedCases(): Case[] {
  const now = Date.now();
  return seed.cases.map((c) => {
    const { receivedMinutesAgo, openedMinutesAgo, forwardedMinutesAgo, messages, ...rest } = c as typeof c & {
      openedMinutesAgo?: number;
      forwardedMinutesAgo?: number;
    };
    return {
      ...(rest as unknown as Case),
      receivedAt: now - receivedMinutesAgo * MIN,
      openedAt: openedMinutesAgo != null ? now - openedMinutesAgo * MIN : undefined,
      forwardedAt: forwardedMinutesAgo != null ? now - forwardedMinutesAgo * MIN : undefined,
      messages: (messages as Array<Record<string, unknown>>).map((m) => ({
        from: m.from as 'partner',
        staff: m.staff as string,
        at: now - (m.minutesAgo as number) * MIN,
        am: m.am as string,
        en: m.en as string,
      })),
    };
  });
}

function seedAudit(cases: Case[]): AuditEntry[] {
  // Seed cases that are already opened (or were forwarded) get matching access-log lines.
  const opened: AuditEntry[] = cases
    .filter((c) => c.openedAt)
    .map((c) => {
      const p = seed.partners.find((x) => x.id === c.partner)!;
      return { code: c.code, partner: c.partner, staff: c.assigned ?? p.staff[0], at: c.openedAt!, action: 'open' as const };
    });
  const forwarded: AuditEntry[] = cases
    .filter((c) => c.forwardedFrom && c.forwardedAt)
    .map((c) => ({ code: c.code, partner: c.partner, staff: 'Kova', at: c.forwardedAt!, action: 'forward' as const, item: c.forwardedFrom }));
  return [...opened, ...forwarded];
}

function fresh(setup: Setup | null = null): DemoState {
  const cases = seedCases();
  return { version: VERSION, cases, auditLog: seedAudit(cases), setup };
}

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as DemoState;
      if (s && s.version === VERSION && Array.isArray(s.cases)) return s;
    }
  } catch {
    /* fall through to a fresh seed */
  }
  const s = fresh();
  save(s);
  return s;
}

function save(s: DemoState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage may be blocked; the demo still works in this window */
  }
}

let state: DemoState = load();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

let channel: BroadcastChannel | null = null;
try {
  channel = new BroadcastChannel('kova-demo');
  channel.onmessage = () => reloadFromStorage();
} catch {
  channel = null;
}

function reloadFromStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    if (raw === JSON.stringify(state)) return;
    state = JSON.parse(raw) as DemoState;
    emit();
  } catch {
    /* ignore */
  }
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) reloadFromStorage();
});

export const store = {
  get: () => state,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  /** Every write goes through here: copy, change, save, notify this and other windows. */
  update(fn: (draft: DemoState) => void) {
    const next = JSON.parse(JSON.stringify(state)) as DemoState;
    fn(next);
    state = next;
    save(state);
    emit();
    channel?.postMessage({ t: Date.now() });
  },
  reset() {
    store.update((d) => {
      const f = fresh(null);
      d.cases = f.cases;
      d.auditLog = f.auditLog;
      d.setup = null;
    });
  },
};

export function useDemo<T>(select: (s: DemoState) => T): T {
  return useSyncExternalStore(store.subscribe, () => select(state));
}

export const partners = seed.partners;
export const demoKeys = seed.demoKeys;
export const typeLabels = seed.typeLabels as Record<string, { am: string; en: string }>;
export const statusLabels = seed.statusLabels as Record<string, { am: string; en: string }>;
/** Demo phonebook for the "Add a person" picker: sample names only. */
export const demoPhonebook = seed.trustedContactsDemo as DemoContact[];

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function newCaseCode(): string {
  const taken = new Set(state.cases.map((c) => c.code));
  for (;;) {
    let s = '';
    const r = crypto.getRandomValues(new Uint32Array(8));
    for (let i = 0; i < 8; i++) s += CODE_CHARS[r[i] % CODE_CHARS.length];
    if (!taken.has(s)) return s;
  }
}

export const normCode = (s: string) => s.replace(/\s+/g, '').toUpperCase();
export const showCode = (c: string) => (/^[A-Z0-9]{8}$/.test(c) ? `${c.slice(0, 4)} ${c.slice(4)}` : c);
