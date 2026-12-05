import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import learn from '../data/learn.json';
import { Icon } from '../components/Icons';
import { useApp } from './ctx';
import { serviceById } from './data';
import { ListenButton, Progress, Screen, TopBar } from './ui';

const SC = learn.selfcheck;
const QS = SC.questions;
/** "Your rights" is pitch-only: hidden by default (BRIEF 6.2 #15). Set to true to show it with a "coming next" tag. */
const SHOW_RIGHTS = false;
const CARDS = learn.cards.filter((c) => !('pitchOnly' in c && c.pitchOnly) || SHOW_RIGHTS);
const CARD_ICONS: Record<string, string> = { what_is_gbv: 'shield', myths: 'chat', rights: 'user' };

function useStartSelfCheck() {
  const { set } = useApp();
  return () => set((x) => ({ ...x, selfcheck: { idx: 0, answers: {} } }));
}

export function Learn() {
  const { t, lang } = useApp();
  const start = useStartSelfCheck();
  const row = (to: string, icon: string, title: string, sub: string, key: string, onClick?: () => void, tag?: string) => (
    <Link
      key={key}
      to={to}
      onClick={onClick}
      className="row"
      style={{ gap: 14, padding: '12px 14px', borderRadius: 18, background: '#fff', color: 'var(--ink)', border: '1.5px solid var(--c-100)', textDecoration: 'none', flex: '0 0 auto' }}
    >
      <div className="icon-tile lg">
        <Icon name={icon} color="#0C6997" />
      </div>
      <span className="col grow" style={{ gap: 2 }}>
        <span style={{ fontWeight: 700, fontSize: 15.5 }}>
          {title}
          {tag && <span className="pill sm" style={{ marginLeft: 8, verticalAlign: 'middle' }}>{tag}</span>}
        </span>
        <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>{sub}</span>
      </span>
      <Icon name="speaker" size={20} color="#0C6997" />
    </Link>
  );
  return (
    <Screen tab="more">
      <TopBar title={t.learn.title} back="/app/more" />
      <h1 className="h1 md">{t.learn.title}</h1>
      <Link
        to="/app/learn/selfcheck"
        onClick={start}
        className="row"
        style={{ gap: 14, padding: '12px 14px', borderRadius: 18, background: 'var(--c-700)', color: '#fff', textDecoration: 'none', flex: '0 0 auto' }}
      >
        <div className="icon-tile lg" style={{ background: 'rgba(255,255,255,0.18)' }}>
          <Icon name="check" color="#FFFFFF" />
        </div>
        <span className="col grow" style={{ gap: 2 }}>
          <span style={{ fontWeight: 700, fontSize: 15.5 }}>{t.learn.selfcheck}</span>
          <span style={{ fontSize: 12.5, color: 'var(--c-100)' }}>{t.learn.selfcheckSub}</span>
        </span>
        <Icon name="speaker" size={20} color="#FFFFFF" />
      </Link>
      {CARDS.map((c) =>
        row(`/app/learn/card/${c.id}`, CARD_ICONS[c.id] ?? 'doc', c.title[lang], t.learn.sub[c.id] ?? '', c.id, undefined, 'pitchOnly' in c ? 'Coming next' : undefined),
      )}
      {row('/app/learn/checklist', 'doc', t.learn.checklist, t.learn.checklistSub, 'checklist')}
      <div className="spacer" />
      <Link to="/app/report/consent" className="btn">
        {t.learn.canAsk}
      </Link>
    </Screen>
  );
}

