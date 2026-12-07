import type { Metadata } from 'next';
import Link from 'next/link';
import { FlyingPin, StrataPin, TimePin, Wordmark } from '@/components/Logo';
import Contours from '@/components/Contours';
import { ERAS } from '@/lib/eras';

export const metadata: Metadata = { title: 'About', description: 'How ERAFLY works: data sources, how we keep history honest, and the ERAFLY brand.' };

const PALETTE = [
  ['Atlas Ink', '#0D141B'], ['Midnight Earth', '#101C26'], ['Historical Gold', '#C6A46C'],
  ['Antique Paper', '#F4ECD8'], ['Warm White', '#F7F5EF'], ['Muted Slate', '#94A3B8'],
];

export default function About() {
  return (
    <div className="page">
      <main>
        <header className="top">
          <Link href="/" className="brand-link" aria-label="ERAFLY home"><Wordmark size={22} /></Link>
          <nav><Link className="btn btn-gold" href="/">Explore the globe</Link></nav>
        </header>

        <section className="page-hero">
          <Contours className="page-contours" seed={7} />
          <StrataPin size={72} />
          <h1>Every place has a story.</h1>
          <p>ERAFLY turns the Earth into a historical canvas. Spin the globe, drop a pin anywhere, and travel through what happened there: a timeline of documented moments, photos, historic places nearby, and the culture and traditions of the people who live there today.</p>
          <p>It’s a personal passion and portfolio project by Jashwanth Reddy Sude, alongside LCKD-IN (productivity) and ORBITALS (space). Not a commercial product.</p>
        </section>

        <section>
          <h2>How we keep history honest</h2>
          <div className="grid3">
            <div className="card"><h3>Every fact has a source</h3><p>Events come from Wikidata and Wikipedia. Research mode shows the exact Wikipedia revision and Wikidata ID, with APA, MLA and Chicago citations built only from metadata we actually have.</p></div>
            <div className="card"><h3>Dates stay as fuzzy as the record</h3><p>If a source only knows the century, you see “12th century”, never an invented exact date. BCE dates are handled properly.</p></div>
            <div className="card"><h3>Scope is always shown</h3><p>Each event says whether it’s at this spot, nearby or in the wider region, with its distance. When a spot is quiet, we widen the search step by step (1 → 4 → 16 → 64 km) and tell you.</p></div>
            <div className="card"><h3>No one region’s calendar</h3><p>Eras are neutral time bands. Where we have them, a country’s own named periods (e.g. Mughal era, Tang dynasty) appear as context, not as a claim about who ruled the exact spot.</p></div>
            <div className="card"><h3>Photos are credited</h3><p>Every photo shows its author and licence from Wikimedia Commons. Photos of sites older than photography are labelled as modern photos of historic places.</p></div>
            <div className="card"><h3>No AI-written history</h3><p>Nothing on the page is generated. Coverage reflects what these open sources document, which is uneven across the world: a quiet spot isn’t a place without history.</p></div>
          </div>
        </section>

        <section>
          <h2>Data sources</h2>
          <table className="data">
            <thead><tr><th>Source</th><th>Used for</th><th>Licence / policy</th></tr></thead>
            <tbody>
              <tr><td>Wikidata Query Service</td><td>Dated places and events near a point, heritage listings, ranking signals</td><td>CC0; cached at our edge</td></tr>
              <tr><td>Wikipedia</td><td>Place summaries, revisions for citations, nearby places, culture sections</td><td>CC BY-SA 4.0</td></tr>
              <tr><td>Wikimedia Commons</td><td>Event photos with author and licence</td><td>Per-file licence, shown on each photo</td></tr>
              <tr><td>Nominatim (OpenStreetMap)</td><td>Place names and search</td><td>ODbL; proxied, cached, max 1 request/second, search on submit only</td></tr>
              <tr><td>OpenFreeMap + MapLibre GL JS</td><td>The 3D globe and map tiles</td><td>OpenStreetMap data, open source</td></tr>
            </tbody>
          </table>
        </section>

        <section>
          <h2>Brand</h2>
          <p>ERAFLY’s mark is <b>the Strata Pin</b>: a location pin cut open to show the layers of earth beneath it, one band per era. Place and time in one silhouette. It is also the cursor you aim with on the globe, and the pin that drills a core sample when you drop it.</p>
          <div className="grid3">
            <div className="card"><div className="logo-tile strata"><StrataPin size={110} /></div><h3>Strata Pin (current)</h3><p>Wavy bands from newest (top) to oldest (bottom). Reads at 16 px, works as cursor, favicon and app icon.</p></div>
            <div className="card"><div className="logo-tile"><StrataPin size={96} mono /></div><h3>Monochrome</h3><p>For one-colour use: the bands step down in tone instead of colour.</p></div>
            <div className="card"><div className="logo-tile" style={{ gap: 18, display: 'flex' }}><FlyingPin size={60} /><TimePin size={56} /></div><h3>Retired directions</h3><p>The Flying Pin and the Time Pin read as generic map and clock icons, so they were dropped.</p></div>
          </div>
          <div className="grid3" style={{ marginTop: 16 }}>
            <div className="card"><div className="logo-tile"><Wordmark size={34} /></div><h3>Wordmark on ink</h3></div>
            <div className="card"><div className="logo-tile light"><span className="wordmark" style={{ fontSize: 34, color: '#0D141B' }}><StrataPin size={50} /> ERA<span className="wordmark-fly">FLY</span></span></div><h3>On light</h3></div>
            <div className="card"><div className="logo-tile"><img src="/pin-cursor.svg" width={64} height={64} alt="The ERAFLY pin cursor" /></div><h3>Pin cursor</h3><p>The Strata Pin at cursor size. Hotspot at the tip (16, 31), so the coordinate you click is exactly where it points.</p></div>
          </div>
        </section>

        <section>
          <h2>Colour &amp; type</h2>
          <div className="swatches">
            {PALETTE.map(([n, h]) => <div className="sw" key={h}><div style={{ background: h }} /><span>{n}<br />{h}</span></div>)}
          </div>
          <p style={{ marginTop: 16 }}>Era colours always appear with a written label, so they’re never the only cue:</p>
          <div className="swatches">
            {ERAS.map((e) => <div className="sw" key={e.id}><div style={{ background: e.color }} /><span>{e.label}<br />{e.color}</span></div>)}
          </div>
          <p style={{ marginTop: 16 }}><span style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--text)' }}>Fraunces</span> for stories · <span style={{ fontWeight: 600, color: 'var(--text)' }}>Inter</span> for the interface · <span className="mono" style={{ color: 'var(--text)' }}>IBM Plex Mono</span> for dates and coordinates.</p>
        </section>

        <section>
          <h2>Known limitations</h2>
          <p>Wikidata coverage is richer in Europe and North America than elsewhere, and some results are buildings rather than events. Historical borders, documentary narration and community-contributed traditions are on the roadmap, not built yet.</p>
          <p><a href="https://github.com/Jhabzzz/erafly">Source code on GitHub</a></p>
        </section>
      </main>
    </div>
  );
}
