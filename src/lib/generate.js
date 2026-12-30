// THE PAGE MAKER
// Turns a story into 1 or 2 junk journal pages using plain rules
// (no AI yet). Each detected detail becomes an item on the page:
//   place -> label     route -> boarding pass   person -> name tag
//   food -> doodle     feeling line -> torn quote   wish -> hanging tag
//   mood -> mood chip  story -> handwritten note
// Positions are percentages of the page, so pages scale to any screen.

import { uid } from './storage.js';
import { pickHighlights, keywordsFor, trimFiller, shorten } from './highlights.js';
import { scenesFor } from './art.js';
import { makeRng, chooseLayout, arrange, randomPaper, decorKinds, TAPE_PATTERNS } from './remix.js';

const PLACES = [
  'goa', 'delhi', 'new delhi', 'mumbai', 'bombay', 'jaipur', 'udaipur', 'manali', 'shimla', 'rishikesh',
  'kerala', 'munnar', 'ladakh', 'leh', 'kashmir', 'bangalore', 'bengaluru', 'hyderabad', 'chennai', 'kolkata',
  'pune', 'noida', 'gurgaon', 'gurugram', 'pondicherry', 'puducherry', 'varanasi', 'agra', 'amritsar', 'darjeeling',
  'gangtok', 'coorg', 'ooty', 'mysore', 'hampi', 'jodhpur', 'jaisalmer', 'mussoorie', 'nainital', 'kasol',
  'paris', 'london', 'tokyo', 'kyoto', 'osaka', 'bali', 'bangkok', 'singapore', 'dubai', 'new york', 'rome',
  'barcelona', 'amsterdam', 'berlin', 'lisbon', 'seoul', 'istanbul', 'sydney', 'melbourne', 'vietnam', 'thailand',
  'japan', 'italy', 'france', 'spain', 'nepal', 'sri lanka', 'maldives', 'bhutan',
];

const TRAVEL_WORDS = [
  'trip', 'travel', 'travelled', 'traveled', 'flight', 'flew', 'airport', 'train', 'station', 'beach', 'hotel',
  'hostel', 'vacation', 'holiday', 'road trip', 'mountains', 'trek', 'hike', 'visited', 'explored', 'sightseeing',
  'passport', 'boarding', 'cab to', 'drove to', 'ferry', 'sunset point', 'palace', 'fort', 'museum', 'temple',
  'sightseeing', 'tourist', 'packed', 'check-in', 'checked in',
];

const FEEL_WORDS = [
  'feel', 'feeling', 'felt', 'anxious', 'anxiety', 'sad', 'cried', 'cry', 'lonely', 'overwhelmed', 'grateful',
  'proud', 'scared', 'afraid', 'hurt', 'angry', 'upset', 'miss', 'missed', 'heartbroken', 'stressed', 'numb',
  'confused', 'hopeful', 'heavy', 'lost', 'relieved', 'guilty', 'insecure', 'loved',
];

export const MOODS = {
  happy: ['happy', 'fun', 'great', 'amazing', 'laughed', 'joy', 'yay', 'awesome', 'best day', 'smiled', 'lovely'],
  calm: ['calm', 'peaceful', 'relaxed', 'slow', 'quiet', 'cozy', 'cosy', 'chill', 'rested'],
  excited: ['excited', "can't wait", 'cant wait', 'thrilled', 'pumped', 'finally'],
  grateful: ['grateful', 'thankful', 'blessed', 'lucky'],
  proud: ['proud', 'nailed', 'did it', 'achieved', 'promoted', 'finished'],
  loved: ['loved', 'love', 'hug', 'cared', 'special'],
  tired: ['tired', 'exhausted', 'sleepy', 'drained', 'long day', 'burnt out'],
  anxious: ['anxious', 'nervous', 'worried', 'stressed', 'overwhelmed', 'panic', 'scared'],
  sad: ['sad', 'cried', 'lonely', 'upset', 'hurt', 'miss', 'missed', 'low', 'down', 'rough', 'bad day', 'awful'],
};

