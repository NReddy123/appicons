import JSZip from 'jszip';
import type { IconAsset } from '../types/icon';
import {
  canvasToPngBytes,
  loadImage,
  renderProcessedIcon,
  slugifyAppName,
} from './iconProcessor';
import { encodeIco } from './encoders/ico';
import { encodeIcns, MACOS_ICNS_MAP } from './encoders/icns';

export interface ExportTargets {
  macos: boolean;
  windows: boolean;
  linux: boolean;
  web: boolean;
}

const WINDOWS_SIZES = [16, 24, 32, 48, 64, 128, 256];
const LINUX_SIZES = [16, 24, 32, 48, 64, 128, 256, 512];

const XCODE_ICONSET_ENTRIES = [
  { filename: 'icon_16x16.png', size: '16x16', scale: '1x', px: 16 },
  { filename: 'icon_16x16@2x.png', size: '16x16', scale: '2x', px: 32 },
  { filename: 'icon_32x32.png', size: '32x32', scale: '1x', px: 32 },
  { filename: 'icon_32x32@2x.png', size: '32x32', scale: '2x', px: 64 },
  { filename: 'icon_128x128.png', size: '128x128', scale: '1x', px: 128 },
  { filename: 'icon_128x128@2x.png', size: '128x128', scale: '2x', px: 256 },
  { filename: 'icon_256x256.png', size: '256x256', scale: '1x', px: 256 },
  { filename: 'icon_256x256@2x.png', size: '256x256', scale: '2x', px: 512 },
  { filename: 'icon_512x512.png', size: '512x512', scale: '1x', px: 512 },
  { filename: 'icon_512x512@2x.png', size: '512x512', scale: '2x', px: 1024 },
];

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function buildPngMap(
  img: HTMLImageElement,
  asset: IconAsset,
  sizes: number[],
  options?: { forceMacosMargin?: boolean; forceMask?: 'squircle' | 'rounded' | 'circle' | 'square' }
): Promise<Map<number, Uint8Array>> {
  const uniqueSizes = Array.from(new Set(sizes));
  const map = new Map<number, Uint8Array>();
  for (const size of uniqueSizes) {
    const canvas = renderProcessedIcon(img, size, asset.adjustments, options);
    const bytes = await canvasToPngBytes(canvas);
    map.set(size, bytes);
  }
  return map;
}

export async function downloadSinglePng(
  asset: IconAsset,
  size = 1024
): Promise<void> {
  const img = await loadImage(asset.sourceUrl);
  const canvas = renderProcessedIcon(img, size, asset.adjustments);
  const bytes = await canvasToPngBytes(canvas);
  const slug = slugifyAppName(asset.appName);
  triggerDownload(
    new Blob([bytes.buffer as ArrayBuffer], { type: 'image/png' }),
    `${slug}-${size}x${size}.png`
  );
}

export async function downloadIcoFile(asset: IconAsset): Promise<void> {
  const img = await loadImage(asset.sourceUrl);
  const pngMap = await buildPngMap(img, asset, WINDOWS_SIZES, {
    forceMacosMargin: false,
  });
  const frames = WINDOWS_SIZES.map((size) => ({
    size,
    png: pngMap.get(size)!,
  }));
  const icoBytes = encodeIco(frames);
  const slug = slugifyAppName(asset.appName);
  triggerDownload(
    new Blob([icoBytes.buffer as ArrayBuffer], { type: 'image/x-icon' }),
    `${slug}.ico`
  );
}

export async function downloadIcnsFile(asset: IconAsset): Promise<void> {
  const img = await loadImage(asset.sourceUrl);
  const neededSizes = MACOS_ICNS_MAP.map((m) => m.size);
  const pngMap = await buildPngMap(img, asset, neededSizes, {
    forceMask: 'squircle',
    forceMacosMargin: true,
  });
  const chunks = MACOS_ICNS_MAP.map(({ ostype, size }) => ({
    ostype,
    png: pngMap.get(size)!,
  }));
  const icnsBytes = encodeIcns(chunks);
  const slug = slugifyAppName(asset.appName);
  triggerDownload(
    new Blob([icnsBytes.buffer as ArrayBuffer], { type: 'image/icns' }),
    `${slug}.icns`
  );
}

