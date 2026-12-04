import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const U = require('../public/assets/js/utils.js');
const P = require('../public/assets/js/presets.js');

test('physical unit to pixel conversions at 300 DPI match official standards', () => {
  // Indian passport 35x45 mm at 300 DPI => 413x531 px
  assert.equal(U.convertToPixels(35, 'mm', 300), 413);
  assert.equal(U.convertToPixels(45, 'mm', 300), 531);
  // US passport 2x2 in at 300 DPI => 600x600 px
  assert.equal(U.convertToPixels(2, 'in', 300), 600);
  // A4 210x297 mm at 300 DPI => 2480x3508 px
  assert.equal(U.convertToPixels(210, 'mm', 300), 2480);
  assert.equal(U.convertToPixels(297, 'mm', 300), 3508);
  // 10 cm at 300 DPI => 1181 px
  assert.equal(U.convertToPixels(10, 'cm', 300), 1181);
});

test('clampCropRect keeps rectangle inside bounds and respects locked aspect ratio', () => {
  const res = U.clampCropRect(
    { x: 450, y: 380, width: 300, height: 300 },
    { width: 500, height: 400 },
    1
  );
  assert.ok(res.x >= 0 && res.y >= 0);
  assert.ok(res.x + res.width <= 500.001);
  assert.ok(res.y + res.height <= 400.001);
  assert.ok(Math.abs(res.width / res.height - 1) < 0.01);
});

test('buildZipBytes writes valid PK local header, central directory, and EOCD', () => {
  const zip = U.buildZipBytes([
    { name: 'hello.txt', data: 'Cropodile privacy first' },
    { name: 'tiny.bin', data: new Uint8Array([1, 2, 3, 4]) },
  ]);
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  // Local File Header signature 0x04034b50
  assert.equal(view.getUint32(0, true), 0x04034b50);
  // End of Central Directory signature 0x06054b50 at end - 22
  const eocdOffset = zip.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  // Total entries = 2
  assert.equal(view.getUint16(eocdOffset + 8, true), 2);
  assert.equal(view.getUint16(eocdOffset + 10, true), 2);
});

test('buildIcoBytes builds valid multi-size ICO container with PNG entries', () => {
  const png16 = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]);
  const png32 = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 5, 6, 7, 8, 9, 10]);
  const ico = U.buildIcoBytes([
    { size: 16, pngBytes: png16 },
    { size: 32, pngBytes: png32 },
  ]);
  const view = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);
  assert.equal(view.getUint16(0, true), 0); // Reserved
  assert.equal(view.getUint16(2, true), 1); // ICO type
  assert.equal(view.getUint16(4, true), 2); // 2 entries
  // First entry width = 16, size = 8, offset = 6 + 32 = 38
  assert.equal(view.getUint8(6), 16);
  assert.equal(view.getUint32(6 + 8, true), png16.length);
  assert.equal(view.getUint32(6 + 12, true), 38);
  // Second entry width = 32, offset = 38 + 8 = 46
  assert.equal(view.getUint8(22), 32);
  assert.equal(view.getUint32(22 + 12, true), 46);
});

