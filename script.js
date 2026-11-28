/* ========================================
   Portfolio JavaScript
   Smooth scroll, GitHub repos, mobile nav, scroll animations
   ======================================== */

(function() {
  'use strict';

  /* ========================================
     DOM Elements
     ======================================== */
  const navToggle = document.querySelector('.nav__toggle');
  const navList = document.querySelector('.nav__list');
  const navLinks = document.querySelectorAll('.nav__link');
  const heroScroll = document.querySelector('.hero__scroll');
  const sections = document.querySelectorAll('section[id]');
  const githubReposContainer = document.getElementById('github-repos');

  /* ========================================
     Mobile Navigation
     ======================================== */
  function initMobileNav() {
    if (!navToggle || !navList) return;

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isOpen);
      navList.classList.toggle('nav__list--open');
      document.body.style.overflow = isOpen ? '' : 'hidden';
    });

    // Close on link click
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navList.classList.remove('nav__list--open');
        document.body.style.overflow = '';
      });
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navList.classList.contains('nav__list--open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navList.classList.remove('nav__list--open');
        document.body.style.overflow = '';
        navToggle.focus();
      }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (navList.classList.contains('nav__list--open') &&
          !navList.contains(e.target) &&
          !navToggle.contains(e.target)) {
        navToggle.setAttribute('aria-expanded', 'false');
        navList.classList.remove('nav__list--open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ========================================
     Smooth Scroll for Anchor Links
     ======================================== */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          const headerHeight = document.querySelector('.header').offsetHeight;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          // Update focus for accessibility
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
          target.removeAttribute('tabindex');
        }
      });
    });
  }

  /* ========================================
     Active Nav Link on Scroll
     ======================================== */
  function initScrollSpy() {
    if (!sections.length) return;

    const headerHeight = document.querySelector('.header').offsetHeight;
    const observerOptions = {
      rootMargin: `-${headerHeight + 100}px 0px -60% 0px`,
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
  }

  /* ========================================
     GitHub Repositories Fetch
     ======================================== */
  async function initGitHubRepos() {
    if (!githubReposContainer) return;

    const username = 'Wesley-luan';
    const apiUrl = `https://api.github.com/users/${username}/repos?sort=updated&per_page=100`;

    try {
      const response = await fetch(apiUrl, {
        headers: {
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
      }

      const repos = await response.json();

      // Filter: not fork, not archived, has description or stars
      const filteredRepos = repos
        .filter(repo => !repo.fork && !repo.archived && (repo.description || repo.stargazers_count > 0))
        .slice(0, 8);

      if (filteredRepos.length === 0) {
        githubReposContainer.innerHTML = `
          <div class="github__empty" role="status">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
            <p>Nenhum repositório público encontrado.</p>
          </div>
        `;
        return;
      }

      githubReposContainer.innerHTML = filteredRepos.map((repo, index) => `
        <article class="github__repo" role="listitem" style="animation-delay: ${index * 80}ms">
          <div class="github__repo-header">
            <h3 class="github__repo-name">
              <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" aria-label="Ver ${repo.name} no GitHub">
                ${repo.name}
              </a>
            </h3>
            ${repo.stargazers_count > 0 ? `
              <span class="github__repo-stars" aria-label="${repo.stargazers_count} estrelas">
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                ${repo.stargazers_count}
              </span>
            ` : ''}
          </div>
          ${repo.description ? `
            <p class="github__repo-desc">${escapeHtml(repo.description)}</p>
          ` : ''}
          <div class="github__repo-meta">
            ${repo.language ? `
              <span class="github__repo-lang" aria-label="Linguagem principal: ${repo.language}">
                <span class="github__lang-dot" style="background: ${getLanguageColor(repo.language)}"></span>
                ${repo.language}
              </span>
            ` : ''}
            <time class="github__repo-updated" datetime="${repo.updated_at}" aria-label="Atualizado em ${formatDate(repo.updated_at)}">
              Atualizado ${formatRelativeTime(repo.updated_at)}
            </time>
          </div>
          ${repo.topics && repo.topics.length > 0 ? `
            <div class="github__repo-topics" role="list" aria-label="Tópicos">
              ${repo.topics.slice(0, 5).map(topic => `<span class="chip" role="listitem">${topic}</span>`).join('')}
            </div>
          ` : ''}
        </article>
      `).join('');

      // Trigger scroll animations for new elements
      if (!prefersReducedMotion()) {
        const repoCards = githubReposContainer.querySelectorAll('.github__repo');
        repoCards.forEach((card, i) => {
          setTimeout(() => card.classList.add('animate-in'), i * 80);
        });
      } else {
        githubReposContainer.querySelectorAll('.github__repo').forEach(card => {
          card.classList.add('animate-in');
        });
      }

    } catch (error) {
      console.error('Erro ao carregar repositórios:', error);
      githubReposContainer.innerHTML = `
        <div class="github__error" role="alert">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
          <p>Erro ao carregar repositórios. <a href="https://github.com/${username}" target="_blank" rel="noopener noreferrer">Ver no GitHub</a></p>
        </div>
      `;
    }
  }

  /* ========================================
     Helpers
     ======================================== */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function getLanguageColor(lang) {
    const colors = {
      Python: '#3776ab',
      JavaScript: '#f7df1e',
      TypeScript: '#3178c6',
      HTML: '#e34f26',
      CSS: '#1572b6',
      Dockerfile: '#2496ed',
      Shell: '#89e051',
      Go: '#00add8',
      Rust: '#dea584',
      Java: '#ed8b00',
      C: '#555555',
      'C++': '#f34b7d',
      'C#': '#239120',
      PHP: '#777bb4',
      Ruby: '#701516',
      Swift: '#fa7343',
      Kotlin: '#7f52ff',
      Dart: '#0175c2',
      Vue: '#42b883',
      Svelte: '#ff3e00',
      Jupyter: '#da5b0b'
    };
    return colors[lang] || '#8b949e';
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffMonths / 12);

    if (diffDays === 0) return 'hoje';
    if (diffDays === 1) return 'ontem';
    if (diffDays < 7) return `${diffDays}d atrás`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}sem atrás`;
    if (diffMonths < 12) return `${diffMonths}mes${diffMonths > 1 ? 'es' : ''} atrás`;
    return `${diffYears}ano${diffYears > 1 ? 's' : ''} atrás`;
  }

  /* ========================================
     Scroll Animations (IntersectionObserver)
     ======================================== */
  function initScrollAnimations() {
    const animatedElements = document.querySelectorAll(
      '.section__header, .about__story, .about__golden, .timeline__item, ' +
      '.competencies__strengths, .competencies__stack, .project, .contact__card, .github__repo'
    );

    if (!animatedElements.length) return;

    const observerOptions = {
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Stagger animation
          setTimeout(() => {
            entry.target.classList.add('animate-in');
          }, index * 80);
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    animatedElements.forEach(el => observer.observe(el));
  }

  /* ========================================
     Header Scroll Effect
     ======================================== */
  function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    let lastScroll = 0;
    const threshold = 100;

    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;

      if (currentScroll > threshold) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }

      lastScroll = currentScroll;
    }, { passive: true });
  }

  /* ========================================
     Hero Scroll Indicator Hide
     ======================================== */
  function initHeroScrollHide() {
    if (!heroScroll) return;

    window.addEventListener('scroll', () => {
      const scrollY = window.pageYOffset;
      const heroHeight = document.querySelector('.hero').offsetHeight;

      if (scrollY > heroHeight * 0.3) {
        heroScroll.style.opacity = '0';
        heroScroll.style.pointerEvents = 'none';
      } else {
        heroScroll.style.opacity = '';
        heroScroll.style.pointerEvents = '';
      }
    }, { passive: true });
  }

  /* ========================================
     Reduced Motion Respect
     ======================================== */
  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ========================================
     Initialize All
     ======================================== */
  function init() {
    // Core functionality (always run)
    initMobileNav();
    initSmoothScroll();
    initGitHubRepos();
    initScrollSpy();
    initHeaderScroll();
    initHeroScrollHide();

    // Animations (respect reduced motion)
    if (!prefersReducedMotion()) {
      initScrollAnimations();
    } else {
      // Show all animated elements immediately
      document.querySelectorAll('.animate-in').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }

    // Add loaded class to body for CSS transitions
    document.body.classList.add('js-loaded');
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();