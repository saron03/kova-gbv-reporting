import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { store } from '../store';
import { useApp } from './ctx';
import { Screen, TopBar } from './ui';

export default function More() {
  const { t, lang, setLang, set, quickExit } = useApp();
  const [confirm, setConfirm] = useState(false);

  const row = (to: string, icon: string, title: string, sub: string, onClick?: () => void) => (
    <Link to={to} className="listrow" onClick={onClick}>
      <div className="icon-tile">
        <Icon name={icon} size={20} color="#0C6997" />
      </div>
      <span className="col grow" style={{ gap: 1 }}>
        <span className="t">{title}</span>
        <span className="s">{sub}</span>
      </span>
    </Link>
  );

  const wipe = () => {
    // Remove the setup values: Kova becomes just the photo board. Seed cases stay (partner data).
    store.update((d) => void (d.setup = { wiped: true }));
    quickExit();
  };

  return (
    <Screen tab="more">
      <TopBar title={t.more.title} />
      <span className="section-label">{t.more.learnPrep}</span>
      <div className="col">
        {row('/app/learn/selfcheck', 'check', t.more.selfcheck, t.more.selfcheckSub, () =>
          set((x) => ({ ...x, selfcheck: { idx: 0, answers: {} } })),
        )}
        {row('/app/learn', 'shield', t.more.learn, t.more.learnSub)}
        {row('/app/learn/checklist', 'doc', t.more.checklist, t.more.checklistSub)}
      </div>
      <span className="section-label">{t.more.mySafety}</span>
      <div className="col">
        {row('/app/setup/contacts', 'user', t.more.contacts, t.more.contactsSub)}
        {row('/app/setup/codes', 'lock', t.more.codes, t.more.codesSub)}
        {row('/app/setup/guide', 'eye', t.more.guide, t.more.guideSub)}
        <button type="button" className="listrow" onClick={() => setLang(lang === 'am' ? 'en' : 'am')}>
          <div className="icon-tile">
            <Icon name="speaker" size={20} color="#0C6997" />
          </div>
          <span className="col grow" style={{ gap: 1 }}>
            <span className="t">{t.more.language}</span>
            <span className="s">{t.more.languageNow}</span>
          </span>
        </button>
        <button type="button" className="listrow" style={{ color: '#9B1C23' }} onClick={() => setConfirm(true)}>
          <div className="icon-tile" style={{ background: 'var(--danger-bg)' }}>
            <Icon name="close" size={20} color="#9B1C23" />
          </div>
          <span className="col grow" style={{ gap: 1 }}>
            <span className="t">{t.more.del}</span>
            <span className="s">{t.more.delSub}</span>
          </span>
        </button>
      </div>
      {confirm && (
        <div className="dialog-scrim">
          <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="del-h" aria-describedby="del-b">
            <h2 id="del-h" style={{ fontSize: 20, fontWeight: 700, color: '#6B1419' }}>
              {t.more.delTitle}
            </h2>
            <p id="del-b" style={{ fontSize: 14, color: 'var(--sub)', lineHeight: 1.55 }}>
              {t.more.delBody}
            </p>
            <button type="button" className="btn danger" onClick={wipe}>
              {t.more.delYes}
            </button>
            <button type="button" className="btn ghost" autoFocus onClick={() => setConfirm(false)}>
              {t.more.cancel}
            </button>
          </div>
        </div>
      )}
    </Screen>
  );
}
