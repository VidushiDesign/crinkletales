# Platform bits

## Saving (`src/lib/storage.js`)
One key in localStorage: `crinkletales:v1` → `{ entries, settings }`. If storage is blocked or full, the app keeps working in memory and shows a toast. Nothing is ever uploaded.

## Sounds (`src/lib/sound.js`)
Made in code with the Web Audio API (shaped noise), so there are no audio files and no licences. paper, tape, sticker, page, tap, scrunch. Muted from the editor or the You screen.

## Talk mode (`src/lib/speech.js`)
The browser's own speech-to-text. Works in Chrome, Edge and Safari; Firefox falls back to typing. Language en-IN. Pauses ("no-speech") are not errors: the session restarts quietly until the person presses stop. After stopping, the transcript becomes editable. Real errors show a "Type instead" button. The mic is blocked inside the claude.ai preview, so test talk mode on the live GitHub Pages link.

## Analytics (`src/lib/track.js`)
Microsoft Clarity: session recordings, heatmaps and rage clicks. Loads only on vidushidesign.github.io and only when `CLARITY_ID` is set. Privacy, two layers: the Clarity project uses **Strict** masking (all text hidden), and every element showing what someone wrote, named, played or photographed carries `data-clarity-mask="true"` (pages, notes, transcript, story box, pocket, titles, memory card, insight line, song name, name field). `track(name, props)` sends named events (entry made, page skipped, style switched, song added...) with small labels only, never text. Clarity's terms say it shouldn't be used on sites aimed at under-18s, so keep that in mind if the audience changes.

## Music (`src/lib/music.js`, `src/lib/compose.js`)
Background music starts after the first tap. Tracks are either composed live in code (`gen`, see `PIECES` in compose.js) or MP3 files in `public/music/`. The background player ducks while recording and while an entry's song plays. Entry songs are Spotify links, shown as a compact 80px Spotify bar in the editor and entry view (embeds only play on the live site). YouTube is not supported: its embed rules require a visible player of at least 200x200px. Spotify cannot autoplay, so people tap play once.

## Sharing (`src/lib/share.js`, `src/components/ShareSheet.jsx`)
Each page on the entry screen is copied into an off-screen frame (Story 540x960 or Post 540x675, dotted vanilla paper, watermark), then html-to-image turns it into a PNG at 2x (1080 wide). If the phone supports sharing files (`navigator.canShare`), the Share button opens the phone's share sheet; otherwise "Save image(s)" downloads them. Nothing leaves the device unless the person shares it.

## Scrolling on phones
Below 900px wide, `.app.has-nav` is `100dvh` tall and `.main` is the only scrolling area (`overflow-y: auto; overscroll-behavior: contain`), with the nav as a normal bar after it. Don't use `window.scrollY` for app screens on phones; scroll `.main` instead.
