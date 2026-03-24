/**
 * Al Bundie's Nail Designs — script.js
 * Handles: sticky header, mobile menu, scroll animations,
 *          counter animation, smooth scroll, back-to-top
 */

'use strict';

/* =====================================================
   DOM REFERENCES
   ===================================================== */
const header       = document.getElementById('site-header');
const hamburger    = document.getElementById('hamburger');
const mobileMenu   = document.getElementById('mobile-menu');
const mobileLinks  = document.querySelectorAll('.mobile-link, .mobile-cta');
const backToTopBtn = document.getElementById('backToTop');
const revealEls    = document.querySelectorAll('.reveal');
const statNums     = document.querySelectorAll('.stat-num[data-target]');
const navLinks     = document.querySelectorAll('.nav-desktop a:not(.btn-nav)');

/* =====================================================
   STICKY HEADER
   ===================================================== */
function handleHeaderScroll() {
  const scrolled = window.scrollY > 10;
  header.classList.toggle('scrolled', scrolled);
}

window.addEventListener('scroll', handleHeaderScroll, { passive: true });
handleHeaderScroll(); // run on init

/* =====================================================
   MOBILE MENU
   ===================================================== */
let menuOpen = false;

function toggleMenu(open) {
  menuOpen = open;
  hamburger.classList.toggle('open', open);
  mobileMenu.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  mobileMenu.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
}

hamburger.addEventListener('click', () => toggleMenu(!menuOpen));

// Close on mobile link click
mobileLinks.forEach(link => {
  link.addEventListener('click', () => toggleMenu(false));
});

// Close on outside click
document.addEventListener('click', (e) => {
  if (menuOpen && !mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
    toggleMenu(false);
  }
});

// Close on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOpen) toggleMenu(false);
});

/* =====================================================
   SMOOTH SCROLL — anchor links
   ===================================================== */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 72;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 8;

    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* =====================================================
   ACTIVE NAV HIGHLIGHT (Intersection Observer)
   ===================================================== */
const sections = document.querySelectorAll('main section[id]');

const activeSectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const isActive = link.getAttribute('href') === `#${id}`;
          link.style.color = isActive ? 'var(--primary)' : '';
          link.style.background = isActive ? 'var(--secondary)' : '';
        });
      }
    });
  },
  {
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  }
);

sections.forEach(section => activeSectionObserver.observe(section));

/* =====================================================
   REVEAL ON SCROLL (Intersection Observer)
   ===================================================== */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay ? parseInt(el.dataset.delay, 10) : 0;

        setTimeout(() => {
          el.classList.add('revealed');
        }, delay);

        revealObserver.unobserve(el);
      }
    });
  },
  {
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.08
  }
);

revealEls.forEach(el => revealObserver.observe(el));

/* =====================================================
   COUNTER ANIMATION
   ===================================================== */
let countersStarted = false;

function animateCounters() {
  if (countersStarted) return;
  countersStarted = true;

  statNums.forEach(el => {
    const target    = parseFloat(el.dataset.target);
    const isDecimal = el.dataset.decimal === 'true';
    const duration  = 1800;
    const start     = performance.now();

    function tick(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const ease     = 1 - Math.pow(1 - progress, 3);
      const current  = target * ease;

      el.textContent = isDecimal
        ? current.toFixed(1)
        : Math.round(current).toString();

      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  });
}

const statsSection = document.querySelector('.stats-bar');
if (statsSection) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        animateCounters();
        counterObserver.disconnect();
      }
    },
    { threshold: 0.3 }
  );
  counterObserver.observe(statsSection);
}

/* =====================================================
   BACK TO TOP
   ===================================================== */
function handleBackToTop() {
  const show = window.scrollY > 400;
  backToTopBtn.classList.toggle('visible', show);
}

window.addEventListener('scroll', handleBackToTop, { passive: true });

backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* =====================================================
   GALLERY — keyboard accessibility
   ===================================================== */
document.querySelectorAll('.gallery-item').forEach(item => {
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'img');

  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      // Could open a lightbox here; for now just focus visual feedback
      item.style.outline = '3px solid var(--primary)';
      setTimeout(() => { item.style.outline = ''; }, 600);
    }
  });
});

