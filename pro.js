/* Afyktos — site interactions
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


  /* ---------- Home logo: drop-in, tilt, print effect on click ---------- */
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
    logo.setAttribute('aria-label', 'Afyktos logo');
    /* Click: a screen-print misregistration — two ink passes slip and snap back into place */
    const inkB = ink.cloneNode(); inkB.classList.add('ink-b'); ink.classList.add('ink-a'); inner.appendChild(inkB);
    const change = () => {
      logo.classList.remove('is-print'); void logo.offsetWidth; logo.classList.add('is-print');
    };
    logo.addEventListener('animationend', e => { if (e.animationName === 'pro-print-a') logo.classList.remove('is-print'); });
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
    document.querySelectorAll('.pp-cover').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }


  /* ---------- Inquiry form: sends straight to the inbox (email app as fallback) ---------- */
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
      const mailto = () => {
        const body = [`Type: ${type}`, `Name: ${get('name')}`, `Email: ${get('email')}`,
          get('budget') && `Budget: ${get('budget')}`, get('deadline') && `Timeline: ${get('deadline')}`, '', get('message')]
          .filter(x => x !== false && x !== undefined).join('\n');
        location.href = `mailto:afyktos@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      };
      if (form.querySelector('[name="botcheck"]')?.checked) return;
      const btn = form.querySelector('.inquiry-send');
      btn.disabled = true; form.classList.add('is-sending');
      if (note) note.textContent = 'Sending…';
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: get('access_key'), subject: subject, from_name: 'afyktos.com',
          replyto: get('email'), botcheck: false,
          Type: type, Name: get('name'), Email: get('email'),
          Budget: get('budget') || 'Not sure yet', Timeline: get('deadline') || 'Flexible',
          Project: get('message'), Page: location.pathname
        })
      }).then(r => r.json())
        .then(d => {
          if (d && (d.success === true || d.success === 'true')) {
            form.classList.add('is-sent');
            form.reset();
            if (note) note.textContent = 'Sent. Thank you — I’ll get back to you soon.';
            const done = form.querySelector('.inquiry-done');
            if (done) { done.hidden = false; done.setAttribute('tabindex', '-1'); done.focus({ preventScroll: true }); form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
          } else { throw new Error((d && d.message) || 'not sent'); }
        })
        .catch(err => {
          if (window.console) console.warn('Inquiry form:', err && err.message ? err.message : err);
          if (note) note.innerHTML = 'Couldn’t send right now — opening your email app instead. Or write to <a href="mailto:afyktos@gmail.com">afyktos@gmail.com</a>.';
          mailto();
        })
        .finally(() => { btn.disabled = false; form.classList.remove('is-sending'); });
    });
    form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('is-error'));
    form.querySelector('.inquiry-again')?.addEventListener('click', () => {
      form.classList.remove('is-sent'); form.querySelector('.inquiry-done').hidden = true;
      if (note) note.textContent = 'Goes straight to my inbox. I\u2019ll get back to you ASAP.';
      form.querySelector('[name="name"]')?.focus();
    });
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




  /* ---------- Releases: fold the details away (shown open on desktop) ---------- */
  document.querySelectorAll('.release-section .release-info').forEach((info, n) => {
    const parts = [...info.children].filter(el => el.matches('.myrex-album-kicker, .myrex-album-title, .myrex-description, .credits'));
    if (!parts.length) return;
    const more = document.createElement('div');
    more.className = 'rl-more';
    more.id = 'rl-more-' + n;
    parts[0].before(more);
    parts.forEach(p => more.appendChild(p));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rl-more-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', more.id);
    btn.innerHTML = '<span>ABOUT THE RELEASE</span><b aria-hidden="true">+</b>';
    more.before(btn);
    btn.addEventListener('click', () => {
      const open = more.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('b').textContent = open ? '−' : '+';
    });
  });


  /* ---------- Long tracklists: first five on phones ---------- */
  document.querySelectorAll('.st-tracks').forEach(list => {
    const n = list.children.length;
    if (n <= 6) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'st-all';
    btn.textContent = 'ALL ' + n + ' TRACKS +';
    list.after(btn);
    btn.addEventListener('click', () => {
      const all = list.classList.toggle('is-all');
      btn.textContent = all ? 'SHOW LESS −' : 'ALL ' + n + ' TRACKS +';
    });
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (li && [...list.children].indexOf(li) >= 5) list.classList.add('is-all'); });
  });


  /* ---------- Physical editions: one at a time with arrows on phones ---------- */
  document.querySelectorAll('.physical-showcase .physical-grid').forEach(grid => {
    const cards = [...grid.querySelectorAll('.physical-card')];
    if (cards.length < 2) return;
    const nav = document.createElement('div');
    nav.className = 'phys-nav';
    nav.innerHTML = '<button type="button" class="phys-prev" aria-label="Previous edition">←</button><span class="phys-count" aria-live="polite"></span><button type="button" class="phys-next" aria-label="Next edition">→</button>';
    grid.after(nav);
    const count = nav.querySelector('.phys-count');
    let i = 0;
    const show = k => {
      i = (k + cards.length) % cards.length;
      cards.forEach((c, n) => c.classList.toggle('is-current', n === i));
      count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
    };
    nav.querySelector('.phys-prev').addEventListener('click', () => show(i - 1));
    nav.querySelector('.phys-next').addEventListener('click', () => show(i + 1));
    show(0);
  });


  /* ---------- Video cards: icons on the platform links, even rows on phones ---------- */
  const ICONS = {
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" class="f"/><path d="M7 9.1c3.7-1 8-.7 11.2.9M7.6 12.2c3-.8 6.6-.5 9.3.8M8.3 15.1c2.4-.6 5.2-.4 7.4.6" class="cut"/></svg>',
    apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18.5c0 1.4-1.3 2.4-2.9 2.4s-2.9-.9-2.9-2.3 1.3-2.4 2.9-2.4c.7 0 1.3.2 1.8.5V6.4l11-2.2v11.2c0 1.4-1.3 2.4-2.9 2.4s-2.9-.9-2.9-2.3 1.3-2.4 2.9-2.4c.7 0 1.3.2 1.8.5V7.2L9 8.9z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9l5.5 3-5.5 3z" class="f"/></svg>'
  };
  document.querySelectorAll('.pc-links a').forEach(a => {
    const h = a.href;
    const k = h.includes('spotify') ? 'spotify' : h.includes('apple') ? 'apple' : h.includes('youtube') ? 'youtube' : null;
    if (!k) return;
    a.setAttribute('aria-label', a.textContent.replace(/\s*↗\s*$/, '').trim());
    a.innerHTML = '<span class="pc-ico">' + ICONS[k] + '</span><span class="pc-lt">' + a.innerHTML + '</span>';
  });
  const balance = grid => {
    const vis = [...grid.querySelectorAll('.pc-card')].filter(c => !c.hidden);
    vis.forEach(c => c.classList.remove('is-wide'));
    if (vis.length % 2 === 1 && vis[0]) vis[0].classList.add('is-wide');
  };
  document.querySelectorAll('.pc-grid').forEach(grid => {
    balance(grid);
    new MutationObserver(() => balance(grid)).observe(grid, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  });

  /* ---------- One pop-up player for every video on the music page ---------- */
  if (page === 'music') {
    let dock, titleEl, labelEl, queue = [], pos = -1, onChange = null;
    const build = () => {
      dock = document.createElement('aside');
      dock.className = 'pro-dock';
      dock.setAttribute('aria-label', 'Now playing');
      dock.innerHTML =
        '<div class="pro-dock__video"></div>' +
        '<div class="pro-dock__bar"><span class="pro-dock__eq" aria-hidden="true"></span>' +
        '<span class="pro-dock__meta"><span class="pro-dock__label">Now playing</span><span class="pro-dock__title" aria-live="polite"></span></span>' +
        '<button type="button" data-act="prev" aria-label="Previous">&#8592;</button>' +
        '<button type="button" data-act="next" aria-label="Next">&#8594;</button>' +
        '<button type="button" data-act="min" aria-label="Hide video" aria-pressed="false">&#8212;</button>' +
        '<button type="button" data-act="close" aria-label="Close player">&#215;</button></div>';
      document.body.appendChild(dock);
      titleEl = dock.querySelector('.pro-dock__title');
      labelEl = dock.querySelector('.pro-dock__label');
      dock.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const act = b.dataset.act;
        if (act === 'prev') go(pos - 1);
        if (act === 'next') go(pos + 1);
        if (act === 'min') {
          const min = dock.classList.toggle('is-min');
          b.setAttribute('aria-pressed', String(min));
          b.setAttribute('aria-label', min ? 'Show video' : 'Hide video');
        }
        if (act === 'close') close();
      });
    };
    const go = i => {
      if (!queue.length) return;
      pos = (i + queue.length) % queue.length;
      const item = queue[pos];
      if (!dock) build();
      const box = dock.querySelector('.pro-dock__video');
      box.innerHTML = '';
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(item.yt) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      f.title = item.title || 'YouTube video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      box.appendChild(f);
      titleEl.textContent = item.title || '';
      labelEl.textContent = item.label || 'Now playing';
      requestAnimationFrame(() => dock.classList.add('is-open'));
      if (onChange) onChange(pos, item);
    };
    const open = (items, i, cb) => {
      if (onChange && onChange !== cb) onChange(-1, null);
      queue = items; onChange = cb || null; go(i);
    };
    const close = () => {
      if (!dock) return;
      dock.classList.remove('is-open');
      if (onChange) onChange(-1, null);
      pos = -1; onChange = null;
      setTimeout(() => { if (pos < 0) dock.querySelector('.pro-dock__video').innerHTML = ''; }, 500);
    };
    addEventListener('keydown', e => { if (e.key === 'Escape' && dock?.classList.contains('is-open')) close(); });

    /* Video cards (collaborations + remixes) */
    const cardQueue = () => [...document.querySelectorAll('.pc-video[data-yt]')].map(v => ({ yt: v.dataset.yt, title: v.dataset.title, el: v }));
    const markCards = (p, item) => document.querySelectorAll('.pc-card').forEach(c => c.classList.toggle('is-playing', !!item && c.contains(item.el)));
    addEventListener('click', e => {
      const btn = e.target.closest('.pc-play');
      if (!btn) return;
      const v = btn.closest('.pc-video[data-yt]');
      if (!v) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const q = cardQueue();
      open(q, q.findIndex(x => x.el === v), markCards);
    }, true);

    /* Releases: the cover plays, the tracklist picks */
    document.querySelectorAll('.st-tracks').forEach(list => {
      const st = document.getElementById(list.dataset.stage);
      if (!st) return;
      const tracks = [...list.querySelectorAll('.st-track')];
      const label = st.dataset.label || '';
      const now = st.querySelector('.stage-now span'), yt = st.querySelector('.stage-yt');
      const items = tracks.map(t => ({ yt: t.dataset.yt, title: t.dataset.title + (t.dataset.sub ? ' — ' + t.dataset.sub : ''), label, el: t }));
      let sel = 0;
      const show = i => {
        tracks.forEach((x, k) => { if (k === i) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
        const t = tracks[i];
        now.textContent = String(i + 1).padStart(2, '0') + ' / ' + t.dataset.title.toUpperCase();
        yt.href = 'https://www.youtube.com/watch?v=' + t.dataset.yt;
      };
      const sync = (p, item) => { st.classList.toggle('is-live', p >= 0); if (p >= 0) { sel = p; show(p); } };
      tracks.forEach((t, i) => t.addEventListener('click', () => { sel = i; show(i); open(items, i, sync); }));
      st.querySelector('.st-play').addEventListener('click', () => open(items, sel, sync));
    });
  }
})();
