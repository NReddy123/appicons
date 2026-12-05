/**
 * Pure TypeScript multi-resolution Windows .ico binary encoder.
 * Encodes PNG-compressed RGBA frames (supported natively by Windows Vista/7/8/10/11,
 * Electron, Tauri, and modern browsers).
 */
export interface IcoFrame {
  size: number;
  png: Uint8Array;
}

export function encodeIco(frames: IcoFrame[]): Uint8Array {
  const count = frames.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const dirTotal = headerSize + dirEntrySize * count;

  let payloadSize = 0;
  for (const frame of frames) {
    payloadSize += frame.png.byteLength;
  }

  const buffer = new ArrayBuffer(dirTotal + payloadSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // ICONDIR header (6 bytes)
  view.setUint16(0, 0, true); // Reserved (must be 0)
  view.setUint16(2, 1, true); // Type: 1 = ICO
  view.setUint16(4, count, true); // Number of images

  let offset = dirTotal;

  for (let i = 0; i < count; i++) {
    const frame = frames[i];
    const entryOffset = headerSize + i * dirEntrySize;
    const dim = frame.size >= 256 ? 0 : frame.size;

    view.setUint8(entryOffset + 0, dim); // Width (0 means 256)
    view.setUint8(entryOffset + 1, dim); // Height (0 means 256)
    view.setUint8(entryOffset + 2, 0); // Color palette count (0 for PNG/RGBA)
    view.setUint8(entryOffset + 3, 0); // Reserved
    view.setUint16(entryOffset + 4, 1, true); // Color planes
    view.setUint16(entryOffset + 6, 32, true); // Bits per pixel (32-bit RGBA)
    view.setUint32(entryOffset + 8, frame.png.byteLength, true); // Image data size
    view.setUint32(entryOffset + 12, offset, true); // Offset from start of file

    bytes.set(frame.png, offset);
    offset += frame.png.byteLength;
  }

  return bytes;
}
