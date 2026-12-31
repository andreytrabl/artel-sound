function loadYandexMetrika() {
  if (window.__artelMetrikaLoaded) return;
  window.__artelMetrikaLoaded = true;
  (function (m, e, t, r, i, k, a) {
    m[i] =
      m[i] ||
      function () {
        (m[i].a = m[i].a || []).push(arguments);
      };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) {
      if (document.scripts[j].src === r) return;
    }
    k = e.createElement(t);
    a = e.getElementsByTagName(t)[0];
    k.async = 1;
    k.src = r;
    a.parentNode.insertBefore(k, a);
  })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=109056207', 'ym');
  ym(109056207, 'init', {
    ssr: true,
    webvisor: true,
    clickmap: true,
    ecommerce: 'dataLayer',
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true,
  });
}

const banner = document.getElementById('cookieBanner');
function showBanner(visible) {
  banner.style.display = visible ? 'flex' : 'none';
}
let accepted = false;
try {
  accepted = localStorage.getItem('cookieConsent') === 'true';
} catch {}
if (accepted) loadYandexMetrika();
else showBanner(true);
banner.querySelector('button').addEventListener('click', () => {
  try {
    localStorage.setItem('cookieConsent', 'true');
  } catch {}
  showBanner(false);
  loadYandexMetrika();
});
(() => {
  const dialog = document.querySelector('.rc-modal');
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  const reviews = document.querySelectorAll('.rc-card');
  for (const card of reviews) {
    const text = card.querySelector('.rc-text');
    const name = card.querySelector('.rc-name').textContent.trim();
    const more = document.createElement('button');
    more.type = 'button';
    more.textContent = 'Читать полностью';
    more.setAttribute('aria-label', 'Читать полностью — ' + name);
    more.addEventListener('click', () => {
      dialog.querySelector('h3').textContent = name;
      dialog.querySelector('.review-body').replaceChildren(text.cloneNode(true));
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    text.after(more);
  }
  function measure() {
    for (const card of reviews) {
      const text = card.querySelector('.rc-text');
      card.querySelector('button').hidden = text.scrollHeight <= text.clientHeight + 1;
    }
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const rail of document.querySelectorAll('.rail')) {
    const cards = Array.from(rail.children);
    const controls = rail.nextElementSibling;
    const [prev, toggle, next] = controls.children;
    controls.hidden = false;
    rail.classList.add('ready');
    const isReview = rail.closest('#reviews');
    let position = isReview ? Math.floor(Math.random() * cards.length) : 0;
    let stride, inset, gapSize, frame, last, motion, drag;
    let visible = false, hover = false, paused = reduced.matches, holdUntil = 0;

    // Wrap each card only once it has fully left the viewport.
    function draw() {
      cards.forEach((card, i) => {
        const shift = Math.floor((i - position + 1 + (inset - gapSize) / stride) / cards.length) * cards.length;
        card.style.transform = 'translateX(' + (inset - (position + shift) * stride) + 'px)';
      });
    }
    function layout() {
      gapSize = parseFloat(getComputedStyle(rail).columnGap);
      stride = cards[0].getBoundingClientRect().width + gapSize;
      const slots = Math.max(1, Math.floor((rail.clientWidth + .1) / stride));
      inset = (rail.clientWidth - slots * stride + gapSize) / 2;
      draw();
      if (isReview) measure();
    }
    layout();
    new ResizeObserver(layout).observe(rail);

    function tick(now) {
      frame = 0;
      if (!visible || drag || dialog.open) return;
      if (motion) {
        const t = Math.min(1, (now - motion.start) / 330);
        position = motion.from + (motion.to - motion.from) * (1 - (1 - t) ** 3);
        if (t === 1) motion = null;
      } else {
        if (paused || hover || rail.querySelector(':focus-visible')) return;
        if (now > holdUntil) position += Math.min(50, now - last) / (isReview ? 19000 : 11500);
      }
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    }
    function resume() {
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    }).observe(rail);
    function go(to) {
      holdUntil = performance.now() + 2400;
      if (reduced.matches) {
        position = to;
        motion = null;
        draw();
      } else {
        motion = { from: position, to, start: performance.now() };
        resume();
      }
    }
    function step(direction) { go(Math.round(motion?.to ?? position) + direction); }
    prev.onclick = () => step(-1);
    next.onclick = () => step(1);
    function setPaused(value) {
      paused = value;
      toggle.setAttribute('aria-label', value ? 'Запустить прокрутку' : 'Приостановить прокрутку');
      toggle.querySelector('path').setAttribute('d', value ? 'M6 4v16l13-8Z' : 'M8 5v14M16 5v14');
      resume();
    }
    setPaused(paused);
    toggle.onclick = () => setPaused(!paused);
    reduced.addEventListener('change', () => setPaused(reduced.matches));
    dialog.addEventListener('close', resume);
    rail.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; });
    rail.addEventListener('pointerleave', () => { hover = false; resume(); });
    rail.addEventListener('focusin', e => {
      if (!e.target.matches(':focus-visible')) return;
      motion = null;
      position = cards.indexOf(e.target.closest('article'));
      draw();
    });
    rail.addEventListener('focusout', resume);
    rail.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const direction = e.key === 'ArrowRight' ? 1 : -1;
      const targets = Array.from(rail.querySelectorAll('a, button:not([hidden])'));
      const index = targets.indexOf(e.target);
      targets[(index + direction + targets.length) % targets.length]?.focus({ preventScroll: true });
    });
    rail.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || e.pointerType === 'mouse') return;
      motion = null;
      drag = { x: e.clientX, start: position };
    });
    rail.addEventListener('pointermove', e => {
      if (!drag || !e.isPrimary) return;
      const dx = drag.x - e.clientX;
      if (!drag.moved && Math.abs(dx) < 8) return;
      drag.moved = true;
      rail.setPointerCapture(e.pointerId);
      position = drag.start + dx / stride;
      draw();
    });
    function end(e) {
      if (!drag || !e.isPrimary) return;
      const { moved, start } = drag;
      drag = null;
      if (moved) go(Math.round(start) + Math.sign(position - start) * Math.floor(Math.abs(position - start) + .8));
      resume();
    }
    rail.addEventListener('pointerup', end);
    rail.addEventListener('pointercancel', end);
  }
  document.fonts.ready.then(measure);
})();

