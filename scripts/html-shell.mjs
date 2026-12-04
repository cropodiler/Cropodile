import fs from 'node:fs';
import path from 'node:path';

export const SITE_URL = 'https://cropodile.com';

export function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderBreadcrumbs(crumbs) {
  const items = crumbs
    .map((c, idx) => {
      const isLast = idx === crumbs.length - 1;
      return isLast
        ? `<li aria-current="page">${escapeAttr(c.name)}</li>`
        : `<li><a href="${c.url}">${escapeAttr(c.name)}</a></li>`;
    })
    .join('\n          ');

  return `<nav class="breadcrumb container" aria-label="Breadcrumb">
        <ol class="breadcrumb__list">
          ${items}
        </ol>
      </nav>`;
}

export function breadcrumbJsonLd(crumbs) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.url}`,
    })),
  };
}

export function faqJsonLd(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };
}

export function renderFaqSection(faqs, prefix, heading = 'Frequently Asked Questions') {
  const items = faqs
    .map(
      (f, idx) => `
          <div class="faq__item">
            <button type="button" class="faq__question" aria-expanded="false" aria-controls="${prefix}-faq-${idx + 1}">
              <span>${escapeAttr(f.q)}</span>
              <svg class="faq__icon" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7.5 10 12.5 15 7.5"/></svg>
            </button>
            <div class="faq__answer" id="${prefix}-faq-${idx + 1}" hidden>
              <p>${f.a}</p>
            </div>
          </div>`
    )
    .join('\n');

  return `<section class="section section--subtle" id="faq">
      <div class="container">
        <div class="section__header">
          <p class="section__kicker">Common questions</p>
          <h2>${escapeAttr(heading)}</h2>
        </div>
        <div class="faq">
          ${items}
        </div>
      </div>
    </section>`;
}

export function renderPage({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  jsonLdGraph = [],
  bodyHtml,
  scripts = [],
  noindex = false,
}) {
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const scriptsHtml = [
    '<script src="/assets/js/layout.js" defer></script>',
    ...scripts.map((s) => `<script src="${s}" defer></script>`),
  ].join('\n  ');

  const ldBlock = jsonLdGraph.length
    ? `<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLdGraph }, null, 2)}
  </script>`
    : '';

  const robotsMeta = noindex ? '\n  <meta name="robots" content="noindex, follow">' : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeAttr(title)}</title>
  <meta name="description" content="${escapeAttr(description)}">${robotsMeta}
  <link rel="canonical" href="${canonicalUrl}">
  <meta name="theme-color" content="#0E6B4E">

  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="Cropodile">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="${escapeAttr(title)}">
  <meta property="og:description" content="${escapeAttr(description)}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeAttr(title)}">
  <meta name="twitter:description" content="${escapeAttr(description)}">

  <link rel="icon" type="image/svg+xml" href="/assets/img/favicon.svg">
  <link rel="manifest" href="/site.webmanifest">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">

  <script>
    (function(){try{var t=localStorage.getItem('cropodile_theme');if(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme:dark)').matches){t='dark';}if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();
  </script>

  <!-- Google AdSense Script Spot (Uncomment and replace ca-pub-XXXXXXXXXXXXXXXX when approved)
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
  -->

  <link rel="stylesheet" href="/assets/css/style.css">
  ${ldBlock}
</head>
<body>
  <header id="site-header" class="site-header">
    <noscript>
      <nav class="noscript-nav" aria-label="Fallback navigation">
        <a href="/"><strong>Cropodile</strong></a>
        <a href="/tools/">Tools</a>
        <a href="/sizes/">Sizes</a>
        <a href="/blog/">Blog</a>
        <a href="/about.html">About</a>
        <a href="/contact.html">Contact</a>
      </nav>
    </noscript>
  </header>

  <main id="main-content">
    ${bodyHtml}
  </main>

  <footer id="site-footer" class="site-footer">
    <noscript>
      <div class="container" style="padding:1.5rem;">
        <p>&copy; Cropodile. Your images never leave your device. <a href="/privacy-policy.html">Privacy Policy</a> · <a href="/terms-and-conditions.html">Terms</a> · <a href="/contact.html">Contact</a></p>
      </div>
    </noscript>
  </footer>

  ${scriptsHtml}
</body>
</html>
`;
}

export function writeStaticHtml(relPath, html) {
  const fullPath = path.join(process.cwd(), 'public', relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf8');
}
