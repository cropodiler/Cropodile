import {
  SITE_URL,
  renderBreadcrumbs,
  breadcrumbJsonLd,
  faqJsonLd,
  renderFaqSection,
  renderPage,
  writeStaticHtml,
} from './html-shell.mjs';

const RELATED_TOOLS_ALL = [
  { href: '/tools/image-cropper.html', name: 'Image Cropper', desc: 'Exact pixel, mm, cm, and inch cropping with 33 presets.' },
  { href: '/tools/circle-avatar-maker.html', name: 'Circle Avatar Maker', desc: 'Circular, rounded-square, and squircle transparent PNGs.' },
  { href: '/tools/compress-image-to-kb.html', name: 'Compress Image to KB', desc: 'Hit 20 KB, 50 KB, or 100 KB limits in single or bulk mode.' },
  { href: '/tools/exif-remover.html', name: 'EXIF Metadata Remover', desc: 'Inspect and wipe GPS coordinates and camera EXIF headers.' },
  { href: '/tools/favicon-generator.html', name: 'Favicon Generator', desc: 'Generate multi-size .ico, PNG app icons, and webmanifest.' },
];

function renderRelatedTools(currentHref) {
  const cards = RELATED_TOOLS_ALL.filter((t) => t.href !== currentHref)
    .map(
      (t) => `
        <a class="tool-card" href="${t.href}">
          <h3 class="tool-card__title">${t.name}</h3>
          <p class="tool-card__desc">${t.desc}</p>
          <span class="tool-card__cta">Open Tool &rarr;</span>
        </a>`
    )
    .join('');

  return `
    <section class="section">
      <div class="container">
        <div class="section__header">
          <p class="section__kicker">More privacy-first tools</p>
          <h2>Related Cropodile Tools</h2>
        </div>
        <div class="tools-grid">${cards}</div>
      </div>
    </section>`;
}

// 1. Tools Hub (/tools/index.html)
function buildToolsHub() {
  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Tools', url: '/tools/' },
  ];
  const cards = RELATED_TOOLS_ALL.map(
    (t) => `
      <a class="tool-card" href="${t.href}">
        <h2 class="tool-card__title">${t.name}</h2>
        <p class="tool-card__desc">${t.desc}</p>
        <span class="tool-card__cta">Launch Tool &rarr;</span>
      </a>`
  ).join('');

  const bodyHtml = `
    ${renderBreadcrumbs(crumbs)}
    <section class="page-hero container">
      <h1>All Free In-Browser Image Tools</h1>
      <p class="page-hero__intro">Every Cropodile utility runs completely inside your web browser using the HTML5 Canvas and File APIs. Drop JPG, PNG, or WebP files and save clean results in seconds—never uploaded to any server.</p>
    </section>

    <section class="section" style="padding-top:0.5rem;">
      <div class="container">
        <div class="tools-grid">${cards}</div>
      </div>
    </section>

    <section class="section section--subtle">
      <div class="container prose">
        <h2>Choosing the Right Tool for Your Workflow</h2>
        <p>Start with the <a href="/tools/image-cropper.html">Image Cropper</a> whenever you need exact aspect ratios or physical print measurements such as 35×45 mm passport photos, 4×6 prints at 300 DPI, or social media covers. If you are preparing a profile picture for LinkedIn, Slack, Discord, or GitHub, switch to the <a href="/tools/circle-avatar-maker.html">Circle Avatar Maker</a> to frame your portrait inside a smooth circle, rounded square, or squircle with true alpha transparency.</p>
        <p>When an online portal rejects your upload for exceeding 50 KB or 100 KB, the <a href="/tools/compress-image-to-kb.html">Compress Image to KB</a> tool automatically binary-searches quality settings and shrinks batches into a single ZIP download. Before posting original smartphone photos on forums or marketplaces, run them through the <a href="/tools/exif-remover.html">EXIF Metadata Remover</a> to inspect and wipe embedded GPS coordinates. Finally, website owners can turn a single logo into a full multi-size <code>favicon.ico</code> and PWA icon bundle with the <a href="/tools/favicon-generator.html">Favicon Generator</a>.</p>
      </div>
    </section>`;

  writeStaticHtml(
    'tools/index.html',
    renderPage({
      title: 'All Free Online Image Tools — Cropodile',
      description: 'Explore all 5 free in-browser Cropodile image tools: Image Cropper, Circle Avatar Maker, Compress to KB, EXIF Remover, and Favicon Generator.',
      canonicalPath: '/tools/',
      jsonLdGraph: [breadcrumbJsonLd(crumbs)],
      bodyHtml,
    })
  );
}

