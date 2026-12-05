import { useEffect, useRef, useState } from 'react';
import type { IconAdjustments, IconMaskShape } from '../types/icon';
import { loadImage, renderProcessedIcon } from '../lib/iconProcessor';

interface ProcessedIconCanvasProps {
  sourceUrl: string;
  adjustments: IconAdjustments;
  displaySize: number;
  renderResolution?: number;
  forceMask?: IconMaskShape;
  forceMacosMargin?: boolean;
  className?: string;
  alt?: string;
}

export function ProcessedIconCanvas({
  sourceUrl,
  adjustments,
  displaySize,
  renderResolution,
  forceMask,
  forceMacosMargin,
  className = '',
  alt = 'Desktop application icon',
}: ProcessedIconCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasError, setHasError] = useState(false);

  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
  const pixelSize = renderResolution ?? Math.max(displaySize * dpr, displaySize);

  useEffect(() => {
    let cancelled = false;
    setHasError(false);

    loadImage(sourceUrl)
      .then((img) => {
        if (cancelled) return;
        const processed = renderProcessedIcon(img, pixelSize, adjustments, {
          forceMask,
          forceMacosMargin,
        });
        const target = canvasRef.current;
        if (!target) return;
        target.width = processed.width;
        target.height = processed.height;
        const ctx = target.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, target.width, target.height);
        ctx.drawImage(processed, 0, 0);
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [
    sourceUrl,
    pixelSize,
    adjustments.mask,
    adjustments.macosMargin,
    adjustments.scale,
    adjustments.offsetX,
    adjustments.offsetY,
    adjustments.cornerRadius,
    adjustments.rimHighlight,
    adjustments.backgroundMode,
    adjustments.backgroundColor,
    adjustments.backgroundColor2,
    forceMask,
    forceMacosMargin,
  ]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{ width: displaySize, height: displaySize }}
        className={`flex items-center justify-center rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 ${className}`}
      >
        Icon
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      style={{ width: displaySize, height: displaySize }}
      className={`block select-none ${className}`}
    />
  );
}
