const background = document.querySelector('.site-hero-video');
const connection = navigator.connection;
if (
  background &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !connection?.saveData &&
  !['slow-2g', '2g', '3g'].includes(connection?.effectiveType)
) {
  const start = () => {
    background.src = 'hero.mp4';
    background.play().catch(() => {});
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
const burger = document.querySelector('.burger');
const nav = document.querySelector('.header nav');
burger?.addEventListener('click', () => nav.classList.toggle('active'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) nav.classList.remove('active');
});
