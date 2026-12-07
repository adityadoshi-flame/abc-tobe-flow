/* ==========================================================
   FLOW ENGINE — a 3D, step-by-step swimlane flowchart
   - CSS-3D world on a tilted plane, spring camera that flies,
     pans, orbits and zooms
   - nodes rise out of the plane; side exits eject as holograms
     that always face the camera
   - a lead token travels each new connector; sparks keep flowing
   ========================================================== */
window.FlowEngine = function (cfg) {
  const COLW = 420, LANEH = 240, LANE_IN = 200, NW = 260, NH = 124;
  const stage = $('#stage'), world = el('div'); world.id = 'world'; stage.appendChild(world);
  const SVGNS = 'http://www.w3.org/2000/svg';
  const nodes = {}, edges = {}, shown = new Set();
  let stepIdx = -1, maxStep = -1, playing = false, playTimer = 0;

  /* ---------- geometry ---------- */
  function box(id) {
    const n = cfg.nodes[id];
    if (n.exit) return { x: n.fx - 60, y: n.fy - 26, w: 120, h: 52 };
    const w = NW, h = NH;
    return { x: n.col * COLW, y: n.lane * LANEH + (LANE_IN - h) / 2, w, h };
  }
  function center(id) { const b = box(id); return [b.x + b.w / 2, b.y + b.h / 2]; }
  function anchor(id, side, d) {
    const b = box(id); d = d || 0;
    if (side === 'l') return [b.x, b.y + b.h / 2 + d];
    if (side === 'r') return [b.x + b.w, b.y + b.h / 2 + d];
    if (side === 't') return [b.x + b.w / 2 + d, b.y];
    return [b.x + b.w / 2 + d, b.y + b.h];
  }
  const horiz = s => s === 'l' || s === 'r';
  function route(e) {
    const A = anchor(e.from, e.a, e.da), B = anchor(e.to, e.b, e.db);
    let pts = [A];
    if (e.via) {
      // orthogonal elbow into first via if needed
      const v0 = e.via[0];
      if (A[0] !== v0[0] && A[1] !== v0[1]) pts.push(horiz(e.a) ? [v0[0], A[1]] : [A[0], v0[1]]);
      pts = pts.concat(e.via);
      const vl = e.via[e.via.length - 1];
      if (vl[0] !== B[0] && vl[1] !== B[1]) pts.push(horiz(e.b) ? [vl[0], B[1]] : [B[0], vl[1]]);
    } else if (A[0] !== B[0] && A[1] !== B[1]) {
      if (horiz(e.a) && horiz(e.b)) { const mx = e.mx != null ? e.mx : (A[0] + B[0]) / 2; pts.push([mx, A[1]], [mx, B[1]]); }
      else if (!horiz(e.a) && !horiz(e.b)) { const my = (A[1] + B[1]) / 2; pts.push([A[0], my], [B[0], my]); }
      else if (horiz(e.a)) pts.push([B[0], A[1]]);
      else pts.push([A[0], B[1]]);
    }
    pts.push(B);
    return pts;
  }
  function pathD(pts, r) {
    r = r || 22; let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 1; i < pts.length - 1; i++) {
      const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
      const l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const rr = Math.min(r, l1 / 2, l2 / 2);
      const a = [p1[0] - (p1[0] - p0[0]) / l1 * rr, p1[1] - (p1[1] - p0[1]) / l1 * rr];
      const b = [p1[0] + (p2[0] - p1[0]) / l2 * rr, p1[1] + (p2[1] - p1[1]) / l2 * rr];
      d += ' L' + a[0] + ' ' + a[1] + ' Q' + p1[0] + ' ' + p1[1] + ' ' + b[0] + ' ' + b[1];
    }
    const L = pts[pts.length - 1]; return d + ' L' + L[0] + ' ' + L[1];
  }

  /* ---------- extents ---------- */
  let minX = 1e9, maxX = -1e9, minY = 0, maxY = 4 * LANEH;
  Object.keys(cfg.nodes).forEach(id => { const b = box(id); minX = Math.min(minX, b.x); maxX = Math.max(maxX, b.x + b.w); minY = Math.min(minY, b.y - 160); maxY = Math.max(maxY, b.y + b.h + 60); });
  const laneLeft = minX - 380, laneW = maxX - laneLeft + 120;

  /* ---------- build: plane + lanes ---------- */
  const plane = el('div', 'plane');
  Object.assign(plane.style, { left: (laneLeft - 600) + 'px', top: (minY - 500) + 'px', width: (laneW + 1200) + 'px', height: (maxY - minY + 1000) + 'px' });
  world.appendChild(plane);
  const laneEls = cfg.lanes.map((L, i) => {
    const d = el('div', 'lane' + (L.kind === 'auto' ? ' auto' : ''),
      '<div class="lname"><div class="ic">' + ICON(L.icon) + '</div><div><b>' + L.name + '</b><small>' + (L.tag || 'people') + '</small></div></div>');
    Object.assign(d.style, { top: (i * LANEH) + 'px', left: laneLeft + 'px', width: laneW + 'px', height: LANE_IN + 'px' });
    world.appendChild(d);
    setTimeout(() => d.classList.add('in'), 300 + i * 160);
    return d;
  });

  /* ---------- build: svg edges ---------- */
  const svg = document.createElementNS(SVGNS, 'svg'); svg.id = 'edges';
  const off = 2000;
  svg.setAttribute('width', 8000); svg.setAttribute('height', 4000);
  svg.style.left = -off + 'px'; svg.style.top = -off + 'px';
  svg.setAttribute('viewBox', (-off) + ' ' + (-off) + ' 8000 4000');
  const defs = document.createElementNS(SVGNS, 'defs');
  const toneCol = { main: '#9fdcff', green: '#4ade80', amber: '#fbbf24', red: '#f87171', muted: '#8aa0c2', portal: '#5eead4' };
  Object.keys(toneCol).forEach(t => {
    defs.insertAdjacentHTML('beforeend', '<marker id="ar-' + t + '" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + toneCol[t] + '"/></marker>');
  });
  svg.appendChild(defs);
  world.appendChild(svg);
  const sparkLayer = document.createElementNS(SVGNS, 'g'); svg.appendChild(sparkLayer);

  Object.keys(cfg.edges).forEach(id => {
    const e = cfg.edges[id], tone = e.tone || 'main';
    const pts = route(e), d = pathD(pts);
    const g = document.createElementNS(SVGNS, 'g'); g.style.opacity = 0;
    const glow = document.createElementNS(SVGNS, 'path'); glow.setAttribute('d', d); glow.setAttribute('class', 'glow tone-' + tone);
    glow.style.stroke = toneCol[tone];
    const p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'e tone-' + tone);
    g.append(glow, p); svg.insertBefore(g, sparkLayer);
    const len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    glow.style.strokeDasharray = len; glow.style.strokeDashoffset = len;
    let lab = null;
    if (e.label) {
      lab = el('div', 'elabel tone-' + tone, e.label);
      let lp = e.lp;
      if (!lp) { // midpoint of longest segment
        let best = 0; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (L > best) { best = L; lp = [(pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2]; } }
      }
      lab.style.left = lp[0] + 'px'; lab.style.top = lp[1] + 'px';
      world.appendChild(lab);
    }
    edges[id] = { g, p, glow, len, lab, e, tone, sparks: [] };
  });

  /* ---------- build: nodes ---------- */
  Object.keys(cfg.nodes).forEach(id => {
    const n = cfg.nodes[id], b = box(id);
    let d;
    if (n.exit) {
      d = el('div', 'exit ' + n.tone);
      d.style.left = n.fx + 'px'; d.style.top = n.fy + 'px'; d.style.setProperty('--z', (n.z || 150) + 'px');
      d.innerHTML = '<div class="foot"></div><div class="tether"></div><div class="pillwrap"><div class="pill" data-hot>' +
        (n.tag ? '<div class="tag"><span>' + n.tag + '</span></div>' : '') + ICON(n.icon) + '<div><b>' + n.title + '</b><small>' + n.text + '</small></div></div></div>';
    } else {
      const kinds = (n.kind || '').split(' ');
      d = el('div', 'node ' + (n.portal ? 'term portal ' : '') + kinds.join(' '));
      if (n.portal) { d.style.width = NW + 'px'; d.style.height = NH + 'px'; }
      d.style.left = b.x + 'px'; d.style.top = b.y + 'px';
      const inner = n.portal
        ? '<div class="card" data-hot data-cursor="enter">' + ICON(n.icon) + '<div><h4>' + n.title + '</h4><p>' + n.text + '</p></div></div>'
        : '<div class="card" data-hot data-cursor="open">' + (kinds.includes('decision') ? '<span class="dtag">?</span>' : '') +
          '<div class="top">' + (n.num ? '<span class="num">' + n.num + '</span>' : '<span class="num">•</span>') + ICON(n.icon) + '</div>' +
          '<div><h4>' + n.title + '</h4><p>' + n.text + '</p></div></div>';
      d.innerHTML = '<div class="shadow"></div><div class="ripple"></div><div class="beam"></div>' + inner;
      const card = d.querySelector('.card');
      tilt(card, 10);
      card.addEventListener('click', ev => {
        ev.stopPropagation();
        if (n.portal) { go(n.href); return; }
        const si = cfg.steps.findIndex(s => s.focus === id || (s.show || []).includes(id));
        if (si >= 0 && si <= maxStep) goto(si);
      });
    }
    world.appendChild(d);
    nodes[id] = { d, n };
  });

  /* ghost + token */
  const ghost = el('div', 'ghost off', 'click · reveal next'); ghost.dataset.hot = '1'; ghost.dataset.cursor = 'reveal';
  ghost.addEventListener('click', e => { e.stopPropagation(); next(); });
  world.appendChild(ghost);
  const token = el('div'); token.id = 'token'; world.appendChild(token);

  /* ---------- camera ---------- */
  const cam = { x: 600, y: 400, s: .3, rx: 62, rz: -28 }, tgt = { x: 600, y: 400, s: .45, rx: 48, rz: -12 };
  let panelOpen = false, drag = null, userRot = { rx: 0, rz: 0 }, vcy = innerHeight * .5;
  const land = () => PHONE && innerWidth > innerHeight; // phone held sideways: the sheet docks on the right instead
  function viewCenterX() {
    if (land()) return panelOpen && !panel.classList.contains('mini') ? (panel.getBoundingClientRect().left || innerWidth / 2) / 2 : innerWidth / 2;
    return panelOpen && innerWidth > 900 && !PHONE ? (innerWidth - 440) / 2 : innerWidth / 2;
  }
  // phone: the step panel is a bottom sheet, so the camera aims at the space above it
  function sheetTop() { return panelOpen && PHONE && !land() && !panel.classList.contains('mini') ? panel.getBoundingClientRect().top || innerHeight * .5 : innerHeight - 70; }
  function viewCenterY() { return PHONE ? (60 + sheetTop()) / 2 : innerHeight * .5; }
  function setCam(o, keepUser) { Object.assign(tgt, o); if (!keepUser) { userRot.rx = 0; userRot.rz = 0; } }
  function frame() {
    const k = drag ? .35 : .055;
    for (const key in tgt) cam[key] += (tgt[key] - cam[key]) * k;
    const rx = cam.rx + userRot.rx + (PHONE ? 0 : MOUSE.ny * -3.5), rz = cam.rz + userRot.rz + (PHONE ? 0 : MOUSE.nx * 2.5);
    vcy += (viewCenterY() - vcy) * .08;
    world.style.transform = 'translate3d(' + viewCenterX() + 'px,' + vcy + 'px,0) rotateX(' + rx + 'deg) rotateZ(' + rz + 'deg) scale3d(' + cam.s + ',' + cam.s + ',' + cam.s + ') translate3d(' + (-cam.x) + 'px,' + (-cam.y) + 'px,0)';
    world.style.setProperty('--brx', (-rx) + 'deg'); world.style.setProperty('--brz', (-rz) + 'deg');
    tickSparks();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function fitTo(ids, rx, rz) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    ids.forEach(id => { const b = box(id); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); });
    const availW = PHONE ? (land() && panelOpen ? viewCenterX() * 1.8 : innerWidth * .9) : (panelOpen ? innerWidth - 460 : innerWidth) * .82, availH = PHONE ? (sheetTop() - 70) * .9 : innerHeight * .62;
    const s = Math.min(1.2, availW / (x1 - x0 + 200), availH / ((y1 - y0 + 200) * Math.cos((rx || 40) * Math.PI / 180) + 1));
    setCam({ x: (x0 + x1) / 2 - (x1 - x0) * .07, y: (y0 + y1) / 2 + 40, s: Math.max(.18, s * .7), rx: rx == null ? 40 : rx, rz: rz == null ? -6 : rz });
  }
  function overview() {
    panelOpen = false; panel.classList.add('hidden');
    const ids = Object.keys(cfg.nodes).filter(id => shown.has(id));
    fitTo(ids.length ? ids : Object.keys(cfg.nodes), 42, -3); SFX.whoosh();
  }

  /* drag = pan · shift/right-drag = orbit · wheel = zoom · two fingers = pinch zoom */
  const touches = new Map(); let pinch = null;
  const tdist = () => { const p = [...touches.values()]; return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1; };
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { drag = null; pinch = { d: tdist(), s: tgt.s }; return; }
    }
    if (e.target.closest('.card,.pill,.ghost')) return;
    drag = { x: e.clientX, y: e.clientY, orbit: e.shiftKey || e.button === 2, cx: tgt.x, cy: tgt.y, rx: userRot.rx, rz: userRot.rz };
    stage.classList.add('grab'); stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && touches.size === 2) { tgt.s = Math.max(.2, Math.min(2.2, pinch.s * tdist() / pinch.d)); return; }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.orbit) { userRot.rz = drag.rz + dx * .25; userRot.rx = Math.max(-30, Math.min(30, drag.rx - dy * .2)); }
    else {
      const a = (cam.rz + userRot.rz) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      const ux = dx / cam.s, uy = dy / cam.s / Math.max(.4, Math.cos((cam.rx) * Math.PI / 180));
      tgt.x = drag.cx - (ux * c + uy * s); tgt.y = drag.cy - (-ux * s + uy * c);
    }
  });
  const endDrag = e => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; drag = null; stage.classList.remove('grab'); };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('contextmenu', e => e.preventDefault());
  stage.addEventListener('wheel', e => { e.preventDefault(); tgt.s = Math.max(.2, Math.min(2.2, tgt.s * Math.pow(.999, e.deltaY))); }, { passive: false });

  /* ---------- sparks: particles flowing along visible edges ---------- */
  function addSparks(E) {
    const n = Math.max(1, Math.round(E.len / 260));
    for (let i = 0; i < n; i++) {
      const c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('r', E.e.dashed ? 3 : 4);
      c.setAttribute('class', 'spark'); c.setAttribute('fill', toneCol[E.tone]); c.style.color = toneCol[E.tone];
      sparkLayer.appendChild(c); E.sparks.push({ c, t: i / n });
    }
  }
  let lastT = performance.now();
  function tickSparks() {
    const now = performance.now(), dt = Math.min(50, now - lastT); lastT = now;
    for (const id in edges) {
      const E = edges[id]; if (!E.sparks.length) continue;
      for (const s of E.sparks) {
        s.t = (s.t + dt * 0.11 / E.len) % 1;
        const pt = E.p.getPointAtLength(s.t * E.len);
        s.c.setAttribute('cx', pt.x); s.c.setAttribute('cy', pt.y);
        s.c.setAttribute('opacity', Math.sin(s.t * Math.PI).toFixed(2));
      }
    }
  }

  /* ---------- reveal ---------- */
  function revealEdge(id, delay) {
    const E = edges[id]; if (!E || shown.has(id)) return 0; shown.add(id);
    setTimeout(() => {
      E.g.style.opacity = 1;
      [E.p, E.glow].forEach(p => { p.style.transition = 'stroke-dashoffset 1s cubic-bezier(.65,0,.35,1)'; p.style.strokeDashoffset = 0; });
      setTimeout(() => {
        E.p.setAttribute('marker-end', 'url(#ar-' + E.tone + ')');
        if (E.e.dashed) { E.p.style.strokeDasharray = ''; E.p.classList.add('dash'); E.glow.style.strokeDasharray = ''; }
        if (E.lab) E.lab.classList.add('in');
        addSparks(E);
      }, 950);
      travel(E);
    }, delay || 0);
    return 1;
  }
  function travel(E) {
    let t0 = null; token.classList.add('on');
    (function mv(ts) {
      if (!t0) t0 = ts; const k = Math.min(1, (ts - t0) / 1000), e2 = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const pt = E.p.getPointAtLength(e2 * E.len);
      token.style.left = pt.x + 'px'; token.style.top = pt.y + 'px';
      if (k < 1) requestAnimationFrame(mv); else setTimeout(() => token.classList.remove('on'), 250);
    })(performance.now());
  }
  function revealNode(id, delay) {
    const N = nodes[id]; if (!N || shown.has(id)) return; shown.add(id);
    setTimeout(() => { N.d.classList.add('in'); SFX.reveal(); }, delay || 0);
  }
  function reveal(list) {
    // edges first (token travels), then nodes land as the token arrives
    let anyEdge = false;
    list.forEach(id => { if (cfg.edges[id]) anyEdge = revealEdge(id, 0) || anyEdge; });
    list.forEach(id => { if (cfg.nodes[id]) revealNode(id, anyEdge ? 850 : 0); });
  }

  /* ---------- panel ---------- */
  const panel = el('aside', 'panel glass hidden'); document.body.appendChild(panel);
  const hudTitle = el('div', 'hud-title', '<div class="eyebrow">' + cfg.kicker + '</div><h1>' + cfg.title.replace(/(\w+)$/, '<em>$1</em>') + '</h1>');
  document.body.appendChild(hudTitle);

  function renderPanel(i) {
    const S = cfg.steps[i], N = cfg.nodes[S.focus];
    const auto = /register|automatic/i.test(S.role);
    let h = (PHONE ? '<button class="sheetgrab" aria-label="Show or hide the step details"><i></i></button>' : '') + '<div class="stepno"><b>' + (N.num || '14') + '</b><span>step ' + (i + 1) + ' of ' + cfg.steps.length + ' in this map</span></div>' +
      '<div class="role ' + (auto ? 'auto' : '') + '">' + ICON(auto ? 'register' : 'people') + S.role + '</div>' +
      '<h2>' + S.title + '</h2><div class="scroll"><p class="body">' + S.body + '</p>';
    if (S.rules) h += '<div class="rules5">' + S.rules.map((r, k) => '<div style="animation-delay:' + (.25 + k * .09) + 's"><i>' + (k + 1) + '</i>' + r + '</div>').join('') + '</div>';
    if (S.chips) h += '<div class="chips">' + S.chips.map((c, k) => '<span class="chip" style="animation-delay:' + (.3 + k * .08) + 's">' + c + '</span>').join('') + '</div>';
    if (S.choices) h += '<div class="choices"><div class="lbl">' + ICON('branch') + 'Explore the paths</div>' +
      S.choices.map((c, k) => '<button class="choice tone-' + c.tone + '" data-k="' + k + '"><i class="dot"></i><div><b>' + c.label + '</b><small>' + c.note + '</small></div></button>').join('') + '</div>';
    if (S.before) h += '<div class="before"><b>AS-IS · before</b>' + S.before + '</div>';
    h += '</div><div class="navrow"><button class="btn" data-act="prev" ' + (i === 0 ? 'disabled' : '') + '>' + ICON('prev') + 'Back</button>' +
      (i < cfg.steps.length - 1 ? '<button class="btn primary" data-act="next">Next step' + ICON('next') + '</button>'
        : '<a class="btn primary" href="' + (cfg.nextHref || 'index.html') + '">' + (cfg.nextLabel || 'Continue') + ICON('next') + '</a>') + '</div>';
    panel.innerHTML = h;
    panel.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => choose(i, +b.dataset.k, b)));
    panel.querySelector('[data-act=prev]').onclick = prev;
    const g = panel.querySelector('.sheetgrab'); if (g) g.onclick = () => { panel.classList.toggle('mini'); SFX.tick(); };
    const nx = panel.querySelector('[data-act=next]'); if (nx) nx.onclick = next;
  }
  function choose(i, k, btn) {
    const c = cfg.steps[i].choices[k];
    panel.querySelectorAll('.choice').forEach(b => b.classList.toggle('open', b === btn));
    SFX.pop();
    if (c.reveal.length) {
      reveal(c.reveal);
      const ids = c.reveal.filter(id => cfg.nodes[id]).concat([cfg.steps[i].focus]);
      if (ids.length > 1) fitTo(ids, 34, cam.rz + 4);
    } else toast(c.note, 'check');
  }

  /* ---------- rail ---------- */
  const dock = el('div', 'dock glass'); const rail = el('div', 'rail');
  cfg.steps.forEach((s, i) => {
    if (i) rail.appendChild(el('i', 'bar'));
    const b = el('button', '', '<i></i><span>' + (cfg.nodes[s.focus].num || '') + ' · ' + s.title + '</span>');
    b.onclick = () => { if (i <= maxStep + 1) goto(i); }; rail.appendChild(b);
  });
  const bPlay = el('button', 'iconbtn', ICON('play')); bPlay.title = 'Autoplay (P)';
  const bOver = el('button', 'iconbtn', ICON('eye')); bOver.title = 'Overview (O)';
  const bReset = el('button', 'iconbtn', ICON('refresh')); bReset.title = 'Replay from start (R)';
  const bHelp = el('button', 'iconbtn', ICON('drag')); bHelp.title = 'Controls';
  bPlay.onclick = togglePlay; bOver.onclick = overview; bReset.onclick = () => { ST.set('sessionStorage','skipIntro', '1'); location.reload(); };
  bHelp.onclick = () => toast(PHONE ? 'Drag to pan · pinch to zoom · tap the bar on the panel to fold it away' : 'Drag to pan · Shift/right-drag to orbit · Scroll to zoom · ← → to step', 'drag');
  dock.append(rail, el('i', 'sep'), bPlay, bOver, bReset, bHelp);
  document.body.appendChild(dock);
  function updRail() {
    const bs = rail.querySelectorAll('button'), bars = rail.querySelectorAll('.bar');
    bs.forEach((b, i) => { b.classList.toggle('done', i <= maxStep); b.classList.toggle('cur', i === stepIdx); });
    bars.forEach((b, i) => b.classList.toggle('done', i < maxStep));
  }

  /* ---------- stepping ---------- */
  let rzSeq = [-8, 6, -4, 9, -10, 4, -6, 8];
  function goto(i) {
    if (i < 0 || i >= cfg.steps.length) return;
    const S = cfg.steps[i];
    const isNew = i > maxStep;
    // reveal all steps up to i (in case of jumps)
    for (let k = maxStep + 1; k <= i; k++) reveal(cfg.steps[k].show);
    maxStep = Math.max(maxStep, i); stepIdx = i;
    Object.values(nodes).forEach(N => N.d.classList.remove('focus'));
    setTimeout(() => nodes[S.focus].d.classList.add('focus'), isNew ? 900 : 0);
    laneEls.forEach((L, li) => L.classList.toggle('active', cfg.nodes[S.focus].lane === li));
    // camera
    panelOpen = true;
    const [fx, fy] = center(S.focus);
    setCam({ x: fx, y: fy + 30, s: PHONE ? .88 : innerWidth < 1200 ? .78 : .95, rx: 32, rz: rzSeq[i % rzSeq.length] });
    // panel flip
    panel.classList.remove('hidden'); panel.classList.add('swap');
    setTimeout(() => { renderPanel(i); panel.classList.remove('swap'); }, 330);
    SFX.tick();
    // ghost on next focus
    const nxt = cfg.steps[i + 1];
    if (nxt && i + 1 > maxStep) { const b = box(nxt.focus); ghost.style.left = b.x + 'px'; ghost.style.top = b.y + 'px'; ghost.classList.remove('off'); }
    else ghost.classList.add('off');
    updRail();
    if (i === cfg.steps.length - 1 && isNew) setTimeout(finale, 1600);
  }
  function next() { if (stepIdx < cfg.steps.length - 1) goto(stepIdx + 1); else finale(); }
  function prev() { if (stepIdx > 0) goto(stepIdx - 1); }

  function togglePlay() {
    playing = !playing; bPlay.classList.toggle('playing', playing); bPlay.innerHTML = playing ? ICON('pause') : ICON('play');
    clearTimeout(playTimer);
    if (playing) { toast('Autoplay — sit back', 'play'); playStep(); }
  }
  function playStep() {
    if (!playing) return;
    if (stepIdx >= cfg.steps.length - 1) { togglePlay(); return; }
    goto(stepIdx + 1);
    const S = cfg.steps[stepIdx];
    let t = 3600;
    if (S.choices) S.choices.forEach((c, k) => {
      setTimeout(() => { if (!playing) return; const b = panel.querySelectorAll('.choice')[k]; if (b) b.click(); }, 2200 + k * 2100);
      t = 2200 + S.choices.length * 2100 + 1200;
    });
    playTimer = setTimeout(playStep, t);
  }

  /* ---------- finale ---------- */
  const fin = el('div', 'finale', '<div class="msg glass"><div class="eyebrow">map complete</div><h2>' + cfg.finTitle + '</h2><p>' + cfg.finText + '</p><div class="row"><button class="btn" data-act="ov">' + ICON('eye') + 'See the whole map</button><a class="btn primary" href="' + cfg.nextHref + '">' + cfg.nextLabel + ICON('next') + '</a></div></div>');
  document.body.appendChild(fin);
  fin.querySelector('[data-act=ov]').onclick = () => { fin.classList.remove('show'); panelOpen = false; panel.classList.add('hidden'); setTimeout(overview, 50); };
  function finale() {
    fin.classList.add('show'); SFX.good();
    const cols = ['#5eead4', '#38bdf8', '#fbbf24', '#f472b6', '#a78bfa', '#4ade80'];
    for (let i = 0; i < 90; i++) {
      const c = el('i', 'confetti'); c.style.background = cols[i % cols.length]; document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2, v = 200 + Math.random() * 480;
      c.animate([{ transform: 'translate(0,0) rotate3d(1,1,0,0deg)', opacity: 1 },
        { transform: 'translate(' + Math.cos(a) * v + 'px,' + (Math.sin(a) * v + 280) + 'px) rotate3d(1,.4,.2,' + (720 + Math.random() * 720) + 'deg)', opacity: 0 }],
        { duration: 1800 + Math.random() * 1200, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => c.remove();
    }
  }
  fin.addEventListener('click', e => { if (e.target === fin) fin.classList.remove('show'); });

  /* ---------- keyboard ---------- */
  addEventListener('keydown', e => {
    if (!intro.classList.contains('gone')) { if (e.key === 'Enter' || e.key === ' ') start(); return; }
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'o' || e.key === 'O') overview();
    if (e.key === 'p' || e.key === 'P') togglePlay();
    if (e.key === 'r' || e.key === 'R') bReset.click();
    if (e.key === 'Escape') { fin.classList.remove('show'); panelOpen = !panelOpen; panel.classList.toggle('hidden', !panelOpen); }
  });

  /* ---------- intro ---------- */
  const intro = el('div', 'intro', '<div class="box"><div class="eyebrow">' + cfg.kicker + '</div><h1>' + cfg.introTitle + '</h1><p>' + cfg.introText + '</p>' +
    '<div class="legend"><span><i style="background:linear-gradient(160deg,#19c7b1,#0e7c74)"></i>Runs automatically</span><span><i style="background:#eef4fc"></i>A person acts</span><span><i style="border:2.5px solid #f59e0b"></i>Decision point</span><span><i style="border:1.5px solid #f87171;border-radius:10px"></i>Hologram = side exit</span></div>' +
    '<button class="btn primary startbtn" data-cursor="begin">' + ICON('play') + 'Begin the walkthrough</button>' +
    '<div class="keys"><span><b class="kbd">→</b> next</span><span><b class="kbd">←</b> back</span><span><b class="kbd">O</b> overview</span><span><b class="kbd">P</b> autoplay</span><span><b class="kbd">drag</b> pan · <b class="kbd">shift</b> orbit</span></div></div>');
  document.body.appendChild(intro);
  intro.querySelector('.startbtn').onclick = start;
  function start() {
    if (intro.classList.contains('gone')) return;
    intro.classList.add('gone'); SFX.whoosh();
    setTimeout(() => goto(0), 350);
  }
  // opening camera move: sweep across the empty lanes
  setTimeout(() => fitTo(Object.keys(cfg.nodes).filter(id => !cfg.nodes[id].exit), 52, -14), 200);
  if (ST.get('sessionStorage','skipIntro')) { ST.del('sessionStorage','skipIntro'); setTimeout(start, 900); }

  return { goto, next, prev, overview };
};
