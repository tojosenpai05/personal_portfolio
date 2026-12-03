/* Nav: border on scroll, mobile toggle */
(function () {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const toggle = nav.querySelector('.nav-toggle');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
})();

/* Scroll reveal. CSS only hides .reveal under html.js, so content stays visible if this file fails to load. */
document.documentElement.classList.add('js');
(function () {
  const els = document.querySelectorAll('.reveal, .wipe');
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('visible')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => io.observe(el));
})();

/* Toast */
function showToast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2400);
}

/* mailto: does nothing for visitors with no mail app set up, so also copy the address. */
document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
  el.addEventListener('click', () => {
    const email = el.href.slice(7).split('?')[0];
    navigator.clipboard?.writeText(email).then(() => showToast(`Email copied: ${email}`)).catch(() => {});
  });
});

/* Lightbox for case-study images */
(function () {
  const box = document.getElementById('lightbox');
  if (!box) return;
  const img = box.querySelector('img');
  const close = () => box.classList.remove('open');
  document.querySelectorAll('[data-lightbox]').forEach(el => {
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', () => { img.src = el.currentSrc || el.src; img.alt = el.alt; box.classList.add('open'); });
  });
  box.addEventListener('click', e => { if (e.target !== img) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

/* Media protection: blocks right-click "Save image", drag-out and long-press save on photos and videos,
   and hides video download / picture-in-picture / casting. A screenshot can't be prevented by any website,
   which is why every photo and clip also carries a visible watermark. */
(function () {
  const isMedia = el => el instanceof Element && el.closest('img, video, picture, svg, .snap, .ch-media, .cs-banner, .panel, #lightbox');
  document.addEventListener('contextmenu', e => { if (isMedia(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (isMedia(e.target)) e.preventDefault(); });
  document.querySelectorAll('video').forEach(v => {
    v.setAttribute('controlslist', 'nodownload noplaybackrate noremoteplayback');
    v.setAttribute('disablepictureinpicture', '');
    v.disablePictureInPicture = true;
    v.disableRemotePlayback = true;
  });
  document.querySelectorAll('img').forEach(img => img.setAttribute('draggable', 'false'));
})();
