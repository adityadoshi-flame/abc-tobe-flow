/* HUB — large title + a 3D carousel of chapter cards you can drag, scroll or step through */
(function () {
  const D = TOBE;
  phoneScroll();
  const hero = el('section', 'hero');
  hero.innerHTML = '<div class="eyebrow">Applying AI in Business, Practical 2</div>' +
    '<h1>ABC Lead Generation: the new way of working</h1>' +
    '<p class="tag">' + D.tagline + '</p>' +
    '<div class="cta"><a class="btn primary" href="part1.html">' + ICON('play') + 'Start with the map</a><button class="btn" id="spinbtn">' + ICON('orbit') + 'Spin the chapters</button></div>' +
    '<div class="principles"></div>';
  document.body.appendChild(hero);

  const pr = hero.querySelector('.principles');
  D.principles.forEach(p => pr.appendChild(el('div', 'principle', '<div class="ic">' + ICON(p.icon) + '</div><div><b>' + p.t + '</b><small>' + p.d + '</small></div>')));

  /* ---------- the carousel ---------- */
  const stage = el('div', 'ringstage'); const ring = el('div', 'ring');
  stage.appendChild(ring); document.body.appendChild(stage);
  ring.appendChild(el('div', 'floor'));
  const N = D.chapters.length, STEP = 360 / N, R = PHONE ? 330 : 420, RS = PHONE ? ' scale(.6)' : '';
  const cards = D.chapters.map(c => {
    const a = el('a', 'portal'); a.href = c.href; a.style.setProperty('--c', c.color);
    a.innerHTML = '<div class="face"><div class="appicon">' + ICON(c.icon) + '</div><div class="txt"><span class="num">Chapter ' + (+c.num) + '</span><h3>' + c.title + '</h3><p>' + c.sub + '</p></div><span class="go">Open</span></div><div class="reflect"></div>';
    ring.appendChild(a); tilt(a.querySelector('.face'), 8, { keep: true });
    return a;
  });

  // the carousel rests on a card; a drag or flick carries momentum, then it settles on the nearest card
  let rot = 0, vel = 0, drag = null, target = null;
  const front = () => ((Math.round(-rot / STEP) % N) + N) % N;
  function layout() {
    cards.forEach((c, i) => {
      const ang = i * STEP + rot, z = Math.cos(ang * Math.PI / 180);
      c.style.transform = 'rotateY(' + ang + 'deg) translateZ(' + R + 'px) rotateY(' + (-ang * .82) + 'deg)';
      c.style.zIndex = Math.round(z * 100) + 100;
      c.style.opacity = (0.25 + 0.75 * Math.pow((z + 1) / 2, 1.6)).toFixed(2);
      c.style.filter = z < .2 ? 'blur(' + ((.2 - z) * 2.2).toFixed(1) + 'px)' : '';
      c.classList.toggle('front', z > .97);
    });
    ring.style.transform = 'translateZ(-' + (R * .55) + 'px) rotateX(-6deg)' + RS;
  }
  (function loop() {
    if (!drag) {
      if (target != null) { const d = target - rot; rot += d * .1; if (Math.abs(d) < .04) { rot = target; target = null; } }
      else if (Math.abs(vel) > .08) { rot += vel; vel *= .95; }
      else if (vel) { vel = 0; target = Math.round(rot / STEP) * STEP; }
    }
    layout(); requestAnimationFrame(loop);
  })();

  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: rot, t: performance.now(), lx: e.clientX }; target = null; vel = 0; });
  addEventListener('pointermove', e => { if (!drag) return; const now = performance.now(); vel = (e.clientX - drag.lx) * .25 / Math.max(8, now - drag.t) * 16; drag.lx = e.clientX; drag.t = now; rot = drag.r + (e.clientX - drag.x) * .25; });
  const release = () => { if (!drag) return; drag = null; if (Math.abs(vel) <= .08) target = Math.round(rot / STEP) * STEP; };
  addEventListener('pointercancel', release); // a vertical swipe on a phone scrolls the page instead
  addEventListener('pointerup', e => {
    if (!drag) return; const moved = Math.abs(e.clientX - drag.x) > 6; release();
    if (moved) { stage.dataset.justDragged = '1'; setTimeout(() => delete stage.dataset.justDragged, 50); }
  });
  stage.addEventListener('click', e => { if (stage.dataset.justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  stage.addEventListener('wheel', e => { e.preventDefault(); vel = 0; target = (target == null ? Math.round(rot / STEP) * STEP : target) - Math.sign(e.deltaY) * STEP; SFX.tick(); }, { passive: false });
  function snapTo(i) { let t = -i * STEP; while (t - rot > 180) t -= 360; while (rot - t > 180) t += 360; target = t; vel = 0; }
  hero.querySelector('#spinbtn').onclick = () => { vel = 14; target = null; SFX.whoosh(); };

  const nav = el('div', 'ringnav');
  const bL = el('button', 'iconbtn glass', ICON('prev')), bR = el('button', 'iconbtn glass', ICON('next'));
  bL.title = 'Previous chapter'; bR.title = 'Next chapter';
  bL.onclick = () => { snapTo((front() + N - 1) % N); SFX.tick(); };
  bR.onclick = () => { snapTo((front() + 1) % N); SFX.tick(); };
  nav.append(bL, bR); document.body.appendChild(nav);
  addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') bR.click(); if (e.key === 'ArrowLeft') bL.click();
    if (e.key === 'Enter' && !e.target.closest('a,button')) go(cards[front()].getAttribute('href'));
  });
  document.body.appendChild(el('div', 'ringhint', PHONE ? 'Swipe sideways to browse. Tap a card to open it.' : 'Drag or scroll to browse. Click a card to open it.'));

  if (PHONE) {
    // phone: under the carousel, a plain list of every chapter, then the principles
    const list = el('section', 'chlist', '<h2>Chapters</h2>');
    D.chapters.forEach(c => {
      const a = el('a', '', '<span class="appicon" style="--c:' + c.color + '">' + ICON(c.icon) + '</span><span><b>' + c.title + '</b><small>' + c.sub + '</small></span>' + ICON('next'));
      a.href = c.href; list.appendChild(a);
    });
    document.body.appendChild(list);
    const ps = el('section', 'phoneprinciples', '<h2>Design principles</h2>'); ps.appendChild(pr); document.body.appendChild(ps);
  }
})();
