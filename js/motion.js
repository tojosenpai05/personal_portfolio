/* Site-wide motion. Each block only runs if its elements exist; the page is complete without it. */
(function () {
  /* Live Kuching clock */
  const clocks = document.querySelectorAll('.clock[data-tz]');
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kuching' });
    const tick = () => clocks.forEach(c => { c.textContent = fmt.format(new Date()); });
    tick();
    setInterval(tick, 15000);
  }

  /* Demo loops only play while on screen (saves battery and data) */
  const vids = document.querySelectorAll('video[data-autoplay]');
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
    }), { threshold: 0.25 });
    vids.forEach(v => vio.observe(v));
  }

  /* Decorative background layer: a few shapes + an oscilloscope trace per content section.
     Positions are picked from fixed recipes by section index, so the page looks the same on every load. */
  const RECIPES = [
    [['ring', 78, -8], ['cross', 8, 14], ['dots', -4, 62]],
    [['disc', 88, 70], ['square', 4, 10], ['cross', 92, 8]],
    [['dots', 82, 6], ['ring', -10, 55], ['cross', 46, 90]],
    [['square', 86, 58], ['disc', 6, 80], ['dots', 60, -6]],
  ];
  const WAVES = [
    'M0 36 C50 6 100 6 150 36 S250 66 300 36 S400 6 450 36 S550 66 600 36 S700 6 750 36 S850 66 900 36 S1000 6 1050 36 S1150 66 1200 36',
    'M0 54 H140 V18 H260 V54 H400 V18 H520 V54 H660 V18 H780 V54 H920 V18 H1040 V54 H1200',
    'M0 40 H380 L410 40 L425 8 L445 68 L465 22 L480 40 H760 L790 40 L805 8 L825 68 L845 22 L860 40 H1200',
  ];
  const decoSections = document.querySelectorAll('main > section.section, main > .people-teaser, main > .people-strips, .cs-body, main > .chapters > .chapters-head');
  decoSections.forEach((sec, i) => {
    sec.classList.add('has-deco');
    RECIPES[i % RECIPES.length].forEach(([kind, x, y], k) => {
      const d = document.createElement('span');
      d.className = `deco deco-${kind}`;
      d.style.left = x + '%'; d.style.top = y + '%';
      d.dataset.speed = String((k % 2 ? -1 : 1) * (0.15 + 0.1 * k));
      d.setAttribute('aria-hidden', 'true');
      sec.appendChild(d);
    });
    if (i % 2 === 0) {
      sec.insertAdjacentHTML('beforeend', `<svg class="wave" viewBox="0 0 1200 72" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${WAVES[(i / 2) % WAVES.length]}"/></svg>`);
    }
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) return;

  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);
  document.documentElement.classList.add('gsap');

  /* Shapes drift at different speeds (parallax) and rings/squares slowly turn */
  gsap.utils.toArray('.deco').forEach(d => {
    const sp = parseFloat(d.dataset.speed) || 0.2;
    const spin = d.classList.contains('deco-ring') || d.classList.contains('deco-square') || d.classList.contains('deco-cross');
    gsap.to(d, { yPercent: sp * -160, rotation: spin ? sp * 180 : 0, ease: 'none',
      scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Oscilloscope traces draw across as their section scrolls in */
  gsap.utils.toArray('.wave path').forEach(p => {
    gsap.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: p.closest('.has-deco'), start: 'top 90%', end: 'top 20%', scrub: true } });
  });

  /* Numbers count up from zero, keeping their prefix/suffix ("RM1,000", "~50ms", "26 / 34") */
  document.querySelectorAll('.ch-stats b, .trophies b, .cs-metric-val, .cs-deliverable-val').forEach(el => {
    const m = el.textContent.match(/^(\D*?)(\d[\d,]*\.?\d*)(.*)$/s);
    if (!m) return;
    const [, pre, num, post] = m;
    const target = parseFloat(num.replace(/,/g, ''));
    const decimals = (num.split('.')[1] || '').length;
    const commas = num.includes(',');
    const fmt = v => {
      let s = v.toFixed(decimals);
      if (commas) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      return pre + s + post;
    };
    const o = { v: 0 };
    el.textContent = fmt(0);
    gsap.to(o, { v: target, duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(o.v); },
      onComplete: () => { el.textContent = pre + num + post; }, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* Big images wipe open like a printing press */
  gsap.utils.toArray('.ch-media, .cs-banner, .cs-overview-img, .cs-solution-img, .work-collage, .collage').forEach(el => {
    gsap.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath',
      scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* Snapshots float slightly against the scroll */
  gsap.utils.toArray('.strip .snap, .panel img').forEach((el, i) => {
    gsap.to(el, { y: (i % 3 - 1) * 18, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Section labels and headings join the motion automatically */
  document.querySelectorAll('.eyebrow, .cs-block-label').forEach(el => el.classList.add('scramble'));
  document.querySelectorAll('.cs-block-title, .section-head .h2, .two-col .h2, .two-col-about .h2, .awards-head .h2').forEach(el => {
    if (!el.classList.contains('split')) el.classList.add('split');
  });

  /* Fast scrolling leans the type and tickers (velocity skew), settling when you stop */
  const leaners = gsap.utils.toArray('.marquee, .outline-word, .ch-title, .cs-title');
  if (leaners.length) {
    const setSkew = gsap.quickTo(leaners, 'skewX', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({ onUpdate: self => setSkew(gsap.utils.clamp(-8, 8, self.getVelocity() / -300)) });
  }

  /* Hero follows the pointer a little (desktop mouse only) */
  const heroVis = document.querySelector('.hero-visual');
  if (heroVis && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const circle = heroVis.querySelector('.hero-circle'), photo = heroVis.querySelector('.hero-photo');
    const cx = gsap.quickTo(circle, 'x', { duration: 0.8 }), cy = gsap.quickTo(circle, 'y', { duration: 0.8 });
    const px = gsap.quickTo(photo, 'x', { duration: 1.1 }), py = gsap.quickTo(photo, 'y', { duration: 1.1 });
    window.addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      cx(nx * 40); cy(ny * 30); px(nx * -14); py(ny * -10);
    }, { passive: true });
  }

  /* Giant outline words drift sideways as their section passes */
  gsap.utils.toArray('.outline-word').forEach(w => {
    gsap.to(w, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: w.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Headlines arrive letter by letter */
  document.querySelectorAll('.split').forEach(el => {
    const s = new SplitText(el, { type: 'words,chars' });
    gsap.from(s.chars, { yPercent: 60, opacity: 0, stagger: 0.02, duration: 0.7, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* Captions decode like a terminal */
  document.querySelectorAll('.scramble').forEach(el => {
    const text = el.textContent;
    gsap.to(el, { duration: 1.2, scrambleText: { text, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/', speed: 0.5 }, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* Chapter media settles in as the panel slides over the previous one */
  gsap.utils.toArray('.chapter').forEach(ch => {
    const media = ch.querySelector('.ch-media img, .ch-media video');
    if (media) gsap.fromTo(media, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'top top', scrub: true } });
  });

  /* Small diagrams draw their wires on enter */
  document.querySelectorAll('svg.draw').forEach(svg => {
    gsap.fromTo(svg.querySelectorAll('path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, stagger: 0.35, ease: 'power2.inOut', scrollTrigger: { trigger: svg, start: 'top 85%' } });
    gsap.from(svg.querySelectorAll('.dg-node'), { opacity: 0, y: 8, stagger: 0.35, duration: 0.5, scrollTrigger: { trigger: svg, start: 'top 85%' } });
  });

  /* AiBin exploded view: parts start stacked, then pull apart and get labelled */
  function systemTimeline() {
    const q = s => document.querySelector('.exploded ' + s);
    const steps = document.querySelectorAll('.system-steps li');
    const tl = gsap.timeline();
    tl.from(q('.p-cam'), { y: 250 }, 0)
      .from(q('.p-lid'), { y: 175 }, 0)
      .from(q('.p-plate'), { y: 110 }, 0)
      .from(q('.p-servo'), { y: 55 }, 0)
      .from(q('.p-pi'), { x: 120, opacity: 0 }, 0.15)
      .from('.exploded text, .exploded .leader', { opacity: 0, stagger: 0.03 }, 0.35)
      .fromTo('.exploded .wire', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.1 }, 0.5);
    // highlight the step matching scroll progress; p >= 1 lights all (used on mobile)
    const setStep = p => {
      const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
      steps.forEach((li, i) => li.classList.toggle('is-on', p >= 1 || i === idx));
    };
    return { tl, setStep };
  }

  const mm = gsap.matchMedia();

  const hasSystem = !!document.querySelector('.exploded');
  const storyPin = document.querySelector('.story-pin');

  mm.add('(min-width: 861px)', () => {
    /* pin + scrub the AiBin system */
    if (hasSystem) {
    const { tl, setStep } = systemTimeline();
    ScrollTrigger.create({
      animation: tl, trigger: '.system', start: 'top top', end: '+=180%', pin: true, scrub: 1,
      onUpdate: self => setStep(self.progress)
    });
    }

    /* pinned horizontal story */
    if (!storyPin) return;
    const pin = storyPin;
    const dist = () => Math.max(0, pin.scrollWidth - window.innerWidth);
    gsap.to(pin, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.story', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true }
    });
  });

  /* Smart snapping (desktop): when you stop scrolling near the top of a big section, it settles flush.
     Only full-height blocks count, and nothing snaps mid-way through a pinned sequence. */
  mm.add('(min-width: 861px)', () => {
    let targets = [];
    const collect = () => {
      const tall = innerHeight * 0.6;
      const tops = [];
      document.querySelectorAll('main > section, .cs-hero').forEach(el => {
        if (el.classList.contains('chapters')) {
          // chapters are sticky: their resting tops stack one after another
          let y = el.getBoundingClientRect().top + scrollY + el.querySelector('.chapters-head').offsetHeight;
          el.querySelectorAll('.chapter').forEach(ch => { tops.push(y); y += ch.offsetHeight; });
          return;
        }
        if (el.offsetHeight >= tall) {
          const spacer = el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el;
          tops.push(spacer.getBoundingClientRect().top + scrollY);
        }
      });
      // the hero sits under the sticky nav, so the page top itself is the first snap point
      targets = [0, ...tops.filter(t => t > 120)].sort((a, b) => a - b);
    };
    ScrollTrigger.addEventListener('refresh', collect);
    collect();
    const snap = ScrollTrigger.create({
      start: 0, end: 'max',
      snap: {
        snapTo: progress => {
          const max = ScrollTrigger.maxScroll(window);
          const y = progress * max;
          let best = null, dist = innerHeight * 0.22;
          targets.forEach(t => { const d = Math.abs(t - y); if (d < dist) { dist = d; best = t; } });
          return best === null ? progress : best / max;
        },
        duration: { min: 0.25, max: 0.7 }, delay: 0.12, ease: 'power2.inOut', inertia: false
      }
    });
    return () => { ScrollTrigger.removeEventListener('refresh', collect); snap.kill(); };
  });

  mm.add('(max-width: 860px)', () => {
    if (!hasSystem) return;
    const { tl, setStep } = systemTimeline();
    tl.pause();
    ScrollTrigger.create({ trigger: '.exploded', start: 'top 75%', once: true, onEnter: () => { tl.duration(2.4).play(); setStep(1); } });
  });
})();
