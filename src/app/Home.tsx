import { Link } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { useApp } from './ctx';
import { Screen, TopBar } from './ui';

export default function Home() {
  const { t, toast } = useApp();
  const cards = [
    { to: '/app/report/consent', icon: 'send', title: t.home.ask, sub: t.home.askSub },
    { to: '/app/services', icon: 'pin', title: t.home.find, sub: t.home.findSub },
    { to: '/app/chat', icon: 'chat', title: t.home.talk, sub: t.home.talkSub },
    { to: '/app/reports', icon: 'doc', title: t.home.reports, sub: t.home.reportsSub },
  ];
  return (
    <Screen tab="home">
      <TopBar kova />
      <div className="col" style={{ gap: 4, padding: 20, borderRadius: 22, background: 'var(--c-700)', color: '#fff' }}>
        <div className="row between">
          <h1 style={{ fontSize: 32, fontWeight: 700 }}>{t.home.hello}</h1>
          <button
            type="button"
            aria-label={t.listenScreen}
            onClick={() => toast(t.audioSoon)}
            className="row center"
            style={{ width: 44, height: 44, borderRadius: '50%', border: 0, background: 'rgba(255,255,255,0.18)' }}
          >
            <Icon name="speaker" color="#FFFFFF" />
          </button>
        </div>
        <span style={{ fontSize: 19 }}>{t.home.help}</span>
      </div>
      <div className="grid2" style={{ gap: 12 }}>
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="col"
            style={{
              gap: 10,
              padding: 16,
              borderRadius: 18,
              background: 'var(--c-50)',
              border: '1.5px solid var(--c-100)',
              textDecoration: 'none',
              color: 'var(--ink)',
              minHeight: 124,
            }}
          >
            <div className="icon-tile lg">
              <Icon name={c.icon} color="#0C6997" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16 }}>{c.title}</span>
            <span style={{ fontSize: 12.5, color: 'var(--sub)' }}>{c.sub}</span>
          </Link>
        ))}
      </div>
      <div className="row" style={{ gap: 10, padding: '4px 16px', borderRadius: 16, background: 'var(--c-100)', flexWrap: 'wrap' }}>
        <Icon name="phone" size={20} color="#094B6D" />
        <a href="tel:7711" style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', textDecoration: 'none', padding: '12px 0' }}>
          {t.home.hotline}
        </a>
        <span style={{ color: 'var(--sub)' }}>·</span>
        <a href="tel:991" style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', textDecoration: 'none', padding: '12px 0' }}>
          {t.home.police}
        </a>
      </div>
      <div className="spacer" />
      <Link
        to="/app/sos"
        className="col"
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          height: 60,
          borderRadius: 999,
          background: 'var(--sos)',
          color: '#fff',
          textDecoration: 'none',
          flex: '0 0 auto',
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 20 }}>{t.home.sos}</span>
        <span style={{ fontSize: 12.5 }}>{t.home.hold}</span>
      </Link>
    </Screen>
  );
}
