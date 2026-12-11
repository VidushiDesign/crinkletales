// HIGHLIGHTS
// Long entries shouldn't land on the page as big paragraphs. This picks the
// 2 or 3 best moments (a person, a place, food, a feeling, something specific),
// trims filler words, and keeps each one short. The full text stays in the
// entry's "pull out the full story" pocket. Plain rules, no AI, nothing sent.

const SENSE = /\b(smell|smelled|smelt|taste|tasted|sound|sounded|rain|sunset|sunrise|cold|warm|hug|laughed|cried|music|song|light|breeze)\b/i;
const FEEL = /\b(felt|feel|feeling|happy|sad|calm|grateful|proud|loved|tired|anxious|excited|scared|lonely|relieved|hopeful|miss|missed|best|worst|favourite|favorite)\b/i;
const NUMBER = /\b(\d+|first|last|finally|again|ever)\b/i;

// "I had like a really long day" -> "I had a really long day"
// "felt like a hug" keeps its like.
export function trimFiller(s) {
  let t = ` ${s} `;
  t = t.replace(/\b(\w+)(\s+\1\b)+/gi, '$1'); // "pretty pretty" -> "pretty"
  t = t.replace(/\b(basically|literally|honestly|actually|you know|i mean|kind of|kinda|sort of|um+|uh+|like,)\s*/gi, ' ');
  t = t.replace(
    /(?<!\b(?:felt|feel|feels|look|looks|looked|seemed|seems|smelled|smelt|tasted|sounded|something|nothing|anything|i|we|you|they|people|would|really|just))\s+like\s+(?=(?:a|an|the|really|so|super|totally|\d))/gi,
    ' ',
  );
  t = t.replace(/^\s*(so|and|but|okay|ok|well|then)[,\s]+/i, ' ');
  t = t.replace(/\s{2,}/g, ' ').trim();
  t = t.replace(/\s+([,.!?])/g, '$1');
  return t ? t[0].toUpperCase() + t.slice(1) : t;
}

// keep a sentence short: cut at a comma near the limit, else trim with an ellipsis
export function shorten(s, maxWords = 15) {
  const words = s.split(/\s+/);
  if (words.length <= maxWords) return s;
  const clauses = s.split(/(?<=[,;:])\s+|\s+(?=\b(?:and then|but|because|which|so)\b)/i);
  let out = '';
  for (const c of clauses) {
    const next = (out ? `${out} ${c}` : c).trim();
    if (next.split(/\s+/).length > maxWords) break;
    out = next;
  }
  if (out.split(/\s+/).length >= 5) return out.replace(/[,;:]$/, '') + (/[.!?]$/.test(out) ? '' : '…');
  return words.slice(0, maxWords).join(' ').replace(/[,;:.]$/, '') + '…';
}

export function scoreSentence(s, d, index) {
  let score = 0;
  const low = s.toLowerCase();
  d.people.forEach((p) => low.includes(p.name.toLowerCase()) && (score += 3));
  d.places.forEach((p) => low.includes(p.toLowerCase()) && (score += 3));
  d.foods.forEach((f) => low.includes(f.name) && (score += 3));
  if (FEEL.test(s)) score += 2;
  if (SENSE.test(s)) score += 2;
  if (NUMBER.test(s)) score += 1;
  if (/!/.test(s)) score += 1;
  if (index === 0) score += 1;
  const n = s.split(/\s+/).length;
  if (n < 5) score -= 3;
  if (n > 28) score -= 2;
  return score;
}

// returns up to `max` short highlight strings, in story order
export function pickHighlights(d, max = 3) {
  const ranked = d.sentences
    .map((s, i) => ({ s, i, score: scoreSentence(s, d, i) }))
    .filter((x) => x.s.split(/\s+/).length >= 4)
    .sort((a, b) => b.score - a.score);
  const picked = [];
  for (const x of ranked) {
    if (picked.length >= max) break;
    if (d.quote && x.s === d.quote) continue; // the quote strip already shows it
    if (d.wish && x.s === d.wish) continue; // so does the wish tag
    picked.push(x);
  }
  return picked
    .sort((a, b) => a.i - b.i)
    .map((x) => shorten(trimFiller(x.s)))
    .filter(Boolean);
}

// little keyword labels: places, foods and the stand-out things in the story
const THINGS = [
  'concert', 'movie', 'party', 'wedding', 'birthday', 'museum', 'market', 'cafe', 'café', 'beach', 'temple', 'palace',
  'garden', 'lake', 'park', 'gym', 'office', 'meetup', 'interview', 'exam', 'date', 'road trip', 'picnic', 'festival',
  'diwali', 'holi', 'christmas', 'new year', 'sunset', 'sunrise', 'rain', 'snow', 'bookstore', 'library', 'mall',
];
export function keywordsFor(d, max = 3) {
  const out = [];
  const add = (w) => {
    const v = w.replace(/\b\w/g, (m) => m.toUpperCase());
    if (!out.some((o) => o.toLowerCase() === v.toLowerCase())) out.push(v);
  };
  d.places.slice(1).forEach(add); // first place already has its own label/ticket
  d.foods.slice(0, 2).forEach((f) => add(f.name));
  const low = d.text.toLowerCase();
  THINGS.forEach((t) => new RegExp(`\\b${t}\\b`).test(low) && add(t));
  return out.slice(0, max);
}
