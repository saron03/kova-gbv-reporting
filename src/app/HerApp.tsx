import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { store, useDemo, type Lang } from '../store';
import { useAutoForward } from '../routing';
import am from '../i18n/am';
import en from '../i18n/en';
import { Ctx, initialSession, useApp, type Session } from './ctx';
import { SetupWelcome, SetupCodes, SetupContacts, SetupGuide } from './Setup';
import { Cover, Lock } from './Cover';
import Home from './Home';
import { Consent, WhatHappened, AddPhotos, ChooseService, ReviewSend, ReportCode } from './Report';
import MyReports from './MyReports';
import Sos from './Sos';
import Chat from './Chat';
import Services from './Services';
import { Learn, LearnCard, SelfCheck, SelfCheckResult, Checklist } from './Learn';
import More from './More';

const AUTO_LOCK_MS = 2 * 60 * 1000;
const COVER_PATHS = ['/app/cover', '/app/lock'];

export default function HerApp() {
  const setup = useDemo((s) => s.setup);
  const lang: Lang = setup?.lang ?? 'am';
  const [s, setS] = useState<Session>(initialSession);
  const [toastMsg, setToastMsg] = useState('');
  const nav = useNavigate();
  const loc = useLocation();
  const lastActive = useRef(Date.now());
  // Demo backup timer: unopened reports move on to the next body, even with only this window open.
  useAutoForward();

  const quickExit = useCallback(() => {
    setS(initialSession());
    setToastMsg('');
    document.title = 'Kova';
    nav('/app/cover', { replace: true });
  }, [nav]);

  const setLang = useCallback((l: Lang) => store.update((d) => void (d.setup = { ...(d.setup ?? {}), lang: l })), []);

  const ctx = useMemo(
    () => ({
      lang,
      t: lang === 'am' ? am : en,
      setLang,
      s,
      set: (fn: (x: Session) => Session) => setS(fn),
      quickExit,
      unlock: () => setS({ ...initialSession(), unlocked: true }),
      toast: (m: string) => setToastMsg(m),
    }),
    [lang, s, quickExit, setLang],
  );

  // The public app name is Kova (a photo board); the help inside stays behind her code.
  useEffect(() => {
    document.title = 'Kova';
    document.documentElement.lang = lang;
  }, [loc.pathname, lang]);

  useEffect(() => {
    if (!toastMsg) return;
    const id = setTimeout(() => setToastMsg(''), 2600);
    return () => clearTimeout(id);
  }, [toastMsg]);

  const onCover = COVER_PATHS.includes(loc.pathname);

  // Esc = quick exit on every Kova screen.
  useEffect(() => {
    if (onCover) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        quickExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCover, quickExit]);

  // Auto-lock after 2 minutes without a tap.
  useEffect(() => {
    if (!s.unlocked) return;
    lastActive.current = Date.now();
    const bump = () => (lastActive.current = Date.now());
    const evs = ['pointerdown', 'keydown', 'touchstart', 'wheel'];
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const id = setInterval(() => {
      if (Date.now() - lastActive.current > AUTO_LOCK_MS) quickExit();
    }, 2000);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, bump));
      clearInterval(id);
    };
  }, [s.unlocked, quickExit]);

  const firstRun = !setup || (!setup.done && !setup.wiped);

  return (
    <Ctx.Provider value={ctx}>
      <div className="stage">
        <div className={`phone${onCover ? ' cover' : ''}`} lang={onCover ? 'en' : lang}>
          <Routes>
            <Route index element={<Navigate to={firstRun ? 'setup/welcome' : 'cover'} replace />} />
            <Route path="setup/welcome" element={<SetupGate firstRun={firstRun}><SetupWelcome /></SetupGate>} />
            <Route path="setup/codes" element={<SetupGate firstRun={firstRun}><SetupCodes /></SetupGate>} />
            <Route path="setup/contacts" element={<SetupGate firstRun={firstRun}><SetupContacts /></SetupGate>} />
            <Route path="setup/guide" element={<SetupGate firstRun={firstRun}><SetupGuide /></SetupGate>} />
            <Route path="cover" element={firstRun ? <Navigate to="/app/setup/welcome" replace /> : <Cover />} />
            <Route path="lock" element={firstRun ? <Navigate to="/app/setup/welcome" replace /> : <Lock />} />
            <Route path="home" element={<Kova><Home /></Kova>} />
            <Route path="report/consent" element={<Kova><Consent /></Kova>} />
            <Route path="report/what" element={<Kova><WhatHappened /></Kova>} />
            <Route path="report/photos" element={<Kova><AddPhotos /></Kova>} />
            <Route path="report/service" element={<Kova><ChooseService /></Kova>} />
            <Route path="report/review" element={<Kova><ReviewSend /></Kova>} />
            <Route path="report/code" element={<Kova><ReportCode /></Kova>} />
            <Route path="chat" element={<Kova><Chat /></Kova>} />
            <Route path="reports" element={<Kova><MyReports /></Kova>} />
            <Route path="sos" element={<Kova><Sos /></Kova>} />
            <Route path="learn" element={<Kova><Learn /></Kova>} />
            <Route path="learn/card/:id" element={<Kova><LearnCard /></Kova>} />
            <Route path="learn/selfcheck" element={<Kova><SelfCheck /></Kova>} />
            <Route path="learn/result" element={<Kova><SelfCheckResult /></Kova>} />
            <Route path="learn/checklist" element={<Kova><Checklist /></Kova>} />
            <Route path="services" element={<Kova><Services /></Kova>} />
            <Route path="more" element={<Kova><More /></Kova>} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
          {toastMsg && (
            <div className="toast" role="status">
              {toastMsg}
            </div>
          )}
        </div>
      </div>
    </Ctx.Provider>
  );
}

/** Kova screens need the code in this session; otherwise (reload, Back after exit) show the board. */
function Kova({ children }: { children: ReactNode }) {
  const { s } = useApp();
  if (!s.unlocked) return <Navigate to="/app/cover" replace />;
  return <>{children}</>;
}

/** Setup is open on first run, or from More while Kova is unlocked (change codes / contacts). */
function SetupGate({ children, firstRun }: { children: ReactNode; firstRun: boolean }) {
  const { s } = useApp();
  if (!firstRun && !s.unlocked) return <Navigate to="/app/cover" replace />;
  return <>{children}</>;
}
