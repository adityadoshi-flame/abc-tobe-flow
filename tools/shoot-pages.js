/* Screenshot pages to check a change.  Usage: node tools/shoot-pages.js index.html part1.html exceptions.html:helix
   Actions after ':' — card, run, wave, tab2, tab3, helix. Output: tools/shots/*.png
   Add --phone (iPhone, portrait) or --phone-land (iPhone, sideways) to check the phone layout; those shots end in _phone. */
const { chromium, devices } = require('playwright');
const phone = process.argv.includes('--phone') ? 'iPhone 13' : process.argv.includes('--phone-land') ? 'iPhone 13 landscape' : null;
const pages = process.argv.slice(2).filter(a => !a.startsWith('--'));
(async () => {
  require('fs').mkdirSync(require('path').resolve(__dirname, 'shots'), { recursive: true });
  const b = await chromium.launch();
  for (const pg of pages) {
    const [file, action] = pg.split(':');
    const p = await b.newPage(phone ? { ...devices[phone], deviceScaleFactor: 1 } : { viewport: { width: 1600, height: 900 } });
    const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('file://' + require('path').resolve(__dirname, '..', file)); await p.waitForTimeout(2800);
    if (action === 'card') { await p.mouse.click(800, 520); await p.waitForTimeout(2600); }
    if (action === 'run') { await p.click('.ticket'); await p.waitForTimeout(7000); }
    if (action === 'wave') { await p.click('.wavebar button:nth-child(2)'); await p.waitForTimeout(2000); }
    if (action === 'tab2') { await p.click('.tabs3 button:nth-child(2)'); await p.waitForTimeout(7500); }
    if (action === 'tab3') { await p.click('.tabs3 button:nth-child(3)'); await p.waitForTimeout(2500); }
    if (action === 'helix') { await p.click('.layoutsw button:nth-child(2)'); await p.waitForTimeout(2000); }
    await p.screenshot({ path: require('path').resolve(__dirname, 'shots') + '/' + file.replace('.html', '') + (action ? '_' + action : '') + (phone ? '_phone' : '') + '.png', fullPage: !!phone });
    console.log(pg, errs.join(' | ') || 'ok');
    await p.close();
  }
  await b.close();
})();
