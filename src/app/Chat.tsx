// Scripted chatbot (no AI). Rules from data/chatbot.json: strip 6+ digit runs,
// crisis keywords first, then intents by keyword, then fallback. Memory only.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import bot from '../data/chatbot.json';
import { Icon } from '../components/Icons';
import type { Lang } from '../store';
import { useApp, type ChatMsg } from './ctx';
import { serviceById } from './data';
import { Screen, TopBar } from './ui';

type ActionId = keyof typeof bot.actionLabels;

let nextId = 1;

const dis = bot.disclosure;

/** Decide the reply for a message. `offered` is true while Kova's last message offered to help with a report. Exported for testing. */
export function reply(
  raw: string,
  forced?: string,
  offered = false,
): { clean: string; removed: boolean; msg: Omit<ChatMsg, 'id' | 'role'> } {
  const clean = raw.replace(/\d{6,}/g, '[…]');
  const removed = clean !== raw;
  const low = clean.toLowerCase();
  const hit = (kw: { am: string[]; en: string[] }) =>
    kw.am.some((k) => clean.includes(k)) || kw.en.some((k) => low.includes(k.toLowerCase()));
  // Short English answers ("ok", "no") must match whole words, not parts of other words.
  const said = (kw: { am: string[]; en: string[] }) =>
    kw.am.some((k) => clean.includes(k)) ||
    kw.en.some((k) => new RegExp(`(^|[^a-z'])${k}($|[^a-z'])`).test(low.replace(/’/g, "'")));

  if (hit(bot.crisis.keywords)) return { clean, removed, msg: { kind: 'crisis', actions: bot.crisis.actions } };
  // Her answer to "Shall we start?" ("no" is checked first, so "not now" is never read as a yes).
  if (offered && !forced) {
    if (said(dis.no.keywords)) return { clean, removed, msg: { kind: 'no' } };
    if (said(dis.yes.keywords)) return { clean, removed, msg: { kind: 'yes' } };
  }
  // She says she is being hurt or is scared: comfort first, then options, then the offer.
  if (!forced && hit(dis.keywords)) {
    return { clean, removed, msg: { kind: 'disclosure', cards: dis.cards, hint: hit(dis.physical) ? 'physical' : undefined } };
  }
  // Longest matching keyword wins, so "is this abuse" beats the shorter "abuse".
  // Suggestion chips name their intent directly.
  let best: (typeof bot.intents)[number] | null = bot.intents.find((i) => i.id === forced) ?? null;
  let bestLen = best ? Infinity : 0;
  for (const it of bot.intents) {
    for (const k of [...it.keywords.am, ...it.keywords.en]) {
      const match = /[a-z]/i.test(k) ? low.includes(k.toLowerCase()) : clean.includes(k);
      if (match && k.length > bestLen) {
        best = it;
        bestLen = k.length;
      }
    }
  }
  if (best) return { clean, removed, msg: { kind: 'answer', text: best.id, cards: best.cards, actions: best.actions } };
  return { clean, removed, msg: { kind: 'fallback' } };
}

