import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { useApp } from './ctx';
import { areas, categories, cities, services, type Service } from './data';
import { Screen, TopBar } from './ui';

/** Location is "addis:<area>" for an Addis Ababa sub-city, or "city:<id>" for another city. */
type Loc = string;
const DEFAULT_LOC: Loc = 'addis:bole';

export default function Services() {
  const { t, lang } = useApp();
  const [params, setParams] = useSearchParams();
  const cat = categories.some((c) => c.id === params.get('cat')) ? params.get('cat')! : 'medical';
  const [loc, setLoc] = useState<Loc>(DEFAULT_LOC);
  const [picking, setPicking] = useState(false);
  const [kind, place] = loc.split(':');
  const city = kind === 'addis' ? 'addis' : place;
  const area = kind === 'addis' ? place : null;

  const { local, national } = useMemo(() => {
    const inCat = (s: Service) => s.categories.includes(cat);
    let here = services.filter((s) => s.city === city && inCat(s));
    if (city === 'addis') {
      // Partner services first, then the chosen sub-city, then by distance.
      const rank = (s: Service) => (s.partner ? 0 : 1);
      here = here.sort(
        (a, b) => rank(a) - rank(b) || Number(b.area === area) - Number(a.area === area) || (a.distance_km ?? 99) - (b.distance_km ?? 99),
      );
    }
    // Phone lines for the whole country: always end with 7711.
    const all = services.filter((s) => s.city === 'all' && (inCat(s) || s.id === 'hotline-7711'));
    return { local: here, national: all };
  }, [cat, city, area]);

  const locLabel =
    kind === 'addis'
      ? `${t.services.city} · ${areas.find((a) => a.id === area)![lang]}`
      : cities.find((c) => c.id === place)![lang];

  return (
    <Screen tab="services">
      <TopBar title={t.services.title} back="/app/home" />
      <div className="row" style={{ gap: 8, minHeight: 44, padding: '0 6px 0 14px', borderRadius: 12, background: 'var(--c-50)', border: '1px solid var(--c-100)', flex: '0 0 auto' }}>
        <Icon name="pin" size={18} color="#0C6997" />
        {picking ? (
          <label className="row grow" style={{ gap: 8 }}>
            <span className="sr-only">{t.services.location}</span>
            <select
              autoFocus
              value={loc}
              onChange={(e) => {
                setLoc(e.target.value);
                setPicking(false);
              }}
              onBlur={() => setPicking(false)}
              style={{ flex: 1, height: 40, border: '1.5px solid var(--c-200)', borderRadius: 10, background: '#fff', padding: '0 8px', fontSize: 14 }}
            >
              <optgroup label={t.services.city}>
                {areas.map((a) => (
                  <option key={a.id} value={`addis:${a.id}`}>
                    {t.services.city} · {a[lang]}
                  </option>
                ))}
              </optgroup>
              <optgroup label={lang === 'am' ? 'ሌሎች ከተሞች' : 'Other cities'}>
                {cities
                  .filter((c) => c.id !== 'addis')
                  .map((c) => (
                    <option key={c.id} value={`city:${c.id}`}>
                      {c[lang]}
                    </option>
                  ))}
              </optgroup>
            </select>
          </label>
        ) : (
          <>
            <span style={{ fontSize: 14, flex: 1 }}>{locLabel}</span>
            <button
              type="button"
              onClick={() => setPicking(true)}
              style={{ border: 0, background: 'transparent', color: 'var(--c-700)', fontWeight: 600, fontSize: 13, minHeight: 44, padding: '0 8px' }}
            >
              {t.services.change}
            </button>
          </>
        )}
      </div>
      <div className="grid4" role="group" aria-label={t.services.title}>
        {categories.map((c) => {
          const on = c.id === cat;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => setParams({ cat: c.id }, { replace: true })}
              style={{
                height: 44,
                borderRadius: 12,
                background: on ? 'var(--c-700)' : '#fff',
                color: on ? '#fff' : 'var(--ink)',
                border: on ? 0 : '1.5px solid var(--line)',
                fontSize: lang === 'en' ? 12 : 14,
                fontWeight: 600,
                padding: '0 2px',
              }}
            >
              {c[lang]}
            </button>
          );
        })}
      </div>
      {cat === 'medical' && (
        <div className="warn" style={{ gap: 2, padding: '10px 12px' }}>
          <b>{t.services.banner72t}</b>
          <span style={{ fontSize: 12.5, lineHeight: 1.45 }}>{t.services.banner72}</span>
        </div>
      )}
      {local.length === 0 && <p className="small">{t.services.none}</p>}
      {local.map((s, i) => (
        <ServiceCard key={s.id} s={s} rankLabel={city === 'addis' && s.distance_km != null ? (i === 0 ? t.services.best : i === 1 ? t.services.backup : '') : ''} highlight={i === 0} />
      ))}
      <span className="section-label">{t.services.nationwide}</span>
      {national.map((s) => (
        <ServiceCard key={s.id} s={s} />
      ))}
    </Screen>
  );
}

