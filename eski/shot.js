// node shot.js <sahne> <konum m> [w h out] : kareyi PNG'ye basar
const fs=require("fs"),zlib=require("zlib"),vm=require("vm");
const src=["engine.js","cars.js","art.js","scenes.js","palettes.js"].filter(f=>fs.existsSync(__dirname+"/"+f)).map(f=>fs.readFileSync(__dirname+"/"+f,"utf8").replace('"use strict";',"")).join("\n");
vm.runInThisContext(src);
function png(d,w,h,k,out){const W=w*k,Hh=h*k,raw=Buffer.alloc((W*3+1)*Hh);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const c=d[(y/k|0)*w+(x/k|0)],o=y*(W*3+1)+1+x*3;raw[o]=c&255;raw[o+1]=c>>8&255;raw[o+2]=c>>16&255}
const crcT=[...Array(256)].map((_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^c>>>8;return ~c>>>0},ch=(t,b)=>{const l=Buffer.alloc(4),q=Buffer.concat([Buffer.from(t),b]),e=Buffer.alloc(4);l.writeUInt32BE(b.length);e.writeUInt32BE(crc(q));return Buffer.concat([l,q,e])},ih=Buffer.alloc(13);ih.writeUInt32BE(W);ih.writeUInt32BE(Hh,4);ih[8]=8;ih[9]=2;
fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch("IHDR",ih),ch("IDAT",zlib.deflateSync(raw)),ch("IEND",Buffer.alloc(0))]))}
module.exports={png,run:s=>vm.runInThisContext(s)};
