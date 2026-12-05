export type ComposerSymbol =
  | 'monogram'
  | 'terminal'
  | 'layers'
  | 'compass'
  | 'cube'
  | 'waveform'
  | 'bolt';

export interface ComposerConfig {
  symbol: ComposerSymbol;
  monogram: string;
  bgStart: string;
  bgEnd: string;
  fgColor: string;
  accentColor: string;
  angle: number;
  subtleGrid: boolean;
}

export const DEFAULT_COMPOSER: ComposerConfig = {
  symbol: 'terminal',
  monogram: 'AI',
  bgStart: '#0F172A',
  bgEnd: '#1E293B',
  fgColor: '#F8FAFC',
  accentColor: '#3B82F6',
  angle: 135,
  subtleGrid: true,
};

export function renderComposerToDataUrl(config: ComposerConfig): string {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Directional gradient fill
  const rad = (config.angle * Math.PI) / 180;
  const x0 = size / 2 - Math.cos(rad) * (size / 2);
  const y0 = size / 2 - Math.sin(rad) * (size / 2);
  const x1 = size / 2 + Math.cos(rad) * (size / 2);
  const y1 = size / 2 + Math.sin(rad) * (size / 2);

  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, config.bgStart);
  grad.addColorStop(1, config.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle top studio spotlight
  const spot = ctx.createRadialGradient(size * 0.5, size * 0.14, 20, size * 0.5, size * 0.35, size * 0.72);
  spot.addColorStop(0, 'rgba(255,255,255,0.16)');
  spot.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, size, size);

  // Optional crisp architectural dot/line grid
  if (config.subtleGrid) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.lineWidth = 2;
    const step = 128;
    for (let pos = step; pos < size; pos += step) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft shadow under emblem
  ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;

  if (config.symbol === 'monogram') {
    const letters = (config.monogram.trim() || 'AP').slice(0, 2).toUpperCase();
    ctx.fillStyle = config.fgColor;
    ctx.font = '700 420px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letters, 0, 18);

    // Subtle accent bar beneath monogram
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = config.accentColor;
    ctx.beginPath();
    ctx.roundRect(-120, 220, 240, 24, 12);
    ctx.fill();
  } else if (config.symbol === 'terminal') {
    ctx.strokeStyle = config.fgColor;
    ctx.lineWidth = 58;
    ctx.beginPath();
    ctx.moveTo(-210, -140);
    ctx.lineTo(-40, 0);
    ctx.lineTo(-210, 140);
    ctx.stroke();

    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = 58;
    ctx.beginPath();
    ctx.moveTo(20, 140);
    ctx.lineTo(220, 140);
    ctx.stroke();
  } else if (config.symbol === 'layers') {
    const drawDiamond = (cy: number, fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, cy - 110);
      ctx.lineTo(240, cy);
      ctx.lineTo(0, cy + 110);
      ctx.lineTo(-240, cy);
      ctx.closePath();
      ctx.fill();
    };
    drawDiamond(120, config.accentColor);
    drawDiamond(0, 'rgba(255,255,255,0.45)');
    drawDiamond(-120, config.fgColor);
  } else if (config.symbol === 'compass') {
    ctx.strokeStyle = config.fgColor;
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.arc(0, 0, 245, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = config.accentColor;
    ctx.beginPath();
    ctx.moveTo(115, -115);
    ctx.lineTo(32, 32);
    ctx.lineTo(-32, -32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = config.fgColor;
    ctx.beginPath();
    ctx.moveTo(-115, 115);
    ctx.lineTo(32, 32);
    ctx.lineTo(-32, -32);
    ctx.closePath();
    ctx.fill();
  } else if (config.symbol === 'cube') {
    const r = 240;
    const dx = r * Math.cos(Math.PI / 6);
    const dy = r * Math.sin(Math.PI / 6);

    // Top face
    ctx.fillStyle = config.fgColor;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(dx, -dy);
    ctx.lineTo(0, 0);
    ctx.lineTo(-dx, -dy);
    ctx.closePath();
    ctx.fill();

    // Right face
    ctx.fillStyle = config.accentColor;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dx, -dy);
    ctx.lineTo(dx, dy);
    ctx.lineTo(0, r);
    ctx.closePath();
    ctx.fill();

    // Left face
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-dx, -dy);
    ctx.lineTo(-dx, dy);
    ctx.lineTo(0, r);
    ctx.closePath();
    ctx.fill();
  } else if (config.symbol === 'waveform') {
    const bars = [
      { x: -200, h: 150, accent: false },
      { x: -100, h: 310, accent: false },
      { x: 0, h: 440, accent: true },
      { x: 100, h: 270, accent: false },
      { x: 200, h: 170, accent: false },
    ];
    for (const bar of bars) {
      ctx.fillStyle = bar.accent ? config.accentColor : config.fgColor;
      ctx.beginPath();
      ctx.roundRect(bar.x - 28, -bar.h / 2, 56, bar.h, 28);
      ctx.fill();
    }
  } else if (config.symbol === 'bolt') {
    ctx.fillStyle = config.accentColor;
    ctx.beginPath();
    ctx.moveTo(35, -265);
    ctx.lineTo(-180, 30);
    ctx.lineTo(-15, 30);
    ctx.lineTo(-55, 265);
    ctx.lineTo(180, -35);
    ctx.lineTo(15, -35);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
  return canvas.toDataURL('image/png');
}