// 2. Tool 1: Image Cropper (/tools/image-cropper.html)
function buildImageCropper() {
  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Tools', url: '/tools/' },
    { name: 'Image Cropper', url: '/tools/image-cropper.html' },
  ];
  const faqs = [
    {
      q: 'Does cropping an image in Cropodile upload it to a server?',
      a: 'No. Your browser loads the image directly into local memory, renders the interactive crop frame on an HTML5 canvas, and exports the cropped Blob locally. Zero image data is transmitted over the internet.',
    },
    {
      q: 'How do millimeters, centimeters, and inches work with DPI?',
      a: 'Pixels equal physical inches multiplied by DPI (dots per inch). For example, an Indian passport photo of 35×45 mm at 300 DPI converts to 413×531 pixels, while a 4×6 inch photo print at 300 DPI equals 1200×1800 pixels.',
    },
    {
      q: 'Can I lock the aspect ratio and hit a strict KB file size at the same time?',
      a: 'Yes. Select any preset or enter your custom dimensions with Lock Aspect Ratio enabled, then type a limit such as 50 into the optional Max Size (KB) box. Cropodile crops to your exact pixel dimensions and compresses the output to fit under that KB threshold.',
    },
    {
      q: 'Will portrait photos taken on a phone rotate sideways?',
      a: 'No. Cropodile reads embedded orientation metadata via createImageBitmap before rendering, keeping portrait smartphone photos upright. You can also rotate ±90° or flip horizontally and vertically manually.',
    },
    {
      q: 'Which output format should I choose: JPG, PNG, or WebP?',
      a: 'Choose JPG for photographs, passport portals, and small file sizes; PNG when you need lossless text sharpness or transparency; and WebP for modern websites seeking the smallest byte size at high visual fidelity.',
    },
  ];

  const bodyHtml = `
    ${renderBreadcrumbs(crumbs)}
    <section class="page-hero container">
      <h1>Free Online Image Cropper with Exact Size &amp; Ratio Presets</h1>
      <p class="page-hero__intro">Crop JPG, PNG, and WebP photos to exact pixels, millimeters, centimeters, or inches right in your browser. Includes 33 built-in presets for social media, passports, e-commerce, and 300 DPI prints.</p>
    </section>

    <div class="container">
      <div class="tool-shell" id="cropper-tool-root"></div>
      <div class="ad-slot ad-slot--incontent" aria-hidden="true"><!-- Google AdSense In-Content Slot --></div>
    </div>

    <section class="section">
      <div class="container prose">
        <h2>How to Crop an Image to an Exact Size</h2>
        <ol>
          <li><strong>Load your photo privately:</strong> Drag and drop a JPG, PNG, or WebP file into the box above, tap Choose Image, or press Ctrl+V (Cmd+V on Mac) to paste a screenshot straight from your clipboard.</li>
          <li><strong>Select a preset or custom unit:</strong> Choose one of 33 ready-made templates—including Instagram posts, YouTube thumbnails, LinkedIn banners, Indian and US passport photos, Etsy listings, and A4 prints—or enter custom width and height in px, mm, cm, or inches with your preferred DPI.</li>
          <li><strong>Frame your subject cleanly:</strong> Drag inside the crop box to reposition it, pull any of the eight circular edge and corner handles to resize, zoom in smoothly up to 300%, or rotate and flip in one click.</li>
          <li><strong>Export and verify size:</strong> Pick JPG, PNG, or WebP, tune quality (or set an optional maximum KB target), click Crop &amp; Preview to inspect the output dimensions and byte size, and click Download.</li>
        </ol>

        <h2>Key Features Built Into the Cropodile Image Cropper</h2>
        <p>Unlike bloated desktop suites that take minutes to boot or ad-heavy cloud editors that throttle high-resolution camera photos, Cropodile is engineered specifically for accurate, repeatable cropping on both desktop and mobile devices:</p>
        <ul>
          <li><strong>Physical Print &amp; ID Math (px, mm, cm, in + DPI):</strong> Switch seamlessly between screen pixels (72 DPI), draft prints (150 DPI), and lab-grade print resolution (300 DPI). Cropodile calculates exact integer output pixels so photo kiosks and government upload validators accept your dimensions cleanly.</li>
          <li><strong>33 Curated Templates Across Five Categories:</strong> Stop hunting for aspect ratios. Jump straight to <a href="/sizes/instagram-post-size-cropper.html">Instagram 1080×1080</a>, <a href="/sizes/youtube-thumbnail-size-cropper.html">YouTube 1280×720</a>, <a href="/sizes/linkedin-banner-size-cropper.html">LinkedIn 1584×396</a>, <a href="/sizes/crop-photo-to-indian-passport-size.html">Indian Passport 35×45 mm</a>, <a href="/sizes/crop-photo-to-us-passport-size.html">US Passport 2×2 in</a>, <a href="/sizes/amazon-product-image-size-cropper.html">Amazon 2000×2000</a>, or <a href="/sizes/crop-photo-to-a4-size.html">A4 300 DPI</a>.</li>
          <li><strong>Rule-of-Thirds Visual Guides:</strong> Subtle internal guide lines appear inside the active crop window so you can align eyes along the upper third for flattering portraits and centered horizon lines for landscapes.</li>
          <li><strong>Built-In Target KB Cap:</strong> Government portals, HR forms, and job applications often require both exact dimensions and a strict file-size ceiling such as 50 KB or 100 KB. Filling in the optional Max Size (KB) field runs Cropodile's binary-search compressor automatically after cropping.</li>
          <li><strong>EXIF Orientation Safe &amp; Clean Output:</strong> Smartphone portraits keep their upright orientation automatically, and redrawing onto a fresh canvas strips unwanted GPS location headers from the exported crop.</li>
        </ul>

        <h2>Practical Cropping Tips for Crisp Results</h2>
        <p>To get sharp, artifact-free exports every time, start with the highest-resolution original file available rather than a screenshot that messaging apps have already compressed. Whenever you enlarge a small region of a photo by zooming in heavily, check the preview carefully to make sure the subject does not appear soft when scaled up to large print sizes like A4 or 2000×2000 px product tiles.</p>
        <p>For social headers such as Facebook covers and LinkedIn banners, remember that your circular profile avatar overlaps the bottom-left area on desktop screens and narrows on smartphones. Keep logos, headlines, and faces comfortably inside the center two-thirds of the crop frame. For passport and visa submissions, leave clear margin above the crown of the head and ensure shoulders remain visible while following the latest guidelines published by the issuing authority. If you need a standalone circular headshot with transparent corners, try our <a href="/tools/circle-avatar-maker.html">Circle Avatar Maker</a> next, or read our full <a href="/blog/best-image-sizes-for-social-media-in-2026.html">2026 Social Media Image Sizes Guide</a>.</p>
      </div>
    </section>

    ${renderFaqSection(faqs, 'cropper', 'Image Cropper FAQ')}
    ${renderRelatedTools('/tools/image-cropper.html')}
  `;

  writeStaticHtml(
    'tools/image-cropper.html',
    renderPage({
      title: 'Free Online Image Cropper with Presets — Cropodile',
      description: 'Crop JPG, PNG, and WebP images to exact pixels, mm, cm, or inches with 33 social, passport, and print presets. 100% private in-browser tool.',
      canonicalPath: '/tools/image-cropper.html',
      jsonLdGraph: [
        breadcrumbJsonLd(crumbs),
        {
          '@type': 'WebApplication',
          name: 'Cropodile Image Cropper',
          url: `${SITE_URL}/tools/image-cropper.html`,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          featureList: 'Interactive drag and resize handles, 33 social/passport/print presets, px/mm/cm/in units with DPI selector, rotate and flip, JPG/PNG/WebP export, optional max KB compression.',
        },
        faqJsonLd(faqs),
      ],
      bodyHtml,
      scripts: ['/assets/js/utils.js', '/assets/js/presets.js', '/assets/js/cropper.js'],
    })
  );
}

