# Changelog

## v0.1 · round 1 (20 Nov 2026)
**Why:** test the core loop with friends, family and designer colleagues: tell a story, get a junk page, play with it, keep it.

**Shipped**
- Animated 3-step intro, then a prompt to make the first page
- Capture by typing or talking (browser speech), with live "spotted" chips
- Rule-based page maker: travel, everyday and feelings themes, 1 to 2 pages
- Editor: drag, rotate, resize, layer, duplicate, delete, undo/redo, text editing with 4 fonts, stickers, washi tape, photos, paper texture and colour, add pages
- Two page styles: Pop and Japandi
- Journal with a cover that opens, theme filters, entry view with the full story in a pocket
- One insight card (people, longest theme or mood) plus a "coming soon" preview
- Synthesised paper, tape and sticker sounds
- Responsive: bottom nav on phones, left rail on desktop

**Not yet:** AI page making, more styles, music, search, mood calendar, ask your journal, year wrap-up, cloud sync.

## v0.2 (20 Nov 2026)
**Why:** feedback after the first click-through: pages felt silent, rough days need an out, music belongs to memories.

- Every item has its own pick-up and drop sound (tape peel, ticket flick, polaroid slide, sticker pop, note rustle, name tag slap, tag flutter, stamp thunk, marker squeak); rotating ticks, resizing stretches
- Page-making plays an ASMR sequence: rustle, snip, tape, stickers, stamp, glue
- "Skip the page, just keep my words" for rough days; can be turned into a page later
- Entry music player outside the page: cassette with "now playing", YouTube/Spotify link or an app track, plays when the entry opens
- Background music system (waiting for tracks in public/music/)
- No focus ring on text fields

## v0.3 (20 Nov 2026)
**Why:** the desktop home felt plain; the first collage mockup (A) was too busy, so the calmer version (B) was picked.

- New home: greeting with a highlighter, today's page card with washi tape, "This week" mood stickers (tap a day to open it, + for today), a memory resurfacing (on this day, or a page from over a week ago, with a line from it)
- Desktop: 2 columns, straighter cards, two stickers
- Background music player: in the side rail on desktop, a strip above the nav on phones; hidden until tracks are added

## v0.4 (21 Nov 2026)
- Background music composed in code (no files, no licences): 3 pieces, slow morning (soft piano), cloud nap (dreamy), window seat (sunny), with pads, piano plucks, bass and faint vinyl crackle
- The same tracks can be picked as a memory's song
- Music pauses while you record, so the mic doesn't hear it; it also steps aside while an entry's own song plays
- The background strip hides on entries, and sheets now sit above it

## v0.4.1 (21 Nov 2026)
- App background looks like paper: fine grain, soft fibres and a faint journal dot grid

## v0.4.2 (21 Nov 2026)
- Background is now vanilla paper with tiny dots (picked from 15 options; earlier ones felt dull or too textured)
- Phone music player: the strip peeks in for a few seconds when music starts or changes, then tucks into a small cassette button at the top right; tap it to pause or skip

## v0.4.3 (21 Nov 2026)
- Removed the decorative star and flower stickers from home
- Desktop rail pinned to the edge; menu items and music player share the same 16px edges
- Mobbin cross-check fixes: grab handle on phone sheets, clear "new prompt" label

## v0.4.4 (25 Nov 2026)
- Song button in the editor top bar: add a song to the memory while you build it (turns red once a song is added)
- The speaker button is labelled "sounds" so it is clear it only mutes crinkle sounds (labels show on desktop)

## v0.4.5 (30 Nov 2026)
- Insights "coming soon" cards: title and description sit together instead of spreading apart

## v0.5 (30 Nov 2026)
- Microsoft Clarity wired in for session recordings, heatmaps and rage clicks (switches on once the project ID is added; live site only)
- Two privacy layers: Strict masking in the Clarity project, plus data-clarity-mask on every element showing what people write, name, play or photograph
- Named events (entry made, page skipped, style switched, song added) sent to Clarity as Smart events, labels only
- Privacy note on the You screen and README updated to say so

