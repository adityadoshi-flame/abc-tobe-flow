/* ROLES & LEAD LIFE — a giant triangular prism: orbit of roles · metro of stages · assumptions */
(function () {
  const D = TOBE;
  phoneScroll();
  const head = el('header', 'pagehead', '<div class="eyebrow">Chapter 06 · Who does what</div><h1><em>AI drafts</em>, rules check, people decide</h1>');
  if (!PHONE) head.style.top = '74px';
  document.body.appendChild(head); splitWords(head.querySelector('h1'), .15);

  const tabs = el('div', 'tabs3 glass');
  const stage = el('div', 'prismstage'), prism = el('div', 'prism'); stage.appendChild(prism); document.body.appendChild(stage);
  const faces = [];
  let pw = 0, cur = 0;
  function size() {
    if (PHONE) { // phone: one face at a time, stacked in the page; turning flips the new face in
      const now = ((cur % 3) + 3) % 3;
      faces.forEach((f, i) => { f.style.transform = ''; f.classList.toggle('cur', i === now); });
      prism.style.transform = ''; return;
    }
    pw = Math.min(innerWidth - 80, 1440); prism.style.setProperty('--pw', pw + 'px');
    const apo = pw / (2 * Math.tan(Math.PI / 3));
    faces.forEach((f, i) => f.style.transform = 'rotateY(' + (i * 120) + 'deg) translateZ(' + apo + 'px)');
    prism.style.transform = 'translateZ(' + (-apo) + 'px) rotateY(' + (-cur * 120) + 'deg)';
  }
  ['Who does what', 'Lead stages', 'Assumptions'].forEach((t, i) => {
    const f = el('div', 'pface'); prism.appendChild(f); faces.push(f);
    const b = el('button', i === 0 ? 'on' : '', ICON(['people', 'map', 'flag'][i]) + t); b.onclick = () => turn(i); tabs.appendChild(b);
  });
  document.body.appendChild(tabs);
  if (PHONE) document.body.insertBefore(tabs, stage);
  function turn(i) {
    // always rotate the short way, continuously
    let d = i - (((cur % 3) + 3) % 3); if (d > 1) d -= 3; if (d < -1) d += 3;
    cur += d; tabs.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i));
    size(); SFX.whoosh();
    if (PHONE && d) faces[i].animate([{ transform: 'rotateY(' + (d > 0 ? 70 : -70) + 'deg) translateZ(-80px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
    if (i === 1) metroPlay();
  }
  addEventListener('resize', size);

  /* ---------- face 1: orbiting roles ---------- */
  const f1 = faces[0];
  f1.innerHTML = '<div class="orbitscene"><div class="orbitplane"><div class="track"></div><div class="sun"><div class="bb2"><div>ONE<br>LEAD<br>RECORD</div></div></div><div class="spin"></div></div></div><div class="roleinfo"></div>';
  const spin = f1.querySelector('.spin'), info = f1.querySelector('.roleinfo');
  const planets = D.roles.map((r, i) => {
    const p = el('div', 'planet'); p.style.setProperty('--c', r.color);
    p.innerHTML = '<div class="bbw"><div class="stick"></div><div class="bb" data-hot data-cursor="open"><div class="ball">' + ICON(r.icon) + '</div><b>' + r.name + '</b></div></div>';
    p.querySelector('.bb').onclick = () => pick(i);
    spin.appendChild(p); return p;
  });
  let ang = 0, sel = 0, speed = .18;
  (function loop() {
    ang += speed;
    planets.forEach((p, i) => {
      const a = (ang + i * 120) * Math.PI / 180, x = Math.cos(a) * 240, y = Math.sin(a) * 240;
      p.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      // billboard: stand up and face the viewer
      p.querySelector('.bbw').style.transform = 'rotateX(-64deg)';
      p.style.zIndex = Math.round(y + 300);
    });
    requestAnimationFrame(loop);
  })();
  function pick(i) {
    sel = i; const r = D.roles[i]; SFX.pop();
    planets.forEach((p, k) => p.classList.toggle('sel', k === i));
    info.style.setProperty('--c', r.color);
    info.innerHTML = '<div class="eyebrow" style="color:' + r.color + '">role ' + (i + 1) + ' of 3</div><h2>' + ICON(r.icon) + r.name + '</h2><ul>' + r.items.map((t, k) => '<li style="animation-delay:' + (k * .07) + 's">' + t + '</li>').join('') + '</ul>' +
      '<p class="note">' + ['Nothing AI drafts is used until a person confirms it.', 'Checks that are the same every time are done by the system.', 'The Manager still approves every lead before it reaches Sales.'][i] + '</p>';
    info.animate([{ opacity: 0, transform: 'translateX(40px) rotateY(-20deg)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  pick(0);
  let auto = setInterval(() => pick((sel + 1) % 3), 5200);
  f1.addEventListener('pointerdown', () => { clearInterval(auto); });

  /* ---------- face 2: metro line ---------- */
  const f2 = faces[1];
  f2.innerHTML = '<div class="facehead"><div><div class="eyebrow">One fixed set of stages</div><h2>The life of a lead</h2><p>Replaces the mixed status words in today’s tracker. ' + (PHONE ? 'Tap' : 'Click') + ' any station — or replay the journey.</p></div><button class="btn primary" id="replay">' + ICON('play') + 'Replay journey</button></div>' +
    '<div class="metro"><div class="line"><i></i></div><div class="metrotoken"></div></div><div class="stageinfo glass"><span class="big"></span><p></p></div>';
  const metro = f2.querySelector('.metro'), line = metro.querySelector('.line i'), tok = metro.querySelector('.metrotoken');
  const sInfo = f2.querySelector('.stageinfo');
  const S = D.stages, n = S.length;
  const stations = S.map((s, i) => {
    const st = el('div', 'station', '<div class="st"></div><div class="nm">' + s + '</div>');
    st.style[PHONE ? 'top' : 'left'] = (i / (n - 1) * 100) + '%'; st.dataset.hot = '1'; st.dataset.cursor = 'stage';
    st.onclick = () => at(i); metro.appendChild(st); return st;
  });
  const exits = D.sideExits.map(x => {
    const e = el('div', 'exitline ' + x.tone, '<b>' + x.name + '</b>');
    e.style[PHONE ? 'top' : 'left'] = 'calc(' + ((x.from + .5) / (n - 1) * 100) + '% - 1px)'; metro.appendChild(e); return { e, x };
  });
  function at(i) {
    stations.forEach((s, k) => { s.classList.toggle('on', k <= i); s.classList.toggle('cur', k === i); });
    line.style[PHONE ? 'height' : 'width'] = (i / (n - 1) * 100) + '%'; tok.style[PHONE ? 'top' : 'left'] = (i / (n - 1) * 100) + '%';
    exits.forEach(({ e, x }) => e.classList.toggle('on', i > x.from));
    sInfo.querySelector('.big').textContent = S[i]; sInfo.querySelector('p').textContent = D.stageInfo[S[i]];
    SFX.tick();
  }
  let mt = [];
  function metroPlay() { mt.forEach(clearTimeout); mt = S.map((_, i) => setTimeout(() => at(i), 700 + i * 650)); }
  f2.querySelector('#replay').onclick = metroPlay;
  at(0);

  /* ---------- face 3: assumptions ---------- */
  const f3 = faces[2];
  f3.innerHTML = '<div class="facehead"><div><div class="eyebrow">Stated clearly, as the case asks</div><h2>Our assumptions</h2><p>Time limits and the 3-touch pattern are our own reasonable choices, not figures from the case. The 20-minute limit comes from the Analyst’s note.</p></div></div><div class="assumegrid"></div>';
  const ag = f3.querySelector('.assumegrid');
  D.assumptions.forEach((a, i) => {
    const c = el('div', 'acard' + (i === 6 ? ' wide' : ''), '<span class="n">' + String(i + 1).padStart(2, '0') + '</span>' + a);
    c.style.animationDelay = (-i * .7) + 's'; ag.appendChild(c);
  });
  ag.appendChild(el('div', 'acard full', '<span class="n">→</span><b>Lead stages:</b> New → Screened → Researching → Ready for review → Approved → Contacted → Interested → Proposal → Won / Lost. <b>Side exits:</b> Closed (not fit), Contact pending, Nurture.'));

  /* drag the prism to turn it */
  let dragX = null;
  stage.addEventListener('pointerdown', e => { dragX = e.clientX; });
  addEventListener('pointercancel', () => { dragX = null; });
  addEventListener('pointerup', e => {
    if (dragX == null) return; const dx = e.clientX - dragX; dragX = null;
    if (Math.abs(dx) > (PHONE ? 70 : 120)) { const now = ((cur % 3) + 3) % 3; turn(((now + (dx < 0 ? 1 : -1)) % 3 + 3) % 3); }
  });
  addEventListener('keydown', e => {
    const now = ((cur % 3) + 3) % 3;
    if (e.key === 'ArrowRight') turn((now + 1) % 3); if (e.key === 'ArrowLeft') turn((now + 2) % 3);
  });
  size();
  addPager();
})();