// 3. Tool 2: Circle / Rounded Avatar Maker (/tools/circle-avatar-maker.html)
function buildAvatarMaker() {
  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Tools', url: '/tools/' },
    { name: 'Circle Avatar Maker', url: '/tools/circle-avatar-maker.html' },
  ];
  const faqs = [
    {
      q: 'Does the Circle Avatar Maker export real transparent backgrounds?',
      a: 'Yes. By default, Cropodile exports 32-bit RGBA PNG files with full alpha transparency outside the circle, rounded square, or squircle boundary—perfect for websites, slide decks, email signatures, and design systems.',
    },
    {
      q: 'What is a squircle avatar shape?',
      a: 'A squircle is a mathematically smooth superellipse curve between a square and a circle, popularized by iOS app icons and modern messaging apps. Unlike a standard rounded rectangle, its corners transition continuously with zero abrupt straight-to-curve seams.',
    },
    {
      q: 'What pixel size should I pick for LinkedIn, Slack, or Discord?',
      a: '512×512 px is the ideal sweet spot for Slack, Discord, GitHub, X, and Zoom avatars—sharp on Retina/HiDPI displays while keeping file sizes reasonable. Choose 1024×1024 px for print resumes or large speaker bios, and 128×128 or 256×256 px for lightweight web thumbnails.',
    },
    {
      q: 'Can I add a colored border ring around my circular headshot?',
      a: 'Yes. Use the Border Width slider (0 to 24 px) and Border Color picker to add a clean accent ring that helps your profile photo stand out on dark or light feeds.',
    },
    {
      q: 'Why does the preview show a checkerboard pattern behind my avatar?',
      a: 'The faint checkerboard represents transparent pixels so you can visually verify that the outer corners are truly transparent. The checkerboard is never included in your downloaded PNG file.',
    },
  ];

  const bodyHtml = `
    ${renderBreadcrumbs(crumbs)}
    <section class="page-hero container">
      <h1>Circle &amp; Rounded Avatar Maker (Transparent PNG)</h1>
      <p class="page-hero__intro">Turn any portrait or logo into a crisp circle, rounded-square, or squircle avatar with true transparent corners, optional accent rings, and exact 128–1024 px PNG export—100% locally in your browser.</p>
    </section>

    <div class="container">
      <div class="tool-shell" id="avatar-tool-root">
        <div class="alert alert--error" id="avatar-error" role="alert" hidden></div>

        <div class="dropzone" id="avatar-dropzone" tabindex="0" role="button" aria-label="Upload an image to create an avatar">
          <div class="dropzone__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7 18.2a6 6 0 0 1 10 0"/></svg>
          </div>
          <p class="dropzone__title">Drop a headshot or logo here, click to browse, or paste</p>
          <p class="dropzone__hint">Supports JPG, PNG, and WebP. Transparent PNG export runs completely on your device.</p>
          <label class="btn btn--primary" for="avatar-file-input">Choose Image</label>
          <input id="avatar-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/*" class="sr-only">
        </div>

        <div id="avatar-workspace" hidden>
          <div class="workspace-grid">
            <div>
              <div class="stage-box stage-box--checker">
                <canvas id="avatar-canvas" width="340" height="340" class="cropper-canvas" data-testid="avatar-canvas" aria-label="Interactive avatar preview. Drag to reposition portrait inside frame."></canvas>
              </div>
              <p style="font-size:0.85rem;margin-top:0.65rem;">Tip: Drag directly on the preview to center your face inside the mask.</p>
              <div class="metrics-strip">
                <div>
                  <span class="metric__label">Original</span>
                  <span class="metric__value" id="avatar-orig-meta">—</span>
                </div>
                <div>
                  <span class="metric__label">Export Format</span>
                  <span class="metric__value" id="avatar-out-meta">512 × 512 px · PNG</span>
                </div>
              </div>
            </div>

            <div class="controls-panel">
              <div class="field-group">
                <span class="field-label">Mask Shape</span>
                <div class="segmented" id="avatar-shape-btns">
                  <button type="button" class="seg-btn is-active" data-shape="circle">Circle</button>
                  <button type="button" class="seg-btn" data-shape="rounded">Rounded Square</button>
                  <button type="button" class="seg-btn" data-shape="squircle">Squircle</button>
                </div>
              </div>

              <div class="field-group" id="avatar-radius-wrap" hidden>
                <label class="field-label" for="avatar-radius">
                  <span>Corner Radius</span>
                  <span class="tabular-nums" id="avatar-radius-val">22%</span>
                </label>
                <input class="field-range" type="range" id="avatar-radius" min="0" max="50" value="22">
              </div>

              <div class="field-group">
                <span class="field-label">Output Size (PNG)</span>
                <div class="segmented" id="avatar-size-btns">
                  <button type="button" class="seg-btn" data-size="128">128 px</button>
                  <button type="button" class="seg-btn" data-size="256">256 px</button>
                  <button type="button" class="seg-btn is-active" data-size="512">512 px</button>
                  <button type="button" class="seg-btn" data-size="1024">1024 px</button>
                </div>
              </div>

              <div class="field-group">
                <label class="field-label" for="avatar-zoom">
                  <span>Zoom</span>
                  <span class="tabular-nums" id="avatar-zoom-val">100%</span>
                </label>
                <input class="field-range" type="range" id="avatar-zoom" min="100" max="300" value="100" step="2">
              </div>

              <div class="field-row">
                <div class="field-group">
                  <label class="field-label" for="avatar-border-width">
                    <span>Border Ring</span>
                    <span class="tabular-nums" id="avatar-border-width-val">0 px</span>
                  </label>
                  <input class="field-range" type="range" id="avatar-border-width" min="0" max="24" value="0">
                </div>
                <div class="field-group">
                  <label class="field-label" for="avatar-border-color">Border Color</label>
                  <input class="field-input" type="color" id="avatar-border-color" value="#0E6B4E" style="padding:0.25rem;">
                </div>
              </div>

              <div class="field-row">
                <div class="field-group">
                  <label class="field-label" for="avatar-use-bg">
                    <span>Fill Outer Corners</span>
                    <input type="checkbox" id="avatar-use-bg">
                  </label>
                </div>
                <div class="field-group">
                  <label class="field-label" for="avatar-bg-color">Background Color</label>
                  <input class="field-input" type="color" id="avatar-bg-color" value="#FFFFFF" disabled style="padding:0.25rem;">
                </div>
              </div>

              <div class="toolbar-inline">
                <button type="button" class="btn btn--primary" id="avatar-download-btn" style="flex:1;">Download PNG Avatar</button>
                <button type="button" class="btn btn--ghost" id="avatar-reset-btn">Reset</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="ad-slot ad-slot--incontent" aria-hidden="true"><!-- Google AdSense In-Content Slot --></div>
    </div>

    <section class="section">
      <div class="container prose">
        <h2>How to Make a Transparent Circle or Squircle Avatar</h2>
        <ol>
          <li><strong>Add your headshot or brand mark:</strong> Drop any JPG, PNG, or WebP image into the dropzone, select one from your device, or paste directly from your clipboard.</li>
          <li><strong>Choose Circle, Rounded Square, or Squircle:</strong> Click your preferred silhouette. When Rounded Square is active, fine-tune the corner radius slider anywhere from sharp 0% to soft 50%.</li>
          <li><strong>Center your face effortlessly:</strong> Drag directly inside the circular preview canvas and slide Zoom up to 300% so your eyes sit right above the horizontal center line.</li>
          <li><strong>Customize ring &amp; resolution:</strong> Optionally add a solid brand-colored border ring or solid outer fill, pick 128, 256, 512, or 1024 px, and click Download PNG Avatar.</li>
        </ol>

        <h2>Features Designed for Modern Profiles &amp; Teams</h2>
        <p>Consistent, cleanly framed avatars make author bios, company team directories, email signatures, and presentation slides look immediately more polished. Instead of opening heavy vector software to create clipping masks by hand, Cropodile handles every geometric detail automatically:</p>
        <ul>
          <li><strong>Three Clean Geometric Masks:</strong> Export classic 100% circles for social profiles and email footers, custom rounded squares for Notion and Slack workspaces, or mathematically smooth squircles (fourth-power superellipses) for app icons and author cards.</li>
          <li><strong>Anti-Aliased Alpha Transparency:</strong> The Canvas clipping path produces feather-smooth curved edges against any light or dark webpage background, with zero jagged stair-stepping.</li>
          <li><strong>Optional Accent Borders:</strong> Adding an 8–12 px emerald, white, or brand-colored ring makes headshots pop cleanly inside busy chat threads, GitHub commits, and speaker grids.</li>
          <li><strong>Private Local Headshot Processing:</strong> Employee portraits and personal photos stay completely on your laptop or phone—ideal for HR teams preparing internal directory avatars under strict confidentiality policies.</li>
        </ul>

        <h2>Tips for Better Profile &amp; Author Avatars</h2>
        <p>When framing a portrait inside a circle, remember that circular masks trim roughly 21% of the original square's corner area. Leave a modest band of breathing room above the top of the head so the circular edge never clips hair or ears awkwardly. Soft, even front lighting and a simple, uncluttered background help faces remain recognizable even when scaled down to 32×32 px chat bubbles.</p>
        <p>If your downloaded 512×512 px PNG avatar needs to fit inside a strict web or email signature upload limit, pair it with our <a href="/tools/compress-image-to-kb.html">Compress Image to KB</a> tool, or use our <a href="/tools/favicon-generator.html">Favicon Generator</a> if you want to turn your square mark into website browser icons.</p>
      </div>
    </section>

    ${renderFaqSection(faqs, 'avatar', 'Circle Avatar Maker FAQ')}
    ${renderRelatedTools('/tools/circle-avatar-maker.html')}
  `;

  writeStaticHtml(
    'tools/circle-avatar-maker.html',
    renderPage({
      title: 'Circle & Rounded Avatar Maker (PNG) — Cropodile',
      description: 'Crop photos into circle, rounded-square, or squircle avatars with transparent PNG backgrounds, custom borders, and 128–1024 px export.',
      canonicalPath: '/tools/circle-avatar-maker.html',
      jsonLdGraph: [
        breadcrumbJsonLd(crumbs),
        {
          '@type': 'WebApplication',
          name: 'Cropodile Circle Avatar Maker',
          url: `${SITE_URL}/tools/circle-avatar-maker.html`,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          featureList: 'Circle, rounded-square, and squircle masks, transparent PNG export, interactive pan and zoom, custom border width and color, 128 to 1024 px output presets.',
        },
        faqJsonLd(faqs),
      ],
      bodyHtml,
      scripts: ['/assets/js/utils.js', '/assets/js/avatar.js'],
    })
  );
}

