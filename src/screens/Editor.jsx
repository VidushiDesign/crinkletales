// THE EDITOR: a FigJam-style canvas, but only inside the journal page.
// Select, drag, rotate, resize, layer, delete. Changes autosave.

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, Undo2, Redo2, Volume2, VolumeX, Check, Sticker, PenLine, ImagePlus,
  StickyNote, Palette, Pencil, BringToFront, SendToBack, Copy, Trash2, Plus, Music, Crop, ChevronDown, ChevronLeft, ChevronRight, Wand2, Sparkles, Shuffle, LayoutGrid, X,
  RotateCw, MoveDiagonal2, Smile, CloudCheck,
} from 'lucide-react';
import CropSheet from '../components/CropSheet.jsx';
import { SongSheet } from '../components/MusicCassette.jsx';
import { embedUrl, bgMusic, songName } from '../lib/music.js';
import Page, { PAPER_TONES, PAPER_TEXTURES } from '../components/Page.jsx';
import Doodle, { DOODLE_KINDS, MoodFace } from '../components/Doodle.jsx';
import { Press, Sheet, Chip, Confirm } from '../components/ui.jsx';
import { sound, itemSound } from '../lib/sound.js';
import { uid } from '../lib/storage.js';
import { dateLabel, detect, doodlesFor, MOOD_LABEL } from '../lib/generate.js';
import { MOOD_EMOJI } from '../components/Page.jsx';
import { scenesFor } from '../lib/art.js';
import { surprise, relayout, tidy, makeRng, TAPE_PATTERNS } from '../lib/remix.js';
import { measureSizes, useSettle } from '../lib/settle.js';
import { fileToSmallDataUrl } from '../lib/image.js';
import { track } from '../lib/track.js';

const TEXT_TYPES = ['title', 'note', 'quote', 'tag', 'label', 'nametag', 'date', 'ticket'];
const FONT_TYPES = ['title', 'note', 'quote', 'tag', 'label'];
const FONTS = [
  { id: 'hand', label: 'handwritten' },
  { id: 'type', label: 'typewriter' },
  { id: 'label', label: 'LABEL' },
  { id: 'big', label: 'BIG' },
];
const SIZES = [
  { id: 0.8, label: 'S' },
  { id: 1, label: 'M' },
  { id: 1.15, label: 'L' },
  { id: 1.3, label: 'XL' },
];
const RELS = ['Mom', 'Dad', 'Friend', 'Bestie', 'Sister', 'Brother', 'Partner', 'Colleague', 'Me'];
const MOOD_ICONS = ['sun', 'leaf', 'sparkle', 'flower', 'star', 'heart', 'moon', 'cloud', 'rain', 'cup', 'face'];
// "bits and pieces": shown as they'll look on the page
const BITS = [
  { type: 'nametag', props: { name: 'Someone', rel: 'friend' }, w: 32, label: 'name tag', edit: true },
  { type: 'label', props: { text: 'a place' }, w: 34, label: 'label', edit: true },
  { type: 'tag', props: { text: 'a wish' }, w: 30, label: 'wish tag', edit: true },
  { type: 'quote', props: { text: 'a line to keep' }, w: 50, label: 'quote strip', edit: true },
  { type: 'ticket', props: { from: 'Here', to: 'There' }, w: 38, label: 'ticket', edit: true },
  { type: 'date', props: {}, w: 24, label: 'date stamp' },
  { type: 'mood', props: {}, w: 30, label: 'mood' },
  { type: 'photo', props: { src: null, art: 'home' }, w: 40, label: 'photo slot' },
];

// a roll of washi tape (lucide has no tape icon)
function TapeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="9" cy="11" r="6" />
      <circle cx="9" cy="11" r="2" />
      <path d="M15 11v8h6l-1.5-2L21 15h-6" />
    </svg>
  );
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

function textOf(it) {
  const p = it.props || {};
  if (it.type === 'nametag') return p.name || '';
  if (it.type === 'ticket') return `${p.from || ''} to ${p.to || ''}`;
  return p.text || '';
}
function withText(it, text) {
  if (it.type === 'nametag') return { ...it.props, name: text };
  if (it.type === 'ticket') {
    const [from, to] = text.split(/\s+to\s+/i);
    return { ...it.props, from: (from || '').trim(), to: (to || '').trim() };
  }
  return { ...it.props, text };
}

