// CROP A PHOTO inside its frame.
// Drag to move the picture, zoom with the slider (or pinch / scroll),
// and pick the frame shape. Nothing is cut: the full photo is kept and
// we only store which part shows, so it can be re-cropped any time.

import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, ImagePlus } from 'lucide-react';
import { Sheet, Press, Chip } from './ui.jsx';
import { PhotoView, PHOTO_SHAPES } from './Page.jsx';
import { sound } from '../lib/sound.js';

const DEFAULT = { x: 50, y: 50, zoom: 1 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SHAPE_LABELS = { tall: 'Tall', square: 'Square', wide: 'Wide' };

export default function CropSheet({ item, onClose, onSave, onChangePhoto }) {
  const open = !!item;
  const [crop, setCrop] = useState(DEFAULT);
  const [shape, setShape] = useState('tall');
  const winRef = useRef(null);
  const pointers = useRef(new Map());
  const start = useRef(null);

  useEffect(() => {
    if (item) {
      setCrop({ ...DEFAULT, ...(item.props.crop || {}) });
      setShape(item.props.shape || 'tall');
    }
  }, [item]);

  const begin = () => {
    const pts = [...pointers.current.values()];
    start.current = {
      crop,
      pts,
      dist: pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0,
    };
  };

  const onDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    begin();
  };
  const onMove = (e) => {
    if (!pointers.current.has(e.pointerId) || !start.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const rect = winRef.current.getBoundingClientRect();
    const s = start.current;
    if (pts.length > 1 && s.dist) {
      // pinch to zoom
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      setCrop((c) => ({ ...c, zoom: clamp(s.crop.zoom * (d / s.dist), 1, 3) }));
      return;
    }
    // drag to move: dragging the photo right reveals more of its left side
    const dx = pts[0].x - s.pts[0].x;
    const dy = pts[0].y - s.pts[0].y;
    const k = 140 / s.crop.zoom;
    setCrop((c) => ({
      ...c,
      x: clamp(s.crop.x - (dx / rect.width) * k, 0, 100),
      y: clamp(s.crop.y - (dy / rect.height) * k, 0, 100),
    }));
  };
  const onUp = (e) => {
    pointers.current.delete(e.pointerId);
    begin();
  };
  const onWheel = (e) => {
    e.preventDefault();
    setCrop((c) => ({ ...c, zoom: clamp(c.zoom - e.deltaY * 0.002, 1, 3) }));
  };

  // wheel needs a non-passive listener to stop the page scrolling
  useEffect(() => {
    const el = winRef.current;
    if (!el) return;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  });

  if (!item) return null;

  return (
    <Sheet open={open} onClose={onClose} title="Crop photo">
      <div className="crop-stage">
        <div
          ref={winRef}
          className="crop-window"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          data-clarity-mask="true"
          aria-label="Drag to move the photo"
        >
          <PhotoView src={item.props.src} crop={crop} shape={shape} />
          <span className="crop-grid" aria-hidden="true" />
        </div>
      </div>
      <p className="muted small center">Drag to move · pinch or slide to zoom</p>

      <label className="crop-zoom">
        <span className="eyebrow">zoom</span>
        <input
          type="range"
          min="1"
          max="3"
          step="0.01"
          value={crop.zoom}
          onChange={(e) => setCrop((c) => ({ ...c, zoom: Number(e.target.value) }))}
          aria-label="Zoom"
        />
      </label>

      <p className="eyebrow">frame shape</p>
      <div className="chip-row">
        {Object.keys(PHOTO_SHAPES).map((s) => (
          <Chip key={s} active={shape === s} onClick={() => setShape(s)}>
            <span className={`shape-icon shape-${s}`} aria-hidden="true" /> {SHAPE_LABELS[s]}
          </Chip>
        ))}
      </div>

      <div className="cta-row">
        <Press
          variant="primary"
          sfx="slide"
          onClick={() => {
            onSave({ crop, shape });
          }}
        >
          <Check aria-hidden="true" /> Done
        </Press>
        <Press
          variant="ghost"
          onClick={() => {
            sound.paper();
            setCrop(DEFAULT);
          }}
        >
          <RotateCcw aria-hidden="true" /> Reset
        </Press>
        <Press variant="ghost" onClick={onChangePhoto}>
          <ImagePlus aria-hidden="true" /> Change photo
        </Press>
      </div>
    </Sheet>
  );
}