// 4. Tool 3: Compress Image to Target KB (/tools/compress-image-to-kb.html)
function buildCompressor() {
  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Tools', url: '/tools/' },
    { name: 'Compress Image to KB', url: '/tools/compress-image-to-kb.html' },
  ];
  const faqs = [
    {
      q: 'How does Cropodile hit an exact target like 20 KB or 50 KB?',
      a: 'Cropodile runs an 8-step binary search across encoder quality settings using canvas.toBlob() to find the highest quality whose byte length stays under your limit. If even the lowest clean quality exceeds your target, it progressively scales dimensions down until the file fits.',
    },
    {
      q: 'Can I compress multiple images at once and download a ZIP?',
      a: 'Yes. Drop or select as many JPG, PNG, or WebP files as you like. Cropodile tracks per-file progress and savings, lets you download individual files, or bundles the entire batch into a standard .zip archive generated locally in your browser.',
    },
    {
      q: 'Why does JPG or WebP compress much smaller than PNG?',
      a: 'PNG uses lossless compression designed for crisp graphics and transparency, so complex camera photos rarely shrink below 100 KB as PNG. JPG and WebP discard subtle imperceptible color variations, easily reducing a 3 MB photo to 50 KB while keeping faces sharp.',
    },
    {
      q: 'Will compressing my photo remove hidden EXIF metadata too?',
      a: 'Yes. Re-encoding pixels through the HTML5 Canvas naturally strips EXIF camera headers and GPS coordinates—saving additional kilobytes and protecting your privacy at the same time.',
    },
    {
      q: 'What if I also need to cap the maximum width or height in pixels?',
      a: 'Fill in the optional Max Width or Max Height fields with Lock Aspect Ratio checked before clicking Compress Images. Setting a reasonable pixel ceiling (like 800 px for forms or 1600 px for blogs) lets Cropodile preserve higher visual quality at the same KB target.',
    },
  ];

  const bodyHtml = `
    ${renderBreadcrumbs(crumbs)}
    <section class="page-hero container">
      <h1>Compress Image to Exact KB Online (Single &amp; Bulk)</h1>
      <p class="page-hero__intro">Shrink JPG, PNG, and WebP photos to an exact target size like 20 KB, 50 KB, 100 KB, or 200 KB automatically. Supports single photos or bulk batches with local ZIP download—never uploaded.</p>
    </section>

    <div class="container">
      <div class="tool-shell" id="compressor-tool-root">
        <div class="alert alert--error" id="comp-error" role="alert" hidden></div>

        <div class="dropzone" id="comp-dropzone" tabindex="0" role="button" aria-label="Upload one or more images to compress">
          <div class="dropzone__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/></svg>
          </div>
          <p class="dropzone__title">Drop single or multiple images here, click to browse, or paste</p>
          <p class="dropzone__hint">Supports JPG, PNG, and WebP in single or bulk mode. Zero server upload.</p>
          <label class="btn btn--primary" for="comp-file-input">Select Images</label>
          <input id="comp-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/*" multiple class="sr-only">
        </div>

        <div id="comp-controls" style="margin-top:1.5rem;" hidden>
          <div class="controls-panel" style="margin-bottom:1.25rem;">
            <div class="field-group">
              <span class="field-label">Quick Target Size</span>
              <div class="segmented" id="comp-quick-sizes">
                <button type="button" class="seg-btn" data-kb="20">20 KB</button>
                <button type="button" class="seg-btn is-active" data-kb="50">50 KB</button>
                <button type="button" class="seg-btn" data-kb="100">100 KB</button>
                <button type="button" class="seg-btn" data-kb="200">200 KB</button>
                <button type="button" class="seg-btn" data-kb="500">500 KB</button>
              </div>
            </div>

            <div class="field-row field-row--3">
              <div class="field-group">
                <label class="field-label" for="comp-target-val">Target File Size</label>
                <input class="field-input tabular-nums" type="number" id="comp-target-val" min="5" value="50">
              </div>
              <div class="field-group">
                <label class="field-label" for="comp-target-unit">Unit</label>
                <select class="field-select" id="comp-target-unit">
                  <option value="KB" selected>KB</option>
                  <option value="MB">MB</option>
                </select>
              </div>
              <div class="field-group">
                <label class="field-label" for="comp-format">Output Format</label>
                <select class="field-select" id="comp-format">
                  <option value="image/jpeg" selected>JPG (.jpg)</option>
                  <option value="image/webp">WebP (.webp)</option>
                </select>
              </div>
            </div>

            <div class="field-row field-row--3">
              <div class="field-group">
                <label class="field-label" for="comp-max-width">Max Width (px, optional)</label>
                <input class="field-input tabular-nums" type="number" id="comp-max-width" min="32" placeholder="Keep original">
              </div>
              <div class="field-group">
                <label class="field-label" for="comp-max-height">Max Height (px, optional)</label>
                <input class="field-input tabular-nums" type="number" id="comp-max-height" min="32" placeholder="Keep original">
              </div>
              <div class="field-group" style="justify-content:flex-end;">
                <label class="field-label" for="comp-lock-aspect" style="min-height:42px;">
                  <span>Lock Aspect Ratio</span>
                  <input type="checkbox" id="comp-lock-aspect" checked>
                </label>
              </div>
            </div>

            <div class="toolbar-inline">
              <button type="button" class="btn btn--primary" id="comp-run-btn">Compress Images</button>
              <button type="button" class="btn btn--secondary" id="comp-zip-btn" disabled>Download ZIP</button>
              <button type="button" class="btn btn--ghost" id="comp-reset-btn">Clear Queue</button>
            </div>
          </div>

          <div class="alert alert--success" id="comp-summary" hidden></div>
          <div class="file-queue" id="comp-queue" data-testid="compressor-queue"></div>
        </div>
      </div>
      <div class="ad-slot ad-slot--incontent" aria-hidden="true"><!-- Google AdSense In-Content Slot --></div>
    </div>

    <section class="section">
      <div class="container prose">
        <h2>How to Compress an Image to an Exact Kilobyte Limit</h2>
        <ol>
          <li><strong>Add one or many files:</strong> Drag and drop a single passport photo or an entire folder of product images into the upload area above.</li>
          <li><strong>Pick your target KB or MB:</strong> Tap a quick preset like 20 KB, 50 KB, 100 KB, or 200 KB—or enter any custom limit in kilobytes or megabytes.</li>
          <li><strong>Choose format &amp; optional dimensions:</strong> Keep JPG for universal compatibility with exam and government forms, or choose WebP for faster website pages. Optionally enter a max width or height.</li>
          <li><strong>Compress &amp; save:</strong> Click Compress Images to watch each file hit your target, inspect the exact output size, quality percentage, and final dimensions, then download files individually or together as one ZIP archive.</li>
        </ol>

        <h2>How Cropodile's Binary-Search Compression Algorithm Works</h2>
        <p>Most free compressors only give you a vague "Low / Medium / High" slider, forcing you to export the same photo five times until it finally sneaks under a portal's 50 KB rejection wall. Cropodile solves that mathematically inside your browser:</p>
        <ul>
          <li><strong>Precision Quality Binary Search:</strong> Starting from your source image, Cropodile tests encoder quality bounds between 25% and 96% over eight rapid iterations, converging within milliseconds on the highest visual quality whose encoded byte count stays at or below your requested limit.</li>
          <li><strong>Smart Progressive Downscaling:</strong> Sometimes a 4000×3000 px smartphone camera photo simply contains too many pixels to fit inside 50 KB without blocky JPEG artifacts. Whenever minimum acceptable quality still exceeds your target, Cropodile smoothly scales the canvas dimensions down in gentle steps with high-quality bicubic smoothing and re-runs the quality search until your limit is met cleanly.</li>
          <li><strong>Bulk Processing with Built-In ZIP Writer:</strong> Compressing 15 blog images or product shots should not require 15 separate clicks. Cropodile includes a lightweight, standard-compliant ZIP archive builder right inside vanilla JavaScript—no server round-trip and no third-party upload required.</li>
        </ul>

        <h2>Tips for Shrinking Photos to 20 KB or 50 KB Without Blur</h2>
        <p>Two factors determine how crisp a tiny 20 KB or 50 KB photo looks: total pixel count and background complexity. If you are uploading a headshot or signature to an Indian government exam portal (UPSC, SSC, GATE, NEET, IBPS) or a visa form, crop tightly around the subject first using our <a href="/tools/image-cropper.html">Image Cropper</a> so wasted wall space does not consume precious kilobytes. A clean, evenly lit plain background compresses dramatically better than patterned wallpaper or outdoor foliage.</p>
        <p>For websites, online stores, and portfolios, switching the output format to WebP typically yields 25–35% smaller files at identical visual clarity compared to JPEG, directly improving Core Web Vitals and Largest Contentful Paint scores. Dive deeper into compression math in our detailed guide: <a href="/blog/how-to-reduce-image-size-to-50-kb-without-losing-quality.html">How to Reduce Image Size to 50 KB Without Losing Quality</a>.</p>
      </div>
    </section>

    ${renderFaqSection(faqs, 'compressor', 'Image Compression FAQ')}
    ${renderRelatedTools('/tools/compress-image-to-kb.html')}
  `;

  writeStaticHtml(
    'tools/compress-image-to-kb.html',
    renderPage({
      title: 'Compress Image to 20KB, 50KB, 100KB — Cropodile',
      description: 'Compress single or bulk JPG, PNG, and WebP images to an exact KB or MB file size in your browser with automatic quality search and ZIP export.',
      canonicalPath: '/tools/compress-image-to-kb.html',
      jsonLdGraph: [
        breadcrumbJsonLd(crumbs),
        {
          '@type': 'WebApplication',
          name: 'Cropodile Compress Image to Target KB',
          url: `${SITE_URL}/tools/compress-image-to-kb.html`,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          featureList: 'Target file size in KB or MB, quick 20/50/100/200/500 KB presets, binary-search quality optimization, progressive downscaling, optional resize, bulk mode with local ZIP export.',
        },
        faqJsonLd(faqs),
      ],
      bodyHtml,
      scripts: ['/assets/js/utils.js', '/assets/js/compressor.js'],
    })
  );
}