/* =====================================================
   SERVICE CARD — ripple on click
   ===================================================== */
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('click', function (e) {
    const rect    = card.getBoundingClientRect();
    const ripple  = document.createElement('span');
    const size    = Math.max(rect.width, rect.height);
    const x       = e.clientX - rect.left - size / 2;
    const y       = e.clientY - rect.top - size / 2;

    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      left: ${x}px;
      top: ${y}px;
      background: rgba(142, 124, 147, 0.12);
      border-radius: 50%;
      transform: scale(0);
      animation: ripple-anim 0.5s ease-out forwards;
      pointer-events: none;
      z-index: 0;
    `;

    // Inject keyframe once
    if (!document.getElementById('ripple-style')) {
      const style = document.createElement('style');
      style.id = 'ripple-style';
      style.textContent = `
        @keyframes ripple-anim {
          to { transform: scale(2.5); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    card.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

/* =====================================================
   PARALLAX — hero blobs (subtle, performance-safe)
   ===================================================== */
let ticking = false;

function onParallaxScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const blob1 = document.querySelector('.blob-1');
      const blob2 = document.querySelector('.blob-2');

      if (blob1) blob1.style.transform = `translate(${scrollY * 0.05}px, ${scrollY * 0.08}px)`;
      if (blob2) blob2.style.transform = `translate(${-scrollY * 0.04}px, ${scrollY * 0.06}px)`;

      ticking = false;
    });
    ticking = true;
  }
}

// Only apply on non-reduced-motion
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('scroll', onParallaxScroll, { passive: true });
}

/* =====================================================
   HERO IMAGE — subtle tilt on mousemove (desktop only)
   ===================================================== */
const heroFrame = document.querySelector('.hero-image-frame');

if (heroFrame && window.matchMedia('(min-width: 1024px)').matches) {
  heroFrame.addEventListener('mousemove', function (e) {
    const rect    = heroFrame.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top  + rect.height / 2;
    const deltaX  = (e.clientX - centerX) / (rect.width / 2);
    const deltaY  = (e.clientY - centerY) / (rect.height / 2);
    const rotateX = -deltaY * 4;
    const rotateY =  deltaX * 4;

    heroFrame.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  heroFrame.addEventListener('mouseleave', function () {
    heroFrame.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    heroFrame.style.transition = 'transform 0.5s ease';
  });

  heroFrame.addEventListener('mouseenter', function () {
    heroFrame.style.transition = 'transform 0.1s ease';
  });
}

/* =====================================================
   PHONE NUMBER COPY ON CLICK (contact section)
   ===================================================== */
document.querySelectorAll('a[href="tel:+19174786618"]').forEach(link => {
  link.addEventListener('dblclick', async (e) => {
    e.preventDefault();
    const phone = '(917) 478-6618';
    try {
      await navigator.clipboard.writeText(phone);
      const original = link.textContent;
      link.textContent = 'Copied!';
      setTimeout(() => { link.textContent = original; }, 1500);
    } catch {
      // Clipboard not available — silently ignore
    }
  });
});

/* =====================================================
   LAZY IMAGE — fade in on load
   ===================================================== */
document.querySelectorAll('img[loading="lazy"]').forEach(img => {
  img.style.opacity = '0';
  img.style.transition = 'opacity 0.5s ease';

  if (img.complete) {
    img.style.opacity = '1';
  } else {
    img.addEventListener('load', () => {
      img.style.opacity = '1';
    });
    img.addEventListener('error', () => {
      img.style.opacity = '0.3';
      img.alt = 'Image unavailable';
    });
  }
});

/* =====================================================
   INIT LOG
   ===================================================== */
console.log('%cAl Bundie\'s Nail Designs', 'color: #8E7C93; font-size: 18px; font-weight: bold;');
console.log('%cCreative Nail Art Studio | East Orange, NJ', 'color: #C9A0DC; font-size: 12px;');
console.log('%c(917) 478-6618 | 585 Main St', 'color: #6b6170; font-size: 11px;');
