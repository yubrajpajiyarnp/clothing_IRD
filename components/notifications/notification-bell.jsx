'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Volume2, VolumeX, Wifi, WifiOff } from 'lucide-react';
import { directionTone, displayCents, eventTitle, formatNpr, methodLabel } from '@/lib/notification-speech.js';
import { TONE_CLASSES, ToneIcon, useNotifications } from './notification-provider.jsx';

const CONNECTION_TEXT = {
  live: 'Live', connecting: 'Connecting…', reconnecting: 'Reconnecting…', polling: 'Live updates every few seconds', offline: 'Offline, retrying',
};
const VOICE_TEXT = {
  ready: null,
  locked: 'Voice is waiting for you to enable it in this browser.',
  blocked: 'This browser blocked voice playback. Click to enable it.',
  unsupported: 'This browser cannot speak announcements.',
};

export function timeAgo(iso) {
  const seconds = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (seconds < 45) return 'just now';
  if (seconds < 3600) return `${Math.round(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} h ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Kathmandu' });
}

export function NotificationRow({ event, href, onOpen, compact = false }) {
  const tone = TONE_CLASSES[directionTone(event.direction)];
  const sign = event.direction === 'in' ? '+' : event.direction === 'out' ? '−' : '';
  const content = <>
    <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${tone.chip}`}><ToneIcon direction={event.direction} className="h-3.5 w-3.5" /></span>
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline justify-between gap-2">
        <span className={`truncate text-sm ${event.read ? 'font-medium text-gray-700' : 'font-semibold text-gray-900'}`}>{eventTitle(event)}</span>
        <span className={`shrink-0 text-sm font-semibold tabular-nums ${tone.amount}`}>{sign}{formatNpr(displayCents(event))}</span>
      </span>
      <span className="mt-0.5 block truncate text-xs text-gray-500">
        {[event.reference, methodLabel(event.payment_method), compact ? null : event.actor_name, timeAgo(event.occurred_at)].filter(Boolean).join(' · ')}
      </span>
    </span>
    {!event.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-500" aria-label="Unread" />}
  </>;
  const className = `flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left ${event.read ? '' : 'bg-indigo-50/40'} hover:bg-gray-50`;
  return href
    ? <Link href={href} onClick={onOpen} className={className}>{content}</Link>
    : <button type="button" onClick={onOpen} className={className}>{content}</button>;
}

/** Header bell: unread count, the latest events and a link to the history. */
export function NotificationBell() {
  const notifications = useNotifications();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => { if (!panelRef.current?.contains(event.target)) setOpen(false); };
    const escape = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  if (!notifications) return null;
  const { items, unread, connection, markRead, markAllRead, href, portal, kinds } = notifications;
  if (!kinds.length && connection !== 'connecting') return null;
  const historyHref = portal === 'cashier' ? '/cashier/notifications' : '/admin/notifications';
  const live = connection === 'live' || connection === 'polling';

  return <div ref={panelRef} className="relative">
    <button type="button" className="erp-icon-button relative" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-haspopup="dialog"
      aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} title="Notifications">
      <Bell aria-hidden />
      {unread > 0 && <span className="absolute -right-1 -top-1 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white tabular-nums">{unread > 99 ? '99+' : unread}</span>}
      {!live && connection !== 'connecting' && <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-amber-500" aria-hidden />}
    </button>
    {open && <div role="dialog" aria-label="Notifications" className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(26rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
      <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">Notifications</p>
          <p className="flex items-center gap-1 text-xs text-gray-500">{live ? <Wifi className="h-3 w-3 text-emerald-600" aria-hidden /> : <WifiOff className="h-3 w-3 text-amber-600" aria-hidden />}{CONNECTION_TEXT[connection]}</p>
        </div>
        {unread > 0 && <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-100"><CheckCheck className="h-3.5 w-3.5" aria-hidden />Mark all read</button>}
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-1.5">
        {items.length ? items.slice(0, 12).map((event) => <NotificationRow key={event.id} event={event} compact href={href(event.link)}
          onOpen={() => { markRead([event.id]); if (href(event.link)) setOpen(false); }} />)
          : <p className="px-4 py-8 text-center text-sm text-gray-500">No notifications yet. Sales, refunds and payments appear here as they happen.</p>}
      </div>
      <Link href={historyHref} onClick={() => setOpen(false)} className="block border-t border-gray-200 px-4 py-2.5 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50">View all notifications</Link>
    </div>}
  </div>;
}

/**
 * Mute / unmute for this device. When the browser is holding speech back it
 * turns into the "Enable voice announcements" control.
 */
export function SoundboxToggle() {
  const notifications = useNotifications();
  if (!notifications?.config || !notifications.kinds.length) return null;
  const { device, setDevice, voiceStatus, enableVoice, effective, voiceSupported } = notifications;
  const wantsVoice = Boolean(notifications.config.voice || notifications.config.sound) && !device.muted;
  const needsUnlock = wantsVoice && voiceSupported && (voiceStatus === 'locked' || voiceStatus === 'blocked');
  if (needsUnlock) {
    return <button type="button" onClick={enableVoice} title={VOICE_TEXT[voiceStatus]}
      className="inline-flex h-[var(--erp-control-md)] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100">
      <Volume2 className="h-4 w-4" aria-hidden /><span className="hidden lg:inline">Enable voice announcements</span><span className="lg:hidden">Enable voice</span>
    </button>;
  }
  const muted = device.muted || (!effective?.voice && !effective?.sound);
  return <button type="button" className="erp-icon-button" onClick={() => (device.muted ? enableVoice() : setDevice({ muted: true }))}
    aria-pressed={device.muted} aria-label={device.muted ? 'Unmute announcements on this device' : 'Mute announcements on this device'}
    title={!voiceSupported && !device.muted ? VOICE_TEXT.unsupported : device.muted ? 'Announcements muted on this device' : 'Mute announcements'}>
    {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
  </button>;
}