// 5. Tool 4: EXIF / Metadata Remover (/tools/exif-remover.html)
function buildExifRemover() {
  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Tools', url: '/tools/' },
    { name: 'EXIF Metadata Remover', url: '/tools/exif-remover.html' },
  ];
  const faqs = [
    {
      q: 'What hidden metadata is stored inside smartphone photos?',
      a: 'Most phones embed EXIF headers inside every JPEG photo containing exact GPS latitude and longitude coordinates, exact capture date and time, phone manufacturer and model, lens aperture, shutter speed, ISO, and sometimes editing software history.',
    },
    {
      q: 'Why should I remove GPS data before sharing photos online?',
      a: 'Photos taken at your home, workplace, or child\'s school often pinpoint that exact street address within a few meters. Forums, classifieds listings, email attachments, cloud drives, and portfolio websites frequently keep original EXIF headers intact unless you strip them beforehand.',
    },
    {
      q: 'How does Cropodile verify that all EXIF and GPS tags are gone?',
      a: 'After redrawing your image onto a clean HTML5 Canvas (which strips every APP1 EXIF, GPS, IPTC, and XMP segment), Cropodile immediately parses the newly generated output bytes with its built-in JPEG EXIF scanner and confirms 0 EXIF tags and 0 GPS coordinates remain.',
    },
    {
      q: 'Can I strip metadata from multiple photos at once?',
      a: 'Yes. Select or drop multiple images to inspect every file\'s detected metadata table at once, strip all headers in one click, and download clean copies individually or bundled into a single ZIP file.',
    },
    {
      q: 'Does stripping EXIF metadata rotate my vertical phone photos sideways?',
      a: 'No. Cropodile reads the EXIF orientation flag before wiping headers and bakes the upright orientation directly into the clean pixel grid so your photos stay properly rotated everywhere.',
    },
  ];

  const bodyHtml = `
    ${renderBreadcrumbs(crumbs)}
    <section class="page-hero container">
      <h1>Free EXIF &amp; GPS Metadata Remover (Inspect &amp; Strip)</h1>
      <p class="page-hero__intro">View hidden camera details, capture timestamps, and GPS coordinates inside your photos, then strip every metadata tag completely offline inside your browser—single or bulk with ZIP export.</p>
    </section>

    <div class="container">
      <div class="tool-shell" id="exif-tool-root">
        <div class="alert alert--error" id="exif-error" role="alert" hidden></div>

        <div class="dropzone" id="exif-dropzone" tabindex="0" role="button" aria-label="Upload images to inspect and strip EXIF metadata">
          <div class="dropzone__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <p class="dropzone__title">Drop JPEG, PNG, or WebP photos here to inspect &amp; scrub metadata</p>
          <p class="dropzone__hint">Bulk supported. Reading EXIF headers and removing GPS tags happens 100% locally.</p>
          <label class="btn btn--primary" for="exif-file-input">Choose Photos</label>
          <input id="exif-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/*" multiple class="sr-only">
        </div>

        <div id="exif-workspace" style="margin-top:1.5rem;" hidden>
          <div class="field-row" style="margin-bottom:1rem;align-items:end;">
            <div class="field-group">
              <label class="field-label" for="exif-format">Clean Export Format</label>
              <select class="field-select" id="exif-format">
                <option value="original" selected>Keep Original Format</option>
                <option value="image/jpeg">JPG (.jpg)</option>
                <option value="image/png">PNG (.png)</option>
                <option value="image/webp">WebP (.webp)</option>
              </select>
            </div>
            <div class="toolbar-inline">
              <button type="button" class="btn btn--primary" id="exif-strip-btn">Strip All EXIF &amp; GPS Data</button>
              <button type="button" class="btn btn--secondary" id="exif-zip-btn" disabled>Download ZIP</button>
              <button type="button" class="btn btn--ghost" id="exif-reset-btn">Reset</button>
            </div>
          </div>

          <div class="alert alert--success" id="exif-verify-banner" hidden></div>
          <div class="file-queue" id="exif-list" data-testid="exif-list"></div>
        </div>
      </div>
      <div class="ad-slot ad-slot--incontent" aria-hidden="true"><!-- Google AdSense In-Content Slot --></div>
    </div>

    <section class="section">
      <div class="container prose">
        <h2>How to Inspect and Remove EXIF Metadata Safely</h2>
        <ol>
          <li><strong>Load your images locally:</strong> Drop one or several photos into the upload box above. Cropodile immediately scans JPEG APP1 headers in memory without sending a single byte over the network.</li>
          <li><strong>Review detected camera &amp; GPS tags:</strong> Each photo displays a clear breakdown of any GPS latitude/longitude coordinates, camera make and model, software string, capture timestamp, shutter speed, aperture, ISO, and focal length found inside the file.</li>
          <li><strong>Strip all metadata cleanly:</strong> Click Strip All EXIF &amp; GPS Data. Cropodile renders the upright image pixels onto a brand-new canvas and encodes a clean file with zero metadata segments.</li>
          <li><strong>Verify &amp; download:</strong> Check the green post-export verification banner confirming 0 EXIF tags and 0 GPS coordinates remain, then save individual files or download the entire batch as a ZIP archive.</li>
        </ol>

        <h2>Why Removing GPS Data Matters for Everyday Privacy</h2>
        <p>Modern smartphones enable location tagging by default so photo libraries can group vacation pictures on a map. That convenience becomes an overlooked privacy hazard the moment you email a photo of an item for sale on a local marketplace, share a picture on a community forum, submit documentation online, or publish blog photography directly from your phone.</p>
        <p>Unlike major social networks that usually re-encode uploads, email attachments, messaging apps sending "original quality" files, real-estate classifieds, dating platforms, and self-hosted websites often serve your raw JPEG bytes untouched. Anyone who downloads that image can inspect its EXIF GPS coordinates in two seconds and drop a pin directly on your home driveway, office, or daily routine. Ironically, uploading sensitive personal photos to a cloud-based "EXIF remover" defeats the point of privacy by handing your GPS coordinates to a third-party server. Cropodile keeps the inspection and removal strictly inside your own browser tab.</p>

        <h2>Features &amp; Best Practices for Clean Publishing</h2>
        <ul>
          <li><strong>Pure-JS JPEG EXIF &amp; GPS Parser:</strong> Reads TIFF IFD0, ExifIFD, and GPSIFD blocks natively—including Degrees/Minutes/Seconds rational coordinate decoding with North/South/East/West hemisphere signs.</li>
          <li><strong>Post-Strip Verification Pass:</strong> Cropodile never assumes metadata was removed—it re-parses the freshly exported Blob to confirm zero EXIF tags survive.</li>
          <li><strong>Bulk Workflow Ready:</strong> Clean an entire folder of product shots, travel photos, or journalistic images in seconds and save one neat ZIP archive.</li>
        </ul>
        <p>Want to learn what else lives inside camera files—like ICC profiles, XMP edit histories, and embedded thumbnails? Read our deep-dive article: <a href="/blog/what-is-exif-data-and-why-you-should-remove-it.html">What Is EXIF Data and Why You Should Remove It</a>.</p>
      </div>
    </section>

    ${renderFaqSection(faqs, 'exif', 'EXIF Metadata Remover FAQ')}
    ${renderRelatedTools('/tools/exif-remover.html')}
  `;

  writeStaticHtml(
    'tools/exif-remover.html',
    renderPage({
      title: 'Free EXIF & GPS Metadata Remover — Cropodile',
      description: 'Inspect camera EXIF tags and GPS coordinates inside photos and strip all metadata locally in your browser. Single & bulk ZIP export.',
      canonicalPath: '/tools/exif-remover.html',
      jsonLdGraph: [
        breadcrumbJsonLd(crumbs),
        {
          '@type': 'WebApplication',
          name: 'Cropodile EXIF Metadata Remover',
          url: `${SITE_URL}/tools/exif-remover.html`,
          applicationCategory: 'SecurityApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          featureList: 'In-browser JPEG EXIF and GPS coordinate inspection, complete metadata stripping via Canvas re-encoding, post-strip zero-tag verification, single and bulk ZIP download.',
        },
        faqJsonLd(faqs),
      ],
      bodyHtml,
      scripts: ['/assets/js/utils.js', '/assets/js/exif.js'],
    })
  );
}

