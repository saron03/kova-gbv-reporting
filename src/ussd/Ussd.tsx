import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ussd from '../data/ussd.json';
import { store, type Case, type Lang } from '../store';
import './ussd.css';

type ScreenDef = {
  am: string;
  en: string;
  options?: Record<string, string>;
  input?: 'phone' | 'safeWord';
  next?: string;
  store?: string;
  values?: Record<string, string>;
  action?: string;
  timeWords?: Record<string, { am: string; en: string }>;
};
const SCREENS = ussd.screens as Record<string, ScreenDef>;

type Phase = 'idle' | 'session' | 'message';
interface Sim {
  phase: Phase;
  dial: string; // idle dial buffer
  screen: string;
  lang: Lang;
  buf: string; // reply buffer in a session
  invalid: boolean;
  message: string; // end / wrong code text
  cb: { callbackTime?: string; phone?: string; safeWord?: string; code?: string };
}
const IDLE: Sim = { phase: 'idle', dial: '', screen: ussd.start, lang: 'am', buf: '', invalid: false, message: '', cb: {} };

const T9: Record<string, string> = { '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz' };

function screenText(s: Sim): string {
  const def = SCREENS[s.screen];
  let text = def[s.lang];
  if (def.timeWords) {
    const tw = s.cb.callbackTime ? def.timeWords[s.cb.callbackTime][s.lang] : '';
    text = text.replace('{time}', tw).replace('{code}', s.cb.code ?? '');
  }
  return text;
}