export default function Editor({ entry: initial, onSave, onDone, soundOn, setSoundOn }) {
  const [entry, setEntry] = useState(initial);
  const [pi, setPi] = useState(0);
  const [sel, setSel] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [editing, setEditing] = useState(null); // { id, text, font }
  const [cropId, setCropId] = useState(null);
  const [hint, setHint] = useState(true); // stays until they move or edit something
  const [paperAll, setPaperAll] = useState(true);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const clip = useRef(null);
  const [remix, setRemix] = useState(false);
  const [moving, setMoving] = useState(false);
  const moveT = useRef(null);
  const past = useRef([]);
  const future = useRef([]);
  const [, force] = useState(0);
  const entryRef = useRef(entry);
  const pageRef = useRef(null);
  const drag = useRef(null);
  const lastTap = useRef({ id: null, t: 0 });
  const fileRef = useRef(null);
  const photoTarget = useRef(null);

  entryRef.current = entry;
  const page = entry.pages[pi];
  const skin = entry.style;
  const selected = page.items.find((i) => i.id === sel) || null;

  // 'Saved' status after every change
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setSavedFlash(true);
    const t = setTimeout(() => setSavedFlash(false), 1600);
    return () => clearTimeout(t);
  }, [entry.updatedAt]);

  // this memory's song: background music steps aside while it's here
  const songSrc = embedUrl(entry.music);
  useEffect(() => {
    if (!songSrc) return;
    bgMusic.duck();
    return () => bgMusic.unduck();
  }, [songSrc]);
  // thin song strip: tap to open Spotify's player under it. Once opened the
  // player stays loaded (just folded away), so the song keeps playing.
  const [songOpen, setSongOpen] = useState(false);
  const [songMounted, setSongMounted] = useState(false);
  const [songTitle, setSongTitle] = useState(null);
  useEffect(() => {
    setSongOpen(false);
    setSongMounted(false);
    setSongTitle(entry.music?.title || null);
    if (!songSrc) return;
    let live = true;
    songName(entry.music).then((t) => live && t && setSongTitle(t));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songSrc]);

  // ---- history ----
  const commit = useCallback(
    (next, before = entryRef.current) => {
      past.current.push(before);
      if (past.current.length > 60) past.current.shift();
      future.current = [];
      const stamped = { ...next, updatedAt: Date.now() };
      setEntry(stamped);
      onSave(stamped);
      force((n) => n + 1);
    },
    [onSave],
  );
  const undo = () => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current.push(entryRef.current);
    setEntry(prev);
    onSave(prev);
    setSel(null);
    sound.paper();
    force((n) => n + 1);
  };
  const redo = () => {
    const nxt = future.current.pop();
    if (!nxt) return;
    past.current.push(entryRef.current);
    setEntry(nxt);
    onSave(nxt);
    sound.paper();
    force((n) => n + 1);
  };

  const mapItems = (e, fn) => ({
    ...e,
    pages: e.pages.map((p, i) => (i === pi ? { ...p, items: fn(p.items) } : p)),
  });
  const patchItem = (e, id, patch) => mapItems(e, (items) => items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const maxZ = () => Math.max(1, ...page.items.map((i) => i.z || 1));

  // ---- drag / rotate / resize ----
  useEffect(() => {
    const move = (ev) => {
      const d = drag.current;
      if (!d) return;
      const dxPx = ev.clientX - d.sx;
      const dyPx = ev.clientY - d.sy;
      if (Math.abs(dxPx) + Math.abs(dyPx) > 3) d.moved = true;
      if (!d.moved) return;
      ev.preventDefault();
      let patch;
      if (d.mode === 'move') {
        patch = {
          x: clamp(d.orig.x + (dxPx / d.rect.width) * 100, -10, 98),
          y: clamp(d.orig.y + (dyPx / d.rect.height) * 100, -6, 98),
        };
      } else if (d.mode === 'rotate') {
        const a = (Math.atan2(ev.clientY - d.cy, ev.clientX - d.cx) * 180) / Math.PI;
        let rot = d.orig.rot + (a - d.a0);
        rot = ((rot + 540) % 360) - 180;
        if (Math.abs(rot) < 3) rot = 0;
        const notch = Math.round(rot / 10);
        if (notch !== d.notch) {
          d.notch = notch;
          sound.tick();
        }
        patch = { rot: Math.round(rot) };
      } else {
        const dist = Math.hypot(ev.clientX - d.cx, ev.clientY - d.cy);
        const w = clamp(d.orig.w * (dist / d.d0), 6, 96);
        patch = { w, x: d.orig.x - (w - d.orig.w) / 2 };
      }
      // one update per frame keeps dragging smooth on desktop
      d.patch = patch;
      if (!d.raf) {
        d.raf = requestAnimationFrame(() => {
          d.raf = 0;
          setEntry((e) => patchItem(e, d.id, d.patch));
        });
      }
    };
    const up = () => {
      const d = drag.current;
      drag.current = null;
      if (d?.raf) cancelAnimationFrame(d.raf);
      if (d && d.moved) {
        setHint(false);
        commit(d.patch ? patchItem(entryRef.current, d.id, d.patch) : entryRef.current, d.before);
        if (d.mode === 'move') itemSound.drop(d.type);
        else if (d.mode === 'scale') sound.stretch();
        else sound.tick();
        track('editor_' + d.mode);
      }
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [commit, pi]);

  const startDrag = (ev, it, mode) => {
    ev.stopPropagation();
    const rect = pageRef.current.getBoundingClientRect();
    const el = pageRef.current.querySelector(`[data-id="${it.id}"]`);
    const r = el ? el.getBoundingClientRect() : rect;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    drag.current = {
      mode,
      id: it.id,
      type: it.type,
      notch: Math.round((it.rot || 0) / 10),
      sx: ev.clientX,
      sy: ev.clientY,
      rect,
      cx,
      cy,
      a0: (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI,
      d0: Math.max(10, Math.hypot(ev.clientX - cx, ev.clientY - cy)),
      orig: { x: it.x, y: it.y, rot: it.rot || 0, w: it.w },
      before: entryRef.current,
      moved: false,
    };
  };

  const onItemPointerDown = (ev, it) => {
    if (ev.button && ev.button !== 0) return;
    const now = Date.now();
    if (lastTap.current.id === it.id && now - lastTap.current.t < 320) {
      if (TEXT_TYPES.includes(it.type)) {
        lastTap.current = { id: null, t: 0 };
        openEdit(it);
        return;
      }
      if (it.type === 'photo') {
        lastTap.current = { id: null, t: 0 };
        setSel(it.id);
        if (it.props?.src) setCropId(it.id);
        else pickPhoto(it);
        return;
      }
      if (it.type === 'mood') {
        lastTap.current = { id: null, t: 0 };
        setSel(it.id);
        setSheet('mood');
        return;
      }
    }
    lastTap.current = { id: it.id, t: now };
    itemSound.pick(it.type);
    setSel(it.id);
    setHint(false);
    startDrag(ev, it, 'move');
  };

  // ---- actions ----
  const addItem = (type, props, w, extra = {}) => {
    const it = {
      id: uid(),
      type,
      x: clamp(50 - w / 2 + rand(-8, 8), 2, 90),
      y: clamp(38 + rand(-10, 10), 2, 88),
      w,
      rot: Math.round(rand(-8, 8)),
      z: maxZ() + 1,
      props,
      ...extra,
    };
    commit(mapItems(entry, (items) => [...items, it]));
    setSel(it.id);
    setSheet(null);
    itemSound.add(type);
    track('editor_add', { type });
    return it;
  };
  const remove = () => {
    if (!selected) return;
    sound.scrunch();
    commit(mapItems(entry, (items) => items.filter((i) => i.id !== selected.id)));
    setSel(null);
    track('editor_delete', { type: selected.type });
  };
  const forward = () => {
    if (!selected) return;
    sound.tap();
    commit(patchItem(entry, selected.id, { z: maxZ() + 1 }));
  };
  const backward = () => {
    if (!selected) return;
    sound.tap();
    const minZ = Math.min(...page.items.map((i) => i.z || 1));
    commit(patchItem(entry, selected.id, { z: minZ - 1 }));
  };
  const duplicate = () => {
    if (!selected) return;
    sound.sticker();
    const copy = { ...selected, id: uid(), x: selected.x + 4, y: selected.y + 4, z: maxZ() + 1 };
    commit(mapItems(entry, (items) => [...items, copy]));
    setSel(copy.id);
  };
  const openEdit = (it) => {
    setSel(it.id);
    if (it.type === 'mood') return setSheet('mood');
    setHint(false);
    setEditing({ id: it.id, type: it.type, text: textOf(it), font: it.props?.font || null, size: it.props?.size || 1, rel: it.props?.rel || '' });
  };
  const saveEdit = () => {
    const it = page.items.find((i) => i.id === editing.id);
    if (it) {
      const props = withText(it, editing.text.trim() || textOf(it));
      if (FONT_TYPES.includes(it.type)) props.font = editing.font || undefined;
      if (FONT_TYPES.includes(it.type) || it.type === 'nametag') props.size = editing.size === 1 ? undefined : editing.size;
      if (it.type === 'nametag') props.rel = editing.rel.trim();
      commit(patchItem(entry, it.id, { props }));
      sound.paper();
      track('editor_text');
      // a bigger font or size can bump into neighbours: tidy once it has rendered
      if ((props.font || null) !== (it.props?.font || null) || (props.size || 1) !== (it.props?.size || 1)) {
        setTimeout(() => tidyRef.current?.(), 120);
      }
    }
    setEditing(null);
  };

  const pickPhoto = (target) => {
    photoTarget.current = target ? target.id : null;
    fileRef.current?.click();
  };
  const onFile = async (ev) => {
    const f = ev.target.files?.[0];
    ev.target.value = '';
    if (!f) return;
    try {
      const src = await fileToSmallDataUrl(f);
      const target = page.items.find((i) => i.id === photoTarget.current);
      // a new photo starts centred, then the crop sheet opens straight away
      if (target) {
        commit(patchItem(entry, target.id, { props: { ...target.props, src, crop: undefined } }));
        setCropId(target.id);
      } else {
        const it = addItem('photo', { src }, 44);
        setCropId(it.id);
      }
      sound.slide();
      track('editor_photo');
    } catch {
      /* unreadable image: ignore */
    }
  };

  const setPaper = (patch) => {
    sound.paper();
    commit({
      ...entry,
      pages: entry.pages.map((p, i) => (paperAll || i === pi ? { ...p, paper: { ...p.paper, ...patch } } : p)),
    });
  };
  // switch pages from the pager or by swiping empty paper
  const [slide, setSlide] = useState('');
  const goPage = (i) => {
    if (i < 0 || i >= entry.pages.length || i === pi) return;
    sound.page();
    setSlide(i > pi ? 'from-right' : 'from-left');
    setPi(i);
    setSel(null);
  };
  const swipe = useRef(null);
  const onStageDown = (e) => {
    if (!e.target.closest('.pi, .floatbar')) setSel(null);
    if (entry.pages.length < 2 || e.target.closest('.pi, button, .sel-handle')) return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onStageUp = (e) => {
    const s0 = swipe.current;
    swipe.current = null;
    if (!s0) return;
    const dx = e.clientX - s0.x;
    const dy = e.clientY - s0.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) goPage(pi + (dx < 0 ? 1 : -1));
  };
  const addPage = () => {
    const np = {
      id: uid(),
      paper: { ...page.paper },
      items: [{ id: uid(), type: 'tape', x: 32, y: 3, w: 36, rot: 2, z: 2, props: { pattern: 'stripes', color: 0 } }],
    };
    commit({ ...entry, pages: [...entry.pages, np] });
    setSlide('from-right');
    setPi(entry.pages.length);
    setSheet(null);
    sound.page();
  };
  const removePage = () => {
    if (entry.pages.length < 2) return;
    sound.scrunch();
    commit({ ...entry, pages: entry.pages.filter((_, i) => i !== pi) });
    setPi(Math.max(0, pi - 1));
    setSheet(null);
  };
  const setStyle = (style) => {
    if (style === entry.style) return setSheet(null);
    sound.page();
    commit({ ...entry, style });
    setSheet(null);
    track('style_switched', { style });
  };

  // ---- remix: Surprise me / Layout / Tidy (all undo-able) ----
  const remixCtx = () => {
    const d = detect(entry.text || '');
    return { theme: entry.theme || d.theme, pageIndex: pi, doodles: doodlesFor(d), scenes: scenesFor(entry.text || '', entry.theme || d.theme) };
  };
  const withPage = (np) => ({ ...entry, pages: entry.pages.map((p, i) => (i === pi ? np : p)) });
  const glide = () => {
    setMoving(true);
    clearTimeout(moveT.current);
    moveT.current = setTimeout(() => setMoving(false), 700);
  };
  const doSurprise = () => {
    setSel(null);
    glide();
    commit(withPage({ ...surprise(page, remixCtx(), makeRng()), settled: false }));
    sound.page();
    track('remix_surprise');
  };
  const doLayout = () => {
    setSel(null);
    glide();
    commit(withPage({ ...relayout(page, remixCtx(), makeRng()), settled: false }));
    sound.slide();
    track('remix_layout');
  };
  const doTidy = () => {
    const el = pageRef.current?.querySelector('.page');
    if (!el) return;
    setSel(null);
    glide();
    commit(withPage(tidy(page, measureSizes(el), makeRng())));
    sound.paper();
    track('remix_tidy');
  };
  const tidyRef = useRef(null);
  tidyRef.current = doTidy;
  // after a remix, measure the real page and untangle once (no extra undo step)
  useSettle(
    entry,
    (e) => {
      const stamped = { ...e, updatedAt: Date.now() };
      setEntry(stamped);
      onSave(stamped);
    },
    (i) => (i === pi ? pageRef.current?.querySelector('.page') : null),
  );

  // keyboard (desktop): Cmd/Ctrl Z undo, Shift+Z or Y redo, D duplicate, C/V copy-paste, [ ] layers
  useEffect(() => {
    const onKey = (e) => {
      if (editing || sheet || cropId) return;
      if (e.target.closest?.('input, textarea, [contenteditable]')) return;
      const meta = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      if (meta && k === 'z') {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
        return;
      }
      if (meta && k === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (meta && k === 'v' && clip.current) {
        e.preventDefault();
        const copy = { ...clip.current, id: uid(), x: clip.current.x + 4, y: clip.current.y + 4, z: maxZ() + 1 };
        clip.current = copy;
        commit(mapItems(entry, (items) => [...items, copy]));
        setSel(copy.id);
        sound.sticker();
        return;
      }
      if (!selected) return;
      if (meta && k === 'c') {
        clip.current = selected;
        return;
      }
      if (k === 'd' && !e.altKey) {
        e.preventDefault();
        duplicate();
        return;
      }
      if (e.key === ']') return forward();
      if (e.key === '[') return backward();
      if (e.key === 'Enter') return openEdit(selected);
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        remove();
      }
      const step = e.shiftKey ? 5 : 1;
      const nudge = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (nudge) {
        e.preventDefault();
        commit(patchItem(entry, selected.id, { x: selected.x + nudge[0], y: selected.y + nudge[1] }));
      }
      if (e.key === 'Escape') setSel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const tools = [
    { id: 'stick', label: 'Stick', tip: 'Add a sticker', Icon: Sticker },
    { id: 'tape', label: 'Tape', tip: 'Add washi tape', Icon: TapeIcon },
    { id: 'write', label: 'Write', tip: 'Add a note or label', Icon: PenLine },
    { id: 'photo', label: 'Photo', tip: 'Add a photo', Icon: ImagePlus },
    { id: 'paper', label: 'Paper', tip: 'Change the paper', Icon: StickyNote },
    { id: 'style', label: 'Style', tip: 'Pop or Japandi look', Icon: Palette },
    { id: 'remix', label: 'Remix', tip: 'New layout, or tidy up', Icon: Wand2 },
  ];
  const onTool = (id) => {
    sound.tap();
    if (id === 'remix') {
      setSel(null);
      setRemix((r) => !r);
      return;
    }
    if (id === 'write') {
      const it = addItem('note', { text: 'write something…', font: 'hand' }, 46);
      openEdit(it);
      setEditing({ id: it.id, type: 'note', text: '', font: 'hand' });
    } else if (id === 'photo') {
      const empty = selected?.type === 'photo' ? selected : null;
      pickPhoto(empty);
    } else setSheet(id);
  };

  return (
    <div className="screen editor">
      <header className="topbar editor-top">
        <Press variant="icon" aria-label="Back to entry" onClick={() => onDone(entryRef.current)}>
          <ArrowLeft aria-hidden="true" />
        </Press>
        <span className={`save-status ${savedFlash ? 'is-on' : ''}`} role="status" aria-live="polite">
          <CloudCheck aria-hidden="true" /> {savedFlash ? 'Saved' : 'Saved on this device'}
        </span>
        {songSrc ? (
          <div className={`editor-song ${songOpen ? 'is-open' : ''}`} key={songSrc}>
            <Press
              className="song-strip"
              sfx="slide"
              aria-expanded={songOpen}
              aria-label={songOpen ? 'Hide the song player' : 'Open the song player'}
              tip={songOpen ? 'Hide player' : 'Open the Spotify player'}
              onClick={() => {
                setSongMounted(true);
                setSongOpen(!songOpen);
              }}
            >
              <Music aria-hidden="true" className={songOpen ? 'is-spinning' : ''} />
              <span className="song-strip-name" data-clarity-mask="true">{songTitle || 'this memory’s song'}</span>
              <span className="song-strip-tag">{songOpen ? 'hide' : 'play'}</span>
              <ChevronDown aria-hidden="true" className="song-strip-chev" />
            </Press>
            {songMounted ? (
              <div className="song-drop embed embed-spotify" aria-hidden={!songOpen}>
                <iframe src={songSrc} title="This memory’s song on Spotify" allow="autoplay; encrypted-media; clipboard-write" />
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="editor-top-actions">
          <Press variant="icon" aria-label="Undo" disabled={!past.current.length} onClick={undo}>
            <Undo2 aria-hidden="true" />
          </Press>
          <Press variant="icon" aria-label="Redo" disabled={!future.current.length} onClick={redo}>
            <Redo2 aria-hidden="true" />
          </Press>
          <Press
            variant="icon"
            className={`labelled ${entry.music ? 'has-song' : ''}`}
            aria-label={entry.music ? 'Change this memory’s song' : 'Add a song to this memory'}
            tip={entry.music ? 'Change song' : 'Add a song'}
            onClick={() => setSheet('song')}
          >
            <Music aria-hidden="true" />
            <span className="btn-label">{entry.music ? 'song added' : 'add song'}</span>
          </Press>
          <Press variant="icon" className="labelled surprise-top" sfx={null} aria-label="Surprise me" tip="New layout, paper, tapes and stickers" onClick={doSurprise}>
            <Sparkles aria-hidden="true" />
            <span className="btn-label">surprise me</span>
          </Press>
          <Press variant="primary" size="sm" sfx="page" className="editor-done" aria-label="Done" tip="Save and see your page" onClick={() => onDone(entryRef.current)}>
            <Check aria-hidden="true" /> <span className="done-label">Done</span>
          </Press>
        </div>
      </header>

      <div className="editor-body">
        <div className="editor-stage" onPointerDown={onStageDown} onPointerUp={onStageUp} onPointerCancel={() => (swipe.current = null)}>
          <div className={`editor-page ${slide}`} ref={pageRef} key={page.id}>
            <Page
              page={page}
              skin={skin}
              editable
              className={moving ? 'is-moving' : ''}
              selectedId={sel}
              onItemPointerDown={onItemPointerDown}
              onItemDoubleTap={(it) => {
                if (TEXT_TYPES.includes(it.type) || it.type === 'mood') openEdit(it);
                else if (it.type === 'photo') it.props?.src ? setCropId(it.id) : pickPhoto(it);
              }}
              onPhoto={(it) => {
                if (!drag.current?.moved) pickPhoto(it);
              }}
              onBackgroundPointerDown={() => setSel(null)}
              renderSelection={(it) => (
                <>
                  <span className="sel-box" aria-hidden="true" />
                  <button
                    type="button"
                    className="sel-handle sel-rotate"
                    aria-label="Rotate"
                    data-tip="Drag to rotate"
                    onPointerDown={(e) => startDrag(e, it, 'rotate')}
                  >
                    <RotateCw aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="sel-handle sel-scale"
                    aria-label="Resize"
                    data-tip="Drag to resize"
                    onPointerDown={(e) => startDrag(e, it, 'scale')}
                  >
                    <MoveDiagonal2 aria-hidden="true" />
                  </button>
                </>
              )}
            />
          </div>
          {hint && !selected ? (
            <div className="editor-hint" role="status">
              <span>Everything on this page can move. Tap to pick it up, double-tap to edit.</span>
              <button type="button" aria-label="Got it" onClick={() => setHint(false)}>
                <X aria-hidden="true" />
              </button>
            </div>
          ) : null}
          <div className={`floatbar selbar ${selected ? 'is-on' : ''}`} aria-hidden={!selected}>
            {selected && (TEXT_TYPES.includes(selected.type) || selected.type === 'mood') ? (
              <Press size="sm" onClick={() => openEdit(selected)} tip="Edit (Enter)">
                {selected.type === 'mood' ? <Smile aria-hidden="true" /> : <Pencil aria-hidden="true" />} Edit
              </Press>
            ) : null}
            {selected?.type === 'photo' && selected.props?.src ? (
              <Press size="sm" onClick={() => setCropId(selected.id)}>
                <Crop aria-hidden="true" /> Crop
              </Press>
            ) : null}
            {selected?.type === 'photo' ? (
              <Press size="sm" onClick={() => pickPhoto(selected)}>
                <ImagePlus aria-hidden="true" /> {selected.props?.src ? 'Change' : 'Add photo'}
              </Press>
            ) : null}
            <Press variant="icon" aria-label="Bring to front" tip="Bring to front ( ] )" onClick={forward} disabled={!selected}>
              <BringToFront aria-hidden="true" />
            </Press>
            <Press variant="icon" aria-label="Send to back" tip="Send to back ( [ )" onClick={backward} disabled={!selected}>
              <SendToBack aria-hidden="true" />
            </Press>
            <Press variant="icon" aria-label="Duplicate" tip="Duplicate (D)" onClick={duplicate} disabled={!selected}>
              <Copy aria-hidden="true" />
            </Press>
            <Press variant="icon" className="is-danger" aria-label="Delete" tip="Delete" sfx={null} onClick={remove} disabled={!selected}>
              <Trash2 aria-hidden="true" />
            </Press>
          </div>
          <div className={`floatbar remixbar ${remix && !selected ? 'is-on' : ''}`} aria-hidden={!remix || !!selected}>
            <Press variant="primary" size="sm" sfx={null} onClick={doSurprise} tip="New layout, paper, tapes and stickers">
              <Sparkles aria-hidden="true" /> Surprise me
            </Press>
            <Press size="sm" sfx={null} onClick={doLayout} aria-label="Layout" tip="Same things, new arrangement">
              <Shuffle aria-hidden="true" /> <span className="rx-label">Layout</span>
            </Press>
            <Press size="sm" sfx={null} onClick={doTidy} aria-label="Tidy" tip="Neaten what's on the page">
              <LayoutGrid aria-hidden="true" /> <span className="rx-label">Tidy</span>
            </Press>
            <Press variant="icon" aria-label="Close remix" onClick={() => setRemix(false)}>
              <X aria-hidden="true" />
            </Press>
          </div>
        </div>


        <div className="editor-under">
        <div className={`pager is-on ${entry.pages.length < 2 ? 'is-single' : ''}`}>
          <Press variant="icon" aria-label="Previous page" disabled={pi === 0} onClick={() => goPage(pi - 1)}>
            <ChevronLeft aria-hidden="true" />
          </Press>
          <div className="pager-dots" role="tablist" aria-label="Pages">
            {entry.pages.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={i === pi}
                aria-label={`Page ${i + 1} of ${entry.pages.length}`}
                className={`pager-dot ${i === pi ? 'is-active' : ''}`}
                onClick={() => goPage(i)}
              />
            ))}
          </div>
          <span className="pager-count">{pi + 1} / {entry.pages.length}</span>
          <Press variant="icon" aria-label="Next page" disabled={pi === entry.pages.length - 1} onClick={() => goPage(pi + 1)}>
            <ChevronRight aria-hidden="true" />
          </Press>
          <div className="pager-actions">
            {entry.pages.length < 3 ? (
              <Press size="sm" sfx="page" className="pager-add" aria-label="Add a page" tip="Add a page" onClick={addPage}>
                <Plus aria-hidden="true" /> page
              </Press>
            ) : null}
            {entry.pages.length > 1 ? (
              <Press variant="icon" className="is-danger" sfx={null} aria-label="Remove this page" tip="Remove this page" onClick={() => setConfirmRemove(true)}>
                <Trash2 aria-hidden="true" />
              </Press>
            ) : null}
          </div>
        </div>
        </div>

        <nav className="toolbar" aria-label="Editor tools">
          {tools.map(({ id, label, tip, Icon }) => (
            <button
              key={id}
              type="button"
              data-tip={tip}
              className={`tool ${sheet === id || (id === 'remix' && remix) ? 'is-active' : ''}`}
              onClick={() => onTool(id)}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />

      <Sheet open={sheet === 'stick'} onClose={() => setSheet(null)} title={`Add to page ${pi + 1}`}>
        <p className="eyebrow">stickers</p>
        <div className="tray">
          {DOODLE_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              className="tray-item"
              aria-label={`${k} sticker`}
              onClick={() => addItem('doodle', { kind: k }, 16)}
            >
              <Doodle kind={k} skin={skin} />
            </button>
          ))}
        </div>
        <p className="eyebrow">words and labels</p>
        <div className="bits-tray">
          {BITS.map((b) => (
            <button
              key={b.type}
              type="button"
              className="bit"
              onClick={() => {
                const props = b.type === 'date' ? { text: dateLabel(Date.now()) } : b.type === 'mood' ? { mood: entry.mood || 'happy' } : b.props;
                const it = addItem(b.type, props, b.w);
                if (b.edit) openEdit(it);
              }}
            >
              <span className="bit-preview">
                <Page
                  page={{ paper: { tone: 0 }, items: [{ id: 'b', type: b.type, x: 6, y: 28, w: 88, rot: 0, props: b.type === 'date' ? { text: dateLabel(Date.now()) } : b.type === 'mood' ? { mood: entry.mood || 'happy' } : b.props }] }}
                  skin={skin}
                  className="mini"
                />
              </span>
              <span>{b.label}</span>
            </button>
          ))}
        </div>
      </Sheet>

      <Sheet open={sheet === 'tape'} onClose={() => setSheet(null)} title={`Washi tape for page ${pi + 1}`}>
        <div className="tape-tray">
          {TAPE_PATTERNS.map((pattern) =>
            [0, 1, 2, 3, 4].map((color) => (
              <button
                key={pattern + color}
                type="button"
                className="tape-swatch"
                aria-label={`${pattern} tape ${color + 1}`}
                onClick={() => addItem('tape', { pattern, color }, 30)}
              >
                <Page
                  page={{ paper: { tone: 0 }, items: [{ id: 't', type: 'tape', x: 5, y: 40, w: 90, rot: -4, props: { pattern, color } }] }}
                  skin={skin}
                  className="mini"
                />
              </button>
            )),
          )}
        </div>
      </Sheet>

      <Sheet open={sheet === 'paper'} onClose={() => setSheet(null)} title="Paper">
        {entry.pages.length > 1 ? (
          <div className="scope" role="radiogroup" aria-label="Change paper for">
            <button type="button" role="radio" aria-checked={paperAll} className={paperAll ? 'is-active' : ''} onClick={() => setPaperAll(true)}>
              All {entry.pages.length} pages
            </button>
            <button type="button" role="radio" aria-checked={!paperAll} className={!paperAll ? 'is-active' : ''} onClick={() => setPaperAll(false)}>
              Only page {pi + 1}
            </button>
          </div>
        ) : null}
        <p className="eyebrow">texture</p>
        <div className="paper-row">
          {PAPER_TEXTURES.map((t) => (
            <button
              key={t}
              type="button"
              className={`paper-swatch ${page.paper.texture === t ? 'is-active' : ''}`}
              onClick={() => setPaper({ texture: t })}
            >
              <span className={`page mini skin-${skin} tex-${t}`} style={{ backgroundColor: PAPER_TONES[skin][page.paper.tone] }} />
              {t}
            </button>
          ))}
        </div>
        <p className="eyebrow">colour</p>
        <div className="paper-row">
          {PAPER_TONES[skin].map((c, i) => (
            <button
              key={c}
              type="button"
              className={`tone ${page.paper.tone === i ? 'is-active' : ''}`}
              style={{ background: c }}
              aria-label={`Paper colour ${i + 1}`}
              onClick={() => setPaper({ tone: i })}
            />
          ))}
        </div>
        <div className="cta-row">
          {entry.pages.length < 3 ? (
            <Press size="sm" sfx="page" onClick={addPage}>
              <Plus aria-hidden="true" /> Add a page
            </Press>
          ) : null}
          {entry.pages.length > 1 ? (
            <Press size="sm" variant="ghost" sfx={null} onClick={() => setConfirmRemove(true)}>
              <Trash2 aria-hidden="true" /> Remove page {pi + 1}
            </Press>
          ) : null}
        </div>
      </Sheet>

      <Sheet open={sheet === 'style'} onClose={() => setSheet(null)} title="Look of this entry">
        <p className="muted small">Changes every page of this entry.</p>
        <div className="style-pick">
          {[
            { id: 'pop', name: 'Pop', desc: 'bold, bright, loud' },
            { id: 'japandi', name: 'Japandi', desc: 'quiet, inky, calm' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              className={`style-card ${entry.style === s.id ? 'is-active' : ''}`}
              onClick={() => setStyle(s.id)}
            >
              <Page page={page} skin={s.id} />
              <strong>{s.name}</strong>
              <span>{s.desc}</span>
            </button>
          ))}
        </div>
        <button type="button" className="toggle-row" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}>
          {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          <span>Paper sounds while editing</span>
          <span className={`switch ${soundOn ? 'is-on' : ''}`} aria-hidden="true" />
        </button>
      </Sheet>

      <Sheet open={sheet === 'mood' && selected?.type === 'mood'} onClose={() => setSheet(null)} title="Mood">
        {selected?.type === 'mood' ? (
          <>
            <p className="eyebrow">how did it feel?</p>
            <div className="chip-row">
              {Object.keys(MOOD_LABEL).map((m) => (
                <Chip key={m} active={selected.props?.mood === m} onClick={() => commit(patchItem(entry, selected.id, { props: { ...selected.props, mood: m } }))}>
                  {MOOD_LABEL[m]}
                </Chip>
              ))}
            </div>
            <p className="eyebrow">doodle</p>
            <div className="mood-icons">
              {MOOD_ICONS.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-label={k === 'face' ? 'Face' : `${k} doodle`}
                  className={`mood-icon ${(selected.props?.icon || '') === k ? 'is-active' : ''}`}
                  onClick={() => commit(patchItem(entry, selected.id, { props: { ...selected.props, icon: k } }))}
                >
                  {k === 'face' ? <MoodFace mood={selected.props?.mood} skin={skin} /> : <Doodle kind={k} skin={skin} />}
                </button>
              ))}
            </div>
            <p className="eyebrow">or an emoji</p>
            <div className="emoji-row">
              {MOOD_EMOJI.map((em) => (
                <button
                  key={em}
                  type="button"
                  className={`emoji-btn ${selected.props?.icon === em ? 'is-active' : ''}`}
                  aria-label={`Emoji ${em}`}
                  onClick={() => commit(patchItem(entry, selected.id, { props: { ...selected.props, icon: em } }))}
                >
                  {em}
                </button>
              ))}
            </div>
            <div className="cta-row">
              <Press variant="primary" onClick={() => setSheet(null)}>
                <Check aria-hidden="true" /> Done
              </Press>
            </div>
          </>
        ) : null}
      </Sheet>

      <Confirm
        open={confirmRemove}
        title={`Remove page ${pi + 1}?`}
        body="Everything on this page goes with it. You can undo right after."
        confirmLabel="Remove page"
        danger
        onConfirm={() => {
          setConfirmRemove(false);
          removePage();
        }}
        onCancel={() => setConfirmRemove(false)}
      />

      <CropSheet
        item={page.items.find((i) => i.id === cropId && i.props?.src) || null}
        onClose={() => setCropId(null)}
        onChangePhoto={() => {
          const it = page.items.find((i) => i.id === cropId);
          setCropId(null);
          if (it) pickPhoto(it);
        }}
        onSave={({ crop, shape }) => {
          const it = page.items.find((i) => i.id === cropId);
          if (it) commit(patchItem(entry, it.id, { props: { ...it.props, crop, shape } }));
          setCropId(null);
          track('editor_crop', { shape });
        }}
      />

      <SongSheet
        open={sheet === 'song'}
        music={entry.music || null}
        onClose={() => setSheet(null)}
        onSave={(music) => {
          sound.card();
          commit({ ...entry, music });
          setSheet(null);
          track('song_added', { kind: music ? music.kind : 'removed', where: 'editor' });
        }}
      />

      <Sheet
        open={!!editing}
        onClose={() => setEditing(null)}
        title={{ title: 'Edit title', note: 'Edit note', quote: 'Edit quote strip', tag: 'Edit wish tag', label: 'Edit label', nametag: 'Edit name tag', date: 'Edit date', ticket: 'Edit ticket' }[editing?.type] || 'Edit words'}
      >
        {editing ? (
          <>
            <label className={editing.type === 'nametag' ? 'eyebrow' : 'sr-only'} htmlFor="edit-text">
              {editing.type === 'nametag' ? 'name' : 'Text'}
            </label>
            <textarea
              id="edit-text"
              data-clarity-mask="true"
              className="story-input small"
              autoFocus
              rows={editing.type === 'note' ? 6 : 3}
              value={editing.text}
              placeholder={editing.type === 'ticket' ? 'Delhi to Goa' : 'type here'}
              onChange={(e) => setEditing({ ...editing, text: e.target.value })}
              spellCheck
              maxLength={editing.type === 'note' ? 600 : 140}
            />
            {editing.type === 'nametag' ? (
              <>
                <label className="eyebrow" htmlFor="edit-rel">
                  who are they to you?
                </label>
                <input
                  id="edit-rel"
                  className="field"
                  value={editing.rel}
                  maxLength={24}
                  placeholder="friend"
                  onChange={(e) => setEditing({ ...editing, rel: e.target.value })}
                />
                <div className="chip-row">
                  {RELS.map((r) => (
                    <Chip key={r} active={editing.rel.toLowerCase() === r.toLowerCase()} onClick={() => setEditing({ ...editing, rel: r })}>
                      {r}
                    </Chip>
                  ))}
                </div>
              </>
            ) : null}
            {FONT_TYPES.includes(editing.type) ? <p className="eyebrow">font</p> : null}
            {FONT_TYPES.includes(editing.type) ? (
              <div className="chip-row">
                {FONTS.map((f) => (
                  <Chip
                    key={f.id}
                    active={editing.font === f.id}
                    onClick={() => setEditing({ ...editing, font: editing.font === f.id ? null : f.id })}
                  >
                    <span className={`font-${f.id}`}>{f.label}</span>
                  </Chip>
                ))}
              </div>
            ) : null}
            {FONT_TYPES.includes(editing.type) || editing.type === 'nametag' ? (
              <>
                <p className="eyebrow">size</p>
                <div className="chip-row" role="radiogroup" aria-label="Text size">
                  {SIZES.map((z) => (
                    <Chip key={z.id} active={editing.size === z.id} onClick={() => setEditing({ ...editing, size: z.id })}>
                      {z.label}
                    </Chip>
                  ))}
                </div>
              </>
            ) : null}
            <div className="cta-row">
              <Press variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Press>
              <Press variant="primary" onClick={saveEdit}>
                <Check aria-hidden="true" /> Save
              </Press>
            </div>
          </>
        ) : null}
      </Sheet>
    </div>
  );
}
