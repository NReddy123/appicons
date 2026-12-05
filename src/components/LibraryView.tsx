import { useMemo, useState } from 'react';
import { Search, Trash2, Download } from 'lucide-react';
import type { IconAsset } from '../types/icon';
import { ProcessedIconCanvas } from './ProcessedIconCanvas';
import { downloadIcnsFile, downloadIcoFile } from '../lib/exportBundle';

interface LibraryViewProps {
  icons: IconAsset[];
  activeIconId: string;
  onSelectIcon: (id: string) => void;
  onDeleteIcon: (id: string) => void;
}

type SourceFilter = 'all' | 'ai' | 'composer' | 'upload' | 'starter';

export function LibraryView({
  icons,
  activeIconId,
  onSelectIcon,
  onDeleteIcon,
}: LibraryViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SourceFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return icons.filter((item) => {
      if (filter !== 'all' && item.sourceType !== filter) return false;
      if (!q) return true;
      return (
        item.appName.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q)
      );
    });
  }, [icons, query, filter]);

  const sourceLabels: Record<IconAsset['sourceType'], string> = {
    ai: 'AI Generated',
    composer: 'Vector Composer',
    upload: 'Uploaded',
    starter: 'Starter',
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Icon Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {icons.length} saved desktop icon {icons.length === 1 ? 'project' : 'projects'} · Stored locally in your browser
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search app name or prompt..."
              className="w-60 pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
            {[
              { id: 'all' as const, label: 'All' },
              { id: 'ai' as const, label: 'AI' },
              { id: 'composer' as const, label: 'Composed' },
              { id: 'upload' as const, label: 'Uploaded' },
              { id: 'starter' as const, label: 'Starters' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No matching icons found
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search filter or generate a new icon in the Studio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const isActive = item.id === activeIconId;
            return (
              <div
                key={item.id}
                className={`rounded-xl border bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isActive
                    ? 'border-blue-600 dark:border-blue-500'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectIcon(item.id)}
                    className="shrink-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    title="Open in Studio"
                  >
                    <ProcessedIconCanvas
                      sourceUrl={item.sourceUrl}
                      adjustments={item.adjustments}
                      displaySize={72}
                      renderResolution={144}
                      alt={item.appName}
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onSelectIcon(item.id)}
                      className="text-left text-base font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 truncate block w-full"
                    >
                      {item.appName || 'Untitled App'}
                    </button>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{sourceLabels[item.sourceType]}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="capitalize">{item.adjustments.mask}</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {item.prompt}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectIcon(item.id)}
                      className="px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0"
                    >
                      {isActive ? 'Editing' : 'Open in Studio'}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadIcnsFile(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                      title="Download macOS .icns"
                    >
                      <Download className="w-3 h-3" />
                      .icns
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadIcoFile(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                      title="Download Windows .ico"
                    >
                      <Download className="w-3 h-3" />
                      .ico
                    </button>
                  </div>

                  {icons.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteIcon(item.id)}
                      aria-label={`Delete ${item.appName}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
