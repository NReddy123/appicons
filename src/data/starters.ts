import type { IconAsset } from '../types/icon';
import { DEFAULT_ADJUSTMENTS } from '../types/icon';
import sampleCodeStudioUrl from '../assets/images/sample_code_studio_1796495923908.jpg';
import sampleDbVaultUrl from '../assets/images/sample_db_vault_1796495925611.jpg';
import sampleAudioDeckUrl from '../assets/images/sample_audio_deck_1796495925634.jpg';

export const STARTER_ICONS: IconAsset[] = [
  {
    id: 'starter-code-studio',
    appName: 'Apex Code',
    prompt:
      'Machined satin-silver geometric chevron prism emblem on a deep midnight cobalt gradient surface',
    style: 'macos-sculpted',
    sourceUrl: sampleCodeStudioUrl,
    sourceType: 'starter',
    createdAt: 1764900000000,
    adjustments: {
      ...DEFAULT_ADJUSTMENTS,
      scale: 1.26,
      mask: 'squircle',
      macosMargin: true,
      rimHighlight: true,
    },
  },
  {
    id: 'starter-db-vault',
    appName: 'VaultDB',
    prompt:
      'Three stacked brushed titanium data cylinders with warm amber inner glow on matte obsidian charcoal',
    style: 'isometric-craft',
    sourceUrl: sampleDbVaultUrl,
    sourceType: 'starter',
    createdAt: 1764900001000,
    adjustments: {
      ...DEFAULT_ADJUSTMENTS,
      scale: 1.13,
      mask: 'squircle',
      macosMargin: true,
      rimHighlight: true,
    },
  },
  {
    id: 'starter-audio-deck',
    appName: 'DialTone',
    prompt:
      'Matte charcoal precision rotary dial with knurled ring and vermilion notch on warm anodized silver aluminum',
    style: 'industrial-hardware',
    sourceUrl: sampleAudioDeckUrl,
    sourceType: 'starter',
    createdAt: 1764900002000,
    adjustments: {
      ...DEFAULT_ADJUSTMENTS,
      scale: 1.04,
      mask: 'squircle',
      macosMargin: true,
      rimHighlight: true,
    },
  },
];

export const PALETTE_PRESETS = [
  { label: 'Cobalt & Silver', value: 'Deep midnight cobalt, brushed satin silver, cool slate' },
  { label: 'Obsidian & Amber', value: 'Matte obsidian charcoal, titanium gray, warm amber accent' },
  { label: 'Anodized & Vermilion', value: 'Warm anodized aluminum, matte charcoal, vermilion red' },
  { label: 'Emerald & Graphite', value: 'Deep forest emerald, crisp bone white, dark graphite' },
  { label: 'Monochrome Slate', value: 'Pure obsidian black, precision machined silver-white' },
];
