// REMIX: layouts, untangling and the three editor tools.
//
//   layouts  8 hand-made arrangements. Each lists slots (x, y, width, tilt)
//            for each kind of item; items fill the slots of their kind.
//   untangle pushes overlapping things apart and keeps everything on the
//            page. Used after every layout, and by Tidy.
//   tools    Surprise me (new layout + paper + tapes + stickers),
//            Layout (rearrange only), Tidy (neaten what's there).
//
// Positions are % of the page (x of width, y of height). A page is 3:4, so
// 1cqw (1% of width) = 0.75% of height.

import { uid } from './storage.js';

const H = (cqw) => cqw * 0.75;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// tiny seeded random, so a layout can be repeated in tests
export function makeRng(seed = Date.now()) {
  let a = seed >>> 0;
  const r = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (lo, hi) => lo + r() * (hi - lo);
  r.int = (lo, hi) => Math.floor(r.range(lo, hi + 1));
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.shuffle = (arr) => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return r;
}

// ---------- which slot family each item uses ----------
const FAMILY = { ticket: 'badge', label: 'badge', nametag: 'badge' };
const fam = (it) => FAMILY[it.type] || it.type;
const SOLID = new Set(['title', 'date', 'photo', 'note', 'quote', 'tag', 'ticket', 'label', 'nametag', 'mood']);
// lower number = holds its place, higher = gets nudged
const RANK = { title: 0, photo: 1, note: 2, quote: 2, ticket: 3, tag: 4, label: 4, nametag: 4, mood: 5, date: 5 };

