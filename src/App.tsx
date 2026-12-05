import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_ADJUSTMENTS,
  type GenerationQuality,
  type IconAdjustments,
  type IconAsset,
  type IconConcept,
  type IconStyleId,
} from './types/icon';
import { STARTER_ICONS } from './data/starters';
import { imageUrlToDataUrl } from './lib/iconProcessor';
import { downloadIcnsFile, downloadIcoFile } from './lib/exportBundle';
import { StudioSidebar } from './components/StudioSidebar';
import { StudioWorkbench } from './components/StudioWorkbench';
import { OsPreviewView } from './components/OsPreviewView';
import { ExportView } from './components/ExportView';
import { LibraryView } from './components/LibraryView';

type WorkspaceView = 'studio' | 'preview' | 'export' | 'library';

const STORAGE_KEY = 'appicons.library.v1';

function loadInitialIcons(): IconAsset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_ICONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to starters on storage read failure
  }
  return STARTER_ICONS;
}

export default function App() {
  const [view, setView] = useState<WorkspaceView>('studio');
  const [studioDark, setStudioDark] = useState(false);
  const [icons, setIcons] = useState<IconAsset[]>(loadInitialIcons);
  const [activeIconId, setActiveIconId] = useState<string>(() => {
    const initial = loadInitialIcons();
    return initial[0]?.id ?? STARTER_ICONS[0].id;
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [concepts, setConcepts] = useState<IconConcept[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', studioDark);
  }, [studioDark]);

  useEffect(() => {
    try {
      // Keep localStorage bounded so large generated data URLs don't overflow browser quota
      const trimmed = icons.slice(0, 14);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore quota errors gracefully; in-memory state still works
    }
  }, [icons]);

  const activeIcon = useMemo(
    () => icons.find((i) => i.id === activeIconId) ?? icons[0] ?? STARTER_ICONS[0],
    [icons, activeIconId]
  );

  const handleUpdateAdjustments = (patch: Partial<IconAdjustments>) => {
    setIcons((prev) =>
      prev.map((item) =>
        item.id === activeIcon.id
          ? { ...item, adjustments: { ...item.adjustments, ...patch } }
          : item
      )
    );
  };

  const handleResetAdjustments = () => {
    handleUpdateAdjustments({ ...DEFAULT_ADJUSTMENTS });
  };

  const handleBrainstormConcepts = async (appName: string, description: string) => {
    setIsBrainstorming(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/icons/concepts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate icon concepts.');
      }
      setConcepts(Array.isArray(data.concepts) ? data.concepts : []);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to brainstorm concepts.');
    } finally {
      setIsBrainstorming(false);
    }
  };

  const handleGenerateAi = async (params: {
    appName: string;
    prompt: string;
    style: IconStyleId;
    palette: string;
    quality: GenerationQuality;
    count: number;
  }) => {
    setIsGenerating(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/icons/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Icon generation failed.');
      }
      const generated: Array<{ dataUrl: string; variantLabel: string }> = data.icons ?? [];
      if (generated.length === 0) {
        throw new Error('No icons were returned. Try adjusting your description.');
      }

      const now = Date.now();
      const newAssets: IconAsset[] = generated.map((g, idx) => ({
        id: `ai-${now}-${idx}`,
        appName:
          generated.length > 1
            ? `${params.appName} ${idx + 1}`
            : params.appName,
        prompt: params.prompt,
        style: params.style,
        sourceUrl: g.dataUrl,
        sourceType: 'ai',
        createdAt: now + idx,
        adjustments: { ...DEFAULT_ADJUSTMENTS, scale: 1.03 },
      }));

      setIcons((prev) => [...newAssets, ...prev]);
      setActiveIconId(newAssets[0].id);
      setView('studio');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to generate icon.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefineActive = async (instruction: string, quality: GenerationQuality) => {
    setIsRefining(true);
    setErrorMessage(null);
    try {
      const sourceDataUrl = await imageUrlToDataUrl(activeIcon.sourceUrl);
      const res = await fetch('/api/icons/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: sourceDataUrl,
          instruction,
          quality,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Refinement failed.');
      }

      const refinedAsset: IconAsset = {
        id: `ai-edit-${Date.now()}`,
        appName: activeIcon.appName,
        prompt: `${activeIcon.prompt} — ${instruction}`,
        style: activeIcon.style,
        sourceUrl: data.dataUrl,
        sourceType: 'ai',
        createdAt: Date.now(),
        adjustments: { ...activeIcon.adjustments, scale: 1.03 },
      };

      setIcons((prev) => [refinedAsset, ...prev]);
      setActiveIconId(refinedAsset.id);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to refine icon.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleCreateFromComposer = (appName: string, dataUrl: string, summary: string) => {
    setErrorMessage(null);
    const asset: IconAsset = {
      id: `composer-${Date.now()}`,
      appName,
      prompt: summary,
      style: 'minimal-vector',
      sourceUrl: dataUrl,
      sourceType: 'composer',
      createdAt: Date.now(),
      adjustments: { ...DEFAULT_ADJUSTMENTS, scale: 1.0 },
    };
    setIcons((prev) => [asset, ...prev]);
    setActiveIconId(asset.id);
  };

  const handleUploadFile = (appName: string, dataUrl: string, fileName: string) => {
    setErrorMessage(null);
    const asset: IconAsset = {
      id: `upload-${Date.now()}`,
      appName,
      prompt: `Uploaded from ${fileName}`,
      style: 'minimal-vector',
      sourceUrl: dataUrl,
      sourceType: 'upload',
      createdAt: Date.now(),
      adjustments: { ...DEFAULT_ADJUSTMENTS, scale: 1.0 },
    };
    setIcons((prev) => [asset, ...prev]);
    setActiveIconId(asset.id);
  };

  const handleDeleteIcon = (id: string) => {
    setIcons((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 0) return STARTER_ICONS;
      if (id === activeIconId) {
        setActiveIconId(next[0].id);
      }
      return next;
    });
  };

  const navItems: Array<{ id: WorkspaceView; label: string }> = [
    { id: 'studio', label: 'Studio' },
    { id: 'preview', label: 'OS Preview' },
    { id: 'export', label: 'Export' },
    { id: 'library', label: 'Library' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="h-14 px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => setView('studio')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
        >
          appicons
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label="Workspace navigation" className="flex items-center gap-6 overflow-x-auto">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-blue-700 dark:border-blue-500 text-slate-900 dark:text-slate-100'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setView('export')}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0"
          >
            Export Bundle
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-h-0">
        {view === 'studio' && (
          <div className="flex-1 flex flex-col lg:flex-row min-h-0">
            <StudioSidebar
              activeIcon={activeIcon}
              isGenerating={isGenerating}
              isRefining={isRefining}
              isBrainstorming={isBrainstorming}
              concepts={concepts}
              errorMessage={errorMessage}
              onGenerateAi={handleGenerateAi}
              onBrainstormConcepts={handleBrainstormConcepts}
              onRefineActive={handleRefineActive}
              onCreateFromComposer={handleCreateFromComposer}
              onUploadFile={handleUploadFile}
            />
            <StudioWorkbench
              activeIcon={activeIcon}
              icons={icons}
              isBusy={isGenerating || isRefining}
              busyLabel={
                isRefining
                  ? 'Refining active icon with Gemini...'
                  : 'Generating desktop icon artwork...'
              }
              studioDark={studioDark}
              onToggleStudioDark={() => setStudioDark((v) => !v)}
              onSelectIcon={(id) => setActiveIconId(id)}
              onUpdateAdjustments={handleUpdateAdjustments}
              onResetAdjustments={handleResetAdjustments}
              onDownloadIcns={() => downloadIcnsFile(activeIcon)}
              onDownloadIco={() => downloadIcoFile(activeIcon)}
            />
          </div>
        )}

        {view === 'preview' && (
          <OsPreviewView
            activeIcon={activeIcon}
            onDownloadIcns={() => downloadIcnsFile(activeIcon)}
            onDownloadIco={() => downloadIcoFile(activeIcon)}
          />
        )}

        {view === 'export' && <ExportView activeIcon={activeIcon} />}

        {view === 'library' && (
          <LibraryView
            icons={icons}
            activeIconId={activeIcon.id}
            onSelectIcon={(id) => {
              setActiveIconId(id);
              setView('studio');
            }}
            onDeleteIcon={handleDeleteIcon}
          />
        )}
      </main>
    </div>
  );
}
