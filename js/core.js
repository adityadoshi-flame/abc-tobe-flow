/* ==========================================================
   CORE — shared shell for every page
   glass filters · liquid lens · nav · page fade · sound · helpers
   ========================================================== */
(function () {
  window.ST = {
    get(s, k) { try { return window[s].getItem(k); } catch (e) { return null; } },
    set(s, k, v) { try { window[s].setItem(k, v); } catch (e) {} },
    del(s, k) { try { window[s].removeItem(k); } catch (e) {} }
  };
  const D = window.TOBE;
  /* PHONE = phone-sized screen (narrow, or a phone held sideways): pages switch to a stacked, scrollable layout (css/core.css → "PHONE") */
  const mq = matchMedia('(max-width: 760px), (max-height: 500px) and (pointer: coarse)');
  window.PHONE = mq.matches;
  if (PHONE) document.body.classList.add('phone');
  // a page whose phone layout is taller than the screen calls this to scroll normally
  window.phoneScroll = () => { if (PHONE) { document.documentElement.classList.add('scrolls'); document.body.classList.add('scrolls'); } };
  // crossing the breakpoint (e.g. rotating a tablet) rebuilds the page in the right layout
  const onMq = () => { if (mq.matches !== PHONE) location.reload(); };
  if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  const page = document.body.dataset.page || 'home';
  const $ = (s, r) => (r || document).querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  window.$ = $; window.el = el;

  /* ---------------- SOUND (Web Audio, off by default) ---------------- */
  const SFX = (function () {
    let ctx = null, on = ST.get('localStorage','tobe-sound') === '1';
    function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
    function tone(freq, dur, type, vol, slide) {
      if (!on) return;
      const c = ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.06, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, vol) {
      if (!on) return;
      const c = ac(), len = c.sampleRate * dur, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .8; g.gain.value = vol || .05;
      s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start();
    }
    return {
      get on() { return on; },
      toggle() { on = !on; ST.set('localStorage','tobe-sound', on ? '1' : '0'); if (on) { ac().resume(); this.pop(); } return on; },
      tick() { tone(1400, .05, 'sine', .03); },
      pop() { tone(520, .16, 'sine', .07, 980); },
      reveal() { tone(392, .35, 'triangle', .05, 784); setTimeout(() => tone(988, .25, 'sine', .03), 90); },
      whoosh() { noise(.45, .07); },
      good() { tone(660, .12, 'sine', .05); setTimeout(() => tone(990, .2, 'sine', .05), 100); },
      bad() { tone(260, .25, 'sawtooth', .025, 180); },
      flip() { tone(700, .08, 'triangle', .04, 400); }
    };
  })();
  window.SFX = SFX;

  /* ---------------- LIQUID GLASS: refraction filters (Chromium) ----------------
     A displacement map that is neutral in the middle and pushes inward at the edges,
     stretched over each glass surface, bends what is behind it like the rim of a lens.
     Safari and Firefox ignore url() in backdrop-filter, so they keep the plain frosted glass. */
  const mapX = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><linearGradient id='g'><stop offset='0' stop-color='%23ff0000'/><stop offset='.05' stop-color='%23d00000'/><stop offset='.16' stop-color='%23800000'/><stop offset='.84' stop-color='%23800000'/><stop offset='.95' stop-color='%23300000'/><stop offset='1' stop-color='%23000000'/></linearGradient><rect width='100' height='100' fill='url(%23g)'/></svg>";
  const mapY = mapX.replace(/ff0000/, '00ff00').replace(/d00000/, '00d000').replace(/800000/g, '008000').replace(/300000/, '003000').replace("<linearGradient id='g'>", "<linearGradient id='g' x2='0' y2='1'>");
  const filt = (id, scale) => '<filter id="' + id + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
    '<feImage href="data:image/svg+xml;utf8,' + mapX + '" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="mx"/>' +
    '<feImage href="data:image/svg+xml;utf8,' + mapY + '" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="my"/>' +
    '<feComposite in="mx" in2="my" operator="arithmetic" k2="1" k3="1" result="map"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="map" scale="' + scale + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + filt('lg-bend', 26) + filt('lg-lens', 14) + '</svg>');
  if (window.chrome && !/Firefox/.test(navigator.userAgent)) document.documentElement.classList.add('refract');

  /* the light: one specular glint shared by every glass surface follows the pointer */
  window.MOUSE = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
  const root = document.documentElement.style;
  addEventListener('pointermove', e => {
    MOUSE.x = e.clientX; MOUSE.y = e.clientY; MOUSE.nx = e.clientX / innerWidth * 2 - 1; MOUSE.ny = e.clientY / innerHeight * 2 - 1;
    root.setProperty('--px', e.clientX + 'px'); root.setProperty('--py', e.clientY + 'px');
  }, { passive: true });

  /* ---------------- LIQUID LENS ----------------
     lens(group) puts a glass drop behind the selected item of a group of buttons/links.
     Moving it stretches the drop across both items, then lets it settle (like a drop of water).
     autoLens(group, sel) follows whichever item carries class "on". */
  window.lens = function (group, opts) {
    opts = opts || {};
    if (getComputedStyle(group).position === 'static') group.style.position = 'relative';
    group.classList.add('lensgroup');
    const L = el('i', 'lens' + (opts.tint ? ' tint' : '')); group.prepend(L);
    let cur = null, target = null;
    const rect = t => ({ x: t.offsetLeft, y: t.offsetTop, w: t.offsetWidth, h: t.offsetHeight });
    const place = r => Object.assign(L.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    function to(t, instant) {
      target = t;
      if (!t) { L.classList.remove('on'); cur = null; return; }
      const b = rect(t);
      if (!cur || instant || !L.classList.contains('on')) { place(b); L.classList.add('on'); cur = b; return; }
      const a = cur, x0 = Math.min(a.x, b.x), x1 = Math.max(a.x + a.w, b.x + b.w);
      L.animate([
        { left: a.x + 'px', top: a.y + 'px', width: a.w + 'px', height: a.h + 'px' },
        { left: x0 + 'px', top: (a.y + b.y) / 2 + 3 + 'px', width: (x1 - x0) + 'px', height: (a.h + b.h) / 2 - 6 + 'px', offset: .42 },
        { left: b.x - 2 + 'px', top: b.y + 'px', width: b.w + 4 + 'px', height: b.h + 'px', offset: .78 },
        { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' }
      ], { duration: 560, easing: 'cubic-bezier(.32,.72,0,1)' });
      place(b); cur = b;
    }
    addEventListener('resize', () => { if (target) { cur = null; to(target, true); } });
    return { to };
  };
  window.autoLens = function (group, sel, opts) {
    const api = lens(group, opts);
    const sync = instant => api.to(group.querySelector(sel + '.on'), instant);
    new MutationObserver(() => sync(false)).observe(group, { subtree: true, attributes: true, attributeFilter: ['class'] });
    requestAnimationFrame(() => sync(true));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => sync(true));
    return api;
  };

  /* ---------------- NAV ---------------- */
  const brand = el('a', 'brand', '<img src="assets/logo.svg" alt=""><div><b>ABC Lead Generation</b><span>TO-BE flow</span></div>');
  brand.href = 'index.html'; brand.dataset.nav = '1';
  document.body.appendChild(brand);

  const nav = el('nav', 'topnav glass');
  nav.appendChild(Object.assign(el('a', page === 'home' ? 'on' : '', ICON('home') + '<span class="lbl">Hub</span>'), { href: 'index.html' }));
  nav.appendChild(el('i', 'sep'));
  D.chapters.forEach(c => {
    const a = el('a', page === c.id ? 'on' : '', '<span class="n">' + (+c.num) + '</span><span class="lbl">' + c.title + '</span>');
    a.href = c.href; nav.appendChild(a);
  });
  document.body.appendChild(nav);

  const tools = el('div', 'tools');
  const sBtn = el('button', 'iconbtn glass' + (SFX.on ? ' on' : ''), SFX.on ? ICON('sound') : ICON('mute'));
  sBtn.title = 'Sound (M)';
  sBtn.onclick = () => { const on = SFX.toggle(); sBtn.classList.toggle('on', on); sBtn.innerHTML = on ? ICON('sound') : ICON('mute'); toast(on ? 'Sound on' : 'Sound off'); };
  const fBtn = el('button', 'iconbtn glass', '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>');
  fBtn.title = 'Full screen (F)';
  fBtn.onclick = () => { try { const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => toast('Full screen is not allowed here — press F11')); } catch (e) { toast('Full screen is not allowed here — press F11'); } };
  tools.append(sBtn, fBtn);
  document.body.appendChild(tools);
  // the lens sits on the current chapter; on a desktop it follows the pointer and settles back
  const navLens = lens(nav), navOn = nav.querySelector('a.on');
  requestAnimationFrame(() => navLens.to(navOn, true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => navLens.to(navOn, true));
  if (!PHONE) {
    nav.querySelectorAll('a').forEach(a => a.addEventListener('pointerenter', () => navLens.to(a)));
    nav.addEventListener('pointerleave', () => navLens.to(navOn));
  }
  if (PHONE) {
    sBtn.classList.remove('glass');
    nav.appendChild(el('i', 'sep')); nav.appendChild(sBtn);
    const on = nav.querySelector('a.on'); if (on) nav.scrollLeft = on.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2;
  }

  window.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea')) return;
    if (e.key === 'm' || e.key === 'M') sBtn.click();
    if (e.key === 'f' || e.key === 'F') fBtn.click();
  });

  /* ---------------- TOAST ---------------- */
  const t = el('div', 'toast glass'); document.body.appendChild(t);
  let tt; window.toast = function (msg, icon) {
    t.innerHTML = (icon ? ICON(icon) : '') + '<span>' + msg + '</span>'; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200);
  };

  /* ---------------- PAGE CHANGE: a short fade, nothing more ---------------- */
  const fade = el('div', 'fade'); document.body.appendChild(fade);
  if (ST.get('sessionStorage', 'tobe-shut') === '1') {
    fade.classList.add('on', 'instant');
    requestAnimationFrame(() => requestAnimationFrame(() => fade.classList.remove('on', 'instant')));
    ST.del('sessionStorage', 'tobe-shut');
  }
  window.go = function (href) {
    SFX.whoosh(); ST.set('sessionStorage', 'tobe-shut', '1');
    fade.classList.add('on'); setTimeout(() => { location.href = href; }, 300);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    const h = a.getAttribute('href'); if (!h || h.startsWith('#') || h.startsWith('http')) return;
    e.preventDefault(); go(h);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) fade.classList.remove('on'); });

  /* ---------------- helpers kept for the page scripts ---------------- */
  // tilt: a gentle parallax, used only where a card is the thing you pick up (hub chapters)
  window.tilt = function (node, max, opts) {
    if (!opts || !opts.keep || PHONE) return;
    let raf = 0, tx = 0, ty = 0, cx2 = 0, cy2 = 0;
    node.addEventListener('pointermove', e => {
      const r = node.getBoundingClientRect();
      tx = ((e.clientY - r.top) / r.height - .5) * -2 * max; ty = ((e.clientX - r.left) / r.width - .5) * 2 * max;
      if (!raf) raf = requestAnimationFrame(step);
    });
    node.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(step); });
    function step() {
      cx2 += (tx - cx2) * .14; cy2 += (ty - cy2) * .14;
      node.style.setProperty('--rx', cx2.toFixed(2) + 'deg'); node.style.setProperty('--ry', cy2.toFixed(2) + 'deg');
      if (Math.abs(tx - cx2) > .05 || Math.abs(ty - cy2) > .05) raf = requestAnimationFrame(step); else raf = 0;
    }
  };
  // headlines are no longer split into animated words; kept so page scripts need no change
  window.splitWords = function () {};

  // segmented controls on the pages get a liquid lens once the page has built them
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.filters, .layoutsw, .wavebar, .tabs3').forEach(g => { g.classList.add('glass'); autoLens(g, 'button'); });
    // controls sit just under the page title, whatever its height
    const ph = document.querySelector('body > .pagehead');
    if (ph && !PHONE) {
      const mark = () => document.documentElement.style.setProperty('--hb', (ph.offsetTop + ph.offsetHeight) + 'px');
      mark(); addEventListener('resize', mark); document.fonts && document.fonts.ready.then(mark);
    }
  });

  /* ---------------- chapter pager ---------------- */
  window.addPager = function () {
    const idx = D.chapters.findIndex(c => c.id === page);
    if (idx < 0) return;
    const pg = el('div', 'pager');
    const prev = idx > 0 ? D.chapters[idx - 1] : { href: 'index.html', title: 'Hub' };
    const next = idx < D.chapters.length - 1 ? D.chapters[idx + 1] : { href: 'index.html', title: 'Hub' };
    const a1 = el('a', 'btn glass', ICON('prev') + '<span>' + prev.title + '</span>'); a1.href = prev.href;
    const a2 = el('a', 'btn glass', '<span>' + next.title + '</span>' + ICON('next')); a2.href = next.href;
    pg.append(a1, a2); document.body.appendChild(pg);
  };
})();
