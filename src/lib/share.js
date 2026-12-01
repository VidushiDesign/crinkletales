// SHARE A MEMORY AS AN IMAGE
// Builds a picture of each page on dotted vanilla paper, right in the
// browser (nothing is uploaded), then hands it to the phone's share sheet
// (WhatsApp, Instagram...). Where sharing isn't available, it downloads.

import { toBlob } from 'html-to-image';

export const FORMATS = {
  story: { label: 'Story', ratio: '9:16', w: 540, h: 960 }, // 1080 x 1920 at 2x
  post: { label: 'Post', ratio: '4:5', w: 540, h: 675 }, // 1080 x 1350 at 2x
};
export const SITE = 'vidushidesign.github.io/crinkletales';

// sourceNodes: the page elements on screen (cloned, never moved).
export async function renderShareImages(sourceNodes, { format = 'story' } = {}) {
  const f = FORMATS[format];
  const host = document.createElement('div');
  host.className = 'share-host';
  document.body.appendChild(host);
  const blobs = [];
  try {
    if (document.fonts?.ready) await document.fonts.ready;
    for (let i = 0; i < sourceNodes.length; i++) {
      const frame = document.createElement('div');
      frame.className = `share-frame share-${format}`;
      frame.style.width = `${f.w}px`;
      frame.style.height = `${f.h}px`;


      const holder = document.createElement('div');
      holder.className = 'share-page';
      const clone = sourceNodes[i].cloneNode(true);
      clone.querySelectorAll('.sel-box, .sel-handle').forEach((n) => n.remove());
      holder.appendChild(clone);

      const mark = document.createElement('div');
      mark.className = 'share-mark';
      mark.innerHTML = `<span class="share-mark-name">made with crinkle<b>tales</b></span><span class="share-mark-url">${SITE}</span>`;
      if (sourceNodes.length > 1) {
        const n = document.createElement('span');
        n.className = 'share-count';
        n.textContent = `${i + 1} / ${sourceNodes.length}`;
        mark.appendChild(n);
      }

      frame.append(holder, mark);
      host.appendChild(frame);

      // let images inside the clone finish decoding
      await Promise.all(
        [...frame.querySelectorAll('img')].map((img) => (img.decode ? img.decode().catch(() => {}) : null)),
      );
      const blob = await toBlob(frame, { pixelRatio: 2, cacheBust: false, backgroundColor: '#FFF4D9' });
      if (blob) blobs.push(blob);
      frame.remove();
    }
  } finally {
    host.remove();
  }
  return blobs;
}

export function toFiles(blobs, slug = 'memory') {
  const safe = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'memory';
  return blobs.map((b, i) => new File([b], `crinkletales-${safe}${blobs.length > 1 ? `-${i + 1}` : ''}.png`, { type: 'image/png' }));
}

export function canShareFiles(files) {
  try {
    return !!(navigator.canShare && navigator.share && navigator.canShare({ files }));
  } catch {
    return false;
  }
}

// Must be called from a tap. Returns 'shared' | 'cancelled' | 'failed'.
export async function shareFiles(files, title) {
  try {
    await navigator.share({ files, title, text: `made with Crinkletales · ${SITE}` });
    return 'shared';
  } catch (e) {
    return e && e.name === 'AbortError' ? 'cancelled' : 'failed';
  }
}

export function downloadFiles(files) {
  files.forEach((file, i) => {
    setTimeout(() => {
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, i * 350);
  });
}
