// Talk mode: the browser's own speech-to-text (Chrome, Edge, Safari).
// Audio is handled by the browser. We never store recordings.

export function speechSupported() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

// Starts listening. Calls onText(finalText, interimText) as words arrive,
// onError(reason) if the mic is blocked or missing, onEnd() when it stops.
export function startListening({ onText, onError, onEnd, lang = 'en-IN' }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    onError?.('unsupported');
    return () => {};
  }
  let rec;
  let stopped = false;
  let finalText = '';
  try {
    rec = new SR();
  } catch {
    onError?.('unsupported');
    return () => {};
  }
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = true;
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) {
        // each spoken chunk becomes a tidy sentence: capital letter, full stop
        let t = r[0].transcript.trim();
        if (!t) continue;
        t = t.charAt(0).toUpperCase() + t.slice(1);
        finalText += /[.!?]$/.test(t) ? t + ' ' : t + '. ';
      }
      else interim += r[0].transcript;
    }
    onText?.(finalText, interim);
  };
  // Pauses are normal: Chrome reports "no-speech" and ends the session
  // after a few quiet seconds. Those aren't real errors, so we just keep
  // listening until the person presses stop.
  const SOFT = ['no-speech', 'aborted'];
  rec.onerror = (e) => {
    const err = e.error || 'error';
    if (SOFT.includes(err)) return;
    stopped = true;
    onError?.(err);
  };
  let retries = 0;
  const restart = () => {
    if (stopped) return onEnd?.();
    try {
      rec.start();
      retries = 0;
    } catch {
      // the browser may not be ready yet; try again shortly, a few times
      if (++retries <= 5) setTimeout(restart, 300);
      else onEnd?.();
    }
  };
  rec.onend = () => {
    if (stopped) return onEnd?.();
    setTimeout(restart, 150);
  };
  try {
    rec.start();
  } catch {
    onError?.('error');
  }
  return () => {
    stopped = true;
    try {
      rec.stop();
    } catch {
      /* already stopped */
    }
  };
}
