// beş görünümü ayarlardan seçer, yarıştırır, süreyi ölçer: node test/gorunum.js <dik|yatay|iki|sayfa> <görünüm>   (8124, "sayfa" için 8123 açıkken)
const { chromium, devices } = require("playwright"); const S = __dirname + "/cikti/", [, , kip = "dik", id = "pastel", pist = "bogaz"] = process.argv, sayfa = kip === "sayfa";
(async () => {
  const b = await chromium.launch(), D = { ...devices["iPhone 13"], defaultBrowserType: undefined }; if (kip === "yatay") D.viewport = { width: 780, height: 340 };
  const c = await b.newContext(sayfa ? { viewport: { width: 1280, height: 800 } } : D), p = await c.newPage(), E = []; p.on("pageerror", e => E.push(e.message)); p.on("console", x => x.type() === "error" && E.push(x.text()));
  await p.addInitScript(([pist, iki]) => { if (!localStorage.getItem("viraj-mobil")) localStorage.setItem("viraj-mobil", JSON.stringify({ pist, kisi: iki ? 2 : 1 })); }, [pist, kip === "iki"]);
  await p.goto(`http://localhost:${sayfa ? 8123 : 8124}/index.html`); await p.waitForFunction(() => window.__m || window.__viraj, null, { timeout: 40000 }); await p.waitForTimeout(400); const ad = S + "gor_" + kip + "_" + id;
  if (sayfa) { await p.selectOption("#gorunum", id); await p.selectOption("#kisi", "1"); await p.click("#basla"); }
  else { await p.tap('#menu [data-ac="ayar"]'); await p.locator(`#gorunum [data-g="${id}"]`).tap(); await p.waitForTimeout(500); await p.screenshot({ path: ad + "_ayar.png" }); await p.tap("#ayar [data-kapat]"); await p.tap("#basla"); }
  await p.waitForTimeout(9000); await p.screenshot({ path: ad + ".png" });
  const r = await p.evaluate(() => { const o = window.__m || window.__viraj, s = o.E || o.two; return { kare: +o.ort()[0].toFixed(1), kalite: +o.ort()[1].toFixed(2), boy: s.V.w + "x" + s.V.h, q: s.V.q, hiz: Math.round(s.P[0].v), saat: +s.time.toFixed(1), hatir: localStorage.getItem("viraj-gorunum") }; });
  await p.reload(); await p.waitForFunction(() => window.__m || window.__viraj, null, { timeout: 40000 }); r.yenileyince = await p.evaluate(() => OYUN.gorunum());
  console.log(kip, id, JSON.stringify(r), "hata", E); await b.close();
})().catch(e => { console.log(kip, id, "KIRIK", e.message.slice(0, 400)); process.exit(1); });
