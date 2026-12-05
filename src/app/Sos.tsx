import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icons';
import { useDemo } from '../store';
import { useApp } from './ctx';
import { TopBar } from './ui';

const HOLD_MS = 3000;
const R = 94;
const CIRC = 2 * Math.PI * R;

export default function Sos() {
  const { t, lang } = useApp();
  const [progress, setProgress] = useState(0);
  const [sent, setSent] = useState(false);
  const start = useRef<number | null>(null);
  const raf = useRef<number | null>(null);

  const stop = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    start.current = null;
  };
  const tick = () => {
    if (start.current == null) return;
    const p = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setProgress(p);
    if (p >= 1) {
      stop();
      setSent(true);
      return;
    }
    raf.current = requestAnimationFrame(tick);
  };
  const press = () => {
    if (sent || start.current != null) return;
    start.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };
  const release = () => {
    if (start.current == null) return;
    stop();
    setProgress(0); // released early = cancelled
  };
  useEffect(() => stop, []);

  const q = (s: string) => (lang === 'am' ? `«${s}»` : `“${s}”`);

  return (
    <div className="screen">
      <div className="body" style={{ gap: 16 }}>
        <TopBar title={t.sos.title} back="/app/home" />
        <div className="col" style={{ alignItems: 'center', gap: 14, marginTop: 4, textAlign: 'center' }}>
          <div style={{ position: 'relative', width: 212, height: 212 }}>
            <button
              type="button"
              aria-label={t.sos.holdLabel}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                press();
              }}
              onPointerUp={release}
              onPointerCancel={release}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault();
                  press();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') release();
              }}
              onContextMenu={(e) => e.preventDefault()}
              className="col center"
              style={{
                position: 'absolute',
                inset: 6,
                alignItems: 'center',
                borderRadius: '50%',
                border: '12px solid #F7D4D6',
                background: 'var(--sos)',
                color: '#fff',
                userSelect: 'none',
                touchAction: 'none',
                transform: `scale(${1 - progress * 0.03})`,
              }}
            >
              {lang === 'am' ? (
                <span className="col" style={{ alignItems: 'center', lineHeight: 1.15 }}>
                  <span style={{ fontSize: 34, fontWeight: 700 }}>አድኑኝ</span>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>(SOS)</span>
                </span>
              ) : (
                <span style={{ fontSize: 40, fontWeight: 700 }}>SOS</span>
              )}
              <span style={{ fontSize: 14 }}>{t.sos.hold3}</span>
            </button>
            <svg width="212" height="212" viewBox="0 0 212 212" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} aria-hidden="true">
              <circle
                cx="106"
                cy="106"
                r={R}
                fill="none"
                stroke="#6B1419"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={CIRC * (1 - progress)}
                transform="rotate(-90 106 106)"
                opacity={progress > 0 ? 1 : 0}
              />
            </svg>
          </div>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{t.sos.pressHold}</span>
          <span style={{ fontSize: 13.5, color: 'var(--sub)', lineHeight: 1.5 }}>{t.sos.silent}</span>
        </div>
        <div className="col" style={{ padding: '4px 16px', borderRadius: 18, border: '1.5px solid var(--c-100)' }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, paddingTop: 10, color: 'var(--c-800)' }}>{t.sos.willGet}</span>
          <Recipients q={q} />
        </div>
        <div className="spacer" />
        <a href="tel:991" className="btn ghost">
          <Icon name="phone" size={20} color="#094B6D" />
          <span>{t.sos.call991}</span>
        </a>
      </div>
      {sent && (
        <div className="scrim">
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sos-sent">
            <div className="row" style={{ gap: 12 }}>
              <div className="row center" style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--c-100)', flex: '0 0 auto' }}>
                <Icon name="check" size={26} color="#0C6997" width={2.5} />
              </div>
              <h2 id="sos-sent" style={{ fontSize: 20, fontWeight: 700, color: 'var(--c-800)' }}>
                {t.sos.sentTitle}
              </h2>
            </div>
            <p className="small" style={{ fontSize: 13.5 }}>
              {t.sos.sentSub}
            </p>
            <div className="col" style={{ padding: '0 14px', borderRadius: 16, border: '1.5px solid var(--c-100)' }}>
              <Recipients q={q} compact />
            </div>
            <a href="tel:991" className="btn danger">
              <Icon name="phone" size={20} color="#FFFFFF" />
              <span>{t.sos.callPolice}</span>
            </a>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setSent(false);
                setProgress(0);
              }}
            >
              {t.sos.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Recipients({ q, compact }: { q: (s: string) => string; compact?: boolean }) {
  const { t, lang } = useApp();
  const contacts = useDemo((st) => st.setup?.contacts ?? []);
  return (
    <>
      {contacts.length === 0 && (
        <p style={{ fontSize: 13, color: 'var(--sub)', padding: compact ? '10px 0' : '12px 0', borderBottom: '1px solid var(--c-100)' }}>{t.sos.noContacts}</p>
      )}
      {contacts.map((c) => {
        const name = lang === 'am' ? c.name : c.nameEn;
        return (
          <div key={c.nameEn} className="row" style={{ gap: 12, padding: compact ? '10px 0' : '12px 0', borderBottom: '1px solid var(--c-100)' }}>
            <div className="avatar" style={{ width: 36, height: 36, fontSize: 14 }}>
              {name.charAt(0)}
            </div>
            <div className="col" style={{ gap: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{name}</span>
              <span style={{ fontSize: 12, color: 'var(--sub)' }}>{q(c.message[lang])}</span>
            </div>
          </div>
        );
      })}
      <div className="row" style={{ gap: 12, padding: compact ? '10px 0' : '12px 0' }}>
        <div className="avatar" style={{ width: 36, height: 36 }}>
          <Icon name="phone" size={18} color="#094B6D" />
        </div>
        <div className="col" style={{ gap: 1 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{t.sos.hotline}</span>
          <span style={{ fontSize: 12, color: 'var(--sub)' }}>{t.sos.location}</span>
        </div>
      </div>
    </>
  );
}
