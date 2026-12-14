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


  /* ---------- First visit: the intro ---------- */
  if (document.documentElement.classList.contains('intro')) {
    const root = document.documentElement;
    try { localStorage.setItem('afk-intro', '1'); } catch (e) {}
    const end = () => { root.classList.add('intro-skip'); setTimeout(() => root.classList.remove('intro', 'intro-skip'), 600); };
    const t = setTimeout(() => root.classList.remove('intro'), 2300);
    const skip = () => { clearTimeout(t); end(); removeEventListener('pointerdown', skip); removeEventListener('keydown', skip); };
    addEventListener('pointerdown', skip); addEventListener('keydown', skip);
  }

  /* ---------- Visitor stats (GoatCounter, no cookies): form sends and clicks out ---------- */
  const track = (path, title) => { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path, title: title || path, event: true }); } catch (e) {} };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="http"]');
    if (!a) return;
    try { const u = new URL(a.href); if (u.hostname !== location.hostname) track('out-' + u.hostname.replace(/^www\./, ''), 'Clicked out to ' + u.hostname); } catch (err) {}
  }, true);

  /* ---------- Home: a moving wall of the records behind everything ---------- */
  if (page === 'home') {
    const shell = document.querySelector('.landing-shell');
    const covers = ['music/assets/myrex-cover-480.webp', 'art/assets/rocamerikkka/adeb134ed-480.webp', 'music/assets/digi-front-480.webp', 'art/assets/mantequilla/adeb134ed-480.webp', 'art/assets/blaq-cinema/adeb134ed-480.webp', 'art/assets/locked-door/adeb134ed-480.webp', 'art/assets/introspection/a223bb5ca-480.webp', 'art/assets/gawd-gawd/a91126e40-480.webp', 'art/assets/kingpen/adeb134ed-480.webp', 'music/assets/digi-back-480.webp', 'art/assets/snowbound-fiction/adeb134ed-480.webp', 'art/assets/twilight-zone/adeb134ed-480.webp', 'art/assets/rap-manifesto/adeb134ed-480.webp', 'art/assets/own-the-summer/cover-480.webp', 'art/assets/silence-killers/cover-480.webp', 'art/assets/o-drakos-dixos-prosopo/cover-480.webp', 'art/assets/ye-ye-ye/cover-480.webp', 'art/assets/xathika-gia-panta/cover-480.webp'];
    const start = () => {
      if (!shell || shell.querySelector('.cover-wall')) return;
      const wall = document.createElement('div');
      wall.className = 'cover-wall'; wall.setAttribute('aria-hidden', 'true');
      const plane = document.createElement('div'); plane.className = 'cw-plane';
      const cell = innerWidth <= 760 ? 132 : 232, rows = Math.min(10, Math.ceil(Math.hypot(innerWidth, innerHeight) * 1.1 / cell) + 1);
      for (let r = 0; r < rows; r++) {
        const row = document.createElement('div'); row.className = 'cw-row';
        const seq = covers.map((_, k) => covers[(k * (r % 2 ? 5 : 7) + r * 4) % covers.length]);
        row.innerHTML = seq.concat(seq).map(src => '<img src="' + src + '" alt="" width="480" height="480" decoding="async">').join('');
        plane.appendChild(row);
      }
      wall.appendChild(plane);
      shell.prepend(wall);
      requestAnimationFrame(() => setTimeout(() => wall.classList.add('is-on'), 60));
      if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let raf = 0;
        addEventListener('pointermove', e => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => {
            wall.style.setProperty('--wx', ((e.clientX / innerWidth - .5) * -2).toFixed(3));
            wall.style.setProperty('--wy', ((e.clientY / innerHeight - .5) * -2).toFixed(3));
          });
        });
      }
    };
    if (document.readyState === 'complete') setTimeout(start, 350); else addEventListener('load', () => setTimeout(start, 350));
  }

  /* ---------- Vinyl: slides out of the sleeve (art covers on hover, releases while playing) ---------- */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const vinyl = src => {
    const v = document.createElement('span'); v.className = 'vinyl'; v.setAttribute('aria-hidden', 'true');
    v.innerHTML = '<span class="vinyl-disc"></span>';
    /* absolute URL: a url() in a custom property resolves against the stylesheet, not the page */
    v.firstChild.style.setProperty('--label', 'url("' + new URL(src, location.href).href + '")');
    return v;
  };
  if (fine) document.querySelectorAll('.project .project-image').forEach(box => {
    const img = box.querySelector('img'); if (!img) return;
    const src = (img.getAttribute('srcset') || '').split(',')[0].trim().split(/\s+/)[0] || img.getAttribute('src');
    box.prepend(vinyl(src)); box.classList.add('has-vinyl');
  });
  document.querySelectorAll('.stage').forEach(st => {
    const img = st.querySelector('.stage-cover'); if (!img) return;
    st.prepend(vinyl(img.getAttribute('src'))); st.classList.add('has-vinyl');
  });

  /* ---------- Hero record stack: follows the mouse ---------- */
  const stack = document.querySelector('[data-stack]');
  if (stack && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const hero = stack.closest('.hero') || document.body;
    let raf = 0;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - .5) * 2, y = ((e.clientY - r.top) / r.height - .5) * 2;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { stack.style.setProperty('--px', x.toFixed(3)); stack.style.setProperty('--py', y.toFixed(3)); });
    });
    hero.addEventListener('pointerleave', () => { stack.style.setProperty('--px', 0); stack.style.setProperty('--py', 0); });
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
    logo.setAttribute('aria-label', 'Afyktos logo, reload the page');
    /* Click: a screen-print misregistration — two ink passes slip and snap back into place */
    const inkB = ink.cloneNode(); inkB.classList.add('ink-b'); ink.classList.add('ink-a'); inner.appendChild(inkB);
    let leaving = false;
    const change = () => {
      if (leaving) return; leaving = true;
      logo.classList.remove('is-print'); void logo.offsetWidth; logo.classList.add('is-print');
      /* after the print, the page reloads and plays the intro again */
      setTimeout(() => { try { sessionStorage.setItem('afk-replay', '1'); } catch (e) {} location.reload(); }, 620);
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
            track('inquiry-sent' + (page === 'art' ? '-design' : '-music'), 'Inquiry sent');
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
    const phone = matchMedia('(max-width: 767px)');
    const ico = {
      prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14"/><path d="M19 5 9 12l10 7z"/></svg>',
      next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14"/><path d="M5 5l10 7-10 7z"/></svg>',
      size: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 9h18"/></svg>',
      close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
    };
    let sizeBtn;
    const sizeLabel = () => {
      if (!sizeBtn) return;
      const t = phone.matches ? (dock.classList.contains('is-big') ? 'Smaller' : 'Bigger') : (dock.classList.contains('is-min') ? 'Show video' : 'Hide video');
      sizeBtn.querySelector('span').textContent = t; sizeBtn.setAttribute('aria-label', t);
    };
    const build = () => {
      dock = document.createElement('aside');
      dock.className = 'pro-dock';
      dock.setAttribute('aria-label', 'Now playing');
      dock.innerHTML =
        '<div class="pro-dock__top"><div class="pro-dock__video"></div>' +
        '<span class="pro-dock__meta"><span class="pro-dock__label"><i class="pro-dock__eq" aria-hidden="true"></i><span class="pro-dock__lt"></span></span><span class="pro-dock__title" aria-live="polite"></span><span class="pro-dock__count"></span><i class="pro-dock__grip" aria-hidden="true" title="Drag to move"></i></span></div>' +
        '<div class="pro-dock__ctrl">' +
        '<button type="button" data-act="prev" aria-label="Previous video">' + ico.prev + '<span>Prev</span></button>' +
        '<button type="button" data-act="next" aria-label="Next video">' + ico.next + '<span>Next</span></button>' +
        '<button type="button" data-act="size">' + ico.size + '<span></span></button>' +
        '<button type="button" data-act="close" aria-label="Close player">' + ico.close + '<span>Close</span></button></div>';
      document.body.appendChild(dock);
      titleEl = dock.querySelector('.pro-dock__title');
      labelEl = dock.querySelector('.pro-dock__lt');
      sizeBtn = dock.querySelector('[data-act="size"]');
      sizeLabel();
      phone.addEventListener?.('change', sizeLabel);
      /* Drag it anywhere; on release it snaps to the nearest corner */
      const handle = dock.querySelector('.pro-dock__meta');
      const setCorner = (top, left) => {
        dock.classList.toggle('pos-top', top); dock.classList.toggle('pos-left', left && !phone.matches);
        pad();
      };
      let drag = null, raf = 0;
      const paint = () => {
        raf = 0; if (!drag) return;
        /* follow the pointer smoothly, lean into the movement */
        drag.cx += (drag.tx - drag.cx) * .38; drag.cy += (drag.ty - drag.cy) * .38;
        const tilt = Math.max(-7, Math.min(7, drag.vx * 1.6));
        dock.style.transform = 'translate(' + drag.cx.toFixed(1) + 'px,' + drag.cy.toFixed(1) + 'px) rotate(' + tilt.toFixed(2) + 'deg) scale(1.035)';
        if (Math.abs(drag.tx - drag.cx) > .3 || Math.abs(drag.ty - drag.cy) > .3 || Math.abs(tilt) > .05) { drag.vx *= .85; raf = requestAnimationFrame(paint); }
      };
      handle.addEventListener('pointerdown', e => {
        if (e.button !== 0 || e.target.closest('button')) return;
        const r = dock.getBoundingClientRect();
        drag = { x: e.clientX, y: e.clientY, r, moved: false, tx: 0, ty: 0, cx: 0, cy: 0, vx: 0, vy: 0, lx: e.clientX, ly: e.clientY, lt: performance.now(), hist: [] };
        handle.setPointerCapture(e.pointerId);
      });
      handle.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 5) return;
        if (!drag.moved) { drag.moved = true; dock.classList.add('is-drag'); }
        const now = performance.now(), dt = Math.max(1, now - drag.lt);
        drag.hist.push({ x: e.clientX, y: e.clientY, t: now }); if (drag.hist.length > 6) drag.hist.shift();
        drag.vx = (e.clientX - drag.lx) / dt * 16; drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = now;
        /* soft edges: it resists past the screen edge instead of stopping dead */
        const soft = (v, min, max) => v < min ? min + (v - min) * .25 : v > max ? max + (v - max) * .25 : v;
        drag.tx = phone.matches ? 0 : soft(dx, -drag.r.left + 8, innerWidth - drag.r.right - 8);
        drag.ty = soft(dy, -drag.r.top + 8, innerHeight - drag.r.bottom - 8);
        if (!raf) raf = requestAnimationFrame(paint);
      });
      const drop = () => {
        if (!drag) return;
        const d = drag; drag = null; cancelAnimationFrame(raf); raf = 0;
        if (!d.moved) return;
        /* a quick flick carries it toward the corner it was thrown at */
        const h = d.hist, a = h[0], z = h[h.length - 1];
        const span = a && z ? Math.max(16, z.t - a.t) : 16;
        const vx = a && z && performance.now() - z.t < 90 ? (z.x - a.x) / span : 0, vy = a && z && performance.now() - z.t < 90 ? (z.y - a.y) / span : 0;
        const cx = d.r.left + d.r.width / 2 + d.cx + vx * 260, cy = d.r.top + d.r.height / 2 + d.cy + vy * 260;
        const before = dock.getBoundingClientRect();
        dock.classList.remove('is-drag'); dock.style.transition = 'none'; dock.style.transform = '';
        setCorner(cy < innerHeight / 2, cx < innerWidth / 2);
        const after = dock.getBoundingClientRect();
        dock.style.transform = 'translate(' + (before.left - after.left) + 'px,' + (before.top - after.top) + 'px) scale(1.035)';
        void dock.offsetWidth; /* lock the start position, then spring to the corner in the same frame */
        dock.style.transition = 'transform .75s cubic-bezier(.18,1.35,.35,1)';
        dock.style.transform = '';
        setTimeout(() => { dock.style.transition = ''; }, 800);
      };
      handle.addEventListener('pointerup', drop);
      handle.addEventListener('pointercancel', drop);
      dock.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const act = b.dataset.act;
        if (act === 'prev') go(pos - 1);
        if (act === 'next') go(pos + 1);
        if (act === 'size') { dock.classList.toggle(phone.matches ? 'is-big' : 'is-min'); sizeLabel(); pad(); }
        if (act === 'close') close();
      });
    };
    const pad = () => requestAnimationFrame(() => { document.body.style.paddingBottom = dock && dock.classList.contains('is-open') && phone.matches && !dock.classList.contains('pos-top') ? (dock.offsetHeight + 16) + 'px' : ''; });
    const go = i => {
      if (!queue.length) return;
      pos = (i + queue.length) % queue.length;
      const item = queue[pos];
      if (!dock) build();
      const box = dock.querySelector('.pro-dock__video');
      /* the cover shows straight away; the video loads once the player has slid in (no stutter) */
      box.style.backgroundImage = item.video ? (item.poster ? 'url("' + item.poster + '")' : '') : 'url("https://i.ytimg.com/vi/' + encodeURIComponent(item.yt) + '/hqdefault.jpg")';
      const wasOpen = dock.classList.contains('is-open');
      clearTimeout(box._t);
      box._t = setTimeout(() => {
        box.querySelectorAll('iframe, video').forEach(x => x.remove());
        if (item.video) {
          /* a record that only exists on vinyl: our own clip, played in the same player */
          const v = document.createElement('video');
          v.src = item.video; v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
          if (item.poster) v.poster = item.poster;
          v.setAttribute('aria-label', item.title || 'Video');
          v.addEventListener('loadeddata', () => v.classList.add('is-ready'));
          box.appendChild(v);
          v.play().catch(() => {});
          /* an upright phone clip: give it room on phones */
          if (phone.matches && !dock.classList.contains('is-big')) { dock.classList.add('is-big'); sizeLabel(); pad(); }
          return;
        }
        const f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(item.yt) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
        f.title = item.title || 'YouTube video';
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        f.addEventListener('load', () => f.classList.add('is-ready'));
        box.appendChild(f);
      }, wasOpen ? 140 : 420);
      titleEl.textContent = item.title || '';
      labelEl.textContent = item.label || 'Now playing';
      dock.querySelector('.pro-dock__count').textContent = String(pos + 1).padStart(2, '0') + ' / ' + String(queue.length).padStart(2, '0');
      dock.classList.toggle('is-single', queue.length < 2);
      requestAnimationFrame(() => { dock.classList.add('is-open'); pad(); });
      if (onChange) onChange(pos, item);
    };
    const open = (items, i, cb) => {
      if (onChange && onChange !== cb) onChange(-1, null);
      queue = items; onChange = cb || null; go(i);
    };
    const close = () => {
      if (!dock) return;
      dock.classList.remove('is-open');
      pad();
      if (onChange) onChange(-1, null);
      pos = -1; onChange = null;
      const vb = dock.querySelector('.pro-dock__video'); clearTimeout(vb._t);
      setTimeout(() => { if (pos < 0) { vb.innerHTML = ''; vb.style.backgroundImage = ''; } }, 500);
    };
    addEventListener('keydown', e => { if (e.key === 'Escape' && dock?.classList.contains('is-open')) close(); });

    /* Video cards (collaborations + remixes) */
    const cardQueue = () => [...document.querySelectorAll('.pc-video[data-yt], .pc-video[data-video]')].map(v => ({ yt: v.dataset.yt, video: v.dataset.video ? new URL(v.dataset.video, location.href).href : '', poster: v.dataset.poster ? new URL(v.dataset.poster, location.href).href : '', title: v.dataset.title, label: v.closest('#remixes') ? 'Remixes' : 'Collaborations', el: v }));
    const markCards = (p, item) => document.querySelectorAll('.pc-card').forEach(c => c.classList.toggle('is-playing', !!item && c.contains(item.el)));
    addEventListener('click', e => {
      const btn = e.target.closest('.pc-play');
      if (!btn) return;
      const v = btn.closest('.pc-video[data-yt], .pc-video[data-video]');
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
      /* the whole cover plays, not only the button */
      st.querySelector('.stage-screen').addEventListener('click', e => { if (!e.target.closest('.st-play')) open(items, sel, sync); });
    });
  }

  /* ---------- Project pages: full-screen viewer for the cover and gallery ---------- */
  if (page === 'project') {
    const shots = [...document.querySelectorAll('.pp-cover, .pp-shot')].filter(f => f.querySelector('img'));
    if (shots.length) {
      const title = (document.querySelector('.pp-head h1') || {}).textContent || '';
      const lb = document.createElement('div');
      lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', title + ' images');
      lb.innerHTML = '<div class="lb-top"><span class="lb-count"><b>01</b> / ' + String(shots.length).padStart(2, '0') + '</span><span class="lb-title"></span><button type="button" class="lb-close" aria-label="Close">CLOSE <span aria-hidden="true">✕</span></button></div>' +
        '<div class="lb-stage"><img class="lb-img" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><button type="button" class="lb-nav lb-prev" aria-label="Previous image">←</button><button type="button" class="lb-nav lb-next" aria-label="Next image">→</button></div>' +
        '<div class="lb-bot"><span class="lb-dots">' + shots.map(() => '<i></i>').join('') + '</span></div>';
      document.body.appendChild(lb);
      const img = lb.querySelector('.lb-img'), count = lb.querySelector('.lb-count b'), dots = [...lb.querySelectorAll('.lb-dots i')];
      lb.querySelector('.lb-title').textContent = title;
      let cur = 0, last = null;
      const full = f => { const im = f.querySelector('img'); const ss = im.getAttribute('srcset'); if (ss) { const c = ss.split(',').map(x => x.trim().split(/\s+/)); return new URL(c[c.length - 1][0], location.href).href; } return im.currentSrc || im.src; };
      let dir = 1;
      const show = i => {
        dir = i < cur ? -1 : 1;
        cur = (i + shots.length) % shots.length;
        const f = shots[cur], src = full(f), im = f.querySelector('img');
        const first = !lb.classList.contains('is-open');
        lb.style.setProperty('--dir', dir || 1);
        lb.classList.add('is-swap');
        let loaded = false, waited = first;
        const put = () => { if (!loaded || !waited) return; img.src = src; img.alt = im.alt; img.classList.toggle('is-mock', f.classList.contains('is-mock')); lb.classList.add('is-in'); lb.classList.remove('is-swap'); requestAnimationFrame(() => lb.classList.remove('is-in')); };
        const pre = new Image(); pre.onload = pre.onerror = () => { loaded = true; put(); };
        pre.src = src;
        if (!first) setTimeout(() => { waited = true; put(); }, 200);
        count.textContent = String(cur + 1).padStart(2, '0');
        dots.forEach((d, k) => d.classList.toggle('on', k === cur));
        [-1, 1].forEach(d => { const n = new Image(); n.src = full(shots[(cur + d + shots.length) % shots.length]); });
      };
      const openLb = i => { last = document.activeElement; show(i); lb.classList.add('is-open'); document.documentElement.classList.add('lb-lock'); lb.querySelector('.lb-close').focus({ preventScroll: true }); };
      const close = () => { lb.classList.remove('is-open'); document.documentElement.classList.remove('lb-lock'); if (last) last.focus({ preventScroll: true }); };
      shots.forEach((f, i) => {
        f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'View image ' + (i + 1) + ' of ' + shots.length + ' full screen');
        f.addEventListener('click', () => openLb(i));
        f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
      });
      lb.querySelector('.lb-close').addEventListener('click', close);
      lb.querySelector('.lb-prev').addEventListener('click', () => show(cur - 1));
      lb.querySelector('.lb-next').addEventListener('click', () => show(cur + 1));
      lb.querySelector('.lb-stage').addEventListener('click', e => { if (e.target.classList.contains('lb-stage')) close(); });
      document.addEventListener('keydown', e => {
        if (!lb.classList.contains('is-open')) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight') show(cur + 1);
        else if (e.key === 'ArrowLeft') show(cur - 1);
        else if (e.key === 'Tab') { const b = [...lb.querySelectorAll('button')]; const k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
      });
      let x0 = null, y0 = 0;
      lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      lb.addEventListener('touchend', e => {
        if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
        else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
      });
    }
  }

  /* ---------- About: credits index — hover a name, its record shows beside the list ---------- */
  const names = document.querySelector('.ab-names');
  const peek = document.querySelector('.ab-peek');
  if (names && peek && finePointer) {
    const pimg = peek.querySelector('img'), cap = peek.querySelector('figcaption');
    let on = null, out = 0;
    const show = a => {
      clearTimeout(out);
      if (on === a) return;
      if (on) on.classList.remove('is-on');
      on = a; a.classList.add('is-on');
      const src = new URL(a.dataset.cover, location.href).href;
      peek.classList.remove('is-letterbox');
      if (pimg.src !== src) {
        pimg.src = src;
        /* YouTube has no large still for some videos: fall back to the standard one and crop away its bars */
        if (a.dataset.yt) pimg.onload = () => { if (pimg.naturalWidth <= 120 && pimg.src === src) { pimg.onload = null; pimg.src = 'https://i.ytimg.com/vi/' + a.dataset.yt + '/hqdefault.jpg'; peek.classList.add('is-letterbox'); } };
        else pimg.onload = null;
      }
      const href = a.getAttribute('href');
      cap.textContent = a.querySelector('span').textContent + ' — ' + (href.includes('/art/') && !href.includes('#') ? 'view project →' : href.includes('#identity') ? 'identity →' : 'listen →');
      peek.classList.add('is-on'); names.classList.add('is-peeking');
    };
    const hide = () => { out = setTimeout(() => { if (on) on.classList.remove('is-on'); on = null; peek.classList.remove('is-on'); names.classList.remove('is-peeking'); }, 120); };
    names.addEventListener('pointerover', e => { const a = e.target.closest('.ab-n'); if (a) show(a); else hide(); });
    names.addEventListener('pointerleave', hide);
    names.addEventListener('focusin', e => { const a = e.target.closest('.ab-n'); if (a) show(a); });
    names.addEventListener('focusout', hide);
    new IntersectionObserver((en, io) => { if (en[0].isIntersecting) { io.disconnect(); names.querySelectorAll('.ab-n').forEach(a => { const i = new Image(); i.decoding = 'async'; i.src = a.dataset.cover; }); } }, { rootMargin: '300px' }).observe(names);
  }

  /* ---------- Press kit: copy a bio ---------- */
  document.querySelectorAll('.pk-copy[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const el = document.querySelector(btn.dataset.copy); if (!el) return;
      const text = [...el.querySelectorAll('p')].map(p => p.textContent.trim()).join('\n\n');
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (err) {
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
      }
      btn.textContent = ok ? 'Copied ✓' : 'Select & copy';
      btn.classList.toggle('is-done', ok);
      clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('is-done'); }, 1800);
    });
  });

  /* ---------- Projects: browse like a gallery — arrow keys, swipe, directional transition ---------- */
  if (page === 'project') {
    const prevA = document.querySelector('.pp-prev'), nextA = document.querySelector('.pp-next');
    const main = document.querySelector('.project-page');
    if (prevA && nextA && main) {
      /* fetch the neighbours ahead of time so the next page is already here */
      [prevA, nextA].forEach(a => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l); });
      let going = false;
      const go = (a, dir) => {
        if (going) return; going = true;
        try { sessionStorage.setItem('afk-dir', dir); } catch (err) {}
        location.href = a.href;
      };
      prevA.addEventListener('click', () => { try { sessionStorage.setItem('afk-dir', 'prev'); } catch (err) {} });
      nextA.addEventListener('click', () => { try { sessionStorage.setItem('afk-dir', 'next'); } catch (err) {} });
      document.addEventListener('keydown', e => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (document.documentElement.classList.contains('lb-lock')) return;
        const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); go(nextA, 'next'); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go(prevA, 'prev'); }
      });
      /* swipe: the page follows your finger, then lets go */
      const tip = document.createElement('div'); tip.className = 'pp-swipe'; tip.setAttribute('aria-hidden', 'true');
      tip.innerHTML = '<span class="pp-swipe-l">← ' + (prevA.querySelector('strong') || {}).textContent + '</span><span class="pp-swipe-r">' + (nextA.querySelector('strong') || {}).textContent + ' →</span>';
      document.body.appendChild(tip);
      let x0 = 0, y0 = 0, t0 = 0, mode = '', dx = 0;
      const reset = () => { main.style.transition = 'transform .45s cubic-bezier(.16,1,.3,1), opacity .45s ease'; main.style.transform = ''; main.style.opacity = ''; tip.className = 'pp-swipe'; setTimeout(() => { main.style.transition = ''; }, 460); };
      main.addEventListener('touchstart', e => {
        mode = ''; dx = 0;
        if (e.touches.length !== 1 || document.documentElement.classList.contains('lb-lock')) { mode = 'off'; return; }
        const p = e.touches[0];
        if (p.clientX < 24 || p.clientX > innerWidth - 24) { mode = 'off'; return; } /* leave the edges to the browser's back gesture */
        let n = e.target; while (n && n !== main) { if (n.scrollWidth > n.clientWidth + 2 && getComputedStyle(n).overflowX !== 'visible') { mode = 'off'; return; } n = n.parentElement; }
        x0 = p.clientX; y0 = p.clientY; t0 = Date.now();
      }, { passive: true });
      main.addEventListener('touchmove', e => {
        if (mode === 'off' || mode === 'y') return;
        const p = e.touches[0], mx = p.clientX - x0, my = p.clientY - y0;
        if (!mode) { if (Math.abs(mx) < 10 && Math.abs(my) < 10) return; mode = Math.abs(mx) > Math.abs(my) * 1.4 ? 'x' : 'y'; if (mode === 'y') return; }
        dx = mx;
        const k = Math.sign(dx) * Math.min(Math.abs(dx), innerWidth) ;
        main.style.transition = 'none';
        main.style.transform = 'translate3d(' + (k * 0.42).toFixed(1) + 'px,0,0)';
        main.style.opacity = (1 - Math.min(Math.abs(dx) / innerWidth, 1) * 0.35).toFixed(3);
        const ready = Math.abs(dx) > Math.min(110, innerWidth * 0.26);
        tip.className = 'pp-swipe is-on ' + (dx < 0 ? 'to-next' : 'to-prev') + (ready ? ' is-ready' : '');
      }, { passive: true });
      const end = () => {
        if (mode !== 'x') { mode = ''; return; }
        mode = '';
        const fast = Math.abs(dx) > 60 && Date.now() - t0 < 260;
        if (Math.abs(dx) > Math.min(110, innerWidth * 0.26) || fast) {
          main.style.transition = 'transform .3s cubic-bezier(.4,0,1,1), opacity .3s ease';
          main.style.transform = 'translate3d(' + (dx < 0 ? -40 : 40) + '%,0,0)'; main.style.opacity = '0';
          go(dx < 0 ? nextA : prevA, dx < 0 ? 'next' : 'prev');
          setTimeout(() => { if (going) return; reset(); }, 2500);
        } else reset();
      };
      main.addEventListener('touchend', end, { passive: true });
      main.addEventListener('touchcancel', () => { if (mode === 'x') reset(); mode = ''; }, { passive: true });
      addEventListener('pageshow', e => { if (e.persisted) { going = false; reset(); } });
      /* a small hint, once per visit */
      const pager = document.querySelector('.pp-pager');
      if (pager) {
        const h = document.createElement('p'); h.className = 'pp-hint';
        h.innerHTML = finePointer ? '<kbd>←</kbd><kbd>→</kbd> keys to browse' : 'Swipe to browse';
        pager.prepend(h);
      }
    }
  }
  /* direction of the page transition between projects */
  const vtDir = () => { try { return sessionStorage.getItem('afk-dir'); } catch (err) { return null; } };
  addEventListener('pageswap', e => { const d = vtDir(); if (e.viewTransition && d) e.viewTransition.types.add('pp-' + d); });
  addEventListener('pagereveal', e => { const d = vtDir(); try { sessionStorage.removeItem('afk-dir'); } catch (err) {} if (e.viewTransition && d) e.viewTransition.types.add('pp-' + d); });

  /* ---------- YouTube stills used as square covers: fall back when the large still is missing ---------- */
  document.querySelectorAll('img[data-yt]').forEach(img => {
    const check = () => {
      if (img.naturalWidth && img.naturalWidth <= 120 && !img.dataset.fb) {
        img.dataset.fb = '1'; img.src = 'https://i.ytimg.com/vi/' + img.dataset.yt + '/hqdefault.jpg';
        img.removeAttribute('srcset'); if (img.parentElement) img.parentElement.classList.add('is-letterbox');
      }
    };
    if (img.complete) check(); img.addEventListener('load', check);
    img.addEventListener('error', () => { if (!img.dataset.fb) { img.dataset.fb = '1'; img.src = 'https://i.ytimg.com/vi/' + img.dataset.yt + '/hqdefault.jpg'; if (img.parentElement) img.parentElement.classList.add('is-letterbox'); } });
  });

  /* ---------- About: the logo as a spinning chrome object ---------- */
  const chObj = document.querySelector('.ch-obj');
  if (chObj) {
    const stage = chObj.parentElement, shadow = stage.querySelector('.ch-shadow');
    const gold = stage.dataset.metal === 'gold';
    const N = innerWidth < 760 ? 16 : 26, depth = innerWidth < 760 ? 14 : 22;
    for (let i = 0; i < N; i++) {
      const l = document.createElement('div');
      const t = i / (N - 1), z = (t - .5) * depth;
      const face = i === 0 || i === N - 1;
      l.className = 'ch-l' + (face ? ' ch-face' : '');
      if (!face) {
        const k = Math.sin(t * Math.PI), c = (r, g, b) => 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
        l.style.background = gold
          ? 'linear-gradient(180deg,' + c(196 + 50 * k, 150 + 45 * k, 70 + 30 * k) + ',' + c(70 + 40 * k, 45 + 28 * k, 14 + 10 * k) + ' 55%,' + c(150 + 50 * k, 105 + 35 * k, 40 + 20 * k) + ')'
          : 'linear-gradient(180deg,' + c(150 + 70 * k, 154 + 70 * k, 160 + 70 * k) + ',' + c(40 + 40 * k, 42 + 40 * k, 46 + 40 * k) + ' 55%,' + c(110 + 50 * k, 96 + 40 * k, 94 + 40 * k) + ')';
      }
      l.style.transform = 'translateZ(' + z.toFixed(2) + 'px)';
      chObj.appendChild(l);
    }
    const faces = chObj.querySelectorAll('.ch-face');
    let ang = reduce ? -16 : -268, vel = reduce ? 0 : 420, base = reduce ? 0 : 16, drag = false, lx = 0, lt = 0, on = false, raf = 0, prev = 0;
    const draw = () => {
      const a = ((ang % 360) + 360) % 360;
      chObj.style.transform = 'rotateX(8deg) rotateY(' + ang.toFixed(2) + 'deg)';
      const sx = (50 - Math.sin(a * Math.PI / 180) * 70).toFixed(1) + '%';
      faces.forEach(f => f.style.setProperty('--sx', sx));
      shadow.style.setProperty('--sh', (0.35 + 0.65 * Math.abs(Math.cos(a * Math.PI / 180))).toFixed(3));
    };
    const tick = now => {
      const dt = Math.min(.05, (now - (prev || now)) / 1000); prev = now;
      if (!drag) { vel += (base - vel) * Math.min(1, dt * 1.6); ang += vel * dt; }
      draw();
      raf = on ? requestAnimationFrame(tick) : 0;
    };
    new IntersectionObserver(en => { on = en[0].isIntersecting; if (on && !raf) { prev = 0; raf = requestAnimationFrame(tick); } }, { rootMargin: '100px' }).observe(stage);
    draw();
    const hint = stage.parentElement.querySelector('.ch-hint'); if (hint && !finePointer) hint.textContent = 'Swipe to spin';
    window.__chSet = a => { ang = a; base = 0; vel = 0; draw(); };
    stage.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; lt = performance.now(); vel = 0; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => {
      if (!drag) return;
      const now = performance.now(), dx = e.clientX - lx; lx = e.clientX;
      ang += dx * 0.5; vel = dx * 0.5 / Math.max(.008, (now - lt) / 1000); lt = now;
      if (!raf) draw();
    });
    const up = () => { if (!drag) return; drag = false; vel = Math.max(-900, Math.min(900, vel)); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  }
})();
