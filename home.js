(function () {
  const orders = document.querySelectorAll('.contact-order');
  function close(o) {
    o.querySelector('.contact-order-button').classList.remove('active');
    o.querySelector('.contact-order-socials').classList.remove('active');
    o.querySelector('.contact-order-button').setAttribute('aria-expanded', 'false');
    o.querySelector('.contact-order-socials').setAttribute('aria-hidden', 'true');
  }
  orders.forEach((o) => {
    const b = o.querySelector('.contact-order-button'),
      r = o.querySelector('.contact-order-socials');
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !r.classList.contains('active');
      orders.forEach(close);
      if (open) {
        b.classList.add('active');
        r.classList.add('active');
        b.setAttribute('aria-expanded', 'true');
        r.setAttribute('aria-hidden', 'false');
      }
    });
    o.addEventListener('click', (e) => e.stopPropagation());
  });
  document.addEventListener('click', () => orders.forEach(close));
})();

const logos = document.querySelector('.logos-set');
for (let i = 1; i < 6; i++) {
  const copy = logos.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  logos.parentElement.append(copy);
}

(function () {
  document.documentElement.classList.add('reveal-js');
  const cs = document.querySelectorAll('.music-cards .music-card');
  if (!('IntersectionObserver' in window)) {
    cs.forEach((c) => c.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.15 },
  );
  cs.forEach((c) => io.observe(c));
})();

document
  .querySelectorAll('.studio h2, .studio-sub, .rc-heading')
  .forEach((el) => el.classList.add('appear'));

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
(function () {
  function initCF(box) {
    const gap = 'var(--review-gap)';
    var track = box.querySelector('.cf-track'),
      items = [].slice.call(track.children),
      n = items.length,
      active = window.randStart(
        'cf-' + (box.id || [].indexOf.call(document.querySelectorAll('.cf'), box)),
        items.length,
      ),
      down = false,
      sx = 0,
      dx = 0,
      moved = false;
    function render() {
      items.forEach(function (it, i) {
        var d = i - active;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        it.dataset.position = d;
        it.classList.toggle('is-active', d === 0);
        it.style.setProperty('--cf-x', 'calc(' + d + ' * ' + gap + ')');
        it.style.setProperty('--cf-z', Math.max(-700, -Math.abs(d) * 200) + 'px');
        it.style.setProperty('--cf-r', Math.max(-52, Math.min(52, d * -24)) + 'deg');
        it.style.setProperty(
          '--cf-s',
          d === 0 ? '1' : Math.abs(d) === 1 ? '.84' : Math.abs(d) === 2 ? '.7' : '.58',
        );
        it.style.setProperty('--cf-o', Math.abs(d) > 3 ? '0' : '1');
        it.style.setProperty('--cf-zi', String(100 - Math.abs(d)));
        it.style.pointerEvents = Math.abs(d) > 3 ? 'none' : '';
      });
    }
    function go(k) {
      active = (((active + k) % n) + n) % n;
      render();
    }
    items.forEach(function (it, i) {
      it.addEventListener(
        'click',
        function (e) {
          if (moved) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          if (i === active) return;
          e.preventDefault();
          e.stopPropagation();
          active = i;
          render();
        },
        true,
      );
    });
    track.addEventListener('pointerdown', function (e) {
      down = true;
      sx = e.clientX;
      dx = 0;
      moved = false;
    });
    track.addEventListener('pointermove', function (e) {
      if (down) {
        dx = e.clientX - sx;
        if (Math.abs(dx) > 8) moved = true;
      }
    });
    function end() {
      if (!down) return;
      down = false;
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
      setTimeout(function () {
        moved = false;
      }, 60);
    }
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    track.addEventListener('pointerleave', end);
    var wl = 0,
      wacc = 0;
    box.addEventListener(
      'wheel',
      function (e) {
        var ax = Math.abs(e.deltaX),
          ay = Math.abs(e.deltaY);
        if (ax < 2 || ax <= ay || e.ctrlKey) return;
        e.preventDefault();
        var now = Date.now();
        wacc += ax > ay ? e.deltaX : e.deltaY;
        if (now - wl < 380) {
          wacc = 0;
          return;
        }
        if (Math.abs(wacc) >= 20) {
          go(wacc > 0 ? 1 : -1);
          wl = now;
          wacc = 0;
        }
      },
      { passive: false },
    );
    track.style.touchAction = 'pan-y';
    render();
  }

  document.querySelectorAll('.cf').forEach(initCF);
})();
(function () {
  var cards = [].slice.call(document.querySelectorAll('.cf-reviews .rc-card'));
  var dlg = document.createElement('div');
  dlg.className = 'rc-modal';
  dlg.innerHTML =
    '<div class="rc-modal-box"><button type="button" class="rc-modal-close" aria-label="Закрыть">×</button><div class="rc-modal-name"></div><div class="rc-modal-text"></div></div>';
  document.body.appendChild(dlg);
  function close() {
    dlg.classList.remove('open');
    document.body.style.overflow = '';
  }
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.classList.contains('rc-modal-close')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
  cards.forEach(function (c) {
    var t = c.querySelector('.rc-text');
    if (!t) return;
    function check() {
      var more = c.querySelector('.rc-more');
      if (t.scrollHeight <= t.clientHeight + 2) {
        more?.remove();
        return;
      }
      if (!more) {
        more = document.createElement('button');
        more.type = 'button';
        more.className = 'rc-more';
        more.textContent = 'Читать полностью';
        t.insertAdjacentElement('afterend', more);
        more.addEventListener('click', function (e) {
          e.stopPropagation();
          dlg.querySelector('.rc-modal-name').textContent = c
            .querySelector('.rc-name')
            .textContent.trim();
          dlg.querySelector('.rc-modal-text').innerHTML = t.innerHTML;
          dlg.classList.add('open');
          document.body.style.overflow = 'hidden';
        });
      }
    }
    check();
    window.addEventListener('load', check);
    window.addEventListener('resize', check);
  });
})();
