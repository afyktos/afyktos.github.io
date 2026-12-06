/* pro.js — Afyktos interactions (2026-12-06)
   Scroll reveal, header state, progress bar, pointer light, cover tilt
   and a mini player that keeps playing while you browse. */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('pro-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const page = document.querySelector('.landing-shell') ? 'home'
    : document.querySelector('#collaborations') ? 'music'
    : document.querySelector('#covers') ? 'art'
    : document.querySelector('.project-page') ? 'project' : 'other';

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

  /* ---------- Scroll reveal ---------- */
  const revealSel = [
    '.section-heading', '.pro-heading', '.release-titleline', '.myrex-description', '.credits', '.release-links',
    '.player', '.physical-showcase', '.physical-head', '.pc-card', '.project', '.print-layout', '.omni-grid figure',
    '.contact h2', '.contact .email-link', '.stage', '.st-list', '.pp-shot', '.pp-pager a', '.inquiry'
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

  /* ---------- Pointer effects (mouse only) ---------- */
  if (finePointer && !reduce) {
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


  /* ---------- Home logo: drop-in, tilt, click to change ink ---------- */
  const logo = document.querySelector('.landing-logo');
  if (logo) {
    const img = logo.querySelector('.main-logo');
    const inner = document.createElement('span');
    inner.className = 'landing-logo-inner';
    const ink = document.createElement('span');
    ink.className = 'logo-ink';
    ink.setAttribute('aria-hidden', 'true');
    const ring = document.createElement('span');
    ring.className = 'logo-ring';
    ring.setAttribute('aria-hidden', 'true');
    img.replaceWith(inner);
    inner.append(img, ink);
    logo.appendChild(ring);
    const size = () => logo.style.setProperty('--logo-size', img.getBoundingClientRect().width + 'px');
    size(); addEventListener('resize', size); img.addEventListener('load', size);
    logo.setAttribute('role', 'button');
    logo.setAttribute('tabindex', '0');
    logo.setAttribute('aria-label', 'Afyktos logo — change colour');
    const inks = ['#bcc4a5', '#c9322d', '#7d8cff', '#d4ad55', null];
    const heading = document.querySelector('.landing-heading');
    let n = -1;
    /* A short 808-style hit, tuned differently for each colour */
    let ac;
    const hit = step => {
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume();
        const t = ac.currentTime;
        const notes = [55, 49, 61.7, 65.4, 41.2];
        const f = notes[step % notes.length];
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * 3.2, t);
        o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.55, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
        const sh = ac.createWaveShaper(), curve = new Float32Array(256);
        for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(2.2 * x); }
        sh.curve = curve;
        o.connect(sh).connect(g).connect(ac.destination);
        o.start(t); o.stop(t + 0.75);
        const len = Math.floor(ac.sampleRate * 0.03), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const n = ac.createBufferSource(), ng = ac.createGain(), hp = ac.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 2500; ng.gain.value = 0.12;
        n.buffer = buf; n.connect(hp).connect(ng).connect(ac.destination); n.start(t);
      } catch (_) { /* audio not available */ }
    };
    const change = () => {
      n = (n + 1) % inks.length;
      const c = inks[n];
      if (c) { logo.style.setProperty('--ink', c); logo.classList.add('is-inked'); }
      else { logo.classList.remove('is-inked'); logo.style.removeProperty('--ink'); }
      if (heading) heading.style.setProperty('color', c || '', c ? 'important' : '');
      root.style.setProperty('--pro-accent', c || '#bcc4a5');
      logo.classList.remove('is-pulse'); void logo.offsetWidth; logo.classList.add('is-pulse');
      hit(n);
    };
    logo.addEventListener('click', change);
    logo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); change(); } });
    if (finePointer && !reduce) {
      logo.addEventListener('pointermove', e => {
        const r = logo.getBoundingClientRect();
        logo.style.setProperty('--lry', (((e.clientX - r.left) / r.width - 0.5) * 18).toFixed(2) + 'deg');
        logo.style.setProperty('--lrx', ((0.5 - (e.clientY - r.top) / r.height) * 18).toFixed(2) + 'deg');
      });
      logo.addEventListener('pointerleave', () => { logo.style.setProperty('--lrx', '0deg'); logo.style.setProperty('--lry', '0deg'); });
    }
  }


  /* ---------- Home doors: flip through the artwork ---------- */
  document.querySelectorAll('.door').forEach((door, di) => {
    const imgs = [...door.querySelectorAll('.door-frames img')];
    if (imgs.length < 2) return;
    let i = 0, timer = null;
    const step = () => { imgs[i].classList.remove('is-on'); i = (i + 1) % imgs.length; imgs[i].classList.add('is-on'); };
    const start = ms => { if (!timer && !reduce) timer = setInterval(step, ms); };
    const stop = () => { clearInterval(timer); timer = null; };
    if (finePointer) {
      door.addEventListener('pointerenter', () => { step(); start(650); });
      door.addEventListener('pointerleave', stop);
      door.addEventListener('focus', () => start(650));
      door.addEventListener('blur', stop);
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? setTimeout(() => start(1600), di * 800) : stop()), { threshold: 0.4 }).observe(door);
    }
  });

  /* ---------- Tilt on release covers (mouse only) ---------- */
  if (finePointer && !reduce && page !== 'home') {
    document.querySelectorAll('.pp-cover').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }


  /* ---------- Inquiry form: builds a ready-to-send email ---------- */
  document.querySelectorAll('form.inquiry').forEach(form => {
    const note = form.querySelector('.inquiry-note');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(form);
      const get = k => (f.get(k) || '').toString().trim();
      const missing = ['name', 'email', 'message'].filter(k => !get(k));
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email'));
      form.querySelectorAll('.field').forEach(l => l.classList.remove('is-error'));
      if (missing.length || !emailOk) {
        missing.concat(emailOk ? [] : ['email']).forEach(k => form.querySelector(`[name="${k}"]`)?.closest('.field')?.classList.add('is-error'));
        if (note) note.textContent = !emailOk && !missing.includes('email') ? 'Please check your email address.' : 'Please fill in your name, email and project.';
        form.querySelector('.is-error input, .is-error textarea')?.focus();
        return;
      }
      const type = get('type') || 'Project';
      const subject = `${type} inquiry — ${get('name')}`;
      const body = [
        `Type: ${type}`,
        `Name: ${get('name')}`,
        `Email: ${get('email')}`,
        get('budget') && `Budget: ${get('budget')}`,
        get('deadline') && `Deadline: ${get('deadline')}`,
        '',
        get('message'),
        '',
        `— sent from ${location.hostname}${location.pathname}`
      ].filter(x => x !== '' && x !== undefined && x !== false).join('\n').replace(/\n(?=[^\n]*$)/, '\n\n');
      location.href = `mailto:afyktos@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (note) note.innerHTML = 'Your email app should open now. If it doesn’t, write to <a href="mailto:afyktos@gmail.com">afyktos@gmail.com</a>.';
    });
    form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('is-error'));
  });


  /* ---------- Art covers open their own project page ---------- */
  if (page === 'art') {
    const go = card => {
      const first = (card.dataset.gallery || '').split('|')[0];
      const slug = first.split('/')[1];
      if (slug) location.href = slug + '/';
    };
    document.querySelectorAll('.cover-grid .project').forEach(card => {
      card.setAttribute('role', 'link');
      card.setAttribute('aria-label', 'Open project: ' + (card.dataset.title || ''));
      const lbl = card.querySelector('.hover-label');
      if (lbl) lbl.textContent = 'OPEN PROJECT ↗';
    });
    addEventListener('click', e => {
      const card = e.target.closest('.cover-grid .project');
      if (!card || e.target.closest('a,button')) return;
      e.preventDefault(); e.stopImmediatePropagation(); go(card);
    }, true);
    addEventListener('keydown', e => {
      const card = e.target.closest && e.target.closest('.cover-grid .project');
      if (!card || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); e.stopImmediatePropagation(); go(card);
    }, true);
  }

  /* ---------- Project pages: menu toggle ---------- */
  if (document.body.classList.contains('project-page-body')) {
    const btn = document.querySelector('.menu-toggle'), nav = document.querySelector('#main-nav');
    btn?.addEventListener('click', () => btn.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
  }



  /* ---------- Release stages: tracklist drives the video ---------- */
  const embedUrl = id => 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
  const stages = [];
  const resetStage = st => {
    const screen = st.querySelector('.stage-screen');
    const f = screen.querySelector('iframe');
    if (f) f.remove();
    st.classList.remove('is-live');
  };
  window.__afyStopAll = except => {
    stages.forEach(st => { if (st !== except) resetStage(st); });
    if (except && window.__afyCloseDock) window.__afyCloseDock();
  };
  document.querySelectorAll('.st-tracks').forEach(list => {
    const st = document.getElementById(list.dataset.stage);
    if (!st) return;
    stages.push(st);
    const screen = st.querySelector('.stage-screen');
    const num = st.querySelector('.st-num'), title = st.querySelector('.st-title'), sub = st.querySelector('.st-sub');
    const now = st.querySelector('.stage-now span'), yt = st.querySelector('.stage-yt'), play = st.querySelector('.st-play');
    const tracks = [...list.querySelectorAll('.st-track')];
    let current = 0;
    const select = (i, autoplay) => {
      current = i;
      const t = tracks[i];
      tracks.forEach(x => x.toggleAttribute('aria-current', x === t));
      if (t.hasAttribute('aria-current')) t.setAttribute('aria-current', 'true');
      const n = String(i + 1).padStart(2, '0');
      num.textContent = n; title.textContent = t.dataset.title; sub.textContent = t.dataset.sub || '';
      now.textContent = n + ' / ' + t.dataset.title.toUpperCase();
      yt.href = 'https://www.youtube.com/watch?v=' + t.dataset.yt;
      play.setAttribute('aria-label', 'Play ' + t.dataset.title);
      if (!autoplay) return;
      window.__afyStopAll(st);
      let f = screen.querySelector('iframe');
      if (!f) {
        f = document.createElement('iframe');
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        screen.appendChild(f);
      }
      f.title = t.dataset.title + ' — ' + (st.dataset.label || 'video');
      f.src = embedUrl(t.dataset.yt);
      st.classList.add('is-live');
      const r = st.getBoundingClientRect();
      if (r.top < 70 || r.bottom > innerHeight) st.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    };
    tracks.forEach((t, i) => t.addEventListener('click', () => select(i, true)));
    play.addEventListener('click', () => select(current, true));
  });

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
      if (window.__afyStopAll) window.__afyStopAll(null);
    };
    const close = () => {
      if (!dock) return;
      dock.classList.remove('is-open');
      current = -1; mark();
      setTimeout(() => { if (current < 0) dock.querySelector('.pro-dock__video').innerHTML = ''; }, 500);
    };
    window.__afyCloseDock = () => close();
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