export default function Chat() {
  const { t, lang, s, set, toast } = useApp();
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    // Keep the newest message and the message box in view. Scroll only the chat body:
    // scrollIntoView would also scroll the phone frame and push the tab bar up.
    const col = endRef.current?.parentElement;
    const body = endRef.current?.closest('.body');
    if (!col || !body) return;
    const toEnd = () => {
      body.scrollTop = body.scrollHeight;
    };
    toEnd();
    const ro = new ResizeObserver(toEnd);
    ro.observe(col);
    return () => ro.disconnect();
  }, []);

  const last = s.chat[s.chat.length - 1];
  const offered = last?.role === 'kova' && last.kind === 'disclosure';

  const ask = (raw: string, intent?: string) => {
    const q = raw.trim();
    if (!q || typing) return;
    const r = reply(q, intent, offered);
    set((x) => {
      const chat = [...x.chat, { id: nextId++, role: 'her' as const, text: r.clean, removed: r.removed }];
      // She said yes: tick what she already told Kova, so the report starts where she is.
      if (r.msg.kind === 'yes' && last?.hint === 'physical' && !x.draft.types.includes('physical')) {
        return { ...x, chat, draft: { ...x.draft, types: [...x.draft.types, 'physical' as const] } };
      }
      return { ...x, chat };
    });
    setText('');
    setTyping(true);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      set((x) => (x.unlocked ? { ...x, chat: [...x.chat, { id: nextId++, role: 'kova', ...r.msg }] } : x));
    }, 600);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
  };

  return (
    <Screen tab="chat">
      <TopBar title={t.chat.title} back="/app/home" />
      <div className="row" style={{ gap: 10, padding: '10px 12px', borderRadius: 12, background: 'var(--c-100)', alignItems: 'flex-start', flex: '0 0 auto' }}>
        <Icon name="lock" size={18} color="#094B6D" />
        <span style={{ fontSize: 13, lineHeight: 1.45 }}>{t.chat.notice}</span>
      </div>
      <div className="col" style={{ gap: 12 }} aria-live="polite">
        <div className="bubble-k">
          <span>{bot.greeting[lang]}</span>
        </div>
        {s.chat.length === 0 && (
          <div className="row wrap" style={{ gap: 8 }}>
            {bot.suggestions.map((sg) => (
              <button key={sg.intent} type="button" className="chip" onClick={() => ask(sg[lang], sg.intent)}>
                {sg[lang]}
              </button>
            ))}
          </div>
        )}
        {s.chat.map((m) =>
          m.role === 'her' ? (
            <div key={m.id} className="col" style={{ alignItems: 'flex-end', gap: 4 }}>
              <div className="bubble-h">{m.text}</div>
              {m.removed && (
                <span style={{ fontSize: 12, color: 'var(--sub)' }}>
                  <Icon name="lock" size={12} color="#3D5566" /> {t.chat.removed}
                </span>
              )}
            </div>
          ) : (
            <KovaBubble key={m.id} m={m} lang={lang} />
          ),
        )}
        {typing && (
          <div className="bubble-k" aria-label="…" style={{ letterSpacing: 3, fontWeight: 700 }}>
            …
          </div>
        )}
        {offered && !typing && (
          <div className="row wrap" style={{ gap: 8 }}>
            <button type="button" className="chip" style={{ height: 40, background: 'var(--c-700)', color: '#fff', borderColor: 'var(--c-700)' }} onClick={() => ask(dis.yes.label[lang])}>
              {dis.yes.label[lang]}
            </button>
            <button type="button" className="chip" style={{ height: 40 }} onClick={() => ask(dis.no.label[lang])}>
              {dis.no.label[lang]}
            </button>
          </div>
        )}
        {s.chat.length > 0 && !typing && !offered && (
          <div className="row wrap" style={{ gap: 8 }}>
            {bot.suggestions.map((sg) => (
              <button key={sg.intent} type="button" className="chip" style={{ height: 36, fontSize: 12.5 }} onClick={() => ask(sg[lang], sg.intent)}>
                {sg[lang]}
              </button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="spacer" />
      <form className="row" style={{ gap: 8, flex: '0 0 auto' }} onSubmit={submit}>
        <label htmlFor="ask" className="sr-only">
          {t.chat.label}
        </label>
        <input
          id="ask"
          className="input"
          style={{ flex: 1, minWidth: 0, height: 50, borderRadius: 999, fontSize: 15 }}
          placeholder={t.chat.placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
        />
        <button
          type="button"
          aria-label={t.chat.speak}
          onClick={() => toast(t.chat.voiceSoon)}
          className="row center"
          style={{ width: 50, height: 50, borderRadius: '50%', border: '1.5px solid var(--c-200)', background: 'var(--c-50)', flex: '0 0 auto' }}
        >
          <Icon name="mic" size={20} color="#094B6D" />
        </button>
        <button
          type="submit"
          aria-label={t.chat.send}
          className="row center"
          style={{ width: 50, height: 50, borderRadius: '50%', border: 0, background: 'var(--c-700)', flex: '0 0 auto' }}
        >
          <Icon name="send" size={20} color="#FFFFFF" />
        </button>
      </form>
    </Screen>
  );
}

function ActionButton({ id, lang, primary }: { id: string; lang: Lang; primary?: boolean }) {
  const a = bot.actionLabels[id as ActionId];
  if (!a) return null;
  const sos = id === 'sos';
  const style = {
    height: 44,
    borderRadius: 12,
    fontSize: 14.5,
    flex: '1 1 auto',
    ...(sos ? { background: 'var(--sos)', color: '#fff', border: 0 } : {}),
  };
  const cls = `btn sm${primary || sos ? '' : ' ghost'}`;
  return a.to.startsWith('tel:') ? (
    <a href={a.to} className={cls} style={style}>
      <Icon name="phone" size={18} color={primary ? '#FFFFFF' : '#094B6D'} />
      {a[lang]}
    </a>
  ) : (
    <Link to={a.to} className={cls} style={style}>
      {a[lang]}
    </Link>
  );
}

function KovaBubble({ m, lang }: { m: ChatMsg; lang: Lang }) {
  if (m.kind === 'crisis') {
    return (
      <div
        role="alert"
        className="col"
        style={{ gap: 10, alignSelf: 'stretch', padding: 14, borderRadius: 18, border: '2px solid var(--sos)', background: 'var(--danger-bg)' }}
      >
        <span style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--danger-ink)', fontWeight: 600 }}>{bot.crisis.response[lang]}</span>
        <div className="row wrap" style={{ gap: 8 }}>
          {bot.crisis.actions.map((a) => (
            <ActionButton key={a} id={a} lang={lang} primary={a === 'call_991'} />
          ))}
        </div>
      </div>
    );
  }
  if (m.kind === 'fallback') {
    return (
      <div className="bubble-k">
        <span>{bot.fallback[lang]}</span>
        <ActionButton id="ask_for_help" lang={lang} primary />
      </div>
    );
  }
  if (m.kind === 'disclosure') {
    return (
      <div className="bubble-k">
        <span>{dis.comfort[lang]}</span>
        <span style={{ fontWeight: 600 }}>{dis.next[lang]}</span>
        <ServiceCards ids={m.cards} lang={lang} />
        <span>{dis.offer[lang]}</span>
      </div>
    );
  }
  if (m.kind === 'yes') {
    return (
      <div className="bubble-k">
        <span>{dis.yes.response[lang]}</span>
        <Link to="/app/report/consent" className="btn sm" style={{ height: 44, borderRadius: 12, fontSize: 14.5 }}>
          {dis.yes.button[lang]}
        </Link>
      </div>
    );
  }
  if (m.kind === 'no') {
    return (
      <div className="bubble-k">
        <span>{dis.no.response[lang]}</span>
        <ActionButton id="call_7711" lang={lang} />
      </div>
    );
  }
  const intent = bot.intents.find((i) => i.id === m.text)!;
  return (
    <div className="bubble-k">
      <span>{intent.answer[lang]}</span>
      <ServiceCards ids={m.cards} lang={lang} />
      {(m.actions ?? []).length > 0 && (
        <div className="row wrap" style={{ gap: 8 }}>
          {m.actions!.map((a, i) => (
            <ActionButton key={a} id={a} lang={lang} primary={i === 0} />
          ))}
        </div>
      )}
    </div>
  );
}

function ServiceCards({ ids, lang }: { ids?: string[]; lang: Lang }) {
  return (
    <>
      {(ids ?? []).map((id) => {
        const sv = serviceById(id);
        if (!sv) return null;
        const sub = [sv.free ? (lang === 'am' ? 'ነፃ' : 'Free') : '', sv.hours[lang], sv.verified ? (lang === 'am' ? 'የተረጋገጠ' : 'Verified') : lang === 'am' ? 'ለማሳያ' : 'Demo']
          .filter(Boolean)
          .join(' · ');
        const inner = (
          <>
            <Icon name={sv.phone ? 'phone' : 'pin'} size={18} color="#0C6997" />
            <span className="col" style={{ gap: 1, flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{sv.name[lang]}</span>
              <span style={{ fontSize: 12, color: 'var(--sub)' }}>{sub}</span>
            </span>
          </>
        );
        return sv.phone ? (
          <a key={id} href={`tel:${sv.phone.replace(/\s/g, '')}`} className="svc-mini">
            {inner}
          </a>
        ) : (
          <Link key={id} to={`/app/services?cat=${sv.categories[0]}`} className="svc-mini">
            {inner}
          </Link>
        );
      })}
    </>
  );
}
