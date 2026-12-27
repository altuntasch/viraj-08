// node pano.js <sahne...> : gökyüzü ve dağ panoramalarını dev/ altına çizer
const {png,run}=require("./shot.js");for(const n of process.argv.slice(2)){const S=run("SCENES")[n],p=run("panorama")(S);png(p.sky.d,2048,400,__dirname+`/dev/${n}_g.png`);png(p.mt.d,2048,400,__dirname+`/dev/${n}_d.png`,true)}
