(() => {
  'use strict';

  const THEME_STORAGE_KEY = 'portfolium-theme';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  /* -------------------------------------------------------------------
     Theme Toggle
     ------------------------------------------------------------------- */
  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-bs-theme', resolved);

    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');
    if (sunIcon && moonIcon) {
      sunIcon.classList.toggle('d-none', resolved === 'light');
      moonIcon.classList.toggle('d-none', resolved === 'dark');
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'dark' ? '#090909' : '#f5f4f0');
    }

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.setAttribute(
        'aria-label',
        resolved === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'
      );
    }
  }

  function initThemeToggle() {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    applyTheme(stored || 'dark');

    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_STORAGE_KEY, next);
      applyTheme(next);
    });
  }

  /* -------------------------------------------------------------------
     Animated Skill Filters
     ------------------------------------------------------------------- */
  function initSkillFilters() {
    const buttons = document.querySelectorAll('[data-skill-filter]');
    const items = document.querySelectorAll('[data-skill-category]');
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-skill-filter');

        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        items.forEach((item) => {
          const categories = (item.getAttribute('data-skill-category') || '').split(' ');
          const visible = filter === 'all' || categories.includes(filter);

          if (visible) {
            item.classList.remove('is-hidden');
            requestAnimationFrame(() => {
              item.classList.remove('is-filtering-out');
              item.classList.add('is-visible');
            });
          } else {
            item.classList.add('is-filtering-out');
            window.setTimeout(() => {
              if (item.classList.contains('is-filtering-out')) {
                item.classList.add('is-hidden');
              }
            }, prefersReducedMotion ? 0 : 240);
          }
        });
      });
    });
  }

  /* -------------------------------------------------------------------
     Copy Buttons
     ------------------------------------------------------------------- */
  function initCopyButtons() {
    const copyButtons = document.querySelectorAll('[data-copy-text]');
    copyButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.getAttribute('data-copy-text');
        if (!text) return;

        const originalLabel = btn.textContent;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = 'Copiado!';
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = originalLabel;
            btn.classList.remove('copied');
          }, 1800);
        } catch {
          btn.textContent = 'Erro';
          setTimeout(() => {
            btn.textContent = originalLabel;
          }, 1500);
        }
      });
    });
  }

  /* -------------------------------------------------------------------
     Animated Counter for Metric Numbers
     ------------------------------------------------------------------- */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count-target'), 10);
    if (Number.isNaN(target) || el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const suffix = el.getAttribute('data-count-suffix') || '';
    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 900;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = `${value}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }

    requestAnimationFrame(step);
  }

  /* -------------------------------------------------------------------
     Scroll Spy, Reveal, Language Bars & Counter Observers
     ------------------------------------------------------------------- */
  function initScrollObservers() {
    const navLinks = document.querySelectorAll('.portfolio-nav .nav-link[href^="#"]');
    const sections = Array.from(document.querySelectorAll('section[id], footer[id]'));

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');

            // Trigger any counters inside revealed element
            entry.target.querySelectorAll('[data-count-target]').forEach(animateCounter);

            // Trigger language bars inside revealed element
            entry.target.querySelectorAll('.lang-bar-fill[data-bar-width]').forEach((bar) => {
              bar.style.width = bar.getAttribute('data-bar-width');
            });

            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.14 }
      );

      document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );

      sections.forEach((section) => navObserver.observe(section));
    } else {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
      document.querySelectorAll('.lang-bar-fill[data-bar-width]').forEach((bar) => {
        bar.style.width = bar.getAttribute('data-bar-width');
      });
    }

    // Close mobile menu after link click
    const navCollapse = document.getElementById('navbarCollapse');
    if (navCollapse && window.bootstrap) {
      navLinks.forEach((link) => {
        link.addEventListener('click', () => {
          if (navCollapse.classList.contains('show')) {
            const bsCollapse = window.bootstrap.Collapse.getOrCreateInstance(navCollapse);
            bsCollapse.hide();
          }
        });
      });
    }
  }

  /* -------------------------------------------------------------------
     Scroll Effects: Progress Bar, Sticky Nav, Ink Parallax, Timeline Line
     ------------------------------------------------------------------- */
  function initScrollEffects() {
    const progressBar = document.getElementById('scroll-progress');
    const nav = document.getElementById('main-nav');
    const timeline = document.getElementById('experience-timeline');
    const timelineProgress = document.getElementById('timeline-progress');
    const parallaxLayers = document.querySelectorAll('[data-scroll-speed]');

    let ticking = false;

    function update() {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      // Top scroll progress bar
      if (progressBar && docHeight > 0) {
        progressBar.style.width = `${Math.min((scrollY / docHeight) * 100, 100)}%`;
      }

      // Navbar frosted state
      if (nav) {
        nav.classList.toggle('is-scrolled', scrollY > 30);
      }

      // Experience timeline draw line
      if (timeline && timelineProgress) {
        const rect = timeline.getBoundingClientRect();
        const triggerPoint = window.innerHeight * 0.72;
        const rawProgress = (triggerPoint - rect.top) / rect.height;
        const clamped = Math.max(0, Math.min(rawProgress, 1));
        timelineProgress.style.height = `${clamped * 100}%`;
      }

      // Subtle vertical parallax on ink-wash layers
      if (!prefersReducedMotion && parallaxLayers.length) {
        parallaxLayers.forEach((layer) => {
          const parent = layer.parentElement;
          if (!parent) return;
          const rect = parent.getBoundingClientRect();
          const speed = parseFloat(layer.getAttribute('data-scroll-speed')) || 0.1;
          const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed * -0.5;
          const flip = layer.classList.contains('flip-x') ? ' scaleX(-1)' : '';
          if (!layer.classList.contains('hero-ink-bg')) {
            layer.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)${flip}`;
          }
        });
      }

      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );

    update();
  }

  /* -------------------------------------------------------------------
     Mouse Parallax for Hero Portrait & 3D Glossy Floating Clusters
     ------------------------------------------------------------------- */
  function initHeroMouseParallax() {
    if (prefersReducedMotion || isTouchDevice) return;
    const hero = document.getElementById('home');
    const layers = hero ? hero.querySelectorAll('[data-mouse-depth]') : [];
    if (!hero || !layers.length) return;

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      layers.forEach((el) => {
        const depth = parseFloat(el.getAttribute('data-mouse-depth')) || 10;
        const x = (nx * depth).toFixed(1);
        const y = (ny * depth).toFixed(1);
        el.style.setProperty('--px', `${x}px`);
        el.style.setProperty('--py', `${y}px`);
      });
    });

    hero.addEventListener('mouseleave', () => {
      layers.forEach((el) => {
        el.style.removeProperty('--px');
        el.style.removeProperty('--py');
      });
    });
  }

  /* -------------------------------------------------------------------
     Cursor-Tracking Spotlight Glow on Cards
     ------------------------------------------------------------------- */
  function initSpotlightCards() {
    if (isTouchDevice) return;
    const cards = document.querySelectorAll('.spotlight-card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
      });
    });
  }

  /* -------------------------------------------------------------------
     Subtle Magnetic Hover Effect on Primary CTAs
     ------------------------------------------------------------------- */
  function initMagneticButtons() {
    if (prefersReducedMotion || isTouchDevice) return;
    const els = document.querySelectorAll('.magnetic-el');
    els.forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initSkillFilters();
    initCopyButtons();
    initScrollObservers();
    initScrollEffects();
    initHeroMouseParallax();
    initSpotlightCards();
    initMagneticButtons();
  });
})();
