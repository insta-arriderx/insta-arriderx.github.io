(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('js-motion');

  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.top-progress span');
  const backTop = document.querySelector('.back-top');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  let scrollTicking = false;

  const updateScrollUI = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 12);
    if (backTop) backTop.classList.toggle('visible', y > 500);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    }
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollUI();

  // Mobile navigation closes on selection, Escape and outside click.
  const closeMenu = () => {
    if (!menuToggle || !nav) return;
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Otwórz menu');
  };
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      menuToggle.setAttribute('aria-label', expanded ? 'Otwórz menu' : 'Zamknij menu');
      nav.classList.toggle('open', !expanded);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
    document.addEventListener('click', event => {
      if (!nav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
  }

  // Scroll reveals: each element animates only once, avoiding repeated distractions.
  const revealItems = document.querySelectorAll('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('in-view'));
  }

  // Pointer-responsive spotlight and subtle card tilt on mouse/trackpad.
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('[data-spotlight], .card, .social-link').forEach(element => {
      element.addEventListener('pointermove', event => {
        const rect = element.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        element.style.setProperty('--spot-x', `${x}px`);
        element.style.setProperty('--spot-y', `${y}px`);
        if (element.classList.contains('card')) {
          const px = (x / rect.width - .5) * 3.2;
          const py = (.5 - y / rect.height) * 3.2;
          element.style.setProperty('--tilt-x', `${px}deg`);
          element.style.setProperty('--tilt-y', `${py}deg`);
        }
      });
      element.addEventListener('pointerleave', () => {
        element.style.removeProperty('--tilt-x');
        element.style.removeProperty('--tilt-y');
      });
    });

    const heroArt = document.querySelector('.hero-art');
    if (heroArt) {
      heroArt.addEventListener('pointermove', event => {
        const rect = heroArt.getBoundingClientRect();
        const dx = (event.clientX - rect.left) / rect.width - .5;
        const dy = (event.clientY - rect.top) / rect.height - .5;
        heroArt.style.setProperty('--parallax-x', `${dx * 10}px`);
        heroArt.style.setProperty('--parallax-y', `${dy * 10}px`);
      });
      heroArt.addEventListener('pointerleave', () => {
        heroArt.style.setProperty('--parallax-x', '0px');
        heroArt.style.setProperty('--parallax-y', '0px');
      });
    }
  }

  if (backTop) backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });

  document.querySelectorAll('[data-copy-email]').forEach(button => button.addEventListener('click', async () => {
    const email = button.getAttribute('data-copy-email');
    try {
      await navigator.clipboard.writeText(email);
      const original = button.textContent;
      button.textContent = 'Skopiowano adres';
      window.setTimeout(() => { button.textContent = original; }, 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }));

  // Highlight the current section in the desktop navigation.
  if ('IntersectionObserver' in window && nav) {
    const sections = [...document.querySelectorAll('main section[id]')];
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          nav.querySelectorAll('a[href^="#"]').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        }
      });
    }, { rootMargin: '-28% 0px -62% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }
})();