## v0.5.1 (30 Nov 2026)
- Memory songs are Spotify links only, shown as a slim 80px Spotify bar (audio, no video). YouTube removed because its rules require the video to stay visible
- The song plays while you decorate: the Spotify bar sits in the editor too, and background music steps aside while a memory has a song
- Older YouTube songs show a "swap it for a Spotify link" note with a Swap song button

## v0.5.2 (30 Nov 2026)
- Latest pages shelf: the newest page is featured bigger; the rest are equal; long titles truncate instead of stretching a card (bug)

## v0.5.3 (30 Nov 2026)
- Talk mode keeps listening through pauses until you press stop (Chrome ends sessions after a few quiet seconds; we now restart quietly instead of stopping)
- After recording, your words become an editable box ("tap to fix any words it misheard") so speech mistakes are easy to correct
- Each spoken chunk starts with a capital letter and ends with a full stop

## v0.6 (30 Nov 2026)
- Crop photos inside their frame: drag to move, zoom with the slider, pinch or scroll, and pick the frame shape (Tall 4:5, Square, Wide 4:3)
- The crop sheet opens straight after you add a photo; reopen it with the Crop button or by double-tapping the photo
- Non-destructive: the full photo is kept and only the visible area is stored, so you can re-crop any time

## v0.6.1 (30 Nov 2026)
- Privacy note corrected: analytics are switched off for round 1 (testing is done by watching people instead), so the app now says "no tracking"

## v0.7 (1 Dec 2026)
**Why:** people want to show a page to friends, and on desktop the song bar sat below the page so you had to scroll to find it.

- Share a memory: on an entry, tap Share, pick Story 9:16 or Post 4:5, see every page as a picture, then share straight to WhatsApp or Instagram (phones) or save the images (desktop). Pictures are made in the browser, nothing is uploaded. A small "made with crinkletales" tag sits at the bottom; multi-page entries are numbered 1 / 2.
- Dropped the title and date header from the Story picture: it repeated what the page already says and could disagree if you edited the date. The page is bigger instead.
- Editor: the song bar moved to the top, under the top bar. On desktop the page shrinks a little so everything fits on one screen with no scrolling.
- New library: html-to-image (approved), to turn a page into a picture.

## v0.7.1 (1 Dec 2026)
**Why:** on an iPhone, the "I'll look for places, people, food and feelings" hint showed through the Make my page button (found by Vidushi on her phone).

- The sticky bottom bar on the writing screen is now solid dotted paper, with a short fade above it, so text scrolls under it instead of showing through.
- Greyed-out buttons are a solid pale colour instead of see-through.
- The paper texture is now one shared token (`--paper-tex`), so any sticky bar can match the background.

## v0.7.2 (1 Dec 2026)
**Why:** Vidushi's desktop check: the page chips floated alone in the middle of the top bar, and the 80px Spotify player took space from the page.

- Editor top bar: p1 / p2 chips moved into the right-hand group with undo, redo, song, sounds and Done. Back stays alone on the left.
- Song is now a thin strip (song name + "play"). Tap it and Spotify's player drops down over the canvas; tap again to fold it away. The player stays loaded while folded, so the song keeps playing. The page no longer moves or shrinks for the song.
- The song name comes from what the person typed, or from Spotify's public oEmbed for that link; otherwise it says "this memory's song".

## v0.7.3 (1 Dec 2026)
**Why:** on Vidushi's iPhone the editor top bar ran off the screen (Done cut off) and the tools bar sat below the fold. Page chips in the top bar also wouldn't scale as pages grow.

- Pages moved out of the top bar into a pager under the page: ‹ dots › with "1 / 2" and a "+ page" button. Swipe left or right on empty paper or the canvas to switch pages (dragging stickers still drags stickers). Pages slide in from the side.
- When something is selected, the pager swaps places with the selection tools (Edit, Crop, front, copy, delete), so the row never stacks.
- The editor is now exactly one screen tall: tools bar pinned to the bottom, and the page sizes itself to the space between the bars (a CSS size container), on phones and desktop.

