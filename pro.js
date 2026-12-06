/* pro.js — Afyktos interactions (2026-12-06)
   Scroll reveal, header state, progress bar, pointer light, cover tilt,
   "worked with" marquee and a mini player that keeps playing while you browse. */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('pro-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const page = document.querySelector('.landing-shell') ? 'home'
    : document.querySelector('#collaborations') ? 'music'
    : document.querySelector('#covers') ? 'art' : 'other';

  /* ---------- Header state + progress bar ---------- */
  if (page !== 'home') {
    const bar = document.createElement('div');
    bar.className = 'pro-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
      root.classList.toggle('pro-scrolled', scrollY > 40);
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    /* Highlight the nav link of the section in view */
    const links = [...document.querySelectorAll('#main-nav a[href^="#"]')];
    const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window && targets.length) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          links.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id));
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      targets.forEach(t => io.observe(t));
    }
  }

  /* ---------- "Worked with" marquee ---------- */
  const names = {
    music: ['Villa Velli', 'Scoop Dolla', 'Jae Skeese', 'Ferris Blusa', 'Big Cheeko', 'Blaq Medici', 'Agallah The Don', 'Fli Fetti', 'Haron Yosef', 'P.Dot57', 'Sadomas', 'Glueski', 'OG Sole'],
    art: ['Flee Lord', 'Eto', 'Recognize Ali', 'Giallo Point', 'Blaq Medici', 'Agallah The Don', 'Shirea609', 'Cambatta', 'Ferris Blusa', 'Witt', 'Mia Wallace', 'Haron Yosef', '518 Petrovic', 'Mount Omni Records']
  }[page];
  if (names) {
    const anchor = page === 'music' ? document.querySelector('.beatstars-strip') : document.querySelector('.hero');
    if (anchor) {
      const wrap = document.createElement('section');
      wrap.className = 'pro-marquee';
      wrap.setAttribute('aria-label', page === 'music' ? 'Artists Afyktos has produced for' : 'Artists and labels Afyktos has designed for');
      const group = () => {
        const g = document.createElement('div');
        g.className = 'pro-marquee__group';
        names.forEach(n => {
          const s = document.createElement('span');
          s.className = 'pro-marquee__item';
          s.textContent = n;
          const d = document.createElement('i');
          d.className = 'pro-marquee__sep';
          g.append(s, d);
        });
        return g;
      };
      const track = document.createElement('div');
      track.className = 'pro-marquee__track';
      const a = group(); const b = group();
      b.setAttribute('aria-hidden', 'true');
      track.append(a, b);
      wrap.appendChild(track);
      anchor.after(wrap);
    }
  }

  /* ---------- Scroll reveal ---------- */
  const revealSel = [
    '.section-heading', '.pro-heading', '.release-titleline', '.myrex-description', '.credits', '.release-links',
    '.player', '.physical-showcase', '.physical-head', '.pc-card', '.project', '.print-layout', '.omni-grid figure',
    '.contact h2', '.contact .email-link', '.flip-card', '.myrex-cover-link'
  ].join(',');
  if (!reduce && 'IntersectionObserver' in window && page !== 'home') {
    const items = [...document.querySelectorAll(revealSel)].filter(el => !el.closest('.hero'));
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(el => {
      const parent = el.parentElement;
      const siblings = parent ? [...parent.children].filter(c => c.matches(revealSel)) : [];
      const i = siblings.indexOf(el);
      if (i > 0) el.style.setProperty('--d', Math.min(i % 3, 2) * 0.08 + 's');
      el.classList.add('pro-reveal');
      io.observe(el);
    });
    /* Cards revealed later by "Show more" */
    document.addEventListener('click', e => {
      if (!e.target.closest('.show-more')) return;
      setTimeout(() => document.querySelectorAll('.pro-reveal:not(.is-in)').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight) el.classList.add('is-in');
      }), 60);
    });
  }

  /* ---------- Pointer light (hero + home) ---------- */
  if (finePointer && !reduce) {
    const hero = document.querySelector('.hero') || document.querySelector('.landing-shell');
    if (hero) {
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    }
    document.querySelectorAll('.choice').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--cx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--cy', (e.clientY - r.top) + 'px');
      });
    });

    /* Cover tilt + glare */
    document.querySelectorAll('.project').forEach(p => {
      const img = p.querySelector('.project-image');
      if (!img) return;
      p.addEventListener('pointermove', e => {
        const r = img.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        img.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
        img.style.setProperty('--rx', ((0.5 - y) * 9).toFixed(2) + 'deg');
        img.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        img.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      p.addEventListener('pointerleave', () => {
        img.style.setProperty('--rx', '0deg');
        img.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Mini player ---------- */
  if (page === 'music') {
    const videos = () => [...document.querySelectorAll('.pc-video[data-yt]')];
    let dock, frame, titleEl, current = -1;
    const build = () => {
      dock = document.createElement('aside');
      dock.className = 'pro-dock';
      dock.setAttribute('aria-label', 'Now playing');
      dock.innerHTML =
        '<div class="pro-dock__video"></div>' +
        '<div class="pro-dock__bar"><span class="pro-dock__eq" aria-hidden="true"></span>' +
        '<span class="pro-dock__meta"><span class="pro-dock__label">Now playing</span><span class="pro-dock__title" aria-live="polite"></span></span>' +
        '<button type="button" data-act="prev" aria-label="Previous track">&#8592;</button>' +
        '<button type="button" data-act="next" aria-label="Next track">&#8594;</button>' +
        '<button type="button" data-act="min" aria-label="Hide video" aria-pressed="false">&#8212;</button>' +
        '<button type="button" data-act="close" aria-label="Close player">&#215;</button></div>';
      document.body.appendChild(dock);
      titleEl = dock.querySelector('.pro-dock__title');
      dock.addEventListener('click', e => {
        const act = e.target.closest('button')?.dataset.act;
        if (act === 'prev') play(current - 1);
        if (act === 'next') play(current + 1);
        if (act === 'min') {
          const min = dock.classList.toggle('is-min');
          e.target.closest('button').setAttribute('aria-pressed', String(min));
          e.target.closest('button').setAttribute('aria-label', min ? 'Show video' : 'Hide video');
        }
        if (act === 'close') close();
      });
    };
    const mark = () => document.querySelectorAll('.pc-card').forEach((c, i) => {
      const v = c.querySelector('.pc-video[data-yt]');
      c.classList.toggle('is-playing', !!v && videos().indexOf(v) === current);
    });
    const play = i => {
      const list = videos();
      if (!list.length) return;
      current = (i + list.length) % list.length;
      const v = list[current];
      if (!dock) build();
      const box = dock.querySelector('.pro-dock__video');
      box.innerHTML = '';
      frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.dataset.yt) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      frame.title = v.dataset.title || 'YouTube video';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      box.appendChild(frame);
      titleEl.textContent = v.dataset.title || '';
      requestAnimationFrame(() => dock.classList.add('is-open'));
      mark();
    };
    const close = () => {
      if (!dock) return;
      dock.classList.remove('is-open');
      current = -1; mark();
      setTimeout(() => { if (current < 0) dock.querySelector('.pro-dock__video').innerHTML = ''; }, 500);
    };
    addEventListener('keydown', e => { if (e.key === 'Escape' && dock?.classList.contains('is-open')) close(); });
    /* Capture before the inline player so cards open the dock instead */
    addEventListener('click', e => {
      const btn = e.target.closest('.pc-play');
      if (!btn) return;
      const v = btn.closest('.pc-video[data-yt]');
      if (!v) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      play(videos().indexOf(v));
    }, true);
  }
})();
