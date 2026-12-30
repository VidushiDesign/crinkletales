import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Mic, Square, Shuffle, Wand2, NotebookPen, Info, X, HeartHandshake } from 'lucide-react';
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
  unsupported: 'Talking needs Chrome, Edge or Safari. You can type instead.',
  'not-allowed': 'The mic is blocked here. Allow it in your browser, or type instead.',
  'service-not-allowed': 'The mic is blocked here. Allow it in your browser, or type instead.',
  'audio-capture': 'No microphone found. You can type instead.',
  network: 'Speech needs an internet connection. You can type instead.',
};

export default function Capture({ params = {}, back, onMake }) {
  const canTalk = speechSupported();
  const [usedMic, setUsedMic] = useState(false); // mode is 'talk' once the mic is used
  const [text, setText] = useState(params.draft || '');
  const [interim, setInterim] = useState('');
  const [rec, setRec] = useState(false);
  const [secs, setSecs] = useState(0);
  const [micError, setMicError] = useState(null);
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
  // from Home's Talk button: start listening straight away; Type: put the cursor in the box
  useEffect(() => {
    if (params.mode === 'talk' && canTalk) startRec();
    else setTimeout(() => taRef.current?.focus(), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRec = () => {
    setMicError(null);
    baseRef.current = text ? text.trim() + ' ' : '';
    setSecs(0);
    setRec(true);
    setUsedMic(true);
    taRef.current?.blur();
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
    setText((t) => (interim ? t + ' ' + interim : t).replace(/\s+$/, '') + ' ');
    setInterim('');
    sound.tap();
  };
  const mode = usedMic ? 'talk' : 'type';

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

      {/* one place to tell it: type any time, or tap the mic and talk (Vidushi, 30 Dec) */}
      <div className={`cassette big ${rec ? 'is-rec' : ''}`} aria-hidden="true">
        <div className="cassette-label">
          <span className="rec-dot" />
          <span>{rec ? `rec ${mm}:${ss}` : canTalk ? 'ready when you are' : 'type your day'}</span>
        </div>
        <div className="cassette-reels">
          <span className="reel" />
          <span className="reel" />
        </div>
      </div>

      <div
        className={`story-card ${rec ? 'is-rec' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !rec) taRef.current?.focus();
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
          value={rec && interim ? `${text} ${interim}`.trim() : text}
          readOnly={rec}
          aria-describedby="story-hint"
          placeholder={canTalk ? 'Type here, or tap the mic and just talk…' : 'Start anywhere. Had chai with Mom after work and it rained…'}
          onChange={(e) => onType(e.target.value)}
          rows={5}
          spellCheck
          autoCorrect="on"
          autoCapitalize="sentences"
          maxLength={MAX_CHARS}
        />
        <div className="story-foot">
          <p id="story-hint" className="story-hint" aria-live="polite">
            {rec
              ? 'Listening… pause as long as you like. Tap stop when you’re done.'
              : usedMic && text
                ? 'Tap the text to fix any words it misheard.'
                : ''}
          </p>
          {canTalk ? (
            rec ? (
              <button type="button" className="rec-btn in-box is-rec" aria-label="Stop recording" onClick={stopRec}>
                <Square aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="rec-btn in-box" aria-label="Talk instead of typing" data-tip="Talk it" onClick={startRec}>
                <Mic aria-hidden="true" />
              </button>
            )
          ) : null}
        </div>
      </div>

      {micError ? (
        <div className="notice" role="alert">
          <p>{MIC_MESSAGES[micError] || 'The mic stopped. Tap it to try again, or keep typing.'}</p>
        </div>
      ) : null}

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
      </div>
    </div>
  );
}
