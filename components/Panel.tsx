'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ERAS, eraOf, regionalPeriod, type Era } from '@/lib/eras';
import { citations } from '@/lib/cite';
import { titleFromUrl, wikiUrl } from '@/lib/wiki';
import type { CultureItem, HistEvent, NearbyPlace, Place, Revision, Summary } from '@/lib/types';

export interface Loaded {
  lat: number; lon: number;
  place: Place | null;
  summary: Summary | null;
  events: HistEvent[] | null;
  radius: number | null;
  eventsError: string | null;
  revs: Record<string, Revision>;
  nearby: NearbyPlace[] | null;
  culture: CultureItem[] | null;
}

type Mode = 'explore' | 'learn' | 'research';
const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'explore', label: 'Explore', hint: 'Just the story. Every card is sourced; switch to Learn to see the links.' },
  { id: 'learn', label: 'Learn', hint: 'Plain-language cards, each with a proof link.' },
  { id: 'research', label: 'Research', hint: 'Exact Wikipedia revisions, Wikidata IDs and copyable APA, MLA and Chicago citations.' },
];

// First sentence, without splitting on abbreviations like "U.S." or "St.".
export function firstSentence(t: string): string {
  const re = /[.!?](?=\s+["“(]?[A-Z0-9])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const word = t.slice(0, m.index + 1).split(/\s/).pop() || '';
    if (/^([A-Za-z]\.)+[A-Za-z]?\.?$/.test(word) || /^(St|Mt|Mr|Mrs|Dr|Jr|Sr|Ft|Inc|Co|Ltd|No|vs|c|ca)\.$/.test(word)) continue;
    return t.slice(0, m.index + 1);
  }
  return t;
}

const fmtLL = (lat: number, lon: number) => `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(4)}°${lon >= 0 ? 'E' : 'W'}`;

export default function Panel({ data, onClose, onExplore }: { data: Loaded; onClose: () => void; onExplore: (lat: number, lon: number) => void }) {
  const [mode, setMode] = useState<Mode>('learn');
  const [eraId, setEraId] = useState<string | null>(null);
  const [tab, setTab] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { try { const m = localStorage.getItem('erafly-mode') as Mode | null; if (m && MODES.some((x) => x.id === m)) setMode(m); } catch { /* ignore */ } }, []);
  useEffect(() => { setEraId(null); setTab(0); setPlaying(false); body.current?.scrollTo({ top: 0 }); }, [data.lat, data.lon]);
  useEffect(() => { if (data.place) heading.current?.focus(); }, [data.place]);

  const events = data.events;
  const eras = useMemo(() => {
    if (!events) return [];
    const by = new Map<string, { era: Era; items: HistEvent[]; cover: string | null }>();
    for (const e of events) {
      const era = eraOf(e.year);
      if (!by.has(era.id)) by.set(era.id, { era, items: [], cover: null });
      const g = by.get(era.id)!;
      g.items.push(e);
      if (!g.cover && e.img) g.cover = e.img.url;
    }
    return ERAS.filter((e) => by.has(e.id)).map((e) => by.get(e.id)!);
  }, [events]);

  const current = eras.find((g) => g.era.id === eraId) ?? eras[eras.length - 1];
  const idx = current ? eras.indexOf(current) : -1;
  const list = current ? [...current.items].sort((a, b) => a.key - b.key) : [];

  // Documentary mode: one chapter (era) at a time, then stop.
  useEffect(() => {
    if (!playing || !eras.length) return;
    const t = setInterval(() => {
      setEraId((id) => {
        const i = eras.findIndex((g) => g.era.id === id);
        if (i >= eras.length - 1) { setPlaying(false); return id; }
        return eras[i + 1].era.id;
      });
    }, 6000);
    return () => clearInterval(t);
  }, [playing, eras]);
  const play = () => { if (playing) return setPlaying(false); if (eras.length) { setEraId(eras[0].era.id); setPlaying(true); } };

  const say = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2200); };
  const copy = async (text: string, what: string) => { try { await navigator.clipboard.writeText(text); say(`${what} copied`); } catch { say('Could not copy'); } };
  const chooseMode = (m: Mode) => { setMode(m); try { localStorage.setItem('erafly-mode', m); } catch { /* ignore */ } };

  const p = data.place, s = data.summary;
  const lede = s ? firstSentence(s.extract) : '';
  const rest = s ? s.extract.slice(lede.length).trim() : '';

  return (
    <aside className={`panel${collapsed ? ' collapsed' : ''}`} aria-label="History of the selected place">
      <div className="panel-head">
        <span className="coords">{fmtLL(data.lat, data.lon)}</span>
        <button className="btn btn-ghost btn-icon" type="button" aria-label={collapsed ? 'Expand panel' : 'Collapse panel'} aria-expanded={!collapsed} onClick={() => setCollapsed((c) => !c)}>{collapsed ? '▴' : '▾'}</button>
        <button className="btn btn-ghost btn-icon" type="button" aria-label="Close and keep exploring" onClick={onClose}>✕</button>
      </div>

      <div className="panel-body" ref={body}>
        <section className="hero" aria-busy={!p}>
          {s?.image ? <img className="hero-img" src={s.image} alt={`Lead image from the Wikipedia article on ${s.title}`} /> : <div className={p ? 'hero-noimg' : 'skel hero-img'} />}
          <div className="hero-body">
            <span className="where">{p ? [p.where, p.water ? 'Open water' : null].filter(Boolean).join(' · ') || ' ' : 'Finding where you dropped the pin…'}</span>
            <h2 ref={heading} tabIndex={-1}>{p ? p.name : '…'}</h2>
            {lede && <p className="lede">{lede}</p>}
            {rest && mode !== 'explore' && <p className="more">{rest.length > 420 ? rest.slice(0, rest.lastIndexOf(' ', 420)) + '…' : rest}</p>}
            {p && !s && <p className="more">No Wikipedia article describes this exact place, so we look for documented history around it.</p>}
            {s && <a className="chip" href={s.url} target="_blank" rel="noopener noreferrer">Source: Wikipedia · {s.title} ↗</a>}
          </div>
        </section>

        <div className="controls">
          <button type="button" className="btn btn-gold" onClick={play} disabled={!eras.length} aria-pressed={playing}>{playing ? '❚❚ Pause story' : '▶ Play the story'}</button>
          <div className="seg" role="group" aria-label="Reading mode">
            {MODES.map((m) => <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => chooseMode(m.id)}>{m.label}</button>)}
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => copy(location.href, 'Link')}>Share</button>
        </div>
        <p className="hint">{MODES.find((m) => m.id === mode)!.hint}</p>

        <section aria-labelledby="river-h">
          <div className="sechead"><h3 id="river-h">The Time River</h3>{data.radius != null && events && events.length > 0 && <span className="hint">{events.length} documented moments within {data.radius} km</span>}</div>
          {!events && <><div className="river">{[0, 1, 2].map((i) => <div key={i} className="skel" style={{ flex: '1 0 128px', height: 112 }} />)}</div><p className="hint" role="status">Searching Wikidata, widening the circle if this spot is quiet…</p></>}
          {events && data.radius != null && data.radius > 1 && events.length > 0 && (
            <p className="scope-note">Not much is recorded right at this spot, so we widened the search to <b>{data.radius} km</b>. Each card says how close it is.</p>
          )}
          {events && events.length === 0 && (
            <div className="empty" role="status">
              {data.eventsError ?? 'We couldn’t find documented events within 64 km of this spot. Try a nearby town, or read about the culture of the wider region below.'}
              {data.eventsError && <div style={{ marginTop: 10 }}><button type="button" className="btn btn-gold" onClick={() => onExplore(data.lat, data.lon)}>Try again</button></div>}
            </div>
          )}
          {eras.length > 0 && (
            <div className="river" role="group" aria-label="Eras">
              {eras.map((g) => (
                <button key={g.era.id} type="button" className="era" aria-pressed={g === current}
                  onClick={() => { setPlaying(false); setEraId(g.era.id); }}
                  style={{ ['--c' as string]: g.era.color, backgroundImage: g.cover ? `linear-gradient(180deg,rgba(13,20,27,.1),rgba(13,20,27,.92)),url("${g.cover}")` : `linear-gradient(180deg,${g.era.color}55,#14212D)` }}>
                  <span className="s">{g.era.sub}</span><span className="n">{g.era.label}</span><span className="c">{g.items.length} {g.items.length === 1 ? 'moment' : 'moments'}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {current && (
          <section aria-labelledby="chapter-h" aria-live={playing ? 'polite' : 'off'}>
            <div className="chapter">
              <button type="button" className="btn btn-ghost btn-icon" aria-label="Previous era" disabled={idx <= 0} onClick={() => { setPlaying(false); setEraId(eras[idx - 1].era.id); }}>‹</button>
              <h3 id="chapter-h">{current.era.label} <span className="hint">· chapter {idx + 1} of {eras.length}</span></h3>
              <button type="button" className="btn btn-ghost btn-icon" aria-label="Next era" disabled={idx >= eras.length - 1} onClick={() => { setPlaying(false); setEraId(eras[idx + 1].era.id); }}>›</button>
            </div>
            <div className="events">
              {list.map((e) => <EventCard key={e.qid + e.what + e.date} e={e} era={current.era} mode={mode} countryCode={p?.countryCode ?? null} rev={e.wikipedia ? data.revs[titleFromUrl(e.wikipedia)] : undefined} copy={copy} />)}
            </div>
          </section>
        )}

        <section aria-labelledby="near-h">
          <div className="sechead"><h3 id="near-h">Around this spot</h3><span className="hint">Historic places within 10 km · also on the globe</span></div>
          {!data.nearby && <div className="strip">{[0, 1].map((i) => <div key={i} className="skel" style={{ flex: '0 0 180px', height: 200 }} />)}</div>}
          {data.nearby && data.nearby.length === 0 && <div className="empty">No photographed places with Wikipedia articles within 10 km.</div>}
          {data.nearby && data.nearby.length > 0 && (
            <div className="strip">
              {data.nearby.map((n) => (
                <div className="np" key={n.title}>
                  <img src={n.thumb} alt="" loading="lazy" />
                  <span className="t">{n.title}</span>
                  <small>{[n.desc, n.km ? `${n.km} km away` : null].filter(Boolean).join(' · ')}</small>
                  <div className="acts">
                    <button type="button" className="chip" onClick={() => onExplore(n.lat, n.lon)}>Explore here</button>
                    <a className="chip" href={wikiUrl(n.title)} target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="culture" aria-labelledby="cul-h">
          <span className="kicker">Living here today</span>
          <h3 id="cul-h">Culture &amp; traditions</h3>
          {!data.culture && <div className="skel" style={{ height: 140, background: '#E9DFC6' }} />}
          {data.culture && data.culture.length === 0 && <p className="sub">We couldn’t find culture articles for this area yet.</p>}
          {data.culture && data.culture.length > 0 && (
            <>
              <p className="sub">The food, festivals, arts and beliefs of the people who live in {p?.name ?? 'this place'}{p?.country && p.country !== p.name ? ` and across ${p.country}` : ''}, in Wikipedia’s words.</p>
              <div className="tabs" role="group" aria-label="Culture topic">
                {data.culture.map((c, i) => <button key={c.tab + i} type="button" aria-pressed={i === tab} onClick={() => setTab(i)}>{c.tab}</button>)}
              </div>
              {data.culture[tab] && (
                <article className="cc">
                  {data.culture[tab].img && <img src={data.culture[tab].img!} alt="" loading="lazy" />}
                  <h4>{data.culture[tab].title}</h4>
                  <p>{data.culture[tab].text}</p>
                  <a href={data.culture[tab].url} target="_blank" rel="noopener noreferrer">Source: Wikipedia · {data.culture[tab].src} ↗</a>
                </article>
              )}
            </>
          )}
        </section>

        <p className="credit">History from Wikidata and Wikipedia (CC BY-SA), photos from Wikimedia Commons (licence on each photo), place names © OpenStreetMap contributors. ERAFLY shows what these sources document, and coverage is uneven: a quiet spot isn’t a place without history.</p>
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}
    </aside>
  );
}

function EventCard({ e, era, mode, countryCode, rev, copy }: { e: HistEvent; era: Era; mode: Mode; countryCode: string | null; rev?: Revision; copy: (t: string, w: string) => void }) {
  const period = regionalPeriod(countryCode, e.year);
  const cites = rev ? citations(rev) : null;
  return (
    <article className="ev" style={{ ['--c' as string]: era.color }}>
      {e.img && (
        <figure>
          <img src={e.img.url} alt={`Photo: ${e.title}`} loading="lazy" />
          <figcaption>
            <a href={e.img.page} target="_blank" rel="noopener noreferrer">{e.img.credit ? `Photo: ${e.img.credit}` : 'Photo'}{e.img.license ? ` · ${e.img.license}` : ''} · Wikimedia Commons</a>
            {e.year < 1826 && ' · a modern photo of a historic site'}
          </figcaption>
        </figure>
      )}
      <div className="b">
        <span className="meta">{e.date} · {e.what} · {e.scope}{e.km ? ` (${e.km} km)` : ''}</span>
        <h4>{e.title}</h4>
        {e.desc && <p>{e.desc}</p>}
        {period && mode !== 'explore' && <span className="period">In {period.system}: {period.label}</span>}
        {mode === 'explore' && <span className="sourced">✓ Sourced</span>}
        {mode !== 'explore' && (
          <div className="proof">
            {e.wikipedia
              ? <a className="chip" href={e.wikipedia} target="_blank" rel="noopener noreferrer">Proof: Wikipedia ↗</a>
              : <a className="chip" href={e.wikidata} target="_blank" rel="noopener noreferrer">Proof: Wikidata ↗</a>}
            {mode === 'research' && (
              <>
                <a className="chip" href={e.wikidata} target="_blank" rel="noopener noreferrer">Wikidata {e.qid}</a>
                {rev && <a className="chip" href={rev.url} target="_blank" rel="noopener noreferrer">Revision {rev.id}</a>}
                {cites && (Object.keys(cites) as (keyof typeof cites)[]).map((k) => <button key={k} type="button" className="chip" onClick={() => copy(cites[k], `${k} citation`)}>Copy {k}</button>)}
                {!rev && e.wikipedia && <span className="hint">Loading revision…</span>}
              </>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
