/* ONE-PAGER — builds the poster from TOBE.onepager, draws the arrows from the real box
   positions, and adds zoom / pan / step-by-step walkthrough / print. */
(function () {
  const D = TOBE.onepager;
  const $ = s => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const sheet = $('#sheet'), vp = $('#vp');
  const SW = 4050, SH = 3120;

  /* ---------- geometry (edit here to re-space the chart) ---------- */
  const LANE_TOP = 410, LANE_H = 600, LANE_GAP = 8;
  const BOX_W = 330, COL_STEP = 384, FIRST_COL_X = 420, START_X = 240;
  const laneIdx = id => D.lanes.findIndex(l => l.id === id);
  const laneTop = i => LANE_TOP + i * (LANE_H + LANE_GAP);
  const colX = c => c === 0 ? START_X : FIRST_COL_X + (c - 1) * COL_STEP;
  const laneColor = id => D.lanes[laneIdx(id)].color;

  /* ---------- header, principles ---------- */
  sheet.insertAdjacentHTML('beforeend',
    '<header class="ph"><div><div class="kick">TO-BE design · one-page view</div><h1>' + D.title + '</h1><p>' + D.subtitle + '</p></div>' +
    '<div class="legend"><span class="lt">How to read each step</span>' +
    '<span><i style="background:var(--fricbg);border:2px solid var(--fric)"></i>AS-IS friction</span>' +
    '<span><i style="background:var(--aibg);border:2px solid var(--ai)"></i>AI assist (drafts only)</span>' +
    '<span><i style="background:var(--humbg);border:2px solid var(--hum)"></i>Human action / decision</span>' +
    '<span><i style="background:var(--guard)"></i>Guardrail</span></div></header>' +
    '<div class="fidelity">' + ICON('check') + '<span><b>Flowchart fidelity:</b> ' + D.fidelity + '</span></div>');
  const pr = el('section', 'principles');
  D.principles.forEach(p => pr.insertAdjacentHTML('beforeend', '<div class="pr"><div class="ic">' + ICON(p.icon) + '</div><div><b>' + p.t + '</b><p>' + p.d + '</p></div></div>'));
  sheet.appendChild(pr);

  /* ---------- lanes ---------- */
  const laneEls = D.lanes.map((L, i) => {
    const d = el('div', 'lane', '<div class="ll"><div class="ic">' + ICON(L.icon) + '</div><b>' + L.name + '</b></div>');
    d.style.top = laneTop(i) + 'px'; d.style.height = LANE_H + 'px'; d.style.setProperty('--lc', L.color);
    sheet.appendChild(d); return d;
  });

  /* ---------- shapes ---------- */
  const rows = s => '<div class="row f"><div class="rl">' + ICON('warn') + 'AS-IS friction</div>' + s.friction + '</div>' +
    '<div class="row a"><div class="rl">' + ICON('ai') + 'AI assist</div>' + s.ai + '</div>' +
    '<div class="row h"><div class="rl">' + ICON('people') + 'Human</div>' + s.human + '</div>' +
    '<div class="row g"><div class="rl">' + ICON('lock') + 'Guardrail</div>' + s.guard + '</div>';
  const S = {};
  D.shapes.forEach(s => {
    let d;
    const lc = laneColor(s.lane);
    if (s.kind === 'process') {
      const who = s.span ? D.lanes[laneIdx(s.lane)].name + ' & ' + D.lanes[laneIdx(s.span)].name : D.lanes[laneIdx(s.lane)].name;
      d = el('div', 'shape box', '<div class="hd"><span class="num">' + s.num + '</span><div><h3>' + s.title + '</h3><div class="who">' + who + '</div></div></div>' + rows(s));
      d.style.width = BOX_W + 'px';
    } else if (s.kind === 'decision') {
      d = el('div', 'shape dia', '<svg viewBox="0 0 250 180"><polygon points="125,4 246,90 125,176 4,90"/></svg><div class="dt"><span class="num">' + s.num + '</span><b>' + s.title + '</b></div>');
    } else {
      d = el('div', 'shape pill' + (s.kind === 'drop' ? ' drop' : ''), (s.kind === 'drop' ? ICON('x') : s.kind === 'end' ? ICON('flag') : ICON('play')) + s.title);
    }
    d.style.setProperty('--lc', lc); d.dataset.id = s.id;
    sheet.appendChild(d); S[s.id] = { d, s };
  });
  // annotation brackets carrying the decision detail
  const N = {};
  D.notes.forEach(([id, col]) => {
    const s = S[id].s;
    const n = el('div', 'note', '<div class="nt">Step ' + s.num + ' · ' + s.title + ' — TO-BE detail</div>' + rows(s));
    n.style.setProperty('--lc', laneColor(s.lane)); n.style.left = colX(col) + 'px'; n.dataset.id = id;
    sheet.appendChild(n); N[id] = { d: n, col };
  });

  /* ---------- role summary ---------- */
  const roles = el('section', 'roles', '<div class="rt">Role-by-role TO-BE<small>by task type & supervision</small></div>');
  D.roleSummary.forEach(r => {
    const L = D.lanes[laneIdx(r.lane)];
    roles.insertAdjacentHTML('beforeend', '<div class="rc" style="--lc:' + L.color + '"><div class="rh"><div class="ic">' + ICON(L.icon) + '</div><div><b>' + L.name + '</b><small>' + r.t + '</small></div></div>' +
      '<div class="row a"><div class="rl">' + ICON('ai') + 'AI helps</div>' + r.ai + '</div><div class="row h" style="margin:0"><div class="rl">' + ICON('people') + 'Human keeps</div>' + r.human + '</div></div>');
  });
  roles.style.top = (laneTop(D.lanes.length) + 22) + 'px';
  sheet.appendChild(roles);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'wires'; sheet.appendChild(svg);
  const tok = el('div'); tok.id = 'tok'; sheet.appendChild(tok);

  /* ---------- place shapes (heights are measured, then centred in their lane) ---------- */
  function place() {
    D.shapes.forEach(s => {
      const d = S[s.id].d, h = d.offsetHeight, w = d.offsetWidth, li = laneIdx(s.lane);
      let cx = s.kind === 'end' ? colX(s.col) + w / 2 : s.col === 0 ? START_X + 60 : colX(s.col) + BOX_W / 2;
      let top;
      if (s.span) top = laneTop(laneIdx(s.span) > li ? laneIdx(s.span) : li) - LANE_GAP / 2 - h / 2;
      else if (s.kind === 'decision' && s.no) top = laneTop(li) + (LANE_H - (h + 44 + 50)) / 2;
      else if (s.kind === 'drop') { const p = S[D.shapes.find(x => x.no === s.id).id].d; top = p.offsetTop + p.offsetHeight + 44; }
      else top = laneTop(li) + (LANE_H - h) / 2;
      d.style.left = (cx - w / 2) + 'px'; d.style.top = top + 'px';
    });
    Object.keys(N).forEach(id => { const n = N[id].d, li = laneIdx(S[id].s.lane); n.style.top = (laneTop(li) + (LANE_H - n.offsetHeight) / 2) + 'px'; });
  }

  /* ---------- arrows ---------- */
  function box(d) { return { x: d.offsetLeft, y: d.offsetTop, w: d.offsetWidth, h: d.offsetHeight }; }
  function port(id, side) { const b = box(S[id].d); return side === 'l' ? [b.x, b.y + b.h / 2] : side === 'r' ? [b.x + b.w, b.y + b.h / 2] : side === 't' ? [b.x + b.w / 2, b.y] : [b.x + b.w / 2, b.y + b.h]; }
  function pathD(p, r) {
    r = r || 18; let d = 'M' + p[0][0] + ' ' + p[0][1];
    for (let i = 1; i < p.length - 1; i++) {
      const a = p[i - 1], b = p[i], c = p[i + 1], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, l1 / 2, l2 / 2);
      d += ' L' + (b[0] - (b[0] - a[0]) / l1 * k) + ' ' + (b[1] - (b[1] - a[1]) / l1 * k) + ' Q' + b[0] + ' ' + b[1] + ' ' + (b[0] + (c[0] - b[0]) / l2 * k) + ' ' + (b[1] + (c[1] - b[1]) / l2 * k);
    }
    return d + ' L' + p[p.length - 1][0] + ' ' + p[p.length - 1][1];
  }
  const wires = {};
  function draw() {
    svg.innerHTML = '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#334155"/></marker>' +
      '<marker id="ahl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#f59e0b"/></marker></defs>';
    D.flow.forEach(([a, b, lab]) => {
      let pts;
      if (S[b].s.kind === 'drop') pts = [port(a, 'b'), port(b, 't')];
      else {
        const A = port(a, 'r'), B = port(b, 'l');
        if (Math.abs(A[1] - B[1]) < 2) pts = [A, [B[0], A[1]]];
        else { const mx = B[0] - 27; pts = [A, [mx, A[1]], [mx, B[1]], B]; }
      }
      const d = pathD(pts);
      svg.insertAdjacentHTML('beforeend', '<path class="w" id="w-' + a + '-' + b + '" d="' + d + '" marker-end="url(#ah)"/><path class="flow" d="' + d + '"/>');
      if (lab) {
        const A = pts[0], yes = lab === 'Yes';
        const tx = yes ? A[0] + 6 : A[0] + 14, ty = yes ? A[1] - 12 : A[1] + 26;
        svg.insertAdjacentHTML('beforeend', '<text class="wl" x="' + tx + '" y="' + ty + '" fill="' + (yes ? '#047857' : '#be123c') + '">' + lab + '</text>');
      }
      wires[b] = (wires[b] || []).concat(['w-' + a + '-' + b]);
    });
    // dotted leaders from each decision to its annotation
    Object.keys(N).forEach(id => {
      const b = box(S[id].d), n = box(N[id].d);
      const ex = b.x + b.w * .75, ey = b.y + b.h * .75;
      svg.insertAdjacentHTML('beforeend', '<path class="w dot" d="M' + ex + ' ' + ey + ' L' + (n.x - 8) + ' ' + ey + '"/>');
    });
  }

  /* ---------- camera ---------- */
  const cam = { s: .4, x: 0, y: 0, rx: 0 };
  const zl = $('#zl');
  function apply(anim) {
    sheet.classList.toggle('anim', !!anim);
    sheet.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) rotateX(' + cam.rx + 'deg) scale(' + cam.s + ')';
    zl.textContent = Math.round(cam.s * 100) + '%';
  }
  function fitRect(r, anim, maxS) {
    const W = vp.clientWidth, H = vp.clientHeight, pad = 40;
    const s = Math.min((W - pad * 2) / r.w, (H - pad * 2) / r.h, maxS || 1.25);
    cam.s = s; cam.rx = 0; cam.x = W / 2 - (r.x + r.w / 2) * s; cam.y = H / 2 - (r.y + r.h / 2) * s; apply(anim);
  }
  const fitAll = anim => { setFocus(null); cur = -1; chips(); fitRect({ x: 0, y: 0, w: SW, h: SH }, anim); };

  // drag to pan, wheel to zoom at the cursor
  let drag = null;
  vp.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false }; });
  addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) { drag.moved = true; vp.classList.add('drag'); }
    if (drag.moved) { cam.x = drag.cx + dx; cam.y = drag.cy + dy; apply(false); }
  });
  addEventListener('pointerup', e => {
    const d = drag; drag = null; vp.classList.remove('drag');
    if (d && !d.moved) { const t = e.target.closest('.shape,.note'); if (t) { const i = ORDER.indexOf(t.dataset.id); if (i >= 0) go(i); } }
  });
  vp.addEventListener('wheel', e => {
    e.preventDefault(); const r = vp.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const f = Math.pow(.9985, e.deltaY), ns = Math.max(.15, Math.min(2.5, cam.s * f)), k = ns / cam.s;
    cam.x = mx - (mx - cam.x) * k; cam.y = my - (my - cam.y) * k; cam.s = ns; apply(false);
  }, { passive: false });

  /* ---------- walkthrough ---------- */
  const ORDER = ['start', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 'end'];
  let cur = -1, playing = null;
  function setFocus(id) {
    sheet.classList.toggle('dim', !!id);
    document.querySelectorAll('.shape,.note').forEach(e => e.classList.toggle('focus', !!id && (e.dataset.id === id || (id === 's2' && e.dataset.id === 'drop'))));
    svg.querySelectorAll('path.w').forEach(p => { p.classList.remove('lit'); if (p.id && !p.classList.contains('dot')) p.setAttribute('marker-end', 'url(#ah)'); });
    (wires[id] || []).forEach(w => { const p = document.getElementById(w); p.classList.add('lit'); p.setAttribute('marker-end', 'url(#ahl)'); });
    if (id === 's2') { const p = document.getElementById('w-s2-drop'); if (p) { p.classList.add('lit'); p.setAttribute('marker-end', 'url(#ahl)'); } }
  }
  function travel(id) {
    const w = (wires[id] || [])[0]; if (!w) return;
    const p = document.getElementById(w), L = p.getTotalLength(); let t0 = null; tok.classList.add('on');
    (function mv(ts) { if (!t0) t0 = ts; const k = Math.min(1, (ts - t0) / 900), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, pt = p.getPointAtLength(e * L);
      tok.style.left = pt.x + 'px'; tok.style.top = pt.y + 'px'; if (k < 1) requestAnimationFrame(mv); else setTimeout(() => tok.classList.remove('on'), 300); })(performance.now());
  }
  function go(i) {
    i = Math.max(0, Math.min(ORDER.length - 1, i)); cur = i; const id = ORDER[i];
    const parts = [S[id].d]; if (N[id]) parts.push(N[id].d); if (id === 's2') parts.push(S.drop.d);
    if (wires[id]) { /* include the tail of the incoming arrow so you see where it came from */ }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    parts.forEach(d => { const b = box(d); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); });
    // widen to include the lane label column for context
    const pad = 70; fitRect({ x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 }, true, 1.9);
    setFocus(id); setTimeout(() => travel(id), 350); chips();
  }
  function chips() { document.querySelectorAll('.stagechips button').forEach(b => b.classList.toggle('on', ORDER[cur] === 's' + b.dataset.n)); }
  const sc = $('.stagechips');
  for (let n = 1; n <= 9; n++) { const b = el('button', '', String(n)); b.dataset.n = n; b.title = 'Step ' + n; b.onclick = () => { stop(); go(ORDER.indexOf('s' + n)); }; sc.appendChild(b); }
  function stop() { clearInterval(playing); playing = null; $('#play').innerHTML = ICON('play') + 'Walk through'; }
  $('#play').onclick = () => {
    if (playing) return stop();
    $('#play').innerHTML = ICON('pause') + 'Pause'; go(cur < 0 || cur >= ORDER.length - 1 ? 0 : cur + 1);
    playing = setInterval(() => { if (cur >= ORDER.length - 1) { stop(); setTimeout(() => fitAll(true), 1200); } else go(cur + 1); }, 5200);
  };
  $('#fit').onclick = () => { stop(); fitAll(true); };
  $('#prev').onclick = () => { stop(); go(cur <= 0 ? 0 : cur - 1); };
  $('#next').onclick = () => { stop(); go(cur + 1); };
  $('#print').onclick = () => { stop(); fitAll(false); setTimeout(() => window.print(), 100); };
  addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); $('#next').click(); }
    if (e.key === 'ArrowLeft') $('#prev').click();
    if (e.key === 'Escape' || e.key === '0' || e.key === 'o' || e.key === 'O') $('#fit').click();
    if (e.key >= '1' && e.key <= '9') { stop(); go(ORDER.indexOf('s' + e.key)); }
  });
  laneEls.forEach((L, i) => {
    const lab = L.querySelector('.ll');
    lab.addEventListener('mouseenter', () => L.classList.add('hl')); lab.addEventListener('mouseleave', () => L.classList.remove('hl'));
  });
  addEventListener('resize', () => { if (cur < 0) fitAll(false); else go(cur); });
  addEventListener('beforeprint', () => { setFocus(null); });

  /* ---------- build + intro: the sheet swings down from a 3D tilt ---------- */
  function build() {
    place(); draw();
    const W = vp.clientWidth, H = vp.clientHeight, s = Math.min((W - 80) / SW, (H - 80) / SH);
    cam.s = s * .82; cam.rx = 48; cam.x = W / 2 - SW * cam.s / 2; cam.y = H * .12; apply(false);
    requestAnimationFrame(() => requestAnimationFrame(() => fitAll(true)));
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(build);
})();
