/* HUB — hero + draggable 3D carousel of chapter portals */
(function () {
  const D = TOBE;
  phoneScroll();
  const hero = el('section', 'hero');
  hero.innerHTML = '<div class="eyebrow">Applying AI in Business · Practical 2 · TO-BE design</div>' +
    '<h1 id="h">ABC Lead Generation: <span class="grad">the new way</span> of working</h1>' +
    '<p class="tag">' + D.tagline + '</p><div class="principles"></div>' +
    '<div class="cta"><a class="btn primary" href="part1.html" data-cursor="start">' + ICON('play') + 'Start with the map</a><button class="btn" id="spinbtn">' + ICON('orbit') + 'Spin the chapters</button></div>';
  document.body.appendChild(hero);
  const h = hero.querySelector('#h');
  // split words but keep gradient span
  h.innerHTML = h.innerHTML.replace(/<span class="grad">(.*?)<\/span>/, (m, t) => t.split(' ').map(w => '§' + w).join(' '));
  splitWords(h, .2);
  h.querySelectorAll('span').forEach(s => { if (s.textContent.startsWith('§')) { s.textContent = s.textContent.slice(1); s.classList.add('grad'); } });

  const pr = hero.querySelector('.principles');
  D.principles.forEach((p, i) => {
    const d = el('div', 'principle glass', '<div class="ic">' + ICON(p.icon) + '</div><div><b>' + p.t + '</b><small>' + p.d + '</small></div>');
    d.style.animationDelay = (1.2 + i * .12) + 's'; pr.appendChild(d); tilt(d, 10);
  });

  /* ring */
  const stage = el('div', 'ringstage'); const ring = el('div', 'ring');
  stage.appendChild(ring); document.body.appendChild(stage);
  ring.appendChild(el('div', 'floor'));
  const core = el('div', 'core', '<i class="orbit o1"></i><i class="orbit o2"></i><i class="orbit o3"></i><div class="orb"></div><span class="lbl">LEAD</span>');
  ring.appendChild(core);
  const N = D.chapters.length, R = PHONE ? 330 : 400, RS = PHONE ? ' scale(.6)' : '';
  const cards = D.chapters.map((c, i) => {
    const a = el('a', 'portal'); a.href = c.href; a.dataset.cursor = 'enter'; a.style.setProperty('--h', c.hue);
    a.innerHTML = '<div class="face"><div class="bigic">' + ICON(c.icon) + '</div><div class="num">' + c.num + '</div><div><h3>' + c.title + '</h3><p>' + c.sub + '</p><span class="go">Enter ' + ICON('next') + '</span></div></div><div class="reflect"></div>';
    ring.appendChild(a); tilt(a.querySelector('.face'), 14);
    return a;
  });

  let rot = 0, vel = 0.06, drag = null, target = null, tiltX = -8;
  function layout() {
    cards.forEach((c, i) => {
      const ang = i * 360 / N + rot;
      const rad = ang * Math.PI / 180, z = Math.cos(rad);
      c.style.transform = 'rotateY(' + ang + 'deg) translateZ(' + R + 'px) rotateY(' + (-ang * .82) + 'deg)';
      c.style.zIndex = Math.round(z * 100) + 100;
      c.style.opacity = (0.35 + 0.65 * (z + 1) / 2).toFixed(2);
      c.style.filter = 'blur(' + Math.max(0, (-z) * 1.4).toFixed(1) + 'px) brightness(' + (0.55 + 0.45 * (z + 1) / 2).toFixed(2) + ')';
    });
    ring.style.transform = 'translateZ(-' + (R * .55) + 'px) rotateX(' + (tiltX + (PHONE ? 0 : MOUSE.ny * -5)) + 'deg) rotateZ(' + (PHONE ? 0 : MOUSE.nx * 1.5) + 'deg)' + RS;
  }
  (function loop() {
    if (!drag) {
      if (target != null) { const d = target - rot; rot += d * .08; if (Math.abs(d) < .05) { rot = target; target = null; } }
      else { rot += vel; vel += (0.06 - vel) * .02; }
    }
    layout(); requestAnimationFrame(loop);
  })();

  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: rot, t: performance.now(), lx: e.clientX }; target = null; });
  addEventListener('pointermove', e => { if (!drag) return; const now = performance.now(); vel = (e.clientX - drag.lx) * .25 / Math.max(8, now - drag.t) * 16; drag.lx = e.clientX; drag.t = now; rot = drag.r + (e.clientX - drag.x) * .25; });
  addEventListener('pointercancel', () => { drag = null; }); // a vertical swipe on a phone scrolls the page instead
  addEventListener('pointerup', e => {
    if (!drag) return; const moved = Math.abs(e.clientX - drag.x) > 6; drag = null;
    if (moved) { stage.dataset.justDragged = '1'; setTimeout(() => delete stage.dataset.justDragged, 50); }
  });
  stage.addEventListener('click', e => { if (stage.dataset.justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  stage.addEventListener('wheel', e => { e.preventDefault(); vel = 0; target = (target == null ? rot : target) - Math.sign(e.deltaY) * 360 / N; SFX.tick(); }, { passive: false });
  function snapTo(i) { const base = -i * 360 / N; let t = base; while (t - rot > 180) t -= 360; while (rot - t > 180) t += 360; target = t; vel = 0; }
  // hover a card = bring it front-ish
  cards.forEach((c, i) => c.addEventListener('mouseenter', () => SFX.tick()));
  hero.querySelector('#spinbtn').onclick = () => { vel = 9; target = null; SFX.whoosh(); };

  const nav = el('div', 'ringnav');
  const bL = el('button', 'iconbtn', ICON('prev')), bR = el('button', 'iconbtn', ICON('next'));
  let cur = 0;
  bL.onclick = () => { cur = (cur + N - 1) % N; snapTo(cur); SFX.tick(); };
  bR.onclick = () => { cur = (cur + 1) % N; snapTo(cur); SFX.tick(); };
  nav.append(bL, bR); document.body.appendChild(nav);
  addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') bR.click(); if (e.key === 'ArrowLeft') bL.click();
    if (e.key === 'Enter') { const front = cards[((cur % N) + N) % N]; go(front.getAttribute('href')); }
  });
  document.body.appendChild(el('div', 'ringhint', ICON('drag') + (PHONE ? 'swipe sideways to spin · tap a card to open it' : 'drag or scroll to spin · click a portal to enter')));
  if (PHONE) {
    // phone: under the ring, a plain list of every chapter, then the principles
    const list = el('section', 'chlist', '<div class="eyebrow">All chapters</div>');
    D.chapters.forEach(c => {
      const a = el('a', 'glass', '<span class="n" style="--h:' + c.hue + '">' + c.num + '</span><span><b>' + c.title + '</b><small>' + c.sub + '</small></span>' + ICON('next'));
      a.href = c.href; list.appendChild(a);
    });
    document.body.appendChild(list);
    const ps = el('section', 'phoneprinciples', '<div class="eyebrow">Design principles</div>'); ps.appendChild(pr); document.body.appendChild(ps);
  }
})();