export function LearnCard() {
  const { t, lang } = useApp();
  const { id } = useParams();
  const card = CARDS.find((c) => c.id === id);
  if (!card) return <Navigate to="/app/learn" replace />;
  return (
    <Screen tab="more">
      <TopBar title={t.learn.title} back="/app/learn" />
      <h1 className="h1 md">{card.title[lang]}</h1>
      <ListenButton />
      {'points' in card && card.points && (
        <ul className="col" style={{ gap: 10, padding: 0, margin: 0, listStyle: 'none' }}>
          {card.points.map((p, i) => (
            <li key={i} className="row" style={{ gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 16, background: 'var(--c-50)', fontSize: 15, lineHeight: 1.55 }}>
              <span className="row center" style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--c-100)', color: 'var(--c-800)', fontWeight: 700, fontSize: 13, flex: '0 0 auto' }}>
                {i + 1}
              </span>
              <span>{p[lang]}</span>
            </li>
          ))}
        </ul>
      )}
      {'pairs' in card && card.pairs && (
        <div className="col" style={{ gap: 12 }}>
          {card.pairs.map((p, i) => (
            <div key={i} className="col" style={{ gap: 8, padding: 14, borderRadius: 16, border: '1.5px solid var(--c-100)' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#8A1C23' }}>{t.learn.myth}</span>
              <span style={{ fontSize: 14.5, fontStyle: 'italic', lineHeight: 1.5 }}>{p.myth[lang]}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1E5E36', marginTop: 4 }}>{t.learn.fact}</span>
              <span style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.5 }}>{p.fact[lang]}</span>
            </div>
          ))}
        </div>
      )}
      <div className="spacer" />
      <Link to="/app/report/consent" className="btn">
        {t.learn.canAsk}
      </Link>
    </Screen>
  );
}

export function SelfCheck() {
  const { t, lang, s, set } = useApp();
  const nav = useNavigate();
  const { idx } = s.selfcheck;
  if (idx >= QS.length) return <Navigate to="/app/learn/result" replace />;
  const q = QS[idx];

  const go = (answer: string | null) => {
    set((x) => {
      const answers = { ...x.selfcheck.answers };
      if (answer) answers[q.id] = answer;
      else delete answers[q.id];
      return { ...x, selfcheck: { idx: idx + 1, answers } };
    });
    if (idx + 1 >= QS.length) nav('/app/learn/result', { replace: true });
  };
  const back = () => {
    if (idx === 0) nav('/app/learn');
    else set((x) => ({ ...x, selfcheck: { ...x.selfcheck, idx: idx - 1 } }));
  };

  return (
    <Screen>
      <TopBar title={t.learn.selfcheck} back="/app/learn" />
      <Progress step={idx + 1} total={QS.length} label={t.learn.question(idx + 1, QS.length)} tight />
      {idx === 0 && <p className="small">{SC.intro[lang]}</p>}
      <ListenButton />
      <div style={{ padding: '24px 20px', borderRadius: 20, background: 'var(--c-50)', border: '1.5px solid var(--c-100)', marginTop: 4 }}>
        <h1 style={{ fontSize: 23, fontWeight: 700, lineHeight: 1.5 }} aria-live="polite">
          {q[lang]}
        </h1>
      </div>
      <div className="col" style={{ gap: 10 }}>
        {SC.answers.map((a) => (
          <button
            key={a.id}
            type="button"
            className="choice"
            aria-pressed={s.selfcheck.answers[q.id] === a.id}
            onClick={() => go(a.id)}
            style={{ height: 60, borderRadius: 16, fontSize: 17 }}
          >
            {a[lang]}
          </button>
        ))}
      </div>
      <div className="spacer" />
      <div className="row between">
        <button type="button" onClick={back} style={{ border: 0, background: 'transparent', color: 'var(--c-700)', fontSize: 15, padding: '10px 4px', minHeight: 44 }}>
          {t.learn.backLink}
        </button>
        <button type="button" onClick={() => go(null)} style={{ border: 0, background: 'transparent', color: 'var(--c-700)', fontSize: 15, padding: '10px 4px', minHeight: 44 }}>
          {SC.skip[lang]} →
        </button>
      </div>
    </Screen>
  );
}

