// node kare.js : durak küçük resimleri ve açılış görüntüsü (dev/kare_*.png)
const {png,run,sprites,dokular}=require("./shot.js");sprites();dokular();
const L={kanyon:[178,"kirmizi"],arhavi:[102,"beyaz"],coruh:[118,"sari"],yedigoller:[90,"turkuaz"],bogaz:[92,"kirmizi"],kopru:[26,"gumus"],galata:[84,"lacivert"],izmir:[130,"beyaz"],kas:[58,"turuncu"],kapadokya:[26,"sari"],ankara:[176,"turkuaz"],eymir:[88,"yesil"]};
const f=run(`(n,z,c,W,H)=>{const S=new Scene(SCENES[n]),v=new Spr(W,H),t=SCENES[n].traf,cz=z*SL;S.render(v,{x:0,z:cz,bg:SCENES[n].bg0,hz:.5},[{car:c,x:0,z:cz+7.2,yaw:clamp(S.T.curve[z]*30,-.2,.2)},{car:t[0]===c?t[2]:t[0],x:-2.5,z:cz+24}]);bloom(v,S.S.th,S.S.bl);quantize(v.d,W,H,v.d);return v}`);
for(const n in L){const v=f(n,...L[n],320,180);png(v.d,320,180,__dirname+`/dev/kare_${n}.png`)}const h=f("kanyon",172,"kirmizi",720,380);png(h.d,720,380,__dirname+"/dev/kare_hero.png");
