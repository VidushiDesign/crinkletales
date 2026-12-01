// Share a memory: pick Story or Post, see the images, then share or save.
import { useEffect, useRef, useState } from 'react';
import { Share2, Download, Loader2 } from 'lucide-react';
import { Sheet, Press, Chip } from './ui.jsx';
import { FORMATS, renderShareImages, toFiles, canShareFiles, shareFiles, downloadFiles } from '../lib/share.js';
import { sound } from '../lib/sound.js';
import { track } from '../lib/track.js';

export default function ShareSheet({ open, onClose, entry, getNodes }) {
  const [format, setFormat] = useState('story');
  const [state, setState] = useState('idle'); // idle | making | ready | error
  const [files, setFiles] = useState([]);
  const [urls, setUrls] = useState([]);
  const [note, setNote] = useState('');
  const run = useRef(0);

  useEffect(() => {
    if (!open) return;
    const id = ++run.current;
    setState('making');
    setNote('');
    sound.snip();
    renderShareImages(getNodes(), { format })
      .then((blobs) => {
        if (id !== run.current) return;
        if (!blobs.length) throw new Error('empty');
        const f = toFiles(blobs, entry.title);
        setFiles(f);
        setUrls((old) => {
          old.forEach((u) => URL.revokeObjectURL(u));
          return f.map((x) => URL.createObjectURL(x));
        });
        setState('ready');
        sound.paper();
      })
      .catch(() => id === run.current && setState('error'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, format]);

  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  const nativeShare = state === 'ready' && canShareFiles(files);

  return (
    <Sheet open={open} onClose={onClose} title="Share this memory">
      <div className="chip-row">
        {Object.entries(FORMATS).map(([id, f]) => (
          <Chip key={id} active={format === id} onClick={() => setFormat(id)}>
            <span className={`shape-icon ${id === 'story' ? 'shape-story' : 'shape-tall'}`} aria-hidden="true" /> {f.label}{' '}
            <small>{f.ratio}</small>
          </Chip>
        ))}
      </div>

      <div className={`share-previews share-previews-${format}`} aria-live="polite" data-clarity-mask="true">
        {state === 'making' ? (
          <div className="share-making">
            <Loader2 aria-hidden="true" className="spin" /> cutting your page out…
          </div>
        ) : null}
        {state === 'error' ? (
          <p className="field-error" role="alert">
            Couldn’t make the image. Try again, or take a screenshot instead.
          </p>
        ) : null}
        {state === 'ready'
          ? urls.map((u, i) => <img key={u} src={u} alt={`Page ${i + 1} as an image`} className="share-preview" />)
          : null}
      </div>

      {note ? <p className="muted small">{note}</p> : null}

      <div className="cta-row">
        {nativeShare ? (
          <Press
            variant="primary"
            sfx="page"
            onClick={async () => {
              const r = await shareFiles(files, entry.title);
              track('memory_shared', { format, pages: files.length, result: r });
              if (r === 'failed') setNote('Sharing didn’t open. Use Save images instead.');
            }}
          >
            <Share2 aria-hidden="true" /> Share
          </Press>
        ) : null}
        <Press
          variant={nativeShare ? 'default' : 'primary'}
          disabled={state !== 'ready'}
          onClick={() => {
            downloadFiles(files);
            track('memory_saved_image', { format, pages: files.length });
            setNote(
              nativeShare
                ? 'Saved. You’ll find it in your downloads.'
                : 'Saved to your downloads. Post it to WhatsApp or Instagram from there.',
            );
          }}
        >
          <Download aria-hidden="true" /> Save {files.length > 1 ? 'images' : 'image'}
        </Press>
      </div>
    </Sheet>
  );
}