export function SelfCheckResult() {
  const { t, lang, s } = useApp();
  const counts = (id: string) => ['yes', 'sometimes'].includes(s.selfcheck.answers[id]);
  const signs = QS.filter((q) => counts(q.id)).map((q) => q.sign);
  const level: 'danger' | 'some' | 'none' = counts('q2') || counts('q9') ? 'danger' : signs.length ? 'some' : 'none';
  const res = SC.results[level];
  const assault = counts('q3');
  let ids = [...res.services];
  if (assault) ids = ['sample-onestop', ...ids.filter((x) => x !== 'sample-onestop')];

  return (
    <Screen>
      <TopBar title={t.learn.resultTitle} back="/app/learn" />
      <div className="col" style={{ gap: 6 }}>
        <h1 className="h1 md">{res.title[lang]}</h1>
        <p style={{ fontSize: 15, lineHeight: 1.55 }}>{res.body[lang]}</p>
      </div>
      {assault && (
        <div className="warn">
          <b>{SC.results.assault72[lang]}</b>
        </div>
      )}
      {signs.length > 0 && (
        <div className="col" style={{ gap: 8, padding: 14, borderRadius: 16, background: 'var(--c-50)' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--sub)' }}>{t.learn.toldUs}</span>
          <div className="row wrap" style={{ gap: 6 }}>
            {signs.map((sg) => (
              <span key={sg} className="pill" style={{ padding: '6px 12px', fontWeight: 600 }}>
                {SC.signLabels[sg as keyof typeof SC.signLabels][lang]}
              </span>
            ))}
          </div>
        </div>
      )}
      {level !== 'none' && (
        <Link to="/app/sos" className="dangerbar">
          {t.learn.unsafe}
        </Link>
      )}
      {level === 'danger' && (
        <a href="tel:991" className="btn sm danger">
          <Icon name="phone" size={18} color="#FFFFFF" /> {t.learn.call991}
        </a>
      )}
      <span style={{ fontSize: 14.5, fontWeight: 600, marginTop: 2 }}>{t.learn.places}</span>
      {ids.map((id) => {
        const sv = serviceById(id);
        if (!sv) return null;
        return (
          <div key={id} className="row" style={{ gap: 12, padding: 12, borderRadius: 14, border: '1.5px solid var(--c-100)', flex: '0 0 auto' }}>
            <div className="icon-tile">
              <Icon name={sv.phone ? 'phone' : 'pin'} size={20} color="#0C6997" />
            </div>
            <span className="col grow" style={{ gap: 1, minWidth: 0 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{sv.name[lang]}</span>
              <span style={{ fontSize: 12, color: 'var(--sub)' }}>
                {t.free} · {sv.hours[lang]}
              </span>
            </span>
            <span className="tag">{sv.verified ? t.verifiedTag : t.demoTag}</span>
          </div>
        );
      })}
      <p className="small">{SC.disclaimer[lang]}</p>
      <div className="spacer" />
      <div className="grid2">
        <Link to="/app/services" className="btn ghost">
          {t.learn.allServices}
        </Link>
        <Link to="/app/report/consent" className="btn">
          {t.learn.askHelp}
        </Link>
      </div>
      <span style={{ fontSize: 12.5, color: 'var(--sub)', textAlign: 'center' }}>{SC.results.notSaved[lang]}</span>
    </Screen>
  );
}

export function Checklist() {
  const { t, lang, s, set } = useApp();
  const cl = learn.checklist;
  let n = 0;
  return (
    <Screen>
      <TopBar title={t.learn.checklistTitle} back="/app/learn" />
      <h1 className="h1 md">{cl.title[lang]}</h1>
      <span style={{ fontSize: 13.5, color: 'var(--sub)' }}>{cl.intro[lang]}</span>
      {cl.sections.map((sec) => (
        <fieldset key={sec.title.en} className="col" style={{ border: 0, padding: 0, margin: 0, gap: 0 }}>
          <legend className="section-label" style={{ padding: 0, marginBottom: 4 }}>
            {sec.title[lang]}
          </legend>
          {sec.items.map((it) => {
            const id = `c${++n}`;
            return (
              <div key={id} className="row" style={{ gap: 12, alignItems: 'flex-start', padding: '8px 0' }}>
                <input
                  type="checkbox"
                  id={id}
                  checked={!!s.checklist[id]}
                  onChange={(e) => set((x) => ({ ...x, checklist: { ...x.checklist, [id]: e.target.checked } }))}
                  style={{ width: 22, height: 22, margin: '2px 0 0', accentColor: '#0C6997', flex: '0 0 auto' }}
                />
                <label htmlFor={id} className="col" style={{ gap: 1, cursor: 'pointer' }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{it[lang]}</span>
                  <span style={{ fontSize: 12, color: 'var(--sub)', lineHeight: 1.4 }}>{it.detail[lang]}</span>
                </label>
              </div>
            );
          })}
        </fieldset>
      ))}
      <div className="spacer" />
      <Link to="/app/report/consent" className="btn">
        {t.learn.goWith}
      </Link>
    </Screen>
  );
}