// ---------- the 8 layouts ([x, y, width, tilt]) ----------
export const LAYOUTS = {
  classic: {
    title: [[6, 5, 58, -2]], date: [[70, 5, 24, 5]],
    photo: [[7, 21, 46, -3], [58, 54, 34, 5]],
    badge: [[58, 23, 36, 4], [60, 41, 30, -4], [8, 86, 30, 3]],
    note: [[6, 60, 52, -1], [58, 74, 36, 2]], quote: [[40, 48, 54, 2]], tag: [[62, 66, 30, 6]],
    mood: [[64, 88, 28, -4]], doodle: [[62, 40, 13, -6], [82, 42, 11, 10], [86, 64, 10, -8], [44, 90, 9, 6]],
  },
  photoRight: {
    title: [[7, 6, 84, -1]], date: [[8, 90, 24, -4]],
    photo: [[48, 22, 46, 4], [8, 62, 34, -4]],
    badge: [[6, 24, 38, -4], [10, 42, 30, 3], [54, 78, 32, -3]],
    note: [[6, 52, 40, -1], [50, 70, 42, 1]], quote: [[8, 72, 46, 2]], tag: [[60, 86, 28, -5]],
    mood: [[64, 90, 28, 4]], doodle: [[38, 20, 11, 8], [86, 74, 10, -8], [40, 52, 10, 6], [12, 82, 10, -4]],
  },
  bigPhoto: {
    title: [[6, 4, 66, -2]], date: [[70, 6, 24, 6]],
    photo: [[18, 16, 60, -2], [64, 60, 28, 7]],
    badge: [[60, 50, 34, 7], [6, 48, 28, -6], [40, 90, 26, 3]],
    note: [[6, 70, 46, -1], [54, 74, 40, 2]], quote: [[10, 66, 56, -2]], tag: [[66, 86, 28, -6]],
    mood: [[8, 90, 28, -3]], doodle: [[82, 22, 11, 10], [6, 30, 10, -8], [86, 44, 9, 6], [48, 92, 9, -6]],
  },
  pair: {
    title: [[6, 4, 62, -2]], date: [[70, 5, 24, 4]],
    photo: [[5, 17, 42, -6], [51, 21, 42, 5]],
    badge: [[60, 62, 34, 4], [8, 60, 30, -3], [62, 80, 30, -4]],
    note: [[6, 66, 52, -1], [8, 82, 44, 2]], quote: [[52, 70, 44, 3]], tag: [[60, 86, 30, 5]],
    mood: [[64, 90, 28, -4]], doodle: [[44, 14, 11, 8], [88, 58, 9, -6], [6, 54, 9, 10], [50, 92, 9, 4]],
  },
  diary: {
    title: [[6, 6, 52, -1]], date: [[64, 4, 26, 5]],
    photo: [[56, 14, 38, 4], [60, 58, 30, -5]],
    badge: [[58, 50, 36, -3], [60, 74, 32, 4], [8, 88, 28, -3]],
    note: [[6, 26, 48, -1], [6, 50, 48, 1], [6, 70, 48, -1]], quote: [[56, 66, 38, 3]], tag: [[60, 86, 30, -4]],
    mood: [[8, 90, 28, 3]], doodle: [[86, 44, 10, 8], [44, 88, 9, -6], [90, 88, 8, 6], [48, 20, 9, -10]],
  },
  collage: {
    title: [[8, 40, 84, -3]], date: [[70, 92, 24, 4]],
    photo: [[5, 5, 40, -6], [56, 52, 36, 6]],
    badge: [[50, 7, 40, 5], [54, 22, 34, -3], [8, 90, 28, -2]],
    note: [[6, 58, 46, 2], [52, 74, 42, -2]], quote: [[48, 24, 46, -3]], tag: [[10, 80, 32, 4]],
    mood: [[38, 90, 28, -5]], doodle: [[86, 36, 10, 8], [4, 52, 9, -8], [44, 6, 9, 6], [90, 70, 8, -6]],
  },
  ticketLed: {
    title: [[8, 28, 70, -2]], date: [[70, 4, 24, 5]],
    photo: [[52, 40, 42, 4], [8, 64, 32, -5]],
    badge: [[6, 5, 58, -3], [8, 84, 30, 3], [42, 86, 28, -3]],
    note: [[6, 44, 42, -1], [44, 76, 50, 2]], quote: [[8, 62, 40, -2]], tag: [[66, 84, 28, 5]],
    mood: [[70, 92, 26, -3]], doodle: [[80, 18, 12, 8], [40, 38, 9, -8], [88, 66, 9, 6], [30, 92, 9, 4]],
  },
  quoteLed: {
    title: [[8, 5, 70, -1]], date: [[70, 4, 24, 5]],
    photo: [[54, 40, 40, 5], [8, 72, 30, -4]],
    badge: [[56, 80, 32, -3], [8, 88, 30, 4], [60, 30, 30, 3]],
    note: [[6, 44, 44, -1], [40, 74, 44, 2]], quote: [[8, 20, 84, -2]], tag: [[10, 66, 36, -5]],
    mood: [[62, 90, 28, -4]], doodle: [[86, 18, 10, 8], [46, 40, 9, -8], [90, 70, 8, 6], [44, 92, 9, -4]],
  },
};
// second pages: lighter arrangements
export const LAYOUTS_P2 = {
  stack: {
    title: [[8, 6, 60, -2]], date: [[70, 4, 24, 5]],
    photo: [[52, 40, 42, 4], [8, 64, 36, -5]],
    badge: [[8, 84, 32, -3], [56, 84, 32, 3], [60, 22, 32, 4]],
    note: [[8, 8, 62, 1], [6, 40, 44, -1]], quote: [[48, 66, 46, -2]], tag: [[10, 56, 36, -4]],
    mood: [[64, 92, 26, -3]], doodle: [[80, 8, 12, 8], [44, 78, 10, -10], [84, 88, 10, 6], [90, 40, 8, -6]],
  },
  scatter: {
    title: [[10, 44, 80, -2]], date: [[70, 4, 24, 5]],
    photo: [[6, 6, 40, -5], [56, 58, 36, 6]],
    badge: [[52, 10, 40, 4], [8, 84, 32, -3], [56, 30, 34, -4]],
    note: [[6, 60, 46, 1], [50, 18, 44, -1]], quote: [[52, 84, 42, 2]], tag: [[10, 80, 34, 4]],
    mood: [[38, 92, 26, -4]], doodle: [[88, 46, 9, 8], [4, 50, 9, -8], [44, 6, 9, 6], [90, 74, 8, -6]],
  },
  column: {
    title: [[8, 6, 54, -1]], date: [[66, 4, 26, 4]],
    photo: [[56, 16, 38, 4], [58, 56, 32, -4]],
    badge: [[58, 48, 34, -3], [60, 78, 30, 3], [8, 88, 30, -3]],
    note: [[6, 24, 48, -1], [6, 52, 48, 1]], quote: [[6, 72, 48, -2]], tag: [[60, 88, 30, 4]],
    mood: [[64, 92, 26, -3]], doodle: [[86, 42, 9, 8], [46, 88, 9, -6], [48, 18, 9, -10], [90, 70, 8, 6]],
  },
};

