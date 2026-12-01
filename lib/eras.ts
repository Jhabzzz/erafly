// Neutral, global time bands, not one region's periodisation. Where we have a
// curated list of a country's own named periods, events get that as context.
export interface Era { id: string; label: string; sub: string; to: number; color: string }

export const ERAS: Era[] = [
  { id: 'ancient', label: 'Ancient world', sub: 'before 500 CE', to: 500, color: '#C9A46A' },
  { id: 'm1', label: '500–999', sub: 'first millennium CE', to: 1000, color: '#B86B4B' },
  { id: 'm2', label: '1000–1499', sub: 'five centuries', to: 1500, color: '#7566A8' },
  { id: 'early', label: '1500–1799', sub: 'three centuries', to: 1800, color: '#3D8B87' },
  { id: 'c19', label: 'The 1800s', sub: '1800–1899', to: 1900, color: '#B87945' },
  { id: 'c20', label: 'The 1900s', sub: '1900–1999', to: 2000, color: '#5489D8' },
  { id: 'c21', label: 'This century', sub: '2000–today', to: Infinity, color: '#94A3B8' },
];

export const eraOf = (year: number): Era => ERAS.find((e) => year < e.to) ?? ERAS[ERAS.length - 1];

// Country-wide named periods (approximate, from each country's "History of …" article).
// Context only: not a claim about who ruled this exact spot.
type Period = [from: number, to: number, label: string];
const REGIONAL: Record<string, { name: string; source: string; periods: Period[] }> = {
  in: {
    name: 'Indian history', source: 'https://en.wikipedia.org/wiki/History_of_India',
    periods: [[-3300, -1300, 'Indus Valley Civilisation'], [-1500, -500, 'Vedic period'], [-322, -185, 'Maurya Empire'],
      [320, 550, 'Gupta Empire'], [1206, 1526, 'Delhi Sultanate'], [1526, 1857, 'Mughal era'], [1858, 1947, 'British Raj'], [1947, 99999, 'Republic of India']],
  },
  cn: {
    name: 'Chinese history', source: 'https://en.wikipedia.org/wiki/History_of_China',
    periods: [[-221, -206, 'Qin dynasty'], [-206, 220, 'Han dynasty'], [618, 907, 'Tang dynasty'], [960, 1279, 'Song dynasty'],
      [1271, 1368, 'Yuan dynasty'], [1368, 1644, 'Ming dynasty'], [1644, 1912, 'Qing dynasty'], [1912, 1949, 'Republic of China'], [1949, 99999, "People's Republic of China"]],
  },
  eg: {
    name: 'Egyptian history', source: 'https://en.wikipedia.org/wiki/History_of_Egypt',
    periods: [[-3100, -2686, 'Early Dynastic period'], [-2686, -2181, 'Old Kingdom'], [-2055, -1650, 'Middle Kingdom'], [-1550, -1069, 'New Kingdom'],
      [-332, -30, 'Ptolemaic period'], [-30, 641, 'Roman and Byzantine period'], [1517, 1867, 'Ottoman period'], [1953, 99999, 'Republic of Egypt']],
  },
};

export function regionalPeriod(countryCode: string | null, year: number): { label: string; system: string; source: string } | null {
  const r = countryCode ? REGIONAL[countryCode.toLowerCase()] : undefined;
  if (!r || !Number.isFinite(year)) return null;
  const p = r.periods.find(([a, b]) => year >= a && year < b);
  return p ? { label: p[2], system: r.name, source: r.source } : null;
}
