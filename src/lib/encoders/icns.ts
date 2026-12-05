/**
 * Pure TypeScript Apple macOS .icns binary encoder.
 * Writes big-endian 'icns' container with standard PNG OSType chunks
 * recognized natively by macOS Finder, Dock, Xcode, Electron, and Tauri.
 */
export interface IcnsChunk {
  ostype: string; // 4-char ASCII tag e.g. 'icp4', 'ic07', 'ic10'
  png: Uint8Array;
}

export const MACOS_ICNS_MAP: Array<{ ostype: string; size: number }> = [
  { ostype: 'icp4', size: 16 },   // 16x16
  { ostype: 'icp5', size: 32 },   // 32x32
  { ostype: 'ic11', size: 32 },   // 16x16@2x
  { ostype: 'icp6', size: 64 },   // 64x64
  { ostype: 'ic12', size: 64 },   // 32x32@2x
  { ostype: 'ic07', size: 128 },  // 128x128
  { ostype: 'ic08', size: 256 },  // 256x256
  { ostype: 'ic13', size: 256 },  // 128x128@2x
  { ostype: 'ic09', size: 512 },  // 512x512
  { ostype: 'ic14', size: 512 },  // 256x256@2x
  { ostype: 'ic10', size: 1024 }, // 512x512@2x (1024x1024)
];

export function encodeIcns(chunks: IcnsChunk[]): Uint8Array {
  let totalSize = 8; // 'icns' magic (4) + file size (4)
  for (const chunk of chunks) {
    totalSize += 8 + chunk.png.byteLength;
  }

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // Magic header 'icns'
  bytes[0] = 0x69; // i
  bytes[1] = 0x63; // c
  bytes[2] = 0x6e; // n
  bytes[3] = 0x73; // s
  view.setUint32(4, totalSize, false); // Big-endian total file length

  let offset = 8;
  for (const chunk of chunks) {
    for (let c = 0; c < 4; c++) {
      bytes[offset + c] = chunk.ostype.charCodeAt(c);
    }
    const chunkLen = 8 + chunk.png.byteLength;
    view.setUint32(offset + 4, chunkLen, false); // Big-endian chunk length
    bytes.set(chunk.png, offset + 8);
    offset += chunkLen;
  }

  return bytes;
}