export function chooseLayout({ hasTicket, hasQuote, theme, exclude, page2 = false }, rng) {
  const pool = page2 ? Object.keys(LAYOUTS_P2) : Object.keys(LAYOUTS);
  let names = pool.filter((n) => n !== exclude);
  if (!page2) {
    if (!hasTicket) names = names.filter((n) => n !== 'ticketLed');
    if (!hasQuote) names = names.filter((n) => n !== 'quoteLed');
    // a little nudge towards layouts that suit the theme
    if (theme === 'travel' && hasTicket && exclude !== 'ticketLed' && rng() < 0.35) return 'ticketLed';
    if (theme === 'feelings' && hasQuote && exclude !== 'quoteLed' && rng() < 0.35) return 'quoteLed';
  }
  return rng.pick(names.length ? names : pool);
}

// ---------- size estimates (% of page width / height) ----------
const lines = (text, perLine) => {
  const t = String(text || '');
  return t.split('\n').reduce((n, part) => n + Math.max(1, Math.ceil(part.length / Math.max(4, perLine))), 0);
};
export function estimateSize(it) {
  const p = it.props || {};
  const w = it.w;
  let h;
  switch (it.type) {
    case 'title': h = H(lines(p.text, w / 6.3) * 8.4 + 1.5); break;
    case 'note': h = H(lines(p.text, (w - 6.4) / 1.5) * 4.8 + 7.4); break;
    case 'quote': h = H(lines(p.text, (w - 6.4) / 1.7) * 4.2 + 5); break;
    case 'tag': h = H(lines(p.text, (w - 9.6) / 1.45) * 3.8 + 5.4); break;
    case 'label': h = H(lines(p.text, (w - 5.2) / 1.9) * 3.6 + 3.2); break;
    case 'photo': {
      const ratio = { tall: 1.25, square: 1, wide: 0.75 }[p.shape] || 1.25;
      h = H((w - 4.4) * ratio + 10.2);
      break;
    }
    case 'ticket': h = H(w * 0.52); break;
    case 'nametag': h = H(p.rel ? 15 : 12); break;
    case 'mood': h = H(10); break;
    case 'date': h = H(6.5); break;
    case 'tape': h = H(5.6); break;
    default: h = H(w); // doodles are square
  }
  return { w, h };
}

