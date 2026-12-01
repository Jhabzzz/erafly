import { NextRequest } from 'next/server';
import { coords, getJson, json, stripTags } from '@/lib/server';
import { formatWikidataDate } from '@/lib/dates';
import { isNoise, score } from '@/lib/rank';
import type { HistEvent, ImageRef, Scope } from '@/lib/types';

export const maxDuration = 60;

const DATE_PROPS: [string, string][] = [
  ['P571', 'founded / built'], ['P1619', 'opened'], ['P580', 'began'], ['P585', 'happened'],
  ['P582', 'ended'], ['P3999', 'closed'], ['P576', 'demolished / dissolved'],
];
const RADII = [1, 4, 16, 64];
const ENOUGH = 15;
const SPARQL = 'https://query.wikidata.org/sparql?format=json&query=';

type B = Record<string, { value: string } | undefined>;
type Sparql = { results: { bindings: B[] } };

const scopeOf = (km: number): Scope => (km <= 1 ? 'this spot' : km <= 8 ? 'nearby' : 'region');

async function around(lat: number, lon: number, km: number) {
  const values = DATE_PROPS.map(([p, k]) => `(p:${p} psv:${p} "${k}")`).join(' ');
  const q = `SELECT ?item ?itemLabel ?itemDescription ?kind ?date ?precision ?dist ?article ?img ?sitelinks ?her WHERE {
  SERVICE wikibase:around { ?item wdt:P625 ?coord .
    bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral .
    bd:serviceParam wikibase:radius "${km}" . bd:serviceParam wikibase:distance ?dist . }
  VALUES (?p ?psv ?kind) { ${values} }
  ?item ?p ?st . ?st ?psv ?vn . ?vn wikibase:timeValue ?date ; wikibase:timePrecision ?precision .
  ?item wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P1435 ?her }
  OPTIONAL { ?item wdt:P18 ?img }
  OPTIONAL { ?article schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} LIMIT 1500`;
  const d = await getJson<Sparql>(SPARQL + encodeURIComponent(q), {}, 25000);
  // One card per thing per date: "opened" and "founded" on the same day merge.
  const byKey = new Map<string, HistEvent & { file: string | null }>();
  for (const b of d.results.bindings) {
    const qid = b.item!.value.split('/').pop()!;
    const label = b.itemLabel?.value ?? qid;
    if (/^Q\d+$/.test(label)) continue;
    const precision = Number(b.precision!.value);
    const dt = formatWikidataDate(b.date!.value, precision);
    if (!Number.isFinite(dt.year)) continue;
    const k = `${qid}|${dt.label}`;
    const prev = byKey.get(k);
    if (prev) {
      if (!prev.what.split(' · ').includes(b.kind!.value)) prev.what += ' · ' + b.kind!.value;
      if (!prev.file && b.img) prev.file = decodeURIComponent(b.img.value.split('/Special:FilePath/')[1] || '') || null;
      if (b.her) prev.heritage = true;
      continue;
    }
    const km = Math.round(Number(b.dist!.value) * 100) / 100;
    const file = b.img ? decodeURIComponent(b.img.value.split('/Special:FilePath/')[1] || '') || null : null;
    byKey.set(k, {
      qid, title: label, desc: b.itemDescription?.value ?? '', what: b.kind!.value,
      date: dt.label, year: dt.year, key: dt.key, precision, km, scope: scopeOf(km),
      wikidata: b.item!.value.replace('http://', 'https://'), wikipedia: b.article?.value ?? null,
      sitelinks: Number(b.sitelinks?.value ?? 0), heritage: !!b.her, classes: [], score: 0, img: null, file,
    });
  }
  return [...byKey.values()];
}

async function classesFor(qids: string[]) {
  const map: Record<string, string[]> = {};
  if (!qids.length) return map;
  const q = `SELECT ?item (GROUP_CONCAT(DISTINCT ?cl; separator="|") AS ?classes) WHERE {
  VALUES ?item { ${qids.map((x) => 'wd:' + x).join(' ')} }
  ?item wdt:P31 ?c . ?c rdfs:label ?cl . FILTER(lang(?cl) = "en") } GROUP BY ?item`;
  try {
    const d = await getJson<Sparql>(SPARQL + encodeURIComponent(q), {}, 20000);
    for (const b of d.results.bindings) map[b.item!.value.split('/').pop()!] = (b.classes?.value || '').split('|').filter(Boolean);
  } catch { /* ranking still works without classes */ }
  return map;
}

type CommonsPage = { title: string; imageinfo?: { thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value: string }> }[] };

async function imagesFor(files: string[]) {
  const map: Record<string, ImageRef> = {};
  for (let i = 0; i < files.length; i += 50) {
    const titles = files.slice(i, i + 50).map((f) => 'File:' + f).join('|');
    try {
      const d = await getJson<{ query?: { normalized?: { from: string; to: string }[]; pages?: Record<string, CommonsPage> } }>(
        'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=640&iiextmetadatafilter=Artist|LicenseShortName&titles=' + encodeURIComponent(titles));
      const back: Record<string, string> = {};
      for (const n of d.query?.normalized || []) back[n.to] = n.from;
      for (const p of Object.values(d.query?.pages || {})) {
        const ii = p.imageinfo?.[0];
        if (!ii?.thumburl) continue;
        const name = (back[p.title] || p.title).replace(/^File:/, '');
        map[name] = {
          url: ii.thumburl,
          page: ii.descriptionurl || 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(p.title),
          credit: ii.extmetadata?.Artist ? stripTags(ii.extmetadata.Artist.value).slice(0, 120) || null : null,
          license: ii.extmetadata?.LicenseShortName?.value || null,
        };
      }
    } catch { /* show the event without a photo */ }
  }
  return map;
}

export async function GET(req: NextRequest) {
  const c = coords(req.nextUrl.searchParams, 4);
  if (!c) return json({ error: 'Invalid coordinates' }, 400);
  try {
    let radius = RADII[0];
    let found: Awaited<ReturnType<typeof around>> = [];
    for (const km of RADII) {
      radius = km;
      found = await around(c.lat, c.lon, km);
      if (new Set(found.filter((e) => e.sitelinks >= 1).map((e) => e.qid)).size >= ENOUGH) break;
    }
    found.sort((a, b) => score(b) - score(a));
    const top = found.slice(0, 160);
    const classes = await classesFor([...new Set(top.map((e) => e.qid))]);
    for (const e of top) { e.classes = classes[e.qid] || []; e.score = Math.round(score(e) * 100) / 100; }
    const kept = top.filter((e) => !isNoise(e)).sort((a, b) => b.score - a.score).slice(0, 80);
    const imgs = await imagesFor([...new Set(kept.map((e) => e.file).filter((f): f is string => !!f))]);
    const events: HistEvent[] = kept.map(({ file, ...e }) => ({ ...e, img: file ? imgs[file] ?? null : null }));
    return json({ radius, count: events.length, dropped: top.length - kept.length, events });
  } catch (e) {
    console.error('events failed', c, e instanceof Error ? e.message : e);
    return json({ error: 'Wikidata is busy right now. Try again in a moment.' }, 503);
  }
}
