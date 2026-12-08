'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDownLeft, ArrowUpRight, Circle, X } from 'lucide-react';
import { authedRequest } from '@/lib/authed-fetch';
import { directionTone, displayCents, eventTitle, formatNpr, methodGroup, methodLabel, renderAnnouncement } from '@/lib/notification-speech.js';
import { Announcer, chooseVoice, loadVoices, playChime, speechSupported } from './speech-engine.js';

/**
 * Live transaction notifications for the staff shell.
 *
 * Delivery: a streamed fetch of /api/notifications/stream (server-sent
 * events), reconnecting from the last id seen. After repeated failures it
 * falls back to polling, then retries the stream. Only events that are both
 * new to this session and fresh (under FRESH_MS old) are announced, and each
 * id is announced once per device, so refreshes, reconnects and page changes
 * never replay history. Only one tab per device speaks (Web Locks).
 */

const NotificationContext = createContext(null);
export const useNotifications = () => useContext(NotificationContext);

const DEVICE_KEY = 'shop99_notify_device';
const ANNOUNCED_KEY = 'shop99_notify_announced';
const FRESH_MS = 90 * 1000;
const POLL_MS = 5000;
const POLL_WINDOW_MS = 60 * 1000;
const READY_TIMEOUT_MS = 10 * 1000;
const RECENT_LIMIT = 30;

export const DEFAULT_DEVICE = { muted: false, voice: 'inherit', sound: 'inherit', visual: 'inherit', volume: null, rate: null, language: null, voiceName: null };

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readDevice() {
  try { return { ...DEFAULT_DEVICE, ...JSON.parse(localStorage.getItem(DEVICE_KEY) || '{}') }; } catch { return { ...DEFAULT_DEVICE }; }
}

function claimAnnouncement(id) {
  try {
    const seen = JSON.parse(localStorage.getItem(ANNOUNCED_KEY) || '[]');
    if (seen.includes(id)) return false;
    seen.push(id);
    localStorage.setItem(ANNOUNCED_KEY, JSON.stringify(seen.slice(-300)));
    return true;
  } catch {
    return true;
  }
}

function kathmanduMinutes(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(date);
  const get = (type) => Number(parts.find((part) => part.type === type)?.value || 0);
  return (get('hour') % 24) * 60 + get('minute');
}
const toMinutes = (time) => { const [h, m] = String(time).split(':').map(Number); return h * 60 + m; };

export function inQuietHours(quiet, date = new Date()) {
  if (!quiet?.enabled) return false;
  const now = kathmanduMinutes(date);
  const start = toMinutes(quiet.start);
  const end = toMinutes(quiet.end);
  if (start === end) return false;
  return start < end ? now >= start && now < end : now >= start || now < end;
}

/** Device overrides layered over the shop-wide settings. */
export function effectiveSettings(config, device) {
  if (!config) return null;
  const pick = (key) => (device[key] === 'on' ? true : device[key] === 'off' ? false : Boolean(config[key]));
  return {
    ...config,
    voice: !device.muted && pick('voice'),
    sound: !device.muted && pick('sound'),
    visual: pick('visual'),
    volume: device.volume ?? config.volume,
    rate: device.rate ?? config.rate,
    language: device.language || config.language,
    voiceName: device.voiceName ?? config.voiceName,
  };
}

// Cashier screens use their own copies of these pages.
const CASHIER_ROUTES = [
  ['/admin/retail-sales-history', '/cashier/retail-sales-history'],
  ['/admin/retail-online-orders', '/cashier/retail-online-orders'],
  ['/admin/expenses', '/cashier/expenses'],
];
export function portalHref(link, portal) {
  if (!link) return null;
  if (portal !== 'cashier') return link;
  const match = CASHIER_ROUTES.find(([admin]) => link === admin || link.startsWith(`${admin}/`) || link.startsWith(`${admin}?`));
  return match ? link.replace(match[0], match[1]) : null;
}

