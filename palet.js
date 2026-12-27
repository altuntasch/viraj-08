// node palet.js : her pistin karelerinden 22 sahne rengi çıkarır, 10 ortak renkle 32'ye tamamlar
const {run}=require("./shot.js");const fs=require("fs");
const R=run(`(()=>{const out={};for(const n in SCENES){const S=new Scene(SCENES[n]),v=new Spr(320,180),Hh=new Map();for(let k=0;k<20;k++){const z=k/20*S.T.len;S.render(v,{x:0,z,bg:SCENES[n].bg0+k*51},[]);for(const c of v.d){const q=(c>>3&31)|(c>>11&31)<<5|(c>>19&31)<<10;Hh.set(q,(Hh.get(q)||0)+1)}}
const P=[...Hh].filter(e=>e[1]>3).map(([q,c])=>[(q&31)*8+4,(q>>5&31)*8+4,(q>>10)*8+4,Math.pow(c,.42)]),fix=DEFPAL.map(h=>[h>>16,h>>8&255,h&255]);
const D=(a,b)=>3*(a[0]-b[0])**2+5*(a[1]-b[1])**2+2*(a[2]-b[2])**2;const C=fix.map(c=>c.slice());while(C.length<32){let bd=-1,bp;for(const p of P){let d=1e9;for(const c of C)d=Math.min(d,D(p,c));d*=p[3];if(d>bd){bd=d;bp=p}}C.push(bp.slice(0,3))}
for(let it=0;it<24;it++){const A=C.map(()=>[0,0,0,0]);for(const p of P){let bd=1e9,bi=0;for(let i=0;i<32;i++){const d=D(p,C[i]);if(d<bd){bd=d;bi=i}}const a=A[bi];a[0]+=p[0]*p[3];a[1]+=p[1]*p[3];a[2]+=p[2]*p[3];a[3]+=p[3]}for(let i=10;i<32;i++)if(A[i][3])C[i]=A[i].slice(0,3).map(v=>v/A[i][3])}
const L=c=>c[0]*.3+c[1]*.59+c[2]*.11;const tail=C.slice(10).sort((a,b)=>L(a)-L(b));out[n]=[...fix,...tail].map(c=>(Math.round(c[0])<<16|Math.round(c[1])<<8|Math.round(c[2])))}return out})()`);
fs.writeFileSync(__dirname+"/palettes.js","// palet.js üretir: 10 ortak + 22 sahne rengi (0xRRGGBB)\n"+Object.entries(R).map(([k,v])=>`SCENES.${k}.pal = [${v.map(x=>"0x"+x.toString(16).padStart(6,"0")).join(", ")}];`).join("\n")+"\n");
