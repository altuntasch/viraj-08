// yol/araba titremesi + çarpışma ölçümü (ekransız)
const fs=require('fs'),R=require('path').resolve(__dirname,'..')+'/',{run,sprites,dokular}=require(R+'shot.js');sprites();dokular();globalThis.document={createElement:()=>({getContext:()=>({})})};
require('vm').runInThisContext(['yazi.js','mola.js','atma.js','oyun.js'].map(f=>fs.readFileSync(R+f,'utf8').replace('"use strict";','')).join('\n'));
globalThis.PL=process.argv.slice(2);const r=run(`(()=>{const cv={getContext:()=>({})},out={};const {Screen,GOVDE}=OYUN;
for(const n of PL){const S=new Scene(SCENES[n]),v=new Spr(200,120);
 // kamera sabit hızla gider: yolun 5 m öndeki orta noktası ne kadar zıplıyor (ikinci fark, piksel, 600px genişlikte)
 let a=[],h=[];for(let i=0;i<900;i++){const z=i*1.0;S.render(v,{x:0,z,h:2.3,bg:0,hz:.5},[]);const fr=z/SL-Math.floor(z/SL),e=5.05,f=(e+fr*SL)/SL,j=Math.floor(f);a.push(lerp(_x[j],_x[j+1],f-j)*372/e);h.push(S.hy*3)}
 const d2=(L)=>{let m=0;for(let i=1;i<L.length-1;i++)m=Math.max(m,Math.abs(L[i+1]-2*L[i]+L[i-1]));return +m.toFixed(2)};
 // çarpışma: rastgele direksiyonlu iki oyuncu, 100 sn
 const g=new Screen(cv,{cars:['kirmizi','turkuaz'],mod:'yaris',a:1});g.S=S;g.name=n;g.restart();const KIM={};let ic=0,enkotu=0,duvar=0,cs=0;g.ses=()=>cs++;for(let f=0;f<6000;f++){for(const p of g.P){if(f%25===0)p.in=[-1,0,1][Math.random()*3|0]}g.adim(1/60);const L=[...g.P,...g.cpu];if(g.time>4)for(let i=0;i<L.length;i++)for(let k=i+1;k<L.length;k++){if(L[i].mola||L[k].mola)continue;let dz=md(L[k].z-L[i].z,S.T.len);if(dz>S.T.len/2)dz-=S.T.len;const A=GOVDE[CARS[L[i].car]],B=GOVDE[CARS[L[k].car]],ox=A[0]+B[0]-Math.abs(L[k].x-L[i].x),oz=A[1]+B[1]-Math.abs(dz),o=Math.min(ox,oz);if(o>.12){ic++;KIM[L[i].car+'-'+L[k].car]=(KIM[L[i].car+'-'+L[k].car]||0)+1;enkotu=Math.max(enkotu,o)}}}
 // kolay sürüş: hiç dokunmadan ve basit sürücüyle
 const t=new Screen(cv,{cars:['kirmizi'],mod:'yaris',a:1});t.S=S;t.name=n;t.restart();let off=0,k=0;while(!t.son&&k++<9000){const p=t.P[0];if(k%12===0){let h=0;for(const o of t.cpu){const d=o.z-p.z;if(d>0&&d<45&&Math.abs(o.x-h)<2.3)h=o.x>0?-2.6:2.6}p.in=Math.abs(h-p.x)>.5?Math.sign(h-p.x):0}t.adim(1/60);if(p.off)off++;if(p.done)t.son=1}
 out[n]={yolSicrama:d2(a),ufukSicrama:d2(h),KIM,icIce:ic,enkotu:+enkotu.toFixed(2),temas:cs,insanGibi:{sure:+t.P[0].done.toFixed(1),yer:t.P[0].yer,yoldanCikma:off}}}
return out})()`);console.log(JSON.stringify(r,null,1));
