// Which government body gets a report, which one is the backup, and the demo forwarding timer.
// The 3 bodies: Police CWPU, One-Stop Centre (hospital), Women, Children and Social Affairs Office.
import { useEffect } from 'react';
import { store, type CaseType } from './store';

export type BodyId = 'cwpu' | 'onestop' | 'social';
export const BODIES: BodyId[] = ['cwpu', 'onestop', 'social'];
/** What she says she needs (optional chips in the report). */
export type Need = 'police' | 'medical' | 'shelter' | 'child';
/** Why a body was suggested, for the "why" line on the choose screen. */
export type Reason = 'under18' | 'danger' | 'assault72' | 'medical' | 'shelter' | 'child' | 'crime' | 'default';

export interface RouteInput {
  types: CaseType[];
  danger: boolean;
  under18: boolean;
  /** Sexual assault within the last 72 hours. */
  recent72: boolean;
  needs: Need[];
}

/**
 * Bodies in order of fit. Rules (first match wins; later matches fill the list):
 * under 18 → Social Affairs (child protection) · danger now → CWPU ·
 * sexual assault in 72 h or medical need → One-Stop · shelter/support or a child → Social Affairs ·
 * a crime to report (police, physical, sexual, online) → CWPU. Then the default order CWPU, One-Stop, Social Affairs.
 */
export function rank(i: RouteInput): { order: BodyId[]; reason: Reason } {
  const hits: [BodyId, Reason][] = [];
  const sexual = i.types.includes('sexual');
  if (i.under18) hits.push(['social', 'under18']);
  if (i.danger) hits.push(['cwpu', 'danger']);
  if (sexual && i.recent72) hits.push(['onestop', 'assault72']);
  if (i.needs.includes('medical')) hits.push(['onestop', 'medical']);
  if (i.needs.includes('shelter')) hits.push(['social', 'shelter']);
  if (i.needs.includes('child')) hits.push(['social', 'child']);
  if (i.needs.includes('police') || i.types.some((x) => x === 'physical' || x === 'sexual' || x === 'online')) hits.push(['cwpu', 'crime']);
  const order: BodyId[] = [];
  for (const [b] of hits) if (!order.includes(b)) order.push(b);
  for (const b of BODIES) if (!order.includes(b)) order.push(b);
  return { order, reason: hits[0]?.[1] ?? 'default' };
}

/** The suggested body, or the one she chose instead, and the next best one as backup. */
export function route(i: RouteInput, chosen?: BodyId) {
  const { order, reason } = rank(i);
  const partner = chosen ?? order[0];
  const backup = order.find((b) => b !== partner)!;
  return { partner, backup, suggested: order[0], reason, order };
}

/** Demo mode: a report not opened within this time goes to the backup body (the real service would use 24 h). */
export const FORWARD_MS = 60 * 1000;

/** Move every report that passed its deadline unopened to its backup, once, with a line in the access log. */
export function forwardOverdue(now = Date.now()) {
  const due = store.get().cases.some((c) => c.forwardAt && !c.forwardedFrom && !c.openedAt && c.status === 'new' && c.forwardAt <= now);
  if (!due) return;
  store.update((s) => {
    for (const c of s.cases) {
      if (!c.forwardAt || c.forwardedFrom || c.openedAt || c.status !== 'new' || c.forwardAt > now) continue;
      const from = c.partner;
      c.forwardedFrom = from;
      c.forwardedAt = now;
      c.partner = c.backup;
      c.backup = BODIES.find((b) => b !== c.partner && b !== from) ?? from;
      c.forwardAt = undefined;
      s.auditLog.push({ code: c.code, partner: c.partner, staff: 'Kova', at: now, action: 'forward', item: from });
    }
  });
}

/** Run the forwarding check every second while this window is open (dashboard or Her App). */
export function useAutoForward() {
  useEffect(() => {
    forwardOverdue();
    const id = setInterval(() => forwardOverdue(), 1000);
    return () => clearInterval(id);
  }, []);
}
