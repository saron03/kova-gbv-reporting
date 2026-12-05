import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { partners, showCode, statusLabels, store, typeLabels, useDemo, type AuditEntry, type Case, type Status, type Urgency } from '../store';
import { sha256OfDataUrl, shortHash, type Evidence } from '../evidence';
import seed from '../data/partners-and-cases.json';
import { areas } from '../app/data';
import { SESSION_KEY } from './SignIn';
import { REPLY_TEMPLATES, useDashLang, type DashStrings } from './i18n';
import { useAutoForward } from '../routing';
import './dashboard.css';

type View = 'reports' | 'settings';
type Progress = 'sent' | 'opened' | 'replied' | 'closed';

/** Where the report is, as she sees it: sent, opened by this office, replied to, or closed. */
function progressOf(c: Case, audit: AuditEntry[]): Progress {
  if (c.status === 'closed') return 'closed';
  if (c.messages.some((m) => m.from === 'partner')) return 'replied';
  if (c.openedAt || audit.some((a) => a.code === c.code && a.partner === c.partner && a.action === 'open')) return 'opened';
  return 'sent';
}
const partnerLabel = (id: string | undefined, lang: 'am' | 'en') => partners.find((p) => p.id === id)?.name[lang] ?? id ?? '';
function mmss(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
const URG_RANK: Record<Urgency, number> = { high: 0, medium: 1, low: 2 };
const OUTCOMES = ['reached', 'no_answer', 'not_safe'] as const;

function startOfDay(ts = Date.now()) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function relTime(t: DashStrings, ts: number, now: number) {
  const mins = Math.floor((now - ts) / 60000);
  if (mins < 1) return t.justNow;
  if (mins < 60) return t.minAgo(mins);
  const today = startOfDay(now);
  if (ts >= today) return t.today(t.clock(ts));
  if (ts >= today - 86400000) return t.yesterday;
  return t.daysAgo(Math.round((today - startOfDay(ts)) / 86400000));
}

function Badge({ kind, value }: { kind: 'urg' | 'status' | 'chan'; value: string }) {
  const { lang, t } = useDashLang();
  const label = kind === 'urg' ? t.urg[value] : kind === 'status' ? statusLabels[value][lang] : t.chan[value];
  return <span className={`badge ${kind}-${value}`}>{label}</span>;
}

export default function Dashboard() {
  const { partnerId = '' } = useParams();
  const nav = useNavigate();
  const { lang, t, setLang } = useDashLang();
  const partner = partners.find((p) => p.id === partnerId);
  // One fixed staff member per partner signs the access log (the demo has no staff log-in).
  const staff = partner?.staff[0] ?? '';
  const allCases = useDemo((s) => s.cases);
  const audit = useDemo((s) => s.auditLog);
  const [view, setView] = useState<View>('reports');
  const [f, setF] = useState({ urgency: 'all', progress: 'open', q: '' });
  const [selected, setSelected] = useState<string | null>(null);
  const [arrived, setArrived] = useState<string[]>([]);
  const [toast, setToast] = useState(false);
  const [now, setNow] = useState(Date.now());
  const known = useRef<Set<string> | null>(null);
  // Reports not opened in time move on to the backup office (checked every second in any open window).
  useAutoForward();

  const authed = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_KEY) === partnerId;

  // A service only ever sees cases where case.partner === partnerId.
  const mine = useMemo(() => allCases.filter((c) => c.partner === partnerId), [allCases, partnerId]);

  useEffect(() => {
    document.title = 'Kova for services';
    // Every second, so waiting times and the forwarding countdown stay live.
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setSelected(null);
    setArrived([]);
    known.current = null;
  }, [partnerId]);

  // Live updates: cases that appear while this page is open go to the top with a highlight.
  useEffect(() => {
    const codes = new Set(mine.map((c) => c.code));
    if (known.current) {
      const fresh = mine.filter((c) => !known.current!.has(c.code)).map((c) => c.code);
      if (fresh.length) {
        setArrived((a) => [...fresh, ...a]);
        setToast(true);
        setNow(Date.now());
      }
    }
    known.current = codes;
  }, [mine]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(false), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  // Opening or closing a report starts at the top of the page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selected]);

  const rows = useMemo(() => {
    const q = f.q.replace(/\s+/g, '').toUpperCase();
    const list = mine.filter(
      (c) =>
        (f.urgency === 'all' || c.urgency === f.urgency) &&
        (f.progress === 'all' || (f.progress === 'open' ? c.status !== 'closed' : progressOf(c, audit) === f.progress)) &&
        (!q || c.code.replace(/[\s-]/g, '').includes(q.replace(/-/g, ''))),
    );
    return list.sort((a, b) => {
      const ai = arrived.indexOf(a.code);
      const bi = arrived.indexOf(b.code);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 1e9 : ai) - (bi === -1 ? 1e9 : bi);
      return URG_RANK[a.urgency] - URG_RANK[b.urgency] || b.receivedAt - a.receivedAt;
    });
  }, [mine, f, arrived, audit]);

  if (!partner) return <Navigate to="/dashboard" replace />;
  if (!authed) return <Navigate to={`/dashboard?org=${partnerId}`} replace />;

  const openCase = (code: string) => {
    setSelected(code);
    store.update((s) => {
      s.auditLog.push({ code, partner: partnerId, staff, at: Date.now(), action: 'open' });
      const c = s.cases.find((x) => x.code === code && x.partner === partnerId);
      if (c && !c.openedAt) c.openedAt = Date.now();
    });
  };

  const sel = selected ? mine.find((c) => c.code === selected) : undefined;

  const navItems: { id: View; icon: string }[] = [
    { id: 'reports', icon: 'doc' },
    { id: 'settings', icon: 'dots' },
  ];

  const signOut = () => {
    sessionStorage.removeItem(SESSION_KEY);
    nav('/dashboard', { replace: true });
  };

  return (
    <div className="dash" lang={lang}>
      <nav className="d-nav" aria-label="Dashboard">
        <span className="d-brand">
          Kova <span>{t.forServices}</span>
        </span>
        {navItems.map((n) => (
          <button
            key={n.id}
            type="button"
            className={`d-navlink${view === n.id ? ' on' : ''}`}
            aria-current={view === n.id ? 'page' : undefined}
            onClick={() => {
              setView(n.id);
              setSelected(null);
            }}
          >
            <Icon name={n.icon} size={20} color={view === n.id ? '#094B6D' : '#5B7282'} />
            <span>{t.nav[n.id]}</span>
          </button>
        ))}
        <button type="button" className="d-navlink" onClick={signOut}>
          <Icon name="out" size={20} color="#5B7282" />
          <span>{t.signOut}</span>
        </button>
        <div className="grow" />
        <div className="d-private">
          <b>{t.privateTitle}</b>
          {t.privateText}
        </div>
      </nav>

      <main className="d-main">
        <div className="row between wrap" style={{ gap: 12 }}>
          <div className="col" style={{ gap: 4 }}>
            <h1>{t.nav[view]}</h1>
            <span className="d-sub">
              <span className="badge chan-app" style={{ marginRight: 8 }}>{partner.kind[lang]}</span>
              {t.subtitle(partner.name[lang])}
            </span>
          </div>
          <div className="row" style={{ gap: 12, alignItems: 'flex-end' }}>
            <button type="button" className="d-lang" lang={lang === 'en' ? 'am' : 'en'} title={t.toggleLabel} onClick={() => setLang(lang === 'en' ? 'am' : 'en')}>
              {t.toggle}
            </button>
            <label className="d-field small">
              {t.signedInAs}
              <select
                value={partnerId}
                onChange={(e) => {
                  sessionStorage.removeItem(SESSION_KEY);
                  nav(`/dashboard?org=${e.target.value}`);
                }}
              >
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name[lang]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {view === 'reports' && sel && (
          <Detail
            c={sel}
            staff={staff}
            audit={audit.filter((a) => a.code === sel.code && a.partner === partnerId)}
            now={now}
            onBack={() => setSelected(null)}
          />
        )}

        {view === 'reports' && !sel && (
          <>
            <div className="row wrap d-filters" style={{ gap: 12, alignItems: 'flex-end' }}>
              <label className="d-field small">
                {t.urgency}
                <select value={f.urgency} onChange={(e) => setF({ ...f, urgency: e.target.value })}>
                  <option value="all">{t.all}</option>
                  {(['high', 'medium', 'low'] as const).map((u) => (
                    <option key={u} value={u}>
                      {t.urg[u]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="d-field small">
                {t.progressFilter}
                <select value={f.progress} onChange={(e) => setF({ ...f, progress: e.target.value })}>
                  <option value="open">{t.openCasesFilter}</option>
                  <option value="all">{t.all}</option>
                  {(['sent', 'opened', 'replied', 'closed'] as const).map((p) => (
                    <option key={p} value={p}>
                      {t.progress[p]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="d-search">
                <Icon name="search" size={18} color="#5B7282" />
                <span className="sr-only">{t.search}</span>
                <input placeholder={t.search} value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
              </label>
            </div>

            <div className="d-tablewrap">
              <table className="d-table">
                <thead>
                  <tr>
                    <th>{t.th.report}</th>
                    <th>{t.th.urgency}</th>
                    <th>{t.th.type}</th>
                    <th>{t.th.area}</th>
                    <th>{t.th.waiting}</th>
                    <th>{t.th.progress}</th>
                    <th>{t.th.channel}</th>
                    <th>{t.th.u18}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => {
                    const p = progressOf(c, audit);
                    const firstReply = c.messages.find((m) => m.from === 'partner')?.at;
                    const waitMins = Math.floor(((firstReply ?? now) - c.receivedAt) / 60000);
                    const countdown = p === 'sent' && c.forwardAt && !c.forwardedFrom ? c.forwardAt - now : null;
                    return (
                    <tr key={c.code} className={arrived.includes(c.code) ? 'fresh' : ''} onClick={() => openCase(c.code)}>
                      <td className="code">
                        <button type="button" onClick={(e) => (e.stopPropagation(), openCase(c.code))}>
                          {showCode(c.code)}
                        </button>
                        {arrived.includes(c.code) && <span className="d-newdot">{t.newDot}</span>}
                        {c.forwardedFrom && <span className="d-fwd">{t.forwardedFrom(partnerLabel(c.forwardedFrom, lang))}</span>}
                      </td>
                      <td>
                        <Badge kind="urg" value={c.urgency} />
                      </td>
                      <td>{c.types?.length ? c.types.map((x) => typeLabels[x][lang]).join(lang === 'am' ? '፣ ' : ', ') : c.type ? typeLabels[c.type][lang] : t.callbackReq}</td>
                      <td>{areas.find((a) => a.id === c.area)?.[lang] ?? c.area}</td>
                      <td className="mute">
                        {p === 'closed' ? '—' : t.wait(waitMins)}
                        {countdown !== null && countdown > 0 && <span className="d-countdown">{t.forwardsIn(partnerLabel(c.backup, lang), mmss(countdown))}</span>}
                      </td>
                      <td>
                        <span className={`badge prog-${p}`}>{t.progress[p]}</span>
                      </td>
                      <td>
                        <Badge kind="chan" value={c.channel} />
                      </td>
                      <td>
                        {c.under18 ? (
                          <span className="badge u18" title={t.under18}>
                            {t.th.u18}
                          </span>
                        ) : (
                          <span className="mute">—</span>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={8} className="mute" style={{ textAlign: 'center', padding: 28 }}>
                        {t.noMatch}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <span className="d-sub">{t.openHint}</span>
          </>
        )}

        {view === 'settings' && (
          <div className="d-panel">
            <h2>{t.nav.settings}</h2>
            <dl className="d-dl">
              <dt>{t.orgLabel}</dt>
              <dd>{partner.name[lang]}</dd>
              <dt>{t.bodyLabel}</dt>
              <dd>{partner.kind[lang]}</dd>
              <dt>{t.staffLabel}</dt>
              <dd>{t.staffName(staff)}</dd>
              <dt>{t.forwardLabel}</dt>
              <dd>{t.forwardText}</dd>
              <dt>{t.exportLabel}</dt>
              <dd>{t.exportText}</dd>
            </dl>
          </div>
        )}

        <footer className="d-foot">{t.footer}</footer>
      </main>
      {toast && (
        <div className="d-toast" role="status">
          <Icon name="doc" size={18} color="#FFFFFF" /> {t.newReport}
        </div>
      )}
    </div>
  );
}

/** One report, as a full page: how to reach her first, then what she sent, then messages and the access log. */
function Detail({ c, staff, audit, now, onBack }: { c: Case; staff: string; audit: AuditEntry[]; now: number; onBack: () => void }) {
  const { lang, t } = useDashLang();
  const [photo, setPhoto] = useState<Evidence | null>(null);
  const hasReply = c.messages.some((m) => m.from === 'partner');
  const tpl = REPLY_TEMPLATES[c.partner];
  const [reply, setReply] = useState(hasReply || !tpl ? '' : tpl[lang]);
  const [sentNote, setSentNote] = useState(false);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    setReply(c.messages.some((m) => m.from === 'partner') || !tpl ? '' : tpl[lang]);
    setSentNote(false);
    setPhoto(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.code]);
  // Switching language swaps the untouched suggested reply too.
  useEffect(() => {
    setReply((r) => (tpl && (r === tpl.en || r === tpl.am) ? tpl[lang] : r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const patch = (fn: (x: Case) => void) =>
    store.update((s) => {
      const x = s.cases.find((y) => y.code === c.code && y.partner === c.partner);
      if (x) fn(x);
    });
  const log = (entry: Pick<AuditEntry, 'action' | 'item'>) =>
    store.update((s) => void s.auditLog.push({ code: c.code, partner: c.partner, staff, at: Date.now(), ...entry }));

  const canReply = c.channel === 'app' && c.contact !== 'no_contact';
  const send = () => {
    const text = reply.trim();
    if (!text) return;
    // The suggested first reply exists in both languages, so she reads it in her own language.
    const bilingual = tpl && (text === tpl.en || text === tpl.am) ? { ...tpl } : {};
    patch((x) => x.messages.push({ from: 'partner', staff, at: Date.now(), text, ...bilingual }));
    setReply('');
    setSentNote(true);
  };

  const viewPhoto = (ph: Evidence) => {
    // Every view of a photo is written to the access log, like opening the report.
    log({ action: 'evidence', item: ph.id });
    setPhoto(ph);
  };

  const sep = lang === 'am' ? '፣ ' : ', ';
  const typeText = c.types?.length ? c.types.map((x) => typeLabels[x][lang]).join(sep) : c.type ? typeLabels[c.type][lang] : t.callbackReq;
  const areaText = areas.find((a) => a.id === c.area)?.[lang] ?? c.area;

  const logLine = (a: AuditEntry) => {
    const who = t.staffName(a.staff);
    const at = t.clock(a.at);
    if (a.action === 'evidence') return t.logPhoto(a.item ?? '', who, at);
    if (a.action === 'call') return t.logCallEntry(t.outcome[a.item ?? ''] ?? a.item ?? '', who, at);
    if (a.action === 'forward') return t.logForward(partnerLabel(a.item, lang), at);
    return t.logOpen(who, at);
  };

  return (
    <div className="d-case" aria-label={`${t.th.report} ${showCode(c.code)}`}>
      <button type="button" className="d-back" onClick={onBack} autoFocus>
        <Icon name="back" size={18} color="#094B6D" />
        {t.back}
      </button>
      <div className="d-case-head">
        <span className="d-code">{showCode(c.code)}</span>
        <Badge kind="urg" value={c.urgency} />
        <Badge kind="status" value={c.status} />
        <Badge kind="chan" value={c.channel} />
        <span className={`badge prog-${progressOf(c, audit)}`}>{t.progress[progressOf(c, audit)]}</span>
        {c.under18 && <span className="badge u18">{t.u18Badge}</span>}
      </div>
      {c.forwardedFrom && c.forwardedAt && (
        <div className="d-fwd-note" role="note">
          {t.forwardedNote(partnerLabel(c.forwardedFrom, lang), t.clock(c.forwardedAt))}
        </div>
      )}
      <span className="d-sub">
        {typeText} · {areaText} · {t.received(relTime(t, c.receivedAt, now))}
        {c.channel === 'ussd' ? ` · ${t.viaUssd}` : ''}
      </span>

      <Reach
        c={c}
        onLogCall={(o) => log({ action: 'call', item: o })}
        onToReply={() => {
          replyRef.current?.focus();
          replyRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }}
      />

      <div className="d-case-grid">
        <section className="d-card">
          <b className="d-card-h">{t.whatHappened}</b>
          <div className="d-words">{c.channel === 'ussd' ? t.ussdWords : (lang === 'en' && c.wordsEn) || c.words || t.noWords}</div>
          {lang === 'en' && c.wordsEn && c.channel !== 'ussd' && <span className="d-sub">{t.translated}</span>}
          {c.evidence && c.evidence.length > 0 && (
            <div className="d-evidence">
              <b>{t.evidence(c.evidence.length)}</b>
              <div className="d-ev-grid">
                {c.evidence.map((ph) => (
                  <button key={ph.id} type="button" className="d-ev-thumb" onClick={() => viewPhoto(ph)} aria-label={t.viewPhoto(ph.id)}>
                    {/* Blurred until opened, so a view is always a logged choice. */}
                    <img src={ph.src} alt="" />
                    <span>{ph.id}</span>
                  </button>
                ))}
              </div>
              <span className="d-sub">
                {t.evNote}
              </span>
            </div>
          )}
          <label className="d-field small" style={{ maxWidth: 260 }}>
            {t.status}
            <select value={c.status} onChange={(e) => patch((x) => void (x.status = e.target.value as Status))}>
              {seed.statuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabels[s][lang]}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className="d-card">
          <b className="d-card-h">{t.messages}</b>
          {c.messages.length > 0 && (
            <div className="d-thread" aria-label={t.messages}>
              {c.messages.map((m, i) => (
                <div key={i} className={`d-msg ${m.from}`}>
                  <span className="d-msg-who">
                    {m.from === 'partner' ? t.staffName(m.staff ?? '') : t.herReply} · {t.clock(m.at)}
                  </span>
                  {m[lang] ?? m.text}
                </div>
              ))}
            </div>
          )}
          {canReply ? (
            <>
              <label className="d-field small">
                {t.replyLabel}
                <textarea ref={replyRef} rows={4} value={reply} onChange={(e) => setReply(e.target.value)} />
              </label>
              <button type="button" className="btn sm" style={{ alignSelf: 'flex-start', padding: '0 22px' }} onClick={send} disabled={!reply.trim()}>
                {t.sendReply}
              </button>
              {sentNote && (
                <span className="d-ok" role="status">
                  {t.sent}
                </span>
              )}
            </>
          ) : (
            <p className="d-sub">{c.contact === 'no_contact' ? t.noContact : t.callbackOnly}</p>
          )}

          <div className="d-log">
            <b>{t.accessLog}</b>
            {audit.length === 0 && <span>{t.notOpened}</span>}
            {[...audit].reverse().map((a, i) => (
              <span key={i}>{logLine(a)}</span>
            ))}
          </div>
        </section>
      </div>
      {photo && <PhotoViewer ph={photo} code={c.code} onClose={() => setPhoto(null)} />}
    </div>
  );
}

/** "How to reach her", from her contact choice. Call outcomes go to the access log. */
function Reach({ c, onLogCall, onToReply }: { c: Case; onLogCall: (o: string) => void; onToReply: () => void }) {
  const { t } = useDashLang();
  const [asking, setAsking] = useState(false);
  const [logged, setLogged] = useState<string | null>(null);
  useEffect(() => {
    setAsking(false);
    setLogged(null);
  }, [c.code]);

  if (c.contact === 'no_contact') {
    return (
      <div className="d-reach none" role="note">
        <b>{t.reach}</b>
        <span>{t.reachNone}</span>
      </div>
    );
  }
  if (c.contact === 'in_app') {
    return (
      <div className="d-reach">
        <b>{t.reach}</b>
        <span>{t.reachInApp}</span>
        <button type="button" className="d-reach-btn" onClick={onToReply}>
          {t.toReply}
        </button>
      </div>
    );
  }
  const number = c.callbackPhone ? (
    <>
      <a href={`tel:${c.callbackPhone.replace(/\s/g, '')}`} lang="en" style={{ fontWeight: 700, color: 'inherit' }}>
        {c.callbackPhone}
      </a>{' '}
      <span className="mute">({t.demoNumber})</span>
    </>
  ) : c.channel === 'ussd' ? (
    t.samePhone
  ) : (
    t.numberApp
  );
  return (
    <div className="d-reach call">
      <b>
        {t.reach} · {t.reachCall}
      </b>
      <dl className="d-dl">
        <dt>{t.when}</dt>
        <dd>{c.callbackTime ? t.time[c.callbackTime] : t.anyTime}</dd>
        <dt>{t.number}</dt>
        <dd>{number}</dd>
        <dt>{t.safeWord}</dt>
        <dd>{c.safeWord || t.safeWordNone}</dd>
      </dl>
      <div className="d-reach-warn">
        <Icon name="shield" size={18} color="#7A4B00" />
        <span>{t.safeReminder}</span>
      </div>
      {!asking ? (
        <div className="row wrap" style={{ gap: 10, alignItems: 'center' }}>
          <button type="button" className="d-reach-btn" onClick={() => setAsking(true)}>
            <Icon name="phone" size={16} color="#094B6D" /> {t.logCall}
          </button>
          {logged && (
            <span className="d-ok" role="status">
              {t.callLogged(t.outcome[logged])}
            </span>
          )}
        </div>
      ) : (
        <div className="row wrap" role="group" aria-label={t.logCallQ} style={{ gap: 8, alignItems: 'center' }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{t.logCallQ}</span>
          {OUTCOMES.map((o) => (
            <button
              key={o}
              type="button"
              className={`d-reach-btn${o === 'not_safe' ? ' warn' : ''}`}
              onClick={() => {
                onLogCall(o);
                setLogged(o);
                setAsking(false);
              }}
            >
              {t.outcome[o]}
            </button>
          ))}
          <button type="button" className="d-reach-btn ghost" onClick={() => setAsking(false)}>
            {t.cancel}
          </button>
        </div>
      )}
    </div>
  );
}

/** Full photo with its record: time added, SHA-256 hash, and a fresh hash check. */
function PhotoViewer({ ph, code, onClose }: { ph: Evidence; code: string; onClose: () => void }) {
  const { t } = useDashLang();
  const [check, setCheck] = useState<'checking' | 'ok' | 'changed'>('checking');
  useEffect(() => {
    let live = true;
    setCheck('checking');
    sha256OfDataUrl(ph.src).then((h) => live && setCheck(h === ph.sha256 ? 'ok' : 'changed'));
    return () => {
      live = false;
    };
  }, [ph]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="d-scrim" onClick={onClose}>
      <div className="d-viewer" role="dialog" aria-modal="true" aria-label={t.photo(ph.id)} onClick={(e) => e.stopPropagation()}>
        <div className="row between">
          <b>
            {showCode(code)} · {t.photo(ph.id)}
          </b>
          <button type="button" className="d-x" aria-label={t.close} onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <img src={ph.src} alt={t.photoAlt(ph.id)} />
        <dl className="d-dl">
          <dt>{t.added}</dt>
          <dd>{t.stamp(ph.takenAt)}</dd>
          <dt>{t.source}</dt>
          <dd>{ph.source === 'camera' ? t.camera : t.gallery}</dd>
          <dt>SHA-256</dt>
          <dd className="d-hash" title={ph.sha256}>
            {ph.sha256}
          </dd>
          <dt>{t.check}</dt>
          <dd className={check === 'ok' ? 'd-ok' : check === 'changed' ? 'd-bad' : ''}>
            {check === 'checking' ? t.checking : check === 'ok' ? t.matches(shortHash(ph.sha256)) : t.changed}
          </dd>
        </dl>
        <span className="d-sub">{t.viewLogged}</span>
      </div>
    </div>
  );
}
