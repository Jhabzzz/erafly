'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import Search from './Search';
import Panel, { type Loaded } from './Panel';
import { StrataPin, Wordmark } from './Logo';
import Contours from './Contours';
import { DISCOVER, SURPRISES } from '@/lib/places';
import { culture, nearby, revisions, summary, titleFromUrl } from '@/lib/wiki';
import type { FlyTarget } from './Globe';
import type { HistEvent, Place } from '@/lib/types';

// MapLibre needs the browser (WebGL), so the globe never renders on the server.
const Globe = dynamic(() => import('./Globe'), { ssr: false, loading: () => <div className="map" /> });

const empty = (lat: number, lon: number): Loaded => ({
  lat, lon, place: null, summary: null, events: null, radius: null, eventsError: null, revs: {}, nearby: null, culture: null,
});

export default function App() {
  const [data, setData] = useState<Loaded | null>(null);
  const [pin, setPin] = useState<{ lat: number; lon: number; n: number } | null>(null);
  const [fly, setFly] = useState<FlyTarget | null>(null);
  const [intro, setIntro] = useState(true);
  const req = useRef(0);
  const ctrl = useRef<AbortController | null>(null);
  const lastPick = useRef('');

  const explore = useCallback(async (lat: number, lon: number, opts: { fly?: boolean; zoom?: number } = {}) => {
    const id = ++req.current;
    ctrl.current?.abort();
    const ac = new AbortController();
    ctrl.current = ac;
    const s = ac.signal;
    setIntro(false);
    setPin({ lat, lon, n: id });
    setFly({ lat, lon, zoom: opts.zoom, n: id });
    setData(empty(lat, lon));
    lastPick.current = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    try { history.replaceState(null, '', `#${lastPick.current}`); } catch { /* ignore */ }
    const patch = (p: Partial<Loaded>) => { if (id === req.current) setData((d) => (d ? { ...d, ...p } : d)); };

    nearby(lat, lon, s).then((n) => patch({ nearby: n })).catch(() => patch({ nearby: [] }));

    const placeP: Promise<Place | null> = fetch(`/api/reverse?lat=${lat}&lon=${lon}`, { signal: s }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const eventsP = fetch(`/api/events?lat=${lat}&lon=${lon}`, { signal: s }).then(async (r) => ({ ok: r.ok, d: await r.json() })).catch(() => ({ ok: false, d: { error: 'Network error. Check your connection and try again.' } }));

    const place = await placeP;
    if (id !== req.current) return;
    const p: Place = place ?? { name: 'Selected spot', where: '', country: null, countryCode: null, title: null, water: false };
    patch({ place: p });
    if (p.title) summary(p.title, s).then((sm) => patch({ summary: sm })).catch(() => patch({ summary: null }));
    culture(p.title, p.country, s).then((c) => patch({ culture: c })).catch(() => patch({ culture: [] }));

    const ev = await eventsP;
    if (id !== req.current) return;
    if (!ev.ok) { patch({ events: [], eventsError: ev.d.error || 'Could not load history.' }); return; }
    const events: HistEvent[] = ev.d.events;
    patch({ events, radius: ev.d.radius });
    const titles = [...new Set(events.filter((e) => e.wikipedia).map((e) => titleFromUrl(e.wikipedia!)))];
    revisions(titles, s).then((revs) => patch({ revs })).catch(() => undefined);
  }, []);

  // Open a shared link like /#27.1751,78.0421, on load or when pasted into an open tab.
  useEffect(() => {
    let lastHash = '';
    const go = () => {
      const m = /^#(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(location.hash);
      if (m && location.hash !== lastHash) { lastHash = location.hash; explore(Number(m[1]), Number(m[2]), { zoom: 11 }); }
    };
    go();
    const onHash = () => { if (location.hash !== `#${lastPick.current}`) go(); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [explore]);

  const surprise = () => {
    const s = SURPRISES[Math.floor(Math.random() * SURPRISES.length)];
    explore(s.lat, s.lon, { zoom: 11 });
  };

  const close = () => {
    req.current++;
    ctrl.current?.abort();
    setData(null);
    setPin(null);
    try { history.replaceState(null, '', location.pathname); } catch { /* ignore */ }
  };

  return (
    <div className="app">
      <Globe pin={pin} fly={fly} nearby={data?.nearby ?? []} onPick={(la, lo) => explore(la, lo)} />

      <header className="topbar">
        <Link href="/" className="brand-link" aria-label="ERAFLY home" onClick={(e) => { e.preventDefault(); close(); setIntro(true); }}><Wordmark size={20} /></Link>
        <Search onGo={(la, lo) => explore(la, lo, { zoom: 11 })} />
        <nav aria-label="Main">
          <button type="button" className="btn btn-ghost" onClick={surprise}>Surprise me</button>
          <Link className="btn btn-ghost" href="/about">About</Link>
        </nav>
      </header>

      {intro && !data && (
        <section className="intro" aria-labelledby="intro-title">
          <Contours className="intro-contours" />
          <div className="intro-mark"><StrataPin size={64} /></div>
          <span className="tag">Anywhere on Earth. Anytime in history.</span>
          <h1 id="intro-title">Drop a pin. <em>Fly through time.</em></h1>
          <p>Every place sits on layers of history. Drop a pin and ERAFLY drills a core sample down through them: the events, the people and the culture of that spot, each one linked to its source.</p>
          <ol className="steps">
            <li><b>Drop a pin</b> anywhere on the globe</li>
            <li><b>Drill down</b> through the layers of time</li>
            <li><b>Read the layers</b>, with proof for every fact</li>
          </ol>
          <div className="row">
            <button type="button" className="btn btn-gold" onClick={() => setIntro(false)}>Explore the globe</button>
            <button type="button" className="btn btn-ghost" onClick={surprise}>Surprise me</button>
          </div>
          <div className="discover">
            {DISCOVER.map((g) => (
              <div key={g.title}>
                <h2>{g.title}</h2>
                <div className="chips">
                  {g.spots.map((sp) => <button key={sp.name} type="button" className="chip" onClick={() => explore(sp.lat, sp.lon, { zoom: 11 })}>{sp.name}</button>)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data && <Panel data={data} onClose={close} onExplore={(la, lo) => explore(la, lo)} />}
    </div>
  );
}
