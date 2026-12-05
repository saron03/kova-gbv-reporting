import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { demoKeys, demoPhonebook, store, useDemo, type DemoContact } from '../store';
import { useApp } from './ctx';
import { Dots, Keypad, ListenButton, Progress, TopBar } from './ui';

const STEPS = 4;
const MAX_CONTACTS = 3;

// The guide video: drop one file into src/assets/guide/ (mp4 or webm) and it is bundled into the app.
const VIDEOS = import.meta.glob('../assets/guide/*.{mp4,webm}', { eager: true, import: 'default' }) as Record<string, string>;
const GUIDE_VIDEO = Object.values(VIDEOS)[0] as string | undefined;

export function SetupWelcome() {
  const { t, lang, setLang } = useApp();
  const nav = useNavigate();
  const promises: [string, string][] = [
    ['user', t.setup.p1],
    ['lock', t.setup.p2],
    ['close', t.setup.p3],
  ];
  return (
    <div className="screen">
      <div className="body" style={{ padding: '16px 24px 28px', gap: 20 }}>
        <Progress step={1} total={STEPS} label={t.setup.step(1)} />
        <div className="col" style={{ gap: 6, marginTop: 8 }}>
          <h1 className="h1 lg">{t.setup.welcome}</h1>
          <p style={{ fontSize: 16, color: 'var(--sub)' }}>{t.setup.takes}</p>
        </div>
        <ListenButton />
        <div className="col" style={{ gap: 10 }}>
          <span className="label" id="lang-l">
            {t.setup.language}
          </span>
          <div className="grid2" role="group" aria-labelledby="lang-l">
            <button
              type="button"
              className="choice"
              style={{ height: 52, fontSize: 16 }}
              aria-pressed={lang === 'am'}
              lang="am"
              onClick={() => setLang('am')}
            >
              አማርኛ
            </button>
            <button
              type="button"
              className="choice"
              style={{ height: 52, fontSize: 16 }}
              aria-pressed={lang === 'en'}
              lang="en"
              onClick={() => setLang('en')}
            >
              English
            </button>
          </div>
        </div>
        <div className="card tint col" style={{ gap: 16, padding: 20, borderRadius: 20 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--c-800)' }}>{t.setup.promise}</span>
          {promises.map(([icon, text]) => (
            <div className="row" style={{ gap: 14 }} key={icon}>
              <div className="icon-tile">
                <Icon name={icon} color="#0C6997" />
              </div>
              <span style={{ fontWeight: 600, fontSize: 15.5, lineHeight: 1.45 }}>{text}</span>
            </div>
          ))}
        </div>
        <div className="spacer" />
        <button type="button" className="btn" onClick={() => nav('/app/setup/codes')}>
          {t.continue}
        </button>
      </div>
    </div>
  );
}

/** One Kova code, typed twice. Each step moves on by itself after 4 digits: no tick key. */
export function SetupCodes() {
  const { t, s, toast } = useApp();
  const nav = useNavigate();
  const changing = s.unlocked;
  const [st, setSt] = useState({ phase: 'enter' as 'enter' | 'confirm', first: '', second: '' });
  const [err, setErr] = useState('');
  const { phase, first, second } = st;

  const save = (code: string) => {
    store.update((d) => {
      const { coverCode: _old, ...rest } = (d.setup ?? {}) as Record<string, unknown>;
      d.setup = { ...rest, kovaCode: code };
    });
    if (changing) {
      toast(t.setup.saved);
      nav('/app/more', { replace: true });
    } else nav('/app/setup/contacts');
  };

  const digit = (d: string) => {
    setErr('');
    if (phase === 'enter') {
      if (first.length >= 4) return;
      const next = first + d;
      setSt({ ...st, first: next, phase: next.length === 4 ? 'confirm' : 'enter' });
      return;
    }
    if (second.length >= 4) return;
    const next = second + d;
    setSt({ ...st, second: next });
    if (next.length === 4) {
      // Short pause so the last dot shows before the screen changes.
      window.setTimeout(() => {
        if (next === first) save(next);
        else {
          setErr(t.setup.mismatch);
          setSt({ phase: 'enter', first: '', second: '' });
        }
      }, 200);
    }
  };
  const del = () => {
    setErr('');
    if (phase === 'confirm') {
      if (second) setSt({ ...st, second: second.slice(0, -1) });
      else setSt({ ...st, phase: 'enter', first: first.slice(0, -1) });
    } else setSt({ ...st, first: first.slice(0, -1) });
  };

  const box = (which: 'enter' | 'confirm', title: string, sub: string, value: string) => {
    const active = phase === which;
    return (
      <div
        className="row between"
        aria-current={active ? 'step' : undefined}
        style={{
          padding: 16,
          borderRadius: 18,
          border: active ? '2px solid var(--c-700)' : '1.5px solid var(--line)',
          background: active ? 'var(--c-50)' : '#fff',
        }}
      >
        <span className="col" style={{ gap: 2 }}>
          <span style={{ fontWeight: active ? 700 : 600, fontSize: 16 }}>{title}</span>
          <span style={{ fontSize: 13, color: 'var(--sub)' }}>{sub}</span>
        </span>
        <Dots n={4} filled={value.length} off={!active} />
      </div>
    );
  };

  return (
    <div className="screen">
      <div className="body" style={{ padding: '16px 24px 28px', gap: 16 }}>
        {changing ? <TopBar back="/app/more" kova /> : <Progress step={2} total={STEPS} label={t.setup.step(2)} />}
        <div className="col" style={{ gap: 4 }}>
          <h1 className="h1">{t.setup.codesTitle}</h1>
          <p className="lead">{t.setup.codesSub}</p>
        </div>
        {box('enter', t.setup.kovaCode, t.setup.kovaCodeSub, first)}
        {box('confirm', t.setup.confirmTitle, t.setup.confirmSub, second)}
        {err ? (
          <p role="alert" style={{ fontSize: 13.5, color: '#8A1C23', fontWeight: 600 }}>
            {err}
          </p>
        ) : (
          <p style={{ fontSize: 13.5, color: 'var(--sub)', lineHeight: 1.5 }}>{t.setup.codesNote}</p>
        )}
        <div className="spacer" />
        <Keypad onDigit={digit} onDelete={del} delLabel={t.setup.del} />
      </div>
    </div>
  );
}

export function SetupContacts() {
  const { t, lang, s, toast } = useApp();
  const nav = useNavigate();
  const setup = useDemo((st) => st.setup);
  const changing = s.unlocked;
  const [word, setWord] = useState(setup?.safeWord ?? t.setup.safeWordDefault);
  const [list, setList] = useState<DemoContact[]>(setup?.contacts ?? []);
  const [picking, setPicking] = useState(false);
  const full = list.length >= MAX_CONTACTS;
  const nameOf = (c: DemoContact) => (lang === 'am' ? c.name : c.nameEn);

  const finish = (save: boolean) => {
    store.update(
      (d) =>
        void (d.setup = {
          ...(d.setup ?? {}),
          // On first run, setup is marked done on the guide page (step 4).
          ...(changing ? { done: true, wiped: false } : {}),
          ...(save ? { safeWord: word, contacts: list } : {}),
        }),
    );
    if (changing) {
      toast(t.setup.saved);
      nav('/app/more', { replace: true });
    } else nav('/app/setup/guide');
  };

  const add = (c: DemoContact) => {
    setList((l) => (l.length >= MAX_CONTACTS || l.some((x) => x.nameEn === c.nameEn) ? l : [...l, c]));
    setPicking(false);
    toast(`${t.setup.added}: ${nameOf(c)}`);
  };

  return (
    <div className="screen">
      <div className="body" style={{ padding: '16px 24px 28px', gap: 14 }}>
        {changing ? <TopBar back="/app/more" kova /> : <Progress step={3} total={STEPS} label={t.setup.step3} />}
        <div className="col" style={{ gap: 4 }}>
          <h1 className="h1">{t.setup.contactsTitle}</h1>
          <p className="lead" style={{ fontSize: 14 }}>
            {t.setup.contactsSub}
          </p>
        </div>
        {list.length === 0 && <p className="small">{t.setup.noneYet}</p>}
        {list.map((c) => {
          const name = nameOf(c);
          return (
            <div key={c.nameEn} className="row" style={{ gap: 12, padding: 14, borderRadius: 16, border: '1.5px solid var(--line)' }}>
              <div className="avatar">{name.charAt(0)}</div>
              <div className="col" style={{ gap: 2, flex: 1, minWidth: 0 }}>
                <span style={{ fontWeight: 600, fontSize: 15 }}>{name}</span>
                <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>
                  {t.setup.savedAs} {name}
                </span>
                <span style={{ fontSize: 12.5, color: 'var(--c-800)' }}>
                  {t.setup.message} {lang === 'am' ? '«' : '“'}
                  {c.message[lang]}
                  {lang === 'am' ? '»' : '”'}
                  {c.means && (
                    <>
                      {' '}
                      {t.setup.means} {lang === 'am' ? '«' : '“'}
                      {lang === 'en' ? c.means.en.toLowerCase() : c.means.am}
                      {lang === 'am' ? '»' : '”'}
                    </>
                  )}
                </span>
              </div>
              <button
                type="button"
                aria-label={t.setup.removePerson(name)}
                onClick={() => setList((l) => l.filter((x) => x.nameEn !== c.nameEn))}
                className="row center"
                style={{ width: 44, height: 44, border: 0, background: 'transparent', flex: '0 0 auto' }}
              >
                <Icon name="close" size={18} color="#3D5566" />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          className="row center"
          disabled={full}
          onClick={() => setPicking(true)}
          style={{
            gap: 8,
            height: 52,
            borderRadius: 16,
            border: '1.5px dashed var(--c-300)',
            background: '#fff',
            color: 'var(--c-800)',
            fontWeight: 600,
            fontSize: 15,
            flex: '0 0 auto',
            opacity: full ? 0.5 : 1,
          }}
        >
          <Icon name="plus" size={20} color="#094B6D" />
          <span>{full ? t.setup.full : t.setup.addPerson}</span>
        </button>
        <div className="field">
          <label htmlFor="safeword" className="label">
            {t.setup.safeWord}
          </label>
          <input id="safeword" className="input" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" />
          <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>{t.setup.safeWordHelp}</span>
        </div>
        <div className="note">
          <Icon name="shield" size={20} color="#0C6997" />
          <span>{t.setup.askFirst}</span>
        </div>
        <div className="spacer" />
        <div className="grid2">
          <button type="button" className="btn ghost" onClick={() => finish(false)}>
            {t.setup.skip}
          </button>
          <button type="button" className="btn" onClick={() => finish(true)}>
            {t.setup.finish}
          </button>
        </div>
      </div>
      {picking && <DemoPhonebook taken={list} onPick={add} onClose={() => setPicking(false)} />}
    </div>
  );
}

/** Demo contact picker, like the photo picker: sample names only, nothing is read from the phone. */
function DemoPhonebook({ taken, onPick, onClose }: { taken: DemoContact[]; onPick: (c: DemoContact) => void; onClose: () => void }) {
  const { t, lang } = useApp();
  return (
    <div className="scrim">
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="pb-h">
        <div className="row between">
          <h2 id="pb-h" style={{ fontSize: 18, fontWeight: 700 }}>
            {t.setup.pickTitle}
          </h2>
          <button type="button" aria-label={t.report.photos.close} onClick={onClose} className="row center" style={{ width: 44, height: 44, border: 0, background: 'transparent' }}>
            <Icon name="close" size={20} color="#3D5566" />
          </button>
        </div>
        <div className="col">
          {demoPhonebook.map((c, i) => {
            const name = lang === 'am' ? c.name : c.nameEn;
            const done = taken.some((x) => x.nameEn === c.nameEn);
            return (
              <button
                key={c.nameEn}
                type="button"
                disabled={done}
                onClick={() => onPick(c)}
                className="row"
                style={{ gap: 12, padding: '10px 4px', border: 0, borderBottom: '1px solid var(--c-100)', background: 'transparent', textAlign: 'left', opacity: done ? 0.5 : 1, minHeight: 56 }}
              >
                <div className="avatar">{name.charAt(0)}</div>
                <span className="col grow" style={{ gap: 1 }}>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{name}</span>
                  <span style={{ fontSize: 12.5, color: 'var(--sub)' }} lang="en">
                    +251 9•• ••• •{i + 1}{i + 2}
                  </span>
                </span>
                {done && <Icon name="check" size={18} color="#0C6997" />}
              </button>
            );
          })}
        </div>
        <span style={{ fontSize: 12, color: 'var(--sub)' }}>{t.setup.pickDemo}</span>
      </div>
    </div>
  );
}

/** Step 4: how to get from the board into Kova, with the team's video. Also opened again from More. */
export function SetupGuide() {
  const { t, s } = useApp();
  const nav = useNavigate();
  const g = t.setup.guide;
  const again = s.unlocked;
  const steps = [g.s1, g.s2, g.s3, g.s4];
  return (
    <div className="screen">
      <div className="body" style={{ padding: '16px 24px 28px', gap: 16 }}>
        {again ? <TopBar back="/app/more" kova /> : <Progress step={4} total={STEPS} label={g.step} />}
        <div className="col" style={{ gap: 4 }}>
          <h1 className="h1">{g.title}</h1>
          <p className="lead">{g.sub}</p>
        </div>
        {GUIDE_VIDEO ? (
          <video src={GUIDE_VIDEO} controls playsInline preload="metadata" aria-label={g.video} style={{ width: '100%', borderRadius: 18, background: '#0E1A21', maxHeight: 360 }} />
        ) : (
          <div className="col" role="img" aria-label={g.videoSoon} style={{ alignItems: 'center', justifyContent: 'center', gap: 10, aspectRatio: '16 / 10', borderRadius: 18, background: 'linear-gradient(160deg,#34505E,#1B2A33)', color: '#fff', padding: 20, textAlign: 'center' }}>
            <span className="row center" style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.18)' }}>
              <span style={{ width: 0, height: 0, borderTop: '12px solid transparent', borderBottom: '12px solid transparent', borderLeft: '20px solid #fff', marginLeft: 5 }} />
            </span>
            <span style={{ fontSize: 14, lineHeight: 1.5, color: 'rgba(255,255,255,0.9)' }}>{g.videoSoon}</span>
          </div>
        )}
        <ol className="col" style={{ gap: 10, padding: 0, margin: 0, listStyle: 'none' }}>
          {steps.map((x, i) => (
            <li key={i} className="row" style={{ gap: 12, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.5 }}>
              <span className="row center" style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--c-100)', color: 'var(--c-800)', fontWeight: 700, fontSize: 13, flex: '0 0 auto' }}>
                {i + 1}
              </span>
              <span>{x}</span>
            </li>
          ))}
        </ol>
        <div className="spacer" />
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (again) return nav('/app/more', { replace: true });
            // Setup is finished: from now on the app opens on the photo board.
            // The demo report with a reply is listed in My reports so the reply flow can be shown.
            store.update(
              (d) => void (d.setup = { ...(d.setup ?? {}), done: true, wiped: false, myReports: d.setup?.myReports ?? [demoKeys.seedCaseCode] }),
            );
            nav('/app/cover', { replace: true });
          }}
        >
          {g.done}
        </button>
      </div>
    </div>
  );
}
