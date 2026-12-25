(() => {
  const C = window.CONTENT;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const money = n => Math.round(n).toLocaleString('en-US');

  gsap.registerPlugin(ScrollTrigger);

  // Runs fn(true/false) as the element enters and leaves the screen.
  const onScreen = (el, fn, opts) => new IntersectionObserver(e => fn(e[e.length - 1].isIntersecting), opts).observe(el);

  /* ---------- Smooth scroll ---------- */
  let lenis;
  if (!calm) {
    lenis = new Lenis({ lerp: .12 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Nav: slims into glass once the page moves ---------- */
  const nav = $('.nav'), menu = $('#menu'), toggle = $('.nav__toggle'), drops = $$('.drop');
  const stick = () => nav.classList.toggle('is-stuck', scrollY > 58);
  addEventListener('scroll', stick, { passive: true }); stick();
  const setMenu = open => { menu.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', open); };
  const setDrop = (d, open) => { d.classList.toggle('is-open', open); $('button', d).setAttribute('aria-expanded', open); };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  drops.forEach(d => {
    $('button', d).addEventListener('click', e => { if (!mouse || !e.detail) setDrop(d, !d.classList.contains('is-open')); });
    if (mouse) { d.addEventListener('pointerenter', () => setDrop(d, true)); d.addEventListener('pointerleave', () => setDrop(d, false)); }
    d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget)) setDrop(d, false); });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); drops.forEach(d => setDrop(d, false)); } });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    setMenu(false); drops.forEach(d => setDrop(d, false));
    if (!lenis) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : id, { offset: id === '#top' ? 0 : -60, duration: 1.3 });
  }));

  /* ---------- Words: split once, reveal per heading ---------- */
  const split = el => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    if (!/^H\d$/.test(el.tagName)) el.setAttribute('role', 'text');
    [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3) return;
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p.trim()) return f.append(p ? ' ' : '');
        const w = document.createElement('span'), s = document.createElement('span');
        w.className = 'w'; w.setAttribute('aria-hidden', 'true'); s.textContent = p; w.append(s); f.append(w);
      });
      n.replaceWith(f);
    });
    return $$('.w > span', el);
  };
  const once = (trigger, start = 'top 86%') => ({ trigger, start, once: true });
  $$('[data-words]').forEach(el => {
    if (!calm) {
      const first = !!el.closest('.hero');
      gsap.from(split(el), { yPercent: 115, duration: 1, ease: 'expo.out', stagger: first ? .07 : .035, delay: first ? .1 : 0, scrollTrigger: first ? null : once(el) });
    }
    el.classList.add('ready');
  });
  $$('[data-rise]').forEach(el => {
    if (!calm) gsap.from(el, { y: 26, opacity: 0, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: once(el, 'top 92%') });
    el.classList.add('ready');
  });

  /* ---------- Hero, film ---------- */
  const film = $('.film'), play = $('.film__btn');
  if (!calm) {
    gsap.from('.hero > p, .hero__cta > *', { y: 20, opacity: 0, duration: .9, delay: .45, stagger: .08, ease: 'expo.out', clearProps: 'transform,opacity' });
    gsap.from('.film > img', { scale: 1.12, duration: 1.8, ease: 'expo.out' });
    gsap.to('.film > img', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: film, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  // The Watch Demo button follows the pointer across the photo and returns to the centre.
  if (mouse && !calm) {
    const x = gsap.quickTo(play, 'x', { duration: .7, ease: 'power3' }), y = gsap.quickTo(play, 'y', { duration: .7, ease: 'power3' });
    film.addEventListener('pointermove', e => {
      const b = film.getBoundingClientRect(), mx = b.width / 2 - 130, my = b.height / 2 - 50;
      x(gsap.utils.clamp(-mx, mx, e.clientX - b.left - b.width / 2)); y(gsap.utils.clamp(-my, my, e.clientY - b.top - b.height / 2));
    });
    film.addEventListener('pointerleave', () => { x(0); y(0); });
  }
  if (!calm) gsap.from('.service', { y: 34, opacity: 0, duration: .9, ease: 'expo.out', stagger: .08, clearProps: 'transform,opacity', scrollTrigger: once('.services', 'top 82%') });

  /* ---------- Client logos: opposite rows, quicker while you scroll ---------- */
  const strips = $$('.strip').map((el, i) => {
    const set = `<ul>${C.logos.map(([n, w, h]) => `<li><img src="assets/logos/${n}.webp" alt="" width="${w}" height="${h}"></li>`).join('')}</ul>`;
    el.innerHTML = set.repeat(Math.max(2, Math.ceil(innerWidth / 1400) + 1));
    return { sets: $$('ul', el), x: i ? 760 : 1300, dir: i ? 1 : -1 };
  });
  const place = s => { const w = s.sets[0].offsetWidth; s.x = ((s.x % w) + w) % w; s.sets.forEach(u => { u.style.transform = `translate3d(${(-s.x).toFixed(1)}px,0,0)`; }); };
  strips.forEach(place);
  if (!calm) {
    let live = false;
    onScreen($('.clients'), v => { live = v; });
    gsap.ticker.add((t, dt) => {
      if (!live) return;
      const boost = 1 + Math.min(Math.abs(lenis.velocity) * .1, 5);
      strips.forEach(s => { s.x -= s.dir * dt * .035 * boost; place(s); });
    });
  }

  /* ---------- Stats: digits roll like an order counter ---------- */
  $$('[data-roll]').forEach((el, k) => {
    const text = el.textContent;
    if (calm) return;
    el.setAttribute('role', 'text'); el.setAttribute('aria-label', text);
    el.innerHTML = [...text].map(c => /\d/.test(c) ? `<span class="reel" aria-hidden="true"><s>${c}</s><i>${Array.from({ length: 11 + +c }, (_, n) => `<span>${n % 10}</span>`).join('')}</i></span>` : `<span aria-hidden="true">${c}</span>`).join('');
    $$('.reel > i', el).forEach((r, i) => {
      const n = r.children.length;
      gsap.fromTo(r, { xPercent: -50, yPercent: 0 }, { yPercent: -100 * (n - 1) / n, duration: 1.7 + i * .25, delay: k * .12, ease: 'expo.inOut', scrollTrigger: once(el, 'top 92%') });
    });
  });
  if (!calm) gsap.from('.stats li', { y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, scrollTrigger: once('.stats') });
  if (!calm) $$('.rule').forEach(r => gsap.fromTo(r, { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: 'expo.inOut', scrollTrigger: once(r, 'top 95%') }));

  /* ---------- Dashboard: orders keep coming in while you watch ---------- */
  const cluster = $('.cluster'), tabs = $$('.dash aside li'), bar = $('.dash aside i');
  const tab = n => { tabs.forEach((t, i) => t.classList.toggle('on', i === n)); bar.style.transform = `translateY(${n * 3.3}em)`; };
  tab(0);
  if (!calm) {
    gsap.from('.cluster__in > *', { y: 70, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: once(cluster, 'top 78%') });
    gsap.from('.venues li img', { scale: 0, duration: .8, ease: 'back.out(1.8)', stagger: .08, delay: .5, scrollTrigger: once(cluster, 'top 70%') });
    const sales = { v: 980280 }, out = $('[data-sales]'), scans = $('[data-scans]');
    let n = 0, count = 152, live = false;
    onScreen(cluster, v => { live = v; });
    gsap.ticker.add((() => { let last = 0; return t => {
      if (!live || t - last < 2.6) return;
      last = t; tab(++n % tabs.length);
      scans.textContent = ++count;
      gsap.to(sales, { v: sales.v + gsap.utils.random(2400, 9600, 100), duration: 1.1, ease: 'power3.out', onUpdate: () => { out.textContent = money(sales.v); } });
    }; })());
    if (mouse) {
      const area = $('.smart');
      const layers = $$('[data-depth]').map(el => ({ d: +el.dataset.depth, x: gsap.quickTo(el, 'xPercent', { duration: 1, ease: 'power3' }), r: gsap.quickTo(el, 'rotation', { duration: 1, ease: 'power3' }) }));
      area.addEventListener('pointermove', e => { const p = e.clientX / innerWidth - .5; layers.forEach(l => { l.x(p * -l.d * .35); l.r(p * l.d * .1); }); });
      area.addEventListener('pointerleave', () => layers.forEach(l => { l.x(0); l.r(0); }));
    }
  }

  /* ---------- Countries ---------- */
  $('.map').innerHTML = C.regions.map(r => `<div class="region"><h3>${r.name}</h3><ul class="chips">${r.places.map(([n, f, c]) => `<li class="chip${c ? '' : ' chip--soon'}"><img src="assets/icons/${f}.svg" alt="" loading="lazy"><span><b>${n}</b><span class="dashy"> - </span>${c ? c + ' Businesses' : 'Coming soon'}</span></li>`).join('')}</ul></div>`).join('');
  if (!calm) gsap.from('.chip', { scale: .8, opacity: 0, duration: .8, ease: 'back.out(1.5)', stagger: .035, clearProps: 'transform,opacity', scrollTrigger: once('.map', 'top 82%') });

  /* ---------- Card 1: drag to see the month grow ---------- */
  const range = $('#earn'), total = $('.earn output'), inc = $('[data-inc]');
  const earn = () => {
    const v = +range.value, rise = v * 47 / 65.4;
    // The fill has to meet the centre of the handle, which stops half its width from each end.
    range.style.setProperty('--v', `calc(${v}% + ${(1.2 - v * .024).toFixed(3)}em)`);
    total.textContent = '$' + money(126408 / 1.47 * (1 + rise / 100));
    inc.textContent = `${Math.round(rise)}% Increase`;
  };
  range.addEventListener('input', () => { if (intro) intro.kill(); earn(); });
  let intro;
  earn();
  if (!calm) {
    const o = { v: 12 };
    intro = gsap.to(o, { v: 65.4, duration: 1.8, delay: .3, ease: 'expo.inOut', onUpdate: () => { range.value = o.v; earn(); }, scrollTrigger: once('.earn', 'top 75%') });
    gsap.from('.card', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .1, clearProps: 'transform,opacity', scrollTrigger: once('.cards', 'top 80%') });
  }

  /* ---------- Card 2: each cost turns into a saving in the middle ---------- */
  const ledger = $('.ledger');
  ledger.innerHTML = C.ledger.map(([, c]) => `<li style="--c:${c}"><i><img src="assets/icons/q.svg" alt=""><img src="assets/icons/bank.svg" alt=""></i><span></span><b></b></li>`).join('');
  const rows = $$('li', ledger), R = rows.length;
  let turn = 0;
  const lay = animate => rows.forEach((el, i) => {
    const slot = (i - turn % R + R) % R, on = slot === 1;
    el.classList.toggle('on', on);
    $('span', el).textContent = on ? 'Amount Saved' : 'Amount Lost';
    $('b', el).textContent = (on ? '+$' : '-$') + C.ledger[i][0];
    const y = slot * 8.4, wrap = slot === R - 1;
    if (!animate) return gsap.set(el, { y: y + 'em', autoAlpha: wrap ? 0 : 1 });
    if (wrap) gsap.timeline().to(el, { y: '-8.4em', autoAlpha: 0, duration: .7, ease: 'expo.inOut' }).set(el, { y: y + 'em' });
    else gsap.to(el, { y: y + 'em', autoAlpha: 1, duration: .7, ease: 'expo.inOut' });
  });
  lay();

  /* ---------- Card 3: live notes ---------- */
  const note = $('[data-notes]');
  let said = 0;
  const say = () => gsap.timeline().to(note, { y: -12, opacity: 0, duration: .22, ease: 'power2.in' }).add(() => { note.textContent = C.notes[++said % C.notes.length]; }).fromTo(note, { y: 14 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out' });
  if (!calm) {
    let live = false, last = 0, k = 0;
    onScreen($('.cards'), v => { live = v; }, { threshold: .15 });
    gsap.ticker.add(t => {
      if (!live) { last = t; return; }
      if (t - last < 1.6) return;
      last = t;
      if (k++ % 2) say(); else { turn++; lay(true); }
    });
  }

  /* ---------- Testimonials + comparison ---------- */
  if (!calm) {
    $$('.quote').forEach(q => gsap.from(q, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: once(q, 'top 90%') }));
    // Both lists deal out from the stack. QuickMenu is done while the others are still on their first card.
    const deal = (side, duration, stagger) => gsap.from($$('li', side), { y: (i, el) => -el.offsetTop, scale: i => 1 - i * .04, opacity: i => i ? 0 : 1, duration, stagger, ease: 'expo.inOut', scrollTrigger: once(side, 'top 60%') });
    deal($('.side--others'), 1.5, .5);
    deal($('.side--us'), .7, .08);
  }

  /* ---------- Closing ---------- */
  if (!calm) {
    gsap.fromTo('.closing__photo img', { yPercent: -10, scale: 1.08 }, { yPercent: 0, scale: 1, ease: 'none', transformOrigin: '50% 0', scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.from('.partner', { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: once('.partner', 'top 95%') });
    const lit = $('[data-light]');
    gsap.fromTo(split(lit), { opacity: .2 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: lit, start: 'top 85%', end: 'top 50%', scrub: .4 } });
  }
  // The tail of the Q points at the pointer.
  const q = $('.foot__q');
  if (!calm) {
    gsap.from(q, { rotation: -200, scale: .6, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: once(q, 'top 95%') });
    if (mouse) {
      const foot = $('.foot__in');
      let goal = 0;
      foot.addEventListener('pointermove', e => {
        const b = q.getBoundingClientRect();
        const want = Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI - 45;
        goal += ((want - goal) % 360 + 540) % 360 - 180; // shortest way round
        gsap.to(q, { rotation: goal, scale: 1, opacity: 1, duration: .9, ease: 'power3', overwrite: true });
      });
      foot.addEventListener('pointerleave', () => { goal = 360 * Math.round(goal / 360); gsap.to(q, { rotation: goal, duration: 1.2, ease: 'elastic.out(1,.6)', overwrite: true }); });
    }
  }

  /* ---------- Demo: scan, browse, order ---------- */
  const demo = $('.demo'), screen = $('.phone__screen'), steps = $$('.demo li');
  const M = C.menu, naira = n => '₦' + money(n);
  let cart;
  const show = (n, html) => {
    steps.forEach((s, i) => s.classList.toggle('on', i === n));
    const v = document.createElement('div');
    v.className = 'view view--' + ['scan', 'menu', 'done'][n]; v.innerHTML = html;
    const old = [...screen.children];
    screen.append(v);
    if (calm || !old.length) old.forEach(o => o.remove());
    else { gsap.from(v, { yPercent: 100, duration: .6, ease: 'expo.out', clearProps: 'transform', onComplete: () => old.forEach(o => o.remove()) }); }
    return v;
  };
  const scan = () => {
    cart = M.items.map(() => 0);
    $('button', show(0, `<b>${M.venue}</b><button aria-label="Scan the code"><img src="assets/icons/qr.svg" alt=""></button><small>Tap the code, or scan it with <br>your own phone</small>`)).addEventListener('click', browse);
  };
  const browse = () => {
    const v = show(1, `<header><img src="assets/img/pasta.webp" alt=""><div><b>${M.venue}</b><small>${M.table}</small></div></header>${M.items.map(([n, d, p], i) => `<div class="dish"><div><b>${n}</b>${d}<br><em>${naira(p)}</em></div><button data-i="${i}" aria-label="Add ${n}">+</button></div>`).join('')}<button class="btn btn--black" disabled>Add something tasty</button>`);
    const go = $('.btn', v);
    v.addEventListener('click', e => {
      const b = e.target.closest('[data-i]');
      if (!b) return;
      b.textContent = ++cart[b.dataset.i];
      go.disabled = false; go.textContent = `Place order · ${naira(cart.reduce((s, c, i) => s + c * M.items[i][2], 0))}`;
      if (!calm) gsap.fromTo(b, { scale: 1.3 }, { scale: 1, duration: .5, ease: 'back.out(2.5)', clearProps: 'transform' });
    });
    go.addEventListener('click', done);
  };
  const done = () => {
    const v = show(2, `<svg viewBox="0 0 84 84" fill="none"><circle cx="42" cy="42" r="42" fill="#09f"/><path d="m26 43 11 11 22-23" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/></svg><b>Order sent to the kitchen</b><p>${M.table} · ${naira(cart.reduce((s, c, i) => s + c * M.items[i][2], 0))}</p><button class="btn btn--black">Start again</button>`);
    if (!calm) gsap.fromTo($('path', v), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, delay: .35, ease: 'power2.out' });
    $('.btn', v).addEventListener('click', scan);
  };
  const openDemo = () => { setMenu(false); screen.innerHTML = ''; scan(); demo.showModal(); lenis && lenis.stop(); };
  $$('[data-demo]').forEach(b => b.addEventListener('click', openDemo));
  $('.demo__close').addEventListener('click', () => demo.close());
  demo.addEventListener('click', e => { if (e.target === demo) demo.close(); });
  demo.addEventListener('close', () => lenis && lenis.start());
  demo.setAttribute('data-lenis-prevent', '');
  if (location.hash === '#demo') { openDemo(); browse(); }

  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
