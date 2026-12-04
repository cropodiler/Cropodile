/**
 * Cropodile — /sizes/ Preset Directory Renderer & Category Filter
 */
(function () {
  'use strict';

  const P = window.CropodilePresets;
  const U = window.CropodileUtils;

  function initSizesDirectory() {
    const container = document.getElementById('sizes-directory');
    const filterWrap = document.getElementById('sizes-category-filter');
    if (!container || !P || !U) return;

    const groups = P.getPresetsByCategory();
    const categories = Object.keys(groups);
    let activeCategory = 'All';

    if (filterWrap) {
      filterWrap.innerHTML = ['All', ...categories]
        .map(
          (cat) =>
            `<button type="button" class="seg-btn${cat === 'All' ? ' is-active' : ''}" data-cat="${U.escapeHtml(cat)}">${U.escapeHtml(cat)}</button>`
        )
        .join('');

      filterWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-cat]');
        if (!btn) return;
        activeCategory = btn.getAttribute('data-cat');
        filterWrap.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    }

    function render() {
      const visibleCats = activeCategory === 'All' ? categories : [activeCategory];
      container.innerHTML = visibleCats
        .map((cat) => {
          const cards = groups[cat]
            .map((preset) => {
              const targetHref = preset.slug || `/tools/image-cropper.html`;
              const dimBadge =
                preset.unit !== 'px' && preset.physicalWidth
                  ? `${preset.physicalWidth}×${preset.physicalHeight} ${preset.unit} · ${preset.width}×${preset.height} px`
                  : `${preset.width}×${preset.height} px`;
              return `
                <a class="tool-card" href="${U.escapeHtml(targetHref)}">
                  <div class="meta-line">
                    <span>${U.escapeHtml(preset.ratioLabel)}</span>
                    <span aria-hidden="true">·</span>
                    <span class="tabular-nums">${U.escapeHtml(dimBadge)}</span>
                  </div>
                  <h3 class="tool-card__title">${U.escapeHtml(preset.name)}</h3>
                  <p class="tool-card__desc">${U.escapeHtml(preset.note)}</p>
                  <span class="tool-card__cta">${preset.slug ? 'Open dedicated preset cropper' : 'Open in Image Cropper'} &rarr;</span>
                </a>`;
            })
            .join('');
          return `
            <section class="section" style="padding-block:1.75rem;">
              <h2>${U.escapeHtml(cat)}</h2>
              <div class="tools-grid">${cards}</div>
            </section>`;
        })
        .join('');
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSizesDirectory);
  } else {
    initSizesDirectory();
  }
})();
