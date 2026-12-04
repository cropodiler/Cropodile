/**
 * Cropodile — Shared Site Chrome & Global Interactions
 * Injects identical sticky header and 4-column footer across every page,
 * highlights active navigation links, manages dark/light theme persistence,
 * keyboard-accessible Tools dropdown, mobile navigation drawer, cookie consent
 * banner, back-to-top button, scroll-reveal animations, and FAQ accordions.
 */
(function () {
  'use strict';

  /**
   * Editable Social Links Configuration
   * Replace placeholder URLs with your real social profiles before publishing.
   */
  const SOCIAL_LINKS = [
    {
      id: 'facebook',
      name: 'Facebook',
      url: 'https://facebook.com/cropodile',
      svg: '<path d="M14 9h3V5h-3c-2.8 0-5 2.2-5 5v2H6v4h3v7h4v-7h3.2l.8-4H13v-2c0-.6.4-1 1-1Z"/>',
    },
    {
      id: 'x',
      name: 'X (Twitter)',
      url: 'https://x.com/cropodile',
      svg: '<path d="M18.2 3h3.3l-7.2 8.2L22.8 21h-6.6l-5.2-6.8L5 21H1.7l7.7-8.8L1.3 3h6.8l4.7 6.2L18.2 3Zm-1.2 16.2h1.8L7 4.7H5.1L17 19.2Z"/>',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      url: 'https://instagram.com/cropodile',
      svg: '<path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8Zm9.6 1.5a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/>',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      url: 'https://youtube.com/@cropodile',
      svg: '<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/>',
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      url: 'https://linkedin.com/company/cropodile',
      svg: '<path d="M6.9 8.5v11.6H3.1V8.5h3.8ZM5 3.2a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Zm16 10.3v6.6h-3.8v-6.1c0-1.5-.5-2.6-1.9-2.6-1.1 0-1.7.7-2 1.4-.1.3-.1.6-.1 1v6.3H9.4s.1-10.2 0-11.6h3.8v1.6c.5-.8 1.4-1.9 3.5-1.9 2.5 0 4.3 1.7 4.3 5.3Z"/>',
    },
    {
      id: 'pinterest',
      name: 'Pinterest',
      url: 'https://pinterest.com/cropodile',
      svg: '<path d="M12.2 2C6.8 2 4 5.9 4 9.2c0 2 1 3.7 2.5 4.4.3.1.5 0 .6-.3l.4-1.5c.1-.3 0-.4-.2-.7-.5-.6-.8-1.4-.8-2.4 0-2.8 2.1-5.4 5.5-5.4 3 0 4.8 1.9 4.8 4.4 0 3.2-1.5 5.8-3.6 5.8-1.2 0-2-.9-1.7-2.1.3-1.3 1-2.7 1-3.7 0-.8-.5-1.6-1.4-1.6-1.1 0-2 1.2-2 2.7 0 1 .3 1.7.3 1.7L8.1 16c-.4 1.6-.1 3.6 0 3.8 0 .1.2.2.3.1.1-.2 1.6-2 2.1-3.8l.8-3.1c.4.8 1.5 1.4 2.7 1.4 3.5 0 5.9-3.2 5.9-7.4C19.9 4.3 16.7 2 12.2 2Z"/>',
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      url: 'https://whatsapp.com/channel/cropodile',
      svg: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.5-.1-1-.3-1.8-.6-3.1-1.3-5.1-4.5-5.3-4.7-.1-.2-1.3-1.7-1.3-3.2 0-1.5.8-2.3 1.1-2.6.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.6.3.7.9 2.2 1 2.4.1.2.1.4 0 .6-.1.2-.2.4-.4.6l-.5.6c-.2.2-.3.4-.1.7.2.4.9 1.5 2 2.4 1.3 1.2 2.4 1.6 2.8 1.7.3.1.6.1.8-.1.2-.3 1-1.1 1.2-1.5.3-.4.5-.3.8-.2.4.1 2.3 1.1 2.7 1.3.4.2.6.3.7.5.1.2.1 1-.1 1.6Z"/>',
    },
    {
      id: 'telegram',
      name: 'Telegram',
      url: 'https://t.me/cropodile',
      svg: '<path d="M21.9 4.1 18.7 19c-.2 1.1-.9 1.4-1.8.9l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.3-.1-.5-.6-.2L6.2 12.8 1.4 11.3c-1.1-.3-1.1-1.1.2-1.6L20.5 2.4c.9-.3 1.7.2 1.4 1.7Z"/>',
    },
    {
      id: 'reddit',
      name: 'Reddit',
      url: 'https://reddit.com/r/cropodile',
      svg: '<path d="M22 12a2.5 2.5 0 0 0-4.2-1.8 12.3 12.3 0 0 0-5.4-1.3l1-4.3 3 .6a1.8 1.8 0 1 0 .2-1.1l-3.6-.8a.6.6 0 0 0-.7.4l-1.1 5a12.3 12.3 0 0 0-5.4 1.4A2.5 2.5 0 1 0 4 14.3a4.9 4.9 0 0 0 0 .8c0 3.3 3.6 6 8 6s8-2.7 8-6a4.9 4.9 0 0 0 0-.8A2.5 2.5 0 0 0 22 12ZM8.5 14a1.3 1.3 0 1 1 2.6 0 1.3 1.3 0 0 1-2.6 0Zm6.8 3.6a5.4 5.4 0 0 1-6.6 0 .5.5 0 0 1 .7-.7 4.4 4.4 0 0 0 5.2 0 .5.5 0 0 1 .7.7Zm-.1-2.3a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z"/>',
    },
    {
      id: 'github',
      name: 'GitHub',
      url: 'https://github.com/cropodile',
      svg: '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.6 0 0 .8-.3 2.8 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .6 1.3.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.4 4.6-4.6 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/>',
    },
  ];

  const TOOL_LINKS = [
    { href: '/tools/image-cropper.html', label: 'Image Cropper', desc: 'Exact pixel, ratio & print presets' },
    { href: '/tools/circle-avatar-maker.html', label: 'Circle Avatar Maker', desc: 'Circle, rounded & squircle PNGs' },
    { href: '/tools/compress-image-to-kb.html', label: 'Compress Image to KB', desc: 'Single & bulk exact target KB' },
    { href: '/tools/exif-remover.html', label: 'EXIF Metadata Remover', desc: 'Inspect & strip GPS & camera tags' },
    { href: '/tools/favicon-generator.html', label: 'Favicon Generator', desc: 'Multi-size .ico, PNGs & manifest' },
  ];

  const POPULAR_SIZES = [
    { href: '/sizes/crop-photo-to-indian-passport-size.html', label: 'Indian Passport (35×45 mm)' },
    { href: '/sizes/crop-photo-to-us-passport-size.html', label: 'US Passport (2×2 in)' },
    { href: '/sizes/instagram-post-size-cropper.html', label: 'Instagram Post (1080×1080)' },
    { href: '/sizes/youtube-thumbnail-size-cropper.html', label: 'YouTube Thumbnail (1280×720)' },
    { href: '/sizes/linkedin-banner-size-cropper.html', label: 'LinkedIn Banner (1584×396)' },
    { href: '/sizes/crop-photo-to-a4-size.html', label: 'A4 Print Size (300 DPI)' },
  ];

  const LOGO_MARK_SVG = `
    <svg class="brand__mark" viewBox="0 0 40 40" width="34" height="34" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="10" fill="var(--brand-primary)"/>
      <path d="M9 14.5V9H14.5M25.5 9H31V14.5M31 25.5V31H25.5M14.5 31H9V25.5" stroke="var(--brand-accent-bright)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12.5 23.5C12.5 18.8 16 15.5 20.5 15.5C24.4 15.5 27.5 17.6 28.5 21H20.5L26.8 24.4C25.4 26.8 23.1 28 20.2 28C15.9 28 12.5 26.2 12.5 23.5Z" fill="#ECFDF5"/>
      <circle cx="17.8" cy="19.2" r="1.6" fill="#072E21"/>
    </svg>`;

  function normalizePath(pathname) {
    if (!pathname || pathname === '/index.html') return '/';
    if (pathname.endsWith('/index.html')) return pathname.slice(0, -10);
    return pathname;
  }

  function isPathActive(href, currentPath) {
    const target = normalizePath(href);
    const current = normalizePath(currentPath);
    if (target === '/') return current === '/';
    if (target === '/tools/') return current.startsWith('/tools');
    if (target === '/sizes/') return current.startsWith('/sizes');
    if (target === '/blog/') return current.startsWith('/blog');
    return current === target;
  }

  function buildHeaderHtml(currentPath) {
    const toolsActive = isPathActive('/tools/', currentPath);
    const toolItemsHtml = TOOL_LINKS.map((t) => {
      const itemActive = normalizePath(t.href) === normalizePath(currentPath) ? ' aria-current="page"' : '';
      return `
        <a class="nav-dropdown__item" href="${t.href}" role="menuitem"${itemActive}>
          <span class="nav-dropdown__title">${t.label}</span>
          <span class="nav-dropdown__desc">${t.desc}</span>
        </a>`;
    }).join('');

    const mobileToolItemsHtml = TOOL_LINKS.map(
      (t) => `<a class="mobile-nav__sublink" href="${t.href}">${t.label}</a>`
    ).join('');

    return `
      <a class="skip-link" href="#main-content">Skip to main content</a>
      <div class="site-header__inner container">
        <a class="brand" href="/" aria-label="Cropodile Home">
          ${LOGO_MARK_SVG}
          <span class="brand__text">Crop<span class="brand__accent">odile</span></span>
        </a>

        <nav class="site-nav" aria-label="Primary navigation">
          <ul class="site-nav__list">
            <li><a class="site-nav__link${isPathActive('/', currentPath) ? ' is-active' : ''}" href="/"${isPathActive('/', currentPath) ? ' aria-current="page"' : ''}>Home</a></li>
            <li class="site-nav__dropdown-wrap">
              <button
                type="button"
                class="site-nav__link site-nav__trigger${toolsActive ? ' is-active' : ''}"
                id="nav-tools-trigger"
                aria-expanded="false"
                aria-haspopup="true"
                aria-controls="nav-tools-menu"
              >
                <span>Tools</span>
                <svg class="site-nav__chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
              <div class="nav-dropdown" id="nav-tools-menu" role="menu" aria-labelledby="nav-tools-trigger" hidden>
                ${toolItemsHtml}
                <div class="nav-dropdown__footer">
                  <a class="nav-dropdown__all" href="/tools/" role="menuitem">View all 5 tools &rarr;</a>
                </div>
              </div>
            </li>
            <li><a class="site-nav__link${isPathActive('/sizes/', currentPath) ? ' is-active' : ''}" href="/sizes/"${isPathActive('/sizes/', currentPath) ? ' aria-current="page"' : ''}>Sizes</a></li>
            <li><a class="site-nav__link${isPathActive('/blog/', currentPath) ? ' is-active' : ''}" href="/blog/"${isPathActive('/blog/', currentPath) ? ' aria-current="page"' : ''}>Blog</a></li>
            <li><a class="site-nav__link${isPathActive('/about.html', currentPath) ? ' is-active' : ''}" href="/about.html"${isPathActive('/about.html', currentPath) ? ' aria-current="page"' : ''}>About</a></li>
            <li><a class="site-nav__link${isPathActive('/contact.html', currentPath) ? ' is-active' : ''}" href="/contact.html"${isPathActive('/contact.html', currentPath) ? ' aria-current="page"' : ''}>Contact</a></li>
          </ul>
        </nav>

        <div class="site-header__actions">
          <button
            type="button"
            class="theme-toggle"
            id="theme-toggle"
            aria-label="Switch color theme"
            title="Toggle dark or light mode"
          >
            <svg class="theme-toggle__icon theme-toggle__sun" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4"/>
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
            </svg>
            <svg class="theme-toggle__icon theme-toggle__moon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/>
            </svg>
          </button>

          <button
            type="button"
            class="mobile-menu-btn"
            id="mobile-menu-btn"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="mobile-nav-drawer"
          >
            <svg class="mobile-menu-btn__open" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16"/>
            </svg>
            <svg class="mobile-menu-btn__close" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6l-12 12"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="mobile-nav" id="mobile-nav-drawer" hidden>
        <nav class="mobile-nav__inner container" aria-label="Mobile navigation">
          <a class="mobile-nav__link" href="/">Home</a>
          <a class="mobile-nav__link" href="/tools/">All Image Tools</a>
          <div class="mobile-nav__group">${mobileToolItemsHtml}</div>
          <a class="mobile-nav__link" href="/sizes/">Preset Crop Sizes</a>
          <a class="mobile-nav__link" href="/blog/">Blog &amp; Guides</a>
          <a class="mobile-nav__link" href="/about.html">About Cropodile</a>
          <a class="mobile-nav__link" href="/contact.html">Contact Us</a>
        </nav>
      </div>
    `;
  }

  function buildFooterHtml() {
    const year = new Date().getFullYear();
    const socialsHtml = SOCIAL_LINKS.map(
      (s) => `
        <a
          class="social-btn social-btn--${s.id}"
          href="${s.url}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Cropodile on ${s.name}"
          data-tooltip="${s.name}"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">${s.svg}</svg>
          <span class="social-btn__tooltip" role="tooltip">${s.name}</span>
        </a>`
    ).join('');

    const toolsListHtml = TOOL_LINKS.map(
      (t) => `<li><a href="${t.href}">${t.label}</a></li>`
    ).join('');

    const sizesListHtml = POPULAR_SIZES.map(
      (s) => `<li><a href="${s.href}">${s.label}</a></li>`
    ).join('');

    return `
      <div class="site-footer__inner container">
        <div class="site-footer__grid">
          <div class="site-footer__brand">
            <a class="brand brand--footer" href="/" aria-label="Cropodile Home">
              ${LOGO_MARK_SVG}
              <span class="brand__text">Crop<span class="brand__accent">odile</span></span>
            </a>
            <p class="site-footer__tagline">
              Free, private in-browser image tools for cropping, compressing, stripping EXIF GPS data, and generating favicons—without uploading a single pixel.
            </p>
            <div class="social-bar" aria-label="Cropodile social links">
              ${socialsHtml}
            </div>
          </div>

          <div class="site-footer__col">
            <h2 class="site-footer__heading">Tools</h2>
            <ul class="site-footer__list">
              ${toolsListHtml}
              <li><a href="/tools/">All Tools Hub</a></li>
            </ul>
          </div>

          <div class="site-footer__col">
            <h2 class="site-footer__heading">Popular Sizes</h2>
            <ul class="site-footer__list">
              ${sizesListHtml}
              <li><a href="/sizes/">Browse 30+ Presets</a></li>
            </ul>
          </div>

          <div class="site-footer__col">
            <h2 class="site-footer__heading">Company</h2>
            <ul class="site-footer__list">
              <li><a href="/about.html">About</a></li>
              <li><a href="/contact.html">Contact</a></li>
              <li><a href="/blog/">Blog</a></li>
              <li><a href="/privacy-policy.html">Privacy Policy</a></li>
              <li><a href="/disclaimer.html">Disclaimer</a></li>
              <li><a href="/terms-and-conditions.html">Terms &amp; Conditions</a></li>
              <li><a href="/cookie-policy.html">Cookie Policy</a></li>
              <li><a href="/sitemap.xml">Sitemap</a></li>
            </ul>
          </div>
        </div>

        <div class="site-footer__bottom">
          <p>&copy; <span id="footer-year">${year}</span> Cropodile. All rights reserved.</p>
          <p class="site-footer__privacy-note">Your images never leave your device.</p>
        </div>
      </div>
    `;
  }

  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'dark' ? '#0B1411' : '#0E6B4E');
    }
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute(
        'aria-label',
        resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
      btn.setAttribute('aria-pressed', String(resolved === 'dark'));
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem('cropodile_theme');
    } catch {
      saved = null;
    }
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
          localStorage.setItem('cropodile_theme', next);
        } catch {
          // Storage disabled
        }
      });
    }
  }

  function initNavigation() {
    const trigger = document.getElementById('nav-tools-trigger');
    const menu = document.getElementById('nav-tools-menu');

    function setDropdown(open) {
      if (!trigger || !menu) return;
      trigger.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
    }

    if (trigger && menu) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';
        setDropdown(!isOpen);
      });

      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setDropdown(true);
            const firstItem = menu.querySelector('a[role="menuitem"]');
            if (firstItem) firstItem.focus();
          }
        } else if (e.key === 'Escape') {
          setDropdown(false);
        }
      });

      menu.addEventListener('keydown', (e) => {
        const items = Array.from(menu.querySelectorAll('a[role="menuitem"]'));
        const idx = items.indexOf(document.activeElement);
        if (e.key === 'Escape') {
          setDropdown(false);
          trigger.focus();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = items[(idx + 1) % items.length];
          if (next) next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = items[(idx - 1 + items.length) % items.length];
          if (prev) prev.focus();
        }
      });

      document.addEventListener('click', (e) => {
        if (!menu.hidden && !e.target.closest('.site-nav__dropdown-wrap')) {
          setDropdown(false);
        }
      });
    }

    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', () => {
        const open = mobileBtn.getAttribute('aria-expanded') === 'true';
        mobileBtn.setAttribute('aria-expanded', String(!open));
        mobileBtn.setAttribute('aria-label', !open ? 'Close navigation menu' : 'Open navigation menu');
        mobileDrawer.hidden = open;
      });
    }
  }

  function initCookieBanner() {
    let decision = null;
    try {
      decision = localStorage.getItem('cropodile_cookie_consent');
    } catch {
      decision = null;
    }
    if (decision) return;

    const banner = document.createElement('aside');
    banner.className = 'cookie-banner';
    banner.id = 'cookie-banner';
    banner.setAttribute('aria-label', 'Cookie preferences');
    banner.innerHTML = `
      <div class="cookie-banner__inner container">
        <p class="cookie-banner__text">
          Cropodile processes your images locally on your device. We use essential storage for your theme preference and may use cookies for optional analytics or ads.
          <a href="/cookie-policy.html">Learn more</a>.
        </p>
        <div class="cookie-banner__actions">
          <button type="button" class="btn btn--ghost btn--sm" data-consent="rejected">Reject</button>
          <button type="button" class="btn btn--primary btn--sm" data-consent="accepted">Accept</button>
        </div>
      </div>
    `;
    document.body.appendChild(banner);

    banner.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-consent]');
      if (!btn) return;
      const choice = btn.getAttribute('data-consent');
      try {
        localStorage.setItem('cropodile_cookie_consent', choice);
      } catch {
        // Ignore storage error
      }
      banner.remove();
    });
  }

  function initBackToTop() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'back-to-top';
    btn.id = 'back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7"/>
      </svg>`;
    document.body.appendChild(btn);

    const toggleVisibility = () => {
      if (window.scrollY > 360) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();

    btn.addEventListener('click', () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initFaqAccordions() {
    document.querySelectorAll('.faq__question').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute('aria-expanded', String(!expanded));
        if (panel) {
          panel.hidden = expanded;
        }
      });
    });
  }

  function initLayout() {
    const currentPath = window.location.pathname || '/';
    const header = document.getElementById('site-header');
    if (header) {
      header.className = 'site-header';
      header.innerHTML = buildHeaderHtml(currentPath);
    }

    const footer = document.getElementById('site-footer');
    if (footer) {
      footer.className = 'site-footer';
      footer.innerHTML = buildFooterHtml();
    }

    initTheme();
    initNavigation();
    initCookieBanner();
    initBackToTop();
    initScrollReveal();
    initFaqAccordions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLayout);
  } else {
    initLayout();
  }
})();