// ---------- untangle ----------
// sizeOf(item) -> {w, h} in %. Solid things never overlap (apart from a hair);
// tapes follow what they're stuck on; stickers find a free spot if covered.
export function untangle(items, sizeOf = estimateSize, rng = makeRng()) {
  const out = items.map((it) => ({ ...it }));
  const box = (it) => rbox(it, sizeOf(it));
  const solids = out.filter((it) => SOLID.has(it.type));
  const fit = (it) => {
    const s = sizeOf(it);
    it.x = clamp(it.x, 1.5, Math.max(1.5, 98.5 - s.w));
    it.y = clamp(it.y, 1.5, Math.max(1.5, 98.5 - s.h));
  };
  solids.forEach(fit);
  const GAP = 1.2;
  for (let pass = 0; pass < 120; pass++) {
    let moved = false;
    for (let i = 0; i < solids.length; i++) {
      for (let j = i + 1; j < solids.length; j++) {
        const a = solids[i];
        const b = solids[j];
        const A = box(a);
        const B = box(b);
        const ox = Math.min(A.r, B.r) - Math.max(A.l, B.l) + GAP;
        const oy = Math.min(A.b, B.b) - Math.max(A.t, B.t) + GAP;
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        const ra = RANK[a.type] ?? 4;
        const rb = RANK[b.type] ?? 4;
        const share = ra === rb ? 0.5 : ra < rb ? 0 : 1; // how much of the push `a` takes
        // push along the smaller overlap, page height is longer so prefer vertical a little
        if (oy * 1.15 < ox) {
          const dir = A.t + A.h / 2 < B.t + B.h / 2 ? -1 : 1;
          a.y += dir * oy * share;
          b.y -= dir * oy * (1 - share);
        } else {
          const dir = A.l + A.w / 2 < B.l + B.w / 2 ? -1 : 1;
          a.x += dir * ox * share;
          b.x -= dir * ox * (1 - share);
        }
        fit(a);
        fit(b);
      }
    }
    if (!moved) break;
  }

  // still tangled? move whatever still overlaps (small things first, then
  // quotes and notes, then photos; never the title) to the emptiest free spot
  solids
    .filter((it) => (RANK[it.type] ?? 4) >= 1)
    .sort((a, b) => (RANK[b.type] ?? 4) - (RANK[a.type] ?? 4))
    .forEach((it) => {
      const others = () => solids.filter((o) => o !== it).map(box);
      const B = box(it);
      const now = others().reduce((sum, o) => sum + overlapArea(B, o), 0);
      if (now <= 6) return;
      const s = sizeOf(it);
      const spot = freeSpot({ w: B.w, h: B.h }, others(), rng);
      if (!spot) return;
      const cand = { ...it, x: spot.x + (B.w - s.w) / 2, y: spot.y + (B.h - s.h) / 2 };
      const after = others().reduce((sum, o) => sum + overlapArea(box(cand), o), 0);
      if (after < now) Object.assign(it, { x: cand.x, y: cand.y });
    });

  // stickers: move to a free spot if they sit on top of something solid
  const solidBoxes = () => solids.map(box);
  out.filter((it) => it.type === 'doodle').forEach((d) => {
    const D = box(d);
    const covered = solidBoxes().reduce((sum, S) => sum + overlapArea(D, S), 0);
    if (covered > D.w * D.h * 0.25) {
      const spot = freeSpot(sizeOf(d), [...solidBoxes(), ...out.filter((o) => o.type === 'doodle' && o !== d).map(box)], rng);
      if (spot) Object.assign(d, spot);
    } else fit(d);
  });

  // tapes stay stuck to their photo or note
  out.filter((it) => it.type === 'tape').forEach((t) => {
    const target = out.find((o) => o.id === t.props?.on);
    if (target) stickTape(t, target, sizeOf, rng);
    else fit(t);
  });
  return out;
}

// box around an item after its tilt (it turns around its centre).
// widths are % of page width, heights % of page height (3:4 page).
export function rbox(it, s) {
  const a = (Math.abs(it.rot || 0) * Math.PI) / 180;
  const hw = s.h / 0.75; // height in width units
  const W = s.w * Math.cos(a) + hw * Math.sin(a);
  const Hh = (s.w * Math.sin(a) + hw * Math.cos(a)) * 0.75;
  const cx = it.x + s.w / 2;
  const cy = it.y + s.h / 2;
  return { l: cx - W / 2, t: cy - Hh / 2, r: cx + W / 2, b: cy + Hh / 2, w: W, h: Hh };
}

function overlapArea(A, B) {
  const w = Math.min(A.r, B.r) - Math.max(A.l, B.l);
  const h = Math.min(A.b, B.b) - Math.max(A.t, B.t);
  return w > 0 && h > 0 ? w * h : 0;
}

