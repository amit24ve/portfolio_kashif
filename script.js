document.documentElement.classList.add('js-ready');

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = document.querySelectorAll('.main-nav .nav-item');
  const sections = document.querySelectorAll('main section[id]');
  const revealTargets = document.querySelectorAll('[data-reveal]');
  const countTargets = document.querySelectorAll('[data-count]');
  const filterPills = document.querySelectorAll('.filter-pill');
  const ventureCards = document.querySelectorAll('.venture-card');
  const inquireButtons = document.querySelectorAll('.venture-inquire-btn');
  const areaSelect = document.getElementById('areaOfInterest');
  const contactSection = document.getElementById('contact');
  const fullNameInput = document.getElementById('fullName');
  const inquiryForm = document.getElementById('inquiryForm');
  const formFeedback = document.getElementById('formFeedback');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sticky header, scroll progress bar & back-to-top visibility
  const handleScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 24);
    }

    if (scrollProgress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;
      scrollProgress.style.width = `${pct.toFixed(2)}%`;
    }

    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollY > 420);
    }
  };

  handleScrollUI();
  window.addEventListener('scroll', handleScrollUI, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Mobile navigation toggle
  if (mobileMenuBtn && primaryNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      mobileMenuBtn.classList.toggle('is-open', isOpen);
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        mobileMenuBtn.classList.remove('is-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active navigation link highlighting via IntersectionObserver
  if (sections.length > 0 && navLinks.length > 0 && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute('id');
          // Keep 'EXPERTISE' active while viewing the closely related 'advantage' section
          const mappedId = activeId === 'advantage' ? 'expertise' : activeId;
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${mappedId}`;
            link.classList.toggle('active', matches);
          });
        });
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0.05,
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // Scroll-triggered section & card reveals
  if (revealTargets.length > 0) {
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          });
        },
        {
          rootMargin: '0px 0px -60px 0px',
          threshold: 0.08,
        }
      );

      revealTargets.forEach((el) => revealObserver.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add('is-revealed'));
    }
  }

  // Subtle metric count-up animation
  if (countTargets.length > 0 && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const animateCounter = (el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      if (!Number.isFinite(target)) return;

      const duration = 900;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.max(1, Math.round(eased * target));
        el.textContent = `${current}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      };

      requestAnimationFrame(step);
    };

    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    countTargets.forEach((el) => countObserver.observe(el));
  }

  // Venture sector filtering
  if (filterPills.length > 0 && ventureCards.length > 0) {
    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const selected = pill.dataset.filter || 'all';

        filterPills.forEach((btn) => {
          const isSelected = btn === pill;
          btn.classList.toggle('is-active', isSelected);
          btn.setAttribute('aria-pressed', String(isSelected));
        });

        ventureCards.forEach((card) => {
          const matches = selected === 'all' || card.dataset.category === selected;
          card.classList.toggle('is-hidden', !matches);
          if (matches) {
            card.classList.add('is-revealed');
          }
        });
      });
    });
  }

  // Venture quick-inquire buttons pre-select the matching inquiry topic
  if (inquireButtons.length > 0 && areaSelect) {
    inquireButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const interest = btn.dataset.interest;
        if (interest) {
          areaSelect.value = interest;
        }
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
        if (fullNameInput) {
          window.setTimeout(() => fullNameInput.focus({ preventScroll: true }), 450);
        }
      });
    });
  }

  // Inquiry form validation & honeypot spam check
  if (inquiryForm && formFeedback) {
    inquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const honeypot = document.getElementById('companyWebsite');
      if (honeypot && honeypot.value.trim() !== '') {
        // Silently ignore automated spam submissions
        inquiryForm.reset();
        return;
      }

      const fullName = fullNameInput?.value.trim() || '';
      const emailAddress = document.getElementById('emailAddress')?.value.trim() || '';
      const areaOfInterest = areaSelect?.value || '';
      const messageBody = document.getElementById('messageBody')?.value.trim() || '';

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      formFeedback.className = 'form-feedback is-visible';

      if (!fullName || !emailAddress || !messageBody) {
        formFeedback.classList.add('is-error');
        formFeedback.textContent = 'Please complete your Full Name, Email Address, and Message before submitting.';
        return;
      }

      if (!emailRegex.test(emailAddress)) {
        formFeedback.classList.add('is-error');
        formFeedback.textContent = 'Please enter a valid email address.';
        return;
      }

      // Display confirmation state (connect fetch() to Formspree/backend API in production)
      formFeedback.classList.add('is-success');
      formFeedback.textContent = `Thank you, ${fullName}. Your inquiry regarding "${areaOfInterest}" has been validated and prepared for Kashif Ahmed Shaikh's executive desk.`;
      inquiryForm.reset();
    });
  }
});
