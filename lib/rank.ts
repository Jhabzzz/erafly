// Relevance ranking for "what happened near here": closeness, a heritage listing
// and being a historic thing (not a company) count, not popularity alone.
const ORG = /\b(company|business|enterprise|corporation|organi[sz]ation|non-?profit|foundation|trust|charity|law firm|agency|bank|brand|store|retail|restaurant|hotel chain|department|office|school district|association|startup|subsidiary|health system|clinic)\b/i;
const HISTORIC = /\b(building|church|cathedral|temple|mosque|synagogue|shrine|house|bridge|monument|memorial|museum|fort|fortress|castle|palace|lighthouse|theat(re|er)|park|cemetery|archaeological|ruins?|battle|siege|massacre|treaty|event|historic|heritage|tomb|stupa|tower|canal|gate|statue|city|town|village|settlement|district|square|market|station|university|library|stadium)\b/i;

export function score(e: { sitelinks: number; heritage: boolean; wikipedia: string | null; img: unknown; km: number; classes: string[] }): number {
  const cls = e.classes.join(' ');
  let s = 2 * Math.log1p(e.sitelinks) + (e.heritage ? 3 : 0) + (e.wikipedia ? 2 : 0) + (e.img ? 0.5 : 0) - 0.25 * e.km;
  if (HISTORIC.test(cls)) s += 1.5;
  if (ORG.test(cls) && !HISTORIC.test(cls)) s -= 6;
  return s;
}

export const isNoise = (e: { classes: string[]; sitelinks: number }) =>
  ORG.test(e.classes.join(' ')) && !HISTORIC.test(e.classes.join(' ')) && e.sitelinks < 5;
