export type IconMaskShape = 'squircle' | 'rounded' | 'circle' | 'square';

export type IconStyleId =
  | 'macos-sculpted'
  | 'minimal-vector'
  | 'industrial-hardware'
  | 'glass-optics'
  | 'isometric-craft'
  | 'monochrome-glyph';

export type GenerationQuality = 'standard' | 'high';

export interface IconAdjustments {
  mask: IconMaskShape;
  macosMargin: boolean;
  scale: number;
  offsetX: number;
  offsetY: number;
  cornerRadius: number;
  rimHighlight: boolean;
  backgroundMode: 'none' | 'solid' | 'gradient';
  backgroundColor: string;
  backgroundColor2: string;
}

export interface IconAsset {
  id: string;
  appName: string;
  prompt: string;
  style: IconStyleId;
  sourceUrl: string;
  sourceType: 'ai' | 'upload' | 'starter' | 'composer';
  createdAt: number;
  adjustments: IconAdjustments;
}

export interface IconConcept {
  title: string;
  visualMetaphor: string;
  prompt: string;
  suggestedStyle: IconStyleId;
  palette: string;
}

export const DEFAULT_ADJUSTMENTS: IconAdjustments = {
  mask: 'squircle',
  macosMargin: true,
  scale: 1.04,
  offsetX: 0,
  offsetY: 0,
  cornerRadius: 22,
  rimHighlight: true,
  backgroundMode: 'none',
  backgroundColor: '#0F172A',
  backgroundColor2: '#1E3A8A',
};

export const ICON_STYLES: Array<{
  id: IconStyleId;
  label: string;
  summary: string;
}> = [
  {
    id: 'macos-sculpted',
    label: 'macOS Sculpted',
    summary: 'Tactile 3D surfaces with subtle top-left studio light',
  },
  {
    id: 'minimal-vector',
    label: 'Minimal Vector',
    summary: 'High-contrast flat geometric precision for all sizes',
  },
  {
    id: 'industrial-hardware',
    label: 'Industrial Hardware',
    summary: 'Anodized metal and tactile dials inspired by Braun',
  },
  {
    id: 'glass-optics',
    label: 'Glass Optics',
    summary: 'Frosted architectural glass and crisp refractions',
  },
  {
    id: 'isometric-craft',
    label: 'Isometric Object',
    summary: 'Clean 3D isometric utility object with soft shadows',
  },
  {
    id: 'monochrome-glyph',
    label: 'Monochrome Glyph',
    summary: 'Dark obsidian tile with crisp silver-white symbol',
  },
];
