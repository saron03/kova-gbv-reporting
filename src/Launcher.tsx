import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './components/Icons';
import './launcher.css';

const parts = [
  {
    id: 'app',
    title: 'Her App',
    text: 'The survivor app, hidden inside a photo board called Kova. Amharic first, with an English switch on every screen.',
    path: '/app',
    features: 'width=470,height=930',
    icon: 'leaf',
  },
  {
    id: 'dash',
    title: 'Partner Dashboard',
    text: 'Where a service receives reports, replies and logs every view. Each service sees only its own cases.',
    path: '/dashboard',
    features: 'width=1320,height=900',
    icon: 'doc',
  },
  {
    id: 'ussd',
    title: 'USSD Simulator',
    text: 'A basic phone dialling *777#. Asks only for a safe time to call back, never what happened.',
    path: '/ussd',
    features: 'width=1100,height=780',
    icon: 'phone',
  },
];

function urlFor(path: string) {
  return `${window.location.href.split('#')[0]}#${path}`;
}

export default function Launcher() {
  useEffect(() => {
    document.title = 'Kova demo';
  }, []);

  return (
    <div className="launcher">
      <header className="l-head">
        <h1>Kova: safe reporting and referral demo</h1>
      </header>

      <section className="l-cards" aria-label="Demo parts">
        {parts.map((p) => (
          <article className="l-card" key={p.id}>
            <div className="l-icon">
              <Icon name={p.icon} color="#0C6997" />
            </div>
            <h2>{p.title}</h2>
            <p>{p.text}</p>
            <div className="l-actions">
              <Link className="btn sm" to={p.path}>
                Open here
              </Link>
              <button
                type="button"
                className="btn sm ghost"
                onClick={() => window.open(urlFor(p.path), '_blank', p.features)}
              >
                <Icon name="window" size={18} /> New window
              </button>
            </div>
          </article>
        ))}
      </section>

    </div>
  );
}
