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
window.randStart = function (key, n) {
  var r = Math.floor(Math.random() * n),
    last = -1;
  try {
    last = parseInt(localStorage.getItem('rs_' + key), 10);
  } catch (e) {}
  if (n > 1 && r === last) r = (r + 1 + Math.floor(Math.random() * (n - 1))) % n;
  try {
    localStorage.setItem('rs_' + key, String(r));
  } catch (e) {}
  return r;
};
(() => {
  const track = document.querySelector('.review-track');
  const cards = Array.from(track.children);
  const controls = document.querySelector('.review-controls');
  const dialog = document.querySelector('.rc-modal');

  function move(step) {
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    const index = Math.round(track.scrollLeft / stride);
    const next = (index + step + cards.length) % cards.length;
    track.scrollTo({ left: next * stride });
  }

  controls.hidden = false;
  controls.firstElementChild.addEventListener('click', () => move(-1));
  controls.lastElementChild.addEventListener('click', () => move(1));
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }
  });

  const measure = () => {
    for (const card of cards) {
      const text = card.querySelector('.rc-text');
      card.querySelector('button').hidden = text.scrollHeight <= text.clientHeight + 1;
    }
  };
  for (const card of cards) {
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
  track.classList.add('ready');
  measure();
  document.fonts.ready.then(measure);
  new ResizeObserver(measure).observe(track);
  const start = 1 + window.randStart('reviews', cards.length - 2);
  track.scrollTo({ left: start * (cards[1].offsetLeft - cards[0].offsetLeft), behavior: 'instant' });
})();


// Hero reels: keep only the current clip attached to a decoder.
(function () {
  const gallery = document.querySelector('.hero-video-gallery');
  const track = gallery.querySelector('.hero-video-track');
  const cards = Array.from(track.children);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const network = navigator.connection;
  let active = window.randStart('hero', cards.length);
  let visible = false;
  let ready = document.readyState === 'complete';
  let timer;

  const video = document.createElement('video');
  video.muted = video.defaultMuted = video.loop = video.playsInline = true;
  video.disablePictureInPicture = true;
  video.disableRemotePlayback = true;
  video.preload = 'none';
  video.addEventListener('playing', () => { video.style.opacity = '1'; });

  function syncPlayback() {
    clearTimeout(timer);
    const limited = network?.saveData || ['slow-2g', '2g', '3g'].includes(network?.effectiveType);
    const play = ready && visible && !document.hidden && !reduced.matches && !limited;
    if (video.parentElement && (!play || video.parentElement !== cards[active])) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
    if (!play || video.parentElement) return;
    // Skip intermediate cards when several swipes follow one another.
    timer = setTimeout(() => {
      const card = cards[active];
      video.style.opacity = '0';
      card.append(video);
      video.src = card.dataset.src;
      video.play().catch(() => {});
    }, 350);
  }

  function move(step) {
    const n = cards.length;
    active = (active + step + n) % n;
    cards.forEach((card, i) => {
      let offset = i - active;
      if (offset > n / 2) offset -= n;
      if (offset < -n / 2) offset += n;
      const depth = Math.abs(offset);
      const scale = depth === 0 ? 1 : depth === 1 ? .82 : .68;
      card.dataset.depth = depth;
      card.style.opacity = depth <= 3 ? 1 : 0;
      card.style.zIndex = 100 - depth;
      card.style.transform = `translate3d(${offset * 58 - 50}%, -50%, ${Math.max(-620, -depth * 210)}px) rotateY(${offset * -24}deg) scale(${scale})`;
    });
    syncPlayback();
  }

  let drag;
  track.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX };
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    drag = null;
    if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
  });
  track.addEventListener('pointercancel', () => { drag = null; });
  let lastWheel = -Infinity;
  track.addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (e.timeStamp - lastWheel > 400) move(Math.sign(e.deltaX));
    lastWheel = e.timeStamp;
  }, { passive: false });
  gallery.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    move(e.key === 'ArrowRight' ? 1 : -1);
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .2;
    syncPlayback();
  }, { threshold: .2 }).observe(gallery);
  window.addEventListener('load', () => { ready = true; syncPlayback(); }, { once: true });
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', syncPlayback);
  network?.addEventListener('change', syncPlayback);
  move(0);
  requestAnimationFrame(() => track.classList.add('ready'));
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