export const MOOD_LABEL = {
  happy: 'happy', calm: 'calm', excited: 'excited', grateful: 'grateful', proud: 'proud',
  loved: 'loved', tired: 'tired', anxious: 'anxious', sad: 'blue', meh: 'just a day',
};

const RELATIONS = {
  mom: 'Mom', mum: 'Mum', mummy: 'Mummy', mother: 'Mom', dad: 'Dad', papa: 'Papa', father: 'Dad',
  sister: 'Sister', brother: 'Brother', bestie: 'Bestie', 'best friend': 'Best friend', grandma: 'Grandma',
  nani: 'Nani', dadi: 'Dadi', nana: 'Nana', dada: 'Dada', grandpa: 'Grandpa', boyfriend: 'Boyfriend',
  girlfriend: 'Girlfriend', husband: 'Husband', wife: 'Wife', partner: 'Partner', roommate: 'Roommate',
  manager: 'Manager', team: 'The team', cousin: 'Cousin', friends: 'Friends',
};

const FOODS = {
  drink: ['chai', 'coffee', 'tea', 'latte', 'cold coffee', 'smoothie', 'juice', 'matcha', 'beer', 'wine', 'lassi', 'boba'],
  bowl: ['maggi', 'noodles', 'ramen', 'biryani', 'dal', 'rice', 'momos', 'pasta', 'soup', 'dosa', 'idli', 'thali',
    'pizza', 'burger', 'sushi', 'pani puri', 'golgappe', 'chaat', 'paratha', 'sandwich', 'fries', 'salad', 'breakfast',
    'lunch', 'dinner', 'brunch'],
  sweet: ['cake', 'ice cream', 'dessert', 'brownie', 'cookie', 'chocolate', 'gulab jamun', 'jalebi', 'pastry', 'donut'],
};

const WEATHER = {
  rain: ['rain', 'rained', 'raining', 'monsoon', 'drizzle', 'storm'],
  sun: ['sunny', 'sunshine', 'summer', 'sunset', 'sunrise', 'heatwave'],
  cloud: ['cloudy', 'foggy', 'fog', 'smog', 'winter', 'chilly', 'snow'],
};

const NOT_NAMES = new Set([
  'I', 'The', 'A', 'An', 'Today', 'Yesterday', 'Then', 'So', 'And', 'But', 'We', 'My', 'It', 'This', 'That',
  'He', 'She', 'They', 'Our', 'Me', 'You', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
  'Sunday', 'Also', 'After', 'Before', 'Later', 'Finally', 'Morning', 'Evening', 'Night', 'Office', 'Work', 'Home',
]);

// questions a friend would ask, not a form
export const PROMPTS = [
  'So, how was today?',
  'What happened today that you want to keep?',
  'Anything small that made today better?',
  'Where were you today, and who was with you?',
  'What’s still on your mind tonight?',
  'Best thing you ate today?',
  'One moment from this week you don’t want to forget?',
];

const has = (text, word) => new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text);
const cap = (s) => s.replace(/\b\w/g, (m) => m.toUpperCase());

// People paste text from notes apps or AI chats: drop markdown marks
// (**bold**, __bold__, # headings, leading bullets) so they don't land on the page.
export function plainText(text = '') {
  return text
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|\s)\*(\S[^*]*?)\*(?=\s|$|[.,!?])/g, '$1$2')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/\*{2,}/g, '');
}

