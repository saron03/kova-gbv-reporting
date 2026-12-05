import { useState, type FormEvent } from 'react';
import { Icon } from '../components/Icons';
import { normCode, store, useDemo, type Case } from '../store';
import { fmtDayTime, useApp } from './ctx';
import { partnerName } from './data';
import { Screen, TopBar } from './ui';

// Amharic spellings of the fictional staff names (DRAFT).
const STAFF_AM: Record<string, string> = {
  Hana: 'ሐና',
  Meron: 'ሜሮን',
  Sara: 'ሳራ',
  Tigist: 'ትዕግሥት',
  'Sgt. Almaz': 'ሳጅን አልማዝ',
  'Sgt. Rahel': 'ሳጅን ራሔል',
};

/** A closed case means she got her service: its report is deleted and no longer listed or found. */
const live = (c: Case | undefined) => !!c && c.status !== 'closed';

export default function MyReports() {
  const { t, lang, s, set } = useApp();
  const [code, setCode] = useState('');
  const [err, setErr] = useState(false);
  const [finding, setFinding] = useState(false);
  const cases = useDemo((st) => st.cases);
  const mine = useDemo((st) => st.setup?.myReports ?? []);
  const open = s.openReport ? cases.find((c) => c.code === s.openReport) : undefined;
  const list = mine
    .map((cd) => cases.find((c) => c.code === cd))
    .filter(live)
    .sort((a, b) => b!.receivedAt - a!.receivedAt) as Case[];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const c = cases.find((x) => x.code === normCode(code) && x.channel === 'app');
    if (!live(c)) {
      setErr(true);
      return;
    }
    setErr(false);
    setCode('');
    setFinding(false);
    // Found again on this phone: list it from now on.
    store.update((st) => {
      if (st.setup && !(st.setup.myReports ?? []).includes(c!.code)) st.setup.myReports = [...(st.setup.myReports ?? []), c!.code];
    });
    set((x) => ({ ...x, openReport: c!.code }));
  };

  if (live(open)) return <ReportView code={open!.code} />;

  return (
    <Screen tab="reports">
      <TopBar title={t.reports.title} />
      <div className="note" style={{ fontSize: 13.5 }}>
        <Icon name="lock" size={20} color="#0C6997" />
        <span>{t.reports.intro}</span>
      </div>
      {list.length === 0 && <p className="small">{t.reports.empty}</p>}
      <div className="col" style={{ gap: 10 }}>
        {list.map((c) => {
          const replies = c.messages.filter((m) => m.from === 'partner');
          const last = c.messages[c.messages.length - 1];
          const unread = last?.from === 'partner';
          return (
            <button
              key={c.code}
              type="button"
              onClick={() => set((x) => ({ ...x, openReport: c.code }))}
              className="row"
              style={{ gap: 12, padding: 14, borderRadius: 16, border: '1.5px solid var(--c-100)', background: '#fff', textAlign: 'left', flex: '0 0 auto' }}
            >
              <div className="icon-tile">
                <Icon name="doc" size={20} color="#0C6997" />
              </div>
              <span className="col grow" style={{ gap: 2, minWidth: 0 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>{partnerName(c.partner, lang)}</span>
                <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>
                  {t.reports.sent} {fmtDayTime(lang, c.receivedAt)}
                  {replies.length > 0 && ` · ${t.reports.replied}`}
                </span>
              </span>
              {unread && (
                <span className="pill sm" style={{ background: 'var(--c-700)', color: '#fff', borderColor: 'var(--c-700)', fontWeight: 600 }}>
                  {t.reports.newReply}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>{t.reports.closedNote}</span>
      <div className="spacer" />
      {finding ? (
        <form className="col" style={{ gap: 12, padding: 14, borderRadius: 16, background: 'var(--c-50)' }} onSubmit={submit} autoComplete="off">
          <div className="field">
            <label htmlFor="rcode" className="label">
              {t.reports.code}
            </label>
            <input
              id="rcode"
              className="input"
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={t.reports.codePh}
              autoCapitalize="characters"
              spellCheck={false}
              style={{ letterSpacing: 2, fontWeight: 600 }}
              lang="en"
            />
          </div>
          {err && (
            <p role="alert" style={{ color: '#8A1C23', fontWeight: 600, fontSize: 14 }}>
              {t.reports.notFound}
            </p>
          )}
          <button type="submit" className="btn" disabled={!code.trim()}>
            {t.reports.open}
          </button>
        </form>
      ) : (
        <button type="button" className="btn ghost" onClick={() => setFinding(true)} style={{ flexDirection: 'column', gap: 0, height: 60 }}>
          <span>{t.reports.find}</span>
          <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--sub)' }}>{t.reports.findSub}</span>
        </button>
      )}
    </Screen>
  );
}

function ReportView({ code }: { code: string }) {
  const { t, lang, set } = useApp();
  const c = useDemo((st) => st.cases.find((x) => x.code === code))!;
  const audit = useDemo((st) => st.auditLog);
  const [reply, setReply] = useState('');

  const openedAt = c.openedAt ?? audit.find((a) => a.code === code && a.action !== 'forward')?.at;
  const repliedAt = c.messages.find((m) => m.from === 'partner')?.at;
  const steps: [string, number | undefined][] = [
    [t.reports.sent, c.receivedAt],
    // Not opened in time: it went on to the backup office (shown as its own step).
    ...(c.forwardedFrom ? ([[t.reports.forwarded(partnerName(c.partner, lang)), c.forwardedAt]] as [string, number | undefined][]) : []),
    [t.reports.opened, openedAt],
    [t.reports.replied, repliedAt],
  ];
  // The latest step reached is where her case is now.
  const nowIdx = steps.reduce((n, [, at], i) => (at ? i : n), 0);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = reply.trim();
    if (!text) return;
    store.update((st) => {
      const x = st.cases.find((y) => y.code === code);
      if (x) x.messages.push({ from: 'her', at: Date.now(), text });
    });
    setReply('');
  };

  return (
    <Screen tab="reports">
      <div className="topbar">
        <TopBarBack onBack={() => set((x) => ({ ...x, openReport: null }))} title={t.reports.title} />
      </div>
      <div className="col" style={{ gap: 10, padding: 16, borderRadius: 18, border: '1.5px solid var(--c-100)' }}>
        <span style={{ fontSize: 16, fontWeight: 700 }}>{partnerName(c.partner, lang)}</span>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--sub)' }}>{t.reports.status}</span>
        {/* A timeline, not a checklist: small dots on a line, the current step highlighted. */}
        <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {steps.map(([label, at], i) => {
            const now = i === nowIdx;
            const reached = !!at;
            const lastStep = i === steps.length - 1;
            return (
              <li key={label} className="row" style={{ gap: 12, alignItems: 'stretch' }}>
                <span className="col" style={{ alignItems: 'center', width: 14, flex: '0 0 auto' }}>
                  <span
                    style={{
                      width: now ? 14 : 10,
                      height: now ? 14 : 10,
                      marginTop: now ? 4 : 6,
                      borderRadius: '50%',
                      background: reached ? 'var(--c-700)' : 'var(--c-200)',
                      boxShadow: now ? '0 0 0 4px var(--c-100)' : undefined,
                      flex: '0 0 auto',
                    }}
                  />
                  {!lastStep && <span style={{ width: 2, flex: 1, minHeight: 18, background: steps[i + 1][1] ? 'var(--c-700)' : 'var(--c-200)' }} />}
                </span>
                <span className="col" style={{ gap: 1, paddingBottom: lastStep ? 0 : 12 }}>
                  <span className="row" style={{ gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: now ? 700 : 600, color: reached ? 'var(--ink)' : 'var(--sub)' }}>{label}</span>
                    {now && (
                      <span className="pill sm" style={{ background: 'var(--c-700)', color: '#fff', borderColor: 'var(--c-700)', fontWeight: 600 }}>
                        {t.reports.now}
                      </span>
                    )}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--sub)' }}>{at ? fmtDayTime(lang, at) : t.reports.waiting}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="col" style={{ gap: 10 }} aria-live="polite">
        {c.messages.length === 0 && <p className="small">{t.reports.noReply}</p>}
        {c.messages.map((m, i) =>
          m.from === 'partner' ? (
            <div key={i} className="col" style={{ gap: 6, padding: 16, borderRadius: '18px 18px 18px 6px', background: 'var(--c-100)', maxWidth: 310 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--c-800)' }}>
                {(lang === 'am' && m.staff && STAFF_AM[m.staff]) || m.staff} · {t.reports.caseworker}
              </span>
              <span style={{ fontSize: 14.5, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{m[lang] ?? m.text}</span>
            </div>
          ) : (
            <div key={i} className="bubble-h">
              {m.text}
            </div>
          ),
        )}
      </div>
      <div className="spacer" />
      <form className="row" style={{ gap: 8 }} onSubmit={send}>
        <label htmlFor="reply" className="sr-only">
          {t.reports.reply}
        </label>
        <input
          id="reply"
          className="input"
          style={{ flex: 1, borderRadius: 999 }}
          placeholder={t.reports.replyPh}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          autoComplete="off"
        />
        <button
          type="submit"
          aria-label={t.reports.sendReply}
          className="row center"
          style={{ width: 52, height: 52, borderRadius: '50%', border: 0, background: 'var(--c-700)', flex: '0 0 auto' }}
        >
          <Icon name="send" color="#FFFFFF" />
        </button>
      </form>
    </Screen>
  );
}

/** Back arrow that closes the open report and returns to the list, with the same language switch and Exit as TopBar. */
function TopBarBack({ onBack, title }: { onBack: () => void; title: string }) {
  const { t, lang, setLang, quickExit } = useApp();
  return (
    <>
      <div className="row" style={{ gap: 4, minWidth: 0 }}>
        <button type="button" className="iconbtn" aria-label={t.back} onClick={onBack}>
          <Icon name="back" color="#063147" />
        </button>
        <span className="title">{title}</span>
      </div>
      <div className="row" style={{ gap: 6, flex: '0 0 auto' }}>
        <button type="button" className="langbtn" aria-label={t.langAria} lang={lang === 'am' ? 'en' : 'am'} onClick={() => setLang(lang === 'am' ? 'en' : 'am')}>
          {t.langBtn}
        </button>
        <button type="button" className="exit" onClick={quickExit}>
          <Icon name="close" size={16} color="#063147" />
          <span>{t.exit}</span>
        </button>
      </div>
    </>
  );
}
