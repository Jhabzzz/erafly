// Server-only helpers for the /api routes.
export const UA = 'ERAFLY/1.0 (portfolio project; https://github.com/Jhabzzz/erafly)';

// One retry with a short back-off for the transient failures public APIs have
// (429 rate limits, 5xx, timeouts). Never retries a 4xx bug of ours.
export async function getJson<T = unknown>(url: string, init: RequestInit = {}, timeoutMs = 20000, retries = 1): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        headers: { 'User-Agent': UA, Accept: 'application/json', ...(init.headers || {}) },
        signal: AbortSignal.timeout(timeoutMs),
        cache: 'no-store',
      });
      if (res.ok) return (await res.json()) as T;
      const transient = res.status === 429 || res.status >= 500;
      if (!transient || attempt >= retries) throw new Error(`${res.status} from ${new URL(url).host}`);
    } catch (e) {
      if (attempt >= retries || (e instanceof Error && /^4\d\d from/.test(e.message) && !e.message.startsWith('429'))) throw e;
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
}

// Nominatim allows at most 1 request per second. Serialise calls per instance;
// the CDN cache in front of these routes absorbs repeats.
let chain: Promise<unknown> = Promise.resolve();
let last = 0;
export function nominatim<T>(url: string): Promise<T> {
  const run = chain.then(async () => {
    const wait = last + 1100 - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    return getJson<T>(url, { headers: { 'Accept-Language': 'en' } });
  });
  chain = run.catch(() => undefined);
  return run;
}

export function coords(sp: URLSearchParams, digits: number): { lat: number; lon: number } | null {
  const lat = Number(sp.get('lat')), lon = Number(sp.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  const f = 10 ** digits;
  return { lat: Math.round(lat * f) / f, lon: Math.round(lon * f) / f };
}

export const stripTags = (s: string) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export const json = (body: unknown, status = 200, maxAge = 86400) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': status === 200 ? `public, max-age=300, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 7}` : 'no-store',
    },
  });
