# ERAFLY

**Drop a pin. Fly through time.** Anywhere on Earth. Anytime in history.

ERAFLY turns the Earth into a historical canvas. Spin a 3D globe, drop a gold pin anywhere, and travel through what happened there: a sourced timeline of documented moments, photos, historic places nearby, and the culture and traditions of the people who live there today.

Personal passion and portfolio project by Jashwanth Reddy Sude, alongside **LCKD-IN** (productivity) and **ORBITALS** (space).

## Features
- **3D globe → street level** in one engine (MapLibre GL JS, globe projection), with a one-click flat 2D map.
- **Signature pin cursor.** The cursor turns into the ERAFLY pin over the globe; its hotspot is the pin tip, so the coordinate you click is exactly where it points. Dragging never drops a pin. A live coordinate readout follows the cursor without any API calls on hover.
- **Pin drop + ripple**, then the camera flies to the spot.
- **Core sample.** Dropping a pin drills down through time: eras stack like rock strata (newest on top), a depth gauge counts the years of documented history under the pin, and each event is a museum-style specimen label with its Wikidata ID. Chapter navigation and **Play the story** (documentary mode).
- **Strata Pin identity.** Logo, cursor, favicon and share image share one mark: a pin cut open to show layers of earth. Generative topographic contours and film grain give the atmosphere.
- **Adaptive discovery radius:** 1 → 4 → 16 → 64 km, only when a spot is quiet, and always disclosed.
- **Relevance ranking:** Wikidata sitelinks, heritage listings, distance and item class. Companies and minor organisations are filtered out, so you get history rather than a business directory.
- **Explore / Learn / Research modes.** Research shows the Wikidata ID, the exact Wikipedia revision, and APA / MLA / Chicago citations built only from real metadata.
- **Culture & traditions:** the place article's culture, cuisine, festival, music and sport sections, plus "Culture of {country}".
- **Around this spot:** nearby historic places with photos, shown on the globe too, one click to explore.
- **Search by name or by coordinates** (`27.17, 78.04`), plus Surprise me and Discover collections across all continents.
- **Shareable links:** `/#lat,lon`.

## Honesty rules
- No generated history: everything shown comes from Wikidata, Wikipedia or Commons, with a link.
- Dates keep their precision: "1840s", "3rd century BCE", "Around 2,500 BCE".
- Every event shows its scope (this spot / nearby / region) and distance.
- Every photo shows its author and licence; photos of pre-1826 events are labelled as modern photos of historic sites.
- Country-specific named periods (India, China, Egypt) appear only as context, never as claims about who ruled the exact spot.

## Architecture
```
app/
  page.tsx               → components/App.tsx (client): state, data flow, intro
  about/page.tsx         about, data sources, brand board
  api/reverse/route.ts   Nominatim reverse geocode (proxied, throttled 1 req/s, CDN-cached, coords rounded)
  api/search/route.ts    Nominatim search, submit-only (no autocomplete, per policy)
  api/events/route.ts    Wikidata SPARQL around a point → adaptive radius → class lookup → ranking → Commons credits
components/
  Globe.tsx              MapLibre globe, pin cursor, pin drop, readout, nearby markers (client-only)
  Panel.tsx              overview, modes, core sample + depth gauge, specimen cards, nearby, culture
  Logo.tsx, Contours.tsx Strata Pin mark and generative contour art
app/opengraph-image.tsx  generated share image
  Search.tsx, Logo.tsx
lib/
  dates.ts  eras.ts  rank.ts  cite.ts  wiki.ts (browser Wikipedia helpers)  server.ts  types.ts
```
Data processing lives in `lib/` and the API routes. Components only render. No database, no accounts, no API keys.

## Develop
```bash
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests for dates, eras, citations, ranking
npm run build
```
Optional env: `NEXT_PUBLIC_SITE_URL` (canonical URL for metadata).

## Data sources & attribution
Wikidata (CC0) · Wikipedia (CC BY-SA 4.0) · Wikimedia Commons (per-file licences, shown in-app) · Nominatim / OpenStreetMap (© OpenStreetMap contributors, ODbL) · OpenFreeMap tiles · MapLibre GL JS.

## Known limitations
- Coverage follows Wikidata, which is denser in Europe and North America.
- Some results are buildings and institutions rather than events.
- Nominatim is a shared free service, fine for a portfolio project. Real traffic would need a hosted geocoder.

## Roadmap
Historical borders (OpenHistoricalMap, with uncertainty labels) · source-grounded AI summaries · then-and-now photos · saved discoveries · multilingual UI · PWA · moderated community traditions.