export function freeSpot(size, boxes, rng) {
  const cands = [];
  for (let x = 2; x <= 98 - size.w; x += 3) {
    for (let y = 2; y <= 98 - size.h; y += 3) {
      const B = { l: x, t: y, r: x + size.w, b: y + size.h };
      const cost = boxes.reduce((s, o) => s + overlapArea(B, o), 0);
      cands.push({ x, y, cost });
    }
  }
  if (!cands.length) return null;
  cands.sort((a, b) => a.cost - b.cost);
  const best = cands.filter((c) => c.cost <= cands[0].cost + 1).slice(0, 12);
  const c = rng.pick(best);
  return { x: c.x, y: c.y };
}

function stickTape(t, target, sizeOf, rng) {
  const s = sizeOf(target);
  t.w = clamp(t.w, 14, Math.max(16, s.w * 0.7));
  const side = t.props?.side || 'top';
  if (side === 'corner') {
    t.x = target.x + s.w - t.w * 0.6;
    t.y = target.y - 1.5;
    t.rot = 35 + rng.range(-6, 6);
  } else {
    t.x = target.x + s.w / 2 - t.w / 2 + rng.range(-3, 3);
    t.y = target.y - 2.2;
    t.rot = (target.rot || 0) + rng.range(-8, 8);
  }
  t.z = Math.max(t.z || 1, (target.z || 1) + 1);
}

// ---------- place items into a layout ----------
export function arrange(items, layoutName, rng, page2 = false) {
  const L = (page2 ? LAYOUTS_P2 : LAYOUTS)[layoutName] || LAYOUTS.classic;
  const used = {};
  const placed = items.map((it) => {
    if (it.type === 'tape' && it.props?.on) return { ...it };
    const f = fam(it);
    const slots = L[f];
    const n = used[f] || 0;
    used[f] = n + 1;
    if (!slots || n >= slots.length) return { ...it, spare: true };
    const [x, y, w, rot] = slots[n];
    const jw = f === 'doodle' ? rng.range(0.85, 1.2) : rng.range(0.94, 1.06);
    return {
      ...it,
      x: x + rng.range(-2, 2),
      y: y + rng.range(-1.5, 1.5),
      w: Math.round(w * jw * 10) / 10,
      rot: rot + rng.range(-3, 3),
    };
  });
  // anything without a slot: drop it into the emptiest spot
  const boxes = () =>
    placed.filter((p) => !p.spare && p.type !== 'tape').map((p) => {
      return rbox(p, estimateSize(p));
    });
  placed.forEach((p) => {
    if (!p.spare) return;
    delete p.spare;
    if (p.type === 'tape') return;
    const spot = freeSpot(estimateSize(p), boxes(), rng);
    if (spot) Object.assign(p, spot, { rot: rng.range(-6, 6) });
  });
  return untangle(placed, estimateSize, rng);
}

// ---------- papers, tapes, stickers ----------
export const PAPERS_BY_THEME = {
  everyday: ['grid', 'dots', 'graph', 'notebook', 'plain', 'receipt'],
  travel: ['dots', 'kraft', 'airmail', 'graph', 'plain'],
  feelings: ['lined', 'notebook', 'plain', 'kraft', 'dots'],
};
export const TAPE_PATTERNS = ['stripes', 'dots', 'grid', 'plain', 'check', 'pin'];
export const DECOR = ['star', 'flower', 'burst', 'arrow', 'heart', 'leaf', 'sparkle', 'stamp', 'ring', 'plant', 'note', 'envelope', 'camera', 'film'];

export function randomPaper(theme, rng, current) {
  const list = PAPERS_BY_THEME[theme] || PAPERS_BY_THEME.everyday;
  let texture = rng.pick(list);
  if (current && texture === current.texture && list.length > 1) texture = rng.pick(list.filter((t) => t !== current.texture));
  return { texture, tone: rng.int(0, 4) };
}

export function decorKinds(relevant, rng, count) {
  const list = [...new Set([...relevant, ...rng.shuffle(DECOR)])];
  return list.slice(0, count);
}

