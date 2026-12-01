'use client';
import { useRef, useState } from 'react';

type Result = { name: string; context: string; type: string; lat: number; lon: number };

// Accepts "27.17, 78.04" style coordinates too, so a place can be chosen without a pointer.
export function parseCoords(q: string): { lat: number; lon: number } | null {
  const m = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(q);
  if (!m) return null;
  const lat = Number(m[1]), lon = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : null;
}

export default function Search({ onGo }: { onGo: (lat: number, lon: number) => void }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Result[] | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    const c = parseCoords(text);
    if (c) { setResults(null); setMsg(null); onGo(c.lat, c.lon); return; }
    setBusy(true); setMsg(null); setResults(null);
    try {
      const r = await fetch('/api/search?q=' + encodeURIComponent(text));
      const d = await r.json();
      if (!r.ok) setMsg(d.error || 'Search failed. Try again.');
      else if (!d.results.length) setMsg(`No place called “${text}” found. Check the spelling, or try a nearby town.`);
      else if (d.results.length === 1) { onGo(d.results[0].lat, d.results[0].lon); }
      else setResults(d.results);
    } catch {
      setMsg('You seem to be offline. Try again when you’re connected.');
    } finally { setBusy(false); }
  }

  function choose(r: Result) { setResults(null); setQ(r.name); onGo(r.lat, r.lon); }

  return (
    <div className="search" onKeyDown={(e) => { if (e.key === 'Escape') { setResults(null); setMsg(null); input.current?.focus(); } }}>
      <form role="search" onSubmit={submit}>
        <label htmlFor="q" className="sr-only">Search a place or enter coordinates</label>
        <input id="q" ref={input} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" placeholder="Search a place, or type 27.17, 78.04" />
        <button className="btn btn-gold" type="submit" disabled={busy} aria-label="Search">{busy ? '…' : 'Go'}</button>
      </form>
      {(results || msg) && (
        <ul className="results" aria-label="Search results">
          {msg && <li className="msg" role="status">{msg}</li>}
          {results?.map((r, i) => (
            <li key={i}><button type="button" onClick={() => choose(r)}>{r.name}<small>{[r.type, r.context].filter(Boolean).join(' · ')}</small></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
