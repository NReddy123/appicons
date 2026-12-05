import { useState } from 'react';
import { Download, Copy, Check, Package } from 'lucide-react';
import type { IconAsset } from '../types/icon';
import {
  downloadDesktopBundleZip,
  downloadIcnsFile,
  downloadIcoFile,
  downloadSinglePng,
  generateFrameworkSnippets,
  type ExportTargets,
} from '../lib/exportBundle';
import { slugifyAppName } from '../lib/iconProcessor';
import { ProcessedIconCanvas } from './ProcessedIconCanvas';

interface ExportViewProps {
  activeIcon: IconAsset;
}

type SnippetTab = 'electron' | 'tauri' | 'xcode' | 'linuxDesktop';

export function ExportView({ activeIcon }: ExportViewProps) {
  const [targets, setTargets] = useState<ExportTargets>({
    macos: true,
    windows: true,
    linux: true,
    web: true,
  });
  const [exporting, setExporting] = useState<string | null>(null);
  const [lastExportNote, setLastExportNote] = useState<string | null>(null);
  const [snippetTab, setSnippetTab] = useState<SnippetTab>('electron');
  const [copied, setCopied] = useState(false);

  const slug = slugifyAppName(activeIcon.appName);
  const snippets = generateFrameworkSnippets(activeIcon.appName);

  const runAction = async (key: string, fn: () => Promise<void>, successMessage: string) => {
    setExporting(key);
    setLastExportNote(null);
    try {
      await fn();
      setLastExportNote(successMessage);
    } catch (err) {
      setLastExportNote(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExporting(null);
    }
  };

  const handleZipExport = async () => {
    setExporting('zip');
    setLastExportNote(null);
    try {
      const result = await downloadDesktopBundleZip(activeIcon, targets);
      const kb = Math.round(result.totalBytes / 1024);
      setLastExportNote(
        `Exported ${slug}-desktop-icons.zip (${result.fileCount} files · ${kb.toLocaleString()} KB)`
      );
    } catch (err) {
      setLastExportNote(err instanceof Error ? err.message : 'Failed to build ZIP bundle.');
    } finally {
      setExporting(null);
    }
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippets[snippetTab]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const manifestRows = [
    targets.macos && {
      path: 'macos/AppIcon.icns',
      platform: 'macOS',
      dimensions: '16 – 1024 px (11 chunks)',
      format: 'ICNS binary',
    },
    targets.macos && {
      path: 'macos/AppIcon.appiconset/',
      platform: 'macOS / Xcode',
      dimensions: '16pt – 512pt @1x/@2x + Contents.json',
      format: '10 PNG + JSON',
    },
    targets.windows && {
      path: 'windows/icon.ico',
      platform: 'Windows',
      dimensions: '16, 24, 32, 48, 64, 128, 256 px',
      format: 'ICO binary',
    },
    targets.windows && {
      path: 'windows/icon-{size}.png',
      platform: 'Windows',
      dimensions: '16 – 256 px (7 files)',
      format: 'PNG RGBA',
    },
    targets.linux && {
      path: `linux/hicolor/{size}x{size}/apps/${slug}.png`,
      platform: 'Linux',
      dimensions: '16, 24, 32, 48, 64, 128, 256, 512 px',
      format: '8 PNG + .desktop',
    },
    targets.web && {
      path: 'web/favicon.ico + icon-192 / 512.png',
      platform: 'Web / PWA',
      dimensions: '16, 32, 48, 192, 512 px',
      format: 'ICO + PNG',
    },
    {
      path: `master/${slug}-1024.png`,
      platform: 'Master',
      dimensions: '1024 × 1024 px',
      format: 'PNG RGBA',
    },
  ].filter(Boolean) as Array<{
    path: string;
    platform: string;
    dimensions: string;
    format: string;
  }>;

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <ProcessedIconCanvas
            sourceUrl={activeIcon.sourceUrl}
            adjustments={activeIcon.adjustments}
            displaySize={56}
            renderResolution={128}
            alt={activeIcon.appName}
          />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Export &amp; Desktop Packaging
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              {activeIcon.appName || 'Untitled App'} · Real binary encoders for Apple ICNS, Windows ICO, and Freedesktop Linux bundles
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() =>
              runAction(
                'icns',
                () => downloadIcnsFile(activeIcon),
                `Downloaded ${slug}.icns (11 macOS sizes)`
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting === 'icns' ? 'Encoding...' : 'Download .icns'}
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() =>
              runAction(
                'ico',
                () => downloadIcoFile(activeIcon),
                `Downloaded ${slug}.ico (7 Windows sizes)`
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting === 'ico' ? 'Encoding...' : 'Download .ico'}
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() =>
              runAction(
                'png',
                () => downloadSinglePng(activeIcon, 1024),
                `Downloaded ${slug}-1024x1024.png`
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting === 'png' ? 'Rendering...' : '1024px PNG'}
          </button>
        </div>
      </div>

      {lastExportNote && (
        <div
          role="status"
          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-700 dark:text-slate-200"
        >
          {lastExportNote}
        </div>
      )}

      {/* Bundle Builder + Manifest */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Bundle Targets
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Select the operating systems to package into your project ZIP archive.
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
            {[
              {
                key: 'macos' as const,
                label: 'macOS',
                detail: 'AppIcon.icns + Xcode AppIcon.appiconset',
              },
              {
                key: 'windows' as const,
                label: 'Windows',
                detail: 'Multi-res icon.ico + 16–256px PNGs',
              },
              {
                key: 'linux' as const,
                label: 'Linux',
                detail: 'hicolor PNG hierarchy + .desktop file',
              },
              {
                key: 'web' as const,
                label: 'Web / Companion',
                detail: 'favicon.ico + 192px & 512px PNGs',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-3 px-4 py-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={targets[item.key]}
                  onChange={(e) =>
                    setTargets((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.detail}</div>
                </div>
              </label>
            ))}
          </div>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleZipExport}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors disabled:opacity-50"
          >
            <Package className="w-4 h-4" />
            {exporting === 'zip' ? 'Packaging Archive...' : 'Download Full ZIP Bundle'}
          </button>
        </div>

        {/* Archive Manifest Table */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Archive Manifest
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {manifestRows.length} output groups
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Output Path</th>
                  <th className="py-3 px-4">Platform</th>
                  <th className="py-3 px-4">Dimensions</th>
                  <th className="py-3 px-4 text-right">Format</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {manifestRows.map((row) => (
                  <tr
                    key={row.path}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-slate-900 dark:text-slate-100">
                      {row.path}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{row.platform}</td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                      {row.dimensions}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500 dark:text-slate-400">
                      {row.format}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Desktop Framework Integration Snippets */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Desktop Framework Integration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ready-to-use configuration paths matching your exported ZIP directory structure
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
            {[
              { id: 'electron' as const, label: 'Electron' },
              { id: 'tauri' as const, label: 'Tauri' },
              { id: 'xcode' as const, label: 'Xcode' },
              { id: 'linuxDesktop' as const, label: 'Linux .desktop' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSnippetTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  snippetTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 text-xs text-slate-400">
            <span className="font-mono">
              {snippetTab === 'electron' && 'electron-builder.json5'}
              {snippetTab === 'tauri' && 'src-tauri/tauri.conf.json'}
              {snippetTab === 'xcode' && 'Assets.xcassets/AppIcon.appiconset'}
              {snippetTab === 'linuxDesktop' && `${slug}.desktop`}
            </span>
            <button
              type="button"
              onClick={handleCopySnippet}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-4 text-xs leading-relaxed font-mono overflow-x-auto text-slate-200">
            <code>{snippets[snippetTab]}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
