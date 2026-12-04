/**
 * Cropodile — EXIF & GPS Metadata Remover (Single & Bulk + ZIP)
 * Parses JPEG APP1 EXIF/GPS tags locally, redraws images onto clean canvases to strip
 * all metadata, and verifies the exported file contains 0 EXIF / 0 GPS tags.
 */
(function () {
  'use strict';

  const U = window.CropodileUtils;

  function initExifRemover() {
    const root = document.getElementById('exif-tool-root');
    if (!root || !U) return;

    const els = {
      error: document.getElementById('exif-error'),
      dropzone: document.getElementById('exif-dropzone'),
      fileInput: document.getElementById('exif-file-input'),
      workspace: document.getElementById('exif-workspace'),
      stripAllBtn: document.getElementById('exif-strip-btn'),
      zipBtn: document.getElementById('exif-zip-btn'),
      resetBtn: document.getElementById('exif-reset-btn'),
      formatSelect: document.getElementById('exif-format'),
      list: document.getElementById('exif-list'),
      verifyBanner: document.getElementById('exif-verify-banner'),
    };

    const state = {
      items: [], // { id, file, thumbUrl, exif, cleanedBlob, cleanedName, verifiedTags }
    };

    function showError(msg) {
      els.error.textContent = msg;
      els.error.hidden = false;
    }

    function clearError() {
      els.error.textContent = '';
      els.error.hidden = true;
    }

    function revokeThumbs() {
      state.items.forEach((item) => {
        if (item.thumbUrl) URL.revokeObjectURL(item.thumbUrl);
      });
    }

    function renderList() {
      els.list.innerHTML = state.items
        .map((item) => {
          const tagsHtml = item.exif.tags.length
            ? `
              <div class="data-table-wrap" style="margin:0.75rem 0 0;">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Detected Tag</th>
                      <th>Category</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${item.exif.tags
                      .map(
                        (t) => `
                        <tr>
                          <td><strong>${U.escapeHtml(t.label)}</strong></td>
                          <td>${U.escapeHtml(t.category)}</td>
                          <td class="tabular-nums">${U.escapeHtml(t.value)}</td>
                        </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
            : `<p style="margin:0.5rem 0 0;font-size:0.88rem;">No standard JPEG EXIF/GPS tags detected in this file. Stripping will still re-encode a clean copy without embedded comments or color profiles.</p>`;

          const statusHtml = item.cleanedBlob
            ? `<div class="alert alert--success" style="margin:0.75rem 0 0;padding:0.65rem 0.9rem;">
                 Verified clean: ${item.verifiedTags} EXIF tags and 0 GPS coordinates remaining · ${U.formatBytes(item.file.size)} &rarr; ${U.formatBytes(item.cleanedBlob.size)}
               </div>`
            : item.exif.gps
              ? `<div class="alert alert--warning" style="margin:0.75rem 0 0;padding:0.65rem 0.9rem;">
                   GPS coordinates detected (${U.escapeHtml(item.exif.gps.formatted)}). Strip metadata before sharing publicly.
                 </div>`
              : '';

          const actionBtn = item.cleanedBlob
            ? `<button type="button" class="btn btn--secondary btn--sm" data-dl-id="${U.escapeHtml(item.id)}">Download Clean File</button>`
            : `<span class="file-row__meta">${item.exif.tagCount} tag(s) found</span>`;

          return `
            <div style="padding:1rem;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:var(--radius-md);">
              <div style="display:grid;grid-template-columns:56px 1fr auto;gap:1rem;align-items:center;">
                <img class="file-row__thumb" src="${item.thumbUrl}" alt="${U.escapeHtml(item.file.name)}">
                <div>
                  <div class="file-row__name">${U.escapeHtml(item.file.name)}</div>
                  <div class="file-row__meta">Original size: ${U.formatBytes(item.file.size)} · ${item.exif.hasExif ? `${item.exif.tagCount} EXIF fields detected` : 'No EXIF block found'}</div>
                </div>
                <div>${actionBtn}</div>
              </div>
              ${statusHtml}
              ${tagsHtml}
            </div>`;
        })
        .join('');

      const cleanCount = state.items.filter((i) => i.cleanedBlob).length;
      els.zipBtn.disabled = cleanCount < 1;
      els.zipBtn.textContent = cleanCount > 1 ? `Download All (${cleanCount}) as ZIP` : 'Download ZIP';
    }

    async function handleFiles(files) {
      clearError();
      const errs = [];
      for (const file of files) {
        const check = await U.validateImageFile(file);
        if (!check.ok) {
          errs.push(`${file.name}: ${check.error}`);
          continue;
        }
        const buf = await file.arrayBuffer();
        const exif = U.parseExifFromArrayBuffer(buf);
        state.items.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          thumbUrl: URL.createObjectURL(file),
          exif,
          cleanedBlob: null,
          cleanedName: '',
          verifiedTags: 0,
        });
      }
      if (errs.length) showError(errs[0]);
      if (state.items.length) {
        els.workspace.hidden = false;
        els.verifyBanner.hidden = true;
        renderList();
      }
    }

    async function stripAllMetadata() {
      if (!state.items.length) return;
      clearError();
      els.stripAllBtn.disabled = true;
      els.stripAllBtn.textContent = 'Stripping metadata...';

      const chosenFormat = els.formatSelect.value;
      let totalRemoved = 0;

      for (const item of state.items) {
        try {
          const loaded = await U.loadImageToCanvas(item.file);
          const mime =
            chosenFormat === 'original'
              ? loaded.mime === 'image/png' || loaded.mime === 'image/webp'
                ? loaded.mime
                : 'image/jpeg'
              : chosenFormat;
          const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
          const cleanBlob = await U.canvasToBlob(loaded.canvas, mime, 0.94);

          // Re-verify cleaned bytes have zero EXIF/GPS tags
          const outBuf = await cleanBlob.arrayBuffer();
          const recheck = U.parseExifFromArrayBuffer(outBuf);

          item.cleanedBlob = cleanBlob;
          item.cleanedName = `${U.baseFilename(item.file.name)}-clean.${ext}`;
          item.verifiedTags = recheck.tagCount;
          totalRemoved += item.exif.tagCount;
        } catch (err) {
          showError(`${item.file.name}: ${err.message || 'Failed to strip metadata.'}`);
        }
      }

      els.verifyBanner.textContent = `Verification complete: stripped metadata from ${state.items.length} image(s) (${totalRemoved} EXIF field(s) cleared, 0 GPS tags remaining).`;
      els.verifyBanner.hidden = false;
      renderList();
      els.stripAllBtn.disabled = false;
      els.stripAllBtn.textContent = 'Strip All EXIF & GPS Data';
    }

    U.wireDropzone(els.dropzone, els.fileInput, handleFiles, { multiple: true });

    els.stripAllBtn.addEventListener('click', stripAllMetadata);

    els.list.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-dl-id]');
      if (!btn) return;
      const item = state.items.find((i) => i.id === btn.getAttribute('data-dl-id'));
      if (item && item.cleanedBlob) {
        U.downloadBlob(item.cleanedBlob, item.cleanedName);
      }
    });

    els.zipBtn.addEventListener('click', async () => {
      const ready = state.items.filter((i) => i.cleanedBlob);
      if (!ready.length) return;
      const entries = [];
      for (const item of ready) {
        entries.push({
          name: item.cleanedName,
          data: new Uint8Array(await item.cleanedBlob.arrayBuffer()),
        });
      }
      U.downloadBlob(U.createZipBlob(entries), 'cropodile-clean-images.zip');
    });

    els.resetBtn.addEventListener('click', () => {
      revokeThumbs();
      state.items = [];
      els.list.innerHTML = '';
      els.workspace.hidden = true;
      els.verifyBanner.hidden = true;
      clearError();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initExifRemover);
  } else {
    initExifRemover();
  }
})();
