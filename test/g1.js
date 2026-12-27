// görüntü ve nitro denemesi: ad, pist, süre
const {chromium,devices}=require('playwright');const S=__dirname+'/cikti/';const [,,ad,pist,sn='14',kisi='1',duz='dik']=process.argv;
(async()=>{const b=await chromium.launch(),D={...devices['iPhone 13'],defaultBrowserType:undefined};if(duz==='yatay')D.viewport={width:780,height:340};const c=await b.newContext(D),p=await c.newPage();const E=[];p.on('pageerror',e=>E.push(e.message));p.on('console',x=>x.type()==='error'&&E.push(x.text()));
await p.addInitScript(([pist,kisi])=>localStorage.setItem('viraj-mobil',JSON.stringify({pist,kisi:+kisi})),[pist,kisi]);await p.goto('http://localhost:8124/index.html');await p.waitForFunction(()=>window.__m,null,{timeout:40000});await p.waitForTimeout(500);if(ad==='a')await p.screenshot({path:S+'g_menu.png'});await p.tap('#basla');await p.waitForTimeout(600);
// bot sürer, ekran donar
await p.evaluate(sn=>{const E=__m.E;let k=0;while(E.time<sn&&k++<9000){E.P.forEach((p,i)=>{if(k%8===0){let h=p.x0>0?1:-1,bw=1e9;for(const c of [p.x,-2.7,2.7,0]){let w=Math.abs(c-p.x)*.3;for(const o of E.cpu){const d=o.z-p.z;if(d>-4&&d<50&&Math.abs(o.x-c)<2.3)w+=20/(d+6)}if(w<bw){bw=w;h=c}}p.in=Math.abs(h-p.x)>.4?Math.sign(h-p.x):0}});E.step(1/60)}E.P.forEach(p=>p.in=0)},+sn);
await p.waitForTimeout(150);await p.screenshot({path:S+'g_'+ad+'1.png'});await p.evaluate(()=>{__m.E.P.forEach(p=>{p.nit=2.4;p.bekle=0;p.yak=0})});await p.waitForTimeout(80);
await p.locator('.deste.alt .t.nitro').tap();await p.waitForTimeout(420);await p.screenshot({path:S+'g_'+ad+'2.png'});console.log(ad,JSON.stringify(await p.evaluate(()=>__m.E.P.map(p=>({v:Math.round(p.v),nit:+p.nit.toFixed(2),yak:+p.yak.toFixed(2),x:+p.x.toFixed(1)})))),'hız',await p.evaluate(()=>__m.ort()),'hata',E);
// spam: art arda basmak işe yaramamalı
if(ad==='a'){const r=await p.evaluate(()=>{const E=__m.E,q=E.P[0];q.nit=3;q.bekle=q.yak=0;let n=0;for(let i=0;i<300;i++){if(E.nitro(q))n++;E.adim(1/60)}return [n,+q.nit.toFixed(2)]});console.log('5 saniye boyunca sürekli bas: yanan',r[0],'kalan',r[1]);
await p.evaluate(()=>{const E=__m.E;let n=0;while(!E.son&&n++<9000){E.step(1/60)}});await p.waitForTimeout(3300);await p.screenshot({path:S+'g_son.png'})}
await b.close()})().catch(e=>{console.log(ad,'KIRIK',e.message.slice(0,400));process.exit(1)});
