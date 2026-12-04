/**
 * Cropodile — Shared Core Utilities (ES6+, zero dependencies)
 * Provides safe HTML sanitization, byte/unit formatting, pixel/DPI math,
 * crop geometry clamping, store-only ZIP archive generation, multi-size ICO
 * binary generation, JPEG EXIF/GPS parsing, EXIF orientation normalization,
 * binary-search Canvas compression, and drag-and-drop/paste upload wiring.
 */
(function (root) {
  'use strict';

  const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB safety limit

  /**
   * Escape untrusted text before inserting into HTML strings.
   * @param {string} value
   * @returns {string}
   */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Format bytes as readable B / KB / MB string.
   * @param {number} bytes
   * @returns {string}
   */
  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
    if (bytes < 1024) return `${Math.round(bytes)} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 2 : 1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  /**
   * Convert physical or pixel dimension to pixels at given DPI.
   * @param {number} value
   * @param {'px'|'mm'|'cm'|'in'} unit
   * @param {number} dpi
   * @returns {number}
   */
  function convertToPixels(value, unit, dpi = 300) {
    const v = Number(value);
    const d = Number(dpi) > 0 ? Number(dpi) : 300;
    if (!Number.isFinite(v) || v <= 0) return 0;
    switch (unit) {
      case 'mm':
        return Math.round((v / 25.4) * d);
      case 'cm':
        return Math.round((v / 2.54) * d);
      case 'in':
        return Math.round(v * d);
      case 'px':
      default:
        return Math.round(v);
    }
  }

  /**
   * Convert pixels back to physical unit at given DPI.
   * @param {number} px
   * @param {'px'|'mm'|'cm'|'in'} unit
   * @param {number} dpi
   * @returns {number}
   */
  function convertFromPixels(px, unit, dpi = 300) {
    const p = Number(px);
    const d = Number(dpi) > 0 ? Number(dpi) : 300;
    if (!Number.isFinite(p) || p <= 0) return 0;
    switch (unit) {
      case 'mm':
        return Number(((p / d) * 25.4).toFixed(2));
      case 'cm':
        return Number(((p / d) * 2.54).toFixed(2));
      case 'in':
        return Number((p / d).toFixed(2));
      case 'px':
      default:
        return Math.round(p);
    }
  }

  /**
   * Clamp a crop rectangle within image bounds while optionally preserving aspect ratio.
   * @param {{x:number, y:number, width:number, height:number}} rect
   * @param {{width:number, height:number}} bounds
   * @param {number|null} aspectRatio width / height, or null for freeform
   * @param {number} minSize
   * @returns {{x:number, y:number, width:number, height:number}}
   */
  function clampCropRect(rect, bounds, aspectRatio = null, minSize = 16) {
    const maxW = Math.max(minSize, bounds.width);
    const maxH = Math.max(minSize, bounds.height);
    let w = Math.max(minSize, Math.min(rect.width, maxW));
    let h = Math.max(minSize, Math.min(rect.height, maxH));

    if (aspectRatio && aspectRatio > 0) {
      if (w / h > aspectRatio) {
        w = h * aspectRatio;
      } else {
        h = w / aspectRatio;
      }
      if (w > maxW) {
        w = maxW;
        h = w / aspectRatio;
      }
      if (h > maxH) {
        h = maxH;
        w = h * aspectRatio;
      }
      if (w < minSize) {
        w = minSize;
        h = w / aspectRatio;
      }
      if (h < minSize) {
        h = minSize;
        w = h * aspectRatio;
      }
    }

    const x = Math.max(0, Math.min(rect.x, maxW - w));
    const y = Math.max(0, Math.min(rect.y, maxH - h));
    return { x, y, width: w, height: h };
  }

  /**
   * Compute CRC32 checksum (IEEE 802.3) for ZIP archive entries.
   * @param {Uint8Array} bytes
   * @returns {number}
   */
  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  /**
   * Build a standard uncompressed (store-only) ZIP file as Uint8Array.
   * Zero external dependencies; opens in macOS Finder, Windows Explorer, Linux unzip.
   * @param {Array<{name: string, data: Uint8Array|string}>} files
   * @returns {Uint8Array}
   */
  function buildZipBytes(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    const now = new Date();
    const dosTime =
      ((now.getHours() & 0x1f) << 11) |
      ((now.getMinutes() & 0x3f) << 5) |
      ((now.getSeconds() >> 1) & 0x1f);
    const dosDate =
      (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
      (((now.getMonth() + 1) & 0x0f) << 5) |
      (now.getDate() & 0x1f);

    for (const file of files) {
      const nameBytes = encoder.encode(file.name);
      const dataBytes =
        typeof file.data === 'string'
          ? encoder.encode(file.data)
          : file.data instanceof Uint8Array
            ? file.data
            : new Uint8Array(file.data);
      const checksum = crc32(dataBytes);
      const size = dataBytes.length;

      // Local File Header (30 bytes + filename)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true); // Local file header signature
      lv.setUint16(4, 20, true); // Version needed to extract (2.0)
      lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lv.setUint16(8, 0, true); // Compression method: 0 (store)
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, checksum, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true); // Extra field length
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      // Central Directory Header (46 bytes + filename)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true); // Central directory signature
      cv.setUint16(4, 20, true); // Version made by
      cv.setUint16(6, 20, true); // Version needed
      cv.setUint16(8, 0x0800, true); // UTF-8 flag
      cv.setUint16(10, 0, true); // Method: store
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, checksum, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true); // Extra length
      cv.setUint16(32, 0, true); // Comment length
      cv.setUint16(34, 0, true); // Disk number
      cv.setUint16(36, 0, true); // Internal attrs
      cv.setUint32(38, 0, true); // External attrs
      cv.setUint32(42, offset, true); // Relative offset of local header
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + size;
    }

    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true); // End of central directory signature
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalSize = offset + centralSize + eocd.length;
    const result = new Uint8Array(totalSize);
    let cursor = 0;
    for (const part of localParts) {
      result.set(part, cursor);
      cursor += part.length;
    }
    for (const part of centralParts) {
      result.set(part, cursor);
      cursor += part.length;
    }
    result.set(eocd, cursor);
    return result;
  }

  /**
   * Create a downloadable Blob for a ZIP archive.
   * @param {Array<{name: string, data: Uint8Array|string}>} files
   * @returns {Blob}
   */
  function createZipBlob(files) {
    return new Blob([buildZipBytes(files)], { type: 'application/zip' });
  }

  /**
   * Build a real multi-size .ico binary using PNG-compressed icon entries.
   * Supported by Windows, macOS, and all modern browsers.
   * @param {Array<{size: number, pngBytes: Uint8Array}>} entries
   * @returns {Uint8Array}
   */
  function buildIcoBytes(entries) {
    const count = entries.length;
    const headerSize = 6 + count * 16;
    const totalBytes =
      headerSize + entries.reduce((sum, item) => sum + item.pngBytes.length, 0);
    const out = new Uint8Array(totalBytes);
    const view = new DataView(out.buffer);

    // ICONDIR header
    view.setUint16(0, 0, true); // Reserved
    view.setUint16(2, 1, true); // Type: 1 = ICO
    view.setUint16(4, count, true); // Image count

    let dataOffset = headerSize;
    entries.forEach((entry, index) => {
      const entryOffset = 6 + index * 16;
      const dim = entry.size >= 256 ? 0 : entry.size;
      view.setUint8(entryOffset, dim); // Width
      view.setUint8(entryOffset + 1, dim); // Height
      view.setUint8(entryOffset + 2, 0); // Color palette
      view.setUint8(entryOffset + 3, 0); // Reserved
      view.setUint16(entryOffset + 4, 1, true); // Color planes
      view.setUint16(entryOffset + 6, 32, true); // Bits per pixel
      view.setUint32(entryOffset + 8, entry.pngBytes.length, true); // Size in bytes
      view.setUint32(entryOffset + 12, dataOffset, true); // Offset to PNG data
      out.set(entry.pngBytes, dataOffset);
      dataOffset += entry.pngBytes.length;
    });

    return out;
  }

  /**
   * Lightweight, pure-JS JPEG EXIF & GPS parser.
   * Reads APP1 Exif header (IFD0, ExifIFD, GPSIFD) directly from an ArrayBuffer.
   * @param {ArrayBuffer} buffer
   * @returns {{
   *   hasExif: boolean,
   *   orientation: number,
   *   make: string|null,
   *   model: string|null,
   *   software: string|null,
   *   dateTime: string|null,
   *   exposureTime: string|null,
   *   fNumber: string|null,
   *   iso: number|null,
   *   focalLength: string|null,
   *   gps: {latitude: number, longitude: number, formatted: string}|null,
   *   tagCount: number,
   *   tags: Array<{label: string, value: string, category: string}>
   * }}
   */
  function parseExifFromArrayBuffer(buffer) {
    const empty = {
      hasExif: false,
      orientation: 1,
      make: null,
      model: null,
      software: null,
      dateTime: null,
      exposureTime: null,
      fNumber: null,
      iso: null,
      focalLength: null,
      gps: null,
      tagCount: 0,
      tags: [],
    };

    if (!buffer || buffer.byteLength < 12) return empty;
    const view = new DataView(buffer);

    // Check JPEG SOI marker 0xFFD8
    if (view.getUint16(0, false) !== 0xffd8) {
      return empty;
    }

    let offset = 2;
    let tiffStart = -1;

    while (offset + 4 <= view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;

      if (marker === 0xffda || marker === 0xffd9) break; // SOS or EOI
      if (offset + 2 > view.byteLength) break;

      const segmentLength = view.getUint16(offset, false);
      if (segmentLength < 2 || offset + segmentLength > view.byteLength) break;

      // APP1 marker 0xFFE1 with "Exif\0\0"
      if (marker === 0xffe1 && segmentLength >= 8) {
        const exifId =
          view.getUint32(offset + 2, false) === 0x45786966 &&
          view.getUint16(offset + 6, false) === 0x0000;
        if (exifId) {
          tiffStart = offset + 8;
          break;
        }
      }
      offset += segmentLength;
    }

    if (tiffStart < 0 || tiffStart + 8 > view.byteLength) {
      return empty;
    }

    const endianMarker = view.getUint16(tiffStart, false);
    const littleEndian = endianMarker === 0x4949; // "II"
    if (!littleEndian && endianMarker !== 0x4d4d) return empty; // "MM"

    if (view.getUint16(tiffStart + 2, littleEndian) !== 0x002a) return empty;
    const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);

    function readAscii(valueOffset, count) {
      const start = tiffStart + valueOffset;
      if (start < 0 || start + count > view.byteLength) return '';
      let str = '';
      for (let i = 0; i < count; i += 1) {
        const code = view.getUint8(start + i);
        if (code === 0) break;
        if (code >= 32 && code <= 126) str += String.fromCharCode(code);
      }
      return str.trim();
    }

    function readRational(bytePos) {
      if (bytePos < 0 || bytePos + 8 > view.byteLength) return null;
      const num = view.getUint32(bytePos, littleEndian);
      const den = view.getUint32(bytePos + 4, littleEndian);
      if (den === 0) return null;
      return { num, den, value: num / den };
    }

    function readIfd(ifdRelativeOffset) {
      const map = new Map();
      const start = tiffStart + ifdRelativeOffset;
      if (start < 0 || start + 2 > view.byteLength) return map;
      const entries = view.getUint16(start, littleEndian);
      for (let i = 0; i < entries; i += 1) {
        const entryPos = start + 2 + i * 12;
        if (entryPos + 12 > view.byteLength) break;
        const tag = view.getUint16(entryPos, littleEndian);
        const type = view.getUint16(entryPos + 2, littleEndian);
        const count = view.getUint32(entryPos + 4, littleEndian);
        const valueOrOffsetPos = entryPos + 8;

        let val = null;
        if (type === 2) {
          // ASCII string
          if (count <= 4) {
            let s = '';
            for (let c = 0; c < count; c += 1) {
              const b = view.getUint8(valueOrOffsetPos + c);
              if (b === 0) break;
              s += String.fromCharCode(b);
            }
            val = s.trim();
          } else {
            const rel = view.getUint32(valueOrOffsetPos, littleEndian);
            val = readAscii(rel, count);
          }
        } else if (type === 3) {
          // SHORT
          val = view.getUint16(valueOrOffsetPos, littleEndian);
        } else if (type === 4) {
          // LONG
          val = view.getUint32(valueOrOffsetPos, littleEndian);
        } else if (type === 5) {
          // RATIONAL
          const rel = view.getUint32(valueOrOffsetPos, littleEndian);
          if (count === 1) {
            val = readRational(tiffStart + rel);
          } else {
            const list = [];
            for (let r = 0; r < count; r += 1) {
              const rat = readRational(tiffStart + rel + r * 8);
              if (rat) list.push(rat);
            }
            val = list;
          }
        }
        map.set(tag, val);
      }
      return map;
    }

    const ifd0 = readIfd(firstIfdOffset);
    const exifIfdOffset = ifd0.get(0x8769);
    const gpsIfdOffset = ifd0.get(0x8825);
    const exifIfd = typeof exifIfdOffset === 'number' ? readIfd(exifIfdOffset) : new Map();
    const gpsIfd = typeof gpsIfdOffset === 'number' ? readIfd(gpsIfdOffset) : new Map();

    const result = { ...empty, hasExif: ifd0.size > 0 || exifIfd.size > 0 || gpsIfd.size > 0, tags: [] };

    const orientation = ifd0.get(0x0112);
    if (typeof orientation === 'number' && orientation >= 1 && orientation <= 8) {
      result.orientation = orientation;
      result.tags.push({ label: 'Orientation', value: `EXIF #${orientation}`, category: 'Image' });
    }

    const make = ifd0.get(0x010f);
    if (make) {
      result.make = String(make);
      result.tags.push({ label: 'Camera Make', value: result.make, category: 'Device' });
    }

    const model = ifd0.get(0x0110);
    if (model) {
      result.model = String(model);
      result.tags.push({ label: 'Camera Model', value: result.model, category: 'Device' });
    }

    const software = ifd0.get(0x0131);
    if (software) {
      result.software = String(software);
      result.tags.push({ label: 'Software', value: result.software, category: 'Device' });
    }

    const dateTime = exifIfd.get(0x9003) || exifIfd.get(0x9004) || ifd0.get(0x0132);
    if (dateTime) {
      result.dateTime = String(dateTime);
      result.tags.push({ label: 'Capture Date', value: result.dateTime, category: 'Time' });
    }

    const exposure = exifIfd.get(0x829a);
    if (exposure && typeof exposure === 'object' && exposure.value > 0) {
      result.exposureTime =
        exposure.value < 1
          ? `1/${Math.round(1 / exposure.value)} s`
          : `${exposure.value.toFixed(1)} s`;
      result.tags.push({ label: 'Shutter Speed', value: result.exposureTime, category: 'Camera' });
    }

    const fNumber = exifIfd.get(0x829d);
    if (fNumber && typeof fNumber === 'object' && fNumber.value > 0) {
      result.fNumber = `f/${Number(fNumber.value.toFixed(1))}`;
      result.tags.push({ label: 'Aperture', value: result.fNumber, category: 'Camera' });
    }

    const iso = exifIfd.get(0x8827);
    if (typeof iso === 'number' && iso > 0) {
      result.iso = iso;
      result.tags.push({ label: 'ISO Speed', value: `ISO ${iso}`, category: 'Camera' });
    }

    const focal = exifIfd.get(0x920a);
    if (focal && typeof focal === 'object' && focal.value > 0) {
      result.focalLength = `${Number(focal.value.toFixed(1))} mm`;
      result.tags.push({ label: 'Focal Length', value: result.focalLength, category: 'Camera' });
    }

    // Parse GPS coordinates if present
    const latRef = gpsIfd.get(0x0001);
    const latVals = gpsIfd.get(0x0002);
    const lonRef = gpsIfd.get(0x0003);
    const lonVals = gpsIfd.get(0x0004);
    if (Array.isArray(latVals) && latVals.length >= 3 && Array.isArray(lonVals) && lonVals.length >= 3) {
      let lat = latVals[0].value + latVals[1].value / 60 + latVals[2].value / 3600;
      let lon = lonVals[0].value + lonVals[1].value / 60 + lonVals[2].value / 3600;
      if (String(latRef).toUpperCase().startsWith('S')) lat = -lat;
      if (String(lonRef).toUpperCase().startsWith('W')) lon = -lon;
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        const formatted = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
        result.gps = {
          latitude: Number(lat.toFixed(6)),
          longitude: Number(lon.toFixed(6)),
          formatted,
        };
        result.tags.unshift({
          label: 'GPS Location',
          value: formatted,
          category: 'Privacy Risk',
        });
      }
    }

    result.tagCount = result.tags.length;
    return result;
  }

  /**
   * Validate an uploaded image file (checks size, MIME type, HEIC detection).
   * @param {File} file
   * @returns {Promise<{ok: boolean, error?: string, mime?: string}>}
   */
  async function validateImageFile(file) {
    if (!file) {
      return { ok: false, error: 'No file selected. Choose or drop an image to continue.' };
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return {
        ok: false,
        error: `This file is ${formatBytes(file.size)}. Please choose an image smaller than 50 MB so your browser stays responsive.`,
      };
    }

    const nameLower = (file.name || '').toLowerCase();
    const mime = (file.type || '').toLowerCase();
    if (
      nameLower.endsWith('.heic') ||
      nameLower.endsWith('.heif') ||
      mime === 'image/heic' ||
      mime === 'image/heif'
    ) {
      return {
        ok: false,
        error:
          'HEIC/HEIF photos from Apple devices cannot be decoded natively in most desktop browsers without a server upload. Convert it to JPG or PNG on your device first, then drop it here.',
      };
    }

    // Check magic bytes to catch HEIC files renamed to .jpg or non-image files
    try {
      const headerBuf = await file.slice(0, 16).arrayBuffer();
      const bytes = new Uint8Array(headerBuf);
      const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
      const isPng =
        bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
      const isWebp =
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50;
      const isGif = bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46;
      const isBmp = bytes[0] === 0x42 && bytes[1] === 0x4d;

      // ISO BMFF ftyp box (HEIC / AVIF)
      const ftyp =
        bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
      if (ftyp) {
        const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
        if (['heic', 'heix', 'hevc', 'mif1', 'msf1'].includes(brand)) {
          return {
            ok: false,
            error:
              'This file contains HEIC image data. Export it as JPG, PNG, or WebP from your Photos app to process it privately in the browser.',
          };
        }
      }

      if (isJpeg) return { ok: true, mime: 'image/jpeg' };
      if (isPng) return { ok: true, mime: 'image/png' };
      if (isWebp) return { ok: true, mime: 'image/webp' };
      if (isGif || isBmp || mime.startsWith('image/')) {
        return { ok: true, mime: mime || 'image/png' };
      }

      return {
        ok: false,
        error: 'Unsupported file format. Please upload a JPG, PNG, or WebP image.',
      };
    } catch {
      return { ok: false, error: 'Could not read the selected file. Please try again.' };
    }
  }

  /**
   * Load an image File into an upright HTMLCanvasElement, respecting EXIF orientation.
   * Uses createImageBitmap when available (with orientation handling) or Image + object URL,
   * always revoking object URLs immediately to avoid memory leaks.
   * @param {File} file
   * @returns {Promise<{canvas: HTMLCanvasElement, width: number, height: number, exif: object, mime: string}>}
   */
  async function loadImageToCanvas(file) {
    const check = await validateImageFile(file);
    if (!check.ok) {
      throw new Error(check.error);
    }

    const buffer = await file.arrayBuffer();
    const exif = check.mime === 'image/jpeg' ? parseExifFromArrayBuffer(buffer) : parseExifFromArrayBuffer(null);

    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('This image could not be decoded by your browser.'));
        el.src = objectUrl;
      });

      const naturalW = img.naturalWidth || img.width;
      const naturalH = img.naturalHeight || img.height;
      if (!naturalW || !naturalH) {
        throw new Error('Image dimensions could not be determined.');
      }

      // Modern browsers (Chrome 81+, Safari 13.1+, Firefox 77+) auto-orient <img>
      // according to CSS image-orientation: from-image by default when drawing to canvas.
      // Check via createImageBitmap({ imageOrientation: 'from-image' }) if supported for deterministic orientation.
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (typeof createImageBitmap === 'function') {
        try {
          const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          ctx.drawImage(bitmap, 0, 0);
          bitmap.close();
          return {
            canvas,
            width: canvas.width,
            height: canvas.height,
            exif,
            mime: check.mime,
          };
        } catch {
          // Fall through to standard <img> draw
        }
      }

      canvas.width = naturalW;
      canvas.height = naturalH;
      ctx.drawImage(img, 0, 0);
      return {
        canvas,
        width: canvas.width,
        height: canvas.height,
        exif,
        mime: check.mime,
      };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  /**
   * Promisified canvas.toBlob helper.
   * @param {HTMLCanvasElement} canvas
   * @param {string} mimeType
   * @param {number} quality
   * @returns {Promise<Blob>}
   */
  function canvasToBlob(canvas, mimeType = 'image/jpeg', quality = 0.92) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to encode image in this format.'));
        },
        mimeType,
        quality
      );
    });
  }

  /**
   * Compress a canvas to fit under targetBytes via binary search on quality,
   * followed by progressive dimension scaling if minimum acceptable quality still exceeds target.
   * @param {HTMLCanvasElement} sourceCanvas
   * @param {number} targetBytes
   * @param {{mimeType?: string, minQuality?: number, maxQuality?: number, preserveDimensions?: boolean}} options
   * @returns {Promise<{blob: Blob, quality: number, width: number, height: number, metTarget: boolean}>}
   */
  async function compressCanvasToTargetBytes(sourceCanvas, targetBytes, options = {}) {
    const mimeType = options.mimeType === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const minQ = options.minQuality ?? 0.25;
    const maxQ = options.maxQuality ?? 0.96;

    async function searchQuality(canvas) {
      // Check max quality first
      const highBlob = await canvasToBlob(canvas, mimeType, maxQ);
      if (highBlob.size <= targetBytes) {
        return { blob: highBlob, quality: maxQ, metTarget: true };
      }

      // Check min quality
      const lowBlob = await canvasToBlob(canvas, mimeType, minQ);
      if (lowBlob.size > targetBytes) {
        return { blob: lowBlob, quality: minQ, metTarget: false };
      }

      let lo = minQ;
      let hi = maxQ;
      let bestBlob = lowBlob;
      let bestQ = minQ;

      for (let i = 0; i < 8; i += 1) {
        const mid = (lo + hi) / 2;
        const blob = await canvasToBlob(canvas, mimeType, mid);
        if (blob.size <= targetBytes) {
          bestBlob = blob;
          bestQ = mid;
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return { blob: bestBlob, quality: bestQ, metTarget: true };
    }

    let workingCanvas = sourceCanvas;
    let attempt = await searchQuality(workingCanvas);

    if (!attempt.metTarget && !options.preserveDimensions) {
      let scale = 0.88;
      let w = sourceCanvas.width;
      let h = sourceCanvas.height;

      for (let step = 0; step < 8 && !attempt.metTarget; step += 1) {
        w = Math.max(64, Math.round(w * scale));
        h = Math.max(64, Math.round(h * scale));
        const resized = document.createElement('canvas');
        resized.width = w;
        resized.height = h;
        const rCtx = resized.getContext('2d');
        rCtx.imageSmoothingEnabled = true;
        rCtx.imageSmoothingQuality = 'high';
        if (mimeType === 'image/jpeg') {
          rCtx.fillStyle = '#FFFFFF';
          rCtx.fillRect(0, 0, w, h);
        }
        rCtx.drawImage(sourceCanvas, 0, 0, w, h);
        workingCanvas = resized;
        attempt = await searchQuality(workingCanvas);
        scale = 0.84;
      }
    }

    return {
      blob: attempt.blob,
      quality: Number(attempt.quality.toFixed(2)),
      width: workingCanvas.width,
      height: workingCanvas.height,
      metTarget: attempt.metTarget,
    };
  }

  /**
   * Trigger a clean browser download for a Blob and revoke the object URL safely.
   * @param {Blob} blob
   * @param {string} filename
   */
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  /**
   * Strip extension from filename and sanitize for downloads.
   * @param {string} name
   * @returns {string}
   */
  function baseFilename(name) {
    const raw = String(name || 'image').replace(/\.[^.]+$/, '');
    return raw.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'image';
  }

  /**
   * Wire drag-and-drop, click-to-upload, keyboard activation, and clipboard paste
   * for any tool upload dropzone.
   * @param {HTMLElement} zoneEl
   * @param {HTMLInputElement} inputEl
   * @param {(files: File[]) => void} onFiles
   * @param {{multiple?: boolean}} options
   */
  function wireDropzone(zoneEl, inputEl, onFiles, options = {}) {
    if (!zoneEl || !inputEl) return;

    const handleFileList = (fileList) => {
      const arr = Array.from(fileList || []).filter((f) => f instanceof File);
      if (!arr.length) return;
      onFiles(options.multiple ? arr : [arr[0]]);
    };

    zoneEl.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, label')) return;
      inputEl.click();
    });

    zoneEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        inputEl.click();
      }
    });

    inputEl.addEventListener('change', () => {
      if (inputEl.files && inputEl.files.length) {
        handleFileList(inputEl.files);
        inputEl.value = '';
      }
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      zoneEl.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zoneEl.classList.add('dropzone--active');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      zoneEl.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zoneEl.classList.remove('dropzone--active');
      });
    });

    zoneEl.addEventListener('drop', (e) => {
      const files = e.dataTransfer ? e.dataTransfer.files : null;
      handleFileList(files);
    });

    document.addEventListener('paste', (e) => {
      const active = document.activeElement;
      if (
        active &&
        (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable) &&
        active.type !== 'file'
      ) {
        return;
      }
      const items = e.clipboardData ? Array.from(e.clipboardData.items || []) : [];
      const pastedFiles = items
        .filter((item) => item.kind === 'file' && item.type.startsWith('image/'))
        .map((item) => item.getAsFile())
        .filter(Boolean);
      if (pastedFiles.length) {
        e.preventDefault();
        handleFileList(pastedFiles);
      }
    });
  }

  const api = {
    MAX_FILE_SIZE_BYTES,
    escapeHtml,
    formatBytes,
    convertToPixels,
    convertFromPixels,
    clampCropRect,
    crc32,
    buildZipBytes,
    createZipBlob,
    buildIcoBytes,
    parseExifFromArrayBuffer,
    validateImageFile,
    loadImageToCanvas,
    canvasToBlob,
    compressCanvasToTargetBytes,
    downloadBlob,
    baseFilename,
    wireDropzone,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CropodileUtils = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
