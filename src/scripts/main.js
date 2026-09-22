/* =========================================================
   Chris Gandiko — Portfolio
   Scroll-spy nav + contact form (Web3Forms) + hero proximity type
   ========================================================= */
(function () {
  'use strict';

  /* ---- Theme toggle ----
     [data-theme] is already set on <html> by the blocking inline script in
     BaseLayout.astro (that's what stops a dark-mode visitor getting a white
     flash), so nothing here runs at first paint — this only handles the
     toggle from that point on.

     Persistence rule: localStorage holds a choice ONLY once the visitor has
     actually pressed the button. While it's empty the site keeps tracking
     the OS setting live, so someone on an auto light/dark schedule follows
     it without ever having opted in. The first press ends that and their
     choice sticks. */
  const THEME_KEY = 'theme';
  const THEME_COLORS = { light: '#FAF6EF', dark: '#2A211B' };
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    if (themeMeta) themeMeta.setAttribute('content', THEME_COLORS[theme]);
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  };

  // Sync the browser chrome colour to whatever the inline script resolved.
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        // Private mode with storage blocked — the toggle still works for
        // this page view, it just won't be remembered on the next one.
      }
      applyTheme(next);
    });
  }

  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  systemDark.addEventListener('change', (event) => {
    let hasChoice = false;
    try {
      hasChoice = Boolean(localStorage.getItem(THEME_KEY));
    } catch (e) { /* unreadable storage == no stored choice */ }
    if (hasChoice) return;
    applyTheme(event.matches ? 'dark' : 'light');
  });

  /* ---- Active-section highlight in the nav ---- */
  const navLinks = Array.from(document.querySelectorAll('.nav__link[data-nav]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.nav === id);
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  }

  /* ---- Contact form submission via Web3Forms ---- */
  const form = document.getElementById('contact-form');
  const success = document.getElementById('contact-success');

  if (form && success) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const button = form.querySelector('button[type="submit"]');
      const originalLabel = button ? button.textContent : '';
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form),
        });
        const data = await response.json();

        if (response.ok && data.success) {
          form.hidden = true;
          success.hidden = false;
          success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch (error) {
        if (button) { button.disabled = false; button.textContent = originalLabel; }
        alert('Sorry — something went wrong sending that. Please reach me on WhatsApp or email instead.');
        console.error('Contact form error:', error);
      }
    });
  }

  /* ---- Hero headline: variable-proximity weight response ----
     Technique adapted from react-bits "TextPressure" (chrisg-toolkit
     text-effects/rb-text-pressure), reimplemented in vanilla JS (no React
     needed) and tuned to be subtle: Fraunces 'wght' eases from 600 (resting,
     matches the static CSS weight so there's no flash before first move) up
     to 680 near the cursor. Skipped for reduced motion, touch/coarse
     pointers, and — matching the nav's own breakpoint — under 768px, where
     there's no room for the effect and the per-character frozen widths
     (measured against the wider desktop clamp() font-size) would go stale
     anyway. Torn down and rebuilt as the viewport crosses that breakpoint,
     since narrow screens need the plain static heading, not a stretched
     ghost of the desktop layout. */
  const heroTitle = document.getElementById('hero-title');
  const originalHeroTitleText = heroTitle ? heroTitle.textContent : '';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const proximityViewport = window.matchMedia('(min-width: 768px)');

  let stopProximity = null;

  function startProximity() {
    if (stopProximity || !heroTitle) return;

    const MIN_WGHT = 600;
    const MAX_WGHT = 680;

    const words = originalHeroTitleText.split(' ');
    heroTitle.textContent = '';

    const chars = [];
    words.forEach((word, wi) => {
      const wordEl = document.createElement('span');
      wordEl.className = 'ptx-word';
      Array.from(word).forEach((ch) => {
        const charEl = document.createElement('span');
        charEl.className = 'ptx-char';
        charEl.textContent = ch;
        wordEl.appendChild(charEl);
        chars.push({ el: charEl, cx: 0, cy: 0 });
      });
      heroTitle.appendChild(wordEl);
      if (wi < words.length - 1) heroTitle.appendChild(document.createTextNode(' '));
    });

    // Freeze each glyph's box to its resting width so weight changes repaint
    // in place instead of reflowing neighboring words.
    chars.forEach(({ el }) => {
      el.style.width = el.getBoundingClientRect().width + 'px';
    });

    let maxDist = 200;
    const measure = () => {
      const titleRect = heroTitle.getBoundingClientRect();
      maxDist = Math.max(120, titleRect.width * 0.55);
      chars.forEach((c) => {
        const r = c.el.getBoundingClientRect();
        c.cx = r.left + r.width / 2 + window.scrollX;
        c.cy = r.top + r.height / 2 + window.scrollY;
      });
    };
    measure();

    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measure, 150);
    };
    window.addEventListener('resize', onResize);

    const target = { x: -9999, y: -9999 };
    const smoothed = { x: -9999, y: -9999 };
    const onMouseMove = (e) => {
      target.x = e.clientX + window.scrollX;
      target.y = e.clientY + window.scrollY;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let running = true;
    let rafId = 0;
    const onVisibility = () => {
      running = document.visibilityState === 'visible';
      if (running) rafId = requestAnimationFrame(tick);
    };
    document.addEventListener('visibilitychange', onVisibility);

    function tick() {
      if (!running) return;
      smoothed.x += (target.x - smoothed.x) / 10;
      smoothed.y += (target.y - smoothed.y) / 10;

      chars.forEach(({ el, cx, cy }) => {
        const d = Math.hypot(smoothed.x - cx, smoothed.y - cy);
        const t = Math.max(0, 1 - d / maxDist);
        const wght = Math.round(MIN_WGHT + t * (MAX_WGHT - MIN_WGHT));
        el.style.fontVariationSettings = `'wght' ${wght}`;
      });

      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    stopProximity = () => {
      running = false;
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibility);
      heroTitle.textContent = originalHeroTitleText;
    };
  }

  function evaluateProximity() {
    if (!prefersReducedMotion && hasFinePointer && proximityViewport.matches) {
      startProximity();
    } else if (stopProximity) {
      stopProximity();
      stopProximity = null;
    }
  }

  if (heroTitle) {
    evaluateProximity();
    proximityViewport.addEventListener('change', evaluateProximity);
  }

  /* ---- Floating nav: compact + solidify its backdrop once scrolled past
     the hero, so it stays legible over whatever content sits behind it.
     The CSS transition this toggles is already covered by the sitewide
     `* { transition: none }` reduced-motion rule, so the state still
     changes — it just snaps instead of easing. ---- */
  const siteNav = document.getElementById('site-nav');
  if (siteNav) {
    const SCROLL_THRESHOLD = 40;
    let navTicking = false;
    const applyNavScrollState = () => {
      siteNav.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);
      navTicking = false;
    };
    applyNavScrollState();
    window.addEventListener(
      'scroll',
      () => {
        if (!navTicking) {
          navTicking = true;
          requestAnimationFrame(applyNavScrollState);
        }
      },
      { passive: true }
    );
  }

  /* ---- Mobile nav: hamburger dropdown ----
     Below 768px the pill collapses to a compact bar; this toggles the link
     panel it reveals. Closes on link click, Escape, an outside click, or
     when a resize crosses back into the desktop layout (so the panel can
     never get stuck open behind the desktop pill). */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (navToggle && navMenu) {
    const closeMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('is-open');
    };
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      navMenu.classList.toggle('is-open', !isOpen);
    });
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#site-nav')) closeMenu();
    });
    window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => {
      if (e.matches) closeMenu();
    });
  }

  /* ---- Hero subline: rotating word ----
     Technique adapted from magicui's word-rotate (chrisg-toolkit
     text-effects/mu-word-rotate), reimplemented in vanilla JS so it inherits
     the surrounding paragraph's styling exactly instead of needing its own
     motion/cn dependency. Skips entirely under reduced motion, leaving the
     server-rendered word in place — no cycling, no layout changes. */
  const rotators = document.querySelectorAll('.word-rotate');
  if (rotators.length && !prefersReducedMotion) {
    rotators.forEach((el) => {
      const words = (el.dataset.words || '')
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean);
      if (words.length < 2) return;

      // Freeze the box to the widest word so the sentence never reflows as
      // shorter/longer words swap in. Re-measured on resize too — the
      // subline's font-size is itself a clamp(), so a stale width from a
      // wider layout would leave a mismatched gap after a viewport change.
      const remeasure = () => {
        const measurer = document.createElement('span');
        measurer.style.cssText = 'position:absolute; visibility:hidden; white-space:nowrap;';
        measurer.style.font = window.getComputedStyle(el).font;
        document.body.appendChild(measurer);
        let maxWidth = 0;
        words.forEach((w) => {
          measurer.textContent = w;
          maxWidth = Math.max(maxWidth, measurer.getBoundingClientRect().width);
        });
        measurer.remove();
        el.style.minWidth = Math.ceil(maxWidth) + 'px';
      };
      remeasure();
      let rotatorResizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(rotatorResizeTimer);
        rotatorResizeTimer = setTimeout(remeasure, 150);
      });

      let index = Math.max(0, words.indexOf(el.textContent.trim()));

      setInterval(() => {
        el.classList.add('is-swapping');
        setTimeout(() => {
          index = (index + 1) % words.length;
          el.textContent = words[index];
          el.classList.remove('is-swapping');
        }, 300);
      }, 2600);
    });
  }

  /* ---- Shared tilt math for the bento treatment ----
     Used by both the full glow+tilt combo below (.bento-card, Services) and
     the tilt-only variant further down (.tilt, design gallery) so the two
     stay in sync instead of drifting apart as separate copies. */
  const tiltTransform = (rect, clientX, clientY, maxDeg) => {
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const rotateX = ((rect.height / 2 - y) / (rect.height / 2)) * maxDeg;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * maxDeg;
    return `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  /* ---- Services bento: hover glow/tilt ----
     Technique adapted from react-bits "MagicBento" (chrisg-toolkit
     sections/rb-magic-bento), reimplemented in vanilla JS/CSS — no gsap,
     no cross-card global spotlight — and tuned down to a single subtle
     per-card glow + a few degrees of tilt in the site's terracotta accent.
     Reuses the reduced-motion/fine-pointer checks from the hero proximity
     effect above: skipped entirely under reduced motion or on touch/coarse
     pointers, so nothing glows, tilts, or gets stuck mid-tilt on a device
     that can't hover. */
  const bentoCards = document.querySelectorAll('.bento-card');
  if (bentoCards.length && !prefersReducedMotion && hasFinePointer) {
    const MAX_TILT_DEG = 4;

    bentoCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();

        card.style.setProperty('--glow-x', `${((e.clientX - rect.left) / rect.width) * 100}%`);
        card.style.setProperty('--glow-y', `${((e.clientY - rect.top) / rect.height) * 100}%`);
        card.style.setProperty('--glow-intensity', '1');

        card.style.transform = tiltTransform(rect, e.clientX, e.clientY, MAX_TILT_DEG);
      });

      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--glow-intensity', '0');
        card.style.transform = '';
      });
    });
  }

  /* ---- Design gallery: gentle tilt ----
     The tilt half of the bento treatment above, borrowed for the gallery at
     a gentler angle — the glow half is skipped here since these cards
     already carry their own glow via .spotlight (see below), and stacking
     both glow systems on one element would compete rather than combine. */
  const tiltEls = document.querySelectorAll('.tilt');
  if (tiltEls.length && !prefersReducedMotion && hasFinePointer) {
    const GALLERY_MAX_TILT_DEG = 2.5;

    tiltEls.forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        el.style.transform = tiltTransform(rect, e.clientX, e.clientY, GALLERY_MAX_TILT_DEG);
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ---- Spotlight cards: cursor-follow glow ----
     Technique adapted from react-bits "SpotlightCard" (chrisg-toolkit
     ui-elements/rb-spotlight-card), reimplemented in vanilla JS/CSS. One
     shared behavior drives both the Work project card(s) and the design
     gallery pieces — the gallery's lighter look comes entirely from CSS
     (see .spotlight--gallery in global.css), not a second code path here.
     Only tracks the cursor position; showing/hiding the glow is handled by
     :hover/:focus-within in CSS, so there's no mouseleave state to keep in
     sync. Same reduced-motion/fine-pointer gating as the effects above. */
  const spotlightEls = document.querySelectorAll('.spotlight');
  if (spotlightEls.length && !prefersReducedMotion && hasFinePointer) {
    spotlightEls.forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
        el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ---- Visual Work lightbox ----
     Opens a full-viewport dialog with the clicked image at a comfortable
     size plus its caption. Kept in plain vanilla — no dialog polyfill, no
     library — because the interaction is small and deterministic:
       - open  → populate <img>/caption from the trigger's data-* attrs,
                 unhide the mount, prevent body scroll, focus the close
                 button so keyboard users land somewhere sensible.
       - close → reverse the above and return focus to the trigger.
       - Escape and clicks on the scrim also close, matching what people
         reflexively try. Everything gates on the elements existing so
         removing the lightbox from a future page doesn't error. */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-image');
  const lightboxName = document.getElementById('lightbox-name');
  const lightboxText = document.getElementById('lightbox-text');
  const lightboxTriggers = document.querySelectorAll('[data-lightbox-trigger]');

  if (lightbox && lightboxImg && lightboxName && lightboxText && lightboxTriggers.length) {
    let lastTrigger = null;

    const openLightbox = (trigger) => {
      lastTrigger = trigger;
      lightboxImg.src = trigger.dataset.lightboxSrc || '';
      lightboxImg.alt = trigger.dataset.lightboxAlt || '';
      lightboxName.textContent = trigger.dataset.lightboxName || '';
      lightboxText.textContent = trigger.dataset.lightboxText || '';
      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const closeBtn = lightbox.querySelector('.lightbox__close');
      if (closeBtn) closeBtn.focus();
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      lightboxImg.src = '';
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    };

    lightboxTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => openLightbox(trigger));
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  /* ---- Scroll reveal: fade + rise, once per element ----
     Adapted from react-bits "FadeContent" (chrisg-toolkit
     ui-elements/rb-fade-content) — the fade+rise/trigger-once idea only;
     reimplemented with a plain IntersectionObserver instead of gsap +
     ScrollTrigger (see the CSS comment on .reveal in global.css for the
     fuller rationale). Unlike the hover effects above, this isn't gated on
     pointer type — touch users scroll too — only on reduced motion. When
     reduced motion is on, this block never runs at all, .is-visible never
     gets added, and .reveal's own reduced-motion override in global.css is
     what actually keeps everything visible; this block doesn't need its
     own fallback for that case, only needs to stay out of the way.

     rootMargin's positive bottom value starts the reveal ~120px before an
     element actually reaches the bottom of the viewport, so by the time a
     normal scroll brings it into view the fade/rise (500ms) is already
     underway or finished — settling into place rather than animating from
     a blank element the user is already looking at. */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && !prefersReducedMotion) {
    const STAGGER_STEP_MS = 70;
    const STAGGER_MAX_STEPS = 6;

    document.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
      const cards = group.querySelectorAll(':scope > .reveal');
      cards.forEach((card, i) => {
        card.style.setProperty('--reveal-delay', `${Math.min(i, STAGGER_MAX_STEPS) * STAGGER_STEP_MS}ms`);
      });
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0, rootMargin: '0px 0px 120px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }
})();
