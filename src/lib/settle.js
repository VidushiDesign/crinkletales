// SETTLE: a page's layout is planned with estimated sizes, but real fonts
// and wrapping decide the true sizes. Right after a new page is drawn, we
// measure every item and untangle the page once, then mark it settled.

import { useEffect } from 'react';
import { estimateSize, tidy, makeRng, overlapCount } from './remix.js';

// sizes of each item on a drawn page, in % of the page
export function measureSizes(pageEl) {
  const W = pageEl.clientWidth || 1;
  const Hh = pageEl.clientHeight || 1;
  const sizes = {};
  pageEl.querySelectorAll('.pi[data-id]').forEach((el) => {
    sizes[el.dataset.id] = { w: (el.offsetWidth / W) * 100, h: (el.offsetHeight / Hh) * 100 };
  });
  return (it) => sizes[it.id] || estimateSize(it);
}

const afterPaint = () =>
  (document.fonts?.ready || Promise.resolve()).then(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );

// settle any page marked settled:false. getNode(i) returns that page's element.
export function useSettle(entry, save, getNode) {
  useEffect(() => {
    if (!entry?.pages?.some((p) => p.settled === false)) return;
    let live = true;
    afterPaint().then(() => {
      if (!live) return;
      let changed = false;
      const pages = entry.pages.map((p, i) => {
        if (p.settled !== false) return p;
        const el = getNode(i);
        if (!el) return p;
        changed = true;
        const measured = measureSizes(el);
        const scale = {}; // photos we shrank, by id (DOM still shows the old size)
        const sizeOf = (it) => {
          const m = measured(it);
          const k = scale[it.id] || 1;
          return { w: m.w * k, h: m.h * k };
        };
        const rng = makeRng(p.id.length * 97 + i);
        let next = tidy(p, sizeOf, rng);
        // too much for one page? drop the extra keyword labels, last first
        while (overlapCount(next.items, sizeOf) > 0) {
          const kws = next.items.filter((it) => it.type === 'label' && it.props?.kw);
          if (!kws.length) break;
          const drop = kws[kws.length - 1].id;
          next = tidy({ ...next, items: next.items.filter((it) => it.id !== drop) }, sizeOf, rng);
        }
        // still too full: shrink the biggest photo a little (twice at most)
        for (let k = 0; k < 2 && overlapCount(next.items, sizeOf) > 0; k++) {
          const big = next.items.filter((it) => it.type === 'photo' && it.w > 36).sort((a, b) => b.w - a.w)[0];
          if (!big) break;
          scale[big.id] = (scale[big.id] || 1) * 0.84;
          next = tidy({ ...next, items: next.items.map((it) => (it.id === big.id ? { ...it, w: it.w * 0.84 } : it)) }, sizeOf, rng);
        }
        return { ...next, settled: true };
      });
      if (changed) save({ ...entry, pages });
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry]);
}
