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
    '.contact h2', '.contact .email-link', '.flip-card', '.myrex-cover-link', '.pp-shot', '.pp-pager a', '.inquiry'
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

  /* ---------- Tilt on release covers (mouse only) ---------- */
  if (finePointer && !reduce && page !== 'home') {
    document.querySelectorAll('.myrex-cover-link, .flip-card, .pp-cover').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }


  /* ---------- Myrex: the cover plays the video in place ---------- */
  const myrexCol = document.querySelector('.myrex-art-column');
  if (myrexCol) {
    const link = myrexCol.querySelector('.myrex-cover-link');
    const frame = myrexCol.querySelector('.player-frame iframe');
    const cta = myrexCol.querySelector('.myrex-cover-cta');
    if (link && frame) {
      root.classList.add('pro-myrex-swap');
      if (cta) cta.textContent = '▶ PLAY VIDEO';
      link.setAttribute('aria-label', 'Play the Myrex video');
      link.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        const src = frame.getAttribute('src');
        frame.setAttribute('src', src + (src.includes('autoplay=1') ? '' : '&autoplay=1'));
        myrexCol.classList.add('is-playing');
        frame.focus({ preventScroll: true });
      });
    }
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


  /* ---------- Waveform audio players ---------- */
  const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const players = [];
  document.querySelectorAll('.wave-player').forEach(box => {
    const peaks = (box.dataset.peaks || '').split(',').map(Number).filter(n => !isNaN(n));
    const btn = box.querySelector('.wp-play'), wave = box.querySelector('.wp-wave'), canvas = wave.querySelector('canvas');
    const cur = box.querySelector('.wp-cur');
    const total = parseFloat(box.dataset.duration) || 0;
    let audio = null, hoverX = -1;
    const ctx = canvas.getContext('2d');
    const draw = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = wave.clientWidth, h = wave.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const n = peaks.length, gap = 2, bw = Math.max(1, (w - gap * (n - 1)) / n);
      const progress = audio && (audio.duration || total) ? audio.currentTime / (audio.duration || total) : 0;
      const cs = getComputedStyle(box);
      const played = cs.getPropertyValue('--wp-played').trim() || '#f1f0e9';
      const rest = cs.getPropertyValue('--wp-rest').trim() || 'rgba(241,240,233,.22)';
      const hover = cs.getPropertyValue('--wp-hover').trim() || 'rgba(188,196,165,.55)';
      for (let i = 0; i < n; i++) {
        const x = i * (bw + gap), bh = Math.max(2, peaks[i] * (h - 4));
        const f = (x + bw / 2) / w;
        ctx.fillStyle = f <= progress ? played : (hoverX >= 0 && x <= hoverX ? hover : rest);
        ctx.fillRect(x, (h - bh) / 2, bw, bh);
      }
    };
    const ensure = () => {
      if (audio) return audio;
      audio = new Audio(box.dataset.src);
      audio.preload = 'auto';
      audio.addEventListener('timeupdate', () => {
        cur.textContent = fmt(audio.currentTime);
        wave.setAttribute('aria-valuenow', Math.floor(audio.currentTime));
        wave.setAttribute('aria-valuetext', fmt(audio.currentTime) + ' of ' + fmt(audio.duration || total));
        draw();
      });
      audio.addEventListener('play', () => {
        players.forEach(p => { if (p !== audio && !p.paused) p.pause(); });
        box.classList.add('is-playing'); btn.setAttribute('aria-label', 'Pause ' + box.dataset.title);
        if ('mediaSession' in navigator) {
          try {
            navigator.mediaSession.metadata = new MediaMetadata({ title: box.dataset.title, artist: box.dataset.artist, album: box.dataset.album || '',
              artwork: box.dataset.art ? [{ src: new URL(box.dataset.art, location.href).href, sizes: '512x512', type: 'image/jpeg' }] : [] });
            navigator.mediaSession.setActionHandler('play', () => audio.play());
            navigator.mediaSession.setActionHandler('pause', () => audio.pause());
            navigator.mediaSession.setActionHandler('seekto', d => { audio.currentTime = d.seekTime; });
          } catch (_) {}
        }
      });
      audio.addEventListener('pause', () => { box.classList.remove('is-playing'); btn.setAttribute('aria-label', 'Play ' + box.dataset.title); });
      audio.addEventListener('ended', () => { audio.currentTime = 0; draw(); });
      players.push(audio);
      return audio;
    };
    btn.addEventListener('click', () => { const a = ensure(); a.paused ? a.play() : a.pause(); });
    const seekTo = clientX => {
      const r = wave.getBoundingClientRect(), f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      const a = ensure();
      const go = () => { a.currentTime = f * (a.duration || total); draw(); };
      a.readyState >= 1 ? go() : a.addEventListener('loadedmetadata', go, { once: true });
      if (a.paused) a.play();
    };
    wave.addEventListener('click', e => seekTo(e.clientX));
    wave.addEventListener('pointermove', e => { hoverX = e.clientX - wave.getBoundingClientRect().left; draw(); });
    wave.addEventListener('pointerleave', () => { hoverX = -1; draw(); });
    wave.addEventListener('keydown', e => {
      const a = ensure(), d = a.duration || total;
      if (e.key === 'ArrowRight') { a.currentTime = Math.min(d, a.currentTime + 5); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { a.currentTime = Math.max(0, a.currentTime - 5); e.preventDefault(); }
      else if (e.key === 'Home') { a.currentTime = 0; e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { a.paused ? a.play() : a.pause(); e.preventDefault(); }
      draw();
    });
    addEventListener('resize', draw);
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(wave);
    draw();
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
