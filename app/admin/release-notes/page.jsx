'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, Archive, Bug, ChevronDown, ChevronsDownUp, ChevronsUpDown, History, MinusCircle,
  NotebookText, RefreshCw, Search, ShieldCheck, Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/commerce/catalog-ui';
import DateRangeFilter from '@/components/ui/date-range-filter';
import { useAuth } from '@/lib/auth-context';
import { apiJson } from '@/lib/authed-fetch';
import { useCalendarSystem } from '@/lib/calendar-context';
import { formatCalendarDate } from '@/lib/calendar-system';
import { markLatestReleaseRead, setLatestReleaseKey } from '@/lib/release-notes';

const sections = [
  ['added', 'Added', Sparkles, 'text-emerald-600'],
  ['changed', 'Changed', RefreshCw, 'text-indigo-600'],
  ['fixed', 'Fixed', Bug, 'text-amber-600'],
  ['deprecated', 'Deprecated', AlertTriangle, 'text-orange-600'],
  ['removed', 'Removed', MinusCircle, 'text-rose-600'],
  ['security', 'Security', ShieldCheck, 'text-sky-600'],
];

// Inline Markdown only (bold, italics, code, http(s) links). Everything is rendered as
// React text, so HTML or scripts in release.md are shown as plain text, never run.
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;
function Inline({ text }) {
  return String(text).split(INLINE).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
    if (part.startsWith('**')) return <strong key={index} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={index} className="rounded bg-gray-100 px-1 py-0.5 text-[0.85em]">{part.slice(1, -1)}</code>;
    if (part.startsWith('[')) {
      const [, label, href] = part.match(/^\[([^\]]+)\]\((.+)\)$/);
      return <a key={index} href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">{label}</a>;
    }
    return <em key={index}>{part.slice(1, -1)}</em>;
  });
}

function Sections({ release, compact = false }) {
  const present = sections.filter(([key]) => release.sections?.[key]?.length);
  return <div className={compact ? 'grid gap-3' : 'grid gap-4'}>
    {present.map(([key, label, Icon, tone]) => <section key={key}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
        <Icon className={`h-4 w-4 ${tone}`} aria-hidden />{label}
        <span className="text-xs font-normal text-gray-500">{release.sections[key].length}</span>
      </h3>
      <ul className="mt-1.5 list-disc space-y-1 pl-10 text-sm leading-6 text-gray-700">
        {release.sections[key].map((item, index) => <li key={index}><Inline text={item} /></li>)}
      </ul>
    </section>)}
  </div>;
}

const releaseText = (release) => [release.version, release.title, release.summary,
  ...sections.flatMap(([key]) => release.sections?.[key] || [])].join(' ').toLowerCase();