function ServiceCard({ s, rankLabel, highlight }: { s: Service; rankLabel?: string; highlight?: boolean }) {
  const { t, lang } = useApp();
  const meta = s.distance_km != null ? `${rankLabel ? `${rankLabel} · ` : ''}${t.services.km(s.distance_km)}` : s.phone ? t.services.phone : '';
  const chips = [
    s.free ? t.free : '',
    s.id === 'hotline-7711' ? (lang === 'am' ? 'የሕግ ባለሙያዎች' : 'Lawyers answer') : '',
    s.languages ? s.languages[lang] : s.bring[lang],
  ].filter(Boolean);
  const tag = s.verified
    ? { text: t.verifiedTag, style: { background: '#E8F4EC', borderColor: '#CFE7D7', color: '#1E5E36' } }
    : s.researched
      ? { text: t.checkTag, style: { background: 'var(--warn-bg)', borderColor: '#F2DDB0', color: 'var(--warn-ink)' } }
      : { text: t.demoTag, style: { color: 'var(--c-800)' } };
  const reach =
    s.reach === 'referral' ? t.services.byReferral : s.reach === 'walkin' ? t.services.walkIn : null;
  const line = (icon: string, text: string, key: string) => (
    <span key={key} className="row" style={{ gap: 8, alignItems: 'flex-start', fontSize: 12.5, color: 'var(--sub)', lineHeight: 1.45 }}>
      <span style={{ paddingTop: 1, flex: '0 0 auto' }}>
        <Icon name={icon} size={14} color="#3D5566" />
      </span>
      <span>{text}</span>
    </span>
  );
  return (
    <div className="col" style={{ gap: 6, padding: '12px 14px', borderRadius: 16, border: highlight ? '2px solid var(--c-700)' : '1.5px solid var(--c-100)', flex: '0 0 auto' }}>
      <div className="row between" style={{ gap: 8, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 14.5, fontWeight: 700 }}>{s.name[lang]}</span>
        {meta && <span style={{ fontSize: 11.5, color: 'var(--sub)', whiteSpace: 'nowrap', paddingTop: 2 }}>{meta}</span>}
      </div>
      <span style={{ fontSize: 12.5, lineHeight: 1.45 }}>{s.desc[lang]}</span>
      {/* How to reach them: every card has at least one way. */}
      {s.hide_address
        ? line('lock', t.services.hiddenAddr, 'addr')
        : s.address && line('pin', `${s.address[lang]}${s.demo ? ` (${t.services.sampleAddr})` : ''}`, 'addr')}
      {!s.languages && line('clock', s.hours[lang], 'hours')}
      {reach && line('user', reach, 'reach')}
      <div className="row wrap" style={{ gap: 6 }}>
        {chips.map((c) => (
          <span key={c} className="pill sm">
            {c}
          </span>
        ))}
        <span className="pill sm" style={{ fontWeight: 600, ...tag.style }}>
          {tag.text}
        </span>
      </div>
      {s.phone && (
        <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="btn sm ghost" style={{ height: 44, marginTop: 2 }}>
          <Icon name="phone" size={18} color="#094B6D" />
          {t.services.call} {s.phone}
        </a>
      )}
      {s.partner && (
        <Link to="/app/report/consent" className="btn sm" style={{ height: 44, marginTop: 2 }}>
          <Icon name="send" size={18} color="#FFFFFF" />
          {t.services.sendReport}
        </Link>
      )}
      {s.reach === 'referral' && (
        <a href="tel:7711" className="btn sm ghost" style={{ height: 44, marginTop: 2 }}>
          <Icon name="phone" size={18} color="#094B6D" />
          {t.services.call} 7711
        </a>
      )}
      {s.source && (
        <a href={s.source} target="_blank" rel="noreferrer" style={{ fontSize: 11.5, color: 'var(--c-700)' }}>
          {t.services.source}: {new URL(s.source).hostname.replace(/^www\./, '')}
        </a>
      )}
    </div>
  );
}
