/* TEST BENCH — feed real case records through the TO-BE rule engine */
(function () {
  const T = TOBE.tested;
  phoneScroll();
  const head = el('header', 'pagehead', '<div class="eyebrow">Chapter 04 · Tested on the case records</div><h1>Re-run the tracker through the <em>TO-BE rules</em></h1><p class="sub">The real sample records and the tracker as of 09 November 2026. Drop one into the engine and watch what changes.</p>');
  document.body.appendChild(head); splitWords(head.querySelector('h1'), .15);

  const bench = el('div', 'bench');
  const tray = el('div', 'tray'), machine = el('div', 'machine'), verdicts = el('div', 'verdicts');
  bench.append(tray, machine, verdicts); document.body.appendChild(bench);

  const tickets = T.map((t, i) => {
    const b = el('button', 'ticket', '<span class="ix">' + (i + 1) + '</span><b>' + t.rec + '</b><small>' + t.meta + '</small>');
    b.style.animationDelay = (.6 + i * .08) + 's'; b.dataset.cursor = 'test';
    b.onclick = () => run(i); tray.appendChild(b); return b;
  });

  machine.innerHTML = '<div class="scanner"><i class="rg r1"></i><i class="rg r2"></i><i class="rg r3"></i><div class="slot">' + (PHONE ? 'Tap a record above' : 'Pick a record on the left') + ' to run it through the rules</div></div><div class="readout"></div>';
  const scanner = machine.querySelector('.scanner'), slot = machine.querySelector('.slot'), readout = machine.querySelector('.readout');
  tilt(scanner, 10);

  verdicts.innerHTML = '<div class="empty-v">' + ICON('flask') + 'The verdict card lands here.<br>Front: what happened today. Back: the TO-BE result.</div>';

  const sb = el('div', 'scoreboard glass', '<div><div class="eyebrow" style="font-size:10px">problems caught</div><span class="big" id="cnt">0</span><span style="color:var(--ink3)"> / ' + T.length + '</span></div><div class="meter"><i></i></div><button class="btn primary" id="runall">' + ICON('play') + 'Run all records</button>');
  document.body.appendChild(sb);
  if (PHONE) tickets.forEach(b => b.style.animationDelay = '0s');
  const done = new Set(); let busy = false, queue = [];

  const checks = {
    2: ['domain match → register', 'rule: target sector', 'rule: India operations', 'rule: > 200 employees', 'rule: website + operating'],
    4: ['decision-maker search', '20-minute limit reached', 'status → Contact pending'],
    5: ['required fields', 'contact role vs. target list', 'score record'],
    7: ['gate: required fields verified?', 'email present?'],
    14: ['follow-up dates vs. today', 'overdue ≥ 2 days?', 'outcome = Interested?']
  };

  function run(i) {
    if (busy) { if (!queue.includes(i)) queue.push(i); return; }
    busy = true; const t = T[i]; tickets.forEach((k, j) => k.classList.toggle('running', j === i));
    if (PHONE) { tickets[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); machine.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    // fly a ghost of the ticket into the scanner
    const r = tickets[i].getBoundingClientRect(), s = scanner.getBoundingClientRect();
    const g = tickets[i].cloneNode(true); Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: 0, zIndex: 100, animation: 'none', opacity: 1 });
    document.body.appendChild(g); SFX.whoosh();
    g.animate([{ transform: 'none' }, { transform: 'translate(' + (s.left + s.width / 2 - r.left - r.width / 2) + 'px,' + (s.top + s.height / 2 - r.top - r.height / 2) + 'px) rotateY(540deg) scale(.4)', opacity: 0 }],
      { duration: 800, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = () => g.remove();
    setTimeout(() => {
      scanner.classList.add('busy'); slot.innerHTML = '<div><b>' + t.rec + '</b>scanning…</div>'; readout.innerHTML = '';
      const lines = checks[t.step] || ['checking'];
      lines.forEach((l, k) => setTimeout(() => { readout.innerHTML += '<div>› step ' + t.step + ' · ' + l + '</div>'; SFX.tick(); }, 250 + k * 320));
      setTimeout(() => {
        scanner.classList.remove('busy');
        slot.innerHTML = '<div><b class="tone-' + t.tone + '">' + t.stamp + '</b>caught at step ' + t.step + '</div>';
        showVerdict(t, i);
      }, 400 + lines.length * 320 + 300);
    }, 700);
  }
  function showVerdict(t, i) {
    verdicts.innerHTML = '<div class="verdict"><div class="vs today"><span class="lbl">Today · AS-IS</span><h3>' + t.rec + '</h3><div class="meta">' + t.meta + '</div><p class="txt">' + t.today + '</p><div class="stepref">' + ICON('warn') + 'Slipped through the old process</div></div>' +
      '<div class="vs tobe"><span class="lbl">Under the TO-BE</span><h3>' + t.rec + '</h3><div class="meta">' + t.meta + '</div><p class="txt">' + t.tobe + '</p><div class="stepref">' + ICON('map') + 'Handled at step ' + t.step + '</div><div class="stamp tone-' + t.tone + '">' + t.stamp + '</div></div></div>';
    const v = verdicts.firstChild;
    if (PHONE) setTimeout(() => verdicts.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
    v.animate([{ transform: 'translateX(-200px) rotateY(-70deg) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.34,1.4,.64,1)' });
    SFX.bad();
    setTimeout(() => { v.classList.add('flipped'); SFX.flip(); setTimeout(() => SFX.good(), 700); }, 1500);
    v.onclick = () => v.classList.toggle('flipped');
    v.dataset.hot = '1'; v.dataset.cursor = 'flip';
    done.add(i); tickets[i].classList.add('done'); tickets[i].classList.remove('running');
    sb.querySelector('#cnt').textContent = done.size; sb.querySelector('.meter i').style.width = (done.size / T.length * 100) + '%';
    setTimeout(() => { busy = false; if (queue.length) run(queue.shift()); else if (done.size === T.length) toast('All 7 cases handled by a rule — none rely on memory', 'check'); }, 3200);
  }
  sb.querySelector('#runall').onclick = () => { T.forEach((_, i) => { if (!done.has(i)) run(i); }); };
  addPager();
})();
