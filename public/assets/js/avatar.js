/**
 * Cropodile — Circle / Rounded Square / Squircle Avatar Maker
 * Supports transparent PNG export, interactive drag & zoom framing,
 * custom border width/color, optional background fill, and 128–1024 px presets.
 */
(function () {
  'use strict';

  const U = window.CropodileUtils;

  function traceMaskPath(ctx, size, shape, radiusPercent, inset) {
    const half = size / 2;
    const r = half - inset;
    ctx.beginPath();

    if (shape === 'circle') {
      ctx.arc(half, half, r, 0, Math.PI * 2);
      ctx.closePath();
      return;
    }

    if (shape === 'squircle') {
      // Smooth superellipse |x/r|^4 + |y/r|^4 = 1
      const steps = 96;
      const n = 4;
      for (let i = 0; i <= steps; i += 1) {
        const t = (i / steps) * Math.PI * 2;
        const cosT = Math.cos(t);
        const sinT = Math.sin(t);
        const x = half + Math.sign(cosT) * r * Math.pow(Math.abs(cosT), 2 / n);
        const y = half + Math.sign(sinT) * r * Math.pow(Math.abs(sinT), 2 / n);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      return;
    }

    // Rounded square
    const corner = Math.min(r, (radiusPercent / 50) * r);
    const x0 = inset;
    const y0 = inset;
    const w = size - inset * 2;
    const h = size - inset * 2;
    ctx.moveTo(x0 + corner, y0);
    ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, corner);
    ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, corner);
    ctx.arcTo(x0, y0 + h, x0, y0, corner);
    ctx.arcTo(x0, y0, x0 + w, y0, corner);
    ctx.closePath();
  }

  function initAvatarMaker() {
    const root = document.getElementById('avatar-tool-root');
    if (!root || !U) return;

    const els = {
      error: document.getElementById('avatar-error'),
      dropzone: document.getElementById('avatar-dropzone'),
      fileInput: document.getElementById('avatar-file-input'),
      workspace: document.getElementById('avatar-workspace'),
      canvas: document.getElementById('avatar-canvas'),
      shapeWrap: document.getElementById('avatar-shape-btns'),
      radiusWrap: document.getElementById('avatar-radius-wrap'),
      radius: document.getElementById('avatar-radius'),
      radiusVal: document.getElementById('avatar-radius-val'),
      sizeWrap: document.getElementById('avatar-size-btns'),
      zoom: document.getElementById('avatar-zoom'),
      zoomVal: document.getElementById('avatar-zoom-val'),
      borderWidth: document.getElementById('avatar-border-width'),
      borderWidthVal: document.getElementById('avatar-border-width-val'),
      borderColor: document.getElementById('avatar-border-color'),
      useBg: document.getElementById('avatar-use-bg'),
      bgColor: document.getElementById('avatar-bg-color'),
      origMeta: document.getElementById('avatar-orig-meta'),
      outMeta: document.getElementById('avatar-out-meta'),
      downloadBtn: document.getElementById('avatar-download-btn'),
      resetBtn: document.getElementById('avatar-reset-btn'),
    };

    const state = {
      sourceCanvas: null,
      fileName: 'avatar',
      origSize: 0,
      shape: 'circle',
      radius: 22,
      outputSize: 512,
      zoom: 1,
      panX: 0,
      panY: 0,
      borderWidth: 0,
      borderColor: '#0E6B4E',
      useBg: false,
      bgColor: '#FFFFFF',
      dragging: false,
      dragStart: null,
      panStart: null,
    };

    function showError(msg) {
      els.error.textContent = msg;
      els.error.hidden = false;
    }

    function clearError() {
      els.error.textContent = '';
      els.error.hidden = true;
    }

    function renderToCanvas(targetCanvas, targetSize) {
      const ctx = targetCanvas.getContext('2d');
      targetCanvas.width = targetSize;
      targetCanvas.height = targetSize;
      ctx.clearRect(0, 0, targetSize, targetSize);

      if (state.useBg) {
        ctx.fillStyle = state.bgColor;
        ctx.fillRect(0, 0, targetSize, targetSize);
      }

      const borderPx = (state.borderWidth / 512) * targetSize;
      const inset = borderPx / 2;

      ctx.save();
      traceMaskPath(ctx, targetSize, state.shape, state.radius, inset);
      ctx.clip();

      if (state.sourceCanvas) {
        const src = state.sourceCanvas;
        const coverScale = Math.max(targetSize / src.width, targetSize / src.height) * state.zoom;
        const drawW = src.width * coverScale;
        const drawH = src.height * coverScale;
        const dx = (targetSize - drawW) / 2 + state.panX * (targetSize / 340);
        const dy = (targetSize - drawH) / 2 + state.panY * (targetSize / 340);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(src, dx, dy, drawW, drawH);
      }
      ctx.restore();

      if (borderPx > 0) {
        ctx.save();
        traceMaskPath(ctx, targetSize, state.shape, state.radius, inset);
        ctx.strokeStyle = state.borderColor;
        ctx.lineWidth = borderPx;
        ctx.stroke();
        ctx.restore();
      }
    }

    function updatePreview() {
      if (!state.sourceCanvas) return;
      renderToCanvas(els.canvas, 340);
      els.outMeta.textContent = `${state.outputSize} × ${state.outputSize} px · PNG`;
    }

    async function handleFiles(files) {
      clearError();
      const file = files[0];
      if (!file) return;
      try {
        const loaded = await U.loadImageToCanvas(file);
        state.sourceCanvas = loaded.canvas;
        state.fileName = U.baseFilename(file.name);
        state.origSize = file.size;
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        els.zoom.value = '100';
        els.zoomVal.textContent = '100%';
        els.origMeta.textContent = `${loaded.width}×${loaded.height} · ${U.formatBytes(file.size)}`;
        els.dropzone.hidden = true;
        els.workspace.hidden = false;
        updatePreview();
      } catch (err) {
        showError(err.message || 'Could not load image.');
      }
    }

    U.wireDropzone(els.dropzone, els.fileInput, handleFiles, { multiple: false });

    // Interactive pan on canvas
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
      updatePreview();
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

    els.shapeWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-shape]');
      if (!btn) return;
      state.shape = btn.getAttribute('data-shape');
      els.shapeWrap.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      els.radiusWrap.hidden = state.shape !== 'rounded';
      updatePreview();
    });

    els.sizeWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-size]');
      if (!btn) return;
      state.outputSize = Number(btn.getAttribute('data-size')) || 512;
      els.sizeWrap.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      updatePreview();
    });

    els.radius.addEventListener('input', () => {
      state.radius = Number(els.radius.value);
      els.radiusVal.textContent = `${state.radius}%`;
      updatePreview();
    });

    els.zoom.addEventListener('input', () => {
      state.zoom = Number(els.zoom.value) / 100;
      els.zoomVal.textContent = `${els.zoom.value}%`;
      updatePreview();
    });

    els.borderWidth.addEventListener('input', () => {
      state.borderWidth = Number(els.borderWidth.value);
      els.borderWidthVal.textContent = `${state.borderWidth} px`;
      updatePreview();
    });

    els.borderColor.addEventListener('input', () => {
      state.borderColor = els.borderColor.value;
      updatePreview();
    });

    els.useBg.addEventListener('change', () => {
      state.useBg = els.useBg.checked;
      els.bgColor.disabled = !state.useBg;
      updatePreview();
    });

    els.bgColor.addEventListener('input', () => {
      state.bgColor = els.bgColor.value;
      updatePreview();
    });

    els.downloadBtn.addEventListener('click', async () => {
      if (!state.sourceCanvas) return;
      try {
        const exportCanvas = document.createElement('canvas');
        renderToCanvas(exportCanvas, state.outputSize);
        const blob = await U.canvasToBlob(exportCanvas, 'image/png', 1);
        els.outMeta.textContent = `${state.outputSize}×${state.outputSize} px · ${U.formatBytes(blob.size)}`;
        U.downloadBlob(blob, `${state.fileName}-${state.shape}-${state.outputSize}px.png`);
      } catch (err) {
        showError(err.message || 'Could not export avatar PNG.');
      }
    });

    els.resetBtn.addEventListener('click', () => {
      state.sourceCanvas = null;
      state.panX = 0;
      state.panY = 0;
      state.zoom = 1;
      els.workspace.hidden = true;
      els.dropzone.hidden = false;
      clearError();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAvatarMaker);
  } else {
    initAvatarMaker();
  }
})();
