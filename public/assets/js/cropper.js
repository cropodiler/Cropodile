/**
 * Cropodile — Interactive Image Cropper with Presets
 * Mounts inside #cropper-tool-root on /tools/image-cropper.html and every /sizes/* page.
 * Reads optional data-preset="<id>" to preconfigure aspect ratio & output pixel dimensions.
 */
(function () {
  'use strict';

  const U = window.CropodileUtils;
  const P = window.CropodilePresets;

  function renderMarkup(root, defaultPresetId) {
    const groups = P.getPresetsByCategory();
    const optionsHtml = Object.keys(groups)
      .map((cat) => {
        const opts = groups[cat]
          .map((p) => {
            const selected = p.id === defaultPresetId ? ' selected' : '';
            const dimText =
              p.unit !== 'px' && p.physicalWidth
                ? `${p.physicalWidth}×${p.physicalHeight} ${p.unit} (${p.width}×${p.height} px)`
                : `${p.width}×${p.height} px`;
            return `<option value="${U.escapeHtml(p.id)}"${selected}>${U.escapeHtml(p.name)} — ${U.escapeHtml(dimText)}</option>`;
          })
          .join('');
        return `<optgroup label="${U.escapeHtml(cat)}">${opts}</optgroup>`;
      })
      .join('');

    const quickIds = [
      'instagram-post',
      'instagram-story',
      'youtube-thumbnail',
      'india-passport',
      'us-passport',
      'linkedin-banner',
      'print-4x6',
      'print-a4',
    ];
    const quickButtonsHtml = quickIds
      .map((id) => {
        const preset = P.getPresetById(id);
        if (!preset) return '';
        const active = preset.id === defaultPresetId ? ' is-active' : '';
        return `<button type="button" class="seg-btn${active}" data-quick-preset="${U.escapeHtml(preset.id)}">${U.escapeHtml(preset.name.split(' (')[0])}</button>`;
      })
      .join('');

    root.innerHTML = `
      <div class="alert alert--error" id="cropper-error" role="alert" hidden></div>

      <div class="dropzone" id="cropper-dropzone" tabindex="0" role="button" aria-label="Upload an image to crop">
        <div class="dropzone__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2v14a2 2 0 0 0 2 2h14"/>
            <path d="M18 22V8a2 2 0 0 0-2-2H2"/>
          </svg>
        </div>
        <p class="dropzone__title">Drop your image here, click to browse, or paste from clipboard</p>
        <p class="dropzone__hint">Supports JPG, PNG, and WebP up to 50 MB. Processed 100% locally in your browser.</p>
        <label class="btn btn--primary" for="cropper-file-input">Choose Image</label>
        <input id="cropper-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/*" class="sr-only">
      </div>

      <div id="cropper-workspace" hidden>
        <div class="workspace-grid">
          <div>
            <div class="stage-box">
              <canvas id="cropper-canvas" class="cropper-canvas" data-testid="cropper-canvas" aria-label="Interactive crop canvas. Drag inside box to move or drag handles to resize."></canvas>
            </div>

            <div class="toolbar-inline" style="margin-top:0.9rem;">
              <button type="button" class="btn btn--ghost btn--sm" id="crop-rotate-left">Rotate -90°</button>
              <button type="button" class="btn btn--ghost btn--sm" id="crop-rotate-right">Rotate +90°</button>
              <button type="button" class="btn btn--ghost btn--sm" id="crop-flip-h">Flip Horizontal</button>
              <button type="button" class="btn btn--ghost btn--sm" id="crop-flip-v">Flip Vertical</button>
              <button type="button" class="btn btn--ghost btn--sm" id="crop-reset-box">Center Frame</button>
              <button type="button" class="btn btn--ghost btn--sm" id="crop-reset-all">Reset Image</button>
            </div>

            <div class="metrics-strip" style="margin-top:0.9rem;">
              <div>
                <span class="metric__label">Original</span>
                <span class="metric__value" id="crop-orig-meta">—</span>
              </div>
              <div>
                <span class="metric__label">Output Size</span>
                <span class="metric__value" id="crop-out-dim">—</span>
              </div>
              <div>
                <span class="metric__label">Export File</span>
                <span class="metric__value" id="crop-out-size">Ready</span>
              </div>
            </div>
          </div>

          <div class="controls-panel">
            <div class="field-group">
              <label class="field-label" for="crop-preset-select">Preset Size</label>
              <select class="field-select" id="crop-preset-select">
                <option value="custom"${!defaultPresetId ? ' selected' : ''}>Custom / Freeform</option>
                ${optionsHtml}
              </select>
            </div>

            <div class="field-group">
              <span class="field-label">Quick Presets</span>
              <div class="segmented" id="crop-quick-presets">${quickButtonsHtml}</div>
            </div>

            <div class="field-row">
              <div class="field-group">
                <label class="field-label" for="crop-width">Width</label>
                <input class="field-input tabular-nums" type="number" id="crop-width" min="1" step="any" value="1080">
              </div>
              <div class="field-group">
                <label class="field-label" for="crop-height">Height</label>
                <input class="field-input tabular-nums" type="number" id="crop-height" min="1" step="any" value="1080">
              </div>
            </div>

            <div class="field-row">
              <div class="field-group">
                <label class="field-label" for="crop-unit">Unit</label>
                <select class="field-select" id="crop-unit">
                  <option value="px">Pixels (px)</option>
                  <option value="mm">Millimeters (mm)</option>
                  <option value="cm">Centimeters (cm)</option>
                  <option value="in">Inches (in)</option>
                </select>
              </div>
              <div class="field-group">
                <label class="field-label" for="crop-dpi">DPI</label>
                <select class="field-select" id="crop-dpi">
                  <option value="72">72 DPI (Screen)</option>
                  <option value="150">150 DPI (Draft)</option>
                  <option value="300" selected>300 DPI (Print)</option>
                </select>
              </div>
            </div>

            <div class="field-group">
              <label class="field-label" for="crop-lock-ratio">
                <span>Lock Aspect Ratio</span>
                <input type="checkbox" id="crop-lock-ratio" checked>
              </label>
            </div>

            <div class="field-group">
              <label class="field-label" for="crop-zoom">
                <span>Zoom</span>
                <span class="tabular-nums" id="crop-zoom-val">100%</span>
              </label>
              <input class="field-range" type="range" id="crop-zoom" min="100" max="300" value="100" step="2">
            </div>

            <div class="field-row">
              <div class="field-group">
                <label class="field-label" for="crop-format">Format</label>
                <select class="field-select" id="crop-format">
                  <option value="image/jpeg">JPG (.jpg)</option>
                  <option value="image/png">PNG (.png)</option>
                  <option value="image/webp">WebP (.webp)</option>
                </select>
              </div>
              <div class="field-group">
                <label class="field-label" for="crop-max-kb">Max Size (KB, optional)</label>
                <input class="field-input tabular-nums" type="number" id="crop-max-kb" min="5" placeholder="e.g. 50">
              </div>
            </div>

            <div class="field-group" id="crop-quality-wrap">
              <label class="field-label" for="crop-quality">
                <span>Quality</span>
                <span class="tabular-nums" id="crop-quality-val">92%</span>
              </label>
              <input class="field-range" type="range" id="crop-quality" min="20" max="100" value="92">
            </div>

            <div class="toolbar-inline">
              <button type="button" class="btn btn--primary" id="crop-export-btn" style="flex:1;">Crop &amp; Preview</button>
              <button type="button" class="btn btn--secondary" id="crop-download-btn" disabled>Download</button>
            </div>
          </div>
        </div>

        <div class="output-card" id="crop-output-card" hidden>
          <h3>Cropped Result Preview</h3>
          <div style="display:flex;flex-wrap:wrap;gap:1.25rem;align-items:center;">
            <img id="crop-output-img" class="output-preview-img" alt="Cropped output preview">
            <div>
              <p id="crop-output-summary" style="margin-bottom:0.85rem;"></p>
              <button type="button" class="btn btn--primary" id="crop-download-btn-2">Download Cropped Image</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function initCropper() {
    const root = document.getElementById('cropper-tool-root');
    if (!root || !U || !P) return;

    const defaultPresetId = root.getAttribute('data-preset') || '';
    renderMarkup(root, defaultPresetId);

    const els = {
      error: document.getElementById('cropper-error'),
      dropzone: document.getElementById('cropper-dropzone'),
      fileInput: document.getElementById('cropper-file-input'),
      workspace: document.getElementById('cropper-workspace'),
      canvas: document.getElementById('cropper-canvas'),
      presetSelect: document.getElementById('crop-preset-select'),
      quickWrap: document.getElementById('crop-quick-presets'),
      width: document.getElementById('crop-width'),
      height: document.getElementById('crop-height'),
      unit: document.getElementById('crop-unit'),
      dpi: document.getElementById('crop-dpi'),
      lockRatio: document.getElementById('crop-lock-ratio'),
      zoom: document.getElementById('crop-zoom'),
      zoomVal: document.getElementById('crop-zoom-val'),
      format: document.getElementById('crop-format'),
      maxKb: document.getElementById('crop-max-kb'),
      quality: document.getElementById('crop-quality'),
      qualityVal: document.getElementById('crop-quality-val'),
      qualityWrap: document.getElementById('crop-quality-wrap'),
      rotateL: document.getElementById('crop-rotate-left'),
      rotateR: document.getElementById('crop-rotate-right'),
      flipH: document.getElementById('crop-flip-h'),
      flipV: document.getElementById('crop-flip-v'),
      resetBox: document.getElementById('crop-reset-box'),
      resetAll: document.getElementById('crop-reset-all'),
      exportBtn: document.getElementById('crop-export-btn'),
      downloadBtn: document.getElementById('crop-download-btn'),
      downloadBtn2: document.getElementById('crop-download-btn-2'),
      origMeta: document.getElementById('crop-orig-meta'),
      outDim: document.getElementById('crop-out-dim'),
      outSize: document.getElementById('crop-out-size'),
      outputCard: document.getElementById('crop-output-card'),
      outputImg: document.getElementById('crop-output-img'),
      outputSummary: document.getElementById('crop-output-summary'),
    };

    const ctx = els.canvas.getContext('2d');

    const state = {
      fileName: 'image',
      origFileSize: 0,
      sourceCanvas: null,
      transformedCanvas: null,
      rotation: 0,
      flipH: false,
      flipV: false,
      zoom: 1,
      crop: { x: 0, y: 0, width: 200, height: 200 }, // In display canvas coords
      displayScale: 1,
      dragMode: null, // 'move' | 'nw'|'n'|'ne'|'e'|'se'|'s'|'sw'|'w'
      dragStart: null,
      cropStart: null,
      lastBlob: null,
      lastExt: 'jpg',
      lastPreviewUrl: null,
    };

    function showError(msg) {
      els.error.textContent = msg;
      els.error.hidden = false;
    }

    function clearError() {
      els.error.textContent = '';
      els.error.hidden = true;
    }

    function getTargetPixels() {
      const unit = els.unit.value;
      const dpi = Number(els.dpi.value) || 300;
      const w = U.convertToPixels(els.width.value, unit, dpi);
      const h = U.convertToPixels(els.height.value, unit, dpi);
      return {
        width: Math.max(16, w || 1080),
        height: Math.max(16, h || 1080),
      };
    }

    function getLockedAspect() {
      if (!els.lockRatio.checked) return null;
      const { width, height } = getTargetPixels();
      return width > 0 && height > 0 ? width / height : null;
    }

    function updateDimensionDisplay() {
      const { width, height } = getTargetPixels();
      els.outDim.textContent = `${width} × ${height} px`;
    }

    function applyPreset(presetId) {
      const preset = P.getPresetById(presetId);
      els.quickWrap.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-quick-preset') === presetId);
      });
      if (!preset) {
        updateDimensionDisplay();
        return;
      }
      els.presetSelect.value = preset.id;
      if (preset.unit !== 'px' && preset.physicalWidth && preset.physicalHeight) {
        els.unit.value = preset.unit;
        els.dpi.value = String(preset.dpi || 300);
        els.width.value = String(preset.physicalWidth);
        els.height.value = String(preset.physicalHeight);
      } else {
        els.unit.value = 'px';
        els.dpi.value = String(preset.dpi || 72);
        els.width.value = String(preset.width);
        els.height.value = String(preset.height);
      }
      els.lockRatio.checked = true;
      if (preset.recommendedFormat) {
        els.format.value = preset.recommendedFormat;
        els.qualityWrap.hidden = els.format.value === 'image/png';
      }
      updateDimensionDisplay();
      if (state.transformedCanvas) {
        centerCropBox();
        draw();
      }
    }

    function rebuildTransformedCanvas() {
      if (!state.sourceCanvas) return;
      const src = state.sourceCanvas;
      const rot = ((state.rotation % 360) + 360) % 360;
      const swapped = rot === 90 || rot === 270;
      const out = document.createElement('canvas');
      out.width = swapped ? src.height : src.width;
      out.height = swapped ? src.width : src.height;
      const oCtx = out.getContext('2d');
      oCtx.translate(out.width / 2, out.height / 2);
      oCtx.rotate((rot * Math.PI) / 180);
      oCtx.scale(state.flipH ? -1 : 1, state.flipV ? -1 : 1);
      oCtx.drawImage(src, -src.width / 2, -src.height / 2);
      state.transformedCanvas = out;

      // Fit display canvas cleanly inside stage (max 680x460 CSS px)
      const maxDisplayW = 680;
      const maxDisplayH = 460;
      state.displayScale = Math.min(1, maxDisplayW / out.width, maxDisplayH / out.height);
      els.canvas.width = Math.max(120, Math.round(out.width * state.displayScale));
      els.canvas.height = Math.max(120, Math.round(out.height * state.displayScale));
      centerCropBox();
      draw();
    }

    function centerCropBox() {
      const cw = els.canvas.width;
      const ch = els.canvas.height;
      const ratio = getLockedAspect();
      let w = cw * 0.82;
      let h = ch * 0.82;
      if (ratio) {
        if (w / h > ratio) w = h * ratio;
        else h = w / ratio;
      }
      state.crop = U.clampCropRect(
        { x: (cw - w) / 2, y: (ch - h) / 2, width: w, height: h },
        { width: cw, height: ch },
        ratio,
        24
      );
    }

    function getHandles(c) {
      const mx = c.x + c.width / 2;
      const my = c.y + c.height / 2;
      return [
        { id: 'nw', x: c.x, y: c.y },
        { id: 'n', x: mx, y: c.y },
        { id: 'ne', x: c.x + c.width, y: c.y },
        { id: 'e', x: c.x + c.width, y: my },
        { id: 'se', x: c.x + c.width, y: c.y + c.height },
        { id: 's', x: mx, y: c.y + c.height },
        { id: 'sw', x: c.x, y: c.y + c.height },
        { id: 'w', x: c.x, y: my },
      ];
    }

    function draw() {
      if (!state.transformedCanvas) return;
      const cw = els.canvas.width;
      const ch = els.canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      // Draw zoomed background image centered
      const drawW = cw * state.zoom;
      const drawH = ch * state.zoom;
      const ox = (cw - drawW) / 2;
      const oy = (ch - drawH) / 2;
      ctx.drawImage(state.transformedCanvas, ox, oy, drawW, drawH);

      // Dim outside crop area
      const c = state.crop;
      ctx.save();
      ctx.fillStyle = 'rgba(7, 22, 16, 0.56)';
      ctx.beginPath();
      ctx.rect(0, 0, cw, ch);
      ctx.rect(c.x, c.y, c.width, c.height);
      ctx.fill('evenodd');
      ctx.restore();

      // Rule-of-thirds grid inside crop frame
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(c.x + (c.width * i) / 3, c.y);
        ctx.lineTo(c.x + (c.width * i) / 3, c.y + c.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(c.x, c.y + (c.height * i) / 3);
        ctx.lineTo(c.x + c.width, c.y + (c.height * i) / 3);
        ctx.stroke();
      }

      // Crisp crop border
      ctx.strokeStyle = '#A3E635';
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x, c.y, c.width, c.height);

      // Interactive resize handles
      getHandles(c).forEach((h) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#0E6B4E';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(h.x, h.y, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }

    function canvasPointerPos(e) {
      const rect = els.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * els.canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * els.canvas.height,
      };
    }

    function hitTest(pos) {
      const handles = getHandles(state.crop);
      for (const h of handles) {
        if (Math.hypot(pos.x - h.x, pos.y - h.y) <= 14) {
          return h.id;
        }
      }
      const c = state.crop;
      if (pos.x >= c.x && pos.x <= c.x + c.width && pos.y >= c.y && pos.y <= c.y + c.height) {
        return 'move';
      }
      return null;
    }

    els.canvas.addEventListener('pointerdown', (e) => {
      if (!state.transformedCanvas) return;
      const pos = canvasPointerPos(e);
      const mode = hitTest(pos);
      if (!mode) return;
      state.dragMode = mode;
      state.dragStart = pos;
      state.cropStart = { ...state.crop };
      els.canvas.setPointerCapture(e.pointerId);
    });

    els.canvas.addEventListener('pointermove', (e) => {
      if (!state.transformedCanvas) return;
      const pos = canvasPointerPos(e);
      if (!state.dragMode) {
        const hover = hitTest(pos);
        els.canvas.style.cursor = hover === 'move' ? 'move' : hover ? 'nwse-resize' : 'default';
        return;
      }

      const dx = pos.x - state.dragStart.x;
      const dy = pos.y - state.dragStart.y;
      const s = state.cropStart;
      const bounds = { width: els.canvas.width, height: els.canvas.height };
      const ratio = getLockedAspect();
      let next = { ...s };

      if (state.dragMode === 'move') {
        next.x = s.x + dx;
        next.y = s.y + dy;
      } else {
        if (state.dragMode.includes('e')) next.width = Math.max(24, s.width + dx);
        if (state.dragMode.includes('s')) next.height = Math.max(24, s.height + dy);
        if (state.dragMode.includes('w')) {
          const newW = Math.max(24, s.width - dx);
          next.x = s.x + (s.width - newW);
          next.width = newW;
        }
        if (state.dragMode.includes('n')) {
          const newH = Math.max(24, s.height - dy);
          next.y = s.y + (s.height - newH);
          next.height = newH;
        }
      }

      state.crop = U.clampCropRect(next, bounds, ratio, 24);
      draw();
    });

    function endDrag(e) {
      if (state.dragMode) {
        state.dragMode = null;
        try {
          els.canvas.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore if already released
        }
      }
    }
    els.canvas.addEventListener('pointerup', endDrag);
    els.canvas.addEventListener('pointercancel', endDrag);

    async function handleFiles(files) {
      clearError();
      const file = files[0];
      if (!file) return;
      try {
        const loaded = await U.loadImageToCanvas(file);
        state.fileName = U.baseFilename(file.name);
        state.origFileSize = file.size;
        state.sourceCanvas = loaded.canvas;
        state.rotation = 0;
        state.flipH = false;
        state.flipV = false;
        state.zoom = 1;
        els.zoom.value = '100';
        els.zoomVal.textContent = '100%';
        els.origMeta.textContent = `${loaded.width}×${loaded.height} · ${U.formatBytes(file.size)}`;

        // If custom mode without explicit preset, adopt image dimensions
        if (!defaultPresetId && els.presetSelect.value === 'custom') {
          els.unit.value = 'px';
          els.width.value = String(loaded.width);
          els.height.value = String(loaded.height);
        }
        updateDimensionDisplay();

        els.dropzone.hidden = true;
        els.workspace.hidden = false;
        els.outputCard.hidden = true;
        els.downloadBtn.disabled = true;
        els.outSize.textContent = 'Ready';
        rebuildTransformedCanvas();
      } catch (err) {
        showError(err.message || 'Could not load image.');
      }
    }

    async function runCropExport() {
      if (!state.transformedCanvas) return;
      clearError();
      els.exportBtn.disabled = true;
      els.exportBtn.textContent = 'Processing...';

      try {
        const cw = els.canvas.width;
        const ch = els.canvas.height;
        const drawW = cw * state.zoom;
        const drawH = ch * state.zoom;
        const ox = (cw - drawW) / 2;
        const oy = (ch - drawH) / 2;

        // Map display crop rectangle back onto full-resolution transformedCanvas
        const scaleX = state.transformedCanvas.width / drawW;
        const scaleY = state.transformedCanvas.height / drawH;
        const sx = Math.max(0, (state.crop.x - ox) * scaleX);
        const sy = Math.max(0, (state.crop.y - oy) * scaleY);
        const sw = Math.min(state.transformedCanvas.width - sx, state.crop.width * scaleX);
        const sh = Math.min(state.transformedCanvas.height - sy, state.crop.height * scaleY);

        const target = getTargetPixels();
        const outCanvas = document.createElement('canvas');
        outCanvas.width = target.width;
        outCanvas.height = target.height;
        const outCtx = outCanvas.getContext('2d');
        outCtx.imageSmoothingEnabled = true;
        outCtx.imageSmoothingQuality = 'high';

        const mime = els.format.value;
        if (mime === 'image/jpeg') {
          outCtx.fillStyle = '#FFFFFF';
          outCtx.fillRect(0, 0, outCanvas.width, outCanvas.height);
        }
        outCtx.drawImage(state.transformedCanvas, sx, sy, sw, sh, 0, 0, outCanvas.width, outCanvas.height);

        const maxKbVal = Number(els.maxKb.value);
        let blob;
        let finalDimText = `${outCanvas.width} × ${outCanvas.height} px`;
        let extraNote = '';

        if (Number.isFinite(maxKbVal) && maxKbVal >= 5) {
          const comp = await U.compressCanvasToTargetBytes(outCanvas, maxKbVal * 1024, {
            mimeType: mime === 'image/webp' ? 'image/webp' : 'image/jpeg',
          });
          blob = comp.blob;
          finalDimText = `${comp.width} × ${comp.height} px`;
          extraNote = ` (quality ${Math.round(comp.quality * 100)}%)`;
        } else {
          const quality = Number(els.quality.value) / 100;
          blob = await U.canvasToBlob(outCanvas, mime, quality);
        }

        if (state.lastPreviewUrl) {
          URL.revokeObjectURL(state.lastPreviewUrl);
        }
        state.lastBlob = blob;
        state.lastExt = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
        state.lastPreviewUrl = URL.createObjectURL(blob);

        els.outputImg.src = state.lastPreviewUrl;
        els.outSize.textContent = U.formatBytes(blob.size);
        els.outputSummary.textContent = `Export ready: ${finalDimText} · ${U.formatBytes(blob.size)}${extraNote} (original ${U.formatBytes(state.origFileSize)}).`;
        els.outputCard.hidden = false;
        els.downloadBtn.disabled = false;
      } catch (err) {
        showError(err.message || 'Could not export cropped image.');
      } finally {
        els.exportBtn.disabled = false;
        els.exportBtn.textContent = 'Crop & Preview';
      }
    }

    function triggerDownload() {
      if (!state.lastBlob) return;
      const presetTag = els.presetSelect.value !== 'custom' ? `-${els.presetSelect.value}` : '-cropped';
      U.downloadBlob(state.lastBlob, `${state.fileName}${presetTag}.${state.lastExt}`);
    }

    // Event bindings
    U.wireDropzone(els.dropzone, els.fileInput, handleFiles, { multiple: false });

    els.presetSelect.addEventListener('change', () => applyPreset(els.presetSelect.value));
    els.quickWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-quick-preset]');
      if (!btn) return;
      applyPreset(btn.getAttribute('data-quick-preset'));
    });

    [els.width, els.height, els.unit, els.dpi, els.lockRatio].forEach((input) => {
      input.addEventListener('change', () => {
        updateDimensionDisplay();
        if (state.transformedCanvas) {
          if (els.lockRatio.checked) centerCropBox();
          draw();
        }
      });
    });

    els.zoom.addEventListener('input', () => {
      state.zoom = Number(els.zoom.value) / 100;
      els.zoomVal.textContent = `${els.zoom.value}%`;
      draw();
    });

    els.quality.addEventListener('input', () => {
      els.qualityVal.textContent = `${els.quality.value}%`;
    });

    els.format.addEventListener('change', () => {
      els.qualityWrap.hidden = els.format.value === 'image/png';
    });

    els.rotateL.addEventListener('click', () => {
      state.rotation -= 90;
      rebuildTransformedCanvas();
    });
    els.rotateR.addEventListener('click', () => {
      state.rotation += 90;
      rebuildTransformedCanvas();
    });
    els.flipH.addEventListener('click', () => {
      state.flipH = !state.flipH;
      rebuildTransformedCanvas();
    });
    els.flipV.addEventListener('click', () => {
      state.flipV = !state.flipV;
      rebuildTransformedCanvas();
    });
    els.resetBox.addEventListener('click', () => {
      state.zoom = 1;
      els.zoom.value = '100';
      els.zoomVal.textContent = '100%';
      centerCropBox();
      draw();
    });

    els.resetAll.addEventListener('click', () => {
      if (state.lastPreviewUrl) {
        URL.revokeObjectURL(state.lastPreviewUrl);
        state.lastPreviewUrl = null;
      }
      state.sourceCanvas = null;
      state.transformedCanvas = null;
      state.lastBlob = null;
      els.workspace.hidden = true;
      els.outputCard.hidden = true;
      els.dropzone.hidden = false;
      clearError();
    });

    els.exportBtn.addEventListener('click', runCropExport);
    els.downloadBtn.addEventListener('click', triggerDownload);
    els.downloadBtn2.addEventListener('click', triggerDownload);

    if (defaultPresetId) {
      applyPreset(defaultPresetId);
    } else {
      updateDimensionDisplay();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCropper);
  } else {
    initCropper();
  }
})();
