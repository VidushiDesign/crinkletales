import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Mic, PenLine, Square, Shuffle, Trash2, Wand2, NotebookPen, Info, X, HeartHandshake } from 'lucide-react';
import { Press, Chip } from '../components/ui.jsx';
import { detect, chipsFor, PROMPTS } from '../lib/generate.js';
import { speechSupported, startListening } from '../lib/speech.js';
import { sound } from '../lib/sound.js';
import { track } from '../lib/track.js';
import { bgMusic } from '../lib/music.js';

// soft limit: pages show the best bits, so very long entries don't help the page
const SOFT_WORDS = 1300;
const MAX_WORDS = 1500;
const MAX_CHARS = 10000;
// if someone writes about wanting to hurt themselves, show a calm support card (never blocks writing)
const HEAVY = /\b(kill(ing)? myself|end(ing)? (my|it all|my life)|want(ed)? to die|wish i (was|were) dead|suicid\w*|self[- ]?harm\w*|hurt(ing)? myself|cut(ting)? myself|no reason to live|better off without me|don'?t want to (be here|live|exist))\b/i;

const MIC_MESSAGES = {
  unsupported: 'Talk mode needs Chrome, Edge or Safari. You can type instead.',
  'not-allowed': 'The mic is blocked here. Allow it in your browser, or type instead.',
  'service-not-allowed': 'The mic is blocked here. Allow it in your browser, or type instead.',
  'audio-capture': 'No microphone found. You can type instead.',
  network: 'Speech needs an internet connection. You can type instead.',
};

export default function Capture({ params = {}, back, onMake }) {
  const [mode, setMode] = useState(params.mode === 'talk' && speechSupported() ? 'talk' : 'type');
  const [text, setText] = useState(params.draft || '');
  const [interim, setInterim] = useState('');
  const [rec, setRec] = useState(false);
  const [secs, setSecs] = useState(0);
  const [micError, setMicError] = useState(params.mode === 'talk' && !speechSupported() ? 'unsupported' : null);
  const [prompt, setPrompt] = useState(params.prompt || PROMPTS[0]);
  const [skipped, setSkipped] = useState([]); // chips the person left off the page
  const [whatsThis, setWhatsThis] = useState(false);
  const [supportSeen, setSupportSeen] = useState(false);
  const stopRef = useRef(null);
  const duckedRef = useRef(false);
  const baseRef = useRef('');
  const taRef = useRef(null);

  const d = useMemo(() => detect(text + ' ' + interim), [text, interim]);
  const chips = chipsFor(d).filter((c) => !skipped.includes(c.k + ':' + c.label));
  const words = d.words;
  const ready = words >= 3;
  const heavy = !supportSeen && HEAVY.test(text + ' ' + interim);
  const onType = (v) => {
    // hard stop at the word limit; a gentle note warns before that
    const parts = v.split(/\s+/);
    setText(parts.length > MAX_WORDS ? parts.slice(0, MAX_WORDS).join(' ') : v);
  };

  useEffect(() => {
    if (!rec) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [rec]);

  const release = () => {
    if (duckedRef.current) {
      duckedRef.current = false;
      bgMusic.unduck();
    }
  };
  useEffect(() => () => {
    stopRef.current?.();
    release();
  }, []);
  useEffect(() => {
    if (!rec) release();
  }, [rec]);
  useEffect(() => {
    if (mode === 'type') setTimeout(() => taRef.current?.focus(), 50);
  }, [mode]);

  const startRec = () => {
    setMicError(null);
    baseRef.current = text ? text.trim() + ' ' : '';
    setSecs(0);
    setRec(true);
    sound.tap();
    if (!duckedRef.current) {
      bgMusic.duck();
      duckedRef.current = true;
    }
    stopRef.current = startListening({
      onText: (fin, int) => {
        setText(baseRef.current + fin);
        setInterim(int);
      },
      onError: (err) => {
        if (err === 'aborted') return;
        setMicError(err);
        setRec(false);
        setInterim('');
        track('mic_error', { err });
      },
      onEnd: () => {
        setRec(false);
        setInterim('');
      },
    });
  };
  const stopRec = () => {
    stopRef.current?.();
    stopRef.current = null;
    setRec(false);
    if (interim) setText((t) => (t + ' ' + interim).trim());
    setInterim('');
  };

  const make = (skip = false) => {
    if (rec) stopRec();
    const full = (text + ' ' + interim).trim();
    track(skip ? 'page_skipped' : 'entry_made', { mode, words: full.split(/\s+/).length });
    onMake(full, mode, skip, skipped);
  };

  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  return (
    <div className="screen capture">
      <header className="topbar">
        <Press variant="icon" aria-label="Back" onClick={back}>
          <ArrowLeft aria-hidden="true" />
        </Press>
        <h1 className="capture-title">New page</h1>
        <span style={{ width: 44 }} />
      </header>

      <div className="mode-switch" role="tablist" aria-label="How do you want to tell it?">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'talk'}
          className={mode === 'talk' ? 'is-active' : ''}
          onClick={() => {
            if (!speechSupported()) setMicError('unsupported');
            setMode('talk');
            sound.tap();
          }}
        >
          <Mic aria-hidden="true" /> <span>Talk it</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'type'}
          className={mode === 'type' ? 'is-active' : ''}
          onClick={() => {
            if (rec) stopRec();
            setMode('type');
            sound.tap();
          }}
        >
          <PenLine aria-hidden="true" /> <span>Type it</span>
        </button>
      </div>

      {mode === 'talk' ? (
        <div className="talk">
          <p className="talk-prompt">
            {prompt}
            <button type="button" className="prompt-shuffle" aria-label="Ask me something else" onClick={() => setPrompt(PROMPTS[(PROMPTS.indexOf(prompt) + 1) % PROMPTS.length])}>
              <Shuffle aria-hidden="true" />
            </button>
          </p>
          <div className={`cassette big ${rec ? 'is-rec' : ''}`}>
            <div className="cassette-label">
              <span className="rec-dot" /> {rec ? `REC ${mm}:${ss}` : 'ready when you are'}
            </div>
            <div className="cassette-reels">
              <span className="reel" />
              <span className="reel" />
            </div>
          </div>
          {micError ? (
            <div className="notice" role="alert">
              <p>{MIC_MESSAGES[micError] || 'Talk mode stopped. You can try again or type instead.'}</p>
              <Press size="sm" onClick={() => setMode('type')}>
                <PenLine aria-hidden="true" /> Type instead
              </Press>
            </div>
          ) : null}
          {!rec && text ? (
            <div className="transcript-edit">
              <label htmlFor="talk-text" className="eyebrow">
                tap to fix any words it misheard
              </label>
              <textarea
                id="talk-text"
                className="story-input small"
                data-clarity-mask="true"
                value={text}
                rows={5}
                spellCheck
                autoCorrect="on"
                maxLength={MAX_CHARS}
                onChange={(e) => onType(e.target.value)}
              />
            </div>
          ) : (
            <div className="transcript" aria-live="polite" data-clarity-mask="true">
              {text || interim ? (
                <>
                  {text} <span className="interim">{interim}</span>
                  {rec ? <span className="caret" aria-hidden="true" /> : null}
                </>
              ) : (
                <span className="muted">Your words will appear here as you talk. Pause as long as you like; it keeps listening until you press stop.</span>
              )}
            </div>
          )}
          <div className="talk-controls">
            <Press
              variant="icon"
              aria-label="Clear"
              sfx="scrunch"
              disabled={!text}
              onClick={() => {
                stopRec();
                setText('');
              }}
            >
              <Trash2 aria-hidden="true" />
            </Press>
            {rec ? (
              <button type="button" className="rec-btn is-rec" aria-label="Stop recording" onClick={stopRec}>
                <Square aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="rec-btn" aria-label="Start recording" onClick={startRec}>
                <Mic aria-hidden="true" />
              </button>
            )}
            <span style={{ width: 44 }} />
          </div>
        </div>
      ) : (
        <div
          className="story-card"
          onClick={(e) => {
            if (e.target === e.currentTarget) taRef.current?.focus();
          }}
        >
          <div className="story-q">
            <label htmlFor="story">{prompt}</label>
            <button type="button" className="prompt-shuffle" aria-label="Ask me something else" onClick={() => setPrompt(PROMPTS[(PROMPTS.indexOf(prompt) + 1) % PROMPTS.length])}>
              <Shuffle aria-hidden="true" />
            </button>
          </div>
          <textarea
            id="story"
            ref={taRef}
            className="story-input"
            data-clarity-mask="true"
            value={text}
            placeholder="Start anywhere. Had chai with Mom after work and it rained…"
            onChange={(e) => onType(e.target.value)}
            rows={8}
            spellCheck
            autoCorrect="on"
            autoCapitalize="sentences"
            maxLength={MAX_CHARS}
          />
        </div>
      )}

      {words >= SOFT_WORDS ? (
        <p className="soft-limit" role="status">
          {words >= MAX_WORDS
            ? 'That’s the most one page can hold. Keep the rest for tomorrow?'
            : 'Getting long. Your page will show the best bits, and the full story is kept.'}
        </p>
      ) : null}

      {heavy ? (
        <div className="support-card" role="region" aria-label="Support">
          <HeartHandshake aria-hidden="true" />
          <div>
            <p>
              <strong>That sounds really heavy.</strong> You don’t have to carry it alone. In India you can call Tele-MANAS on <a href="tel:14416">14416</a>, free and any time. Elsewhere, <a href="https://findahelpline.com" target="_blank" rel="noreferrer">findahelpline.com</a> lists who to call. Or reach out to someone you trust.
            </p>
            <Press size="sm" onClick={() => setSupportSeen(true)}>
              Thanks, I’ll keep writing
            </Press>
          </div>
        </div>
      ) : null}

      {chips.length ? (
        <div className="spotted" aria-live="polite" data-clarity-mask="true">
          <div className="spotted-head">
            <p className="eyebrow">Going on your page</p>
            <button type="button" className="info-btn" aria-expanded={whatsThis} aria-label="What is this?" onClick={() => setWhatsThis((v) => !v)}>
              <Info aria-hidden="true" />
            </button>
          </div>
          {whatsThis ? (
            <p className="spotted-help">
              Crinkletales picks out places, people, food and feelings from your words and turns them into labels and stickers. Tap × to leave one off.
            </p>
          ) : null}
          <div className="chip-row">
            {chips.map((c, i) => (
              <span key={c.k + c.label} className={`chip chip-${c.k} chip-x`} style={{ '--i': i }}>
                <small>{c.k}</small> {c.label}
                <button
                  type="button"
                  aria-label={`Leave ${c.label} off the page`}
                  onClick={() => {
                    sound.scrunch?.();
                    setSkipped((s) => [...s, c.k + ':' + c.label]);
                  }}
                >
                  <X aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="capture-foot">
        <Press variant="primary" size="lg" sfx="paper" disabled={!ready} onClick={() => make(false)}>
          <Wand2 aria-hidden="true" /> Make my page
        </Press>
        <Press variant="ghost" sfx="rustle" disabled={!ready} onClick={() => make(true)}>
          <NotebookPen aria-hidden="true" /> Skip the page, just keep my words
        </Press>
        {!ready ? <p className="muted small">Write a few words to start.</p> : null}
      </div>
    </div>
  );
}
