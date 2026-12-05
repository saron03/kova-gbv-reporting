// Kova's public face: a photo board. Always English, its own warm colours.
// Long-press the logo to get the code pad; only the Kova code opens the help inside.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { useDemo } from '../store';
import { useApp } from './ctx';
import kitchenImg from '../assets/board/kitchen.jpg';
import hairImg from '../assets/board/hair.jpg';
import balconyImg from '../assets/board/balcony.jpg';
import livingImg from '../assets/board/living.jpg';
import recipesImg from '../assets/board/recipes.jpg';
import weddingImg from '../assets/board/wedding.jpg';
import coffeeImg from '../assets/board/coffee.jpg';
import potsImg from '../assets/board/pots.jpg';

const TILES = [
  { title: 'Kitchen ideas', img: kitchenImg, pins: 42, h: 170, c: '#E9C9B5', cat: 'Home' },
  { title: 'Hair styles', img: hairImg, pins: 35, h: 120, c: '#D7CBE3', cat: 'Style' },
  { title: 'Balcony plants', img: balconyImg, pins: 18, h: 120, c: '#C9D8C2', cat: 'Home' },
  { title: 'Living room', img: livingImg, pins: 22, h: 170, c: '#BFD3DE', cat: 'Home' },
  { title: 'Weekend recipes', img: recipesImg, pins: 27, h: 150, c: '#E8D9A8', cat: 'Food' },
  { title: 'Wedding outfits', img: weddingImg, pins: 16, h: 120, c: '#EBC7C7', cat: 'Style' },
  { title: 'Coffee corner', img: coffeeImg, pins: 12, h: 140, c: '#DCC3A8', cat: 'Food' },
  { title: 'Garden pots', img: potsImg, pins: 9, h: 130, c: '#CFE0C7', cat: 'Home' },
];
const CATS = ['All', 'Home', 'Food', 'Style'];
const LONG_PRESS_MS = 600;

