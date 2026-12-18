(() => {
  'use strict';

  const THEME_STORAGE_KEY = 'portfolium-theme';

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
          item.classList.toggle('is-hidden', !visible);
        });
      });
    });
  }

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

  function initScrollSpyAndReveal() {
    const navLinks = document.querySelectorAll('.portfolio-nav .nav-link[href^="#"]');
    const sections = Array.from(document.querySelectorAll('section[id], footer[id]'));

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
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
    }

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

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initSkillFilters();
    initCopyButtons();
    initScrollSpyAndReveal();
  });
})();
