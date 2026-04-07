/* ============================================================
   PLUTO COFFEE — Main JavaScript (Refined)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ===================== 1. PRELOADER ===================== */
  const preloader = document.getElementById('preloader');

  function hidePreloader() {
    const minTime = 1800;
    const startTime = performance.now();

    window.addEventListener('load', () => {
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minTime - elapsed);
      setTimeout(() => {
        preloader.classList.add('is-hidden');
        setTimeout(() => { initPageAnimations(); }, 400);
      }, remaining);
    });
  }
  hidePreloader();


  /* ===================== 2. LENIS SMOOTH SCROLL ===================== */
  let lenis = null;

  function initLenis() {
    if (typeof Lenis === 'undefined') {
      console.warn('Lenis not loaded, using native scroll.');
      return;
    }
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    document.querySelectorAll('a[href^="#"]:not([data-mobile-link])').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = anchor.getAttribute('href');
        const target = document.querySelector(targetId);
        if (target) {
          lenis.scrollTo(target, { offset: -60 });
        }
      });
    });
  }
  initLenis();


  /* ===================== 3. CUSTOM CURSOR ===================== */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (!isTouchDevice && cursorDot && cursorRing) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    function animateCursorRing() {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateCursorRing);
    }
    animateCursorRing();

    function updateCursorTargets() {
      const interactiveElements = document.querySelectorAll(
        'a, button, input, textarea, select, .menu-card, .magnetic-btn'
      );
      interactiveElements.forEach((el) => {
        el.removeEventListener('mouseenter', cursorEnter);
        el.removeEventListener('mouseleave', cursorLeave);
        el.addEventListener('mouseenter', cursorEnter);
        el.addEventListener('mouseleave', cursorLeave);
      });
    }

    function cursorEnter() { document.body.classList.add('cursor-hover'); }
    function cursorLeave() { document.body.classList.remove('cursor-hover'); }

    updateCursorTargets();

    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
    });
  }


  /* ===================== 4. NAVBAR ===================== */
  const navbar = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  let lastScrollTop = 0;
  let isScrolling = false;
  const scrollThreshold = 80;

  function handleNavbarScroll() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    if (scrollTop > scrollThreshold) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
    if (scrollTop > lastScrollTop && scrollTop > 200) {
      navbar.classList.add('is-hidden');
    } else {
      navbar.classList.remove('is-hidden');
    }
    lastScrollTop = Math.max(0, scrollTop);
    isScrolling = false;
  }

  window.addEventListener('scroll', () => {
    if (!isScrolling) {
      requestAnimationFrame(handleNavbarScroll);
      isScrolling = true;
    }
  }, { passive: true });

  function toggleMobileMenu() {
    const isOpen = mobileMenu.classList.contains('is-open');
    if (isOpen) { closeMobileMenu(); } else { openMobileMenu(); }
  }

  function openMobileMenu() {
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburgerBtn.classList.add('is-active');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    hamburgerBtn.setAttribute('aria-label', 'Close menu');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
  }

  function closeMobileMenu() {
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburgerBtn.classList.remove('is-active');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    hamburgerBtn.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
  }

  hamburgerBtn.addEventListener('click', toggleMobileMenu);
  mobileLinks.forEach((link) => { 
    link.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);
      if (target) {
        setTimeout(() => {
          if (lenis) lenis.scrollTo(target, { offset: -60 });
          else target.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      }
    }); 
  });

  const mobileBackdrop = mobileMenu.querySelector('.mobile-menu__backdrop');
  if (mobileBackdrop) { mobileBackdrop.addEventListener('click', closeMobileMenu); }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
    }
  });


  /* ===================== 5. GSAP SCROLL ANIMATIONS ===================== */

  function initPageAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      document.querySelectorAll('[data-reveal]').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance
    gsap.set('.hero__logo-wrapper, .hero__title .hero__title-line, .hero__subtitle, .hero__cta, .hero__scroll-indicator', {
      opacity: 0, y: 30,
    });

    const heroTimeline = gsap.timeline({ delay: 0.1 });
    heroTimeline
      .to('.hero__logo-wrapper', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' })
      .to('.hero__title .hero__title-line', { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, '-=0.5')
      .to('.hero__subtitle', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.35')
      .to('.hero__cta', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.3')
      .to('.hero__scroll-indicator', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.3');

    // General reveals
    const revealElements = document.querySelectorAll('[data-reveal]:not(.hero__logo-wrapper):not(.hero__subtitle):not(.hero__cta):not(.hero__scroll-indicator)');
    revealElements.forEach((el) => {
      if (el.closest('.hero__title')) return;
      gsap.fromTo(el, { filter: 'blur(8px)', opacity: 0, y: 40 }, {
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out',
      });
    });

    // Menu cards stagger
    const menuCards = document.querySelectorAll('.menu-card');
    if (menuCards.length > 0) {
      gsap.fromTo(menuCards, { filter: 'blur(8px)', opacity: 0, y: 40 }, {
        scrollTrigger: { trigger: '.menu__grid', start: 'top 85%', toggleActions: 'play none none none' },
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.1, ease: 'power3.out',
      });
    }

    // Parallax
    document.querySelectorAll('[data-parallax-bg]').forEach((bg) => {
      gsap.to(bg, {
        scrollTrigger: { trigger: bg.closest('section') || bg.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1.5 },
        y: '-15%', ease: 'none',
      });
    });

    // Section divider
    document.querySelectorAll('.section-divider__line').forEach((line) => {
      gsap.fromTo(line, { scaleX: 0 }, {
        scrollTrigger: { trigger: line, start: 'top 90%', toggleActions: 'play none none none' },
        scaleX: 1, duration: 1, ease: 'power3.out',
      });
    });

    // Footer reveal
    const footerRevealEls = document.querySelectorAll('.footer [data-reveal]');
    if (footerRevealEls.length > 0) {
      gsap.to(footerRevealEls, {
        scrollTrigger: { trigger: '.footer', start: 'top 85%', toggleActions: 'play none none none' },
        opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out',
      });
    }
  }


  /* ===================== 6. MAGNETIC BUTTON EFFECT ===================== */
  const magneticBtns = document.querySelectorAll('.magnetic-btn');
  if (!isTouchDevice) {
    magneticBtns.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
        btn.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        setTimeout(() => { btn.style.transition = ''; }, 500);
      });
    });
  }


  /* ===================== 7. ORDER MODAL SYSTEM (FIXED SCROLLING) ===================== */
  const orderModal = document.getElementById('order-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalItemLabel = document.getElementById('modal-item-label');
  const modalItemName = document.getElementById('modal-item-name');
  const modalItemPrice = document.getElementById('modal-item-price');
  const orderForm = document.getElementById('order-form');
  const submitBtn = document.getElementById('order-submit');
  const qtyValue = document.getElementById('qty-value');
  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus = document.getElementById('qty-plus');

  let currentQty = 1;

  // Quantity controls
  qtyMinus.addEventListener('click', () => {
    if (currentQty > 1) {
      currentQty--;
      qtyValue.textContent = currentQty;
    }
  });
  qtyPlus.addEventListener('click', () => {
    if (currentQty < 20) {
      currentQty++;
      qtyValue.textContent = currentQty;
    }
  });

  // Open modal from any "Order Now" button on menu cards
  document.querySelectorAll('.menu-card__order-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const itemName = btn.getAttribute('data-item');
      const itemPrice = btn.getAttribute('data-price');

      // Set modal data
      modalItemName.value = itemName;
      modalItemPrice.value = itemPrice;
      modalItemLabel.textContent = `${itemName} — ${itemPrice}`;

      // Reset form
      orderForm.reset();
      currentQty = 1;
      qtyValue.textContent = '1';
      clearAllErrors();
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;

      // Set default radio
      const defaultRadio = orderForm.querySelector('input[name="sugar"][value="With Sugar"]');
      if (defaultRadio) defaultRadio.checked = true;

      // Open modal
      openOrderModal();
    });
  });

  function openOrderModal() {
    orderModal.classList.add('is-open');
    orderModal.setAttribute('aria-hidden', 'false');

    // Allow the modal overlay itself to scroll (critical fix)
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    // Scroll modal container to top
    orderModal.scrollTop = 0;

    if (lenis) lenis.stop();

    // Prevent touch events from propagating to body but allow modal scroll
    orderModal.addEventListener('touchmove', handleModalTouch, { passive: true });
  }

  function closeOrderModal() {
    orderModal.classList.remove('is-open');
    orderModal.setAttribute('aria-hidden', 'true');

    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';

    if (lenis) lenis.start();

    orderModal.removeEventListener('touchmove', handleModalTouch);
  }

  // Allow touch scrolling within the modal
  function handleModalTouch(e) {
    // Allow the event - don't prevent default
    // The modal itself is scrollable via overflow-y: auto in CSS
    e.stopPropagation();
  }

  // Prevent background scroll when scrolling inside modal (wheel events)
  orderModal.addEventListener('wheel', (e) => {
    if (!orderModal.classList.contains('is-open')) return;

    const scrollTop = orderModal.scrollTop;
    const scrollHeight = orderModal.scrollHeight;
    const clientHeight = orderModal.clientHeight;

    // If at the top and trying to scroll up, or at the bottom and trying to scroll down, prevent
    if ((scrollTop <= 0 && e.deltaY < 0) ||
        (scrollTop + clientHeight >= scrollHeight - 1 && e.deltaY > 0)) {
      // Allow - we're at bounds but don't pass to background
    }

    // Always stop propagation to prevent background scroll
    e.stopPropagation();
  }, { passive: true });

  modalCloseBtn.addEventListener('click', closeOrderModal);
  modalBackdrop.addEventListener('click', closeOrderModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && orderModal.classList.contains('is-open')) {
      closeOrderModal();
    }
  });


  /* ===================== 8. FORM VALIDATION & WHATSAPP ===================== */
  const fields = {
    name: {
      input: document.getElementById('order-name'),
      error: document.getElementById('error-name'),
      message: 'Please enter your name',
    },
    contact: {
      input: document.getElementById('order-contact'),
      error: document.getElementById('error-contact'),
      message: 'Please enter your contact number',
    },
    location: {
      input: document.getElementById('order-location'),
      error: document.getElementById('error-location'),
      message: 'Please enter your delivery location',
    },
    flavour: {
      input: document.getElementById('order-flavour'),
      error: document.getElementById('error-flavour'),
      message: 'Please select a flavour',
    },
  };

  function showError(field) {
    if (field.input) field.input.classList.add('is-error');
    field.error.textContent = field.message;
    field.error.classList.add('is-visible');
  }

  function clearError(field) {
    if (field.input) field.input.classList.remove('is-error');
    field.error.textContent = '';
    field.error.classList.remove('is-visible');
  }

  function clearAllErrors() {
    Object.values(fields).forEach((field) => clearError(field));
  }

  // Clear errors on input
  Object.values(fields).forEach((field) => {
    if (field.input) {
      field.input.addEventListener('input', () => {
        if (field.input.value.trim() !== '') clearError(field);
      });
      field.input.addEventListener('change', () => {
        if (field.input.value.trim() !== '') clearError(field);
      });
    }
  });

  function validateForm() {
    let isValid = true;
    Object.values(fields).forEach((field) => {
      if (field.input && field.input.value.trim() === '') {
        showError(field);
        isValid = false;
      } else {
        clearError(field);
      }
    });
    return isValid;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) {
      const firstError = orderForm.querySelector('.is-error');
      if (firstError) {
        firstError.focus();
        // Scroll the error into view within the modal
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (typeof gsap !== 'undefined') {
          gsap.fromTo(firstError, { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
        }
      }
      return;
    }

    const name = fields.name.input.value.trim();
    const contact = fields.contact.input.value.trim();
    const location = fields.location.input.value.trim();
    const flavour = fields.flavour.input.value;
    const sugar = orderForm.querySelector('input[name="sugar"]:checked').value;
    const notes = document.getElementById('order-notes').value.trim();
    const itemName = modalItemName.value;
    const itemPrice = modalItemPrice.value;
    const qty = currentQty;

    // Show loading
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    // Determine dynamic emoji
    let itemEmoji = '☕';
    const lowerName = itemName.toLowerCase();
    if (lowerName.includes('iced') || lowerName.includes('cold') || lowerName.includes('frappe')) {
      itemEmoji = '🥤';
    } else if (lowerName.includes('cake') || lowerName.includes('brownie') || lowerName.includes('cookie')) {
      itemEmoji = '🍰';
    }

    // Build WhatsApp message
    const lines = [
      `✨ *New Order from ${name}* ✨`,
      `------------------------------`,
      `${itemEmoji} *Item:* ${itemName}`,
      `🔢 *Quantity:* ${qty}`,
      `💰 *Price (each):* ${itemPrice}`,
      `🧋 *Flavour:* ${flavour}`,
      `🧊 *Sugar:* ${sugar}`,
    ];

    if (notes) {
      lines.push(`📝 *Notes:* ${notes}`);
    }

    lines.push(
      ``,
      `📍 *Delivery Details*`,
      `------------------------------`,
      `👤 *Name:* ${name}`,
      `📞 *Contact:* ${contact}`,
      `🏠 *Address:* ${location}`
    );

    const message = encodeURIComponent(lines.join('\n'));
    const whatsappURL = `https://wa.me/923218006981?text=${message}`;

    setTimeout(() => {
      window.open(whatsappURL, '_blank');
      setTimeout(() => {
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
        closeOrderModal();
      }, 500);
    }, 1000);
  }

  orderForm.addEventListener('submit', handleSubmit);


  /* ===================== 9. NAVBAR ORDER NOW → SCROLL TO MENU ===================== */
  // The nav "Order Now" and hero CTA now point to #menu, handled by Lenis above


  /* ===================== UTILITY: DEBOUNCE ===================== */
  function debounce(func, wait = 100) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => func.apply(this, args), wait);
    };
  }

  window.addEventListener('resize', debounce(() => {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }, 200));

});
