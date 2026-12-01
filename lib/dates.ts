const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// Wikidata precision: 11 day, 10 month, 9 year, 8 decade, 7 century, 6 millennium, <6 rougher.
export function formatWikidataDate(raw: string, precision: number): { label: string; year: number; key: number } {
  const m = /^([+-]?\d+)-(\d\d)-(\d\d)/.exec(raw);
  if (!m) return { label: 'Date unknown', year: NaN, key: NaN };
  const y = parseInt(m[1], 10), mo = parseInt(m[2], 10), d = parseInt(m[3], 10);
  const era = y < 0 ? ' BCE' : '';
  const a = Math.abs(y);
  let label: string;
  if (precision >= 11 && mo >= 1 && d >= 1) label = `${MO[mo - 1]} ${d}, ${a}${era}`;
  else if (precision === 10 && mo >= 1) label = `${MO[mo - 1]} ${a}${era}`;
  else if (precision === 9) label = `${a}${era}`;
  else if (precision === 8) label = `${Math.floor(a / 10) * 10}s${era}`;
  else if (precision === 7) label = `${ordinal(Math.ceil(a / 100))} century${era}`;
  else if (precision === 6) label = `${ordinal(Math.ceil(a / 1000))} millennium${era}`;
  else label = `Around ${a.toLocaleString('en-US')}${era || ' CE'}`;
  const key = y + (Math.max(mo, 1) - 1) / 12 + (Math.max(d, 1) - 1) / 365;
  return { label, year: y, key };
}
