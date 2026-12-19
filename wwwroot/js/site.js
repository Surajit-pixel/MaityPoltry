(function () {
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      mainNav.classList.toggle('open');
    });
  }

  document.querySelectorAll('[data-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const group = btn.closest('.navgroup');
      if (!group) return;

      if (window.innerWidth <= 760) {
        group.classList.toggle('expanded');
      } else {
        document.querySelectorAll('.navgroup').forEach(function (g) {
          g.classList.toggle('expanded', g === group && !g.classList.contains('expanded'));
        });
      }
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.navgroup')) {
      document.querySelectorAll('.navgroup.expanded').forEach(function (g) {
        g.classList.remove('expanded');
      });
    }
  });

  // Sticky Header Scroll State
  function updateScrollState() {
    document.body.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  // Redirect legacy hash URLs (e.g. /#about-glance) to MVC routes
  const hashRoutes = {
    '#home': '/',
    '#about-glance': '/about-glance',
    '#purpose': '/purpose',
    '#leadership': '/leadership',
    '#maity-poultries': '/maity-poultries',
    '#sakrail': '/sakrail',
    '#maity-feed': '/maity-feed',
    '#egg': '/egg',
    '#biofertilizer': '/biofertilizer',
    '#packaging': '/packaging',
    '#animal-feed': '/animal-feed',
    '#gotary': '/gotary',
    '#maity-egg-brand': '/maity-egg-brand',
    '#subriddhi': '/subriddhi',
    '#infrastructure': '/infrastructure',
    '#contact': '/contact'
  };

  if (window.location.pathname === '/' && window.location.hash && hashRoutes[window.location.hash]) {
    window.location.replace(hashRoutes[window.location.hash]);
    return;
  }

  // Scroll-Reveal Choreography for "Our Group at a Glance" (replays slowly every time)
  const glanceSection = document.querySelector('[data-glance-reveal]');
  if (glanceSection) {
    glanceSection.classList.add('glance-anim-ready');

    if ('IntersectionObserver' in window) {
      const glanceObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.intersectionRatio >= 0.15) {
              glanceSection.classList.add('is-visible');
            } else if (entry.intersectionRatio === 0) {
              glanceSection.classList.remove('is-visible');
            }
          });
        },
        { threshold: [0, 0.15] }
      );
      glanceObserver.observe(glanceSection);
    } else {
      glanceSection.classList.add('is-visible');
    }
  }

  // Scroll-Reveal Animations (AOS-style via IntersectionObserver)
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  if (revealEls.length) {
    const revealElement = function (el) {
      const delay = parseInt(el.dataset.delay || '0', 10);
      if (delay > 0) {
        el.style.transitionDelay = delay + 'ms';
      }
      el.classList.add('revealed');
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              revealElement(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );

      revealEls.forEach(function (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          revealElement(el);
        } else {
          observer.observe(el);
        }
      });
    } else {
      revealEls.forEach(revealElement);
    }
  }

  // Animated Stat Counters (visibly counts up smoothly every time scrolled into view)
  const counters = [...document.querySelectorAll('[data-count]')];
  if (counters.length) {
    const rafMap = new WeakMap();

    const formatCount = function (val, el) {
      return el.dataset.format === 'indian' ? val.toLocaleString('en-IN') : String(val);
    };

    const resetCounter = function (el) {
      const existingRaf = rafMap.get(el);
      if (existingRaf) {
        cancelAnimationFrame(existingRaf);
        rafMap.delete(el);
      }
      const suffix = el.dataset.suffix || '';
      el.dataset.counted = 'false';
      el.textContent = formatCount(0, el) + suffix;
    };

    const animateCounter = function (el) {
      if (el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';

      const target = parseInt(el.dataset.count || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 2200;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 2);
        const val = Math.round(eased * target);
        el.textContent = formatCount(val, el) + suffix;
        if (progress < 1) {
          rafMap.set(el, requestAnimationFrame(tick));
        } else {
          el.textContent = formatCount(target, el) + suffix;
          rafMap.delete(el);
        }
      }

      rafMap.set(el, requestAnimationFrame(tick));
    };

    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
            } else {
              resetCounter(entry.target);
            }
          });
        },
        { threshold: 0.05 }
      );
      counters.forEach(function (c) {
        counterObserver.observe(c);
      });
    } else {
      counters.forEach(function (c) {
        const target = parseInt(c.dataset.count || '0', 10);
        const suffix = c.dataset.suffix || '';
        c.textContent = formatCount(target, c) + suffix;
      });
    }
  }

  // Hero Horizontal Sliding Carousel
  const slider = document.querySelector('[data-hero-slider]');
  if (slider) {
    const track = slider.querySelector('[data-hero-track]');
    const slides = [...slider.querySelectorAll('.hero-slide')];
    const dots = [...slider.querySelectorAll('.hero-dot')];
    const prevBtn = slider.querySelector('[data-hero-prev]');
    const nextBtn = slider.querySelector('[data-hero-next]');
    let current = 0;
    let timerId = null;

    function goToSlide(index) {
      if (!slides.length || !track) return;
      current = (index + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + current * 100 + '%)';
      slides.forEach(function (s, idx) {
        s.classList.toggle('is-active', idx === current);
      });
      dots.forEach(function (d, idx) {
        d.classList.toggle('active', idx === current);
        d.setAttribute('aria-pressed', idx === current ? 'true' : 'false');
      });
    }

    function startAutoplay() {
      if (timerId || slides.length < 2) return;
      timerId = window.setInterval(function () {
        goToSlide(current + 1);
      }, 4500);
    }

    function stopAutoplay() {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stopAutoplay();
        goToSlide(current - 1);
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stopAutoplay();
        goToSlide(current + 1);
        startAutoplay();
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        stopAutoplay();
        goToSlide(idx);
        startAutoplay();
      });
    });

    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', startAutoplay);
    goToSlide(0);
    startAutoplay();
  }

  // Brand & Retail Partner Logo Carousel
  const logoCarousel = document.querySelector('[data-logo-carousel]');
  if (logoCarousel) {
    const track = logoCarousel.querySelector('[data-logo-track]');
    const cards = track ? [...track.querySelectorAll('.logo-slide-card')] : [];
    const prevLogoBtn = logoCarousel.querySelector('[data-logo-prev]');
    const nextLogoBtn = logoCarousel.querySelector('[data-logo-next]');
    const dotsWrap = document.querySelector('[data-logo-dots]');
    let logoIndex = 0;
    let logoTimer = null;

    function getVisibleCount() {
      if (window.innerWidth <= 560) return 1;
      if (window.innerWidth <= 860) return 2;
      if (window.innerWidth <= 1080) return 3;
      return 5;
    }

    function getMaxIndex() {
      return Math.max(0, cards.length - getVisibleCount());
    }

    function renderDots() {
      if (!dotsWrap) return;
      const total = getMaxIndex() + 1;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'logo-carousel-dot' + (i === logoIndex ? ' active' : '');
        dot.setAttribute('aria-label', 'Brand group ' + (i + 1));
        dot.addEventListener('click', function () {
          stopLogoAuto();
          goToLogo(i);
          startLogoAuto();
        });
        frag.appendChild(dot);
      }
      dotsWrap.replaceChildren(frag);
    }

    function goToLogo(idx) {
      if (!track || !cards.length) return;
      const maxIdx = getMaxIndex();
      if (idx > maxIdx) logoIndex = 0;
      else if (idx < 0) logoIndex = maxIdx;
      else logoIndex = idx;

      const cardRect = cards[0].getBoundingClientRect();
      const gap = 22;
      const offset = logoIndex * (cardRect.width + gap);
      track.style.transform = 'translateX(-' + offset + 'px)';

      if (dotsWrap) {
        dotsWrap.querySelectorAll('.logo-carousel-dot').forEach(function (d, i) {
          d.classList.toggle('active', i === logoIndex);
        });
      }
    }

    function startLogoAuto() {
      if (logoTimer || getMaxIndex() === 0) return;
      logoTimer = window.setInterval(function () {
        goToLogo(logoIndex + 1);
      }, 3500);
    }

    function stopLogoAuto() {
      if (logoTimer) {
        window.clearInterval(logoTimer);
        logoTimer = null;
      }
    }

    if (prevLogoBtn) {
      prevLogoBtn.addEventListener('click', function () {
        stopLogoAuto();
        goToLogo(logoIndex - 1);
        startLogoAuto();
      });
    }

    if (nextLogoBtn) {
      nextLogoBtn.addEventListener('click', function () {
        stopLogoAuto();
        goToLogo(logoIndex + 1);
        startLogoAuto();
      });
    }

    logoCarousel.addEventListener('mouseenter', stopLogoAuto);
    logoCarousel.addEventListener('mouseleave', startLogoAuto);
    window.addEventListener('resize', function () {
      renderDots();
      goToLogo(Math.min(logoIndex, getMaxIndex()));
    });

    renderDots();
    goToLogo(0);
    startLogoAuto();
  }

  // Gallery Filter Tabs & Lightbox
  const filterBtns = document.querySelectorAll('[data-gallery-filter]');
  const galleryItems = document.querySelectorAll('[data-gallery-category]');

  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.dataset.galleryFilter;
        filterBtns.forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        galleryItems.forEach(function (item) {
          const cats = (item.dataset.galleryCategory || '').split(/\s+/);
          const visible = filter === 'all' || cats.includes(filter);
          item.classList.toggle('hidden', !visible);
          item.classList.remove('is-filtering');
          if (visible) {
            void item.offsetWidth;
            item.classList.add('is-filtering');
          }
        });
      });
    });
  }

  const lightbox = document.getElementById('galleryLightbox');
  if (lightbox) {
    const lbImg = document.getElementById('lightboxImg');
    const lbCaption = document.getElementById('lightboxCaption');
    const closeBtn = lightbox.querySelector('[data-lightbox-close]');

    function closeLightbox() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
    }

    galleryItems.forEach(function (item) {
      item.addEventListener('click', function () {
        const img = item.querySelector('img');
        const cap = item.querySelector('.gallery-caption');
        if (!img || !lbImg || !lbCaption) return;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCaption.textContent = cap ? cap.textContent : img.alt;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  }

  // Product & Brand Sub-Navigation Tabs
  function bindTabPanel(tabSelector, panelId, dataMap, dataKey) {
    const buttons = document.querySelectorAll(tabSelector);
    const panel = document.getElementById(panelId);
    if (!buttons.length || !panel) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (x) {
          x.classList.toggle('selected', x === btn);
        });
        const entry = dataMap[btn.dataset[dataKey]];
        if (!entry) return;

        const heading = document.createElement('h3');
        heading.textContent = entry[0];
        const para = document.createElement('p');
        para.textContent = entry[1];
        panel.replaceChildren(heading, para);
      });
    });
  }

  const feedInfo = {
    starter: [
      'Early Chick Starter',
      'A starter-stage feed category for young chicks. Add the approved feed specification, feeding guide and guaranteed analysis here.'
    ],
    grower: [
      'Growerplus',
      'A grower-stage feed category intended for the next phase of poultry development. Add the approved specification and feeding guide here.'
    ],
    developer: [
      'Advanced Developer',
      'A developer-stage feed category. Add the approved nutrient profile, feeding instructions and guaranteed analysis here.'
    ],
    prelay: [
      'Pre-Lay Advance',
      'A pre-lay feed category for the transition towards production. Add the approved specification and feeding guide here.'
    ]
  };

  const eggInfo = {
    vita: [
      'Vita Plus',
      'A value-added egg range. Add approved product claims, nutritional information, pack sizes and availability details before publishing.'
    ],
    vitarich: [
      'Vita Rich Plus',
      'A differentiated egg range. Add approved nutritional claims, product specifications and pack information here.'
    ],
    quail: [
      'Quail Egg',
      'A smaller-format egg option for customers seeking variety. Add pack sizes and availability here.'
    ],
    brown: [
      'Brown Egg',
      'Brown-shelled eggs for customers who prefer this variety. Add verified sourcing and pack details here.'
    ]
  };

  bindTabPanel('[data-feed]', 'feedPanel', feedInfo, 'feed');
  bindTabPanel('[data-egg]', 'eggPanel', eggInfo, 'egg');
})();
