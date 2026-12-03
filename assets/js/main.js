/* 21 cutz – oldal működése (külső könyvtár nélkül) */
(() => {
  'use strict';

  /* ===== Beállítás =====
     Ide jön Tomi Calendly linkje, pl. 'https://calendly.com/21cutz/vagas'
     A foglalás gombok a lenti kék „Foglalj helyet.” sávhoz görgetnek, ott van beágyazva a naptár.
     Amíg üres, a naptár helyén az Instagram-elérhetőség látszik. */
  const CALENDLY_URL = 'https://calendly.com/gyurkitsakos01/hajnyiras';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mqWide = matchMedia('(min-width: 900px) and (min-height: 600px)');
  const mqCoarse = matchMedia('(pointer: coarse)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const onChange = (mq, fn) => (mq.addEventListener ? mq.addEventListener('change', fn) : mq.addListener(fn));

  /* Görgetéshez kötött animációk: ahol a böngésző tudja (Chrome, Edge, Safari 26+), a CSS hajtja őket a grafikus
     rétegen, a görgetéssel egy ütemben, így nem akadnak. Máshol egy simított JS-es változat fut (lásd smoother). */
  const SDA = !/[?&]nosda\b/.test(location.search) && !!(window.CSS && CSS.supports &&
    CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: contain 0% contain 100%'));
  root.classList.toggle('sda', SDA);

  /* ===== Simító (csak ott, ahol nincs görgetéshez kötött CSS animáció) =====
     A görgetés helyett egy kicsit késleltetett, folyamatos értéket követünk, így egérgörgővel sem lépcsőzetes. */
  const smoother = (() => {
    const items = [];
    let raf = 0, last = 0;
    const tick = now => {
      const dt = Math.min(64, now - last || 16);
      last = now;
      const a = 1 - Math.exp(-dt / 90);
      let active = false;
      for (const it of items) {
        const t = it.target();
        if (t === null) continue;
        it.cur += (t - it.cur) * a;
        if (Math.abs(t - it.cur) < 0.0004) it.cur = t; else active = true;
        it.apply(it.cur);
      }
      raf = active ? requestAnimationFrame(tick) : 0;
    };
    return {
      add(it) { items.push(Object.assign({ cur: 0 }, it)); return items[items.length - 1]; },
      kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } },
      snap(it) { const t = it.target(); if (t !== null) { it.cur = t; it.apply(t); } }
    };
  })();

  /* ===== Intro: a „21” szétválik, középre jön a „cutz”, az 1-es a „cutz” mögött átcsúszik balra =====
     Mindig a teljes, ~2,3 mp-es változat fut (frissítéskor is). */
  async function intro() {
    if (!root.classList.contains('intro-pending')) return;
    const row = $('.wordmark'), c2 = $('.wm-2'), c1 = $('.wm-1'), cc = $('.wm-c'), after = $('.hero-after');
    if (!row || !c2 || !c1 || !cc || !c2.animate) { root.classList.remove('intro-pending'); return; }
    const T = 1;
    try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]); } catch (e) { /* mehet */ }

    // Mérés a végleges elrendezésen, ehhez képest mozgatunk.
    const C = row.offsetWidth / 2;
    const m = el => ({ x: el.offsetLeft, w: el.offsetWidth });
    const a2 = m(c2), a1 = m(c1), ac = m(cc);
    const gC = ac.x - (a1.x + a1.w);
    const dPair = C - (a2.x + a1.x + a1.w) / 2;
    const S = C - (a2.w + gC + ac.w + gC + a1.w) / 2;
    const d2s = S - a2.x;
    const dcs = S + a2.w + gC - ac.x;
    const d1s = S + a2.w + gC + ac.w + gC - a1.x;

    const E = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.2,.7,.2,1)';
    const D = 2300 * T;
    const tr = (x, y, s) => `translate(${x}px,${y || '0px'})` + (s !== undefined ? ` scale(${s})` : '');
    const anims = [];
    const A = (el, kf, o) => { const a = el.animate(kf, Object.assign({ duration: D, fill: 'both' }, o)); anims.push(a); return a; };

    A(c2, [
      { offset: 0, transform: tr(dPair, '60%'), opacity: 0, easing: OUT },
      { offset: 0.14, transform: tr(dPair), opacity: 1 },
      { offset: 0.24, transform: tr(dPair), easing: E },
      { offset: 0.46, transform: tr(d2s) },
      { offset: 0.62, transform: tr(d2s), easing: E },
      { offset: 0.86, transform: tr(0) },
      { offset: 1, transform: tr(0), opacity: 1 }
    ]);
    A(c1, [
      { offset: 0, transform: tr(dPair, '60%'), opacity: 0, easing: OUT },
      { offset: 0.17, transform: tr(dPair), opacity: 1 },
      { offset: 0.24, transform: tr(dPair), easing: E },
      { offset: 0.46, transform: tr(d1s) },
      { offset: 0.6, transform: tr(d1s), easing: E },
      { offset: 0.86, transform: tr(0) },
      { offset: 1, transform: tr(0), opacity: 1 }
    ]);
    // Az összemenés külön tulajdonság, így nem lassítja meg az 1-es útját.
    A(c1, [
      { offset: 0, scale: '1' }, { offset: 0.6, scale: '1', easing: 'ease-in-out' },
      { offset: 0.73, scale: '0.9', easing: 'ease-in-out' }, { offset: 0.86, scale: '1' }, { offset: 1, scale: '1' }
    ]);
    A(cc, [
      { offset: 0, transform: tr(dcs, '0px', 0.6), opacity: 0 },
      { offset: 0.36, transform: tr(dcs, '0px', 0.6), opacity: 0, easing: 'cubic-bezier(.2,.8,.2,1)' },
      { offset: 0.52, transform: tr(dcs, '0px', 1), opacity: 1 },
      { offset: 0.6, transform: tr(dcs, '0px', 1), easing: E },
      { offset: 0.86, transform: tr(0, '0px', 1) },
      { offset: 1, transform: tr(0, '0px', 1), opacity: 1 }
    ]);
    if (after) {
      // Az easing a szakaszon van, nem az egész animáción, különben túl korán tűnne elő.
      A(after, [
        { offset: 0, opacity: 0, transform: 'translateY(18px)' },
        { offset: 0.75, opacity: 0, transform: 'translateY(18px)', easing: OUT },
        { offset: 1, opacity: 1, transform: 'none' }
      ], { duration: D + 800 * T });
    }
    // A felső sáv két felirata („Baja”, „@21_cutz”) a kék gombbal együtt jelenik meg.
    $$('.nav .slot').forEach(slot => A(slot, [
      { offset: 0, opacity: 0, transform: 'translateY(8px)' },
      { offset: 0.75, opacity: 0, transform: 'translateY(8px)', easing: OUT },
      { offset: 1, opacity: 1, transform: 'none' }
    ], { duration: D + 800 * T }));
    root.classList.remove('intro-pending');
    Promise.all(anims.map(a => a.finished)).then(() => anims.forEach(a => a.cancel())).catch(() => {});
  }

  /* ===== Felső sáv =====
     Nem a görgetés húzza: amikor a nagy logó (illetve a hero gombja) felül elkezdi elhagyni a látható részt,
     a kis változat beúszik; amikor újra teljesen elfér, visszaúszik. Pár px holtsáv védi a remegés ellen. */
  function nav() {
    const bar = $('.nav'), logo = $('.wordmark'), cta = $('.hero .btn');
    const left = $('.slot--start'), right = $('.slot--end');
    if (!bar || !logo || !cta || !left || !right) return;
    if (!('IntersectionObserver' in window)) { bar.classList.add('is-ready'); return; }
    const state = { l: false, r: false };
    let ios = [], readyQueued = false;
    const apply = () => {
      left.classList.toggle('is-on', state.l);
      right.classList.toggle('is-on', state.r);
      bar.classList.toggle('is-solid', state.l || state.r);
    };
    const build = () => {
      ios.forEach(o => o.disconnect());
      const barH = bar.offsetHeight;
      const handle = key => entries => {
        for (const e of entries) {
          const cur = state[key];
          const r = e.intersectionRatio;
          const above = e.boundingClientRect.top < barH + 2;
          if (!cur && above && r < 0.97) state[key] = true;
          else if (cur && (r >= 0.999 || !above)) state[key] = false;
        }
        apply();
        if (!readyQueued) {
          readyQueued = true; // az első állapot animáció nélkül áll be (pl. frissítés az oldal közepén)
          requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add('is-ready')));
        }
      };
      const opts = { rootMargin: `-${barH}px 0px 0px 0px`, threshold: [0, 0.25, 0.5, 0.75, 0.9, 0.95, 0.97, 0.98, 0.99, 1] };
      const make = () => [new IntersectionObserver(handle('l'), opts), new IntersectionObserver(handle('r'), opts)];
      try { opts.root = document; ios = make(); } catch (err) { delete opts.root; ios = make(); }
      ios[0].observe(logo);
      ios[1].observe(cta);
    };
    build();
    let lastH = bar.offsetHeight;
    addEventListener('resize', () => {
      const h = bar.offsetHeight;
      if (h !== lastH) { lastH = h; build(); }
    });
  }

  /* ===== Munkák galéria =====
     Mobilon ujjal lapozható. Desktopon lefelé görgetve oldalra csúszik (.js-pin). */
  function works() {
    const sec = $('.works'), pin = $('.works-pin'), track = $('.track');
    const prev = $('[data-prev]'), next = $('[data-next]'), bar = $('.progress i');
    if (!sec || !pin || !track) return null;
    const cards = $$('.work', track);
    if (!cards.length) return null;
    let pinned = false, maxX = 0, start = 0, offs = [];

    const progress = () => (pinned && maxX > 0 ? clamp((scrollY - start) / maxX, 0, 1) : 0);
    const buttons = () => {
      if (!prev || !next) return;
      if (pinned) {
        const p = progress();
        prev.disabled = p <= 0.002;
        next.disabled = p >= 0.998;
      } else {
        const max = track.scrollWidth - track.clientWidth;
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= max - 2;
      }
    };
    const sm = smoother.add({
      target: () => (pinned && !SDA ? progress() : null),
      apply: p => {
        track.style.transform = `translate3d(${(-p * maxX).toFixed(1)}px,0,0)`;
        if (bar) bar.style.setProperty('--p', p.toFixed(4));
      }
    });
    const measure = () => {
      pinned = mqWide.matches && !mqReduce.matches;
      root.classList.toggle('js-pin', pinned);
      track.style.transform = '';
      if (bar) bar.style.removeProperty('--p');
      if (!pinned) {
        sec.style.height = '';
        sec.style.removeProperty('--maxX');
        buttons();
        return;
      }
      // offsetLeft-tel mérünk: ezt nem befolyásolja az éppen futó eltolás.
      const cs = getComputedStyle(track);
      const padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
      const base = track.offsetLeft;
      offs = cards.map(c => c.offsetLeft - base - padL);
      const last = cards[cards.length - 1];
      maxX = Math.max(0, last.offsetLeft - base + last.offsetWidth + padR - track.clientWidth);
      sec.style.setProperty('--maxX', maxX.toFixed(1));
      sec.style.height = (pin.offsetHeight + maxX) + 'px';
      start = sec.getBoundingClientRect().top + scrollY;
      smoother.snap(sm);
      buttons();
    };
    const go = dir => {
      const behavior = mqReduce.matches ? 'auto' : 'smooth';
      if (pinned) {
        const x = progress() * maxX;
        let target = dir > 0 ? offs.find(o => o > x + 4) : offs.slice().reverse().find(o => o < x - 4);
        if (target === undefined) target = dir > 0 ? maxX : 0;
        scrollTo({ top: start + clamp(target, 0, maxX), behavior });
      } else {
        const gap = parseFloat(getComputedStyle(track).columnGap) || 16;
        track.scrollBy({ left: dir * (cards[0].offsetWidth + gap), behavior });
      }
    };
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    track.addEventListener('scroll', buttons, { passive: true });
    return { measure, onScroll: buttons };
  }

  /* ===== Nézz bele! – a videó görgetésre kis kártyából kitölti a képernyőt, és van hangja ===== */
  function watch() {
    const sec = $('.watch'), stage = $('.watch-stage'), copy = $('.watch-copy');
    const frame = $('.watch-frame'), video = $('.watch-frame video');
    const ctl = $('.vctl'), playBtn = $('.vbtn--play'), soundBtn = $('.vbtn--sound');
    if (!sec || !stage || !copy || !frame || !video) return null;
    let cine = false, rise = false, g = null, r = null;

    const clearInline = () => {
      frame.style.transform = '';
      copy.style.transform = '';
      copy.style.opacity = '';
      copy.style.visibility = '';
      if (ctl) ctl.style.transform = '';
    };
    // Telefonos kinyílás simított változata (ahol nincs görgetéshez kötött CSS animáció)
    const R0 = 0.7;
    const smR = smoother.add({
      target: () => (rise && r && !SDA ? clamp((scrollY - r.start) / r.dist, 0, 1) : null),
      apply: p => {
        const e = smooth(clamp((p - 0.08) / 0.92, 0, 1));
        const s = R0 + (1 - R0) * e;
        frame.style.transform = `scale(${s.toFixed(4)})`;
        if (ctl) ctl.style.transform = `scale(${(1 / s).toFixed(4)})`;
      }
    });
    // Desktopos kinyílás simított változata
    const sm = smoother.add({
      target: () => (cine && g && !SDA ? clamp((scrollY - g.start) / g.dist, 0, 1) : null),
      apply: p => {
        const e = smooth(clamp((p - 0.04) / 0.66, 0, 1));
        const s = g.s0 + (1 - g.s0) * e;
        const dx = g.dx0 * (1 - e), dy = g.dy0 * (1 - e);
        frame.style.transform = (g.wide ? 'translateX(-50%) ' : '') + `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(4)})`;
        if (ctl) ctl.style.transform = `scale(${(1 / s).toFixed(4)})`;
        const fade = 1 - smooth(clamp((p - 0.08) / 0.42, 0, 1));
        copy.style.opacity = fade.toFixed(3);
        copy.style.transform = g.wide
          ? `translateY(-50%) translateX(${(-48 * (1 - fade)).toFixed(1)}px)`
          : `translateY(${(-24 * (1 - fade)).toFixed(1)}px)`;
        copy.style.visibility = fade < 0.02 ? 'hidden' : '';
      }
    });
    const measure = () => {
      // Desktopon rögzített (sticky) kinyílás, telefonon és álló tableten görgetés közbeni kinyílás sticky nélkül.
      cine = !mqReduce.matches && mqWide.matches;
      rise = !mqReduce.matches && !cine;
      root.classList.toggle('js-cine', cine);
      root.classList.toggle('js-rise', rise);
      clearInline();
      g = null; r = null;
      if (rise) {
        const vh = innerHeight, fh = frame.offsetHeight;
        const top = frame.getBoundingClientRect().top + scrollY;
        r = { start: top - vh, dist: Math.max(1, Math.min(fh, vh)) };
        smoother.snap(smR);
        return;
      }
      if (!cine) return;
      const wide = true;
      const sw = stage.clientWidth, sh = stage.clientHeight;
      const fw = frame.offsetWidth;
      const start = sec.getBoundingClientRect().top + scrollY;
      const dist = Math.max(1, sec.offsetHeight - sh);
      const edge = copy.offsetLeft;
      const s0 = clamp((sw * 0.34) / fw, 0.42, 0.66);
      const x0 = sw - edge - (fw * s0) / 2;
      g = { wide, start, dist, s0, dx0: x0 - sw / 2, dy0: 0 };
      // A CSS-es (görgetéshez kötött) változat ezekből a változókból dolgozik.
      sec.style.setProperty('--s0', g.s0.toFixed(4));
      sec.style.setProperty('--inv0', (1 / g.s0).toFixed(4));
      sec.style.setProperty('--dx0', g.dx0.toFixed(1) + 'px');
      sec.style.setProperty('--dy0', g.dy0.toFixed(1) + 'px');
      smoother.snap(sm);
    };

    // Lejátszás: csak akkor tölt be, amikor közel érünk, és csak látható állapotban megy.
    // Magától némítva indul (a böngészők csak így engedik); a „Hang be” gombbal szól.
    let loaded = false, userPaused = false, soundOn = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      $$('source[data-src]', video).forEach(s => { s.src = s.dataset.src; s.removeAttribute('data-src'); });
      video.load();
    };
    const setPlayBtn = playing => {
      if (!playBtn) return;
      playBtn.classList.toggle('is-playing', playing);
      playBtn.setAttribute('aria-label', playing ? 'Videó megállítása' : 'Videó lejátszása');
    };
    const setSound = on => {
      soundOn = on;
      video.muted = !on;
      if (!soundBtn) return;
      soundBtn.classList.toggle('is-on', on);
      const label = soundBtn.querySelector('span');
      if (label) label.textContent = on ? 'Hang ki' : 'Hang be';
    };
    const play = () => {
      load();
      video.muted = !soundOn;
      const pr = video.play();
      if (pr && pr.catch) pr.catch(() => {
        // Ha hanggal nem engedi a böngésző, némítva próbáljuk újra.
        if (!video.muted) { setSound(false); const p2 = video.play(); if (p2 && p2.catch) p2.catch(() => setPlayBtn(false)); }
        else setPlayBtn(false);
      });
    };
    video.addEventListener('play', () => setPlayBtn(true));
    video.addEventListener('pause', () => setPlayBtn(false));
    if (playBtn) playBtn.addEventListener('click', () => {
      if (video.paused) { userPaused = false; play(); }
      else { userPaused = true; video.pause(); }
    });
    if (soundBtn) soundBtn.addEventListener('click', () => {
      if (soundOn) { setSound(false); return; }
      setSound(true);
      userPaused = false;
      play();
    });
    if ('IntersectionObserver' in window) {
      const near = new IntersectionObserver(es => {
        if (es.some(e => e.isIntersecting)) { load(); near.disconnect(); }
      }, { rootMargin: '150% 0px' });
      near.observe(sec);
      const seen = new IntersectionObserver(es => {
        for (const e of es) {
          if (e.isIntersecting) { if (!userPaused && (!mqReduce.matches || soundOn)) play(); }
          else if (!video.paused) video.pause();
        }
      }, { threshold: 0.2 });
      seen.observe(frame);
    } else {
      load();
    }
    return { measure };
  }

  /* ===== Telefonos böngészősávok színe =====
     Az iOS 26-os Safari a keresősáv körüli részt a body háttérszínéből színezi (a theme-color-t már nem veszi figyelembe).
     Ezért a body színe mindig annak a szekciónak a színe, ami éppen a képernyő alján van: jégfehér, fekete (videó) vagy kék. */
  function edges() {
    if (!('IntersectionObserver' in window)) return;
    const css = n => getComputedStyle(root).getPropertyValue(n).trim();
    const items = [['.hero', '--ice'], ['.works', '--ice'], ['.watch', '--ink'], ['.book', '--blue'], ['.site-foot', '--blue']]
      .map(([s, v], i) => ({ el: $(s), c: css(v), i }))
      .filter(x => x.el && x.c);
    if (!items.length) return;
    const on = new Set();
    let current = '';
    const pick = () => {
      let best = null;
      for (const it of items) if (on.has(it) && (!best || it.i > best.i)) best = it;
      if (best && best.c !== current) { current = best.c; document.body.style.backgroundColor = current; }
    };
    const cb = es => {
      for (const e of es) {
        const it = items.find(x => x.el === e.target);
        if (it) { if (e.isIntersecting) on.add(it); else on.delete(it); }
      }
      pick();
    };
    // A figyelt sáv a képernyő alsó 2%-a.
    const opts = { rootMargin: '-98% 0px 0px 0px', threshold: 0 };
    let io;
    try { io = new IntersectionObserver(cb, Object.assign({ root: document }, opts)); } catch (e) { io = new IntersectionObserver(cb, opts); }
    items.forEach(it => io.observe(it.el));
  }

  /* ===== Frissítéskor mindig az oldal tetejéről indulunk (az intro miatt) ===== */
  function startAtTop() {
    let touched = false;
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => addEventListener(t, () => { touched = true; }, { once: true, passive: true }));
    const toTop = () => {
      if (touched || scrollY === 0) return;
      const prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      scrollTo(0, 0);
      root.style.scrollBehavior = prev;
    };
    requestAnimationFrame(toTop);
    addEventListener('load', toTop);
  }

  /* ===== Foglalás: a Calendly naptár a kék sávba van beágyazva =====
     A gombok a sávhoz görgetnek (sima #foglalas link). A naptár akkor töltődik be, amikor a látogató
     a sáv közelébe ér, vagy rányom egy foglalás gombra. A Calendly jelzi a tartalma magasságát, ehhez igazítjuk
     a keretet, így nincs benne külön görgetés: telefonon a naptár fölött is az oldal görög. */
  function booking() {
    const box = $('[data-cal]'), alt = $('[data-cal-alt]');
    if (!box || !CALENDLY_URL) return;
    let src;
    try {
      const u = new URL(CALENDLY_URL);
      u.searchParams.set('embed_type', 'Inline');
      if (location.host) u.searchParams.set('embed_domain', location.host);
      u.searchParams.set('primary_color', '0071e3'); // csak fizetős Calendly-csomagban hat
      src = u.toString();
    } catch (e) { return; }
    box.classList.add('is-on');
    if (alt) { alt.href = CALENDLY_URL; alt.parentElement.hidden = false; }

    let frame = null;
    const load = () => {
      if (frame) return;
      frame = document.createElement('iframe');
      frame.title = 'Időpontfoglalás (Calendly)';
      frame.addEventListener('load', () => box.classList.add('is-loaded'), { once: true });
      frame.src = src;
      box.appendChild(frame);
    };
    addEventListener('message', e => {
      if (!frame || e.source !== frame.contentWindow) return;
      if (!/^https:\/\/([a-z0-9-]+\.)*calendly\.com$/i.test(e.origin)) return;
      let d = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (x) { return; } }
      if (!d || d.event !== 'calendly.page_height') return;
      const h = parseFloat(d.payload && d.payload.height);
      if (h > 0) box.style.setProperty('--cal-h', Math.ceil(h) + 'px');
    });
    $$('[data-book]').forEach(a => a.addEventListener('click', load));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (es.some(x => x.isIntersecting)) { io.disconnect(); load(); }
      }, { rootMargin: '150% 0px 150% 0px' });
      io.observe(box);
    } else load();
  }

  /* ===== Indítás ===== */
  const W = works();
  const V = watch();
  const measureAll = () => { if (W) W.measure(); if (V) V.measure(); };
  let ticking = false;
  addEventListener('scroll', () => {
    if (!SDA) smoother.kick();
    if (ticking || !W) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; W.onScroll(); });
  }, { passive: true });
  // Telefonon görgetés közben a böngésző sávja miatt folyton változik a magasság: ilyenkor nem mérünk újra.
  let rt = 0, lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => {
    const w = innerWidth, h = innerHeight;
    if (w === lastW && mqCoarse.matches && Math.abs(h - lastH) < 160) return;
    lastW = w; lastH = h;
    clearTimeout(rt);
    rt = setTimeout(measureAll, 120);
  });
  onChange(mqWide, measureAll);
  onChange(mqReduce, measureAll);
  addEventListener('load', measureAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureAll).catch(() => {});
  startAtTop();
  measureAll();
  nav();
  edges();
  intro();
  booking();
})();
