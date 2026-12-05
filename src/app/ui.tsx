import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { useApp } from './ctx';

/** Back goes to the page she came from. `fallback` is used only when there is no earlier page in Kova. */
export function useBack(fallback: string) {
  const nav = useNavigate();
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) nav(-1);
    else nav(fallback, { replace: true });
  };
}

/** Header used on every Kova screen: optional back arrow, title, the language switch and the Exit pill. */
export function TopBar({ title, back, kova }: { title?: string; back?: string; kova?: boolean }) {
  const { t, lang, setLang, quickExit } = useApp();
  const goBack = useBack(back ?? '/app/home');
  return (
    <div className="topbar">
      <div className="row" style={{ gap: 4, minWidth: 0 }}>
        {back !== undefined && (
          <button type="button" className="iconbtn" aria-label={t.back} onClick={goBack}>
            <Icon name="back" color="#063147" />
          </button>
        )}
        {/* Long titles (often Amharic) wrap onto two smaller lines instead of being cut off. */}
        <span className={`title${!kova && (title ?? '').length > 10 ? ' long' : ''}`}>{kova ? t.kova : title}</span>
      </div>
      <div className="row" style={{ gap: 6, flex: '0 0 auto' }}>
        <button
          type="button"
          className="langbtn"
          aria-label={t.langAria}
          lang={lang === 'am' ? 'en' : 'am'}
          onClick={() => setLang(lang === 'am' ? 'en' : 'am')}
        >
          {t.langBtn}
        </button>
        <ExitButton onExit={quickExit} label={t.exit} />
      </div>
    </div>
  );
}

export function ExitButton({ onExit, label }: { onExit: () => void; label: string }) {
  return (
    <button type="button" className="exit" onClick={onExit}>
      <Icon name="close" size={16} color="#063147" />
      <span>{label}</span>
    </button>
  );
}

type Tab = 'home' | 'services' | 'chat' | 'reports' | 'more';
const TABS: { id: Tab; to: string; icon: string }[] = [
  { id: 'home', to: '/app/home', icon: 'home' },
  { id: 'services', to: '/app/services', icon: 'pin' },
  { id: 'chat', to: '/app/chat', icon: 'chat' },
  { id: 'reports', to: '/app/reports', icon: 'doc' },
  { id: 'more', to: '/app/more', icon: 'dots' },
];

export function TabBar({ active }: { active: Tab }) {
  const { t } = useApp();
  return (
    <nav className="tabbar" aria-label="Tabs">
      {TABS.map((tab) => (
        <Link
          key={tab.id}
          to={tab.to}
          replace
          className={tab.id === active ? 'on' : ''}
          aria-current={tab.id === active ? 'page' : undefined}
        >
          <Icon name={tab.icon} color={tab.id === active ? '#0C6997' : '#5B7282'} />
          <span>{t.tabs[tab.id]}</span>
        </Link>
      ))}
    </nav>
  );
}

export function Progress({ step, total, label, tight }: { step: number; total: number; label: string; tight?: boolean }) {
  return (
    <div className="progress">
      <div className={`bars${tight ? ' tight' : ''}`} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i < step ? 'on' : ''} />
        ))}
      </div>
      <span className="lbl">{label}</span>
    </div>
  );
}

export function ListenButton() {
  const { t, toast } = useApp();
  return (
    <button type="button" className="listen" aria-label={t.listenScreen} onClick={() => toast(t.audioSoon)}>
      <Icon name="speaker" size={26} color="#094B6D" />
      <span>{t.listen}</span>
    </button>
  );
}

export function Dots({ n, filled, off }: { n: number; filled: number; off?: boolean }) {
  return (
    <div className="dots" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className={`dot${i < filled ? ' on' : off ? ' off' : ''}`} />
      ))}
    </div>
  );
}

/** Kova-styled number pad. */
export function Keypad({
  onDigit,
  onDelete,
  onConfirm,
  confirmDisabled,
  compact,
  delLabel,
  confirmLabel,
}: {
  onDigit: (d: string) => void;
  onDelete: () => void;
  /** Without onConfirm the pad has no tick key: the code is checked as soon as 4 digits are in. */
  onConfirm?: () => void;
  confirmDisabled?: boolean;
  compact?: boolean;
  delLabel: string;
  confirmLabel?: string;
}) {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return (
    <div className={`keypad${compact ? ' compact' : ''}`}>
      {digits.map((d) => (
        <button key={d} type="button" className="key" onClick={() => onDigit(d)}>
          {d}
        </button>
      ))}
      <button type="button" className="key plain" aria-label={delLabel} onClick={onDelete}>
        ⌫
      </button>
      <button type="button" className="key" onClick={() => onDigit('0')}>
        0
      </button>
      {onConfirm ? (
      <button
        type="button"
        className="key ok"
        aria-label={confirmLabel}
        onClick={onConfirm}
        disabled={confirmDisabled}
        style={confirmDisabled ? { background: '#9AB3C2' } : undefined}
      >
        <Icon name="check" size={24} color="#FFFFFF" />
      </button>
      ) : (
        <span aria-hidden="true" />
      )}
    </div>
  );
}

export function Screen({ children, tab }: { children: ReactNode; tab?: Tab }) {
  return (
    <div className="screen">
      <div className={`body${tab ? ' tabbed' : ''}`}>{children}</div>
      {tab && <TabBar active={tab} />}
    </div>
  );
}
