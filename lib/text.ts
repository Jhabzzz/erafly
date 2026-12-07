// First sentence, without splitting on abbreviations like "U.S." or "St.".
export function firstSentence(t: string): string {
  const re = /[.!?](?=\s+["“(]?[A-Z0-9])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const word = t.slice(0, m.index + 1).split(/\s/).pop() || '';
    if (/^([A-Za-z]\.)+[A-Za-z]?\.?$/.test(word) || /^(St|Mt|Mr|Mrs|Dr|Jr|Sr|Ft|Inc|Co|Ltd|No|vs|c|ca)\.$/.test(word)) continue;
    return t.slice(0, m.index + 1);
  }
  return t;
}