test('parseExifFromArrayBuffer parses Make, Orientation, and GPS coordinates from JPEG APP1', () => {
  // Construct minimal valid JPEG SOI + APP1 Exif TIFF (little endian) with IFD0 (Make, Orientation, GPS pointer) + GPS IFD
  const buf = new ArrayBuffer(256);
  const v = new DataView(buf);
  const u8 = new Uint8Array(buf);

  v.setUint16(0, 0xffd8, false); // SOI
  v.setUint16(2, 0xffe1, false); // APP1
  v.setUint16(4, 240, false); // Segment length
  // "Exif\0\0"
  u8.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 6);

  const tiff = 12;
  u8.set([0x49, 0x49], tiff); // "II" little endian
  v.setUint16(tiff + 2, 42, true);
  v.setUint32(tiff + 4, 8, true); // IFD0 at tiff + 8

  // IFD0: 3 entries
  const ifd0 = tiff + 8;
  v.setUint16(ifd0, 3, true);
  // Entry 1: Make (0x010F), ASCII (2), count 5, value at rel 100
  v.setUint16(ifd0 + 2, 0x010f, true);
  v.setUint16(ifd0 + 4, 2, true);
  v.setUint32(ifd0 + 6, 5, true);
  v.setUint32(ifd0 + 10, 100, true);
  u8.set([0x53, 0x6f, 0x6e, 0x79, 0x00], tiff + 100); // "Sony\0"

  // Entry 2: Orientation (0x0112), SHORT (3), count 1, value = 6
  v.setUint16(ifd0 + 14, 0x0112, true);
  v.setUint16(ifd0 + 16, 3, true);
  v.setUint32(ifd0 + 18, 1, true);
  v.setUint16(ifd0 + 22, 6, true);

  // Entry 3: GPS IFD Pointer (0x8825), LONG (4), count 1, offset = 110
  v.setUint16(ifd0 + 26, 0x8825, true);
  v.setUint16(ifd0 + 28, 4, true);
  v.setUint32(ifd0 + 30, 1, true);
  v.setUint32(ifd0 + 34, 110, true);

  // GPS IFD at tiff + 110: 4 entries (LatRef N, Lat 37/1 46/1 30/1, LonRef W, Lon 122/1 25/1 10/1)
  const gps = tiff + 110;
  v.setUint16(gps, 4, true);
  // LatRef (0x0001) = "N\0"
  v.setUint16(gps + 2, 0x0001, true);
  v.setUint16(gps + 4, 2, true);
  v.setUint32(gps + 6, 2, true);
  u8.set([0x4e, 0x00], gps + 10);
  // Lat (0x0002), RATIONAL (5), count 3, rel 170
  v.setUint16(gps + 14, 0x0002, true);
  v.setUint16(gps + 16, 5, true);
  v.setUint32(gps + 18, 3, true);
  v.setUint32(gps + 22, 170, true);
  // LonRef (0x0003) = "W\0"
  v.setUint16(gps + 26, 0x0003, true);
  v.setUint16(gps + 28, 2, true);
  v.setUint32(gps + 30, 2, true);
  u8.set([0x57, 0x00], gps + 34);
  // Lon (0x0004), RATIONAL (5), count 3, rel 194
  v.setUint16(gps + 38, 0x0004, true);
  v.setUint16(gps + 40, 5, true);
  v.setUint32(gps + 42, 3, true);
  v.setUint32(gps + 46, 194, true);

  // Write Lat rationals at tiff + 170: 37° 30' 0" => 37.5
  v.setUint32(tiff + 170, 37, true); v.setUint32(tiff + 174, 1, true);
  v.setUint32(tiff + 178, 30, true); v.setUint32(tiff + 182, 1, true);
  v.setUint32(tiff + 186, 0, true);  v.setUint32(tiff + 190, 1, true);
  // Write Lon rationals at tiff + 194: 122° 15' 0" W => -122.25
  v.setUint32(tiff + 194, 122, true); v.setUint32(tiff + 198, 1, true);
  v.setUint32(tiff + 202, 15, true);  v.setUint32(tiff + 206, 1, true);
  v.setUint32(tiff + 210, 0, true);   v.setUint32(tiff + 214, 1, true);

  const parsed = U.parseExifFromArrayBuffer(buf);
  assert.equal(parsed.hasExif, true);
  assert.equal(parsed.make, 'Sony');
  assert.equal(parsed.orientation, 6);
  assert.ok(parsed.gps);
  assert.equal(parsed.gps.latitude, 37.5);
  assert.equal(parsed.gps.longitude, -122.25);
});

test('escapeHtml sanitizes dangerous characters and presets catalog has 30+ presets', () => {
  assert.equal(U.escapeHtml('<script>"alert\'&</script>'), '&lt;script&gt;&quot;alert&#39;&amp;&lt;/script&gt;');
  assert.ok(P.PRESETS.length >= 30);
  assert.equal(P.getPresetById('india-passport').width, 413);
  assert.equal(P.getPresetById('us-passport').height, 600);
});