(() => {
  const wall = document.querySelector('.release-wall');
  if (!wall) return;

  const links = Array.from(wall.children);
  const count = Math.floor(links.length / 3);
  const shared = links.filter(link => link.pathname.startsWith('/album/12970024/'));

  for (let i = links.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [links[i], links[j]] = [links[j], links[i]];
  }

  // Offset the shared artwork in the two rows moving at the same speed.
  if (shared.length === 2) {
    const column = Math.floor(Math.random() * count);
    shared.forEach((link, row) => {
      const i = links.indexOf(link);
      const j = row === 0 ? column : links.length - count + (column + 3) % count;
      [links[i], links[j]] = [links[j], links[i]];
    });
  }

  for (const items of [links.slice(0, count), links.slice(count, -count), links.slice(-count)]) {
    const row = document.createElement('div');
    row.className = 'release-row';
    const group = document.createElement('div');
    group.className = 'release-group';
    group.append(...items);
    const repeat = group.cloneNode(true);
    repeat.setAttribute('aria-hidden', 'true');
    repeat.querySelectorAll('a').forEach(link => link.tabIndex = -1);
    row.append(group, repeat);
    wall.append(row);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      wall.classList.toggle('offscreen', !entry.isIntersecting);
      if (entry.isIntersecting) {
        wall.querySelectorAll('img[loading="lazy"]').forEach(img => img.loading = 'eager');
      }
    }, { rootMargin: '250px' });
    observer.observe(wall);
  }
})();
