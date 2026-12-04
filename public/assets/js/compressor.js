/**
 * Cropodile — Compress Image to Target KB (Single + Bulk with ZIP Download)
 * Uses binary search over canvas.toBlob quality with progressive dimension downscaling.
 */
(function () {
  'use strict';

  const U = window.CropodileUtils;

  function initCompressor() {
    const root = document.getElementById('compressor-tool-root');
    if (!root || !U) return;

    const els = {
      error: document.getElementById('comp-error'),
      dropzone: document.getElementById('comp-dropzone'),
      fileInput: document.getElementById('comp-file-input'),
      controls: document.getElementById('comp-controls'),
      targetValue: document.getElementById('comp-target-val'),
      targetUnit: document.getElementById('comp-target-unit'),
      quickWrap: document.getElementById('comp-quick-sizes'),
      format: document.getElementById('comp-format'),
      maxWidth: document.getElementById('comp-max-width'),
      maxHeight: document.getElementById('comp-max-height'),
      lockAspect: document.getElementById('comp-lock-aspect'),
      runBtn: document.getElementById('comp-run-btn'),
      zipBtn: document.getElementById('comp-zip-btn'),
      resetBtn: document.getElementById('comp-reset-btn'),
      queue: document.getElementById('comp-queue'),
      summary: document.getElementById('comp-summary'),
    };

    const state = {
      items: [], // { id, file, thumbUrl, resultBlob, resultName, status, meta }
    };

    function showError(msg) {
      els.error.textContent = msg;
      els.error.hidden = false;
    }

    function clearError() {
      els.error.textContent = '';
      els.error.hidden = true;
    }

    function getTargetBytes() {
      const val = Number(els.targetValue.value);
      const unit = els.targetUnit.value;
      if (!Number.isFinite(val) || val <= 0) return 50 * 1024;
      return unit === 'MB' ? Math.round(val * 1024 * 1024) : Math.round(val * 1024);
    }

    function revokeAllThumbs() {
      state.items.forEach((item) => {
        if (item.thumbUrl) URL.revokeObjectURL(item.thumbUrl);
      });
    }

    function renderQueue() {
      els.queue.innerHTML = state.items
        .map((item) => {
          const pct = item.progress || 0;
          const dlBtn = item.resultBlob
            ? `<button type="button" class="btn btn--secondary btn--sm" data-download-id="${U.escapeHtml(item.id)}">Download</button>`
            : `<span class="file-row__meta">${U.escapeHtml(item.status)}</span>`;
          return `
            <div class="file-row">
              <img class="file-row__thumb" src="${item.thumbUrl}" alt="${U.escapeHtml(item.file.name)}">
              <div>
                <div class="file-row__name">${U.escapeHtml(item.file.name)}</div>
                <div class="file-row__meta">${U.escapeHtml(item.meta)}</div>
                <div class="progress-bar" aria-hidden="true">
                  <div class="progress-bar__fill" style="width:${pct}%"></div>
                </div>
              </div>
              <div>${dlBtn}</div>
            </div>`;
        })
        .join('');

      const doneCount = state.items.filter((i) => i.resultBlob).length;
      els.zipBtn.disabled = doneCount < 1;
      els.zipBtn.textContent = doneCount > 1 ? `Download All (${doneCount}) as ZIP` : 'Download ZIP';
    }

    async function addFiles(files) {
      clearError();
      const errors = [];
      for (const file of files) {
        const check = await U.validateImageFile(file);
        if (!check.ok) {
          errors.push(`${file.name}: ${check.error}`);
          continue;
        }
        state.items.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          thumbUrl: URL.createObjectURL(file),
          resultBlob: null,
          resultName: '',
          status: 'Queued',
          progress: 0,
          meta: `Original: ${U.formatBytes(file.size)} · Ready to compress`,
        });
      }
      if (errors.length) {
        showError(errors[0]);
      }
      if (state.items.length) {
        els.controls.hidden = false;
        renderQueue();
      }
    }

    function applyOptionalResize(sourceCanvas) {
      const mw = Number(els.maxWidth.value);
      const mh = Number(els.maxHeight.value);
      if ((!mw || mw <= 0) && (!mh || mh <= 0)) return sourceCanvas;

      let targetW = sourceCanvas.width;
      let targetH = sourceCanvas.height;

      if (els.lockAspect.checked) {
        const ratio = sourceCanvas.width / sourceCanvas.height;
        if (mw > 0 && mh > 0) {
          const scale = Math.min(mw / sourceCanvas.width, mh / sourceCanvas.height);
          targetW = Math.max(16, Math.round(sourceCanvas.width * scale));
          targetH = Math.max(16, Math.round(sourceCanvas.height * scale));
        } else if (mw > 0) {
          targetW = Math.round(mw);
          targetH = Math.max(16, Math.round(mw / ratio));
        } else if (mh > 0) {
          targetH = Math.round(mh);
          targetW = Math.max(16, Math.round(mh * ratio));
        }
      } else {
        targetW = mw > 0 ? Math.round(mw) : sourceCanvas.width;
        targetH = mh > 0 ? Math.round(mh) : sourceCanvas.height;
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sourceCanvas, 0, 0, targetW, targetH);
      return canvas;
    }

    async function compressAll() {
      if (!state.items.length) return;
      clearError();
      const targetBytes = getTargetBytes();
      const mimeType = els.format.value;
      const ext = mimeType === 'image/webp' ? 'webp' : 'jpg';

      els.runBtn.disabled = true;
      els.runBtn.textContent = 'Compressing...';
      let totalBefore = 0;
      let totalAfter = 0;

      for (const item of state.items) {
        item.status = 'Working...';
        item.progress = 35;
        renderQueue();

        try {
          const loaded = await U.loadImageToCanvas(item.file);
          const resizedCanvas = applyOptionalResize(loaded.canvas);
          item.progress = 68;
          renderQueue();

          const res = await U.compressCanvasToTargetBytes(resizedCanvas, targetBytes, {
            mimeType,
          });
          item.resultBlob = res.blob;
          item.resultName = `${U.baseFilename(item.file.name)}-compressed.${ext}`;
          item.status = 'Done';
          item.progress = 100;
          const savedPct = Math.max(
            0,
            Math.round(((item.file.size - res.blob.size) / Math.max(1, item.file.size)) * 100)
          );
          item.meta = `${U.formatBytes(item.file.size)} → ${U.formatBytes(res.blob.size)} (-${savedPct}%) · ${res.width}×${res.height} px · Q ${Math.round(res.quality * 100)}%`;
          totalBefore += item.file.size;
          totalAfter += res.blob.size;
        } catch (err) {
          item.status = 'Error';
          item.progress = 0;
          item.meta = err.message || 'Compression failed';
        }
        renderQueue();
      }

      if (totalBefore > 0) {
        const pct = Math.max(0, Math.round(((totalBefore - totalAfter) / totalBefore) * 100));
        els.summary.textContent = `Compressed ${state.items.length} file(s): ${U.formatBytes(totalBefore)} → ${U.formatBytes(totalAfter)} (${pct}% smaller).`;
        els.summary.hidden = false;
      }

      els.runBtn.disabled = false;
      els.runBtn.textContent = 'Compress Images';
    }

    U.wireDropzone(els.dropzone, els.fileInput, addFiles, { multiple: true });

    els.quickWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-kb]');
      if (!btn) return;
      els.targetValue.value = btn.getAttribute('data-kb');
      els.targetUnit.value = 'KB';
      els.quickWrap.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    });

    els.queue.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-download-id]');
      if (!btn) return;
      const item = state.items.find((i) => i.id === btn.getAttribute('data-download-id'));
      if (item && item.resultBlob) {
        U.downloadBlob(item.resultBlob, item.resultName);
      }
    });

    els.runBtn.addEventListener('click', compressAll);

    els.zipBtn.addEventListener('click', async () => {
      const ready = state.items.filter((i) => i.resultBlob);
      if (!ready.length) return;
      const files = [];
      for (const item of ready) {
        const bytes = new Uint8Array(await item.resultBlob.arrayBuffer());
        files.push({ name: item.resultName, data: bytes });
      }
      const zipBlob = U.createZipBlob(files);
      U.downloadBlob(zipBlob, 'cropodile-compressed-images.zip');
    });

    els.resetBtn.addEventListener('click', () => {
      revokeAllThumbs();
      state.items = [];
      els.queue.innerHTML = '';
      els.summary.hidden = true;
      els.controls.hidden = true;
      clearError();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCompressor);
  } else {
    initCompressor();
  }
})();