async function getJson(url, options) {
  const response = await authedRequest(url, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export function NotificationProvider({ children, portal = 'admin' }) {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [kinds, setKinds] = useState([]);
  const [config, setConfig] = useState(null);
  const [connection, setConnection] = useState('connecting');
  const [voiceStatus, setVoiceStatus] = useState('locked');
  const [device, setDeviceState] = useState(DEFAULT_DEVICE);
  const [toasts, setToasts] = useState([]);
  const cursorRef = useRef(0);
  const seenRef = useRef(new Set());
  const configRef = useRef(null);
  const deviceRef = useRef(DEFAULT_DEVICE);
  const announcerRef = useRef(null);
  const leaderRef = useRef(false);

  const effective = useMemo(() => effectiveSettings(config, device), [config, device]);

  useEffect(() => {
    const stored = readDevice();
    deviceRef.current = stored;
    const frame = requestAnimationFrame(() => setDeviceState(stored));
    announcerRef.current = new Announcer(setVoiceStatus);
    const initial = announcerRef.current.status;
    const statusFrame = requestAnimationFrame(() => setVoiceStatus(initial));
    // Any first click or key press satisfies the browser's autoplay rule.
    const unlock = () => announcerRef.current?.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    // One speaking tab per device; the others stay quiet but still show toasts.
    let release = null;
    if (navigator.locks?.request) {
      navigator.locks.request('shop99-soundbox', () => new Promise((resolve) => { leaderRef.current = true; release = resolve; })).catch(() => {});
    } else {
      leaderRef.current = true;
    }
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(statusFrame);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      announcerRef.current?.clear();
      release?.();
      leaderRef.current = false;
    };
  }, []);

  const setDevice = useCallback((change) => {
    const next = { ...deviceRef.current, ...change };
    deviceRef.current = next;
    setDeviceState(next);
    try { localStorage.setItem(DEVICE_KEY, JSON.stringify(next)); } catch { /* private mode */ }
    if (next.muted) announcerRef.current?.clear();
  }, []);

  const dismissToast = useCallback((id) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);

  const speak = useCallback(async (event, settings) => {
    const voices = await loadVoices();
    const choice = chooseVoice(voices, settings.language, settings.voiceName);
    const text = renderAnnouncement(event, { language: choice.language, custom: settings.formats });
    announcerRef.current?.say(text, { voice: choice.voice, lang: choice.voice?.lang || 'en-IN', volume: settings.volume, rate: settings.rate });
  }, []);

  /** Toast, chime and voice for one fresh event, within every preference. */
  const present = useCallback((event) => {
    try {
      const settings = effectiveSettings(configRef.current, deviceRef.current);
      if (!settings) return;
      if (settings.visual) {
        setToasts((list) => [{ ...event, toastId: `${event.id}` }, ...list.filter((toast) => toast.id !== event.id)].slice(0, 4));
        setTimeout(() => setToasts((list) => list.filter((toast) => toast.id !== event.id)), 8000);
      }
      if (!leaderRef.current || inQuietHours(settings.quiet)) return;
      const groups = String(event.payment_method || '').split('+').filter(Boolean).map(methodGroup);
      const methodAllowed = !groups.length || groups.some((group) => settings.methods?.[group] !== false);
      const kindAllowed = settings.speakKinds?.includes(event.kind);
      if (!methodAllowed || !kindAllowed || (!settings.voice && !settings.sound)) return;
      if (!claimAnnouncement(event.id)) return;
      if (settings.sound) playChime(directionTone(event.direction), settings.volume);
      if (settings.voice) speak(event, settings);
    } catch { /* never let a notification break the page */ }
  }, [speak]);

  const receive = useCallback((incoming, { live }) => {
    const fresh = [];
    for (const item of incoming) {
      if (item.id > cursorRef.current) cursorRef.current = item.id;
      if (seenRef.current.has(item.id)) continue;
      seenRef.current.add(item.id);
      fresh.push(item);
    }
    if (!fresh.length) return;
    setItems((list) => [...fresh].sort((a, b) => b.id - a.id).concat(list.filter((item) => !fresh.some((f) => f.id === item.id))).slice(0, RECENT_LIMIT));
    if (!live) return;
    for (const item of fresh.sort((a, b) => a.id - b.id)) {
      if (Date.now() - Date.parse(item.occurred_at) < FRESH_MS) present(item);
    }
  }, [present]);

  const load = useCallback(async () => {
    const data = await getJson(`/api/notifications?limit=${RECENT_LIMIT}`);
    configRef.current = data.config;
    setConfig(data.config);
    setKinds(data.kinds || []);
    setUnread(data.unread || 0);
    // History is shown, never announced.
    for (const item of data.items || []) seenRef.current.add(item.id);
    setItems(data.items || []);
    cursorRef.current = Math.max(cursorRef.current, Number(data.latestId) || 0);
  }, []);

  useEffect(() => {
    let stopped = false;
    let abort = null;

    const handleFrame = (raw, markReady) => {
      let event = 'message';
      let data = '';
      for (const line of raw.split('\n')) {
        if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) data += line.slice(5).trim();
      }
      if (!data) return;
      let payload;
      try { payload = JSON.parse(data); } catch { return; }
      if (event === 'ready') { markReady(); if (typeof payload.unread === 'number') setUnread(payload.unread); }
      if (event === 'notifications') {
        receive(payload.items || [], { live: true });
        if (typeof payload.unread === 'number') setUnread(payload.unread);
      }
      if (payload.cursor > cursorRef.current) cursorRef.current = payload.cursor;
    };

    const stream = async () => {
      abort = new AbortController();
      let ready = false;
      const timer = setTimeout(() => { if (!ready) abort.abort(); }, READY_TIMEOUT_MS);
      try {
        const response = await authedRequest(`/api/notifications/stream?after=${cursorRef.current}`, { signal: abort.signal, headers: { Accept: 'text/event-stream' } });
        if (!response.ok || !response.body) throw new Error(`stream ${response.status}`);
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let index;
          while ((index = buffer.indexOf('\n\n')) >= 0) {
            const frame = buffer.slice(0, index);
            buffer = buffer.slice(index + 2);
            handleFrame(frame, () => { ready = true; setConnection('live'); });
          }
        }
        if (!ready) throw new Error('stream closed before ready');
      } finally {
        clearTimeout(timer);
      }
    };

    const poll = async () => {
      try {
        const data = await getJson(`/api/notifications?after=${cursorRef.current}&limit=50`);
        receive(data.items || [], { live: true });
        setUnread(data.unread || 0);
        setConnection('polling');
      } catch {
        setConnection('offline');
      }
    };

    (async () => {
      let failures = 0;
      while (!stopped) {
        try {
          if (!configRef.current) await load();
          await stream();
          failures = 0; // a normal end: reconnect straight away from the cursor
        } catch {
          if (stopped) break;
          failures += 1;
          setConnection(failures >= 3 ? 'polling' : 'reconnecting');
        }
        if (stopped) break;
        if (failures >= 3) {
          const until = Date.now() + POLL_WINDOW_MS;
          while (!stopped && Date.now() < until) { await poll(); await sleep(POLL_MS); }
          failures = 1;
        } else if (failures > 0) {
          await sleep(Math.min(30000, 1000 * 2 ** failures));
        }
      }
    })();

    const wake = () => abort?.abort();
    window.addEventListener('online', wake);
    return () => {
      stopped = true;
      abort?.abort();
      window.removeEventListener('online', wake);
    };
  }, [load, receive]);

  const markRead = useCallback(async (ids) => {
    const list = ids.filter((id) => items.some((item) => item.id === id && !item.read));
    if (!list.length) return;
    setItems((current) => current.map((item) => (list.includes(item.id) ? { ...item, read: true } : item)));
    setUnread((count) => Math.max(0, count - list.length));
    try {
      const data = await getJson('/api/notifications', { method: 'POST', body: JSON.stringify({ ids: list }) });
      setUnread(data.unread);
    } catch { /* the next sync corrects the count */ }
  }, [items]);

  const markAllRead = useCallback(async () => {
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    setUnread(0);
    try {
      const data = await getJson('/api/notifications', { method: 'POST', body: JSON.stringify({ all: true }) });
      setUnread(data.unread);
    } catch { /* the next sync corrects the count */ }
  }, []);

  const enableVoice = useCallback(async () => {
    if (deviceRef.current.muted) setDevice({ muted: false });
    await announcerRef.current?.unlock();
  }, [setDevice]);

  /** Speak a sample right now, ignoring quiet hours and per-type rules. */
  const testAnnouncement = useCallback(async (event, overrides = {}) => {
    await announcerRef.current?.unlock();
    const settings = { ...effectiveSettings(configRef.current, deviceRef.current), ...overrides };
    if (settings.sound) playChime(directionTone(event.direction), settings.volume);
    await speak(event, settings);
  }, [speak]);

  const value = useMemo(() => ({
    items, unread, kinds, config, effective, connection, voiceStatus, device, setDevice, enableVoice, markRead, markAllRead,
    testAnnouncement, portal, href: (link) => portalHref(link, portal), reload: load, voiceSupported: speechSupported(),
  }), [items, unread, kinds, config, effective, connection, voiceStatus, device, setDevice, enableVoice, markRead, markAllRead, testAnnouncement, portal, load]);

  return <NotificationContext.Provider value={value}>
    {children}
    <div className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => <NotificationToast key={toast.toastId} event={toast} href={portalHref(toast.link, portal)} onClose={() => dismissToast(toast.id)} onOpen={() => markRead([toast.id])} />)}
    </div>
  </NotificationContext.Provider>;
}