export function splitSentences(text) {
  return (text.replace(/\s+/g, ' ').match(/[^.!?\n]+[.!?]*/g) || [])
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

// Reads the story and returns everything we spotted.
export function detect(text = '') {
  const t = text.trim();
  const sentences = splitSentences(t);
  const words = t ? t.split(/\s+/).length : 0;

  const places = [];
  PLACES.forEach((p) => has(t, p) && places.push(cap(p)));
  const placeRe = /\b(?:in|at|visited|went to|flew to|drove to|trip to|reached|landed in)\s+([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)/g;
  let m;
  while ((m = placeRe.exec(t))) {
    const p = m[1];
    if (!NOT_NAMES.has(p.split(' ')[0]) && !places.some((x) => x.toLowerCase() === p.toLowerCase())) places.push(p);
  }

  const routeM = t.match(/\bfrom\s+([A-Z][a-zA-Z]+)\s+to\s+([A-Z][a-zA-Z]+)/);
  const route = routeM ? { from: routeM[1], to: routeM[2] } : null;

  const people = [];
  Object.entries(RELATIONS).forEach(([k, v]) => {
    if (has(t, k) && !people.some((p) => p.name === v)) people.push({ name: v, rel: '' });
  });
  const nameRe = /\b(?:with|met|call|called|saw|hugged|texted|and)\s+([A-Z][a-z]{2,})/g;
  while ((m = nameRe.exec(t))) {
    const n = m[1];
    const isPlace = places.some((p) => p.toLowerCase().startsWith(n.toLowerCase()));
    if (!NOT_NAMES.has(n) && !isPlace && !people.some((p) => p.name === n)) people.push({ name: n, rel: 'friend' });
  }

  let foods = [];
  Object.entries(FOODS).forEach(([kind, list]) =>
    list.forEach((f) => has(t, f) && foods.push({ kind, name: f })),
  );
  foods = foods.filter((f) => !foods.some((o) => o !== f && o.name.includes(f.name)));

  let weather = null;
  Object.entries(WEATHER).forEach(([kind, list]) => {
    if (!weather && list.some((w) => has(t, w))) weather = kind;
  });

  const moodScores = Object.fromEntries(
    Object.entries(MOODS).map(([mood, list]) => [mood, list.filter((w) => has(t, w)).length]),
  );
  const topMood = Object.entries(moodScores).sort((a, b) => b[1] - a[1])[0];
  const mood = topMood && topMood[1] > 0 ? topMood[0] : 'meh';

  const travelScore = TRAVEL_WORDS.filter((w) => has(t, w)).length + places.length * 2 + (route ? 3 : 0);
  const feelScore = FEEL_WORDS.filter((w) => has(t, w)).length * 1.5;
  let theme = 'everyday';
  if (travelScore >= 2 && travelScore >= feelScore) theme = 'travel';
  else if (feelScore >= 2) theme = 'feelings';

  const wish = sentences.find((s) =>
    /\b(want to|wanna|wish|hope|next time|someday|can't wait|cant wait|planning to|i should|going to try)\b/i.test(s),
  );
  const feelLines = sentences.filter(
    (s) => FEEL_WORDS.some((w) => has(s, w)) && s.length >= 18 && s.length <= 140 && s !== wish,
  );
  const quote = feelLines.sort((a, b) => a.length - b.length)[0] || null;

  const songM = t.match(/\b(?:listening to|song|playing)\s+([^.,!?]{3,40})/i);
  const song = songM ? songM[1].trim() : null;

  return { text: t, sentences, words, places, route, people: people.slice(0, 3), foods, weather, mood, theme, wish, quote, song };
}

// Little labels shown live while someone types or talks.
export function chipsFor(d) {
  const chips = [];
  if (d.route) chips.push({ k: 'route', label: `${d.route.from} to ${d.route.to}` });
  d.places.slice(0, 2).forEach((p) => chips.push({ k: 'place', label: p }));
  d.people.forEach((p) => chips.push({ k: 'person', label: p.name }));
  d.foods.slice(0, 2).forEach((f) => chips.push({ k: 'food', label: f.name }));
  if (d.weather) chips.push({ k: 'weather', label: d.weather });
  if (d.mood !== 'meh') chips.push({ k: 'mood', label: MOOD_LABEL[d.mood] });
  if (d.wish) chips.push({ k: 'wish', label: 'a wish' });
  return chips;
}

function makeTitle(d) {
  if (d.theme === 'travel' && d.route) return `${d.route.from} to ${d.route.to}`;
  if (d.theme === 'travel' && d.places[0]) return d.places[0];
  // skip sentences that are only a date ("Friday, 20th November.")
  const DATEY = /^(mon|tues|wednes|thurs|fri|satur|sun)day\b|^\d{1,2}(st|nd|rd|th)?\s+\w+$|^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d/i;
  const firstReal = d.sentences.find((s) => !(DATEY.test(s.trim()) && s.split(/\s+/).length <= 5)) || d.sentences[0];
  const first = (firstReal || 'today').replace(/^(so|today|okay|ok|well|um|and)[, ]+/i, '').replace(/^i\s/i, 'I ');
  // up to 5 words, never ending on a dangling little word ("...Mom after", "...was a")
  const DANGLING = /^(a|an|the|and|or|but|to|of|at|in|on|for|with|after|before|was|were|is|am|are|my|our|so|that|this|then|we|i|it|like|about|from|by)$/i;
  const ws = first.replace(/[.!?,;:]+$/, '').split(' ').slice(0, 5);
  while (ws.length > 2 && DANGLING.test(ws[ws.length - 1].replace(/[,;:]$/, ''))) ws.pop();
  let words = ws.join(' ').replace(/[,;:]$/, '');
  words = words.charAt(0).toUpperCase() + words.slice(1);
  return words.length > 30 ? words.slice(0, 28).trim() + '…' : words;
}

function clip(sentences, maxChars) {
  let out = '';
  const used = [];
  for (const s of sentences) {
    if ((out + ' ' + s).length > maxChars && out) break;
    out = (out + ' ' + s).trim();
    used.push(s);
  }
  if (!out && sentences[0]) out = sentences[0].slice(0, maxChars - 1) + '…';
  return { text: out, used: used.length || 1 };
}

export function dateLabel(ts) {
  const d = new Date(ts);
  const day = d.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase();
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase();
  return `${day} · ${date}`;
}

export function doodlesFor(d) {
  const list = [];
  d.foods.forEach((f) => list.push(f.kind === 'drink' ? 'cup' : f.kind === 'sweet' ? 'cake' : 'bowl'));
  if (d.weather) list.push(d.weather);
  if (d.theme === 'travel') list.push('plane', 'stamp', 'camera');
  if (d.song) list.push('note');
  if (['happy', 'loved', 'grateful'].includes(d.mood)) list.push('heart');
  if (['calm', 'tired'].includes(d.mood)) list.push('moon');
  return [...new Set(list)];
}

const item = (type, slot, props = {}, z = 1) => ({ id: uid(), type, z, ...slot, props });

const PAPER = {
  everyday: { texture: 'grid', tone: 0 },
  travel: { texture: 'dots', tone: 1 },
  feelings: { texture: 'lined', tone: 2 },
};

// For rough days: keep only the words, no page.
export function makeNoteEntry(text, { mode = 'type', style = 'pop' } = {}) {
  text = plainText(text);
  const d = detect(text);
  const now = Date.now();
  return {
    id: uid(),
    kind: 'note',
    createdAt: now,
    updatedAt: now,
    mode,
    style,
    text: d.text,
    title: makeTitle(d),
    theme: d.theme,
    mood: d.mood,
    people: d.people.map((p) => p.name),
    places: d.places,
    song: d.song,
    words: d.words,
    pages: [],
  };
}

// Turns a skipped-page note into a full entry later, keeping its id and date.
export function pagesForNote(note) {
  const fresh = generateEntry(note.text, { mode: note.mode, style: note.style });
  return { ...note, kind: 'page', pages: fresh.pages, title: fresh.title, updatedAt: Date.now() };
}

// leave out the chips the person removed on the writing screen ('place:Jaipur', 'mood:loved'...)
export function applySkips(d, skipped = []) {
  if (!skipped.length) return d;
  const off = (k, label) => skipped.includes(`${k}:${label}`);
  const out = { ...d };
  if (d.route && off('route', `${d.route.from} to ${d.route.to}`)) out.route = null;
  out.places = d.places.filter((p) => !off('place', p));
  out.people = d.people.filter((p) => !off('person', p.name));
  out.foods = d.foods.filter((f) => !off('food', f.name));
  if (d.weather && off('weather', d.weather)) out.weather = null;
  if (skipped.some((x) => x.startsWith('mood:'))) out.mood = 'meh';
  if (skipped.includes('wish:a wish')) out.wish = null;
  return out;
}

export function generateEntry(text, { mode = 'type', style = 'pop', seed, skipped = [] } = {}) {
  text = plainText(text);
  const d = applySkips(detect(text), skipped);
  const now = Date.now();
  const rng = makeRng(seed ?? now);
  const title = makeTitle(d);
  const scenes = scenesFor(d.text, d.theme);
  const long = d.words > 45;
  const highlights = long ? pickHighlights(d, d.words > 140 ? 5 : 3) : [];
  const twoPages = d.words > 140 && highlights.length > 3;
  const doodles = doodlesFor(d);
  const keywords = keywordsFor(d, 3);

  const it = (type, props, w = 30, z = 3) => ({ id: uid(), type, x: 0, y: 0, w, rot: 0, z, props });
  const tapeOn = (target, side = 'top') => ({
    id: uid(), type: 'tape', x: 0, y: 0, w: rng.range(20, 28), rot: 0, z: 6,
    props: { pattern: rng.pick(TAPE_PATTERNS), color: rng.int(0, 4), on: target.id, side },
  });
  const people = [...d.people];

  // ---- Page 1 ----
  const hasTicket = !!d.route;
  const layout = chooseLayout({ hasTicket, hasQuote: !!d.quote, theme: d.theme }, rng);
  const p1 = [];
  p1.push(it('title', { text: title }, 60, 5));
  p1.push(it('date', { text: dateLabel(now) }, 24, 5));
  const photo = it('photo', { src: null, art: scenes[0] }, 46, 2);
  p1.push(photo, tapeOn(photo, rng() < 0.3 ? 'corner' : 'top'));
  if (layout === 'pair') {
    const photo2 = it('photo', { src: null, art: scenes[1] || scenes[0] }, 40, 2);
    p1.push(photo2, tapeOn(photo2));
  }
  if (d.route) p1.push(it('ticket', { from: d.route.from, to: d.route.to }, 40));
  else if (d.places[0]) p1.push(it('label', { text: d.places[0] }, 34));
  if (people[0]) p1.push(it('nametag', people.shift(), 32, 4));

  if (long) {
    highlights.slice(0, d.quote ? 2 : 3).forEach((h) => p1.push(it('note', { text: h }, 48)));
  } else {
    p1.push(it('note', { text: d.text }, 56));
  }
  if (d.quote) p1.push(it('quote', { text: shorten(trimFiller(d.quote), 18) }, 50, 4));
  if (!twoPages) {
    if (d.wish) p1.push(it('tag', { text: shorten(trimFiller(d.wish), 12) }, 30, 5));
    keywords.slice(0, 2).forEach((k) => p1.push(it('label', { text: k, kw: true }, 26, 4)));
  }
  p1.push(it('mood', { mood: d.mood }, 28, 6));
  decorKinds(doodles, rng, rng.int(3, 4)).forEach((kind) => p1.push(it('doodle', { kind }, 11, 4)));

  const pages = [{ id: uid(), layout, settled: false, paper: randomPaper(d.theme, rng), items: arrange(p1, layout, rng) }];

  // ---- Page 2 (long stories) ----
  if (twoPages) {
    const l2 = chooseLayout({ page2: true }, rng);
    const p2 = [];
    const photo2 = it('photo', { src: null, art: scenes[1] || scenes[0] }, 42, 2);
    p2.push(photo2, tapeOn(photo2));
    highlights.slice(3).forEach((h) => p2.push(it('note', { text: h }, 48)));
    if (d.wish) p2.push(it('tag', { text: shorten(trimFiller(d.wish), 12) }, 32, 5));
    people.slice(0, 2).forEach((p) => p2.push(it('nametag', p, 32, 5)));
    keywords.forEach((k) => p2.push(it('label', { text: k, kw: true }, 26, 4)));
    decorKinds(doodles.slice(2), rng, rng.int(3, 4)).forEach((kind) => p2.push(it('doodle', { kind }, 11, 4)));
    pages.push({ id: uid(), layout: l2, settled: false, paper: randomPaper(d.theme, rng, pages[0].paper), items: arrange(p2, l2, rng, true) });
  }

  return {
    id: uid(),
    createdAt: now,
    updatedAt: now,
    mode,
    style,
    text: d.text,
    title,
    theme: d.theme,
    mood: d.mood,
    people: d.people.map((p) => p.name),
    places: d.places,
    song: d.song,
    words: d.words,
    pages,
  };
}
