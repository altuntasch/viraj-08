// Geliştirme: motoru node içinde çalıştırır, kareyi PNG'ye basar (dev/ içindeki ham sprite'ları kullanır)
const fs=require("fs"),zlib=require("zlib"),vm=require("vm"),D=__dirname+"/";
vm.runInThisContext(["engine.js","cars.js","oto.js","tex.js","scenes.js","gorunum.js"].map(f=>fs.readFileSync(D+f,"utf8").replace('"use strict";',"")).join("\n"));
function png(d,w,h,out,alpha){const n=alpha?4:3,raw=Buffer.alloc((w*n+1)*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=d[y*w+x],o=y*(w*n+1)+1+x*n;raw[o]=c&255;raw[o+1]=c>>8&255;raw[o+2]=c>>16&255;if(alpha)raw[o+3]=c>>>24}
const t=[...Array(256)].map((_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=t[(c^x)&255]^c>>>8;return ~c>>>0},ch=(t,b)=>{const l=Buffer.alloc(4),q=Buffer.concat([Buffer.from(t),b]),e=Buffer.alloc(4);l.writeUInt32BE(b.length);e.writeUInt32BE(crc(q));return Buffer.concat([l,q,e])},ih=Buffer.alloc(13);ih.writeUInt32BE(w);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=alpha?6:2;
fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch("IHDR",ih),ch("IDAT",zlib.deflateSync(raw,{level:4})),ch("IEND",Buffer.alloc(0))]))}
const run=s=>vm.runInThisContext(s);
function sprites(){const M=JSON.parse(fs.readFileSync(D+"dev/sprites.json")),b=fs.readFileSync(D+"dev/sprites.raw");const mk=(o,w,h)=>{const s=run("(w,h)=>new Spr(w,h)")(w,h);s.d.set(new Uint32Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+w*h*4)));return s};
const S=run("SPR"),C=run("CARSPR");for(const k in M.p){const [o,w,h,wm,hm]=M.p[k],s=mk(o,w,h);s.wm=wm;s.hm=hm;S[k]=s}for(const k in M.c){const [o,w,h,ppm,base]=M.c[k];C[k]={ppm,base,f:[...Array(13)].map((_,i)=>mk(o+i*w*h*4,w,h))}}S._isik=mk(0,1,1);S._isik.d[0]=0xffb0e8ff}
// önceden pişmiş dokular varsa onları kullan
function dokular(){const f=D+"dev/doku.json";if(!fs.existsSync(f))return;const M=JSON.parse(fs.readFileSync(f)),b=fs.readFileSync(D+"dev/doku.raw"),Hz=run("HAZIR");for(const k in M){const [o,s,rep,flow]=M[k];Hz[k]={rep,flow,s,d:new Uint32Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+s*s*4))}}}
module.exports={png,run,sprites,dokular};
