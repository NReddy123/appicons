import { useState } from 'react';
import { Grid3X3, RotateCcw, Download, Sun, Moon } from 'lucide-react';
import {
  DEFAULT_ADJUSTMENTS,
  type IconAdjustments,
  type IconAsset,
  type IconMaskShape,
} from '../types/icon';
import { ProcessedIconCanvas } from './ProcessedIconCanvas';
import { HigGridOverlay } from './HigGridOverlay';

type StageBackdrop = 'light' | 'dark' | 'checker';

interface StudioWorkbenchProps {
  activeIcon: IconAsset;
  icons: IconAsset[];
  isBusy: boolean;
  busyLabel: string;
  studioDark: boolean;
  onToggleStudioDark: () => void;
  onSelectIcon: (id: string) => void;
  onUpdateAdjustments: (patch: Partial<IconAdjustments>) => void;
  onResetAdjustments: () => void;
  onDownloadIcns: () => void;
  onDownloadIco: () => void;
}

const SIZE_LADDER = [16, 32, 48, 64, 128];

const MASK_OPTIONS: Array<{ id: IconMaskShape; label: string }> = [
  { id: 'squircle', label: 'Squircle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
];

export function StudioWorkbench({
  activeIcon,
  icons,
  isBusy,
  busyLabel,
  studioDark,
  onToggleStudioDark,
  onSelectIcon,
  onUpdateAdjustments,
  onResetAdjustments,
  onDownloadIcns,
  onDownloadIco,
}: StudioWorkbenchProps) {
  const [backdrop, setBackdrop] = useState<StageBackdrop>('checker');
  const [showGrid, setShowGrid] = useState(false);

  const adj = activeIcon.adjustments;

  const stageBgClass =
    backdrop === 'light'
      ? 'bg-slate-100'
      : backdrop === 'dark'
        ? 'bg-slate-950'
        : studioDark
          ? 'checker-dark'
          : 'checker-light';

  return (
    <section className="flex-1 min-w-0 flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Contextual Workbench Toolbar */}
      <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {activeIcon.appName || 'Untitled App'}
          </span>
          <span className="text-xs text-slate-400" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
            1024 × 1024 px
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Canvas Backdrop Switch */}
          <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            {[
              { id: 'light' as const, label: 'Light' },
              { id: 'dark' as const, label: 'Dark' },
              { id: 'checker' as const, label: 'Alpha' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBackdrop(item.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  backdrop === item.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Apple HIG Grid Overlay Toggle */}
          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              showGrid
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            HIG Grid
          </button>

          {/* Studio Light/Dark Switch */}
          <button
            type="button"
            onClick={onToggleStudioDark}
            aria-label={studioDark ? 'Switch to light studio theme' : 'Switch to dark studio theme'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {studioDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {studioDark ? 'Light UI' : 'Dark UI'}
          </button>
        </div>
      </div>

      {/* Main Stage + Geometry Controls */}
      <div className="p-6 space-y-6 flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Focal Master Preview Canvas */}
          <div className="xl:col-span-7 space-y-4">
            <div
              className={`relative rounded-xl border border-slate-200 dark:border-slate-800 min-h-[340px] flex flex-col items-center justify-center p-8 overflow-hidden ${stageBgClass}`}
            >
              {isBusy ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-60 h-60 rounded-[52px] bg-slate-200/80 dark:bg-slate-800/80 animate-pulse border border-slate-300/60 dark:border-slate-700/60" />
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {busyLabel}
                  </p>
                </div>
              ) : (
                <div className="relative" style={{ width: 256, height: 256 }}>
                  <ProcessedIconCanvas
                    sourceUrl={activeIcon.sourceUrl}
                    adjustments={adj}
                    displaySize={256}
                    renderResolution={512}
                    alt={`${activeIcon.appName} master desktop icon preview`}
                  />
                  {showGrid && (
                    <HigGridOverlay
                      size={256}
                      darkSurface={backdrop === 'dark' || (backdrop === 'checker' && studioDark)}
                    />
                  )}
                </div>
              )}

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onDownloadIcns}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300/90 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  macOS .icns
                </button>
                <button
                  type="button"
                  onClick={onDownloadIco}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300/90 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Windows .ico
                </button>
              </div>
            </div>

            {/* Desktop Size Ladder */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Optical Size Ladder
                </h2>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  Actual pixel clarity check
                </span>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
                {SIZE_LADDER.map((px) => (
                  <div key={px} className="flex flex-col items-center gap-2">
                    <div
                      className="flex items-center justify-center rounded-lg p-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800"
                      style={{ minWidth: Math.max(px + 12, 36), minHeight: Math.max(px + 12, 36) }}
                    >
                      <ProcessedIconCanvas
                        sourceUrl={activeIcon.sourceUrl}
                        adjustments={adj}
                        displaySize={px}
                        renderResolution={px}
                        alt={`${px}px icon preview`}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {px}px
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Geometry & Optical Mask Inspector */}
          <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Mask &amp; Optical Framing
              </h2>
              <button
                type="button"
                onClick={onResetAdjustments}
                className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Mask Shape */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Silhouette Shape
              </span>
              <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
                {MASK_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateAdjustments({ mask: opt.id })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      adj.mask === opt.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Corner Radius when Rounded */}
            {adj.mask === 'rounded' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                  <span>Corner Radius</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {adj.cornerRadius}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={45}
                  value={adj.cornerRadius}
                  onChange={(e) =>
                    onUpdateAdjustments({ cornerRadius: Number(e.target.value) })
                  }
                  className="w-full accent-blue-700"
                />
              </div>
            )}

            {/* Zoom / Scale */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                <span>Crop / Zoom</span>
                <span className="font-mono tabular-nums text-slate-500">
                  {Math.round(adj.scale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={80}
                max={145}
                value={Math.round(adj.scale * 100)}
                onChange={(e) =>
                  onUpdateAdjustments({ scale: Number(e.target.value) / 100 })
                }
                className="w-full accent-blue-700"
              />
            </div>

            {/* Offset X / Y */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                  <span>Offset X</span>
                  <span className="font-mono tabular-nums text-slate-500">{adj.offsetX}%</span>
                </div>
                <input
                  type="range"
                  min={-20}
                  max={20}
                  value={adj.offsetX}
                  onChange={(e) =>
                    onUpdateAdjustments({ offsetX: Number(e.target.value) })
                  }
                  className="w-full accent-blue-700"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                  <span>Offset Y</span>
                  <span className="font-mono tabular-nums text-slate-500">{adj.offsetY}%</span>
                </div>
                <input
                  type="range"
                  min={-20}
                  max={20}
                  value={adj.offsetY}
                  onChange={(e) =>
                    onUpdateAdjustments({ offsetY: Number(e.target.value) })
                  }
                  className="w-full accent-blue-700"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adj.macosMargin}
                  onChange={(e) =>
                    onUpdateAdjustments({ macosMargin: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <div>
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    macOS Optical Safe Margin (9.8%)
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Adds Apple HIG outer breathing space and subtle ambient shadow
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adj.rimHighlight}
                  onChange={(e) =>
                    onUpdateAdjustments({ rimHighlight: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <div>
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    Top Specular Edge Bevel
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Crisp 1px top-light rim matching native desktop surfaces
                  </div>
                </div>
              </label>
            </div>

            {/* Optional Background Fill (helpful for transparent PNG/SVG uploads) */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Backdrop Fill (for transparent artwork)
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
                {[
                  { id: 'none' as const, label: 'None' },
                  { id: 'solid' as const, label: 'Solid' },
                  { id: 'gradient' as const, label: 'Gradient' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateAdjustments({ backgroundMode: mode.id })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                      adj.backgroundMode === mode.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {adj.backgroundMode !== 'none' && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <span>Color 1</span>
                    <input
                      type="color"
                      value={adj.backgroundColor || DEFAULT_ADJUSTMENTS.backgroundColor}
                      onChange={(e) =>
                        onUpdateAdjustments({ backgroundColor: e.target.value })
                      }
                      className="h-5 w-7 cursor-pointer bg-transparent border-0 p-0"
                    />
                  </label>
                  {adj.backgroundMode === 'gradient' && (
                    <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <span>Color 2</span>
                      <input
                        type="color"
                        value={adj.backgroundColor2 || DEFAULT_ADJUSTMENTS.backgroundColor2}
                        onChange={(e) =>
                          onUpdateAdjustments({ backgroundColor2: e.target.value })
                        }
                        className="h-5 w-7 cursor-pointer bg-transparent border-0 p-0"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Workspace Icon Strip (Quick Switch Between Generated Variations & Starters) */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Recent Icons &amp; Variations
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {icons.length} total
            </span>
          </div>
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {icons.slice(0, 12).map((item) => {
              const selected = item.id === activeIcon.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectIcon(item.id)}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border transition-colors shrink-0 w-24 ${
                    selected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/35'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <ProcessedIconCanvas
                    sourceUrl={item.sourceUrl}
                    adjustments={item.adjustments}
                    displaySize={52}
                    renderResolution={104}
                    alt={item.appName}
                  />
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate w-full text-center">
                    {item.appName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
