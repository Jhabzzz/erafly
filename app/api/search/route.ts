import { NextRequest } from 'next/server';
import { json, nominatim } from '@/lib/server';

// Search runs only when the user submits (no autocomplete), per the Nominatim usage policy.
type Hit = { lat: string; lon: string; display_name: string; name?: string; type?: string; addresstype?: string };

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').trim();
  if (q.length < 2 || q.length > 120) return json({ error: 'Type at least 2 characters' }, 400);
  try {
    const hits = await nominatim<Hit[]>(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=en&q=${encodeURIComponent(q)}`);
    const results = hits.map((h) => {
      const parts = h.display_name.split(', ');
      return { name: h.name || parts[0], context: parts.slice(1).join(', '), type: (h.addresstype || h.type || '').replace(/_/g, ' '), lat: Number(h.lat), lon: Number(h.lon) };
    });
    return json({ results }, 200, 604800);
  } catch (e) {
    console.error('search failed', e instanceof Error ? e.message : e);
    return json({ error: 'Search is busy. Try again in a moment.' }, 503);
  }
}
