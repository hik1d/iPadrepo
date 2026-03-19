const prefersReducedMotionQuery =
  typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

const updateYear = () => {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }
};

const initSmoothScroll = () => {
  const anchors = document.querySelectorAll('a[href^="#"]');

  anchors.forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') {
        return;
      }

      const target = document.querySelector(href);
      if (!target) {
        return;
      }

      event.preventDefault();

      const behavior = prefersReducedMotionQuery.matches ? 'auto' : 'smooth';
      target.scrollIntoView({ behavior, block: 'start' });

      if (history.pushState) {
        history.replaceState(null, '', href);
      } else {
        window.location.hash = href;
      }
    });
  });
};

const initScrollObserver = () => {
  const observedElements = document.querySelectorAll('[data-observe]');
  if (!observedElements.length) {
    return;
  }

  if (prefersReducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    observedElements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
      rootMargin: '0px 0px -10% 0px',
    }
  );

  observedElements.forEach((element) => observer.observe(element));
};

const initBackToTop = () => {
  const backToTopLink = document.querySelector('.back-to-top');
  if (!backToTopLink) {
    return;
  }

  const toggleVisibility = () => {
    const shouldShow = window.scrollY > 320;
    backToTopLink.classList.toggle('is-visible', shouldShow);
  };

  toggleVisibility();

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) {
        return;
      }

      window.requestAnimationFrame(() => {
        toggleVisibility();
        ticking = false;
      });

      ticking = true;
    },
    { passive: true }
  );
};

const init = () => {
  updateYear();
  initSmoothScroll();
  initScrollObserver();
  initBackToTop();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

const handleMotionPreferenceChange = () => {
  const observedElements = document.querySelectorAll('[data-observe]');
  if (prefersReducedMotionQuery.matches) {
    observedElements.forEach((element) => element.classList.add('is-visible'));
  }
};

if (typeof prefersReducedMotionQuery.addEventListener === 'function') {
  prefersReducedMotionQuery.addEventListener('change', handleMotionPreferenceChange);
} else if (typeof prefersReducedMotionQuery.addListener === 'function') {
  prefersReducedMotionQuery.addListener(handleMotionPreferenceChange);
}
