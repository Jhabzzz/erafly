import type { Revision } from './types';

const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
const long = (d: Date) => `${LONG[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
const mlaDate = (d: Date) => `${d.getUTCDate()} ${SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

// Only metadata we really have: article title, revision URL, revision timestamp, today's date.
export function citations(rev: Revision, today = new Date()) {
  const edited = new Date(rev.timestamp);
  return {
    APA: `${rev.title}. (${edited.getUTCFullYear()}, ${LONG[edited.getUTCMonth()]} ${edited.getUTCDate()}). In Wikipedia. Retrieved ${long(today)}, from ${rev.url}`,
    MLA: `"${rev.title}." Wikipedia, Wikimedia Foundation, ${mlaDate(edited)}, ${rev.url}. Accessed ${mlaDate(today)}.`,
    Chicago: `Wikipedia. "${rev.title}." Last modified ${long(edited)}. ${rev.url}.`,
  };
}
