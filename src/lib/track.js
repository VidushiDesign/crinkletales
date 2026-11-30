// BEHAVIOUR ANALYTICS
// We learn what people do (taps, scrolls, where they get stuck), never
// what they write. Two layers keep journal text private:
//   1. Clarity project set to Strict masking (all text hidden), and
//   2. data-clarity-mask="true" on every element that shows someone's
//      words, names, songs or photos, so they stay hidden even if the
//      project setting is ever changed.

// Microsoft Clarity project ID (Clarity > Settings > Setup). Empty = off.
export const CLARITY_ID = '';

// Only record on the real site, never in local tests or previews.
const LIVE_HOST = 'vidushidesign.github.io';

export function loadAnalytics() {
  try {
    if (!CLARITY_ID || window.location.hostname !== LIVE_HOST || window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  } catch {
    /* analytics must never break the app */
  }
}

// Named moments (entry made, page skipped, style switched...) show up as
// "Smart events" in Clarity, so recordings can be filtered by them.
// Only the event name and small labels are sent, never text.
export function track(name, props = {}) {
  try {
    if (window.clarity) {
      window.clarity('event', name);
      Object.entries(props).forEach(([k, v]) => {
        if (typeof v === 'string' || typeof v === 'number') window.clarity('set', k, String(v));
      });
    }
    if (import.meta.env.DEV) console.debug('[track]', name, props);
  } catch {
    /* analytics must never break the app */
  }
}
