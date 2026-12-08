'use client';

import { LANGUAGES } from '@/lib/notification-speech.js';

/**
 * Browser soundbox: one queue, one voice at a time.
 *
 * Browsers only allow speech and audio after the user has interacted with the
 * page, so the engine starts "locked" until unlock() runs from a click. A
 * phrase that does not start within a few seconds marks the engine "blocked"
 * instead of piling up silently. Nothing here throws into calling code.
 */

const START_TIMEOUT_MS = 3500;
const MAX_QUEUE = 8;

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
}

let voicesPromise = null;
export function loadVoices() {
  if (!speechSupported()) return Promise.resolve([]);
  const now = window.speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  if (!voicesPromise) {
    voicesPromise = new Promise((resolve) => {
      const done = () => resolve(window.speechSynthesis.getVoices());
      window.speechSynthesis.addEventListener?.('voiceschanged', done, { once: true });
      setTimeout(done, 1500);
    }).finally(() => { voicesPromise = null; });
  }
  return voicesPromise;
}

const matches = (voice, code) => voice.lang?.toLowerCase().replace('_', '-').startsWith(code.toLowerCase());

/**
 * The voice for a language, falling back Nepali -> Hindi (both read
 * Devanagari) -> English. `language` is what the text should be rendered in.
 */
export function chooseVoice(voices, language = 'en', voiceName = '') {
  const named = voiceName ? voices.find((voice) => voice.name === voiceName) : null;
  const order = language === 'ne' ? ['ne', 'hi', 'en'] : language === 'hi' ? ['hi', 'en'] : ['en'];
  for (const lang of order) {
    const codes = LANGUAGES.find((item) => item.id === lang).bcp47;
    if (named && codes.some((code) => matches(named, code))) return { voice: named, language: lang, fallback: lang !== language };
    for (const code of codes) {
      const voice = voices.find((item) => matches(item, code));
      if (voice) {
        // Nepali text read by a Hindi voice stays in Nepali.
        const renderAs = language === 'ne' && lang === 'hi' ? 'ne' : lang;
        return { voice, language: renderAs, fallback: lang !== language };
      }
    }
  }
  // No matching voice at all: let the browser pick its default, in English.
  return { voice: null, language: 'en', fallback: language !== 'en' };
}

let audioContext = null;
function context() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  return audioContext;
}

/** A short two-note chime: rising for money in, falling for money out. */
export function playChime(direction = 'neutral', volume = 0.8) {
  try {
    const ctx = context();
    if (!ctx || ctx.state !== 'running') return false;
    const notes = direction === 'in' ? [784, 1175] : direction === 'out' ? [784, 523] : [880];
    const start = ctx.currentTime + 0.02;
    notes.forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const t = start + index * 0.16;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, 0.25 * volume), t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(t);
      oscillator.stop(t + 0.32);
    });
    return true;
  } catch {
    return false;
  }
}

export class Announcer {
  constructor(onStatus = () => {}) {
    this.queue = [];
    this.busy = false;
    this.onStatus = onStatus;
    this.status = speechSupported() ? (this.hasActivation() ? 'ready' : 'locked') : 'unsupported';
  }

  hasActivation() {
    if (typeof navigator === 'undefined') return false;
    const activation = navigator.userActivation;
    return activation ? activation.hasBeenActive : false;
  }

  setStatus(status) {
    if (this.status === status) return;
    this.status = status;
    this.onStatus(status);
  }

  /** Call from a click: satisfies autoplay rules for speech and the chime. */
  async unlock() {
    try {
      const ctx = context();
      if (ctx && ctx.state !== 'running') await ctx.resume();
    } catch { /* chime stays off */ }
    if (!speechSupported()) { this.setStatus('unsupported'); return false; }
    try {
      const primer = new window.SpeechSynthesisUtterance(' ');
      primer.volume = 0;
      window.speechSynthesis.speak(primer);
    } catch { /* reported by the next phrase */ }
    this.setStatus('ready');
    this.drain();
    return true;
  }

  /** Queue a phrase. Older phrases are dropped if many arrive at once. */
  say(text, { voice = null, lang = 'en-IN', volume = 1, rate = 1 } = {}) {
    if (!text || this.status === 'unsupported') return;
    if (this.status === 'locked' && this.hasActivation()) this.setStatus('ready');
    // Locked: drop rather than queue, so nothing old plays once voice is enabled.
    if (this.status === 'locked') return false;
    this.queue.push({ text, voice, lang, volume, rate });
    if (this.queue.length > MAX_QUEUE) this.queue.splice(0, this.queue.length - MAX_QUEUE);
    this.drain();
  }

  clear() {
    this.queue = [];
    try { if (speechSupported()) window.speechSynthesis.cancel(); } catch { /* ignore */ }
    this.busy = false;
  }

  drain() {
    if (this.busy || !this.queue.length || this.status === 'locked' || this.status === 'unsupported') return;
    const item = this.queue.shift();
    this.busy = true;
    let started = false;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      this.busy = false;
      setTimeout(() => this.drain(), 250);
    };
    try {
      const utterance = new window.SpeechSynthesisUtterance(item.text);
      if (item.voice) utterance.voice = item.voice;
      utterance.lang = item.voice?.lang || item.lang;
      utterance.volume = Math.min(1, Math.max(0, item.volume));
      utterance.rate = Math.min(2, Math.max(0.5, item.rate));
      utterance.onstart = () => { started = true; if (this.status !== 'ready') this.setStatus('ready'); };
      utterance.onend = finish;
      utterance.onerror = (event) => {
        if (event?.error === 'not-allowed') this.setStatus('blocked');
        finish();
      };
      window.speechSynthesis.speak(utterance);
      setTimeout(() => {
        if (started || finished) return;
        // Never started: autoplay policy or a stuck engine.
        try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
        this.setStatus(this.hasActivation() ? 'blocked' : 'locked');
        finish();
      }, START_TIMEOUT_MS);
    } catch {
      this.setStatus('blocked');
      finish();
    }
  }
}
