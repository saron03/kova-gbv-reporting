import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { demoKeys, partners, useDemo } from '../store';
import { useDashLang } from './i18n';
import './dashboard.css';

export const SESSION_KEY = 'kova-dash-partner';

export default function SignIn() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const cases = useDemo((s) => s.cases);
  const [pick, setPick] = useState(params.get('org') ?? partners[0].id);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState(false);
  const { lang, t, setLang } = useDashLang();

  useEffect(() => {
    document.title = 'Kova for services';
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pw.trim() !== demoKeys.partnerPassword) {
      setErr(true);
      return;
    }
    sessionStorage.setItem(SESSION_KEY, pick);
    nav(`/dashboard/${pick}`);
  };

  return (
    <div className="d-signin" lang={lang}>
      <button type="button" className="d-lang d-lang-corner" lang={lang === 'en' ? 'am' : 'en'} title={t.toggleLabel} onClick={() => setLang(lang === 'en' ? 'am' : 'en')}>
        {t.toggle}
      </button>
      <form className="d-signin-box" onSubmit={submit}>
        <div>
          <h1>
            Kova <span>{t.forServices}</span>
          </h1>
          <p>{t.chooseOrg}</p>
        </div>
        <div className="d-orgs" role="radiogroup" aria-label={t.organisation}>
          {partners.map((p) => {
            const open = cases.filter((c) => c.partner === p.id && c.status !== 'closed').length;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={pick === p.id}
                aria-label={`${p.name[lang]}, ${t.openShort(open)}`}
                className="d-org"
                onClick={() => setPick(p.id)}
              >
                <span className="d-org-name">{p.name[lang]}</span>
                <span className="d-org-count">{t.openCases(open)}</span>
              </button>
            );
          })}
        </div>
        <label className="d-field">
          {t.password}
          <input
            type="password"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setErr(false);
            }}
            placeholder={t.pwPlaceholder}
            autoComplete="off"
          />
        </label>
        {err && (
          <p role="alert" className="d-err">
            {t.wrongPw}
          </p>
        )}
        <button type="submit" className="btn">
          {t.signIn}
        </button>
        <p className="d-signin-note">{t.signInNote}</p>
      </form>
      <p className="d-signin-foot">{t.demoOnly}</p>
    </div>
  );
}
