import { Fragment, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { newCaseCode, showCode, store, typeLabels, useDemo, type Case, type CaseType, type Contact } from '../store';
import { FORWARD_MS, route, type Need } from '../routing';
import seed from '../data/partners-and-cases.json';
import { MAX_PHOTOS, placeholderPhoto, sha256OfDataUrl, shortHash, type Evidence } from '../evidence';
import { emptyDraft, fmtDayTime, useApp, type ReportDraft } from './ctx';
import { areaName, partnerName, partnerService, routeInput } from './data';
import { ListenButton, Progress, TopBar } from './ui';

const TYPES = seed.types as CaseType[];
const NEEDS: Need[] = ['police', 'medical', 'shelter', 'child'];

function useDraft() {
  const { s, set } = useApp();
  const patch = (p: Partial<ReportDraft>) => set((x) => ({ ...x, draft: { ...x.draft, ...p } }));
  return [s.draft, patch] as const;
}

export function Consent() {
  const { t, set } = useApp();
  const nav = useNavigate();
  const items: [string, string, string][] = [
    ['eye', t.report.c1, t.report.c1s],
    ['clock', t.report.c2, t.report.c2s],
    ['user', t.report.c3, t.report.c3s],
    ['close', t.report.c4, t.report.c4s],
  ];
  return (
    <div className="screen">
      <div className="body">
        <TopBar title={t.report.title} back="/app/home" />
        <Progress step={1} total={4} label={t.ofN(1, 4)} />
        <h1 className="h1">{t.report.beforeTitle}</h1>
        <ListenButton />
        <div className="col">
          {items.map(([icon, title, sub]) => (
            <div key={icon} className="row" style={{ gap: 14, alignItems: 'flex-start', padding: '14px 0', borderBottom: '1px solid var(--c-100)' }}>
              <div className="icon-tile">
                <Icon name={icon} color="#0C6997" />
              </div>
              <div className="col" style={{ gap: 2 }}>
                <span style={{ fontWeight: 600, fontSize: 15 }}>{title}</span>
                <span style={{ fontSize: 13, color: 'var(--sub)', lineHeight: 1.4 }}>{sub}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="spacer" />
        <button
          type="button"
          className="btn"
          onClick={() => {
            set((x) => (x.issued ? { ...x, draft: emptyDraft(), issued: null } : x));
            nav('/app/report/what');
          }}
        >
          {t.report.understand}
        </button>
        <Link to="/app/home" className="btn ghost">
          {t.report.notNow}
        </Link>
      </div>
    </div>
  );
}

export function WhatHappened() {
  const { t, lang, toast } = useApp();
  const nav = useNavigate();
  const [d, patch] = useDraft();
  const toggle = (ty: CaseType) =>
    patch({ types: d.types.includes(ty) ? d.types.filter((x) => x !== ty) : [...d.types, ty] });
  const toggleNeed = (n: Need) => patch({ needs: d.needs.includes(n) ? d.needs.filter((x) => x !== n) : [...d.needs, n] });
  return (
    <div className="screen">
      <div className="body" style={{ gap: 12 }}>
        <TopBar title={t.report.title} back="/app/report/consent" />
        <Progress step={2} total={4} label={t.ofN(2, 4)} />
        <div className="dangerbar" style={{ flex: '0 0 auto' }}>
          <span style={{ flex: 1 }}>{t.report.danger}</span>
          <button
            type="button"
            className="choice"
            aria-pressed={d.danger}
            onClick={() => patch({ danger: !d.danger })}
            style={{ minHeight: 40, height: 40, padding: '0 14px', borderRadius: 999, fontSize: 14, flex: '0 0 auto' }}
          >
            {t.report.dangerYes}
          </button>
          <Link to="/app/sos" className="sospill" onClick={() => patch({ danger: true })}>
            {t.home.sos}
          </Link>
        </div>
        <h1 className="h1 md" id="what-h">
          {t.report.what}
        </h1>
        <div className="grid3" role="group" aria-labelledby="what-h">
          {TYPES.map((ty) => (
            <button key={ty} type="button" className="choice" aria-pressed={d.types.includes(ty)} onClick={() => toggle(ty)}>
              {typeLabels[ty][lang]}
            </button>
          ))}
        </div>
        {d.types.includes('sexual') && (
          <div className="row" style={{ gap: 10, padding: '10px 12px', borderRadius: 14, border: '1.5px solid var(--line)' }}>
            <span className="col" style={{ flex: 1, gap: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{t.report.recent72}</span>
              <span style={{ fontSize: 12, color: 'var(--sub)' }}>{t.report.recent72Sub}</span>
            </span>
            {[true, false].map((v) => (
              <button
                key={String(v)}
                type="button"
                className="choice"
                aria-pressed={d.recent72 === v}
                onClick={() => patch({ recent72: v })}
                style={{ minHeight: 44, height: 44, padding: '0 14px', borderRadius: 999, fontSize: 14 }}
              >
                {v ? t.report.yes : t.report.no}
              </button>
            ))}
          </div>
        )}
        <span className="label" id="need-h">
          {t.report.needQ} <span style={{ fontWeight: 400, color: 'var(--sub)' }}>{t.report.optional}</span>
        </span>
        <div className="grid2" role="group" aria-labelledby="need-h">
          {NEEDS.map((n) => (
            <button key={n} type="button" className="choice" style={{ minHeight: 48, fontSize: 14 }} aria-pressed={d.needs.includes(n)} onClick={() => toggleNeed(n)}>
              {t.report.needs[n]}
            </button>
          ))}
        </div>
        <label htmlFor="story" className="label">
          {t.report.ownWords} <span style={{ fontWeight: 400, color: 'var(--sub)' }}>{t.report.optional}</span>
        </label>
        <textarea
          id="story"
          rows={3}
          className="input"
          value={d.words}
          placeholder={t.report.wordsPlaceholder}
          onChange={(e) => patch({ words: e.target.value })}
        />
        <button
          type="button"
          className="btn ghost"
          style={{ height: 52, borderRadius: 14, background: 'var(--c-50)', fontSize: 15 }}
          onClick={() => toast(t.report.voiceSoon)}
        >
          <Icon name="mic" size={20} color="#094B6D" />
          <span>{t.report.voice}</span>
        </button>
        <div className="spacer" />
        <button type="button" className="btn" onClick={() => nav('/app/report/photos')}>
          {t.continue}
        </button>
      </div>
    </div>
  );
}

/** Optional step: add photo evidence. Placeholder images only; each is hashed (SHA-256) when added. */
export function AddPhotos() {
  const { t, lang, s, set } = useApp();
  const nav = useNavigate();
  const p = t.report.photos;
  const photos = s.draft.photos;
  const [sheet, setSheet] = useState<null | 'camera' | 'gallery'>(null);
  const [busy, setBusy] = useState(false);
  const full = photos.length >= MAX_PHOTOS;

  const add = async (source: Evidence['source']) => {
    if (full || busy) return;
    setBusy(true);
    setSheet(null);
    const n = Math.max(0, ...photos.map((x) => Number(x.id.slice(1)))) + 1;
    const takenAt = Date.now();
    const src = placeholderPhoto(n, source, takenAt);
    const sha256 = await sha256OfDataUrl(src);
    // Only add it if Kova is still open (Quick exit wipes the draft).
    set((x) => (x.unlocked ? { ...x, draft: { ...x.draft, photos: [...x.draft.photos, { id: `P${n}`, source, takenAt, sha256, src }] } } : x));
    setBusy(false);
  };
  const remove = (id: string) => set((x) => ({ ...x, draft: { ...x.draft, photos: x.draft.photos.filter((y) => y.id !== id) } }));

  return (
    <div className="screen">
      <div className="body" style={{ gap: 12 }}>
        <TopBar title={t.report.title} back="/app/report/what" />
        <Progress step={2} total={4} label={`${t.ofN(2, 4)} · ${p.step}`} />
        <h1 className="h1 md">{p.title}</h1>
        <p style={{ fontSize: 14, color: 'var(--sub)', lineHeight: 1.5 }}>{p.sub}</p>
        <div className="grid2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {([
            ['camera', 'camera', p.camera, p.cameraSub],
            ['gallery', 'image', p.gallery, p.gallerySub],
          ] as const).map(([id, icon, title, sub]) => (
            <button
              key={id}
              type="button"
              className="col"
              disabled={full || busy}
              onClick={() => setSheet(id)}
              style={{ gap: 4, alignItems: 'flex-start', padding: 14, borderRadius: 16, border: '1.5px solid var(--c-200)', background: 'var(--c-50)', textAlign: 'left', opacity: full ? 0.5 : 1 }}
            >
              <Icon name={icon} size={24} color="#0C6997" />
              <span style={{ fontWeight: 600, fontSize: 14.5 }}>{title}</span>
              <span style={{ fontSize: 12, color: 'var(--sub)', lineHeight: 1.35 }}>{sub}</span>
            </button>
          ))}
        </div>
        <span style={{ fontSize: 12.5, color: 'var(--sub)' }} aria-live="polite">
          {busy ? p.hashing : full ? p.max(MAX_PHOTOS) : p.added(photos.length, MAX_PHOTOS)}
        </span>
        {photos.length > 0 && (
          <div className="col" style={{ gap: 8 }}>
            {photos.map((ph) => (
              <div key={ph.id} className="row" style={{ gap: 10, padding: 8, borderRadius: 14, border: '1.5px solid var(--line)' }}>
                <img src={ph.src} alt={`${ph.id}`} style={{ width: 64, height: 48, borderRadius: 8, objectFit: 'cover', flex: '0 0 auto' }} />
                <span className="col" style={{ flex: 1, gap: 1, minWidth: 0 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                    {ph.id} · {p.taken} {fmtDayTime(lang, ph.takenAt)}
                  </span>
                  <span style={{ fontSize: 11.5, color: 'var(--sub)', fontFamily: 'ui-monospace, monospace' }} lang="en">
                    SHA-256 {shortHash(ph.sha256)}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={p.remove(ph.id)}
                  onClick={() => remove(ph.id)}
                  className="row center"
                  style={{ width: 44, height: 44, border: 0, background: 'transparent', flex: '0 0 auto' }}
                >
                  <Icon name="close" size={18} color="#3D5566" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="note" style={{ padding: 12, borderRadius: 14, fontSize: 12.5, lineHeight: 1.5, flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
          <span className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
            <Icon name="lock" size={16} color="#0C6997" />
            <span>{p.sealed}</span>
          </span>
        </div>
        <span style={{ fontSize: 11.5, color: 'var(--sub)' }}>{p.demo}</span>
        <div className="spacer" />
        <button type="button" className="btn" disabled={busy} onClick={() => nav('/app/report/service')}>
          {photos.length ? t.continue : p.skip}
        </button>
      </div>
      {sheet === 'camera' && <DemoCamera onShoot={() => add('camera')} onClose={() => setSheet(null)} />}
      {sheet === 'gallery' && <DemoGallery onPick={() => add('gallery')} onClose={() => setSheet(null)} />}
    </div>
  );
}

/** In-app "camera": a viewfinder with a shutter. No real camera is opened. */
function DemoCamera({ onShoot, onClose }: { onShoot: () => void; onClose: () => void }) {
  const { t } = useApp();
  const p = t.report.photos;
  return (
    <div role="dialog" aria-modal="true" aria-label={p.camTitle} className="col" style={{ position: 'absolute', inset: 0, zIndex: 40, background: '#0E1A21', color: '#fff', padding: '16px 20px 28px', gap: 14 }}>
      <div className="row between">
        <span style={{ fontWeight: 600 }}>{p.camTitle}</span>
        <button type="button" aria-label={p.close} onClick={onClose} className="row center" style={{ width: 44, height: 44, border: 0, borderRadius: '50%', background: 'rgba(255,255,255,0.12)' }}>
          <Icon name="close" size={20} color="#FFFFFF" />
        </button>
      </div>
      <div className="row center" style={{ flex: 1, borderRadius: 18, border: '2px dashed rgba(255,255,255,0.35)', background: 'linear-gradient(160deg,#34505E,#1B2A33)', textAlign: 'center', padding: 20 }}>
        <span className="col" style={{ alignItems: 'center', gap: 10 }}>
          <Icon name="camera" size={44} color="rgba(255,255,255,0.8)" />
          <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 1.5 }}>{p.camHint}</span>
        </span>
      </div>
      <button
        type="button"
        aria-label={p.shutter}
        onClick={onShoot}
        style={{ alignSelf: 'center', width: 76, height: 76, borderRadius: '50%', border: '5px solid #fff', background: 'rgba(255,255,255,0.25)' }}
      />
    </div>
  );
}

/** In-app picker over a demo gallery of placeholder images. */
function DemoGallery({ onPick, onClose }: { onPick: () => void; onClose: () => void }) {
  const { t } = useApp();
  const p = t.report.photos;
  const [thumbs] = useState(() => [1, 2, 3, 4, 5, 6].map((n) => placeholderPhoto(n, 'gallery', Date.now() - n * 3600000, 240, 180)));
  return (
    <div className="scrim">
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="gal-h">
        <div className="row between">
          <h2 id="gal-h" style={{ fontSize: 18, fontWeight: 700 }}>
            {p.galleryTitle}
          </h2>
          <button type="button" aria-label={p.close} onClick={onClose} className="row center" style={{ width: 44, height: 44, border: 0, background: 'transparent' }}>
            <Icon name="close" size={20} color="#3D5566" />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {thumbs.map((src, i) => (
            <button key={i} type="button" aria-label={p.pick(i + 1)} onClick={onPick} style={{ padding: 0, border: 0, borderRadius: 10, overflow: 'hidden', aspectRatio: '4 / 3' }}>
              <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </button>
          ))}
        </div>
        <span style={{ fontSize: 12, color: 'var(--sub)' }}>{p.demo}</span>
      </div>
    </div>
  );
}


export function ChooseService() {
  const { t, lang } = useApp();
  const nav = useNavigate();
  const [d, patch] = useDraft();
  const r = route(routeInput(d), d.choice);
  const opts: { id: Contact; title: string; sub: string }[] = [
    { id: 'in_app', title: t.report.inApp, sub: t.report.inAppSub },
    { id: 'call_back', title: t.report.callBack, sub: t.report.callBackSub },
    { id: 'no_contact', title: t.report.noContact, sub: t.report.noContactSub },
  ];
  const needPhone = d.contact === 'call_back' && d.phone.replace(/\D/g, '').length < 9;
  // The suggested body first, then the others: she can pick any of the three.
  const bodies = [r.suggested, ...r.order.filter((b) => b !== r.suggested)];
  return (
    <div className="screen">
      <div className="body" style={{ gap: 11, paddingBottom: 24 }}>
        <TopBar title={t.report.title} back="/app/report/photos" />
        <Progress step={3} total={4} label={t.ofN(3, 4)} />
        <span style={{ fontSize: 14.5, fontWeight: 600 }} id="to-h">
          {t.report.sendTo}
        </span>
        <div role="radiogroup" aria-labelledby="to-h" className="col" style={{ gap: 8 }}>
          {bodies.map((b, i) => {
            const on = r.partner === b;
            const svc = partnerService(b);
            return (
              <Fragment key={b}>
                {i === 1 && <span style={{ fontSize: 12.5, color: 'var(--sub)', padding: '2px 4px 0' }}>{t.report.orChoose}</span>}
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => patch({ choice: b === r.suggested ? undefined : b })}
                  className="col"
                  style={{ gap: 4, padding: i === 0 ? '12px 14px' : '10px 14px', borderRadius: 16, border: on ? '2px solid var(--c-700)' : '1.5px solid var(--line)', background: on ? 'var(--c-50)' : '#fff', textAlign: 'left' }}
                >
                  {i === 0 && (
                    <span style={{ alignSelf: 'flex-start', padding: '3px 10px', borderRadius: 999, background: 'var(--c-700)', color: '#fff', fontSize: 12, fontWeight: 600 }}>
                      {t.report.best}
                    </span>
                  )}
                  <span style={{ fontWeight: 700, fontSize: i === 0 ? 16 : 14.5 }}>{partnerName(b, lang)}</span>
                  <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>
                    {t.report.partnerKind[b]}
                    {svc ? ` · ${areaName(svc.area, lang)}, ${t.report.addis}` : ''}
                  </span>
                  {i === 0 && <span style={{ fontSize: 12.5, color: 'var(--c-800)', fontWeight: 600 }}>{t.report.why[r.reason]}</span>}
                </button>
              </Fragment>
            );
          })}
        </div>
        <span style={{ fontSize: 12.5, color: 'var(--sub)', padding: '0 4px' }}>
          {t.report.backupIf} <b style={{ color: 'var(--ink)' }}>{partnerName(r.backup, lang)}</b> {t.report.backupDemo}
        </span>
        <span style={{ fontSize: 14.5, fontWeight: 600 }} id="reach-h">
          {t.report.howReach}
        </span>
        <div role="radiogroup" aria-labelledby="reach-h" className="col" style={{ gap: 8 }}>
          {opts.map((o) => {
            const on = d.contact === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => patch({ contact: o.id })}
                className="row"
                style={{
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 14,
                  border: on ? '2px solid var(--c-700)' : '1.5px solid var(--line)',
                  background: on ? 'var(--c-50)' : '#fff',
                  textAlign: 'left',
                }}
              >
                <span className="row center" style={{ width: 22, height: 22, borderRadius: '50%', border: `2px solid ${on ? '#0C6997' : '#8FA6B4'}`, flex: '0 0 auto' }}>
                  {on && <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--c-700)' }} />}
                </span>
                <span className="col" style={{ gap: 1 }}>
                  <span style={{ fontWeight: 600, fontSize: 14.5 }}>{o.title}</span>
                  <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>{o.sub}</span>
                </span>
              </button>
            );
          })}
        </div>
        {d.contact === 'call_back' && (
          <div className="col" style={{ gap: 8 }}>
            <div className="field">
              <label htmlFor="cbphone" className="label">
                {t.report.phone}
              </label>
              <input
                id="cbphone"
                className="input"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                lang="en"
                placeholder={t.report.phonePh}
                value={d.phone}
                onChange={(e) => patch({ phone: e.target.value.replace(/[^\d+ ]/g, '').slice(0, 16) })}
              />
              <span style={{ fontSize: 12.5, color: needPhone && d.phone ? '#8A1C23' : 'var(--sub)' }}>{needPhone && d.phone ? t.report.phoneNeeded : t.report.phoneHelp}</span>
            </div>
            <span style={{ fontSize: 13.5, fontWeight: 600 }} id="when-h">
              {t.report.when}
            </span>
            <div className="grid3" role="group" aria-labelledby="when-h">
              {(['morning', 'afternoon', 'evening'] as const).map((tm) => (
                <button key={tm} type="button" className="choice" style={{ minHeight: 44 }} aria-pressed={d.callbackTime === tm} onClick={() => patch({ callbackTime: tm })}>
                  {t.report.times[tm]}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="row" style={{ gap: 10, padding: '10px 12px', borderRadius: 14, border: '1.5px solid var(--line)' }}>
          <span className="col" style={{ flex: 1, gap: 1 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{t.report.under18}</span>
            <span style={{ fontSize: 12, color: 'var(--sub)' }}>{t.report.under18Sub}</span>
          </span>
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              className="choice"
              aria-pressed={d.under18 === v}
              onClick={() => patch({ under18: v })}
              style={{ minHeight: 44, height: 44, padding: '0 14px', borderRadius: 999, fontSize: 14 }}
            >
              {v ? t.report.yes : t.report.no}
            </button>
          ))}
        </div>
        <div className="spacer" />
        <button type="button" className="btn" disabled={needPhone} onClick={() => nav('/app/report/review')}>
          {t.continue}
        </button>
      </div>
    </div>
  );
}

export function ReviewSend() {
  const { t, lang, set } = useApp();
  const nav = useNavigate();
  const [d] = useDraft();
  const safeWord = useDemo((st) => st.setup?.safeWord);
  const r = route(routeInput(d), d.choice);
  const pName = partnerName(r.partner, lang);
  const lines = d.words.trim() ? d.words.trim().split(/\n+/).length : 0;
  const types: CaseType[] = d.types.length ? d.types : ['other'];
  const contactText =
    t.report.contactShort[d.contact] + (d.contact === 'call_back' ? ` · ${t.report.times[d.callbackTime]}` : '');

  const rows: [string, string][] = [
    [t.report.rWhat, types.map((x) => typeLabels[x][lang]).join(lang === 'am' ? '፣ ' : ', ')],
    [t.report.rWords, `${t.report.lines(lines)} · ${t.report.noVoice}`],
    [t.report.rTo, pName],
    [t.report.rBackup, partnerName(r.backup, lang)],
    ...(d.photos.length ? ([[t.report.rPhotos, t.report.photoCount(d.photos.length)]] as [string, string][]) : []),
    ...(d.under18 ? ([[t.report.under18Row, t.report.yes]] as [string, string][]) : []),
    [t.report.rContact, contactText],
    ...(d.contact === 'call_back' ? ([[t.report.rPhone, d.phone.trim()]] as [string, string][]) : []),
  ];

  const send = () => {
    const code = newCaseCode();
    const now = Date.now();
    const c: Case = {
      code,
      pin: null,
      partner: r.partner,
      backup: r.backup,
      channel: 'app',
      receivedAt: now,
      // Demo backup: unopened after FORWARD_MS, it moves to the backup body.
      forwardAt: now + FORWARD_MS,
      type: types[0],
      types,
      area: 'bole',
      urgency: types.includes('sexual') || d.under18 || d.danger ? 'high' : 'medium',
      status: 'new',
      assigned: null,
      contact: d.contact,
      ...(d.contact === 'call_back'
        ? { callbackTime: d.callbackTime, callbackPhone: d.phone.trim(), ...(safeWord ? { safeWord } : {}) }
        : {}),
      under18: d.under18,
      words: d.words.trim(),
      messages: [],
      notes: '',
      // Photos go only to the chosen office.
      ...(d.photos.length ? { evidence: d.photos } : {}),
    };
    store.update((st) => {
      st.cases.push(c);
      // My reports lists it behind the Kova code; there is no separate PIN.
      if (st.setup) st.setup.myReports = [...(st.setup.myReports ?? []), code];
    });
    // The draft is gone from memory as soon as it is sent.
    set((x) => ({
      ...x,
      draft: emptyDraft(),
      issued: { code, partner: r.partner, contact: d.contact, callbackTime: d.callbackTime, photos: d.photos.length },
    }));
    nav('/app/report/code', { replace: true });
  };

  return (
    <div className="screen">
      <div className="body">
        <TopBar title={t.report.title} back="/app/report/service" />
        <Progress step={4} total={4} label={t.ofN(4, 4)} />
        <h1 className="h1 md">{t.report.checkSend}</h1>
        <div className="col" style={{ padding: '4px 16px', borderRadius: 18, border: '1.5px solid var(--c-100)' }}>
          {rows.map(([k, v], i) => (
            <div key={k} className="row between" style={{ gap: 12, padding: '12px 0', borderBottom: i < rows.length - 1 ? '1px solid var(--c-100)' : 0 }}>
              <span style={{ fontSize: 13, color: 'var(--sub)' }}>{k}</span>
              <span style={{ fontSize: 14, fontWeight: 600, textAlign: 'right' }} lang={k === t.report.rPhone ? 'en' : undefined}>
                {v}
              </span>
            </div>
          ))}
        </div>
        <div className="note" style={{ padding: 14, borderRadius: 16, fontSize: 13.5, lineHeight: 1.55 }}>
          <Icon name="lock" color="#0C6997" />
          <span>{t.report.lockNote(pName)}</span>
        </div>
        <div className="spacer" />
        <button type="button" className="btn" onClick={send}>
          {t.report.send}
        </button>
        <Link to="/app/report/what" className="btn ghost">
          {t.report.edit}
        </Link>
      </div>
    </div>
  );
}

export function ReportCode() {
  const { t, lang, s, set } = useApp();
  const nav = useNavigate();
  const issued = s.issued;
  if (!issued) return <Navigate to="/app/home" replace />;

  const pName = partnerName(issued.partner, lang);
  const done = () => {
    set((x) => ({ ...x, issued: null }));
    nav('/app/home', { replace: true });
  };

  if (issued.contact === 'no_contact') {
    return (
      <div className="screen">
        <div className="body" style={{ gap: 16 }}>
          <TopBar kova />
          <div className="col" style={{ alignItems: 'center', gap: 10, marginTop: 60, textAlign: 'center' }}>
            <div className="row center" style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--c-100)' }}>
              <Icon name="check" size={32} color="#0C6997" width={2.5} />
            </div>
            <h1 className="h1">{t.report.recorded}</h1>
            <p style={{ fontSize: 15, color: 'var(--sub)', lineHeight: 1.5 }}>{t.report.recordedSub}</p>
          </div>
          <div className="spacer" />
          <button type="button" className="btn" onClick={done}>
            {t.report.toHome}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="body" style={{ gap: 14 }}>
        <TopBar kova />
        <div className="col" style={{ alignItems: 'center', gap: 8, textAlign: 'center' }}>
          <div className="row center" style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--c-100)' }}>
            <Icon name="check" size={28} color="#0C6997" width={2.5} />
          </div>
          <h1 className="h1">{t.report.sent}</h1>
          <p style={{ fontSize: 15, color: 'var(--sub)', lineHeight: 1.5 }}>
            {issued.contact === 'call_back'
              ? t.report.willCall(pName, t.report.times[issued.callbackTime])
              : t.report.willReply(pName)}
          </p>
        </div>
        <div className="col" style={{ gap: 8, padding: 18, borderRadius: 18, background: 'var(--c-50)', border: '1.5px solid var(--c-200)', textAlign: 'center' }}>
          <span style={{ fontSize: 13.5, color: 'var(--sub)' }}>{t.report.yourCode}</span>
          <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: 4 }} lang="en">
            {showCode(issued.code)}
          </span>
          <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>{t.report.onceOnly}</span>
        </div>
        {/* Red on purpose: she must learn this code now; it is never shown again. */}
        <div role="alert" className="col" style={{ gap: 6, padding: 16, borderRadius: 16, border: '2px solid var(--sos)', background: 'var(--danger-bg)' }}>
          <span className="row" style={{ gap: 8, fontSize: 15, fontWeight: 700, color: 'var(--danger-ink)' }}>
            <Icon name="lock" size={18} color="#9B1C23" />
            {t.report.remember}
          </span>
          <span style={{ fontSize: 13.5, color: 'var(--danger-ink)', lineHeight: 1.55, fontWeight: 600 }}>{t.report.rememberText}</span>
        </div>
        <div className="spacer" />
        <button type="button" className="btn" onClick={done}>
          {t.report.toHome}
        </button>
      </div>
    </div>
  );
}
