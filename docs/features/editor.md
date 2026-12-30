# Editor

**What it does:** FigJam-style editing inside one journal page: select, drag, rotate, resize, layer, duplicate, delete, undo/redo. Changes autosave.

**Key files:** `src/screens/Editor.jsx`, `src/components/Page.jsx`, `src/styles/page.css` (selection handles at the bottom)

**How it works**
- Tap selects an item and starts a drag. Movement under 3px counts as a tap.
- Double-tap (or double-click, or the Edit button) on words opens the text sheet with font chips: handwritten, typewriter, LABEL, BIG.
- Handles: the circle above rotates (snaps to 0° near straight), the corner dot resizes.
- 6 tools: Stick, Tape, Write, Photo, Paper (texture, colour, add/remove page), Style (Pop or Japandi, picked visually).
- History keeps the last 60 changes. Keyboard: Cmd/Ctrl+Z, Shift for redo, arrows nudge, Delete removes.

**Photo crop** (`src/components/CropSheet.jsx`, `PhotoView` in `Page.jsx`): drag to move, zoom 1x to 3x (slider, pinch or scroll), frame shapes tall / square / wide. Stored as `props.crop = { x, y, zoom }` and `props.shape`; the photo itself is never cut.

**Rules and gotchas**
- Photos are shrunk to 900px JPEG before saving (`src/lib/image.js`) so the journal fits in browser storage (about 5 MB).
- Pages are capped at 3 per entry for now.

**Last updated:** 20 Nov 2026 (v0.1)

## Pages and layout
The editor fills one screen: top bar, optional song strip, the canvas, one "under" row, and the tools bar pinned at the bottom. The canvas is a size container, so the page is as big as fits (`min(100cqw, 100cqh × 0.75)`). The under row shows the pager (‹ dots ›, count, + page) or, when an item is selected, the selection tools in the same spot. Swiping horizontally on empty paper or canvas switches pages; swipes starting on an item are ignored so dragging still works.

## Remix (v0.8)
The Remix tool swaps the pager row for three buttons: Surprise me (`surprise()`), Layout (`relayout()`) and Tidy (`tidy()` with measured sizes). Each is one undo step; the page gets `is-moving` for 700ms so items glide. After Surprise/Layout the page is re-settled with real sizes without adding an undo step.

## v0.9 additions
- **Shortcuts:** Cmd/Ctrl+Z undo, Shift+Z or Y redo, D duplicate, C/V copy and paste, [ send back, ] bring forward, Enter edit, arrows nudge (Shift = 5), Delete, Esc deselect.
- **Panels:** `Sheet` is a right side panel at ≥900px (no backdrop, page stays usable), a bottom sheet below.
- **Text size:** `props.size` sets the CSS var `--fs`; page.css font sizes are `calc(Ncqw * var(--fs, 1))`. Changing font or size triggers a Tidy.
- **Mood:** `props.icon` is a doodle kind, `'face'`, or an emoji. Default doodle per mood lives in `MOOD_DOODLE` (Page.jsx).
- **Paper:** applies to all pages unless "Only page N" is picked.