## v0.7.4 (1 Dec 2026)
**Why:** a responsiveness sweep at 320, 375, 390, 768, 1024, 1280 and 1440 wide.

- Smallest phones (under 360px): Done becomes a tick icon so the editor top bar fits.
- Pager hides its arrows and "1 / 1" when there's only one page; just "+ page" shows.
- Home at 1024px no longer spills sideways: desktop columns may shrink (`minmax(0, 1fr)`), and the "latest pages" shelf scrolls sideways when the window is narrow.

## v0.7.5 (2 Dec 2026)
**Why:** Vidushi's desktop check: the song strip sat on its own row instead of lining up with the top bar, icon buttons had no hover hints, and pasted text kept its markdown stars (**Monday, 30th November**).

- Song strip now lives in the top bar on desktop and laptop, between Back and the actions, same height as the buttons. On phones it keeps its own row under the buttons.
- Hover tooltips (mouse only, after a short pause): every icon button shows its name automatically (from its accessible label), and the top bar, song strip and tools rail have short hints ("Add washi tape", "Save and see your page"). Done's tip stays inside the screen; the rail's tips open to the right.
- New pages strip markdown marks from what you write or paste: **bold**, *italic*, # headings and bullet dashes. Pages already made keep their text.

## v0.7.6 (3 Dec 2026)
**Why:** the song strip floated slightly off the editing area's left edge (Vidushi: "a little off grid").

- Desktop top bar now uses the same columns as the editor below it (88px rail column, then the canvas). Back lines up with the tools rail, the song strip starts exactly at the canvas's left edge, and Done ends at the canvas's right edge. Checked at 1024, 1440 and 1920 wide.

## v0.7.7 (3 Dec 2026)
**Why:** on Vidushi's iPhone, after folding the full story back in, the page kept scrolling into empty space and the bottom nav floated mid-screen.

- Phones and tablets: the app is now exactly one screen tall. Only the content area scrolls, so scrolling stops where the content ends, and the nav is a real bar at the bottom instead of floating over the page. (iPhone Safari strands floating bars when a page suddenly gets shorter.) Desktop unchanged.
- Switching screens resets the content scroll to the top.
- The corner music button is hidden on the You screen, which has its own music switch (the button covered it).

## v0.7.8 (3 Dec 2026)
**Why:** on Vidushi's iPhone, a journal card with a long title pushed its column past the screen, so the whole journal could be dragged sideways.

- Every grid column can now shrink (`minmax(0, 1fr)` instead of `1fr`): journal cards, insight stats, style picker, sticker grid, coming-soon cards and the story details. Long titles end with "…" instead of widening the page.
- Safety net on phones: the content area never scrolls sideways and the page doesn't rubber-band. Rows that are meant to swipe sideways (like "Latest pages") still swipe.

## v0.8 (11 Dec 2026) · the variety engine
**Why:** tester feedback: every page looked the same, long entries became big blocks of text, and empty photo frames felt dead. Most people aren't designers, so Crinkletales should do the creative work for them, the way Canva does.

- **Highlights, not paragraphs.** Long entries (45+ words) get the 2 to 3 best moments as short notes: sentences with a person, place, food, feeling or something specific win. Filler ("like", "basically", "honestly", repeated words) is trimmed, each note is about 15 words max. Places, foods and things (party, office, pizza) become small labels. The full text stays in "pull out the full story".
- **Relevant pictures.** Empty photo frames show an illustrated scene that fits the entry (30 scenes: chai, coffee, food, train, plane, beach, mountains, palace, rain, friends, family, work, gym, movie...). Bundled with the app, nothing is searched online. A "your photo" chip swaps in a real photo.
- **8 layouts** (classic, photo right, big photo, polaroid pair, diary column, collage, ticket-led travel, quote-led feelings) + 3 for second pages, picked at random with small random tilts, sizes and spacing.
- **5 new papers** (graph, notebook, kraft, receipt, airmail), picked at random to suit the theme. **2 new tapes** (check, pinstripe). **8 new stickers** (sparkle, stamp, coffee ring, plant, music note, envelope, camera, film).
- **Remix in the editor** (new tool in the tools bar): **Surprise me** = whole new page (layout, paper, tapes, stickers, picture; your words and photos stay). **Layout** = same things, new arrangement. **Tidy** = neaten what you dumped on, nothing overlapping or hanging off the page. Items glide to their new spots. Undo always goes back.
- **Settle step:** a new page's plan uses estimated sizes; right after it's drawn, Crinkletales measures the real sizes (real fonts) and untangles once. If it's still too full, it drops extra keyword labels, then shrinks an oversized photo.
- Better titles: skip date-only first sentences ("Friday, 20th November."), never end on a dangling word ("…Mom after"). Palaces, forts and museums count as travel; "heavy" no longer means sad.
- Fix: hover tooltips were being read out as part of button names by screen readers; they're visual only now.

