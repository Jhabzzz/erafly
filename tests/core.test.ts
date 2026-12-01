import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatWikidataDate } from '../lib/dates.ts';
import { eraOf, regionalPeriod } from '../lib/eras.ts';
import { citations } from '../lib/cite.ts';
import { score, isNoise } from '../lib/rank.ts';

test('dates keep their precision', () => {
  assert.equal(formatWikidataDate('+1926-01-16T00:00:00Z', 11).label, 'Jan 16, 1926');
  assert.equal(formatWikidataDate('+1840-01-01T00:00:00Z', 8).label, '1840s');
  assert.equal(formatWikidataDate('-0300-01-01T00:00:00Z', 7).label, '3rd century BCE');
  assert.equal(formatWikidataDate('+1101-01-01T00:00:00Z', 7).label, '12th century');
  assert.equal(formatWikidataDate('-2500-01-01T00:00:00Z', 3).label, 'Around 2,500 BCE');
  assert.equal(formatWikidataDate('garbage', 9).label, 'Date unknown');
  assert.ok(formatWikidataDate('-0300-01-01T00:00:00Z', 9).key < formatWikidataDate('+0001-01-01T00:00:00Z', 9).key);
});

test('eras are neutral bands', () => {
  assert.equal(eraOf(-300).id, 'ancient');
  assert.equal(eraOf(1825).id, 'c19');
  assert.equal(eraOf(2024).id, 'c21');
});

test('regional periods only where curated', () => {
  assert.equal(regionalPeriod('IN', 1600)?.label, 'Mughal era');
  assert.equal(regionalPeriod('us', 1600), null);
  assert.equal(regionalPeriod(null, 1600), null);
});

test('citations use real revision metadata', () => {
  const c = citations({ id: 1, url: 'https://en.wikipedia.org/w/index.php?oldid=1', title: 'Erie Canal', timestamp: '2026-10-02T12:00:00Z' }, new Date('2026-11-30T00:00:00Z'));
  assert.match(c.APA, /^Erie Canal\. \(2026, October 2\)\. In Wikipedia\. Retrieved November 30, 2026/);
  assert.match(c.MLA, /Accessed 30 Nov\. 2026\.$/);
  assert.match(c.Chicago, /Last modified October 2, 2026/);
});

test('ranking pushes companies down and history up', () => {
  const base = { sitelinks: 2, heritage: false, wikipedia: null, img: null, km: 0.5 };
  const org = { ...base, classes: ['nonprofit organization'] };
  const church = { ...base, classes: ['church building'] };
  assert.ok(score(church) > score(org));
  assert.equal(isNoise(org), true);
  assert.equal(isNoise(church), false);
  assert.equal(isNoise({ classes: ['company'], sitelinks: 40 }), false); // famous companies stay
});

test('first sentence ignores abbreviations', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../components/Panel.tsx', import.meta.url), 'utf8');
  const fn = src.slice(src.indexOf('export function firstSentence'), src.indexOf('const fmtLL'));
  const firstSentence = new Function(fn.replace('export function firstSentence(t: string): string', 'return function (t)').replace(/: RegExpExecArray \| null/, '')
    .replace("const word = t.slice(0, m.index + 1).split(/\\s/).pop() || '';", "const word = t.slice(0, m.index + 1).split(/\\s/).pop() || '';"))();
  assert.equal(firstSentence('Buffalo is a city in the U.S. state of New York. It lies on Lake Erie.'), 'Buffalo is a city in the U.S. state of New York.');
  assert.equal(firstSentence('St. Louis is a city. It is old.'), 'St. Louis is a city.');
  assert.equal(firstSentence('Hyderabad is the capital of Telangana. It occupies 650 km2.'), 'Hyderabad is the capital of Telangana.');
});
