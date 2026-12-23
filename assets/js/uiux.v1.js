/* RadMoon Studios — UI/UX Page Interactions (uiux.v1.js) */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Scroll progress bar & header elevation */
  const progressFill = document.getElementById('uiProgressFill');
  const header = document.getElementById('uiHeader');

  function handleScroll() {
    const doc = document.documentElement;
    const scrolled = doc.scrollTop || document.body.scrollTop;
    const max = doc.scrollHeight - doc.clientHeight;
    if (progressFill) {
      progressFill.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + '%';
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrolled > 24);
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* 2. Mobile navigation drawer */
  const menuToggle = document.getElementById('uiMenuToggle');
  const mobileDrawer = document.getElementById('uiMobileDrawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('is-open', !expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.classList.remove('is-open');
      });
    });
  }

  /* 3. Scroll reveal observer */
  const revealEls = document.querySelectorAll('.ui-reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  /* 4. Our Works category filter */
  const filterButtons = document.querySelectorAll('#uiWorksFilters .ui-filter-btn');
  const workRows = document.querySelectorAll('#uiWorksList .ui-work-row');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterButtons.forEach(b => b.classList.toggle('is-active', b === btn));
      workRows.forEach(row => {
        const tags = (row.dataset.tags || '').split(/\s+/);
        const show = filter === 'all' || tags.includes(filter);
        row.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* 6. Interactive floating hover preview for Our Works rows */
  const preview = document.getElementById('uiHoverPreview');
  const previewImg = document.getElementById('uiHoverPreviewImg');
  const previewTitle = document.getElementById('uiHoverPreviewTitle');
  const previewTag = document.getElementById('uiHoverPreviewTag');
  const worksList = document.getElementById('uiWorksList');

  if (preview && previewImg && worksList && window.matchMedia('(hover: hover)').matches) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    function animatePreview() {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      preview.style.left = currentX + 'px';
      preview.style.top = currentY + 'px';
      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        rafId = requestAnimationFrame(animatePreview);
      } else {
        rafId = null;
      }
    }

    function computePreviewPos(e) {
      const xPad = 155;
      const desiredX = e.clientX + 175;
      const x = desiredX > window.innerWidth - xPad ? e.clientX - 175 : Math.max(xPad, desiredX);
      const desiredY = e.clientY - 108;
      const y = desiredY < 105 ? Math.min(window.innerHeight - 105, e.clientY + 112) : desiredY;
      return { x, y };
    }

    function movePreview(e) {
      const pos = computePreviewPos(e);
      targetX = pos.x;
      targetY = pos.y;
      if (!rafId) {
        rafId = requestAnimationFrame(animatePreview);
      }
    }

    workRows.forEach(row => {
      row.addEventListener('pointerenter', e => {
        const src = row.dataset.preview;
        if (!src) return;
        previewImg.src = src;
        previewImg.alt = row.dataset.title || '';
        if (previewTitle) previewTitle.textContent = row.dataset.title || '';
        if (previewTag) previewTag.textContent = row.dataset.shortTag || '';

        const pos = computePreviewPos(e);
        currentX = targetX = pos.x;
        currentY = targetY = pos.y;
        preview.style.left = currentX + 'px';
        preview.style.top = currentY + 'px';
        preview.classList.add('is-visible');
      });

      row.addEventListener('pointermove', movePreview);

      row.addEventListener('pointerleave', () => {
        preview.classList.remove('is-visible');
      });
    });

    worksList.addEventListener('pointerleave', () => {
      preview.classList.remove('is-visible');
    });
  }

  /* 7. Ensure hero background video plays reliably */
  const heroVideo = document.getElementById('uiHeroVideo');
  if (heroVideo && !reduceMotion) {
    heroVideo.muted = true;
    heroVideo.playsInline = true;
    const playPromise = heroVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        const resume = () => {
          heroVideo.play().catch(() => {});
          window.removeEventListener('pointerdown', resume);
          window.removeEventListener('scroll', resume);
        };
        window.addEventListener('pointerdown', resume, { once: true, passive: true });
        window.addEventListener('scroll', resume, { once: true, passive: true });
      });
    }
  }
})();
