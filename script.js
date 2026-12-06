(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = window.SITE || {};
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const safeUrl = u => { u = String(u || '').trim(); if (!u) return ''; if (/^(videos|images)\/[\w.\-]+$/.test(u)) return u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
  root.classList.add('js');

  /* ---------- loader ---------- */
  (() => {
    const L = $('#loader'); if (!L) return;
    const num = $('#ldNum'), bar = $('#ldBar'); let n = 0, closed = false;
    const close = () => { if (closed) return; closed = true; num.textContent = '100'; bar.style.width = '100%'; setTimeout(() => { L.classList.add('done'); document.body.classList.remove('lock'); setTimeout(() => L.remove(), 800); }, 150); };
    if (reduce) return close();
    document.body.classList.add('lock');
    const t = setInterval(() => { n = Math.min(100, n + 6 + Math.random() * 10); num.textContent = Math.floor(n); bar.style.width = n + '%'; if (n >= 100) { clearInterval(t); close(); } }, 60);
    setTimeout(close, 2500);
  })();

  /* ---------- contact links ---------- */
  const wa = txt => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(txt)}`;
  const setHref = (id, href) => { const e = $(id); if (e && href) e.href = href; };
  setHref('#heroWa', wa("Hi Humaiz, mujhe apni website banwani hai."));
  setHref('#ctWa', wa("Hi Humaiz, mujhe apni website banwani hai."));
  setHref('#ctMail', `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(S.email)}&su=${encodeURIComponent('Project inquiry')}`);
  setHref('#ctTel', 'tel:' + S.phone);
  setHref('#ctIg', 'https://www.instagram.com/' + S.instagram);
  const cv = $('#cvBtn'); if (cv && S.cv) { cv.href = S.cv; cv.hidden = false; }
  $('#yr').textContent = new Date().getFullYear();

  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }
  $('#copyMail').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(S.email); toast('Email copy ho gaya ✓'); }
    catch { const r = document.createRange(); r.selectNode($('#mailTxt')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('Email select ho gaya, Ctrl+C dabayein'); }
  });

  /* ---------- theme ---------- */
  $('#themeBtn').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); store.set('theme', next);
    const m = $('meta[name=theme-color]'); if (m) m.content = next === 'dark' ? '#0a0a0d' : '#f5f2ea';
  });

  /* ---------- nav ---------- */
  const nav = $('#nav'), links = $('#links'), burger = $('#burger');
  const onScroll = () => nav.classList.toggle('stuck', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.addEventListener('click', () => { const o = links.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  links.addEventListener('click', e => { if (e.target.closest('a')) { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('.links a:not(.btn)').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- reveal ---------- */
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; rv.observe(el); });

  /* ---------- typed word ---------- */
  (() => {
    const el = $('#typed'); if (!el) return; if (reduce) return;
    const words = ['full-stack', 'responsive', 'modern', 'secure']; let w = 0, c = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      if (del) { c--; el.textContent = word.slice(0, c); if (c === 0) { del = false; w = (w + 1) % words.length; } setTimeout(tick, 55); }
      else { c++; el.textContent = words[w].slice(0, c); if (c === words[w].length) { del = true; return setTimeout(tick, 1900); } setTimeout(tick, 95); }
    };
    setTimeout(tick, 2600);
  })();

  /* ---------- hero spotlight + tilt (desktop only) ---------- */
  if (fine && !reduce) {
    const hero = $('.hero'); let pend = false, ex = 0, ey = 0;
    hero.addEventListener('pointermove', e => { ex = e.clientX; ey = e.clientY; if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', (ex - r.left) + 'px'); hero.style.setProperty('--my', (ey - r.top) + 'px'); }); });
    const tilt = (el, max) => {
      let p = false, X = 0, Y = 0;
      el.addEventListener('pointermove', e => { X = e.clientX; Y = e.clientY; if (p) return; p = true; requestAnimationFrame(() => { p = false; const r = el.getBoundingClientRect(); const px = (X - r.left) / r.width - .5, py = (Y - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateY(-4px)`; el.style.setProperty('--x', (px + .5) * 100 + '%'); el.style.setProperty('--y', (py + .5) * 100 + '%'); }); });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    };
    window.__tilt = tilt; $$('.tilt').forEach(e => tilt(e, 9));
    $$('.card').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));
  }

  /* ---------- projects ---------- */
  const LIST = (typeof PROJECTS !== 'undefined' && Array.isArray(PROJECTS)) ? PROJECTS : [];
  const grid = $('#grid'), empty = $('#empty'), pc = $('#projCount');
  pc.textContent = String(LIST.length).padStart(2, '0');
  const stCls = s => s === 'Live' ? 'live' : s === 'Demo' ? 'demo' : 'soon';
  const ytId = u => { const m = String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/); return m ? m[1] : ''; };

  function card(p, i) {
    const img = safeUrl(p.image), vid = safeUrl(p.video);
    const b = document.createElement('button');
    b.className = 'pcard'; b.type = 'button'; b.dataset.type = p.type || ''; b.style.animationDelay = Math.min(i, 8) * 60 + 'ms';
    b.innerHTML = `
      <div class="thumb ${img ? '' : 'gen'}">
        ${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : `<span class="big">${esc((p.title || '?').trim().charAt(0).toUpperCase())}</span>`}
        <span class="num">${String(i + 1).padStart(2, '0')}</span>
        ${vid ? '<span class="play"><span>▶</span></span>' : ''}
      </div>
      <div class="pbody">
        <div class="pbadges">${p.type ? `<span class="tb">${esc(p.type)}</span>` : ''}${p.status ? `<span class="sb ${stCls(p.status)}">${esc(p.status)}</span>` : ''}</div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
        <div class="tags">${(p.tags || []).slice(0, 5).map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <span class="pfoot">${vid ? '▶ Watch demo' : 'View details'} <span>→</span></span>
      </div>`;
    b.addEventListener('click', () => openModal(p));
    if (fine && !reduce && window.__tilt) window.__tilt(b, 5);
    return b;
  }
  function render(f) {
    grid.innerHTML = ''; let n = 0;
    LIST.forEach((p, i) => { if (f === 'All' || p.type === f) { grid.appendChild(card(p, i)); n++; } });
    empty.hidden = n > 0; empty.textContent = LIST.length ? 'Is category mein abhi koi project nahi.' : 'Projects jald aa rahe hain.';
  }
  render('All');
  $('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#filters button').forEach(x => x.classList.toggle('on', x === b)); render(b.dataset.f); });

  /* ---------- modal ---------- */
  const modal = $('#modal'), player = $('#mPlayer'); let lastFocus = null;
  function openModal(p) {
    lastFocus = document.activeElement;
    const vid = safeUrl(p.video), img = safeUrl(p.image), id = ytId(vid);
    player.innerHTML = '';
    if (vid && id) player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(p.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    else if (vid) { const v = document.createElement('video'); v.src = vid; v.controls = true; v.autoplay = true; v.playsInline = true; if (img) v.poster = img; player.appendChild(v); }
    else if (img) player.innerHTML = `<img src="${esc(img)}" alt="">`;
    player.hidden = !player.firstChild;
    $('#mType').textContent = p.type || ''; $('#mType').hidden = !p.type;
    const st = $('#mStatus'); st.textContent = p.status || ''; st.className = 'sb ' + stCls(p.status); st.hidden = !p.status;
    $('#mTitle').textContent = p.title; $('#mDesc').textContent = p.description;
    $('#mCase').innerHTML = (p.goal ? `<div><h4>The goal</h4><p>${esc(p.goal)}</p></div>` : '') + (p.built ? `<div><h4>What I built</h4><p>${esc(p.built)}</p></div>` : '');
    $('#mTags').innerHTML = (p.tags || []).map(t => `<span>${esc(t)}</span>`).join('');
    const link = safeUrl(p.link), gh = safeUrl(p.github);
    $('#mActions').innerHTML = (link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">Live site ↗</a>` : '') + (gh ? `<a class="btn ghost" href="${esc(gh)}" target="_blank" rel="noopener">GitHub ↗</a>` : '') +
      `<a class="btn ghost" href="${esc(wa('Hi Humaiz, mujhe "' + p.title + '" jaisa project banwana hai.'))}" target="_blank" rel="noopener">Want something like this?</a>`;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
    $('#mClose').focus({ preventScroll: true });
  }
  function closeModal() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock');
    player.innerHTML = ''; if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $('#mClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
})();
