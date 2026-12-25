/* ==========================================================================
   Arya Padhariya — Portfolio
   Motion layer: GSAP + ScrollTrigger + Draggable + Lenis (all vendored locally)
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var D = window.SITE_DATA || {};
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var lenis = null;
  var menuOpen = false;

  /* ------------------------------------------------------------------
     1. Content from data.js
  ------------------------------------------------------------------- */
  function renderContent() {
    // Email, resume, links
    var email = D.email || 'arrrya.14@gmail.com';
    var mail = $('[data-mail]');
    if (mail) { mail.href = 'mailto:' + email; $('span', mail).textContent = email; }
    var menuFoot = $('.menu-foot'); if (menuFoot) menuFoot.textContent = email;

    var resume = $('[data-resume]');
    if (resume && D.resume) resume.href = D.resume;

    var li = $('[data-linkedin]');
    if (li && D.linkedin) { li.href = D.linkedin; li.hidden = false; }

    var sb = $('[data-streambeaz]');
    if (sb && D.streambeaz) sb.href = D.streambeaz;

    // Internship learning log
    var log = $('[data-log]');
    if (log && D.log) {
      D.log.forEach(function (e) {
        var item = el('li');
        item.appendChild(el('time', '', e.date || ''));
        item.appendChild(el('h4', '', e.title || ''));
        if (e.text) item.appendChild(el('p', '', e.text));
        log.appendChild(item);
      });
    }

    // Testimonials
    var track = $('[data-car-track]');
    var list = (D.testimonials || []).filter(function (t) { return t && t.quote; });
    if (track) {
      list.forEach(function (t) {
        var card = el('li', 't-card');
        card.appendChild(el('span', 't-mark', '\u201C'));
        var q = el('p', 't-quote', t.quote);
        card.appendChild(q);
        var who = el('div', 't-who');
        var initials = (t.name || '?').split(/\s+/).map(function (p) { return p.charAt(0); }).slice(0, 2).join('').toUpperCase();
        who.appendChild(el('span', 't-av', initials));
        var info = el('div');
        info.appendChild(el('div', 't-name', t.name || ''));
        if (t.role) info.appendChild(el('div', 't-role', t.role));
        who.appendChild(info);
        card.appendChild(who);
        track.appendChild(card);
      });
    }

    // Optional images: use them only if the files exist
    var pol = $('[data-polaroid]');
    if (pol && D.dayOnePhoto) {
      var pim = $('img', pol);
      pim.addEventListener('load', function () { pol.hidden = false; refreshLater(); });
      pim.src = D.dayOnePhoto;
    }

    // Greeting based on the visitor's local time
    var g = $('[data-greeting]');
    if (g) {
      var h = new Date().getHours();
      g.textContent = h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 17 ? 'Good afternoon' : h >= 17 && h < 22 ? 'Good evening' : 'Still up? Hi';
    }
  }

  var refreshTimer = null;
  function refreshLater() {
    if (!window.ScrollTrigger) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () { window.ScrollTrigger.refresh(); }, 250);
  }

  /* ------------------------------------------------------------------
     2. Things that never need GSAP
  ------------------------------------------------------------------- */
  function initClock() {
    var c = $('[data-clock]');
    if (!c || !window.Intl) return;
    var fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    function tick() { c.textContent = fmt.format(new Date()).toUpperCase(); }
    tick(); setInterval(tick, 1000);
  }

  function initCopy() {
    var btn = $('[data-copy]'), toast = $('[data-toast]');
    if (!btn) return;
    var tmr;
    function show(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(tmr);
      tmr = setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }
    function fallback(text) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); return ok;
    }
    btn.addEventListener('click', function () {
      var text = D.email || 'arrrya.14@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { show('Email copied'); }, function () { show(fallback(text) ? 'Email copied' : 'Press Ctrl+C to copy'); });
      } else { show(fallback(text) ? 'Email copied' : 'Press Ctrl+C to copy'); }
    });
  }

  function initCarousel() {
    var car = $('[data-car]'), cards = $$('.t-card');
    if (!car || !cards.length) return;
    var prev = $('[data-prev]'), next = $('[data-next]'), label = $('[data-count-label]');
    function step() { return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : car.clientWidth; }
    function update() {
      var s = step(), i = Math.min(cards.length - 1, Math.max(0, Math.round(car.scrollLeft / s)));
      if (car.scrollLeft >= car.scrollWidth - car.clientWidth - 4) i = cards.length - 1;
      if (label) label.textContent = pad(i + 1) + ' / ' + pad(cards.length);
      if (prev) prev.disabled = car.scrollLeft <= 4;
      if (next) next.disabled = car.scrollLeft >= car.scrollWidth - car.clientWidth - 4;
    }
    if (prev) prev.addEventListener('click', function () { car.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { car.scrollBy({ left: step(), behavior: 'smooth' }); });
    car.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); car.scrollBy({ left: step(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); car.scrollBy({ left: -step(), behavior: 'smooth' }); }
    });

    // drag to scroll with a mouse (touch already scrolls natively)
    var down = false, sx = 0, sl = 0;
    car.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; sx = e.clientX; sl = car.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!car.classList.contains('is-dragging') && Math.abs(dx) > 4) car.classList.add('is-dragging');
      if (car.classList.contains('is-dragging')) car.scrollLeft = sl - dx;
    });
    function end() {
      if (!down) return;
      down = false;
      if (car.classList.contains('is-dragging')) {
        car.classList.remove('is-dragging');
        var i = Math.round(car.scrollLeft / step());
        car.scrollTo({ left: i * step(), behavior: 'smooth' });
      }
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    update();
  }

  /* basic menu (used if GSAP is unavailable) */
  function initBasic() {
    var menu = $('#menu'), btn = $('.menu-btn');
    if (btn && menu) {
      btn.addEventListener('click', function () {
        var open = !menu.classList.contains('is-open');
        menu.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      });
      $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }); });
    }
    root.classList.add('anim-fail');
    var pl = $('.preloader'); if (pl) pl.style.display = 'none';
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var t = $(id); if (!t) return;
        e.preventDefault(); t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  /* ------------------------------------------------------------------
     3. Split text helper (keeps inline markup such as <em>)
  ------------------------------------------------------------------- */
  function splitText(node, opts) {
    opts = opts || {};
    var by = opts.by || 'words', mask = !!opts.mask, hide = opts.hide !== false;
    var out = [];
    if (/^H[1-6]$/.test(node.tagName) && !node.hasAttribute('aria-label')) node.setAttribute('aria-label', node.textContent.replace(/\s+/g, ' ').trim());
    var labelled = node.hasAttribute('aria-label');
    function walk(parent) {
      Array.prototype.slice.call(parent.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = el('span', 'sw');
            if (labelled && hide) w.setAttribute('aria-hidden', 'true');
            if (by === 'chars') {
              Array.prototype.forEach.call(p, function (ch) { var c = el('span', 'sc', ch); w.appendChild(c); out.push(c); });
            } else {
              var inner = el('span', 'si', p); w.appendChild(inner); out.push(inner);
            }
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    }
    walk(node);
    node.classList.add('is-split');
    if (mask) node.classList.add('is-mask');
    return out;
  }

  /* ------------------------------------------------------------------
     4. Motion
  ------------------------------------------------------------------- */
  function initMotion() {
    var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
    var plugins = [ScrollTrigger];
    if (window.Draggable) plugins.push(window.Draggable);
    if (window.InertiaPlugin) plugins.push(window.InertiaPlugin);
    gsap.registerPlugin.apply(gsap, plugins);
    gsap.config({ nullTargetWarn: false });

    var hero = $('.hero');
    var nameEl = $('.hero-name');

    /* ---- smooth scroll ---- */
    if (window.Lenis) {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      lenis.stop();
    }

    /* ---- prepare split text ---- */
    nameEl.classList.add('is-intro');
    $$('[data-line]', nameEl).forEach(function (l) { splitText(l, { by: 'chars' }); });

    $$('[data-split]').forEach(function (h) {
      var words = splitText(h, { by: 'words', mask: true });
      gsap.set(words, { yPercent: 118 });
      ScrollTrigger.create({
        trigger: h, start: 'top 88%', once: true,
        onEnter: function () { gsap.to(words, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.06 }); }
      });
    });

    var lead = $('[data-scrub]');
    var leadWords = lead ? splitText(lead, { by: 'words', hide: false }) : [];
    if (leadWords.length) gsap.set(leadWords, { opacity: 0.14 });

    /* ---- stickers ---- */
    gsap.set('.s-now', { rotation: -5 });
    gsap.set('.s-pill', { rotation: 7 });
    $$('[data-sticker]').forEach(function (s) { s.setAttribute('data-cursor', 'Drag'); });

    /* ============ Preloader → hero intro ============ */
    var pl = $('.preloader');
    var counter = $('[data-count]');
    var heroPlayed = false;

    function heroIn() {
      if (heroPlayed) return; heroPlayed = true;
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('.hero-name .sc', { yPercent: 118, rotate: 9, duration: 1.3, stagger: 0.04 }, 0)
        .from('.hello', { y: 30, opacity: 0, duration: 1 }, 0.1)
        .from('.hero-top > *', { y: -20, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.2)
        .from('.nav > *', { y: -70, opacity: 0, duration: 1, stagger: 0.1 }, 0.35)
        .from('[data-sticker] .sticker-in', { scale: 0, rotate: -40, duration: 1.3, ease: 'elastic.out(1,.55)', stagger: 0.12 }, 0.55)
        .from('.tagline, .hero-about > *, .scroll-cue', { y: 40, opacity: 0, duration: 1.1, stagger: 0.1 }, 0.65)
        .from('.band', { opacity: 0, y: 60, duration: 1.2, stagger: 0.15 }, 0.9)
        .add(function () { nameEl.classList.remove('is-intro'); initNameWave(); }, '>-0.2');
    }

    function finishIntro() {
      if (pl) pl.style.display = 'none';
      if (lenis) lenis.start();
      ScrollTrigger.refresh();
    }

    if (pl) {
      var cnt = { v: 0 };
      var tl = gsap.timeline({ onComplete: finishIntro });
      tl.from('.pl-word', { yPercent: 112, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, 0)
        .from('.pl-top span, .pl-hint', { opacity: 0, y: 14, duration: 0.7, stagger: 0.08 }, 0.15)
        .to(cnt, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: function () { counter.textContent = Math.round(cnt.v); } }, 0)
        .to('.pl-word', { yPercent: -112, duration: 0.7, stagger: 0.08, ease: 'power3.in' }, '>+0.1')
        .to('.pl-top, .pl-bottom', { opacity: 0, duration: 0.35 }, '<')
        .set(pl, { borderRadius: '0 0 50% 50% / 0 0 16vw 16vw' })
        .call(heroIn, null, '>')
        .to(pl, { yPercent: -108, duration: 1.15, ease: 'expo.inOut' }, '<');
    } else { heroIn(); finishIntro(); }

    /* ============ Cursor ============ */
    if (fine) {
      root.classList.add('has-cursor');
      var ring = $('.cursor'), dot = $('.cursor-dot'), lab = $('.cursor-label');
      gsap.set([ring, dot], { x: -200, y: -200 });
      var rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
      var ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
      var dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'none' });
      var dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'none' });
      window.addEventListener('pointermove', function (e) { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
      document.addEventListener('pointerover', function (e) {
        var t = e.target.closest ? e.target.closest('[data-cursor]') : null;
        if (t) { lab.textContent = t.getAttribute('data-cursor'); ring.classList.add('is-label'); ring.classList.remove('is-link'); return; }
        ring.classList.remove('is-label');
        var l = e.target.closest ? e.target.closest('a, button, .btn, .chips li, .card') : null;
        ring.classList.toggle('is-link', !!l);
      });
      document.addEventListener('mouseleave', function () { gsap.to([ring, dot], { opacity: 0, duration: 0.2 }); });
      document.addEventListener('mouseenter', function () { gsap.to([ring, dot], { opacity: 1, duration: 0.2 }); });
    }

    /* ============ Magnetic buttons & tilt cards ============ */
    if (fine) {
      $$('.magnetic, .magnetic-lite').forEach(function (m) {
        var k = m.classList.contains('magnetic-lite') ? 0.1 : 0.32;
        var xTo = gsap.quickTo(m, 'x', { duration: 0.7, ease: 'elastic.out(1,.45)' });
        var yTo = gsap.quickTo(m, 'y', { duration: 0.7, ease: 'elastic.out(1,.45)' });
        m.addEventListener('pointermove', function (e) {
          var r = m.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * k);
          yTo((e.clientY - (r.top + r.height / 2)) * k);
        });
        m.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
      });

      $$('.tilt').forEach(function (c) {
        gsap.set(c, { transformPerspective: 900 });
        var rxT = gsap.quickTo(c, 'rotationX', { duration: 0.6, ease: 'power3' });
        var ryT = gsap.quickTo(c, 'rotationY', { duration: 0.6, ease: 'power3' });
        c.addEventListener('pointermove', function (e) {
          var r = c.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          ryT(px * 16); rxT(-py * 16);
        });
        c.addEventListener('pointerenter', function () { gsap.to(c, { scale: 1.03, duration: 0.4, ease: 'power3.out', overwrite: 'auto' }); });
        c.addEventListener('pointerleave', function () { rxT(0); ryT(0); gsap.to(c, { scale: 1, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }); });
      });
    }

    /* ============ Hero interactions ============ */
    var nameWaveOn = false;
    function initNameWave() {
      if (nameWaveOn || !fine) return; nameWaveOn = true;
      var chars = $$('.hero-name .sc');
      var sy = chars.map(function (c) { return gsap.quickTo(c, 'y', { duration: 0.55, ease: 'power3' }); });
      var sr = chars.map(function (c) { return gsap.quickTo(c, 'rotation', { duration: 0.55, ease: 'power3' }); });
      var raf = 0, px = 0, py = 0;
      function update() {
        raf = 0;
        chars.forEach(function (c, i) {
          var r = c.getBoundingClientRect();
          var d = Math.hypot(px - (r.left + r.width / 2), (py - (r.top + r.height / 2)) * 0.6);
          var f = Math.max(0, 1 - d / 280);
          c.style.color = f > 0.35 ? '#8d9bff' : ''; sy[i](-f * f * 36); sr[i](f * (i % 2 ? 1 : -1) * 7);
        });
      }
      hero.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(update); });
      hero.addEventListener('pointerleave', function () { chars.forEach(function (c, i) { sy[i](0); sr[i](0); }); });
    }

    if (fine) {
      // sticker parallax following the pointer
      var depthEls = $$('.sticker-in[data-depth]').map(function (s) {
        return { x: gsap.quickTo(s, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(s, 'y', { duration: 1, ease: 'power3' }), d: parseFloat(s.getAttribute('data-depth')) || 0.5 };
      });
      hero.addEventListener('pointermove', function (e) {
        var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
        depthEls.forEach(function (o) { o.x(nx * 70 * o.d); o.y(ny * 70 * o.d); });
      });
    }

    // draggable stickers
    if (window.Draggable) {
      $$('[data-sticker]').forEach(function (s) {
        var inner = s.firstElementChild;
        window.Draggable.create(s, {
          type: 'x,y', bounds: hero, inertia: !!window.InertiaPlugin, edgeResistance: 0.7, zIndexBoost: false,
          onPress: function () { gsap.to(inner, { scale: 1.12, duration: 0.3, ease: 'back.out(2)', overwrite: 'auto' }); },
          onRelease: function () { gsap.to(inner, { scale: 1, duration: 0.6, ease: 'elastic.out(1,.5)', overwrite: 'auto' }); }
        });
      });
    }

    // hero scroll-away
    gsap.to('.hero-name', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hello', { yPercent: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '60% top', scrub: true } });

    /* ============ Marquee bands ============ */
    var mTweens = [];
    $$('[data-marquee]').forEach(function (track) {
      var dir = parseInt(track.getAttribute('data-marquee'), 10) || 1;
      var unit = track.innerHTML, guard = 0;
      while (track.scrollWidth < window.innerWidth * 1.3 && guard++ < 8) track.insertAdjacentHTML('beforeend', unit);
      track.insertAdjacentHTML('beforeend', track.innerHTML);
      mTweens.push(gsap.fromTo(track, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 30, ease: 'none', repeat: -1 }));
    });
    if (lenis) {
      lenis.on('scroll', function (l) {
        var boost = 1 + Math.min(Math.abs(l.velocity) * 0.3, 9);
        mTweens.forEach(function (tw) { if (boost > tw.timeScale()) tw.timeScale(boost); });
      });
    }
    gsap.ticker.add(function () {
      mTweens.forEach(function (tw) { var ts = tw.timeScale(); if (ts > 1.01) tw.timeScale(ts + (1 - ts) * 0.07); else if (ts !== 1) tw.timeScale(1); });
    });

    /* ============ Scroll reveals ============ */
    $$('[data-reveal]').forEach(function (n) {
      gsap.from(n, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true } });
    });
    $$('[data-stagger]').forEach(function (n) {
      gsap.from(n.children, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: n, start: 'top 88%', once: true } });
    });
    $$('.hl').forEach(function (h) {
      gsap.to(h, { '--hl': '100%', duration: 1.1, ease: 'power2.out', scrollTrigger: { trigger: h, start: 'top 70%', once: true } });
    });
    if (leadWords.length) {
      gsap.to(leadWords, { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: lead, start: 'top 82%', end: 'bottom 52%', scrub: 0.4 } });
    }
    /* screenshot frames settle in as they scroll into view */
    $$('.shots .browser').forEach(function (b, i) {
      gsap.set(b, { transformPerspective: 1600 });
      gsap.fromTo(b, { rotationX: 14, rotate: i ? 3.5 : -3.5, y: 90, scale: 0.92 }, {
        rotationX: 0, rotate: i ? 1.2 : -1.2, y: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: b, start: 'top 96%', end: 'top 42%', scrub: 0.6 }
      });
    });

    /* ============ Journey (pinned horizontal on desktop) ============ */
    var mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', function () {
      var pin = $('[data-pin]'), track = $('[data-track]'), fill = $('.j-fill');
      if (!track) return;
      function dist() { return Math.max(0, track.scrollWidth - window.innerWidth); }
      function setLine() {
        var first = $('.j-item'), node = $('.j-node', first);
        track.style.setProperty('--line-y', (first.offsetTop + node.offsetTop + node.offsetHeight / 2 - 1) + 'px');
      }
      setLine();
      var tween = gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top', end: function () { return '+=' + dist(); },
          pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1, onRefresh: setLine
        }
      });
      gsap.fromTo(fill, { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: pin, start: 'top top', end: function () { return '+=' + dist(); }, scrub: true, invalidateOnRefresh: true }
      });
      $$('.j-item').forEach(function (it, i) {
        if (i === 0) return;
        gsap.from(it, {
          opacity: 0, y: 70, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: it, containerAnimation: tween, start: 'left 94%', toggleActions: 'play none none reverse' }
        });
      });
    });
    mm.add('(max-width: 900px)', function () {
      gsap.fromTo('.j-fill', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '[data-track]', start: 'top 70%', end: 'bottom 70%', scrub: true }
      });
      $$('.j-item').forEach(function (it) {
        gsap.from(it, { opacity: 0, y: 50, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: it, start: 'top 90%', once: true } });
      });
    });

    /* ============ Nav: progress, hide on scroll, active link ============ */
    gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });

    var nav = $('[data-nav]'), navHidden = false;
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        if (menuOpen) return;
        var y = self.scroll();
        if (y > 320 && self.direction === 1 && !navHidden) { navHidden = true; gsap.to(nav, { yPercent: -140, duration: 0.55, ease: 'power3.inOut', overwrite: 'auto' }); }
        else if ((self.direction === -1 || y <= 320) && navHidden) { navHidden = false; gsap.to(nav, { yPercent: 0, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }); }
      }
    });

    var links = $$('.nav-link');
    function setActive(id) {
      links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id); });
    }
    ['about', 'internship', 'project', 'words', 'faq'].forEach(function (id) {
      var sec = document.getElementById(id); if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: function (s) { if (s.isActive) setActive(id); } });
    });
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom 55%', onToggle: function (s) { if (s.isActive) setActive(''); } });

    /* ============ Mobile menu ============ */
    var menu = $('#menu'), mbtn = $('.menu-btn');
    function menuCircle(r) { return 'circle(' + r + 'px at ' + (window.innerWidth - 48) + 'px 40px)'; }
    function openMenu() {
      menuOpen = true;
      mbtn.setAttribute('aria-expanded', 'true'); mbtn.setAttribute('aria-label', 'Close menu'); menu.setAttribute('aria-hidden', 'false');
      if (lenis) lenis.stop();
      gsap.set(menu, { visibility: 'visible' });
      gsap.fromTo(menu, { clipPath: menuCircle(0) }, { clipPath: menuCircle(Math.hypot(window.innerWidth, window.innerHeight) + 80), duration: 0.85, ease: 'power3.inOut' });
      gsap.fromTo('.menu-links a', { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out', delay: 0.3 });
      gsap.fromTo('.menu-foot', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.7 });
      gsap.to(nav, { yPercent: 0, duration: 0.3, overwrite: 'auto' });
    }
    function closeMenu() {
      if (!menuOpen) return; menuOpen = false;
      mbtn.setAttribute('aria-expanded', 'false'); mbtn.setAttribute('aria-label', 'Open menu'); menu.setAttribute('aria-hidden', 'true');
      gsap.to(menu, { clipPath: menuCircle(0), duration: 0.65, ease: 'power3.inOut', onComplete: function () { gsap.set(menu, { visibility: 'hidden' }); } });
      if (lenis) lenis.start();
    }
    if (mbtn) mbtn.addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

    /* ============ Anchor links with smooth scroll ============ */
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id.length < 2) return;
        var target = id === '#top' ? 0 : $(id);
        if (target === null) return;
        e.preventDefault();
        var wasOpen = menuOpen; if (wasOpen) closeMenu();
        var go = function () {
          if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } });
          else (target === 0 ? window.scrollTo(0, 0) : target.scrollIntoView({ behavior: 'smooth' }));
        };
        wasOpen ? setTimeout(go, 120) : go();
      });
    });

    /* ============ Refresh once everything is ready ============ */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ------------------------------------------------------------------
     Boot
  ------------------------------------------------------------------- */
  function boot() {
    renderContent();
    initClock();
    initCopy();
    initCarousel();

    var canAnimate = !reduced && window.gsap && window.ScrollTrigger;
    if (!canAnimate) { initBasic(); return; }
    try { initMotion(); }
    catch (err) {
      if (window.console) console.error('Motion layer failed, falling back to the static page.', err);
      initBasic();
      if (lenis) { try { lenis.destroy(); } catch (e) {} }
    }
    // Safety net: never leave a visitor stuck behind the loader
    setTimeout(function () {
      var pl = $('.preloader');
      if (pl && pl.style.display !== 'none' && window.getComputedStyle(pl).display !== 'none' && !window.__plDone) {
        // only force-close if still covering the screen after 9s
        var r = pl.getBoundingClientRect();
        if (r.bottom > 0) { pl.style.display = 'none'; if (lenis) lenis.start(); }
      }
    }, 9000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();