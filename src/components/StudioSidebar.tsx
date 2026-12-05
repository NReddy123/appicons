import { useRef, useState } from 'react';
import { Upload, Lightbulb, RefreshCw } from 'lucide-react';
import {
  ICON_STYLES,
  type GenerationQuality,
  type IconAsset,
  type IconConcept,
  type IconStyleId,
} from '../types/icon';
import { PALETTE_PRESETS } from '../data/starters';
import {
  DEFAULT_COMPOSER,
  renderComposerToDataUrl,
  type ComposerConfig,
  type ComposerSymbol,
} from '../lib/monogramCanvas';

export type CreatorTab = 'ai' | 'composer' | 'upload';

interface StudioSidebarProps {
  activeIcon: IconAsset;
  isGenerating: boolean;
  isRefining: boolean;
  isBrainstorming: boolean;
  concepts: IconConcept[];
  errorMessage: string | null;
  onGenerateAi: (params: {
    appName: string;
    prompt: string;
    style: IconStyleId;
    palette: string;
    quality: GenerationQuality;
    count: number;
  }) => Promise<void>;
  onBrainstormConcepts: (appName: string, description: string) => Promise<void>;
  onRefineActive: (instruction: string, quality: GenerationQuality) => Promise<void>;
  onCreateFromComposer: (appName: string, dataUrl: string, summary: string) => void;
  onUploadFile: (appName: string, dataUrl: string, fileName: string) => void;
}

const COMPOSER_SYMBOLS: Array<{ id: ComposerSymbol; label: string }> = [
  { id: 'terminal', label: 'Terminal' },
  { id: 'monogram', label: 'Monogram' },
  { id: 'layers', label: 'Layers' },
  { id: 'cube', label: 'Cube' },
  { id: 'compass', label: 'Compass' },
  { id: 'waveform', label: 'Audio' },
  { id: 'bolt', label: 'Utility' },
];

