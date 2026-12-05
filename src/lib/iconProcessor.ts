import type { IconAdjustments, IconMaskShape } from '../types/icon';

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached) return cached;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(src);
      reject(new Error('Failed to load icon image'));
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

export async function imageUrlToDataUrl(src: string): Promise<string> {
  if (src.startsWith('data:')) return src;
  const img = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || 1024;
  canvas.height = img.naturalHeight || 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

/**
 * Traces a continuous superellipse (Apple macOS Big Sur / Sonoma squircle) path.
 * Uses exponent n = 4.8 to match Apple's continuous corner curvature.
 */
export function traceSuperellipsePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  n = 4.8
): void {
  const half = size / 2;
  const cx = x + half;
  const cy = y + half;
  const steps = 160;

  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const px = cx + Math.sign(cosT) * Math.pow(Math.abs(cosT), 2 / n) * half;
    const py = cy + Math.sign(sinT) * Math.pow(Math.abs(sinT), 2 / n) * half;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
}

export function traceMaskPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  mask: IconMaskShape,
  cornerRadiusPct: number
): void {
  if (mask === 'squircle') {
    traceSuperellipsePath(ctx, x, y, size, 4.8);
    return;
  }

  if (mask === 'circle') {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  if (mask === 'square') {
    ctx.beginPath();
    ctx.rect(x, y, size, size);
    ctx.closePath();
    return;
  }

  // Rounded rectangle
  const r = Math.min(size / 2, Math.max(0, (cornerRadiusPct / 100) * size));
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, r);
  ctx.closePath();
}

function stepDownCanvas(
  source: HTMLCanvasElement,
  targetSize: number
): HTMLCanvasElement {
  let current = source;
  while (current.width / 2 >= targetSize) {
    const nextW = Math.max(targetSize, Math.round(current.width / 2));
    const next = document.createElement('canvas');
    next.width = nextW;
    next.height = nextW;
    const nctx = next.getContext('2d');
    if (!nctx) break;
    nctx.imageSmoothingEnabled = true;
    nctx.imageSmoothingQuality = 'high';
    nctx.drawImage(current, 0, 0, nextW, nextW);
    current = next;
  }

  if (current.width === targetSize) return current;

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = targetSize;
  finalCanvas.height = targetSize;
  const fctx = finalCanvas.getContext('2d');
  if (!fctx) return current;
  fctx.imageSmoothingEnabled = true;
  fctx.imageSmoothingQuality = 'high';
  fctx.drawImage(current, 0, 0, targetSize, targetSize);
  return finalCanvas;
}

export interface RenderOptions {
  forceMask?: IconMaskShape;
  forceMacosMargin?: boolean;
}

export function renderProcessedIcon(
  img: HTMLImageElement,
  targetSize: number,
  adjustments: IconAdjustments,
  options?: RenderOptions
): HTMLCanvasElement {
  // Always compose at a clean master resolution >= 512px (or targetSize if larger),
  // then step-down for crisp 16px / 32px / 48px icon anti-aliasing.
  const workSize = Math.max(targetSize, targetSize < 256 ? 512 : targetSize);
  const canvas = document.createElement('canvas');
  canvas.width = workSize;
  canvas.height = workSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const mask = options?.forceMask ?? adjustments.mask;
  const useMargin = options?.forceMacosMargin ?? adjustments.macosMargin;

  // Apple HIG macOS icon grid: 824px artwork centered in 1024px canvas (~9.76% margin each side)
  const inset = useMargin ? Math.round(workSize * 0.09765) : 0;
  const innerSize = workSize - inset * 2;

  // 1. Optional subtle macOS ambient drop shadow when optical margin is active
  if (useMargin) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = workSize * 0.032;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = workSize * 0.016;
    traceMaskPath(ctx, inset, inset, innerSize, mask, adjustments.cornerRadius);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.restore();
  }

  // 2. Clip to icon silhouette mask
  ctx.save();
  traceMaskPath(ctx, inset, inset, innerSize, mask, adjustments.cornerRadius);
  ctx.clip();

  // 3. Optional background fill (useful for transparent uploads or padding)
  if (adjustments.backgroundMode === 'solid') {
    ctx.fillStyle = adjustments.backgroundColor;
    ctx.fillRect(inset, inset, innerSize, innerSize);
  } else if (adjustments.backgroundMode === 'gradient') {
    const grad = ctx.createLinearGradient(
      inset,
      inset,
      inset + innerSize,
      inset + innerSize
    );
    grad.addColorStop(0, adjustments.backgroundColor);
    grad.addColorStop(1, adjustments.backgroundColor2);
    ctx.fillStyle = grad;
    ctx.fillRect(inset, inset, innerSize, innerSize);
  }

  // 4. Draw source image centered with cover fill + zoom + pan
  const natW = img.naturalWidth || 1024;
  const natH = img.naturalHeight || 1024;
  const baseScale = Math.max(innerSize / natW, innerSize / natH);
  const drawW = natW * baseScale * adjustments.scale;
  const drawH = natH * baseScale * adjustments.scale;
  const dx =
    inset + (innerSize - drawW) / 2 + (adjustments.offsetX / 100) * innerSize;
  const dy =
    inset + (innerSize - drawH) / 2 + (adjustments.offsetY / 100) * innerSize;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // 5. Optional subtle top-lit inner rim highlight for physical desktop polish
  if (adjustments.rimHighlight) {
    const rimGrad = ctx.createLinearGradient(inset, inset, inset, inset + innerSize);
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    rimGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.04)');
    rimGrad.addColorStop(0.85, 'rgba(0, 0, 0, 0.08)');
    rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0.24)');

    traceMaskPath(ctx, inset, inset, innerSize, mask, adjustments.cornerRadius);
    ctx.lineWidth = Math.max(2, workSize * 0.0045);
    ctx.strokeStyle = rimGrad;
    ctx.stroke();
  }

  ctx.restore();

  return workSize === targetSize ? canvas : stepDownCanvas(canvas, targetSize);
}

export function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode PNG bytes'));
          return;
        }
        const buffer = await blob.arrayBuffer();
        resolve(new Uint8Array(buffer));
      },
      'image/png',
      1
    );
  });
}

export function slugifyAppName(name: string): string {
  const clean = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'desktop-app';
}