## v0.9 (30 Dec 2026)
**Why:** Mehul's usability walkthrough (about 45 notes). Main themes: things that looked tappable weren't (and the reverse), no sense of what's saved, editing felt hidden, and the writing screen felt like a form.

**Writing screen**
- Talk it / Type it is now a clear two-tab switch at the top
- The prompt sits inside the writing card as its heading, in plain human words, with a shuffle button; tapping anywhere on the card puts the cursor in it; the placeholder clears on focus
- Browser spellcheck (red underlines) is on
- Soft length limit: a note at 1,300 words, a hard stop at 1,500
- If someone writes something very heavy (self-harm words), a gentle support card shows Tele-MANAS 14416 and findahelpline.com. Nothing is sent anywhere
- "Spotted for your page" is now "Going on your page", with an info button and × on each chip to leave it off
- Removed the "I'll look for…" line

**Editor**
- Tap empty space to deselect; double-click an empty photo to add one
- Rotate and resize handles have icons and matching cursors
- Bring to front and Send to back; Cmd/Ctrl + Z, Shift+Z, Y, D, C, V, [ and ]
- Fonts now really change, plus S/M/L/XL size; the page tidies itself after a bigger font
- Mood is editable: mood word, a doodle (default), face, or emoji
- Name tag relation is editable, with quick picks
- Edit panels have Save and Cancel and say what they edit ("Edit name tag")
- One panel pattern: side panel on desktop, bottom sheet on phone
- Item tools and Remix float over the page, so page switching is always visible
- Remove page sits next to Add page, with a confirm
- Paper changes all pages by default ("only this page" option)
- "Saved" status in the top bar; Surprise me moved to the top bar; sounds toggle moved into Style
- New tape-roll icon; stickers get a white die-cut edge; "words and labels" previews show the real look
- The how-to hint stays until you move something, with a close button
- Smoother dragging on desktop (one update per frame)

**Entry, journal, you**
- Back from a new entry goes to the journal
- Tap the title to rename it; the save toast names the entry
- "Read full story" button above the page (no envelope); no word counts
- Theme, mood and look shown as plain text, not pill buttons; same for the date on Home
- New journal cover: kraft notebook with your name on a label
- Name: letters and spaces only, 2 to 24, with Save and a "Saved" confirmation
- Six background music moods to pick from
- No more lock icons (they read as "paid")
- Feedback row appears once the Google Form link is pasted into `FEEDBACK_URL` in `src/screens/You.jsx`

**Desktop:** tuned for 150% zoom (about 1280×720), hover states on things you can press.

## v0.9.1 (30 Dec 2026)
**Why:** Vidushi: talking and typing felt like two separate screens, and the box looked like an input you couldn't type in.
- Talk it / Type it tabs removed. One writing card: type any time, or tap the orange mic in the box's corner and talk
- Spoken words land in the same box after what you typed; the box is locked while recording, editable again after stop
- The cassette stays above the box and spins (with a REC timer) while the mic is on
- Cassette label straightened: centred, one line, even spacing
- Home's Talk button starts the mic straight away; browsers without speech get a plain typing box
