// Browser-side Wikipedia helpers (the Wikipedia API allows CORS with origin=*).
import type { CultureItem, NearbyPlace, Revision, Summary } from './types';

const WIKI = 'https://en.wikipedia.org';
export const wikiUrl = (t: string) => `${WIKI}/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`;

async function api<T>(p: Record<string, string | number>, signal?: AbortSignal): Promise<T> {
  const q = new URLSearchParams({ format: 'json', formatversion: '2', origin: '*' });
  for (const [k, v] of Object.entries(p)) q.set(k, String(v));
  const r = await fetch(`${WIKI}/w/api.php?${q}`, { signal });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export async function summary(title: string, signal?: AbortSignal): Promise<Summary | null> {
  const r = await fetch(`${WIKI}/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`, { signal });
  if (!r.ok) return null;
  const s = await r.json();
  if (s.type === 'disambiguation' || !s.extract) return null;
  const o = s.originalimage, t = s.thumbnail;
  const image = o && t && o.width > 1280 ? t.source.replace(/\/\d+px-/, '/1280px-') : o?.source ?? t?.source ?? null;
  return { title: s.title, extract: s.extract, url: s.content_urls?.desktop?.page ?? wikiUrl(s.title), image };
}

export async function revisions(titles: string[], signal?: AbortSignal): Promise<Record<string, Revision>> {
  const out: Record<string, Revision> = {};
  for (let i = 0; i < titles.length; i += 50) {
    try {
      const d = await api<{ query?: { pages?: { title: string; revisions?: { revid: number; timestamp: string }[] }[] } }>(
        { action: 'query', prop: 'revisions', rvprop: 'ids|timestamp', titles: titles.slice(i, i + 50).join('|') }, signal);
      for (const p of d.query?.pages ?? []) if (p.revisions?.[0]) {
        const r = p.revisions[0];
        out[p.title] = { id: r.revid, timestamp: r.timestamp, title: p.title, url: `${WIKI}/w/index.php?oldid=${r.revid}` };
      }
    } catch { /* proof links still work without revision ids */ }
  }
  return out;
}

export const titleFromUrl = (u: string) => decodeURIComponent(u.split('/wiki/')[1] || '').replace(/_/g, ' ');

export async function nearby(lat: number, lon: number, signal?: AbortSignal): Promise<NearbyPlace[]> {
  const d = await api<{ query?: { pages?: { title: string; index: number; description?: string; thumbnail?: { source: string }; coordinates?: { lat: number; lon: number; dist?: number }[] }[] } }>({
    action: 'query', generator: 'geosearch', ggscoord: `${lat}|${lon}`, ggsradius: 10000, ggslimit: 40,
    prop: 'pageimages|description|coordinates', piprop: 'thumbnail', pithumbsize: 400, pilimit: 50, colimit: 50, codistancefrompoint: `${lat}|${lon}`,
  }, signal);
  return (d.query?.pages ?? [])
    .filter((p) => p.thumbnail && p.coordinates?.[0])
    .sort((a, b) => a.index - b.index)
    .slice(0, 14)
    .map((p) => ({ title: p.title, desc: p.description ?? '', thumb: p.thumbnail!.source, lat: p.coordinates![0].lat, lon: p.coordinates![0].lon, km: Math.round((p.coordinates![0].dist ?? 0) / 100) / 10 }));
}

const CULTURE_RE = /cultur|cuisine|food|festiv|tradition|music|\barts?\b|religio|language|sport|folklore|dance|literature|heritage|celebrat|customs|crafts?/i;
const clip = (t: string, n: number) => (t.length > n ? t.slice(0, t.lastIndexOf(' ', n)) + '…' : t);

function htmlToText(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('sup, style, table, .mw-editsection, .hatnote, figure, .thumb, .reference').forEach((n) => n.remove());
  const paras = [...doc.querySelectorAll('p')].map((p) => (p.textContent || '').replace(/\[\d+\]/g, '').trim()).filter((t) => t.length > 60);
  const img = doc.querySelector('img');
  let src = img?.getAttribute('src') ?? null;
  if (src?.startsWith('//')) src = 'https:' + src;
  return { text: paras.slice(0, 2).join(' '), img: src };
}

async function sectionsAbout(title: string, max: number, signal?: AbortSignal): Promise<CultureItem[]> {
  const d = await api<{ parse?: { title: string; sections: { line: string; index: string; anchor: string }[] } }>({ action: 'parse', page: title, prop: 'sections', redirects: 1 }, signal);
  if (!d.parse) return [];
  const page = d.parse.title;
  const secs = d.parse.sections.filter((s) => CULTURE_RE.test(s.line) && !/see also|further|reference|notes/i.test(s.line)).slice(0, max);
  const out: CultureItem[] = [];
  for (const s of secs) {
    try {
      const p = await api<{ parse?: { text: string } }>({ action: 'parse', page, section: s.index, prop: 'text', redirects: 1 }, signal);
      if (!p.parse) continue;
      const { text, img } = htmlToText(p.parse.text);
      const name = s.line.replace(/<[^>]+>/g, '');
      if (text) out.push({ tab: name, title: name, text: clip(text, 700), img, url: `${wikiUrl(page)}#${s.anchor}`, src: page });
    } catch { /* skip one section */ }
  }
  return out;
}

export async function culture(title: string | null, country: string | null, signal?: AbortSignal): Promise<CultureItem[]> {
  const out: CultureItem[] = [];
  if (title) { try { out.push(...(await sectionsAbout(title, 5, signal))); } catch { /* none */ } }
  if (country) {
    const s = await summary('Culture of ' + (country === 'United States' ? 'the United States' : country), signal).catch(() => null);
    if (s) out.push({ tab: `Across ${country}`, title: s.title, text: clip(s.extract, 700), img: s.image, url: s.url, src: s.title });
  }
  return out;
}
