import { useEffect, useState } from 'react';
import { ShieldCheck, MessageSquare, Trash2, Volume2, VolumeX, PlayCircle, Music, Check } from 'lucide-react';
import { TRACKS, bgMusic } from '../lib/music.js';
import { Press, Confirm, Chip } from '../components/ui.jsx';
import { track } from '../lib/track.js';

// Vidushi: paste the Google Form link between the quotes.
export const FEEDBACK_URL = '';
export const VERSION = 'v0.9 · round 1';

// letters (any language), spaces, apostrophes, dots and hyphens
const NAME_OK = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
export const cleanName = (s) => s.replace(/\s+/g, ' ').trim();
export const nameError = (s) => {
  const n = cleanName(s);
  if (!n) return '';
  if (n.length < 2) return 'At least 2 letters, please.';
  if (!NAME_OK.test(n)) return 'Letters and spaces only (no numbers or emoji).';
  return '';
};

export default function You({ data, setSettings, onWipe, replayIntro }) {
  const { settings, entries } = data;
  const [confirm, setConfirm] = useState(false);
  const [name, setName] = useState(settings.name || '');
  const [nameSaved, setNameSaved] = useState(false);
  const [trackId, setTrackId] = useState(bgMusic.current()?.id);
  useEffect(() => bgMusic.subscribe(() => setTrackId(bgMusic.current()?.id)), []);
  const err = nameError(name);
  const saveName = () => {
    if (err) return;
    const n = cleanName(name);
    if (n === (settings.name || '')) return;
    setSettings({ name: n });
    setName(n);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2200);
    track('name_saved');
  };

  return (
    <div className="screen you">
      <header className="page-head">
        <p className="eyebrow">{VERSION}</p>
        <h1>You</h1>
      </header>

      <section className="card">
        <form
          className="field"
          onSubmit={(e) => {
            e.preventDefault();
            saveName();
          }}
        >
          <label htmlFor="you-name">What should your journal call you?</label>
          <div className="name-row">
            <input
              id="you-name"
              data-clarity-mask="true"
              value={name}
              maxLength={24}
              autoComplete="given-name"
              placeholder="your name (optional)"
              aria-invalid={!!err}
              aria-describedby="name-msg"
              onChange={(e) => {
                setName(e.target.value);
                setNameSaved(false);
              }}
              onBlur={saveName}
            />
            <Press type="submit" size="sm" variant="primary" disabled={!!err || cleanName(name) === (settings.name || '')}>
              Save
            </Press>
          </div>
          <small id="name-msg" className={`field-msg ${err ? 'is-error' : nameSaved ? 'is-ok' : ''}`} role="status">
            {err || (nameSaved ? (
              <>
                <Check aria-hidden="true" /> Saved. Your journal cover now says {cleanName(name)}.
              </>
            ) : (
              `${cleanName(name).length}/24 · letters and spaces`
            ))}
          </small>
        </form>
      </section>

      <section className="card list">
        <button type="button" className="row" onClick={() => setSettings({ sound: !settings.sound })} aria-pressed={settings.sound}>
          {settings.sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          <span>
            <strong>Crinkle sounds</strong>
            <small>paper, tape and sticker sounds</small>
          </span>
          <span className={`switch ${settings.sound ? 'is-on' : ''}`} aria-hidden="true" />
        </button>
        <button type="button" className="row" onClick={() => setSettings({ music: !settings.music })} aria-pressed={settings.music}>
          <Music aria-hidden="true" />
          <span>
            <strong>Background music</strong>
            <small>soft music, made in the app, while you journal</small>
          </span>
          <span className={`switch ${settings.music ? 'is-on' : ''}`} aria-hidden="true" />
        </button>
        {settings.music !== false ? (
          <div className="music-pick" role="radiogroup" aria-label="Pick the background music">
            {TRACKS.map((t) => (
              <Chip key={t.id} active={trackId === t.id} onClick={() => bgMusic.pick(t.id)}>
                {t.title.split(' · ')[0]}
              </Chip>
            ))}
          </div>
        ) : null}
        <button type="button" className="row" onClick={replayIntro}>
          <PlayCircle aria-hidden="true" />
          <span>
            <strong>Replay the intro</strong>
            <small>see how it works again</small>
          </span>
        </button>
        {FEEDBACK_URL ? (
          <a className="row" href={FEEDBACK_URL} target="_blank" rel="noreferrer" onClick={() => track('feedback_clicked')}>
            <MessageSquare aria-hidden="true" />
            <span>
              <strong>Tell me what you think</strong>
              <small>2 minutes, it really helps</small>
            </span>
          </a>
        ) : null}
      </section>

      <section className="card privacy">
        <ShieldCheck aria-hidden="true" />
        <div>
          <strong>Your pages never leave this device.</strong>
          <p className="muted">
            No account, no cloud, no tracking. Stories and photos are saved in this browser only, and nothing about
            what you write or do is sent anywhere. Clearing your browser data clears your journal.
          </p>
        </div>
      </section>

      <Press variant="danger" sfx={null} disabled={!entries.length} onClick={() => setConfirm(true)}>
        <Trash2 aria-hidden="true" /> Delete all my pages
      </Press>

      <p className="muted small center">Crinkletales is free and open source. Made by Vidushi.</p>

      <Confirm
        open={confirm}
        title={`Delete all ${entries.length} pages?`}
        body="This wipes your journal from this device. It can’t be undone."
        confirmLabel="Delete everything"
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          onWipe();
        }}
      />
    </div>
  );
}
