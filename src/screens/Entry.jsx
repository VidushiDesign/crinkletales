import { useState } from 'react';
import { ArrowLeft, Pencil, Trash2, BookOpen, Wand2, Share2, Check, X } from 'lucide-react';
import ShareSheet from '../components/ShareSheet.jsx';
import { Press, Confirm } from '../components/ui.jsx';
import Page, { NoteThumb } from '../components/Page.jsx';
import MusicCassette from '../components/MusicCassette.jsx';
import { dateLabel, MOOD_LABEL } from '../lib/generate.js';
import { sound } from '../lib/sound.js';
import { track } from '../lib/track.js';
import { useSettle } from '../lib/settle.js';

export default function Entry({ entry, back, go, onDelete, onUpdate, onMakePages }) {
  // new pages: measure with real fonts and untangle once
  useSettle(entry, onUpdate, (i) => document.querySelectorAll('.spread .page')[i]);
  const [pocket, setPocket] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(null); // editing the title when not null

  if (!entry) {
    return (
      <div className="screen">
        <p className="muted">This page isn’t here anymore.</p>
        <Press onClick={back}>Back</Press>
      </div>
    );
  }

  const togglePocket = () => {
    sound.paper();
    if (!pocket) track('pocket_opened');
    setPocket(!pocket);
  };

  return (
    <div className="screen entry">
      <header className="topbar">
        <Press variant="icon" aria-label="Back" onClick={back}>
          <ArrowLeft aria-hidden="true" />
        </Press>
        {titleDraft === null ? (
          <button
            type="button"
            className="topbar-title title-edit"
            data-clarity-mask="true"
            aria-label={`Rename: ${entry.title}`}
            onClick={() => setTitleDraft(entry.title)}
          >
            <strong>
              <span className="tt">{entry.title}</span> <Pencil aria-hidden="true" />
            </strong>
            <span>{dateLabel(entry.createdAt)}</span>
          </button>
        ) : (
          <form
            className="topbar-title title-form"
            onSubmit={(e) => {
              e.preventDefault();
              const t = titleDraft.trim().replace(/\s+/g, ' ');
              if (t) onUpdate({ ...entry, title: t, updatedAt: Date.now() });
              setTitleDraft(null);
              sound.tap();
            }}
          >
            <label className="sr-only" htmlFor="entry-title">
              Title
            </label>
            <input
              id="entry-title"
              autoFocus
              value={titleDraft}
              maxLength={60}
              data-clarity-mask="true"
              onChange={(e) => setTitleDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setTitleDraft(null)}
            />
            <Press variant="icon" size="sm" type="button" aria-label="Cancel" onClick={() => setTitleDraft(null)}>
              <X aria-hidden="true" />
            </Press>
            <Press variant="icon" size="sm" type="submit" aria-label="Save title">
              <Check aria-hidden="true" />
            </Press>
          </form>
        )}
        <Press variant="icon" aria-label="Delete entry" sfx={null} onClick={() => setConfirm(true)}>
          <Trash2 aria-hidden="true" />
        </Press>
      </header>

      {/* plain text, not pills: these aren't buttons */}
      <p className="entry-sub">
        {entry.theme} · feeling {MOOD_LABEL[entry.mood] || entry.mood} · {entry.style === 'japandi' ? 'Japandi' : 'Pop'} look
      </p>
      {entry.pages.length ? (
        <Press size="sm" variant="ghost" className="story-btn" sfx="paper" aria-expanded={pocket} aria-controls="pocket-story" onClick={togglePocket}>
          <BookOpen aria-hidden="true" /> {pocket ? 'Hide full story' : 'Read full story'}
        </Press>
      ) : null}

      {entry.pages.length && pocket ? (
        <section className="story-panel" id="pocket-story" data-clarity-mask="true">
          <p className="eyebrow">the full story</p>
          <p className="pocket-text">{entry.text}</p>
          <dl className="pocket-meta">
            {entry.people?.length ? (
              <>
                <dt>with</dt>
                <dd>{entry.people.join(', ')}</dd>
              </>
            ) : null}
            {entry.places?.length ? (
              <>
                <dt>where</dt>
                <dd>{entry.places.join(', ')}</dd>
              </>
            ) : null}
            <dt>told by</dt>
            <dd>{entry.mode === 'talk' ? 'talking' : 'typing'}</dd>
          </dl>
        </section>
      ) : null}

      <MusicCassette music={entry.music || null} onChange={(music) => onUpdate({ ...entry, music })} />

      {entry.pages.length ? (
        <div className="spread">
          {entry.pages.map((p, i) => (
            <div className="spread-page" key={p.id}>
              <Page page={p} skin={entry.style} />
              <span className="spread-num">
                {i + 1} / {entry.pages.length}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="note-view">
          <NoteThumb entry={entry} full />
          <p className="muted small center">No page for this one. Just your words.</p>
        </div>
      )}

      <div className="entry-actions">
        {entry.pages.length ? (
          <Press variant="primary" size="lg" sfx="paper" onClick={() => go('editor', { id: entry.id })}>
            <Pencil aria-hidden="true" /> Edit pages
          </Press>
        ) : (
          <Press size="lg" sfx="paper" onClick={() => onMakePages(entry)}>
            <Wand2 aria-hidden="true" /> Make a page from this
          </Press>
        )}
        <Press size="lg" sfx="tap" onClick={() => setSharing(true)}>
          <Share2 aria-hidden="true" /> Share
        </Press>
      </div>

      <ShareSheet
        open={sharing}
        onClose={() => setSharing(false)}
        entry={entry}
        getNodes={() => [...document.querySelectorAll('.spread .page, .note-view .note-thumb')]}
      />

      <Confirm
        open={confirm}
        title="Throw this page away?"
        body="It’s only saved on this device, so it can’t be brought back."
        confirmLabel="Delete"
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          onDelete(entry.id);
        }}
      />
    </div>
  );
}