export function Cover() {
  const nav = useNavigate();
  const [cat, setCat] = useState('All');
  const [open, setOpen] = useState<(typeof TILES)[number] | null>(null);
  const timer = useRef<number | null>(null);

  const startPress = () => {
    cancelPress();
    timer.current = window.setTimeout(() => nav('/app/lock'), LONG_PRESS_MS);
  };
  const cancelPress = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => cancelPress, []);

  const tiles = TILES.filter((x) => cat === 'All' || x.cat === cat);
  const cols = [tiles.filter((_, i) => i % 2 === 0), tiles.filter((_, i) => i % 2 === 1)];

  return (
    <div className="screen cover" lang="en">
      <div className="body" style={{ padding: '16px 20px 20px' }}>
        <div className="topbar">
          <button
            type="button"
            className="cv-logo"
            aria-label="Kova"
            onPointerDown={startPress}
            onPointerUp={cancelPress}
            onPointerLeave={cancelPress}
            onPointerCancel={cancelPress}
            onContextMenu={(e) => e.preventDefault()}
          >
            <span className="cv-mark">
              <Icon name="leaf" size={20} color="#FFFFFF" />
            </span>
            <span style={{ fontWeight: 700, fontSize: 20 }}>Kova</span>
          </button>
          <button
            type="button"
            aria-label="Profile"
            className="row center"
            style={{ width: 44, height: 44, borderRadius: '50%', border: 0, background: 'var(--cv-chip)' }}
          >
            <Icon name="user" size={20} color="#2B1D18" />
          </button>
        </div>
        <label className="row" style={{ gap: 10, height: 48, padding: '0 16px', borderRadius: 14, background: 'var(--cv-chip)', flex: '0 0 auto' }}>
          <Icon name="search" size={20} color="#6E5A51" />
          <span className="sr-only">Search ideas</span>
          <input
            placeholder="Search ideas"
            style={{ border: 0, background: 'transparent', flex: 1, fontSize: 15, color: 'var(--cv-ink)', outline: 'none' }}
          />
        </label>
        <div className="row" style={{ gap: 8 }}>
          {CATS.map((c) => (
            <button key={c} type="button" className="cv-chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="grid2" style={{ gap: 12, alignItems: 'start' }}>
          {cols.map((col, ci) => (
            <div className="col" style={{ gap: 14 }} key={ci}>
              {col.map((tile) => (
                <button key={tile.title} type="button" className="cv-tile" aria-label={`${tile.title}, ${tile.pins} pins`} onClick={() => setOpen(tile)}>
                  <img src={tile.img} alt="" draggable={false} style={{ display: 'block', height: tile.h, borderRadius: 16, background: tile.c, width: '100%', objectFit: 'cover' }} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{tile.title}</span>
                  <span style={{ fontSize: 11.5, color: 'var(--cv-sub)' }}>{tile.pins} pins</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      {open && (
        <div
          className="col"
          role="dialog"
          aria-label={open.title}
          style={{ position: 'absolute', inset: 0, background: 'var(--cv-bg)', zIndex: 30, padding: '16px 20px 24px', gap: 14 }}
        >
          <div className="topbar">
            <span style={{ fontWeight: 700, fontSize: 20 }}>{open.title}</span>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(null)}
              className="row center"
              style={{ width: 44, height: 44, borderRadius: '50%', border: 0, background: 'var(--cv-chip)' }}
            >
              <Icon name="close" size={20} color="#2B1D18" />
            </button>
          </div>
          <img src={open.img} alt={open.title} draggable={false} style={{ flex: 1, minHeight: 0, width: '100%', borderRadius: 20, background: open.c, objectFit: 'contain' }} />
          <span style={{ fontSize: 14, color: 'var(--cv-sub)' }}>
            {open.pins} pins · saved to your boards
          </span>
        </div>
      )}
    </div>
  );
}

/** "Board lock" code pad. The Kova code opens Kova; any other code silently returns to the board. */
export function Lock() {
  const nav = useNavigate();
  const { unlock } = useApp();
  const setup = useDemo((s) => s.setup);
  const [code, setCode] = useState('');

  const submit = (c: string) => {
    if (setup?.kovaCode && !setup.wiped && c === setup.kovaCode) {
      unlock();
      nav('/app/home', { replace: true });
    } else {
      nav('/app/cover', { replace: true });
    }
  };
  const digit = (d: string) =>
    setCode((c) => {
      if (c.length >= 4) return c;
      const next = c + d;
      if (next.length === 4) window.setTimeout(() => submit(next), 180);
      return next;
    });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) digit(e.key);
      else if (e.key === 'Backspace') setCode((c) => c.slice(0, -1));
      else if (e.key === 'Escape') nav('/app/cover', { replace: true });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setup]);

  return (
    <div className="screen cover" lang="en">
      <div className="body" style={{ padding: '16px 24px 28px', gap: 18 }}>
        <div className="topbar">
          <span style={{ fontWeight: 700, fontSize: 20 }}>Kova</span>
          <button
            type="button"
            onClick={() => nav('/app/cover', { replace: true })}
            style={{ height: 44, padding: '0 12px', border: 0, background: 'transparent', color: 'var(--cv-sub)', fontSize: 15 }}
          >
            Cancel
          </button>
        </div>
        <div className="col" style={{ alignItems: 'center', gap: 10, marginTop: 40 }}>
          <div className="row center" style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--cv-chip)' }}>
            <Icon name="lock" size={28} color="#2B1D18" />
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Board lock</h1>
          <p style={{ fontSize: 14, color: 'var(--cv-sub)', textAlign: 'center' }}>Enter your code to open private boards.</p>
          <div className="row" style={{ gap: 14, marginTop: 10 }} aria-label={`${code.length} of 4 digits entered`}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`cv-dot${i < code.length ? ' on' : ''}`} />
            ))}
          </div>
        </div>
        <div className="spacer" />
        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} type="button" className="cv-key" onClick={() => digit(d)}>
              {d}
            </button>
          ))}
          <button
            type="button"
            className="cv-key"
            aria-label="Delete"
            style={{ border: 0, background: 'transparent', fontSize: 15 }}
            onClick={() => setCode((c) => c.slice(0, -1))}
          >
            ⌫
          </button>
          <button type="button" className="cv-key" onClick={() => digit('0')}>
            0
          </button>
          {/* No tick key: the code is checked as soon as 4 digits are in. */}
          <span aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