export default function ReleaseNotesPage() {
  const { user } = useAuth();
  const { calendarSystem } = useCalendarSystem();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState({ period: '', from: '', to: '' });
  const [open, setOpen] = useState(null);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    let live = true;
    apiJson('/api/admin/release-notes')
      .then((result) => {
        if (!live) return;
        setData(result);
        setOpen(new Set(result.latest_key ? [result.latest_key] : []));
        setLatestReleaseKey(result.latest_key);
        // The latest release starts expanded, so opening the page reads it.
        markLatestReleaseRead(user.id, result.latest_key);
      })
      .catch((err) => { if (live) setError(err?.error || 'Could not load release notes.'); });
    return () => { live = false; };
  }, [isAdmin, user?.id]);

  const results = useMemo(() => {
    const keywords = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return (data?.releases || []).filter((release) => {
      if ((range.from && release.date < range.from) || (range.to && release.date > range.to)) return false;
      const text = releaseText(release);
      return keywords.every((keyword) => text.includes(keyword));
    });
  }, [data, query, range]);

  if (!isAdmin) return null;
  const date = (value) => formatCalendarDate(value, { calendarSystem });
  const latest = data?.releases?.[0];
  const searching = query.trim() || range.from || range.to;
  const isOpen = (key) => searching || open?.has(key);
  const toggle = (key, value) => setOpen((current) => {
    const next = new Set(current || []);
    if (value) next.add(key); else next.delete(key);
    return next;
  });
  const problems = data && !['ok'].includes(data.source?.status);

  return <>
    <PageHeader icon={NotebookText} title="Release Notes" description="Verified software updates, newest first." />
    <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {!data && !error && <p role="status" className="py-8 text-center text-sm text-gray-600">Loading release notes…</p>}

      {latest && <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-gray-200 bg-white p-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Current version</p>
          <p className="text-2xl font-semibold text-gray-900">{data.latest_version ? `v${data.latest_version}` : '—'}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <dt className="text-gray-500">Latest release</dt><dd className="text-gray-900"><time dateTime={latest.date}>{date(latest.date)}</time></dd>
          <dt className="text-gray-500">Releases</dt><dd className="text-gray-900">{data.releases.length}</dd>
        </dl>
      </div>}

      {data && !data.archived && <p role="status" className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        <Archive className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        The release archive is not set up on this database yet, so these notes are read straight from the release files and are not saved. Ask your technician to run the database update.
      </p>}
      {problems && <details className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-medium marker:hidden">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
          {{ missing: 'release.md was not found.', empty: 'release.md has no releases.', unreadable: 'release.md could not be read.' }[data.source.status]
            || `release.md has ${data.source.errors.length} problem${data.source.errors.length === 1 ? '' : 's'}. Those releases were not imported.`}
          <span className="font-normal">Saved releases below are unaffected.</span>
        </summary>
        {data.source.errors.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-6">
          {data.source.errors.map((item, index) => <li key={index}>Line {item.line}: {item.message}</li>)}
        </ul>}
      </details>}

      {data && <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
        <label className="relative min-w-44 flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-500" aria-hidden />
          <span className="sr-only">Search by version, feature or keyword</span>
          <input className="h-9 w-full rounded-lg border border-gray-200 bg-white py-1 pl-9 pr-3 text-sm text-gray-900"
            type="search" placeholder="Search by version, feature or keyword" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <DateRangeFilter value={range} onChange={setRange} compact />
        {!searching && <div className="flex gap-1">
          <button type="button" className="erp-icon-button" title="Expand all" aria-label="Expand all releases"
            onClick={() => setOpen(new Set(data.releases.map((r) => r.key)))}><ChevronsUpDown aria-hidden /></button>
          <button type="button" className="erp-icon-button" title="Collapse all" aria-label="Collapse all releases"
            onClick={() => setOpen(new Set())}><ChevronsDownUp aria-hidden /></button>
        </div>}
      </div>}

      {data && (results.length ? <ol className="space-y-4 border-l border-gray-200 pl-4 sm:pl-6">
        {results.map((release) => {
          const isLatest = release.key === data.latest_key;
          const expanded = !!isOpen(release.key);
          return <li key={release.key} className="relative">
            <span aria-hidden className={`absolute -left-[21px] top-6 h-2 w-2 rounded-full sm:-left-[29px] ${isLatest ? 'bg-indigo-500' : 'bg-gray-400'}`} />
            <details className="group rounded-xl border border-gray-200 bg-white" open={expanded}
              onToggle={(event) => { if (!searching && event.currentTarget.open !== expanded) toggle(release.key, event.currentTarget.open); }}>
              <summary className="flex cursor-pointer list-none items-start gap-3 rounded-xl p-4 marker:hidden">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                    {release.version && <span className="rounded-md bg-gray-100 px-2 py-0.5 font-mono font-semibold text-gray-900">v{release.version}</span>}
                    <time dateTime={release.date}>{date(release.date)}</time>
                    <span aria-hidden>·</span>
                    <span>{release.deployment === 'production' ? 'Production release' : 'Verified in development'}</span>
                    {release.revision > 1 && <span className="inline-flex items-center gap-1"><History className="h-3 w-3" aria-hidden />Revised</span>}
                    {isLatest && <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">Latest</span>}
                  </div>
                  <h2 className="text-base font-semibold text-gray-900">{release.title || (release.version ? `Version ${release.version}` : 'Update')}</h2>
                  {release.summary && <p className="text-sm text-gray-600"><Inline text={release.summary} /></p>}
                </div>
                <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-gray-500 group-open:rotate-180" aria-hidden />
              </summary>
              <div className="grid gap-4 border-t border-gray-200 p-4">
                <Sections release={release} />
                {release.previous?.length > 0 && <details className="rounded-lg border border-gray-200 p-3">
                  <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-gray-700 marker:hidden">
                    <History className="h-4 w-4 text-gray-500" aria-hidden />
                    Revision {release.revision}{release.updated_at ? `, updated ${date(String(release.updated_at).slice(0, 10))}` : ''} · {release.previous.length} earlier {release.previous.length === 1 ? 'version' : 'versions'} of these notes
                  </summary>
                  <ol className="mt-3 space-y-4">
                    {release.previous.map((old) => <li key={old.revision} className="border-l-2 border-gray-200 pl-3">
                      <p className="mb-2 text-xs text-gray-500">Revision {old.revision}{old.imported_at ? `, saved ${date(String(old.imported_at).slice(0, 10))}` : ''}</p>
                      <Sections release={old} compact />
                    </li>)}
                  </ol>
                </details>}
              </div>
            </details>
          </li>;
        })}
      </ol> : <p role="status" className="py-8 text-center text-sm text-gray-600">
        {data.releases.length ? 'No releases match your search or date range.' : 'No releases have been published yet.'}
      </p>)}
    </div>
  </>;
}