// 6. Tool 5: Favicon & App Icon Generator (/tools/favicon-generator.html)
function buildFaviconGenerator() {
  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Tools', url: '/tools/' },
    { name: 'Favicon Generator', url: '/tools/favicon-generator.html' },
  ];
  const faqs = [
    {
      q: 'What files are included inside the downloaded Favicon ZIP pack?',
      a: 'The ZIP contains favicon.ico (a genuine multi-size binary embedding 16×16, 32×32, and 48×48 PNG frames), favicon-16x16.png, favicon-32x32.png, favicon-48x48.png, apple-touch-icon.png (180×180), android-chrome-192x192.png, android-chrome-512x512.png, site.webmanifest, and head-snippet.html.',
    },
    {
      q: 'Is the generated favicon.ico a real ICO file or just a renamed PNG?',
      a: 'It is a genuine, spec-compliant Windows/browser ICO binary built byte-by-byte in JavaScript with an ICONDIR header, directory entries for 16, 32, and 48 px, and embedded PNG payloads supported across Chrome, Firefox, Safari, Edge, and legacy tools.',
    },
    {
      q: 'What source image dimensions work best for generating favicons?',
      a: 'Upload a square PNG or SVG-exported PNG logo of at least 512×512 px with bold, simple shapes. Avoid tiny text or ultra-thin lines because they become unreadable at 16×16 px inside a browser tab.',
    },
    {
      q: 'Where should I upload the generated favicon files on my website?',
      a: 'Unzip the downloaded archive directly into the root public directory of your website (such as /public/, /dist/, or /public_html/) so browsers can find /favicon.ico and /site.webmanifest at root paths, then paste the HTML snippet into your <head> tag.',
    },
    {
      q: 'Should Apple Touch icons have transparent or solid backgrounds?',
      a: 'iOS automatically adds rounded corners to apple-touch-icon.png and fills transparent pixels with black if no background color is present. If your logo uses dark strokes, uncheck Transparent Background and choose a crisp brand or white background color.',
    },
  ];

  const bodyHtml = `
    ${renderBreadcrumbs(crumbs)}
    <section class="page-hero container">
      <h1>Free Favicon &amp; App Icon Pack Generator (.ico + PNGs)</h1>
      <p class="page-hero__intro">Upload one logo, frame it in a clean square, and generate every modern browser icon (16, 32, 48, 180, 192, 512 px PNGs), a real multi-size <code>favicon.ico</code>, <code>site.webmanifest</code>, and ready-to-copy HTML tags in one ZIP.</p>
    </section>

    <div class="container">
      <div class="tool-shell" id="favicon-tool-root">
        <div class="alert alert--error" id="fav-error" role="alert" hidden></div>

        <div class="dropzone" id="fav-dropzone" tabindex="0" role="button" aria-label="Upload a logo or image to generate favicons">
          <div class="dropzone__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
          </div>
          <p class="dropzone__title">Drop your logo or icon here, click to browse, or paste</p>
          <p class="dropzone__hint">Recommended: square JPG, PNG, or WebP at 512×512 px or larger. 100% local in-browser generation.</p>
          <label class="btn btn--primary" for="fav-file-input">Choose Logo Image</label>
          <input id="fav-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/*" class="sr-only">
        </div>

        <div id="fav-workspace" hidden>
          <div class="workspace-grid">
            <div>
              <div class="stage-box stage-box--checker">
                <canvas id="fav-crop-canvas" width="280" height="280" class="cropper-canvas" data-testid="favicon-canvas" aria-label="Square icon crop preview. Drag to reposition logo."></canvas>
              </div>
              <p style="font-size:0.85rem;margin-top:0.65rem;">Drag on the square preview to center your icon. Original: <span id="fav-orig-meta" class="tabular-nums">—</span></p>
            </div>

            <div class="controls-panel">
              <div class="field-group">
                <label class="field-label" for="fav-zoom">
                  <span>Zoom</span>
                  <span class="tabular-nums" id="fav-zoom-val">100%</span>
                </label>
                <input class="field-range" type="range" id="fav-zoom" min="50" max="250" value="100" step="2">
              </div>

              <div class="field-group">
                <label class="field-label" for="fav-radius">
                  <span>Corner Rounding</span>
                  <span class="tabular-nums" id="fav-radius-val">0%</span>
                </label>
                <input class="field-range" type="range" id="fav-radius" min="0" max="50" value="0">
              </div>

              <div class="field-group">
                <label class="field-label" for="fav-app-name">Site / App Name (for site.webmanifest)</label>
                <input class="field-input" type="text" id="fav-app-name" value="My Website">
              </div>

              <div class="field-row">
                <div class="field-group">
                  <label class="field-label" for="fav-theme-color">Theme Color</label>
                  <input class="field-input" type="color" id="fav-theme-color" value="#0E6B4E" style="padding:0.25rem;">
                </div>
                <div class="field-group">
                  <label class="field-label" for="fav-bg-color">Background Color</label>
                  <input class="field-input" type="color" id="fav-bg-color" value="#FFFFFF" style="padding:0.25rem;">
                </div>
              </div>

              <div class="field-group">
                <label class="field-label" for="fav-transparent-bg">
                  <span>Keep Transparent Background</span>
                  <input type="checkbox" id="fav-transparent-bg" checked>
                </label>
              </div>

              <div class="toolbar-inline">
                <button type="button" class="btn btn--primary" id="fav-generate-btn" style="flex:1;">Generate Favicon Pack</button>
                <button type="button" class="btn btn--ghost" id="fav-reset-btn">Reset</button>
              </div>
            </div>
          </div>

          <div class="output-card" id="fav-results" hidden>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;justify-content:space-between;">
              <h2 style="margin:0;font-size:1.35rem;">Generated Icon Pack</h2>
              <div class="toolbar-inline">
                <button type="button" class="btn btn--primary" id="fav-zip-btn" disabled>Download Complete Pack (.zip)</button>
                <button type="button" class="btn btn--secondary" id="fav-ico-btn" disabled>Download favicon.ico Only</button>
              </div>
            </div>

            <div class="favicon-grid" id="fav-preview-grid" data-testid="favicon-preview-grid"></div>

            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.5rem;">
                <h3 style="margin:0;">HTML &lt;head&gt; Tags</h3>
                <button type="button" class="btn btn--secondary btn--sm" id="fav-copy-head">Copy HTML</button>
              </div>
              <div class="code-block"><pre><code id="fav-head-code"></code></pre></div>
            </div>

            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.5rem;">
                <h3 style="margin:0;">site.webmanifest</h3>
                <button type="button" class="btn btn--secondary btn--sm" id="fav-copy-manifest">Copy Manifest</button>
              </div>
              <div class="code-block"><pre><code id="fav-manifest-code"></code></pre></div>
            </div>
          </div>
        </div>
      </div>
      <div class="ad-slot ad-slot--incontent" aria-hidden="true"><!-- Google AdSense In-Content Slot --></div>
    </div>

    <section class="section">
      <div class="container prose">
        <h2>How to Generate a Complete Website Favicon Pack</h2>
        <ol>
          <li><strong>Upload your logo mark:</strong> Drop a square PNG, JPG, or WebP file into the box above. Transparent PNGs work great when you want crisp floating marks in browser tabs.</li>
          <li><strong>Frame &amp; style the square:</strong> Drag on the preview canvas to center your artwork, adjust zoom or corner rounding, and set your website name and theme color for mobile browser bars.</li>
          <li><strong>Inspect all seven icon sizes:</strong> Cropodile automatically renders 16×16, 32×32, 48×48, 180×180 (Apple Touch), 192×192, and 512×512 PNG icons alongside a real multi-resolution <code>favicon.ico</code> binary.</li>
          <li><strong>Download ZIP &amp; paste HTML:</strong> Click Download Complete Pack (.zip), extract the files to your site root, and click Copy HTML to paste the six standard link tags into your <code>&lt;head&gt;</code> element.</li>
        </ol>

        <h2>Why Modern Websites Need Multiple Favicon Sizes</h2>
        <p>A single 16×16 icon is no longer enough for modern web apps and search engines. Desktop tabs request 16×16 and 32×32 PNGs (or <code>favicon.ico</code> for automatic root discovery), Google Search displays 48×48 (or multiples of 48 px) site icons next to search results, iPhones and iPads pin 180×180 <code>apple-touch-icon.png</code> artwork to the Home Screen, and Android Chrome uses 192×192 and 512×512 icons declared inside <code>site.webmanifest</code> for installable shortcuts and splash screens.</p>
        <p>Rather than exporting six canvases manually and hunting for an online ICO converter that uploads your unreleased brand assets to a third-party server, Cropodile constructs the exact binary ICO directory structure and standard ZIP package directly in JavaScript.</p>

        <h2>Design Tips for Unmistakable Tiny Icons</h2>
        <ul>
          <li><strong>Simplify to one bold emblem:</strong> Full wordmarks turn into unreadable smudges at 16×16 px. Use your brand monogram, mascot head, or geometric symbol instead.</li>
          <li><strong>Check light and dark browser tabs:</strong> Dark-colored logos disappear in dark-mode browser tabs unless placed on a subtle rounded tile or given high-contrast inner fills.</li>
          <li><strong>Test 48×48 sharpness for Google Search:</strong> Google requires site favicons to be square multiples of 48 px (48×48, 96×96, 144×144, or 192×192) to appear reliably alongside organic search results.</li>
        </ul>
      </div>
    </section>

    ${renderFaqSection(faqs, 'favicon', 'Favicon Generator FAQ')}
    ${renderRelatedTools('/tools/favicon-generator.html')}
  `;

  writeStaticHtml(
    'tools/favicon-generator.html',
    renderPage({
      title: 'Free Favicon & App Icon Generator (.ico) — Cropodile',
      description: 'Generate 16–512 px PNG favicons, a real multi-size favicon.ico, site.webmanifest, and HTML head tags in one ZIP—100% in your browser.',
      canonicalPath: '/tools/favicon-generator.html',
      jsonLdGraph: [
        breadcrumbJsonLd(crumbs),
        {
          '@type': 'WebApplication',
          name: 'Cropodile Favicon & App Icon Generator',
          url: `${SITE_URL}/tools/favicon-generator.html`,
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          featureList: 'Square interactive crop, 16/32/48/180/192/512 px PNG export, real multi-size .ico binary generation, site.webmanifest and copy-ready HTML head snippet, complete ZIP download.',
        },
        faqJsonLd(faqs),
      ],
      bodyHtml,
      scripts: ['/assets/js/utils.js', '/assets/js/favicon.js'],
    })
  );
}

buildToolsHub();
buildImageCropper();
buildAvatarMaker();
buildCompressor();
buildExifRemover();
buildFaviconGenerator();
console.log('Generated all 6 /tools/ static pages.');