export function StudioSidebar({
  activeIcon,
  isGenerating,
  isRefining,
  isBrainstorming,
  concepts,
  errorMessage,
  onGenerateAi,
  onBrainstormConcepts,
  onRefineActive,
  onCreateFromComposer,
  onUploadFile,
}: StudioSidebarProps) {
  const [tab, setTab] = useState<CreatorTab>('ai');
  const [appName, setAppName] = useState(activeIcon.appName || 'PulseDiff');
  const [prompt, setPrompt] = useState(
    'Two interlocking precision steel caliper blades forming a clean geometric diff prism'
  );
  const [style, setStyle] = useState<IconStyleId>('macos-sculpted');
  const [palette, setPalette] = useState(PALETTE_PRESETS[0].value);
  const [quality, setQuality] = useState<GenerationQuality>('standard');
  const [count, setCount] = useState<number>(2);

  const [refineInstruction, setRefineInstruction] = useState('');
  const [composer, setComposer] = useState<ComposerConfig>(DEFAULT_COMPOSER);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmitGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;
    await onGenerateAi({
      appName: appName.trim() || 'Desktop App',
      prompt: prompt.trim(),
      style,
      palette,
      quality,
      count,
    });
  };

  const handleSubmitRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineInstruction.trim() || isRefining) return;
    await onRefineActive(refineInstruction.trim(), quality);
    setRefineInstruction('');
  };

  const handleApplyConcept = (concept: IconConcept) => {
    setPrompt(concept.prompt);
    const validStyle = ICON_STYLES.some((s) => s.id === concept.suggestedStyle)
      ? concept.suggestedStyle
      : 'macos-sculpted';
    setStyle(validStyle);
    setPalette(concept.palette);
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Custom Icon';
        onUploadFile(appName.trim() || cleanName, reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyComposer = () => {
    const dataUrl = renderComposerToDataUrl(composer);
    if (!dataUrl) return;
    onCreateFromComposer(
      appName.trim() || 'Geometric App',
      dataUrl,
      `Composed ${composer.symbol} emblem`
    );
  };

  return (
    <aside className="w-full lg:w-[390px] xl:w-[410px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
      {/* Mode selector */}
      <div className="p-5 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200/80 dark:border-slate-800">
          {[
            { id: 'ai' as const, label: 'AI Generate' },
            { id: 'composer' as const, label: 'Composer' },
            { id: 'upload' as const, label: 'Upload' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`py-2 px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="p-5 space-y-6 flex-1 overflow-y-auto">
        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 leading-relaxed"
          >
            {errorMessage}
          </div>
        )}

        {/* Shared App Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="app-name-input"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Application Name
          </label>
          <input
            id="app-name-input"
            type="text"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            placeholder="e.g. Chronos, VaultDB, Kestrel"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {/* TAB 1: AI GENERATOR */}
        {tab === 'ai' && (
          <form onSubmit={handleSubmitGenerate} className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="icon-prompt"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Icon Subject &amp; Metaphor
                </label>
                <button
                  type="button"
                  disabled={isBrainstorming || (!appName.trim() && !prompt.trim())}
                  onClick={() => onBrainstormConcepts(appName, prompt)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {isBrainstorming ? 'Thinking...' : 'Suggest Concepts'}
                </button>
              </div>
              <textarea
                id="icon-prompt"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe a single crisp physical or geometric symbol (e.g. brass surveyor's compass, folded steel origami crane, luminous glass prism)..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none leading-relaxed"
              />
            </div>

            {/* Concept suggestions from Gemini */}
            {concepts.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Suggested Visual Directions
                </div>
                <div className="space-y-2">
                  {concepts.map((c, idx) => (
                    <button
                      key={`${c.title}-${idx}`}
                      type="button"
                      onClick={() => handleApplyConcept(c)}
                      className="w-full text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 hover:border-blue-500 dark:hover:border-blue-500 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {c.title}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        {c.visualMetaphor}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Style selector */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Visual Direction
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ICON_STYLES.map((item) => {
                  const active = style === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStyle(item.id)}
                      className={`text-left rounded-lg border px-3 py-2.5 transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/35 text-slate-900 dark:text-slate-100'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-medium">{item.label}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                        {item.summary}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Palette guidance */}
            <div className="space-y-2">
              <label
                htmlFor="palette-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Color Palette
              </label>
              <input
                id="palette-input"
                type="text"
                value={palette}
                onChange={(e) => setPalette(e.target.value)}
                placeholder="e.g. Deep cobalt, satin silver, warm amber"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex flex-wrap gap-1.5">
                {PALETTE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPalette(preset.value)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      palette === preset.value
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Variants & Quality */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Variations
                </span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
                  {[1, 2, 3].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCount(n)}
                      className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors ${
                        count === n
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Resolution
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setQuality('standard')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      quality === 'standard'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    1K Fast
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuality('high')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      quality === 'high'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    2K Pro
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating || !prompt.trim()}
              className="w-full py-2.5 px-4 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors disabled:opacity-50"
            >
              {isGenerating
                ? `Generating ${count} ${count === 1 ? 'Icon' : 'Variations'}...`
                : `Generate ${count === 1 ? 'Icon' : `${count} Variations`}`}
            </button>
          </form>
        )}

        {/* TAB 2: PROCEDURAL VECTOR COMPOSER */}
        {tab === 'composer' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Symbol Preset
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {COMPOSER_SYMBOLS.map((sym) => (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => setComposer((prev) => ({ ...prev, symbol: sym.id }))}
                    className={`py-2 px-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      composer.symbol === sym.id
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {sym.label}
                  </button>
                ))}
              </div>
            </div>

            {composer.symbol === 'monogram' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="monogram-text"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Monogram Letters (1–2 characters)
                </label>
                <input
                  id="monogram-text"
                  type="text"
                  maxLength={2}
                  value={composer.monogram}
                  onChange={(e) =>
                    setComposer((prev) => ({ ...prev, monogram: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono uppercase text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'bgStart' as const, label: 'Surface Start' },
                { key: 'bgEnd' as const, label: 'Surface End' },
                { key: 'fgColor' as const, label: 'Primary Mark' },
                { key: 'accentColor' as const, label: 'Accent Color' },
              ].map((colorItem) => (
                <label
                  key={colorItem.key}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <span>{colorItem.label}</span>
                  <input
                    type="color"
                    value={composer[colorItem.key]}
                    onChange={(e) =>
                      setComposer((prev) => ({
                        ...prev,
                        [colorItem.key]: e.target.value,
                      }))
                    }
                    className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </label>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                <span>Gradient Angle</span>
                <span className="font-mono tabular-nums text-slate-500">{composer.angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={composer.angle}
                onChange={(e) =>
                  setComposer((prev) => ({ ...prev, angle: Number(e.target.value) }))
                }
                className="w-full accent-blue-700"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={composer.subtleGrid}
                onChange={(e) =>
                  setComposer((prev) => ({ ...prev, subtleGrid: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span>Subtle architectural reference grid</span>
            </label>

            <button
              type="button"
              onClick={handleApplyComposer}
              className="w-full py-2.5 px-4 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors"
            >
              Render to Workbench
            </button>
          </div>
        )}

        {/* TAB 3: UPLOAD CUSTOM ARTWORK */}
        {tab === 'upload' && (
          <div className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFile(e.dataTransfer.files[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                dragOver
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                  : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'
              }`}
            >
              <Upload className="w-6 h-6 mx-auto text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                Drop PNG, SVG, or JPG artwork
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Recommended 1024×1024 px square. Apply macOS squircle masking, preview in desktop docks, and export .icns / .ico.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>
          </div>
        )}

        {/* AI REFINEMENT BAR (Works on ANY active icon — AI, Composed, Uploaded, or Starter) */}
        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <div>
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Refine Active Icon
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Iterate on the current workbench icon without starting over.
            </p>
          </div>
          <form onSubmit={handleSubmitRefine} className="space-y-2">
            <input
              type="text"
              value={refineInstruction}
              onChange={(e) => setRefineInstruction(e.target.value)}
              placeholder="e.g. Make background deeper navy, add warm brass rim"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              disabled={isRefining || !refineInstruction.trim()}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefining ? 'animate-spin' : ''}`} />
              {isRefining ? 'Applying Refinement...' : 'Apply Refinement'}
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