export function ToneIcon({ direction, className = 'h-4 w-4' }) {
  const tone = directionTone(direction);
  if (tone === 'in') return <ArrowDownLeft className={className} aria-label="Money in" />;
  if (tone === 'out') return <ArrowUpRight className={className} aria-label="Money out" />;
  return <Circle className={className} aria-label="No money moved" />;
}

export const TONE_CLASSES = {
  in: { chip: 'bg-emerald-50 text-emerald-700', amount: 'text-emerald-700', bar: 'bg-emerald-500' },
  out: { chip: 'bg-red-50 text-red-700', amount: 'text-red-700', bar: 'bg-red-500' },
  neutral: { chip: 'bg-gray-100 text-gray-600', amount: 'text-gray-700', bar: 'bg-gray-400' },
};

function NotificationToast({ event, href, onClose, onOpen }) {
  const tone = TONE_CLASSES[directionTone(event.direction)];
  const sign = event.direction === 'in' ? '+' : event.direction === 'out' ? '−' : '';
  const body = <>
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${tone.chip}`}><ToneIcon direction={event.direction} /></span>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold text-gray-900">{eventTitle(event)}</span>
      <span className="block truncate text-xs text-gray-500">{[event.reference, methodLabel(event.payment_method), event.actor_name].filter(Boolean).join(' · ')}</span>
    </span>
    <span className={`shrink-0 text-sm font-semibold tabular-nums ${tone.amount}`}>{sign}{formatNpr(displayCents(event))}</span>
  </>;
  return <div role="status" className="pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-xl border border-gray-200 bg-white py-3 pl-4 pr-9 shadow-lg">
    <span className={`absolute inset-y-0 left-0 w-1 ${tone.bar}`} aria-hidden />
    {href ? <Link href={href} onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3">{body}</Link> : <div className="flex min-w-0 flex-1 items-center gap-3">{body}</div>}
    <button type="button" onClick={onClose} aria-label="Dismiss notification" className="absolute right-2 top-2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X className="h-3.5 w-3.5" aria-hidden /></button>
  </div>;
}
