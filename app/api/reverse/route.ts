import { NextRequest } from 'next/server';
import { coords, getJson, json, nominatim } from '@/lib/server';
import type { Place } from '@/lib/types';

type Nom = { address?: Record<string, string>; extratags?: Record<string, string>; error?: string };

export async function GET(req: NextRequest) {
  // Rounded to ~100 m: better cache hits, and we never keep precise coordinates.
  const c = coords(req.nextUrl.searchParams, 3);
  if (!c) return json({ error: 'Invalid coordinates' }, 400);
  try {
    const r = await nominatim<Nom>(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${c.lat}&lon=${c.lon}&zoom=10&extratags=1&accept-language=en`);
    const a = r.address || {};
    const water = !r.address;
    const name = a.city || a.town || a.village || a.municipality || a.county || a.state_district || a.state || a.country || 'Open water';
    const where = [a.county, a.state, a.country].filter((x) => x && x !== name).join(', ');
    let title: string | null = null;
    const xt = r.extratags || {};
    if (xt.wikipedia?.startsWith('en:')) title = xt.wikipedia.slice(3);
    else if (xt.wikidata && /^Q\d+$/.test(xt.wikidata)) {
      try {
        const d = await getJson<{ entities: Record<string, { sitelinks?: { enwiki?: { title: string } } }> }>(
          `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${xt.wikidata}&props=sitelinks&sitefilter=enwiki&format=json`);
        title = d.entities?.[xt.wikidata]?.sitelinks?.enwiki?.title ?? null;
      } catch { /* no title */ }
    }
    if (!title && !water) title = name;
    const place: Place = { name, where, country: a.country || null, countryCode: a.country_code || null, title, water };
    return json(place, 200, 604800);
  } catch (e) {
    console.error('reverse failed', e instanceof Error ? e.message : e);
    return json({ error: 'Place lookup is busy. Try again in a moment.' }, 503);
  }
}