export function generateFrameworkSnippets(appName: string) {
  const slug = slugifyAppName(appName);

  const electron = `// electron-builder.json5
{
  "appId": "com.example.${slug}",
  "productName": "${appName || 'MyDesktopApp'}",
  "mac": {
    "icon": "build/macos/AppIcon.icns"
  },
  "win": {
    "icon": "build/windows/icon.ico"
  },
  "linux": {
    "icon": "build/linux/hicolor"
  }
}`;

  const tauri = `// src-tauri/tauri.conf.json
{
  "bundle": {
    "icon": [
      "icons/windows/icon-32.png",
      "icons/windows/icon-128.png",
      "icons/macos/AppIcon.appiconset/icon_128x128@2x.png",
      "icons/macos/AppIcon.icns",
      "icons/windows/icon.ico"
    ]
  }
}`;

  const xcode = `// Xcode / SwiftUI (macOS)
// 1. Drag macos/AppIcon.appiconset into Assets.xcassets
// 2. Verify Target > General > App Icons Source is set to "AppIcon"
// Includes all 10 required 16pt–512pt @1x and @2x macOS slots.`;

  const linuxDesktop = `[Desktop Entry]
Name=${appName || 'MyDesktopApp'}
Exec=/usr/bin/${slug}
Icon=${slug}
Type=Application
Categories=Development;Utility;`;

  return { electron, tauri, xcode, linuxDesktop };
}

export async function downloadDesktopBundleZip(
  asset: IconAsset,
  targets: ExportTargets
): Promise<{ fileCount: number; totalBytes: number }> {
  const img = await loadImage(asset.sourceUrl);
  const slug = slugifyAppName(asset.appName);
  const zip = new JSZip();
  let fileCount = 0;

  // Master 1024px PNG
  const masterCanvas = renderProcessedIcon(img, 1024, asset.adjustments);
  const masterBytes = await canvasToPngBytes(masterCanvas);
  zip.file(`master/${slug}-1024.png`, masterBytes);
  fileCount++;

  if (targets.macos) {
    const macSizes = [16, 32, 64, 128, 256, 512, 1024];
    const macPngs = await buildPngMap(img, asset, macSizes, {
      forceMask: 'squircle',
      forceMacosMargin: true,
    });

    const icnsBytes = encodeIcns(
      MACOS_ICNS_MAP.map(({ ostype, size }) => ({
        ostype,
        png: macPngs.get(size)!,
      }))
    );
    zip.file('macos/AppIcon.icns', icnsBytes);
    fileCount++;

    const contentsJson = {
      images: XCODE_ICONSET_ENTRIES.map((entry) => ({
        filename: entry.filename,
        idiom: 'mac',
        scale: entry.scale,
        size: entry.size,
      })),
      info: {
        author: 'appicons',
        version: 1,
      },
    };
    zip.file(
      'macos/AppIcon.appiconset/Contents.json',
      JSON.stringify(contentsJson, null, 2)
    );
    fileCount++;

    for (const entry of XCODE_ICONSET_ENTRIES) {
      zip.file(`macos/AppIcon.appiconset/${entry.filename}`, macPngs.get(entry.px)!);
      fileCount++;
    }
  }

  if (targets.windows) {
    const winPngs = await buildPngMap(img, asset, WINDOWS_SIZES, {
      forceMacosMargin: false,
    });

    const icoBytes = encodeIco(
      WINDOWS_SIZES.map((size) => ({ size, png: winPngs.get(size)! }))
    );
    zip.file('windows/icon.ico', icoBytes);
    fileCount++;

    for (const size of WINDOWS_SIZES) {
      zip.file(`windows/icon-${size}.png`, winPngs.get(size)!);
      fileCount++;
    }
  }

  if (targets.linux) {
    const linuxPngs = await buildPngMap(img, asset, LINUX_SIZES, {
      forceMacosMargin: false,
    });

    for (const size of LINUX_SIZES) {
      zip.file(
        `linux/hicolor/${size}x${size}/apps/${slug}.png`,
        linuxPngs.get(size)!
      );
      fileCount++;
    }

    const { linuxDesktop } = generateFrameworkSnippets(asset.appName);
    zip.file(`linux/${slug}.desktop`, linuxDesktop);
    fileCount++;
  }

  if (targets.web) {
    const webPngs = await buildPngMap(img, asset, [16, 32, 48, 192, 512], {
      forceMacosMargin: false,
    });
    const faviconIco = encodeIco([
      { size: 16, png: webPngs.get(16)! },
      { size: 32, png: webPngs.get(32)! },
      { size: 48, png: webPngs.get(48)! },
    ]);
    zip.file('web/favicon.ico', faviconIco);
    zip.file('web/icon-192.png', webPngs.get(192)!);
    zip.file('web/icon-512.png', webPngs.get(512)!);
    fileCount += 3;
  }

  const snippets = generateFrameworkSnippets(asset.appName);
  const readme = `# ${asset.appName || 'Desktop App'} Icon Bundle

Generated by appicons.

## Electron
\`\`\`json
${snippets.electron}
\`\`\`

## Tauri
\`\`\`json
${snippets.tauri}
\`\`\`

## Xcode / macOS
${snippets.xcode}
`;
  zip.file('SETUP.md', readme);
  fileCount++;

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(zipBlob, `${slug}-desktop-icons.zip`);
  return { fileCount, totalBytes: zipBlob.size };
}
