/* ==========================================================
   CORE — shared shell for every page
   nav · living background · cursor · shutters · sound · tilt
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

  /* ---------------- AMBIENT LAYERS ---------------- */
  document.body.prepend(el('canvas', '', null)); document.body.firstChild.id = 'bg-canvas';
  document.body.appendChild(el('div', 'vignette'));
  document.body.appendChild(el('div', 'grain'));

  /* ---------------- NAV ---------------- */
  const brand = el('a', 'brand', '<img src="assets/logo.svg" alt=""><div><b>ABC Lead Generation</b><span>TO-BE flow</span></div>');
  brand.href = 'index.html'; brand.dataset.nav = '1';
  document.body.appendChild(brand);

  const nav = el('nav', 'topnav');
  nav.appendChild(Object.assign(el('a', page === 'home' ? 'on' : '', ICON('home') + '<span class="lbl">Hub</span>'), { href: 'index.html' }));
  nav.appendChild(el('i', 'sep'));
  D.chapters.forEach(c => {
    const a = el('a', page === c.id ? 'on' : '', '<span class="n">' + c.num + '</span><span class="lbl">' + c.title + '</span>');
    a.href = c.href; nav.appendChild(a);
  });
  document.body.appendChild(nav);

  const tools = el('div', 'tools');
  const sBtn = el('button', 'iconbtn' + (SFX.on ? ' on' : ''), SFX.on ? ICON('sound') : ICON('mute'));
  sBtn.title = 'Sound (M)';
  sBtn.onclick = () => { const on = SFX.toggle(); sBtn.classList.toggle('on', on); sBtn.innerHTML = on ? ICON('sound') : ICON('mute'); toast(on ? 'Sound on' : 'Sound off'); };
  const fBtn = el('button', 'iconbtn', '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>');
  fBtn.title = 'Full screen (F)';
  fBtn.onclick = () => { try { const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => toast('Full screen is not allowed here — press F11')); } catch (e) { toast('Full screen is not allowed here — press F11'); } };
  tools.append(sBtn, fBtn);
  document.body.appendChild(tools);
  if (PHONE) {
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

  /* ---------------- SHUTTER TRANSITIONS ---------------- */
  const sh = el('div', 'shutters'); for (let i = 0; i < 10; i++) { const s = el('i'); s.style.transitionDelay = (i * 0.035) + 's'; sh.appendChild(s); }
  sh.appendChild(el('div', 'mark', '<img src="assets/logo.svg" alt=""><span>loading flow</span>'));
  document.body.appendChild(sh);
  if (ST.get('sessionStorage','tobe-shut') === '1') {
    sh.classList.add('closed', 'instant');
    requestAnimationFrame(() => requestAnimationFrame(() => { sh.classList.remove('instant'); sh.classList.remove('closed'); }));
    ST.del('sessionStorage','tobe-shut');
  }
  window.go = function (href) {
    SFX.whoosh(); ST.set('sessionStorage','tobe-shut', '1');
    sh.classList.add('closed'); setTimeout(() => { location.href = href; }, 720);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    const h = a.getAttribute('href'); if (!h || h.startsWith('#') || h.startsWith('http')) return;
    e.preventDefault(); go(h);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) sh.classList.remove('closed'); });

  /* ---------------- CURSOR ---------------- */
  const dot = el('div', 'cur-dot'), ring = el('div', 'cur-ring'), lab = el('div', 'cur-label');
  document.body.append(dot, ring, lab);
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  window.MOUSE = { x: mx, y: my, nx: 0, ny: 0 };
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    MOUSE.x = mx; MOUSE.y = my; MOUSE.nx = mx / innerWidth * 2 - 1; MOUSE.ny = my / innerHeight * 2 - 1;
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    const hot = e.target.closest && e.target.closest('a,button,[data-hot]');
    ring.classList.toggle('hot', !!hot);
    const l = hot && hot.dataset && hot.dataset.cursor;
    lab.textContent = l || ''; lab.classList.toggle('show', !!l);
  }, { passive: true });
  addEventListener('pointerdown', e => {
    ring.classList.add('down');
    const c = el('div', 'click-ring'); c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px';
    document.body.appendChild(c); setTimeout(() => c.remove(), 700);
  });
  addEventListener('pointerup', () => ring.classList.remove('down'));
  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    lab.style.left = rx + 'px'; lab.style.top = ry + 'px';
    requestAnimationFrame(loop);
  })();

  /* ---------------- LIVING BACKGROUND: flow-field particles ---------------- */
  const cv = $('#bg-canvas'), cx = cv.getContext('2d');
  let W, H, DPR, parts = [];
  const hue = parseFloat(document.body.dataset.hue || 172);
  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(W * H / (PHONE ? 14000 : 9000));
    parts = []; for (let i = 0; i < n; i++) parts.push(spawn(true));
  }
  function spawn(any) {
    return { x: Math.random() * W, y: Math.random() * H, z: Math.random() * .9 + .1, life: any ? Math.random() * 400 : 0, max: 300 + Math.random() * 300, h: hue + (Math.random() * 60 - 30) };
  }
  function field(x, y, t) {
    return Math.sin(x * 0.0021 + t * 0.00015) * 1.3 + Math.cos(y * 0.0027 - t * 0.0001) * 1.1 + Math.sin((x + y) * 0.0009) * .6;
  }
  addEventListener('resize', resize); resize();
  let T0 = performance.now();
  (function draw(now) {
    const t = now - T0;
    cx.fillStyle = 'rgba(5,10,20,0.16)'; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      const a = field(p.x, p.y, t);
      let vx = Math.cos(a) * 0.9 * p.z + 0.35 * p.z, vy = Math.sin(a) * 0.9 * p.z;
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 26000) { const f = (1 - d2 / 26000) * 2.4; vx += dx / Math.sqrt(d2 + 1) * f; vy += dy / Math.sqrt(d2 + 1) * f; }
      const ox = p.x, oy = p.y; p.x += vx; p.y += vy; p.life++;
      const k = Math.sin(Math.PI * Math.min(1, p.life / p.max));
      cx.strokeStyle = 'hsla(' + p.h + ',85%,' + (55 + p.z * 20) + '%,' + (0.5 * k * p.z) + ')';
      cx.lineWidth = p.z * 1.6;
      cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(p.x, p.y); cx.stroke();
      if (p.life > p.max || p.x > W + 10 || p.x < -10 || p.y < -10 || p.y > H + 10) Object.assign(p, spawn(false), { x: Math.random() < .5 ? -5 : Math.random() * W, y: Math.random() * H });
    }
    cx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(draw);
  })(T0);

  /* ---------------- 3D TILT helper ---------------- */
  window.tilt = function (node, max, opts) {
    max = max || 12; opts = opts || {};
    let raf = 0, tx = 0, ty = 0, cx2 = 0, cy2 = 0, hover = false;
    node.style.transformStyle = 'preserve-3d';
    node.addEventListener('pointermove', e => {
      const r = node.getBoundingClientRect();
      tx = ((e.clientY - r.top) / r.height - .5) * -2 * max; ty = ((e.clientX - r.left) / r.width - .5) * 2 * max;
      node.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%');
      node.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
      hover = true; if (!raf) raf = requestAnimationFrame(step);
    });
    node.addEventListener('pointerleave', () => { tx = 0; ty = 0; hover = false; if (!raf) raf = requestAnimationFrame(step); });
    function step() {
      cx2 += (tx - cx2) * .14; cy2 += (ty - cy2) * .14;
      node.style.setProperty('--rx', cx2.toFixed(2) + 'deg'); node.style.setProperty('--ry', cy2.toFixed(2) + 'deg');
      if (Math.abs(tx - cx2) > .05 || Math.abs(ty - cy2) > .05) raf = requestAnimationFrame(step); else raf = 0;
    }
  };

  /* ---------------- word split helper ---------------- */
  window.splitWords = function (node, delay) {
    const words = node.innerHTML.split(/(\s+|<br>)/);
    node.innerHTML = '';
    node.classList.add('split-in');
    let i = 0;
    words.forEach(w => {
      if (w === '<br>') { node.appendChild(el('br')); return; }
      if (!w.trim()) { node.appendChild(document.createTextNode(' ')); return; }
      const s = el('span', '', w); s.style.animationDelay = ((delay || 0) + i++ * 0.07) + 's'; node.appendChild(s);
    });
  };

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