function createCallbackCase(cb: Sim['cb']): string {
  const taken = new Set(store.get().cases.map((c) => c.code));
  let code = '';
  do code = `USSD-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
  while (taken.has(code));
  const c: Case = {
    code,
    pin: null,
    partner: 'onestop',
    backup: 'social',
    channel: 'ussd',
    receivedAt: Date.now(),
    type: null,
    area: 'kirkos',
    urgency: 'medium',
    status: 'new',
    assigned: null,
    contact: 'call_back',
    callbackTime: cb.callbackTime,
    safeWord: cb.safeWord ?? '',
    ...(cb.phone ? { callbackPhone: 'given' } : {}),
    under18: false,
    words: '',
    messages: [],
    notes: 'USSD call-back request. No details asked by design.',
  };
  store.update((st) => void st.cases.push(c));
  return code;
}

export default function Ussd() {
  const [sim, setSim] = useState<Sim>(IDLE);
  const simRef = useRef(sim);
  simRef.current = sim;
  const tap = useRef<{ key: string; at: number; i: number } | null>(null);
  const typing = useRef<number[]>([]);

  useEffect(() => {
    document.title = 'USSD Simulator';
    return () => typing.current.forEach(clearTimeout);
  }, []);

  /** Green key / Send soft key. */
  const send = useCallback(() => {
    const s = simRef.current;
    if (s.phase === 'idle') {
      if (!s.dial) return;
      if (s.dial === ussd.code) setSim({ ...IDLE, phase: 'session', screen: ussd.start, lang: 'am' });
      else setSim({ ...IDLE, phase: 'message', message: ussd.wrongCode.am + '\n' + ussd.wrongCode.en });
      return;
    }
    if (s.phase === 'message') {
      setSim(IDLE);
      return;
    }
    const def = SCREENS[s.screen];
    const val = s.buf.trim();
    if (def.input) {
      if (!val) return setSim({ ...s, invalid: true });
      const cb = { ...s.cb };
      if (def.input === 'safeWord') cb.safeWord = val === '0' ? '' : val;
      else cb.phone = val;
      return enter({ ...s, cb, buf: '', invalid: false }, def.next!);
    }
    const target = def.options?.[val];
    if (!target) return setSim({ ...s, buf: '', invalid: true });
    const cb = { ...s.cb };
    if (def.store && def.values?.[val]) (cb as Record<string, string>)[def.store] = def.values[val];
    if (target === '@toggle_language') return setSim({ ...s, lang: s.lang === 'am' ? 'en' : 'am', buf: '', invalid: false });
    if (target === '@end') return setSim({ ...IDLE, phase: 'message', message: ussd.end[s.lang] });
    enter({ ...s, cb, buf: '', invalid: false }, target);
  }, []);

  const enter = (s: Sim, target: string) => {
    const def = SCREENS[target];
    const cb = { ...s.cb };
    if (def.action === '@create_callback_case') cb.code = createCallbackCase(cb);
    setSim({ ...s, screen: target, cb });
  };

  const typeChar = useCallback((ch: string, fromKeypad = false) => {
    const s = simRef.current;
    if (s.phase === 'message') return;
    if (s.phase === 'idle') {
      if (/^[0-9*#]$/.test(ch)) setSim({ ...s, dial: (s.dial + ch).slice(0, 20) });
      return;
    }
    const def = SCREENS[s.screen];
    // On the safe-word screen the on-screen keys multi-tap letters, like a real basic phone.
    if (fromKeypad && def.input === 'safeWord' && T9[ch]) {
      const now = Date.now();
      const last = tap.current;
      if (last && last.key === ch && now - last.at < 900 && s.buf) {
        const i = (last.i + 1) % T9[ch].length;
        tap.current = { key: ch, at: now, i };
        setSim({ ...s, buf: s.buf.slice(0, -1) + T9[ch][i], invalid: false });
      } else {
        tap.current = { key: ch, at: now, i: 0 };
        setSim({ ...s, buf: s.buf + T9[ch][0], invalid: false });
      }
      return;
    }
    tap.current = null;
    setSim({ ...s, buf: (s.buf + ch).slice(0, 40), invalid: false });
  }, []);

  const clear = useCallback(() => {
    const s = simRef.current;
    tap.current = null;
    if (s.phase === 'idle') setSim({ ...s, dial: s.dial.slice(0, -1) });
    else if (s.phase === 'session') setSim({ ...s, buf: s.buf.slice(0, -1) });
  }, []);

  const end = useCallback(() => {
    typing.current.forEach(clearTimeout);
    setSim(IDLE);
  }, []);

  // Physical keyboard: digits, * and #, Enter = green, Backspace = clear, Esc = red.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea,select')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') send();
      else if (e.key === 'Backspace') clear();
      else if (e.key === 'Escape') end();
      else if (e.key.length === 1) {
        const s = simRef.current;
        const textInput = s.phase === 'session' && SCREENS[s.screen].input === 'safeWord';
        if (/^[0-9*#]$/.test(e.key) || textInput) typeChar(e.key);
        else return;
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [send, clear, end, typeChar]);

  const autoType = () => {
    end();
    typing.current = [...ussd.code].map((ch, i) => window.setTimeout(() => typeChar(ch), 250 + i * 160));
  };

  const now = new Date();
  const text =
    sim.phase === 'session' ? screenText(sim) : sim.phase === 'message' ? sim.message : '';
  const invalidLine = sim.invalid ? ussd.invalid[sim.lang] : '';
  const inputScreen = sim.phase === 'session' && !!SCREENS[sim.screen].input;

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const sub: Record<string, string> = { '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz', '0': '␣' };

  return (
    <div className="u-page">
      <div className="u-wrap">
        <div className="u-phone" aria-label="Basic phone">
          <div className="u-speaker" aria-hidden="true" />
          <div className="u-lcd" role="log" aria-live="polite" aria-label="Phone screen">
            {sim.phase === 'idle' ? (
              <div className="u-idle">
                <div className="row between u-status">
                  <span>Demo Net</span>
                  <span>▮▮▮▯</span>
                </div>
                <div className="u-clock">
                  {now.getHours()}:{String(now.getMinutes()).padStart(2, '0')}
                </div>
                <div className="u-date">
                  {now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })}
                </div>
                <div className="u-dial">{sim.dial || ' '}</div>
              </div>
            ) : (
              <div className="u-text">
                {invalidLine && <div className="u-invalid">{invalidLine}</div>}
                <p>{text}</p>
                {sim.phase === 'session' && (
                  <div className="u-input">
                    &gt; {sim.buf}
                    <span className="u-caret">_</span>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="u-soft">
            <button type="button" className="u-softkey" onClick={send}>
              {sim.phase === 'message' ? 'OK' : sim.phase === 'idle' ? 'Call' : 'Send'}
            </button>
            <button type="button" className="u-softkey" onClick={clear}>
              Clear
            </button>
          </div>
          <div className="u-callrow">
            <button type="button" className="u-call green" aria-label="Call / send (green key)" onClick={send}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z" />
              </svg>
            </button>
            <button type="button" className="u-call red" aria-label="End (red key)" onClick={end}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z" transform="rotate(135 12 12)" />
              </svg>
            </button>
          </div>
          <div className="u-keys">
            {keys.map((k) => (
              <button
                key={k}
                type="button"
                className="u-key"
                aria-label={k}
                onClick={() => typeChar(k === '0' && inputScreen && SCREENS[sim.screen].input === 'safeWord' && sim.buf ? ' ' : k, true)}
              >
                <span>{k}</span>
                <small>{sub[k] ?? ' '}</small>
              </button>
            ))}
          </div>
        </div>
        <p className="u-count">
          Screen length: {text.length} / 160
        </p>
      </div>

      <aside className="u-info">
        <h1>USSD Simulator · basic phone channel</h1>
        <p>
          For women without a smartphone or mobile data. Dial <b>*777#</b> on any phone. The menu never asks what happened:
          it only asks for a safe time to call back, which phone to call, and an optional safe word. A finished request
          appears live on the Sample One-Stop Centre dashboard.
        </p>
        <div className="row wrap" style={{ gap: 10 }}>
          <button type="button" className="btn sm" onClick={autoType}>
            Type *777#
          </button>
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => window.open(`${window.location.href.split('#')[0]}#/dashboard?org=onestop`, '_blank', 'width=1320,height=900')}
          >
            Open dashboard
          </button>
          <Link to="/" className="btn sm ghost">
            Launcher
          </Link>
        </div>
        <h2>How to use</h2>
        <ol>
          <li>Type <b>*777#</b> (or press the button above), then the green key.</li>
          <li>Reply with a number and press <b>Send</b> or the green key. Your keyboard works too: Enter sends, Backspace clears, Esc ends.</li>
          <li>Demo path: <b>1</b> call me back → <b>3</b> evening → <b>1</b> this phone → a safe word (type it, or multi-tap the keys) → done.</li>
          <li>Press <b>9</b> on the first screen to switch between Amharic and English.</li>
          <li>The red key ends the session at any time.</li>
        </ol>
        <p className="u-note">
          Simulated: no real USSD session or call is made. USSD is not end-to-end encrypted, and the dialled code can appear
          in call history.
        </p>
      </aside>
    </div>
  );
}