const newTape = (on, rng, side = 'top') => ({
  id: uid(),
  type: 'tape',
  x: 0, y: 0, w: rng.range(20, 30), rot: 0, z: 6,
  props: { pattern: rng.pick(TAPE_PATTERNS), color: rng.int(0, 4), on, side },
});

// ---------- the three editor tools ----------

// Layout: same things, new arrangement
export function relayout(page, ctx, rng = makeRng()) {
  const hasTicket = page.items.some((i) => i.type === 'ticket');
  const hasQuote = page.items.some((i) => i.type === 'quote');
  const page2 = ctx.pageIndex > 0;
  const layout = chooseLayout({ hasTicket, hasQuote, theme: ctx.theme, exclude: page.layout, page2 }, rng);
  const items = linkTapes(page.items);
  return { ...page, layout, items: arrange(items, layout, rng, page2) };
}

// Surprise me: new layout + paper + tapes + stickers. Words and photos stay.
export function surprise(page, ctx, rng = makeRng()) {
  const keep = page.items.filter((i) => i.type !== 'doodle' && i.type !== 'tape');
  const holders = keep.filter((i) => i.type === 'photo' || (i.type === 'note' && rng() < 0.4));
  const tapes = holders.map((h) => newTape(h.id, rng, rng() < 0.3 ? 'corner' : 'top'));
  const oldDoodles = page.items.filter((i) => i.type === 'doodle').length;
  const kinds = decorKinds(rng.shuffle(ctx.doodles || []), rng, clamp(oldDoodles + rng.int(-1, 1), 3, 5));
  const doodles = kinds.map((kind) => ({ id: uid(), type: 'doodle', x: 0, y: 0, w: 11, rot: 0, z: 4, props: { kind } }));
  // empty photo frames get a different relevant picture
  const scenes = ctx.scenes || [];
  let si = rng.int(0, Math.max(0, scenes.length - 1));
  const refreshed = keep.map((i) => {
    if (i.type !== 'photo' || i.props?.src || !scenes.length) return i;
    let art = scenes[si % scenes.length];
    si++;
    if (art === i.props?.art && scenes.length > 1) art = scenes[si++ % scenes.length];
    return { ...i, props: { ...i.props, art } };
  });
  const base = { ...page, paper: randomPaper(ctx.theme, rng, page.paper), items: [...refreshed, ...doodles, ...tapes] };
  return relayout(base, ctx, rng);
}

// how many solid things still overlap (more than a sliver)
export function overlapCount(items, sizeOf = estimateSize) {
  const solids = items.filter((i) => SOLID.has(i.type)).map((i) => rbox(i, sizeOf(i)));
  let n = 0;
  for (let i = 0; i < solids.length; i++)
    for (let j = i + 1; j < solids.length; j++) if (overlapArea(solids[i], solids[j]) > 6) n++;
  return n;
}

// Tidy: keep the arrangement, untangle it with real measured sizes
export function tidy(page, sizeOf, rng = makeRng()) {
  return { ...page, items: untangle(linkTapes(page.items, sizeOf), sizeOf, rng) };
}

// older tapes don't know what they're stuck on: link each to whatever it sits on
function linkTapes(items, sizeOf = estimateSize) {
  return items.map((t) => {
    if (t.type !== 'tape' || t.props?.on) return t;
    const T = { l: t.x, t: t.y, r: t.x + t.w, b: t.y + H(5.6) };
    let best = null;
    let bestArea = 0;
    items.forEach((o) => {
      if (o.type !== 'photo' && o.type !== 'note' && o.type !== 'quote') return;
      const s = sizeOf(o);
      const a = overlapArea(T, { l: o.x, t: o.y - 3, r: o.x + s.w, b: o.y + s.h });
      if (a > bestArea) {
        bestArea = a;
        best = o;
      }
    });
    return best ? { ...t, props: { ...t.props, on: best.id } } : t;
  });
}
