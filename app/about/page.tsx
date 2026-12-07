import type { Metadata } from 'next';
import Link from 'next/link';
import { Mark, Wordmark } from '@/components/Logo';

export const metadata: Metadata = { title: 'About', description: 'How ERAFLY works: data sources, how we keep history honest, and the ERAFLY brand.' };

const PALETTE = [
  ['Paper', '#F3F0E8'], ['Sheet', '#FBFAF6'], ['Ink', '#141414'],
  ['Mute', '#6B665D'], ['Rule', '#D3CCBC'], ['Signal red', '#D7261E'],
];

export default function About() {
  return (
    <div className="page">
      <main>
        <header className="top">
          <Link href="/" className="brand-link" aria-label="ERAFLY home"><Wordmark size={22} /></Link>
          <nav><Link className="btn btn-gold" href="/">Explore the globe</Link></nav>
        </header>

        <section>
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
          <p>The mark is two shapes: a red dot standing on a line. The dot is the place you picked, the line is the ground under it, and everything the site shows hangs off that one point. The same shape is the map cursor, the dropped pin and the favicon.</p>
          <div className="grid3">
            <div className="card"><div className="logo-tile"><Mark size={96} /></div><h3>Mark</h3><p>Ink line, ink stem, red dot. Nothing else.</p></div>
            <div className="card"><div className="logo-tile"><Wordmark size={40} /></div><h3>Wordmark</h3><p>Lowercase, IBM Plex Sans Condensed.</p></div>
            <div className="card"><div className="logo-tile dark"><Wordmark size={40} /></div><h3>On ink</h3><p>Line and stem flip to paper; the dot stays red.</p></div>
            <div className="card"><div className="logo-tile"><Mark size={72} mono /></div><h3>One colour</h3><p>For stamps, print and places red isn’t allowed.</p></div>
            <div className="card"><div className="logo-tile"><img src="/pin-cursor.svg" width={64} height={64} alt="The ERAFLY map cursor" /></div><h3>Cursor</h3><p>Hotspot at the foot of the stem, so you click exactly where it stands.</p></div>
          </div>
        </section>

        <section>
          <h2>Colour &amp; type</h2>
          <div className="swatches">
            {PALETTE.map(([n, h]) => <div className="sw" key={h}><div style={{ background: h }} /><span>{n}<br />{h}</span></div>)}
          </div>
          <p style={{ marginTop: 16 }}>One colour does the work: red marks the place, the dates and the current era. Everything else is ink on paper, and the map itself is printed in grey so the pin is the only colour on it. One type family, IBM Plex: Condensed for headings, Sans for reading, Mono for dates and coordinates.</p>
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
