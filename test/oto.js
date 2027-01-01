// araba seçimi tarayıcıda: node test/oto.js <dik|iki|yatay|sayfa|hepsi> [araba...]
const { chromium, devices } = require('playwright'); const S = __dirname + '/cikti/', m = process.argv[2], A = process.argv.slice(3), gen = m === 'sayfa';
(async () => {
  const b = await chromium.launch(), c = await b.newContext(gen ? { viewport: { width: 1280, height: 900 } } : { ...devices['iPhone 13'], defaultBrowserType: undefined, ...(m === 'yatay' ? { viewport: { width: 780, height: 340 } } : {}) }), p = await c.newPage(), E = [];
  p.on('pageerror', e => E.push(e.message)); p.on('response', r => r.status() >= 400 && E.push(r.status() + ' ' + r.url()));
  const W = t => p.waitForTimeout(t), shot = n => p.screenshot({ path: S + 'oto_' + m + '_' + n + '.png' }), log = (...a) => console.log(m, ...a);
  await p.goto(gen ? 'http://localhost:8123/index.html' : 'http://localhost:8124/index.html'); await p.waitForFunction(() => window.__m || window.__viraj, null, { timeout: 50000 }); await W(400);
  if (gen) {
    log(await p.evaluate(() => [document.querySelectorAll('#a1 option').length, document.querySelector('#a1').value, document.querySelector('#a2').value]));
    await p.locator('#otolar').scrollIntoViewIfNeeded(); await W(900); await shot('garaj'); await p.selectOption('#kisi', '2'); await p.locator(`#otolar figure:nth-child(${1 + +(A[0] || 0)}) button`).click(); await W(2500);
    await p.click('#basla'); await W(6000); await shot('yaris'); log(await p.evaluate(() => [__viraj.two.cars, __viraj.two.cars.map(c => !!CARSPR[c]), __viraj.two.P[0].v | 0]));
  } else {
    if (m === 'iki') await p.locator('#kisi [data-v="2"]').tap(); await shot('menu');
    await p.locator('.araba .hepsi').nth(m === 'iki' ? 1 : 0).tap(); await W(700); await shot('liste'); log('liste', await p.evaluate(() => [document.querySelectorAll('#otolar button').length, [...document.querySelectorAll('#otolar button')].filter(b => b.disabled).map(b => b.dataset.c), document.querySelector('#gb').textContent]));
    for (const id of A.length ? A : ['sahin']) {
      await p.locator(`#otolar [data-c=${id}]`).tap(); await p.waitForFunction(i => CARSPR[i], id, { timeout: 15000 }); await p.locator('#garaj [data-kapat]').tap(); await W(500); await shot('menu_' + id);
      await p.locator('#basla').tap(); await W(m === 'hepsi' ? 4600 : 6000); await shot('yol_' + id); log(id, await p.evaluate(() => [__m.E.cars, __m.E.P.map(q => q.v | 0), __m.A.a]));
      await p.locator('#dur').tap(); await p.locator('#menuye').tap(); await W(300); if (id !== A[A.length - 1]) { await p.locator('.araba .hepsi').first().tap(); await W(200); }
    }
    await p.reload(); await p.waitForFunction(() => window.__m, null, { timeout: 50000 }); log('hatırlıyor', await p.evaluate(() => [__m.A.a, __m.A.a.map(c => !!CARSPR[c])]));
  }
  log('hız', await p.evaluate(() => (window.__m || window.__viraj).ort()), 'hata', E); await b.close();
})().catch(e => { console.log(m, 'KIRIK', e.message.slice(0, 500)); process.exit(1); });
