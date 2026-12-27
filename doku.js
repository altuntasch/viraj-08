// node doku.js : 256 piksellik yüzey dokularını dev/ altına pişirir
const {png,run}=require("./shot.js"),fs=require("fs"),M={},B=[];let o=0;for(const k of run("Object.keys(LAZY)")){const t=run("T")[k];if(t.size<256)continue;png(t.m[0],256,256,__dirname+`/dev/t_${k}.png`);const b=Buffer.from(t.m[0].buffer);B.push(b);M[k]=[o,256,t.rep,t.flow||0];o+=b.length}
fs.writeFileSync(__dirname+"/dev/doku.raw",Buffer.concat(B));fs.writeFileSync(__dirname+"/dev/doku.json",JSON.stringify(M));console.log(Object.keys(M).length)
