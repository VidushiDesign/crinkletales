# Page maker

**What it does:** turns a story into 1 or 2 junk journal pages with plain rules (no AI yet).

**Key file:** `src/lib/generate.js`

**How it works**
1. `detect(text)` finds places, a route ("from Delhi to Goa"), people (relations like Mom, or names after "with/met/called"), food, weather, mood, a wish line and a feeling line.
2. Theme: travel if places or travel words win, feelings if feeling words win, otherwise everyday.
3. `generateEntry(text)` places items in fixed slots with small rotations:
   - title (place or first phrase), date stamp, photo slot with tape
   - route → boarding pass, place → label, person → name tag
   - feeling line → torn quote strip, wish → hanging tag, mood → mood chip
   - food / weather / mood → doodles
   - the story → handwritten note
4. More than 4 sentences or 70 words → a second page.

**Rules and gotchas**
- Positions (`x`, `y`, `w`) are percentages of the page, `rot` is degrees, `z` is layer order.
- Songs are saved on the entry (shown in the pocket), not placed on the page.
- Lists of places, foods and moods live at the top of the file. Add words there.

**Last updated:** 20 Nov 2026 (v0.1)

## v0.8: variety engine
- `lib/highlights.js` picks 2 to 3 best sentences (score: people, places, food, feelings, senses, numbers), trims filler and shortens; `keywordsFor` makes keyword labels.
- `lib/art.js` matches words to the illustrated scenes in `components/Scene.jsx`; photo items carry `props.art` until a real photo is added.
- `lib/remix.js`: 8 layouts (+3 second-page) as slot lists per item kind; `arrange` fills slots with jitter, `untangle` pushes overlaps apart (tilt-aware boxes, ranked so titles hold and small things move), sends stuck items to the emptiest free spot, and keeps tapes stuck to their photo (`props.on`).
- `lib/settle.js`: pages are created with `settled: false`; after the first draw, real sizes are measured and the page is untangled once.
