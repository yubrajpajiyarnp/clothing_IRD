'use client';

import { useState } from 'react';
import { ChevronDown, NotebookText, Search } from 'lucide-react';
import { PageHeader } from '@/components/commerce/catalog-ui';
import DateRangeFilter from '@/components/ui/date-range-filter';
import { useAuth } from '@/lib/auth-context';
import { useCalendarSystem } from '@/lib/calendar-context';
import { formatCalendarDate } from '@/lib/calendar-system';
import { latestReleaseId, markLatestReleaseRead, releaseNotes } from '@/lib/release-notes';

const sections = [
  ['added', 'New features'],
  ['improved', 'Improvements'],
  ['fixed', 'Bug fixes'],
  ['security', 'Security updates'],
];

export default function ReleaseNotesPage() {
  const { user } = useAuth();
  const { calendarSystem } = useCalendarSystem();
  const [query, setQuery] = useState('');
  const [range, setRange] = useState({ period: '', from: '', to: '' });

  if (user?.role !== 'admin') return null;

  const keywords = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = releaseNotes.filter(release => {
    if ((range.from && release.date < range.from) || (range.to && release.date > range.to)) return false;
    const text = [release.title, release.summary, release.version, ...sections.flatMap(([key]) => release[key])].join(' ').toLowerCase();
    return keywords.every(keyword => text.includes(keyword));
  });

  return <>
    <PageHeader icon={NotebookText} title="Release Notes" description="Browse verified software updates and production releases." />
    <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
        <label className="relative min-w-44 flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-500" aria-hidden />
          <span className="sr-only">Search release notes</span>
          <input className="h-9 w-full rounded-lg border border-gray-200 bg-white py-1 pl-9 pr-3 text-sm text-gray-900"
            type="search" placeholder="Search release notes" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <DateRangeFilter value={range} onChange={setRange} compact />
      </div>
      {results.length ? <ol className="space-y-4 border-l border-gray-200 pl-4 sm:pl-6">
        {results.map(release => {
          const latest = release.id === latestReleaseId;
          return <li key={release.id} className="relative">
            <span aria-hidden className="absolute -left-[21px] top-6 h-2 w-2 rounded-full bg-gray-400 sm:-left-[29px]" />
            <details className="group rounded-xl border border-gray-200 bg-white"
              onToggle={event => { if (latest && event.currentTarget.open) markLatestReleaseRead(user.id); }}>
              <summary className="flex cursor-pointer list-none items-start gap-3 rounded-xl p-4 marker:hidden">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                    <time dateTime={release.date}>{formatCalendarDate(release.date, { calendarSystem })}</time>
                    <span>{release.deployment === 'production' ? 'Production release' : 'Verified in development'}</span>
                    {release.version && <span>Version {release.version}</span>}
                    {latest && <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">Latest</span>}
                  </div>
                  <h2 className="text-base font-semibold text-gray-900">{release.title}</h2>
                  <p className="text-sm text-gray-600">{release.summary}</p>
                </div>
                <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-gray-500 group-open:rotate-180" aria-hidden />
              </summary>
              <div className="grid gap-4 border-t border-gray-200 p-4">
                {sections.filter(([key]) => release[key].length).map(([key, label]) => <section key={key}>
                  <h3 className="text-sm font-semibold text-gray-900">{label}</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-700">
                    {release[key].map(item => <li key={item}>{item}</li>)}
                  </ul>
                </section>)}
              </div>
            </details>
          </li>;
        })}
      </ol> : <p role="status" className="py-8 text-center text-sm text-gray-600">No releases match your search or date range.</p>}
    </div>
  </>;
}
