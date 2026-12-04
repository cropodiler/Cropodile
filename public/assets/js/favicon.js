/**
 * Cropodile — Favicon & App Icon Generator
 * Crops any image to a square, generates 16/32/48/180/192/512 PNG icons,
 * builds a real multi-size .ico binary, writes site.webmanifest + <head> HTML snippet,
 * and packages everything into a downloadable ZIP archive.
 */
(function () {
  'use strict';

  const U = window.CropodileUtils;

  const ICON_SPECS = [
    { size: 16, file: 'favicon-16x16.png', label: 'Browser Tab (16×16)' },
    { size: 32, file: 'favicon-32x32.png', label: 'Retina Tab (32×32)' },
    { size: 48, file: 'favicon-48x48.png', label: 'Desktop Shortcut (48×48)' },
    { size: 180, file: 'apple-touch-icon.png', label: 'Apple Touch (180×180)' },
    { size: 192, file: 'android-chrome-192x192.png', label: 'Android Icon (192×192)' },
    { size: 512, file: 'android-chrome-512x512.png', label: 'PWA Splash (512×512)' },
  ];

  function initFaviconGenerator() {
    const root = document.getElementById('favicon-tool-root');
    if (!root || !U) return;

    const els = {
      error: document.getElementById('fav-error'),
      dropzone: document.getElementById('fav-dropzone'),
      fileInput: document.getElementById('fav-file-input'),
      workspace: document.getElementById('fav-workspace'),
      canvas: document.getElementById('fav-crop-canvas'),
      zoom: document.getElementById('fav-zoom'),
      zoomVal: document.getElementById('fav-zoom-val'),
      radius: document.getElementById('fav-radius'),
      radiusVal: document.getElementById('fav-radius-val'),
      appName: document.getElementById('fav-app-name'),
      themeColor: document.getElementById('fav-theme-color'),
      bgColor: document.getElementById('fav-bg-color'),
      transparentBg: document.getElementById('fav-transparent-bg'),
      generateBtn: document.getElementById('fav-generate-btn'),
      zipBtn: document.getElementById('fav-zip-btn'),
      icoBtn: document.getElementById('fav-ico-btn'),
      resetBtn: document.getElementById('fav-reset-btn'),
      resultsWrap: document.getElementById('fav-results'),
      previewGrid: document.getElementById('fav-preview-grid'),
      headCode: document.getElementById('fav-head-code'),
      manifestCode: document.getElementById('fav-manifest-code'),
      copyHeadBtn: document.getElementById('fav-copy-head'),
      copyManifestBtn: document.getElementById('fav-copy-manifest'),
      origMeta: document.getElementById('fav-orig-meta'),
    };

    const state = {
      sourceCanvas: null,
      zoom: 1,
      panX: 0,
      panY: 0,
      radiusPct: 0,
      dragging: false,
      dragStart: null,
      panStart: null,
      generatedFiles: [], // { name, bytes, blob, url }
      icoBlob: null,
    };

    function showError(msg) {
      els.error.textContent = msg;
      els.error.hidden = false;
    }

    function clearError() {
      els.error.textContent = '';
      els.error.hidden = true;
    }

    function revokePreviewUrls() {
      state.generatedFiles.forEach((f) => {
        if (f.url) URL.revokeObjectURL(f.url);
      });
      state.generatedFiles = [];
      state.icoBlob = null;
    }

    function drawSquareIcon(targetCanvas, size) {
      const ctx = targetCanvas.getContext('2d');
      targetCanvas.width = size;
      targetCanvas.height = size;
      ctx.clearRect(0, 0, size, size);

      const radius = (state.radiusPct / 100) * (size / 2);

      ctx.save();
      if (radius > 0) {
        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.arcTo(size, 0, size, size, radius);
        ctx.arcTo(size, size, 0, size, radius);
        ctx.arcTo(0, size, 0, 0, radius);
        ctx.arcTo(0, 0, size, 0, radius);
        ctx.closePath();
        ctx.clip();
      }

      if (!els.transparentBg.checked) {
        ctx.fillStyle = els.bgColor.value || '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
      }

      if (state.sourceCanvas) {
        const src = state.sourceCanvas;
        const cover = Math.max(size / src.width, size / src.height) * state.zoom;
        const dw = src.width * cover;
        const dh = src.height * cover;
        const dx = (size - dw) / 2 + state.panX * (size / 280);
        const dy = (size - dh) / 2 + state.panY * (size / 280);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(src, dx, dy, dw, dh);
      }
      ctx.restore();
    }

    function updateCropPreview() {
      if (!state.sourceCanvas) return;
      drawSquareIcon(els.canvas, 280);
    }

    function buildManifestText() {
      const name = (els.appName.value || 'My Website').trim();
      const theme = els.themeColor.value || '#0E6B4E';
      const bg = els.bgColor.value || '#FFFFFF';
      return JSON.stringify(
        {
          name,
          short_name: name,
          icons: [
            { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
          ],
          theme_color: theme,
          background_color: bg,
          display: 'standalone',
        },
        null,
        2
      );
    }

    function buildHeadSnippet() {
      const theme = els.themeColor.value || '#0E6B4E';
      return [
        '<link rel="icon" href="/favicon.ico" sizes="any">',
        '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
        '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
        '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
        '<link rel="manifest" href="/site.webmanifest">',
        `<meta name="theme-color" content="${theme}">`,
      ].join('\n');
    }

    async function generatePack() {
      if (!state.sourceCanvas) return;
      clearError();
      revokePreviewUrls();
      els.generateBtn.disabled = true;
      els.generateBtn.textContent = 'Generating Pack...';

      try {
        const icoEntries = [];
        const previewsHtml = [];

        for (const spec of ICON_SPECS) {
          const tempCanvas = document.createElement('canvas');
          drawSquareIcon(tempCanvas, spec.size);
          const blob = await U.canvasToBlob(tempCanvas, 'image/png', 1);
          const bytes = new Uint8Array(await blob.arrayBuffer());
          const url = URL.createObjectURL(blob);

          state.generatedFiles.push({ name: spec.file, bytes, blob, url });
          if ([16, 32, 48].includes(spec.size)) {
            icoEntries.push({ size: spec.size, pngBytes: bytes });
          }

          const displayDim = Math.min(60, Math.max(16, spec.size));
          previewsHtml.push(`
            <div class="favicon-tile">
              <div class="favicon-tile__box">
                <img src="${url}" width="${displayDim}" height="${displayDim}" alt="${U.escapeHtml(spec.label)}">
              </div>
              <strong style="font-size:0.84rem;">${U.escapeHtml(spec.file)}</strong>
              <span class="file-row__meta">${spec.size}×${spec.size} · ${U.formatBytes(blob.size)}</span>
            </div>`);
        }

        const icoBytes = U.buildIcoBytes(icoEntries);
        const icoBlob = new Blob([icoBytes], { type: 'image/x-icon' });
        state.icoBlob = icoBlob;
        state.generatedFiles.push({ name: 'favicon.ico', bytes: icoBytes, blob: icoBlob, url: null });

        const manifestStr = buildManifestText();
        const headStr = buildHeadSnippet();

        const encoder = new TextEncoder();
        state.generatedFiles.push({
          name: 'site.webmanifest',
          bytes: encoder.encode(manifestStr),
          blob: new Blob([manifestStr], { type: 'application/manifest+json' }),
          url: null,
        });
        state.generatedFiles.push({
          name: 'head-snippet.html',
          bytes: encoder.encode(headStr),
          blob: new Blob([headStr], { type: 'text/html' }),
          url: null,
        });

        previewsHtml.unshift(`
          <div class="favicon-tile">
            <div class="favicon-tile__box">
              <img src="${state.generatedFiles[1].url}" width="32" height="32" alt="Multi-size favicon.ico">
            </div>
            <strong style="font-size:0.84rem;">favicon.ico</strong>
            <span class="file-row__meta">16+32+48 px · ${U.formatBytes(icoBlob.size)}</span>
          </div>`);

        els.previewGrid.innerHTML = previewsHtml.join('');
        els.headCode.textContent = headStr;
        els.manifestCode.textContent = manifestStr;
        els.resultsWrap.hidden = false;
        els.zipBtn.disabled = false;
        els.icoBtn.disabled = false;
      } catch (err) {
        showError(err.message || 'Could not generate favicon pack.');
      } finally {
        els.generateBtn.disabled = false;
        els.generateBtn.textContent = 'Generate Favicon Pack';
      }
    }

    async function handleFiles(files) {
      clearError();
      const file = files[0];
      if (!file) return;
      try {
        const loaded = await U.loadImageToCanvas(file);
        state.sourceCanvas = loaded.canvas;
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        els.zoom.value = '100';
        els.zoomVal.textContent = '100%';
        els.origMeta.textContent = `${loaded.width}×${loaded.height} px · ${U.formatBytes(file.size)}`;
        els.dropzone.hidden = true;
        els.workspace.hidden = false;
        updateCropPreview();
        await generatePack();
      } catch (err) {
        showError(err.message || 'Could not load image.');
      }
    }

    U.wireDropzone(els.dropzone, els.fileInput, handleFiles, { multiple: false });

    els.canvas.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.dragStart = { x: e.clientX, y: e.clientY };
      state.panStart = { x: state.panX, y: state.panY };
      els.canvas.setPointerCapture(e.pointerId);
    });

    els.canvas.addEventListener('pointermove', (e) => {
      if (!state.dragging) return;
      state.panX = state.panStart.x + (e.clientX - state.dragStart.x);
      state.panY = state.panStart.y + (e.clientY - state.dragStart.y);
      updateCropPreview();
    });

    const stopPan = (e) => {
      if (!state.dragging) return;
      state.dragging = false;
      try {
        els.canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };
    els.canvas.addEventListener('pointerup', stopPan);
    els.canvas.addEventListener('pointercancel', stopPan);

    els.zoom.addEventListener('input', () => {
      state.zoom = Number(els.zoom.value) / 100;
      els.zoomVal.textContent = `${els.zoom.value}%`;
      updateCropPreview();
    });

    els.radius.addEventListener('input', () => {
      state.radiusPct = Number(els.radius.value);
      els.radiusVal.textContent = `${state.radiusPct}%`;
      updateCropPreview();
    });

    [els.transparentBg, els.bgColor].forEach((input) => {
      input.addEventListener('input', updateCropPreview);
      input.addEventListener('change', updateCropPreview);
    });

    els.generateBtn.addEventListener('click', generatePack);

    els.icoBtn.addEventListener('click', () => {
      if (state.icoBlob) {
        U.downloadBlob(state.icoBlob, 'favicon.ico');
      }
    });

    els.zipBtn.addEventListener('click', () => {
      if (!state.generatedFiles.length) return;
      const zipBlob = U.createZipBlob(
        state.generatedFiles.map((f) => ({ name: f.name, data: f.bytes }))
      );
      U.downloadBlob(zipBlob, 'cropodile-favicon-pack.zip');
    });

    function wireCopyButton(btn, targetEl) {
      btn.addEventListener('click', async () => {
        const text = targetEl.textContent || '';
        const original = btn.textContent;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = 'Copied!';
        } catch {
          const area = document.createElement('textarea');
          area.value = text;
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
          btn.textContent = 'Copied!';
        }
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      });
    }

    wireCopyButton(els.copyHeadBtn, els.headCode);
    wireCopyButton(els.copyManifestBtn, els.manifestCode);

    els.resetBtn.addEventListener('click', () => {
      revokePreviewUrls();
      state.sourceCanvas = null;
      els.workspace.hidden = true;
      els.resultsWrap.hidden = true;
      els.dropzone.hidden = false;
      clearError();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFaviconGenerator);
  } else {
    initFaviconGenerator();
  }
})();
