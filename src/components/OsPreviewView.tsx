import { useState } from 'react';
import { Folder, Terminal, Settings, Compass, Search } from 'lucide-react';
import type { IconAsset } from '../types/icon';
import { ProcessedIconCanvas } from './ProcessedIconCanvas';

interface OsPreviewViewProps {
  activeIcon: IconAsset;
  onDownloadIcns: () => void;
  onDownloadIco: () => void;
}

type DesktopTone = 'light' | 'dark';

export function OsPreviewView({
  activeIcon,
  onDownloadIcns,
  onDownloadIco,
}: OsPreviewViewProps) {
  const [tone, setTone] = useState<DesktopTone>('dark');
  const [hoveredDockIdx, setHoveredDockIdx] = useState<number | null>(null);

  const isDarkWallpaper = tone === 'dark';

  const wallpaperBg = isDarkWallpaper
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950'
    : 'bg-gradient-to-br from-sky-100 via-slate-100 to-indigo-100';

  const appLabel = activeIcon.appName.trim() || 'Desktop App';

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-6 py-8">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Operating System Context Preview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Inspect <span className="font-medium text-slate-900 dark:text-slate-200">{appLabel}</span> at native optical scales across macOS, Windows 11, and Linux.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setTone('light')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tone === 'light'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Light Wallpaper
            </button>
            <button
              type="button"
              onClick={() => setTone('dark')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tone === 'dark'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Dark Wallpaper
            </button>
          </div>
        </div>
      </div>

      {/* 1. macOS Dock & Finder */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              macOS Dock &amp; Finder
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Superellipse squircle · 9.8% HIG safe margin · Hover icons to test dock magnification
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadIcns}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Download .icns
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* macOS Desktop + Dock */}
          <div
            className={`lg:col-span-8 relative flex flex-col justify-between min-h-[260px] rounded-xl border border-slate-200 dark:border-slate-800 p-6 overflow-hidden ${wallpaperBg}`}
          >
            {/* Simulated macOS Menu Bar */}
            <div
              className={`flex items-center justify-between text-xs px-3 py-1.5 rounded-lg backdrop-blur-md ${
                isDarkWallpaper
                  ? 'bg-slate-950/50 text-slate-200'
                  : 'bg-white/65 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="font-semibold">{appLabel}</span>
                <span className="opacity-75">File</span>
                <span className="opacity-75">Edit</span>
                <span className="opacity-75">View</span>
                <span className="opacity-75">Window</span>
              </div>
              <span className="font-mono text-[11px] tabular-nums opacity-75">10:42 AM</span>
            </div>

            {/* Frosted macOS Dock */}
            <div className="flex justify-center pt-10">
              <div
                onMouseLeave={() => setHoveredDockIdx(null)}
                className={`flex items-end gap-3 px-4 py-2.5 rounded-2xl border backdrop-blur-xl ${
                  isDarkWallpaper
                    ? 'bg-slate-900/55 border-white/15'
                    : 'bg-white/55 border-white/60 shadow-sm'
                }`}
              >
                {[
                  { label: 'Finder', icon: Folder, bg: 'from-sky-500 to-blue-600' },
                  { label: 'Safari', icon: Compass, bg: 'from-cyan-500 to-blue-500' },
                ].map((sys, idx) => {
                  const IconComp = sys.icon;
                  const scale = hoveredDockIdx === idx ? 'scale-125 -translate-y-1.5' : '';
                  return (
                    <div
                      key={sys.label}
                      onMouseEnter={() => setHoveredDockIdx(idx)}
                      className="flex flex-col items-center gap-1 transition-transform duration-150"
                    >
                      <div
                        className={`w-12 h-12 rounded-[11px] bg-gradient-to-b ${sys.bg} flex items-center justify-center text-white shadow-sm transition-transform duration-150 ${scale}`}
                      >
                        <IconComp className="w-6 h-6" strokeWidth={1.75} />
                      </div>
                      <span className="h-1 w-1 rounded-full opacity-0" />
                    </div>
                  );
                })}

                {/* User's Active App Icon (Running) */}
                <div
                  onMouseEnter={() => setHoveredDockIdx(2)}
                  className="relative flex flex-col items-center gap-1"
                >
                  {hoveredDockIdx === 2 && (
                    <div className="absolute -top-9 px-2.5 py-1 rounded-md bg-slate-900/90 text-white text-[11px] font-medium whitespace-nowrap">
                      {appLabel}
                    </div>
                  )}
                  <div
                    className={`transition-transform duration-150 ${
                      hoveredDockIdx === 2 ? 'scale-125 -translate-y-2' : ''
                    }`}
                  >
                    <ProcessedIconCanvas
                      sourceUrl={activeIcon.sourceUrl}
                      adjustments={activeIcon.adjustments}
                      displaySize={56}
                      renderResolution={128}
                      forceMask="squircle"
                      forceMacosMargin={true}
                      alt={`${appLabel} macOS dock icon`}
                    />
                  </div>
                  <span
                    className={`h-1 w-1 rounded-full ${
                      isDarkWallpaper ? 'bg-white/85' : 'bg-slate-800/80'
                    }`}
                    title="Running application indicator"
                  />
                </div>

                {[
                  { label: 'Terminal', icon: Terminal, bg: 'from-slate-800 to-slate-950' },
                  { label: 'Settings', icon: Settings, bg: 'from-slate-400 to-slate-600' },
                ].map((sys, offset) => {
                  const idx = offset + 3;
                  const IconComp = sys.icon;
                  const scale = hoveredDockIdx === idx ? 'scale-125 -translate-y-1.5' : '';
                  return (
                    <div
                      key={sys.label}
                      onMouseEnter={() => setHoveredDockIdx(idx)}
                      className="flex flex-col items-center gap-1 transition-transform duration-150"
                    >
                      <div
                        className={`w-12 h-12 rounded-[11px] bg-gradient-to-b ${sys.bg} flex items-center justify-center text-white shadow-sm transition-transform duration-150 ${scale}`}
                      >
                        <IconComp className="w-6 h-6" strokeWidth={1.75} />
                      </div>
                      <span className="h-1 w-1 rounded-full opacity-0" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* macOS Finder Applications List */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Finder / Applications
              </span>
              <span className="font-mono text-[11px] text-slate-400">16px &amp; 32px</span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs flex-1">
              <div className="flex items-center justify-between px-4 py-2.5 bg-blue-50/70 dark:bg-blue-950/35">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ProcessedIconCanvas
                    sourceUrl={activeIcon.sourceUrl}
                    adjustments={activeIcon.adjustments}
                    displaySize={20}
                    renderResolution={40}
                    forceMask="squircle"
                    forceMacosMargin={true}
                  />
                  <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {appLabel}.app
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                  148 MB
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-400 truncate">Activity Monitor.app</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">12 MB</span>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-400 truncate">Terminal.app</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">8 MB</span>
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center gap-3">
              <ProcessedIconCanvas
                sourceUrl={activeIcon.sourceUrl}
                adjustments={activeIcon.adjustments}
                displaySize={36}
                renderResolution={72}
                forceMask="squircle"
                forceMacosMargin={true}
              />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                  {appLabel}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Spotlight Result · 32pt @2x
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Windows 11 & Linux Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Windows 11 Taskbar & Desktop */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Windows 11 Desktop &amp; Taskbar
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Full-bleed multi-res ICO · 16px, 24px, 32px, 48px, 256px
              </p>
            </div>
            <button
              type="button"
              onClick={onDownloadIco}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Download .ico
            </button>
          </div>

          <div
            className={`relative flex flex-col justify-between min-h-[240px] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden ${wallpaperBg}`}
          >
            {/* Desktop shortcut */}
            <div className="p-6 flex items-start gap-6">
              <div className="flex flex-col items-center gap-1.5 w-20 text-center">
                <ProcessedIconCanvas
                  sourceUrl={activeIcon.sourceUrl}
                  adjustments={activeIcon.adjustments}
                  displaySize={48}
                  renderResolution={96}
                  forceMacosMargin={false}
                  alt={`${appLabel} Windows desktop shortcut`}
                />
                <span
                  className={`text-[11px] font-medium leading-tight drop-shadow-xs ${
                    isDarkWallpaper ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {appLabel}
                </span>
              </div>
            </div>

            {/* Windows 11 Taskbar */}
            <div
              className={`h-12 px-4 flex items-center justify-between border-t backdrop-blur-xl ${
                isDarkWallpaper
                  ? 'bg-slate-950/80 border-white/10 text-slate-200'
                  : 'bg-white/80 border-slate-200/80 text-slate-800'
              }`}
            >
              <div className="w-16" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md flex items-center justify-center bg-blue-600/90 text-white text-[10px] font-bold">
                  W
                </div>
                <div
                  className={`h-8 px-2.5 rounded-md flex items-center gap-1.5 text-[11px] ${
                    isDarkWallpaper ? 'bg-white/10 text-slate-300' : 'bg-slate-900/5 text-slate-600'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                </div>
                <div
                  className={`relative w-9 h-9 rounded-md flex items-center justify-center ${
                    isDarkWallpaper ? 'bg-white/12' : 'bg-slate-900/8'
                  }`}
                >
                  <ProcessedIconCanvas
                    sourceUrl={activeIcon.sourceUrl}
                    adjustments={activeIcon.adjustments}
                    displaySize={24}
                    renderResolution={48}
                    forceMacosMargin={false}
                    alt={`${appLabel} Windows taskbar icon`}
                  />
                  <span className="absolute bottom-0.5 w-3.5 h-0.5 rounded-full bg-blue-500" />
                </div>
                <div className="w-8 h-8 rounded-md flex items-center justify-center opacity-60">
                  <Folder className="w-4 h-4" />
                </div>
              </div>
              <div className="font-mono text-[11px] tabular-nums opacity-75">10:42</div>
            </div>
          </div>
        </div>

        {/* Linux GNOME Launcher */}
        <div className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Linux GNOME Launcher
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Freedesktop hicolor theme · 16px to 512px PNG + .desktop entry
            </p>
          </div>

          <div
            className={`flex flex-col justify-between min-h-[240px] rounded-xl border border-slate-200 dark:border-slate-800 p-6 ${
              isDarkWallpaper ? 'bg-slate-900' : 'bg-slate-100'
            }`}
          >
            <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto w-full pt-2">
              <div className="flex flex-col items-center gap-2 p-2.5 rounded-xl bg-blue-500/12 border border-blue-500/25">
                <ProcessedIconCanvas
                  sourceUrl={activeIcon.sourceUrl}
                  adjustments={activeIcon.adjustments}
                  displaySize={56}
                  renderResolution={128}
                  forceMacosMargin={false}
                  alt={`${appLabel} Linux launcher icon`}
                />
                <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate max-w-full">
                  {appLabel}
                </span>
              </div>
              {[
                { name: 'Files', icon: Folder },
                { name: 'Console', icon: Terminal },
              ].map((item) => {
                const IconComp = item.icon;
                return (
                  <div
                    key={item.name}
                    className="flex flex-col items-center justify-center gap-2 p-2.5 rounded-xl"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span className="text-xs text-slate-600 dark:text-slate-400">{item.name}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono">/usr/share/icons/hicolor/</span>
              <span className="font-mono tabular-nums">8 sizes included</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
