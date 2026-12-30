// Chapter 7. Engineering models and measurement graphics. No runtime dependencies.
(function (Q) {
'use strict';
const {PI, sin, cos, abs, exp, log, sqrt, hypot, min, max, floor, round, log10} = Math;
const C = Object.freeze({h:6.62607015e-34,e:1.602176634e-19,c:299792458,k:1.380649e-23,m:9.1093837139e-31});
const tau=2*PI, clip=(x,a=0,b=1)=>min(b,max(a,x)), sq=x=>x*x, mix=(a,b,u)=>a+(b-a)*u;
const ease=x=>(x=clip(x),x*x*(3-2*x)), frac=t=>t-Math.floor(t);
const fmt=(x,n=2)=>Math.abs(x)<.5*10**(-n)?(0).toFixed(n):Number(x).toFixed(n);
const power=n=>String(n).replace(/[-\d]/g,k=>'⁻⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(k)+1]||'⁻');
function sci(n,d=2){if(!n)return '0';const p=floor(log10(abs(n)));return fmt(n/10**p,d)+' × 10'+power(p)}
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,n===1?0:i/(n-1)));
function rng(seed=33){let v=(seed|0)>>>0;return ()=>{v=(Math.imul(1664525,v)+1013904223)>>>0;return (v+.5)/4294967296}}
// Knuth's product method for low means.
// We use exact products for modest means, and transformed rejection for large means.
function logfac(k){
 if(k<24){let f=0;for(let i=2;i<=k;i++)f+=log(i);return f}
 const z=1/k;
 return (k+.5)*log(k)-k+.9189385332046727+z*(1/12-z*z*(1/360-z*z*(1/1260-z*z/1680)));
}
function poisson(mu,u){
 if(!(mu>0&&Number.isFinite(mu)))return 0;
 if(mu<30){const c=exp(-mu);let n=0,p=1;while(p>c){n++;p*=u()}return n-1}
 // Hörmann 1993 PTRS, Poisson variates, independent uniform pairs.
 const b=.931+2.53*sqrt(mu),a=-.059+.02483*b,inv=1.1239+1.1328/(b-3.4),vR=.9277-3.6224/(b-2);
 for(let r=0;r<10000;r++){
   let U=u()-.5,V=u(),us=.5-abs(U),k=floor((2*a/us+b)*U+mu+.43);
   if(us>=.07&&V<=vR)return k;
   if(k<0||(us<.013&&V>us))continue;
   if(log(V*inv/(a/(us*us)+b))<=-mu+k*log(mu)-logfac(k))return k;
 }
 throw Error('泊松抽样未收敛');
}
const energy=nm=>C.h*C.c/(nm*1e-9*C.e);
const model={
 band(t,x){const E=sqrt(sq(1-t)+4*t*sq(cos(PI*x/2)));return{E:E<1e-12?0:E,gap:2*abs(1-t)}},
 mos(vg,vd,vt=.6,beta=2){const u=max(0,vg-vt),v=min(u,vd);return{I:beta*(u*v-.5*v*v),state:u===0?'截止':vd<u?'线性区':'饱和区',over:u,source:u,drain:max(0,u-vd)}},
 pn(v,T=300){const thermal=C.k*T/C.e;return{ratio:Math.expm1(v/thermal),thermal}},
 bridge(angle,peak=8,drop=0){const vi=peak*sin(angle*PI/180);const vo=max(0,abs(vi)-2*drop);return {vi:abs(vi)<1e-10?0:vi,vo:vo<1e-10?0:vo}},
 shot(dose,w,lambda=13.5){const photon=energy(lambda),mu=dose*10*sq(w*1e-9)/(photon*C.e);return{photon,mu,cv:1/sqrt(mu),sigma:sqrt(mu)}},
 field(mu,N,seed){const u=rng(seed),z=seq(N*N,()=>poisson(mu,u)),mean=z.reduce((s,v)=>s+v,0)/z.length;return{z,mean,sd:sqrt(z.reduce((s,v)=>s+sq(v-mean),0)/(z.length-1))}},
 // Synthetic wafer. Pointwise antisymmetry about the axis gives equal disk and symmetric-grid means.
 film(x,y,amp){return 100+amp*x*(.76+.24*(x*x+y*y))},
 gmr(bit,i=1,delta=20,base=100){const R=base+bit*delta;return{R,V:R*i}},
 stability(k,v,T){return k*1e6*v*1e-27/(C.k*T)},
 storage(q,readV){const vt=.8+1.4*q;return {vt,on:readV>vt,bit:q>0?0:1}},
 cavity(g,R,L=.1,loss=1){return {gain:R*exp(2*(g-loss)*L),threshold:loss-log(R)/(2*L)}},
 thermal(dE,T){return exp(-dE*C.e/(C.k*T))},
 kappa(phi){return sqrt(2*C.m*phi*C.e)*tau/C.h*1e-9},
 // s and h in pm. I0 is a chosen calibration in pA at s0 = 500 pm.
 current(delta,phi=4,A=1){return 50*A*exp(-.002*model.kappa(phi)*delta)},
 equivalent(A=2,phi=4){return 500*log(A)/model.kappa(phi)},
 peak(x,y=0){return exp(-.5*(sq(x/.48)+sq(y/.48)))},
 scan(x,y,kind,gain=2,phi=4,offset=0){
  const f=model.peak(x,y),height=kind==='height'?model.equivalent(2,4)*f:0;
  const A=kind==='height'?1:gain**f;
  const I=model.current(offset-height,phi,A),z=height+model.equivalent(A,phi);
  return {height,A,I,z};
 },
 light(nm,total=1){const e=energy(nm);return{e,N:total/(e*C.e),f:C.c*1e9/nm}},
 energy
};
const palette={
 band:{bg:'#121e34',ink:'#edf7ff',accent:'#77dac6',alt:'#ffb775',sub:'#afc2d6',grid:'#41536b',wash:'#26384f',thin:'#526984'},
 silicon:{bg:'#f2f4ef',ink:'#122938',accent:'#006b64',alt:'#a44b21',sub:'#465e66',grid:'#bac8cc',wash:'#dce8e5',thin:'#738a90'},
 tube:{bg:'#171d2b',ink:'#fff4de',accent:'#ffd07d',alt:'#94ddec',sub:'#b9c9de',grid:'#46536a',wash:'#263347',thin:'#566c86'},
 wafer:{bg:'#0c1b31',ink:'#eff8ff',accent:'#83d9ff',alt:'#ffc065',sub:'#b8c9dd',grid:'#3c566e',wash:'#172e4a',thin:'#567a9b'},
 disk:{bg:'#f5f0e7',ink:'#202b33',accent:'#974021',alt:'#00635f',sub:'#565d63',grid:'#c4c4b8',wash:'#e7e4d9',thin:'#8f928d'},
 laser:{bg:'#0c2425',ink:'#eef9ef',accent:'#8dedac',alt:'#ffc575',sub:'#b4d0c5',grid:'#365953',wash:'#1b3936',thin:'#5c8676'},
 probe:{bg:'#081b2e',ink:'#f4f9fd',accent:'#ffca83',alt:'#80ddf6',sub:'#bfcee0',grid:'#395872',wash:'#15314c',thin:'#63829f'},
 light:{bg:'#f6f5f0',ink:'#202d3d',accent:'#3845a4',alt:'#994611',sub:'#47596b',grid:'#bec8cd',wash:'#e3e7ef',thin:'#7e90a0'}
};
const refs={
 band:['代尔夫特理工大学 · 周期链和双能带模型','https://topocondmat.org/w0-background/band-structures'],
 mos:['MIT 6.012 · 长沟道 MOSFET 的工作区和电流','https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/ce96d1ec5951846e0d1240383b10d8af_lec11.pdf#page=3'],
 vacuum:['威斯康星大学 · 真空二极管的发射与收集，§6.1','https://www.physics.wisc.edu/instructional/LabManuals/IntroductionToModernElectronics_Sprott.pdf#page=133'],
 pn:['OpenStax · 半导体结的耗尽区与净电流，§9.7','https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices'],
 diode:['MIT · PN 结的注入与载流子电流','https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2009/2609ddcd6251a7d22face815c591baf7_MIT6_012F09_lec05.pdf'],
 bridge:['加州大学圣塔芭芭拉分校 · 整流桥演示','https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/64.59.html'],
 shot:['Neisser 等 · EUV 光子计数和接触孔实验，2013','https://www.jstage.jst.go.jp/article/photopolymer/26/5/26_617/_article/-char/en'],
 euv:['imec · 极紫外光刻的随机效应','https://www.imec-int.com/en/imec-magazine/imec-magazine-july-2019/euv-lithography-sailing-along-the-stochastic-cliffs'],
 film:['Schermer 等 · 旋涂光刻胶的多点椭偏测厚与均匀性，第 2 页图 1(b)','https://publica-rest.fraunhofer.de/server/api/core/bitstreams/9d5ff5ef-36ae-4432-9c81-c332a2e37b31/content#page=2'],
 disk:['诺贝尔奖 · 从巨磁阻到硬盘读头，2007','https://www.nobelprize.org/uploads/2013/06/popular-physicsprize2007.pdf#page=4'],
 mag:['磁记录中的热稳定因子和晶粒体积分布','https://www.sciencedirect.com/science/article/abs/pii/S0304885301006308'],
 hamr:['MRS Bulletin · 热辅助磁记录与写入困难','https://www.cambridge.org/core/journals/mrs-bulletin/article/materials-for-heatassisted-magnetic-recording/9A79B5C790C79E2CAB674599EFD21AD1'],
 flash:['铠侠 · NAND 存储电荷的写入、擦除和读取','https://www.kioxia.com/en-jp/rd/technology/nand-flash.html'],
 gate:['耶鲁大学 · 浮栅和沟道的关系','https://volga.eng.yale.edu/teaching-resources/flash-drives/methods-and-materials'],
 page:['铠侠 · NAND 按页读写与按块擦除','https://www.kioxia.com/en-jp/rd/technology/topics/topics-51.html'],
 floating:['铠侠《可靠性手册》第 62 页 · 浮栅绝缘、隧穿与保持','https://www.kioxia.com/content/dam/kioxia/en-jp/about/asset/reliability-handbook-e.pdf#page=62'],
 block:['铠侠 · 逻辑地址与物理位置的对应','https://tw.kioxia.com/content/dam/kioxia/shared/business/memory/mlc-nand/asset/productbrief/KIOXIA_Understanding_Logical_Block_Address_Tech_Brief.pdf'],
 laser:['新墨西哥大学 · 掺钕钒酸钇激光器和倍频，图 1、3','https://msbahae.unm.edu/Courses/Optics%20Lab/DPSS%20Nd-YVO4%20Laser.pdf'],
 green:['NIST · 典型绿光激光器的光路','https://www.nist.gov/image/glpmca1gif'],
 gain:['伊利诺伊大学 · 布居反转和激光增益条件','https://courses.physics.illinois.edu/phys525/sp2025/units/laser%20rwg.pdf#page=9'],
 temp:['MIT 5.60 · 玻耳兹曼概率比','https://ocw.mit.edu/courses/5-60-thermodynamics-kinetics-spring-2008/e4de766625026dad311c5b410c0e839c_5_60_lecture24.pdf'],
 stm:['哈佛大学 Hoffman 组 · 固定电流时的表观高度','https://hoffman.physics.harvard.edu/research/STMmeas.php'],
 barrier:['OpenStax · 矩形势垒与穿透，§7.6','https://openstax.org/books/university-physics-volume-3/pages/7-6-the-quantum-tunneling-of-particles-through-potential-barriers'],
 si:['Croshaw 等 · 硅表面，图 1i 的设定值','https://www.beilstein-journals.org/bjnano/articles/11/119'],
 graphite:['Liu 等 · 石墨上的台阶与反馈过冲，图 1a','https://bard.cm.utexas.edu/resources/Bard-Reprint/496.pdf#page=3'],
 nist:['NIST · CODATA 2022 基本物理常数','https://physics.nist.gov/cuu/pdf/wallet_2022.pdf'],
 spectrum:['NASA · 电磁波谱分区','https://science.nasa.gov/ems/'],
 who:['世界卫生组织 · 电离辐射、剂量及影响因素','https://www.who.int/news-room/fact-sheets/detail/ionizing-radiation-and-health-effects'],
 uv:['世界卫生组织 · 紫外辐射的波长分区','https://www.who.int/health-topics/ultraviolet-radiation']
};
const ref=(...ks)=>ks.map(k=>refs[k]);
function font(size,weight=500,latin=false){return (Math.round(weight/100)*100)+' '+fmt(size,2)+'px '+(latin?'"Arial", ':'')+'"Microsoft YaHei","Segoe UI Symbol","PingFang SC","Noto Sans CJK SC","Noto Sans SC",sans-serif'}
function txt(g,x,y,s,size=23,col='#fff',opts={}){
  if(D.inFilm&&size<20)size=20;
  const {align='left',weight=500,latin=false,width=0,baseline='middle'}=opts;g.save();g.fillStyle=col;g.textAlign=align;g.textBaseline=baseline;
  g.font=font(size,weight,latin);const m=g.measureText(String(s));
  if(width>0&&m.width>width)g.font=font(Math.max(14,size*width/m.width),weight,latin);
  g.fillText(String(s),x,y);g.restore();
}
const mid=(g,x,y,s,z,c,b=500,w=0)=>txt(g,x,y,s,z,c,{align:'center',weight:b,width:w});
const end=(g,x,y,s,z,c,b=500,w=0)=>txt(g,x,y,s,z,c,{align:'right',weight:b,width:w});
function path(g,pts,c,w=2,fill='',dash=null){
  if(!pts.length)return;g.save();g.lineWidth=w;g.lineCap='round';g.lineJoin='round';if(dash)g.setLineDash(dash);g.beginPath();
  for(let i=0;i<pts.length;i++)i===0?g.moveTo(...pts[i]):g.lineTo(...pts[i]);if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  if(c&&w>0){g.strokeStyle=c;g.stroke()}g.restore()
}
const line=(g,x,y,u,v,c,w=2,dash=null)=>path(g,[[x,y],[u,v]],c,w,'',dash);
function box(g,x,y,w,h,fill,r=0,stroke='',weight=1.5){
 g.beginPath();if(r>0&&g.roundRect)g.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));else g.rect(x,y,w,h);
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=weight;g.stroke()}
}
function dot(g,x,y,r,c,edge='',w=1.8){
 if(!(r>0))return;g.beginPath();g.arc(x,y,r,0,tau);if(c){g.fillStyle=c;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
}
function arrow(g,x,y,u,v,col,weight=3,head=12){
 let L=hypot(u-x,v-y);if(L<1)return;let h=min(L*.57,head),a=(u-x)/L,b=(v-y)/L,X=u-h*a,Y=v-h*b;
 line(g,x,y,u-h*a*.8,v-h*b*.8,col,weight);
 path(g,[[u,v],[X-h*.46*b,Y+h*.46*a],[X+h*.46*b,Y-h*.46*a]],null,0,col)
}
function glow(g,x,y,r,hex,a=.6){
 if(r<1)return;let grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,hex);grad.addColorStop(.46,hex.slice(0,7)+'50');grad.addColorStop(1,hex.slice(0,7)+'00');g.save();g.globalAlpha*=clip(a);g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function label(g,x,y,s,c,p,size=23){const w=g.measureText?(()=>{g.save();g.font=font(size,600);let z=g.measureText(s).width;g.restore();return z+26})():145;box(g,x-w/2,y-size*.83,w,size*1.66,p,9);mid(g,x,y,s,size,c,600)}
function move(g,x,y,scale,fn){g.save();g.translate(x,y);g.scale(scale,scale);fn();g.restore()}
function linear(g,x,y,x2,y2,colors){let a=g.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
function alpha(g,a,fn){g.save();g.globalAlpha*=clip(a);fn();g.restore()}
function crop(g,x,y,w,h,fn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore()}
const D={C,model,palette,ref,fmt,power,sci,clip,mix,sq,frac,ease,seq,rng,poisson,font,txt,mid,end,path,line,box,dot,arrow,glow,label,move,linear,alpha,crop};
Q.device=D;
})(globalThis.QM);


/* Lightweight drawing surface. Wide, narrow and cinema modes share the same numerical state. */
(function(Q){
'use strict';
const D=Q.device,{C,model:M,palette:P,ref,fmt,power,sci,clip,mix,sq,frac,ease,seq,rng,font,txt,mid,end,path,line,box,dot,arrow,glow,label,move,linear,alpha,crop}=D;
const {PI,sin,cos,exp,log,sqrt,max,min,abs,hypot,atan2,round,floor}=Math, tau=PI*2;
function pair(g,e,p,left,right,ratio=.5){
 const m=17,gap=29,w=e.w,h=e.h;
 const panel=(x,y,w,h,fn)=>{g.save();g.translate(x,y);fn(g,w,h,p);g.restore()};
 if(e.narrow){
  const H=(h-m*2-gap)/2;
  panel(m,m,w-2*m,H,left);line(g,m,h/2,w-m,h/2,p.grid,1.4);panel(m,h/2+gap/2,w-2*m,H,right)
 }else{
  const L=(w-2*m-gap)*ratio;
  panel(m,m,L,h-2*m,left);line(g,m+L+gap/2,23,m+L+gap/2,h-23,p.grid,1.6);panel(m+L+gap,m,w-L-gap-2*m,h-2*m,right)
 }
}
function head(g,w,title,p,sub='',size=24){
 txt(g,3,16,title,size,p.ink,{weight:650,width:sub?w*.68:w-8});
 if(sub)end(g,w-3,16,sub,20,p.sub,500,w*.305)
}
function under(g,w,h,title,col,size=22){
 mid(g,w/2,h-19,title,size,col,550,w-8)
}
const signed=(n,d=2)=>abs(n)<.5*10**(-d)?fmt(0,d):(n>0?'+':'−')+fmt(abs(n),d);
const dots=(g,x,y,k,r,col)=>{for(let i=0;i<k;i++)dot(g,x+i*r*3,y,r,col)};
function ring(g,x,y,r,c,width=2,dash=null){g.save();if(dash)g.setLineDash(dash);dot(g,x,y,r,'',c,width);g.restore()}
function sphere(g,x,y,r,style){
 const f=g.createRadialGradient(x-r*.31,y-r*.36,0,x,y,r);
 for(const [n,c]of [[0,'#fff'],[.14,style[0]],[.63,style[1]],[1,style[2]]])f.addColorStop(n,c);
 dot(g,x,y,r,f)
}
function ruler(g,x1,y,x2,c,k=10){
 line(g,x1,y,x2,y,c,1.7);
 for(let i=0;i<=k;i++){let x=mix(x1,x2,i/k);line(g,x,y,x,y+(i%5?6:12),c,i%5?1:2)}
}
function axes(g,w,h,p,o){
 const {xr,yr,xt,yt,xlabel,ylabel}=o,L=o.l??61,R=o.r??30,T=o.t??64,B=o.b??70,Y=h-B;
 const x=t=>L+(w-L-R)*(t-xr[0])/(xr[1]-xr[0]), y=t=>Y-(Y-T)*(t-yr[0])/(yr[1]-yr[0]);
 const f=o.f??20;
 if(ylabel)txt(g,3,T-33,ylabel,o.fs||23,p.ink,{weight:600,width:w-6});
 for(const v of yt){let a=Array.isArray(v)?v:[v,''+v],t=y(a[0]);line(g,L,t,w-R,t,p.grid,1.2);end(g,L-11,t,a[1],f,p.sub,500,L-12)}
 for(const v of xt){let a=Array.isArray(v)?v:[v,''+v],t=x(a[0]);line(g,t,T,t,Y,p.grid,1.15,[3,6]);mid(g,t,Y+20,a[1],f,p.sub)}
 line(g,L,T,L,Y,p.thin,1.6);line(g,L,Y,w-R,Y,p.thin,1.6);
 if(xlabel)mid(g,(L+w-R)/2,Y+50,xlabel,21,p.sub,500,w-L-R+36);
 return {x,y,L,R:w-R,T,B:Y,W:w-R-L,H:Y-T,
 plot(fn,col,width=4,dash=null,n=161,lo=xr[0],hi=xr[1]){const pts=seq(n,(_,f)=>{const u=mix(lo,hi,f);return [x(u),y(fn(u))]});crop(g,L-2,T-2,w-L-R+4,Y-T+4,()=>path(g,pts,col,width,'',dash))}}
}
function dial(g,x,y,w,h,p,k,v,unit=''){
 box(g,x,y,w,h,p.wash,10);
 txt(g,x+18,y+h*.32,k,20,p.sub,{width:w-36});
 txt(g,x+18,y+h*.71,v+(unit?' '+unit:''),min(33,h*.38),p.accent,{weight:650,width:w-36})
}
function arrowText(g,x,y,u,v,txt0,col,z=20){
 arrow(g,x,y,u,v,col,3.5,14);mid(g,(x+u)*.5,(y+v)*.5-19,txt0,z,col,600)
}
function dim(g,x,y,a,b,c,w=2){
 line(g,x,y,a,b,c,w);let t=atan2(b-y,a-x),s=sin(t)*7,f=cos(t)*7;
 line(g,x-s,y+f,x+s,y-f,c,w);line(g,a-s,b+f,a+s,b-f,c,w)
}
function param(s,a,b){return s.i<a?0:s.i>a?1:ease(clip((s.u-.04)/(b||.72)))}
function within(F,from,to){return clip((F.i+F.u-from)/(to-from))}
function dotFlow(g,x,y,u,v,t,rate,c,r=4,n=4){
 for(let i=0;i<n;i++){let f=frac(i/n+t*rate);dot(g,mix(x,u,f),mix(y,v,f),r,c)}
}
function meters(g,w,h,p,heading,rows,comment){
 head(g,w,heading,p);
 let t=49,b=h-(comment?58:4),dy=(b-t)/rows.length;
 for(let i=0;i<rows.length;i++){
  const [name,value,col=p.ink]=rows[i],yc=t+(i+.5)*dy;
  if(i)line(g,3,t+i*dy,w-3,t+i*dy,p.grid,1.6);
  txt(g,8,yc,name,22,p.sub,{width:w*.5-8});end(g,w-7,yc,value,min(32,dy*.57),col,650,w*.52);
 }
 if(comment)under(g,w,h,comment,p.ink)
}
function gradientKey(g,x,y,w,p,minLabel,maxLabel,grad){
 box(g,x,y,w,8,grad,3);txt(g,x,y+26,minLabel,19,p.sub);end(g,x+w,y+26,maxLabel,19,p.sub)
}
function gridDisc(g,X,Y,R,p){
 for(let j=-2;j<=2;j++){const a=j*R/3,d=sqrt(R*R-a*a);line(g,X+a,Y-d,X+a,Y+d,p.ink+'3b',1.15);line(g,X-d,Y+a,X+d,Y+a,p.ink+'3b',1.15)}
 ring(g,X,Y,R,p.ink+'ab',2)
}
const ctr={
 range:(key,label,min,max,step,unit='',digits=0,extra={})=>({type:'range',key,label,min,max,step,unit,digits,...extra}),
 choice:(key,label,options,extra={})=>({type:'choice',key,label,options,...extra}),
 button:(label,run,extra={})=>({type:'button',label,run,...extra}),
 preset:(label,values)=>({label,...(typeof values==='function'?{run:values}:{values})})
};
Object.assign(D,{pair,head,under,signed,ring,sphere,ruler,axes,dial,arrowText,dim,param,within,dotFlow,meters,gradientKey,gridDisc,...ctr});
})(globalThis.QM);


(function(Q){
"use strict";
const {PI,sin,cos,pow,sqrt,abs,min,max,hypot,atan2}=Math, tau=2*PI;
function random(s=2937){let seed=s|0;return()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296}
function sq(t){return t*t}
const clamp=(n,a=0,b=1)=>min(b,max(a,n)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t;
function layer(w,h){const c=Q.canvas(w,h);c.g=c.getContext('2d');return c}
function glow(g,x,y,r,col,frac=.33){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(frac,col.slice(0,7)+'44');grad.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
function line(g,x1,y1,x2,y2,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function circle(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function atom(style='ice',a=0){
  const R=144,L=2*R+4,out=layer(L,L),g=out.g,b=g.createImageData(L,L),d=b.data,rand=random(76);
  const bg=style==='ice'?[9,28,50]:style==='gold'?[60,26,11]:[112,125,143];
  const base=style==='ice'?[96,168,197]:style==='gold'?[212,143,62]:[128,137,135];
  for(let j=0;j<L;j++)for(let i=0;i<L;i++){
    const x=(i+.5-L/2)/R,y=(L/2-j-.5)/R,r2=x*x+y*y;
    if(r2>1)continue;
    const z=sqrt(1-r2),ox=2*z*x,oy=2*z*y,oz=2*z*z-1;
    const key=clamp(-.59*x+.66*y+.46*z),fill=clamp(.56*x+.64*y+.50*z);
    const ao=.4+.6*smooth((y+.55)*1.1),rF=pow(1-z,1.9);
    const soft=.66*key**1.25+.18*fill;
    // Three extended studio reflectors and the faint horizon in a metal sphere.
    const panel1=smooth(1-abs((ox+oz*.6)+.18)/.7)*smooth((oy-.25)/.56)*smooth((oz+.6)*1.3);
    const panel2=clamp(.922*ox+.32*oy-.222*oz)**14;
    const spec=clamp(-.57*ox+.73*oy+.375*oz)**34;
    const throat=pow(clamp(.18*ox-.86*oy-.48*oz),6)*(.3+.7*sq(Math.sin(4*ox)));
    const hi=pow(clamp(.09*ox+.36*oy-.928*oz),10);
    const rim=smooth((sqrt(r2)-.905)*10)*(.22+.78*clamp(.2+.8*y-.38*x));
    const coat=clamp(1-sq((oy-.08)*5.8))*.035, grain=(rand()-.5)*2.4;
    for(let k=0;k<3;k++){
      const blaze=panel1*[85,103,119][k]+spec*[99,110,128][k]+panel2*[30,67,98][k]+rim*[93,154,156][k]+hi*[25,35,55][k]+throat*[28,33,44][k];
      const value=(bg[k]+base[k]*(soft*ao+coat)+blaze+grain)*(1+a*.026);
      b.data[(j*L+i)*4+k]=clamp(value,0,255);
    }
    b.data[(j*L+i)*4+3]=clamp((1-Math.sqrt(r2))*R+.35)*255;
  }
  g.putImageData(b,0,0);return out
}
function tip(style='gold',scale=1){
  const wide=720,high=720,b=layer(wide*scale,high*scale),g=b.g,D=g.createImageData(b.width,b.height),d=D.data;
  const rand=random(11);
  const radius=h=>h<0?0:sqrt(max(0,9*h))+.0017*pow(h,1.76)+.076*h;
  for(let j=0;j<b.height;j++){
    const H=high-2-(j+.5)/scale, R=radius(H),noise=(rand()-.5)*.017;
    if(R<=0)continue;
    for(let i=Math.floor((wide/2-R-1)*scale);i<=Math.ceil((wide/2+R+1)*scale);i++){
      const x=(i+.5)/scale-wide/2, f=x/R;
      if(abs(f)>1)continue;
      const nr=(radius(H+.1)-radius(H-.1))*5,z=sqrt(max(0,1-f*f)),az=Math.asin(f);
      const f1=az+.005*Math.sin(H*.04)+.005*Math.sin(az*11+H*.003);
      const brush=sin(H*2.618+33*z)*.006+noise+sin(12*az+.04*H)*.011+(rand()-.5)*.028;
      const long=.5+.5*cos(2.72*f1+.88);
      const col=.06+.45*long+.07*clamp(nr)+.24*smooth(f1*2-.92)+brush;
      const bright= .92*Math.exp(-sq((f1+.68)/.25))+.42*Math.exp(-sq((f1-.81)/.22))+
                    .36*Math.exp(-sq((f1+.28)/.055))+.05*Math.exp(-sq(f1/.19));
      const sharp= .76*Math.exp(-sq((f1+.78)/.072))+.48*Math.exp(-sq((f1-.86)/.075))+
                   .34*Math.exp(-sq((f1+.32)/.018))+.50*pow(1-z,2.9);
      const grazing=.9*clamp(.85*nr-.22)+.41*Math.exp(-H/13);
      const fH=1-.64*smooth((H-360)/335);
      const ridges=1+.024*(sin(41*f1)+sin(64*f1+.25)*.7)*z;
      const warm=style==='gold';
      const k0=warm?[232,151,74]:[160,181,198],k1=warm?[206,149,84]:[170,169,145], k2=warm?[142,210,233]:[140,193,243];
      for(let k=0;k<3;k++){
        const val=((col*k0[k]+bright*k1[k])*ridges+sharp*k2[k])*fH+grazing*[185,175,131][k];
        d[(j*b.width+i)*4+k]=clamp(val,1,255);
      }
      d[(j*b.width+i)*4+3]=clamp(.55+(R-abs(x))*scale)*255;
    }
  }
  g.putImageData(D,0,0);return b
}
function lattice({W=1440,H=900,style='ice',y0=620,step=151}={}){
  const layer1=layer(W,H),g=layer1.g,a=atom(style),rand=random(22903),c=W*.5;
  const bright=style==='light', dark=bright?'#cfd6d9':'#061529';
  const basis={x:step*.974,y:step*.061,xx:-step*.68,yy:step*.196};
  const points=[];
  for(let i=-18;i<=18;i++)for(let j=-18;j<=18;j++){
    const x=i*basis.x+j*basis.xx,y=i*basis.y+j*basis.yy;
    const pr=1/(1-y/3300);
    if(abs(x*pr)>W*.5+120||y*pr>H-y0+120||y*pr<-168)continue;
    points.push({x:x*pr+c,y:y*pr+y0,r:step*.484*pr,dy:y,dx:x,j,i,pr});
  }
  points.sort((a,b)=>a.y-b.y);
  for(const p of points){
    const {x,y,r,dx,dy}=p;
    const f=.06+.94*clamp((y-y0+172)/172);
    const lightness=(bright?.46:.13)+(bright?.54:.87)*(1-.76*smooth((Math.hypot(dx,dy*1.76)-100)/720));
    const scale=f*lightness;
    g.globalAlpha=1;
    const R=r*1.021;
    circle(g,x,y,r,dark);
    g.globalAlpha=scale;
    g.drawImage(a,x-R,y-R,2*R,2*R);
    if(!bright&&Math.hypot(dx,dy)<380){
      g.save();g.beginPath();g.arc(x,y,r,0,tau);g.clip();
      g.globalCompositeOperation='screen';g.globalAlpha=.67*clamp((370-Math.hypot(dx,dy))/370);
      glow(g,x-dx*.14,y-r*.92,r*1.04,'#f89c50e8',.42);g.restore();
    }
  }
  g.globalAlpha=1;
  const m=g.createLinearGradient(0,y0-220,0,y0-85);
  m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(.6,'rgba(0,0,0,.42)');m.addColorStop(1,'rgba(0,0,0,1)');
  g.globalCompositeOperation='destination-in';g.fillStyle=m;g.fillRect(0,0,W,H);
  g.globalCompositeOperation='source-over';
  return layer1
}
function back(g,w,h,light=false){
  const grad=g.createLinearGradient(30,-91,w,h);
  const colors=light?['#fbf7ed','#f1f0eb','#d1ddd9']:['#061427','#09203a','#041929'];
  grad.addColorStop(0,colors[0]);grad.addColorStop(.58,colors[1]);grad.addColorStop(1,colors[2]);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  const r=random(42);
  for(let i=0;i<3850;i++){const x=w*r(),y=h*r(),s=r()**4;circle(g,x,y,.2+s*.93,light?'#17393f22':'#cbd8ec16')}
}
function lit(g,x,y,s=1,amp=1){
  g.save();g.translate(x,y);g.scale(s,s);g.globalCompositeOperation='screen';
  g.globalAlpha=clamp(amp);glow(g,0,0,95,'#f3943a7d',.42);glow(g,0,0,13,'#ffe8aca8',.42);
  g.restore();
}
function make(style){
  const W=1440,H=900,c=layer(W,H),g=c.g,light=style==='light',needle=tip(light?'steel':'gold'),bed=lattice({style});
  back(g,W,H,light);
  glow(g,W/2,H*.45,550,light?'#fbf9f0dd':'#1265907f',.45);
  g.drawImage(bed,0,0);
  let y=343;
  g.drawImage(needle,360,y-718);
  lit(g,720,y,.85,.85);lit(g,720,550,1.18,.85);
  return c;
}

Q.device.metal={atom,lattice,tip,lit,back};
})(globalThis.QM);
(function(Q){
'use strict';
const D=Q.device,{C,model:M,palette,fmt,power,sci,signed,clip,mix,sq,frac,ease,seq,rng,font,txt,mid,end,path,line,box,dot,arrow,glow,label,move,linear,alpha,crop,pair,head,under,axes,dial,arrowText,dim,ring,meters}=D;
const {PI,sin,cos,exp,log,sqrt,max,min,abs,hypot,atan2,round,floor}=Math,tau=PI*2;
const P=palette.probe;
function getPlate(){
 const key='device-stm-plate';if(!Q.cache.has(key)){
   const base=Q.canvas(1440,900),ctx=base.getContext('2d');
   D.metal.back(ctx,1440,900,false);D.glow(ctx,720,405,550,'#1265907f',.45);
   const bed=D.metal.lattice({style:'ice'});ctx.drawImage(bed,0,0);
   const tip=D.metal.tip('gold');
   Q.cache.set(key,{base,tip})
 }
 return Q.cache.get(key)
}
function tipScene(g,w,h,p,s){
 const {base,tip}=getPlate(), Y=h-7,st=max(w/1440,h/830),X=w/2;
 const cl=s.delta, yd=Y-.398*h, yt=Y-h*(.58+cl*.00146),ref=Y-h*.58;
 crop(g,0,0,w,h,()=>{
   const sy=yd-st*550;
   g.drawImage(base,X-st*720,sy,st*1440,st*900);
   let scale=st*1.03;
   g.drawImage(tip,X-scale*360,yt-scale*718,scale*720,scale*720);
   D.metal.lit(g,X,yt,scale*.86,1);
   D.metal.lit(g,X,yd,scale*1.8,clip(.21+.7*M.current(cl,s.phi)/50));
   line(g,X+8,yt,X+86,yt,p.accent,1.7,[4,4]);line(g,X+13,yd,X+86,yd,p.ink,1.5,[4,4]);
   if(abs(ref-yt)>4)line(g,X-3,ref,X+45,ref,p.sub,1,[3,5]);
   dim(g,X+59,yt,X+59,yd,p.ink,2.1);
   const val=h>370?26:22;
   label(g,X+min(w*.295,140),(yt+yd)/2,fmt(500+cl,s.running?1:0)+' pm',p.ink,'#0b2038df',val);
   if(s.running){const xs=X-min(143,w*.27);line(g,xs,yt-15,xs,yt+15,p.alt,2);arrow(g,xs,yt-4,xs,yt-23,p.alt,2,8);arrow(g,xs,yt+4,xs,yt+23,p.alt,2,8)}
   txt(g,17,25,'针尖',22,p.accent,{weight:650});
   line(g,77,25,X-71,25,p.accent,1.5);
   box(g,0,h-87,w,87,linear(g,0,h-87,0,h,[p.bg+'00',p.bg+'c8',p.bg+'fa']));
   txt(g,15,h-28,'样品表面',21,p.ink,{weight:600});
   end(g,w-14,h-28,'位移放大示意',19,p.sub)
 });
}
function distanceChart(g,w,h,p,s){
 const islog=!!s.logarithmic, val=M.current(s.delta,s.phi), fn=dx=>M.current(dx,s.phi);
 const lim=islog?[-1,2]:[0,90],scale=v=>islog?Math.log10(v):v;
 const a=axes(g,w,h,p,{xr:[-20,180],yr:lim,xt:[0,50,100,150],
   yt:islog?[[-1,'0.1'],[0,'1'],[1,'10'],[2,'100']]:[0,25,50,75,90],
   xlabel:'相对间隙变化 Δs / pm',ylabel:'电流幅值 I / pA'+(islog?'  ·  对数轴':''),l:55,r:20,t:h<340?61:94,b:h<340?66:77});
 a.plot(x=>scale(fn(x)),p.alt,4);
 let x=a.x(s.delta),y=a.y(scale(val));
 line(g,a.L,y,x,y,p.accent,2,[6,5]);line(g,x,y,x,a.B,p.accent,2,[6,5]);
 ring(g,a.x(0),a.y(scale(50)),7,p.ink,2);
 dot(g,x,y,7,p.accent,p.bg,2);
 const str=fmt(val,2)+' pA';
 if(h>351){
  label(g,clip(x,a.L+75,a.R-78),clip(y-34,a.T+23,a.B-27),str,p.bg,p.accent,22);
  line(g,a.L,a.T-17,a.R,a.T-17,p.grid,1);
  end(g,w-7,24,'Φ = '+fmt(s.phi,1)+' eV',20,p.sub)
 }else end(g,w-5,27,str,22,p.accent,650,146)
}
function scanMap(g,X,Y,L,p,s,kind,name){
 const scanMode=s.mode||0, gain=kind==='height'?2:s.gain;
 const bright=(v)=>scanMode?clip(v/55):clip((v-50)/100);
 const f=(x,y)=>{const r=M.scan(x,y,kind,gain,4);return scanMode?r.z:r.I};
 const ct=bright(f(0,0)),key='device-scan-'+kind;
 let cached=Q.cache.get(key);
 if(!cached||cached.gain!==gain||cached.m!==scanMode){
  const N=266,c=Q.canvas(N,N),gc=c.getContext('2d'),b=gc.createImageData(N,N),d=b.data;
  const stops=[[7,25,47],[15,79,111],[32,146,158],[137,208,183],[255,233,156]];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const I=bright(f(4*j/(N-1)-2,4*i/(N-1)-2))*4,r=min(3,floor(I));
    const n=(i*N+j)*4;for(let k=0;k<3;k++)d[n+k]=round(mix(stops[r][k],stops[r+1][k],I-r));d[n+3]=255
  }
  gc.putImageData(b,0,0);Q.cache.set(key,cached={gain,m:scanMode,c});
 }
 const x=X+L*(s.pos/4+.5),y=Y+L/2;
 g.drawImage(cached.c,X,Y,L,L);box(g,X,Y,L,L,'',0,p.thin,1.5);
 line(g,X,y,X+L,y,p.ink,1.7,[5,4]);ring(g,x,y,7,'#081b2e',5);ring(g,x,y,7,'#ffffff',2.4);
 line(g,X+L*.08,Y+L-15,X+L*.33,Y+L-15,p.ink,3);
 txt(g,X+L*.08,Y+L-32,'1 nm',18,p.ink);
 const z=f(s.pos,0);
 mid(g,X+L/2,Y-22,name+(s.reveal?kind==='height'?'  ·  凸起':'  ·  平面':''),21,p.ink,600,L);
 mid(g,X+L/2,Y+L+25,fmt(z,1)+(scanMode?' pm':' pA'),24,kind==='height'?p.accent:p.alt,650,L+8)
}
function twin(g,w,h,p,s){
 const d=h<345?16:14,L=min((w-d-9)/2,h-103),x=(w-2*L-d)/2,y=(h-L)/2-3;
 scanMap(g,x,y,L,p,s,'height','甲');scanMap(g,x+L+d,y,L,p,s,'flat','乙');
 if(h>345){
  mid(g,w/2,max(17,y-77),s.mode?'恒流  ·  针尖抬升量':'恒高  ·  隧穿电流',24,p.ink,600);
  const a=linear(g,39,0,w-39,0,['#0d2543','#10516f','#20929e','#89d0b7','#ffe99c']);
  D.gradientKey(g,39,h-49,w-78,p,s.mode?'0 pm':'50 pA',s.mode?'55 pm':'150 pA',a);
 }else{
  end(g,x-19,h/2-17,'同一',19,p.sub);end(g,x-19,h/2+10,'色标',19,p.sub);
  txt(g,w-x+12,h/2-17,s.mode?'恒流':'恒高',19,p.sub);txt(g,w-x+12,h/2+10,s.mode?'位移':'电流',19,p.sub)
 }
}
function twinPlot(g,w,h,p,s){
 const isZ=s.mode===1, fun=(x,k)=>{const q=M.scan(x,0,k,s.gain,4);return isZ?q.z:q.I};
 const a=axes(g,w,h,p,{xr:[-2,2],yr:isZ?[0,55]:[50,150],xt:[-2,-1,0,1,2],yt:isZ?[0,15,30,45]:[50,75,100,125,150],xlabel:'扫描位置 x / nm',ylabel:isZ?'反馈位移 Δz / pm':'恒高电流 I / pA',l:54,r:21,t:h<340?58:85,b:h<340?63:78});
 a.plot(x=>fun(x,'height'),p.accent,6);a.plot(x=>fun(x,'flat'),p.alt,3.6,[7,7]);
 line(g,a.x(s.pos),a.T,a.x(s.pos),a.B,p.sub,1.9,[5,6]);
 for(let [i,k,c]of [[0,'height',p.accent],[1,'flat',p.alt]]){let xx=a.x(s.pos),yy=a.y(fun(s.pos,k));if(i===0)ring(g,xx,yy,8,c,3.7);else dot(g,xx,yy,4,c)}
 const legWidth=136, x=w-legWidth-7;
 line(g,x,25,x+30,25,p.accent,4);txt(g,x+36,25,'甲',20,p.ink);
 line(g,x+70,25,x+100,25,p.alt,3,[7,5]);txt(g,x+106,25,'乙',20,p.ink);
 if(h>355)mid(g,(a.L+a.R)/2,a.T+30,s.caption||(abs(s.gain-2)<1e-6?'两条线重合':'两条线分开了'),22,p.ink,600)
}
function cause(g,w,h,p,s){
 const top=h>330?53:20,bottom=h-41,hh=(bottom-top)/2;
 if(h>330)head(g,w,'揭开真实设置',p,'教学构造');
 const R=w-13,L=13;
 for(let row=0;row<(s.onlyA?1:2);row++){
  const Y=top+hh*row,base=Y+.80*hh;
  const height=x=>row?0:M.peak(x)*.235*hh;
  const pt=seq(151,(_,t)=>[L+(R-L)*t,base-height(4*t-2)]);
  path(g,[[L,base+hh*.15],...pt,[R,base+hh*.15]],'',0,row?'#175264':'#654f37');
  path(g,pt,row?p.alt:p.accent,3);
  txt(g,L,Y+11,row?'乙  ·  表面平坦':'甲  ·  几何凸起',21,p.ink,{weight:600});
  end(g,R,Y+11,row?'电子因子 ×'+fmt(s.gain,2):'峰高 33.82 pm',21,row?p.alt:p.accent,650);
  for(let j=0;j<23;j++){
   const x=j/22*4-2,xp=mix(L+6,R-6,j/22),yp=base-height(x);
   dot(g,xp,yp+8,6,row?p.alt:p.accent);
   if(row){const a=M.scan(x,0,'flat',s.gain).A;glow(g,xp,yp-8,min(35,12*a),'#4ddffe',clip((a-.94)*.5))}
  }
  let z=M.scan(s.pos,0,row?'flat':'height',s.gain);
  let x=mix(L,R,s.pos/4+.5),y=base-.34*hh-(s.mode?z.z/M.equivalent(2)*.10*hh:0);
  y=max(y,Y+.30*hh);
  const f=8;
  line(g,x,max(Y+24,Y+.21*hh),x,y,p.ink,2,[4,4]);
  path(g,[[x-f,y-12],[x+f,y-12],[x,y+2]],'',0,p.ink);
 }
 under(g,w,h,'几何高度已放大  ·  电子贡献用亮度标记',p.sub,19)
}
// Free electron scattering from a finite, rectangular barrier. Flux-normalized T for equal potentials outside.
function barrier(E,L,V=4){
 const k=M.kappa(E),d=E-V,q=M.kappa(abs(d));
 function fc(u){if(q<1e-9)return [1,u,0];if(d>0)return [cos(q*u),sin(q*u)/q,-q*sin(q*u)];return[Math.cosh(q*u),Math.sinh(q*u)/q,q*Math.sinh(q*u)]}
 const [A,B,G]=fc(-L),T=1/(A*A+sq((k*B-G/k)/2));
 function psi(x){
  let r,i;if(x<0){r=A*cos(k*x)+G*sin(k*x)/k;i=k*B*cos(k*x)+A*sin(k*x)}
  else if(x<=L){const f=fc(x-L);r=f[0];i=k*f[1]}else{r=cos(k*(x-L));i=sin(k*(x-L))}
  return [r*sqrt(T),i*sqrt(T)]
 }
 return {T,R:T*sq((k*B+G/k)/2),psi,k,q}
}
D.barrier=barrier;
function psiPanel(g,w,h,p,s){
 const b=barrier(s.energy,s.width);
 const isR=s.view===1;
 // A resonance can give a larger standing-wave amplitude inside the barrier than outside it.
 const peak=(s.energy>4&&b.q*s.width>=PI/2)?Math.max(2,Math.sqrt(b.T)*b.k/b.q):2;
 const lim=Math.ceil(peak),dy=Math.max(1,Math.ceil(peak*peak/4));
 const a=axes(g,w,h,p,{xr:[-.8,1.8],yr:isR?[-1.1*lim,1.1*lim]:[0,dy*4.25],xt:[-.5,0,.5,1,1.5],yt:isR?[-lim,-lim/2,0,lim/2,lim]:[0,dy,2*dy,3*dy,4*dy],ylabel:isR?'波函数实部 / 入射振幅':'相对粒子密度 |ψ|²',xlabel:'位置 x / nm',t:62,l:48,r:11,b:65});
 const v=a.x(s.width),x=a.x(0),l=v-x;
 box(g,x,a.T,l,a.H,p.accent+'23');line(g,x,a.T,x,a.B,p.accent,2);line(g,v,a.T,v,a.B,p.accent,2);
 if(isR)line(g,a.L,a.y(0),a.R,a.y(0),p.thin,1.3);
 const ph=(s.time||0)*2.45;
 a.plot(X=>{const [re,im]=b.psi(X);return isR?re*cos(ph)+im*sin(ph):re*re+im*im},p.alt,3.8,null,460);
 end(g,w-5,29,'势垒 4 eV',21,p.accent,600,144);
}
function transPanel(g,w,h,p,s){
 const b=barrier(s.energy,s.width),a=axes(g,w,h,p,{xr:[.2,8],yr:[0,1.03],xt:[1,2,4,6,8],yt:[[0,'0'],[.5,'0.5'],[1,'1']],xlabel:'入射能量 E / eV',ylabel:'透射率 T',t:62,r:20,l:50,b:65});
 line(g,a.x(4),a.T,a.x(4),a.B,p.accent,2.2,[7,5]);a.plot(E=>barrier(E,s.width).T,p.alt,3.8,null,333);
 const x=a.x(s.energy),y=a.y(b.T);line(g,x,a.B,x,y,p.ink,2,[5,6]);dot(g,x,y,6.5,p.ink,p.bg,2);
 end(g,w-6,30,'T + R = '+fmt(b.T+b.R,3),21,p.sub,500);
 if(h>330)txt(g,a.L+12,a.T+24,'低于势垒',20,p.accent)
}
Object.assign(D,{tipScene,distanceChart,scanMap,twin,twinPlot,cause,psiPanel,transPanel});
})(globalThis.QM);


(function(Q){
'use strict';
const D=Q.device,{C,model:M,palette:P,ref,fmt,power,sci,clip,mix,sq,frac,ease,seq,rng,font,txt,mid,end,path,line,box,dot,arrow,glow,label,move,linear,alpha,crop,pair,head,under,axes,dial,arrowText,dim,ring,meters,sphere,dotFlow}=D;
const {PI,sin,cos,exp,log,sqrt,max,min,abs,hypot,atan2,round,floor}=Math,tau=PI*2;
const teal=['#baffef','#36cdb0','#186c68'],gold=['#ffe5ae','#ffa669','#b45321'];
function chain(g,w,h,p,s){
 head(g,w,'两格点周期链',p,'最近邻');
 const y=h*.45,n=8,step=(w-53)/(n-1),r=min(20,step*.3),xs=j=>26+j*step;
 for(let j=0;j<4;j++){let x=xs(2*j)-r*1.44;box(g,x,y-r*1.82,step+2.88*r,3.64*r,'#172943',12,p.thin,1.3)}
 for(let j=0;j<n-1;j++){
  const odd=j%2,x=xs(j),c=odd?p.alt:p.accent;
  line(g,x,y,x+step,y,c,odd?6*s.t:6);
  if(odd&&s.t<.92)line(g,x,y-2,x+step,y-2,p.bg+'b6',1.6,[3,7]);
 }
 for(let j=0;j<n;j++){
  const x=xs(j);sphere(g,x,y,r,j%2?gold:teal);
  if(j===0||j===1)mid(g,x,y,j?'B':'A',18,'#112336',700)
 }
 const ym=y-2.6*r;
 dim(g,xs(2),ym,xs(4),ym,p.ink,1.6);mid(g,(xs(2)+xs(4))/2,ym-19,'周期 a',20,p.ink);
 const bits=[['胞内跃迁 t₁','1.00 eV',p.accent],['胞间跃迁 t₂',fmt(s.t)+' eV',p.alt]];
 if(h>325){
  for(let i=0;i<2;i++)dial(g,5+i*w*.51,h*.64,w*.47,h*.194,i?{...p,accent:p.alt}:p,...bits[i].slice(0,2));
  under(g,w,h,'色彩区分 A、B 位置  ·  线宽表示跃迁强弱',p.sub,19);
 }else{
  for(let i=0;i<2;i++){let x=i*w/2+17;txt(g,x,h-41,i?'胞间 t₂':'胞内 t₁',20,p.sub);end(g,x+w*.43,h-41,bits[i][1],23,bits[i][2],600)}
 }
}
function bands(g,w,h,p,s){
 const a=axes(g,w,h,p,{xr:[-1,1],yr:[-2.55,2.55],xt:[-1,-.5,0,.5,1],yt:[-2,-1,0,1,2],xlabel:'归一化波矢 ka / π',ylabel:'能量 E / eV',l:42,r:27,t:h>320?70:53,b:65}),o=M.band(s.t,s.x);
 if(o.gap>1e-4)box(g,a.L,a.y(.5*o.gap),a.W,a.y(-.5*o.gap)-a.y(.5*o.gap),p.accent+'17');
 line(g,a.L,a.y(0),a.R,a.y(0),p.thin,1.8,[6,5]);
 for(let i of [1,-1])a.plot(x=>i*M.band(s.t,x).E,i<0?p.accent:p.alt,s.branch===i?5.6:3.1);
 const x=a.x(s.x);line(g,x,a.T,x,a.B,p.ink,1.8,[4,5]);
 for(let i of [1,-1]){
  const y=a.y(i*o.E),sel=s.branch===i,c=i<0?p.accent:p.alt;
  dot(g,x,y,sel?7:5,c,p.bg,1.8);if(sel)ring(g,x,y,11,c,2);
  const dx=(s.x>.1?-1:1),dy=clip(o.E<.42?20:12,12,28);
  if(!s.hideBars&&h>332){
   const lx=clip(x+dx*78, a.L+63,a.R-61);
   label(g,lx,clip(y-i*(dy+6),a.T+18,a.B-18),D.signed(i*o.E,2)+' eV',c,p.bg+'f0',20);
  }
 }
 if(!s.hideBars)end(g,w-7,25,'带隙 '+fmt(o.gap,2)+' eV',21,p.ink,600);
}
function crossMos(g,w,h,p,s){
 const compact=h<330, oxide='#e4a744',gate='#5f7783',sub='#d3dfdf',pwell='#b1cace';
 head(g,w,'增强型 n 沟道',p,'剖面示意');
 const left=19,right=w-19,y=h*.56,yb=h-48,lo=left+(right-left)*.238,hi=right-(right-left)*.238,go=compact?20:35;
 const t=M.mos(s.vg,s.vd),on=t.over>0;
 const d=Math.min(43,(yb-y)*.54),spacing=hi-lo;
 const metal=linear(g,0,y-go*1.5,0,y,[gate,'#a3b7bd',gate]);
 box(g,left,y,right-left,yb-y,linear(g,0,y,0,yb,[sub,pwell]),3,'#778f94');
 for(let x=left+10;x<right-3;x+=18)for(let yy=y+d+13;yy<yb-5;yy+=16)dot(g,x,yy,1.6,'#63818768');
 box(g,left,y,lo-left,d,'#68bbb0',2,'#42726a');box(g,hi,y,right-hi,d,'#68bbb0',2,'#42726a');
 box(g,lo-6,y-10,spacing+12,9,oxide,1);box(g,lo-6,y-go-10,spacing+12,go,metal,2,'#3f5967');
 for(let [x,str]of [[(left+lo)*.5,'源 S'],[(hi+right)*.5,'漏 D']]){
   box(g,x-24,y-9,48,9,gate,1);line(g,x,y-9,x,y-go-9,p.ink,2);
   mid(g,x,y-go-27,str,22,p.ink,600);mid(g,x,y+d*.5,'n⁺',20,p.ink,650);
 }
 const yline=compact?72:83;
 line(g,w/2,y-go-10,w/2,yline+12,p.ink,2.4);dot(g,w/2,yline+12,4,p.ink);
 mid(g,w/2,yline-5,'栅 G   '+fmt(s.vg,2)+' V',22,p.ink,650);
 if(!compact){
   mid(g,w/2,y-go*.5-10,'金属栅',19,'#0a2032',650);
   mid(g,w/2,y+76,'空穴为多数载流子',19,'#355563',500);
 }
 if(on){
  path(g,[[lo,y],[hi,y],[hi,y+min(d,1.8+t.drain*15)],[lo,y+min(d,t.source*15+2)]],null,0,'#05675d');
  if(t.I>0)dotFlow(g,lo+4,y+5,hi-5,y+3,s.time||0,.43,'#a4fff6',3,8);
 }
 const sy=compact?yb-10:yb-22;
 mid(g,w/2,sy,'p 型衬底',19,p.ink,550);
 if(!compact){line(g,hi-12,y-6,hi-12,y-99,p.alt,1.9);dot(g,hi-12,y-5,4,p.alt);mid(g,hi-12,y-117,'绝缘层',19,p.alt,600)}
 under(g,w,h,on?'反型沟道已形成  ·  浅点示意电子':'尚未形成强反型沟道',on?p.accent:p.sub,21)
}
function gateCurve(g,w,h,p,s){
 const axis=axes(g,w,h,p,{xr:[0,2],yr:[0,2],xt:[0,.5,1,1.5,2],yt:[0,.5,1,1.5,2],xlabel:'栅源电压 / V',ylabel:'漏极电流 / mA',t:62,b:65,l:51,r:25}),
  I=M.mos(s.vg,s.vd).I;
 line(g,axis.x(.6),axis.T,axis.x(.6),axis.B,p.alt,2,[7,5]);
 axis.plot(v=>M.mos(v,s.vd).I,p.accent,4.6);
 const x=axis.x(s.vg),y=axis.y(I);
 line(g,x,y,x,axis.B,p.ink,2.1,[5,6]);line(g,axis.L,y,x,y,p.ink,2.1,[5,6]);
 dot(g,x,y,7,p.alt,p.bg,2);
 if(h>310)txt(g,axis.x(.6)+10,axis.T+22,'阈值 0.60 V',20,p.alt,{weight:600});
 end(g,w-3,28,fmt(I,3)+' mA',23,p.accent,650)
}
function diode(g,x,y,u,v,c,weight){
 const l=hypot(u-x,v-y),a=atan2(v-y,u-x),r=clip(l*.17,10,20);
 g.save();g.translate(x,y);g.rotate(a);line(g,0,0,l,0,c,weight);
 const xm=l/2;
 path(g,[[xm-r, -r*.92],[xm-r, r*.92],[xm+r*.68,0]],null,0,c);
 line(g,xm+r*.78,-r,xm+r*.78,r,c,weight);
 g.restore()
}
function bridge(g,w,h,p,s){
 head(g,w,'四管整流桥',p,'常规电流');
 const a=M.bridge(s.angle,s.peak,s.drop||0),rev=a.vi<0,on=a.vo>1e-7;
 const y=.52*h,L=[35,y],R=[w*.59,y],X=(L[0]+R[0])/2,P=[X,64],N=[X,h-56],xl=w-74;
 const forward=[[L,P],[R,P],[N,L],[N,R]],ac=rev?[1,2]:[0,3];
 for(let j=0;j<4;j++){
   let [d,f]=forward[j],enabled=on&&ac.includes(j),color=enabled?p.accent:p.thin;
   diode(g,d[0],d[1],f[0],f[1],color,enabled?5:2.4);
   if(enabled)dotFlow(g,...d,...f,s.time||0,.56,p.alt,3.5,3)
 }
 for(let [x0,y0] of [P,N,L,R])dot(g,x0,y0,6,p.ink);
 const wire=on?p.accent:p.thin,Rh=clip(h*.094,19,38);
 path(g,[P,[xl,P[1]],[xl,y-Rh]],wire,3.1);path(g,[[xl,y+Rh],[xl,N[1]],N],wire,3.1);
 box(g,xl-15,y-Rh,30,Rh*2,p.wash,0,wire,3.3);
 if(on){arrow(g,xl+36,y-Rh,xl+36,y+Rh,p.alt,3.3,13);dotFlow(g,P[0],P[1],xl,P[1],s.time||0,.34,p.alt,4,4);dotFlow(g,xl,N[1],N[0],N[1],s.time||0,.34,p.alt,4,4)}
 end(g,xl-23,y,'R',22,p.ink,650);
 mid(g,L[0]-5,L[1]-30,'A',20,p.ink,650);mid(g,R[0]+6,R[1]-30,'B',20,p.ink,650);
 mid(g,L[0],y+25,a.vi>0?'+':a.vi<0?'−':'0',23,p.alt,700);mid(g,R[0],y+25,a.vi>0?'−':a.vi<0?'+':'0',23,p.alt,700);
 mid(g,xl+22,P[1],'+',23,p.accent,650);mid(g,xl+22,N[1],'−',24,p.accent,650);
 under(g,w,h,on?(rev?'B → 负载 → A':'A → 负载 → B'):'未达到导通条件',p.ink,22);
}
function bridgeTrace(g,w,h,p,s){
 const a=axes(g,w,h,p,{xr:[0,360],yr:[-10,10],xt:[[0,'0'],[90,'90'],[180,'180'],[270,'270'],[360,'360']],yt:[-8,0,8],l:46,r:25,t:h<330?67:101,b:61,ylabel:'电压 / V',xlabel:'输入相位 / °'});
 line(g,a.L,a.y(0),a.R,a.y(0),p.thin,1.5);
 const vt=M.bridge(s.angle,s.peak,s.drop||0);
 a.plot(u=>M.bridge(u,s.peak,s.drop||0).vi,p.alt,4.4,[8,5],225);
 a.plot(u=>M.bridge(u,s.peak,s.drop||0).vo,p.accent,3.3,null,225);
 const x=a.x(s.angle);line(g,x,a.T,x,a.B,p.ink,2,[3,5]);dot(g,x,a.y(vt.vi),8,p.alt);dot(g,x,a.y(vt.vo),5,p.accent,p.bg,1.8);
 end(g,w-8,a.T-32,'输入（虚线）',20,p.alt,600);end(g,w-150,a.T-32,'负载',20,p.accent,600)
}
function tube(g,w,h,p,s){
 const x=74,y=h*.52,X=w-69,Y=Math.min(h*.27,140);
 head(g,w,'真空二极管',p,'示意');
 box(g,x-48,y-Y-10,X-x+96,2*Y+20,linear(g,x,y-Y,x,y+Y,['#284259','#112238','#253545']),Y*.52,'#94c2d2',2.3);
 for(let j of [-1,1])line(g,x-18,y+j*(Y-10),X+16,y+j*(Y-10),'#a3d9ff3a',1.9);
 const filament=seq(140,(_,f)=>[x-20+7*sin(f*17*PI),y-Y*.61+1.22*Y*f]);
 path(g,filament,s.hot?'#ffac55':'#8b8c97',4);
 if(s.hot)glow(g,x,y,Math.min(Y*1.31,128),'#ff8c37',.63);
 box(g,x,y-Y*.72,11,1.44*Y,s.hot?'#ffd18a':'#b5c3d3',3);
 box(g,X-10,y-Y*.72,10,1.44*Y,'#8fbccc',3);
 mid(g,x+5,y-Y-28,'阴极',20,p.accent,600);mid(g,X-5,y-Y-28,s.polarity?'阳极  +':'阳极  −',20,p.alt,600);
 if(s.hot){
  const u=rng(39);
  for(let i=0;i<28;i++){
   const v=frac((s.time||0)*(.32+.18*u())+u()),f=s.polarity?.14*v+.86*v*v:(.56+.38*u())*2.4*v*(1-v);
   const xx=x+13+(X-x-26)*f,yy=y+(u()-.5)*Y*1.23+.05*Y*sin(i+v*4);
   glow(g,xx,yy,12,'#a5eaff',.46);dot(g,xx,yy,3.9,p.alt)
  }
 }
 if(h>330&&s.hot){
  if(s.polarity)arrowText(g,x+25,y+Y-28,X-25,y+Y-28,'电子运动',p.alt,19);
  else arrowText(g,(x+X)/2,y+Y-26,x+30,y+Y-26,'折返',p.alt,19)
 }
 under(g,w,h,!s.hot?'未加热':s.polarity?'阳极吸引电子':'阳极对电子有排斥作用',p.ink,21)
}
function tubeRead(g,w,h,p,s){
 head(g,w,'收集电流',p,'相对示意');
 const x=w/2,y=h*.63,r=min(w*.398,h*.366),val=s.hot?(s.polarity?.90:.036):0;
 const th=f=>PI*(1.1+.8*f);g.beginPath();g.arc(x,y,r,th(0),th(1));g.strokeStyle=p.thin;g.lineWidth=3.4;g.stroke();
 for(let i=0;i<=32;i++){
  const t=th(i/32),co=cos(t),si=sin(t),d=r-(i%4?9:19);
  line(g,x+co*r,y+si*r,x+co*d,y+si*d,p.ink,i%4?1.8:3.1)
 }
 let a=th(val);
 arrow(g,x,y,x+cos(a)*(r-14),y+sin(a)*(r-14),p.accent,4.4,18);dot(g,x,y,11,p.alt,p.bg,2);
 mid(g,x,h*.776,!s.hot?'几乎无热电子':s.polarity?'明显偏转':'接近零',h>340?34:26,p.accent,650);
 under(g,w,h,'表针只区分收集条件，不作定量标定',p.sub,19)
}
function junction(g,w,h,p,s){
 const {bias}=s,top=h>351?139:85,base=h-56,span=base-top,W=clip(w*(.30-bias*1.25),w*.12,w*.47),m=w/2;
 head(g,w,'P 区与 N 区',p,'载流子运动');
 const cy=top+span*.5;
 for(const [side,a,b,col,c,txt0]of [[-1,8,m,'#f5ddbf','#a24814','P · 空穴多'],[1,m,w-8,'#b5dfdc','#00645d','N · 电子多']]){
  box(g,a,top,b-a,span,col);
  mid(g,(a+b)/2,top-24,txt0,20,c,600);
  let start=side===-1?18:m+W*.5+13,stop=side===-1?m-W*.5-16:w-18;
  for(let i=0;i<4;i++)for(let j=0;j<(h>320?7:4);j++){
   const x=mix(start,stop,(i+.38)/4),y=top+span*(j+.5)/(h>320?7:4);
   if(side===1)dot(g,x,y,4.1,c);else ring(g,x,y,5,c,2.1)
  }
 }
 box(g,m-W/2,top,W,span,'#f7f6ee',1,p.thin,1.2);
 for(let i=0;i<(h>320?4:2);i++){const y=top+span*(i+.5)/(h>320?4:2);mid(g,m-W*.225,y,'−',20,p.alt,700);mid(g,m+W*.225,y,'+',20,p.accent,700)}
 arrow(g,m+W*.5,cy,m-W*.5,cy,p.ink,3,15);
 if(h>320){mid(g,m,65,'内建场',20,p.ink,600);arrow(g,m+37,87,m-37,87,p.ink,2.4,11)}
 under(g,w,h,bias===0?'热平衡  ·  耗尽区含固定电荷':bias>0?'正偏  ·  势垒降低':'反偏  ·  势垒升高',p.ink,21)
}
function junctionFlows(g,w,h,p,s){
 head(g,w,'电子运动方向',p,'非电流箭头');
 const y=h*.43,L=30,R=w-30,t=s.time||0,diff=s.bias===0?1:s.bias>0?1.32:.47;
 const ww=w-61;
 const f=(factor)=>w/2+ww*.36*factor;
 const reverse=(factor)=>w/2-ww*.36*factor;
 arrowText(g,f(diff),y-17,reverse(diff),y-17,'电子扩散',p.accent,21);
 dotFlow(g,f(diff),y-17,reverse(diff),y-17,t,.35,p.accent,4,6);
 arrowText(g,reverse(1),y+43,f(1),y+43,'电子漂移',p.alt,21);
 dotFlow(g,reverse(1),y+43,f(1),y+43,t,.35,p.alt,4,6);
 if(h>345){
   const r=M.pn(s.bias).ratio;
   dial(g,14,h*.665,w-28,h*.19,p,'总净电流 / 反向饱和电流',fmt(r,3))
 }
 under(g,w,h,s.bias===0?'两项相抵  ·  净电流为零':'方向示意  ·  箭长不按数值比例',p.sub,20)
}
function shotMap(g,w,h,p,s){
 const grid=s.N||10,mu=M.shot(s.dose,s.w).mu;
 let cache=Q.cache.get('device-shot');
 if(!cache||cache.seed!==s.seed||cache.N!==grid||cache.mu!==mu)Q.cache.set('device-shot',cache={N:grid,seed:s.seed,mu,...M.field(mu,grid,s.seed)});
 const L=min(w-13,h-94),x0=(w-L)/2,y0=(h-L)*.5,dx=L/grid;
 head(g,w,'同次曝光的取样窗',p,grid+' × '+grid);
 const cold=[27,65,105],neutral=[88,162,191],warm=[255,217,139];
 for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
  const z=cache.z[i*grid+j],ratio=clip((z/mu-1)/.2,-1,1);
  const color=neutral.map((v,k)=>round(mix(v,(ratio<0?cold:warm)[k],abs(ratio))));
  const x=x0+dx*j,y=y0+dx*i;
  box(g,x,y,dx-1.5,dx-1.5,'rgb('+color.join(',')+')');
  if(s.index===i*grid+j){box(g,x-1,y-1,dx+.5,dx+.5,'',0,p.ink,2.4);box(g,x+2,y+2,dx-6,dx-6,'',0,p.bg,1.8)}
 }
 if(h>340){under(g,w,h,'相对均值  −20%    至    +20%  ·  越界同色',p.sub,19)}
 else {
  const x=x0+L+20;
  txt(g,x,h*.35,'+20%',18,p.alt);txt(g,x,h*.52,'均值',18,p.ink);txt(g,x,h*.69,'−20%',18,p.accent);
  txt(g,16,h*.5-19,'第 '+(s.index+1)+' 格',20,p.sub);
  txt(g,16,h*.5+10,cache.z[s.index]+' 个',21,p.alt,{weight:600});
  under(g,w,h,'颜色按相对均值显示，越界同色',p.sub,18)
 }
 return cache
}
function shotProfile(g,w,h,p,s){
 const a=M.shot(s.dose,s.w),N=s.N||10,grid=M.field(a.mu,N,s.seed);
 const ax=axes(g,w,h,p,{xr:[0,N*N],yr:[-35,35],xt:[0,25,50,75,100],yt:[-30,-15,0,15,30],xlabel:'采样窗序号',ylabel:'相对期望的偏差 / %',t:h<340?62:85,b:h<340?63:105,l:54,r:26});
 const sd=clip(100*a.cv,0,35);
 box(g,ax.L,ax.y(sd),ax.W,ax.y(-sd)-ax.y(sd),p.accent+'28');
 line(g,ax.L,ax.y(0),ax.R,ax.y(0),p.ink,1.8);
 grid.z.forEach((n,i)=>{let x=ax.x(i+1),v=(n/a.mu-1)*100,y=ax.y(clip(v,-35,35));line(g,x,ax.y(0),x,y,i===s.index?p.alt:p.accent,i===s.index?4:2);if(abs(v)>35)dot(g,x,y,3,p.alt)});
 const sel=grid.z[s.index];dot(g,ax.x(s.index+1),ax.y(clip(100*(sel/a.mu-1),-35,35)),5.5,p.alt,p.bg,1);
 if(h>340){under(g,w,h,'浅色带为理论 ±1σ  ·  亮点对应所选格',p.sub,18);end(g,w-6,23,'第 '+(s.index+1)+' 格  '+sel+' 个',20,p.alt,600)}
}
function wafer(g,w,h,p,s){
 head(g,w,'晶圆膜厚',p,'合成数据');
 const R=min((h-82)/2,w*.412),cx=w/2,cy=h/2+2;
 let key='device-wafer',cached=Q.cache.get(key);
 if(!cached||cached.amp!==s.amp){
   const n=345,c=Q.canvas(n,n),ctx=c.getContext('2d'),im=ctx.createImageData(n,n);
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=2*i/(n-1)-1,y=2*j/(n-1)-1,r=hypot(x,y);if(r>1)continue;
    const t=(M.film(x,y,s.amp)-100)/10,o=(j*n+i)*4,light=1-.14*sq(r);
    for(let k=0;k<3;k++)im.data[o+k]=light*mix([217,231,225][k],(t>0?[253,121,26]:[14,96,178])[k],abs(t));
    im.data[o+3]=255;
   }ctx.putImageData(im,0,0);
   Q.cache.set(key,cached={amp:s.amp,c})
 }
 if(s.map)g.drawImage(cached.c,cx-R,cy-R,2*R,2*R);
 else dot(g,cx,cy,R,linear(g,cx-R,cy-R,cx+R,cy+R,['#466a89','#102c46','#38607d']));
 D.gridDisc(g,cx,cy,R,p);
 const xx=cx+s.x*R;
 line(g,cx-R,cy,cx+R,cy,s.map?'#08203c':p.ink,2.3,[7,5]);
 for(let i=0;i<5;i++)dot(g,cx+R*(i/2-1),cy,4,p.ink,'#08203c',1.7);
 if(s.map)path(g,[[cx+R*.33,cy+R*.943],[cx+R*.39,cy+R*.809],[cx+R*.47,cy+R*.885]],null,0,p.bg);
 ring(g,xx,cy,12,p.bg,6);ring(g,xx,cy,12,p.alt,3);
 if(h<340){
   txt(g,10,cy-16,'薄',20,p.accent);txt(g,10,cy+14,'90 nm',18,p.sub);
   end(g,w-10,cy-16,'厚',20,p.alt);end(g,w-10,cy+14,'110 nm',18,p.sub)
 }
 under(g,w,h,'横坐标 x / R = '+D.signed(s.x,2),p.ink)
}
function thickness(g,w,h,p,s){
 const axis=axes(g,w,h,p,{xr:[-1,1],yr:[90,110],xt:[-1,-.5,0,.5,1],yt:[90,95,100,105,110],xlabel:'归一化位置 x / R',ylabel:'膜厚 / nm',t:60,b:h<340?64:102,l:57,r:23});
 if(s.map){
  axis.plot(x=>M.film(x,0,1),p.accent,3.2,[5,6]);axis.plot(x=>M.film(x,0,s.amp),p.alt,3.8);
  for(let i=0;i<5;i++)dot(g,axis.x(i/2-1),axis.y(M.film(i/2-1,0,s.amp)),4.7,p.alt,p.bg);
 }
 line(g,axis.x(s.x),axis.T,axis.x(s.x),axis.B,p.ink,1.8,[3,5]);
 dot(g,axis.x(s.x),axis.y(M.film(s.x,0,s.amp)),7.5,p.ink,p.bg,2);
 end(g,w-7,28,fmt(M.film(s.x,0,s.amp),1)+' nm',22,p.alt,650);
 if(h>340)under(g,w,h,s.map?'虚线为基准片，实线为当前样片':'隐藏全片分布  ·  先移动测量点',p.sub,20)
}
Object.assign(D,{chain,bands,crossMos,gateCurve,bridge,bridgeTrace,tube,tubeRead,junction,junctionFlows,shotMap,shotProfile,wafer,thickness});
})(globalThis.QM);


(function(Q){
'use strict';
const D=Q.device,{C,model:M,palette:P,ref,fmt,power,sci,clip,mix,sq,frac,ease,seq,rng,font,txt,mid,end,path,line,box,dot,arrow,glow,label,move,linear,alpha,crop,pair,head,under,axes,dial,arrowText,dim,ring,meters,sphere,dotFlow}=D;
const {PI,sin,cos,exp,log,sqrt,max,min,abs,hypot,atan2,round,floor}=Math,tau=PI*2;
const bits=[0,1,0,0,1,1,0,1];
function drive(g,w,h,p,s) {
 const idx=clip(floor(s.pos),0,7),bit=bits[idx],x0=16,dx=(w-x0*2)/8,Y=h*.76,headX=x0+(idx+.5)*dx;
 head(g,w,'磁化方向与读头',p,'示意');
 const Pad=clip(h*.12,34,67),y=clip(h*.31,70,165),L=80,R=w-62;
 for(let j=0;j<2;j++){
  const yr=y+(j-.5)*Pad;
  box(g,L,yr,R-L,Pad-3,j?'#f1cdb4':'#aacdca',4);
  end(g,L-9,yr+(Pad-3)/2,j?'自由层':'参考层',20,p.ink,580);
  let dir=j&&bit?-1:1;
  for(let k=0;k<5;k++){
   const u=L+(R-L)*(k+.5)/5,bl=(R-L)/16;
   arrow(g,u-dir*bl,yr+(Pad-3)/2,u+dir*bl,yr+(Pad-3)/2,j?p.accent:p.alt,3.3,11);
  }
 }
 line(g,L,y+Pad*.5-2,R,y+Pad*.5-2,p.bg,4);
 const edgeY=y+1.5*Pad;
 const stop=Y-min(45,h*.084);
 line(g,L,edgeY,headX-9,stop,p.thin,1.9,[5,4]);line(g,R,edgeY,headX+9,stop,p.thin,1.9,[5,4]);
 if(h>355)label(g,w/2,(edgeY+stop)*.5,s.conceal?(bit?'两层方向相反':'两层方向相同'):bit?'反平行  /  高电阻':'平行  /  低电阻',p.ink,p.bg,22);
 path(g,[[headX-10,stop-7],[headX+10,stop-7],[headX,stop+4]],null,0,p.ink);
 for(let i=0;i<8;i++){
   let x=x0+i*dx,c=i===idx?p.ink:p.grid,l=min(42,h*.073);
   box(g,x+2,Y-l+7,dx-4,l*1.38,bits[i]?'#f8decb':'#cde3da',3,c,i===idx?3:1.2);
   let a=bits[i]?-1:1;
   arrow(g,x+dx*.5-a*.286*dx,Y-.31*l+7,x+dx*.5+a*.286*dx,Y-.31*l+7,bits[i]?p.accent:p.alt,3.4,10)
 }
 under(g,w,h,'位置 '+(idx+1)+' / 8  ·  箭头表示磁化方向',p.sub,20)
}
function readHead(g,w,h,p,s){
 const V=bits.map(t=>M.gmr(t,s.i,s.delta,s.base).V),idx=clip(floor(s.pos),0,7);
 const high=s.base===40,lo=high?floor(min(...V,s.threshold)-1):0;
 const step=high?max(1,Math.ceil((max(...V,s.threshold)-lo+1)/3)):50;
 const yr=[lo,lo+3*step],a=axes(g,w,h,p,{xr:[.5,8.5],yr,xt:seq(8,i=>i+1),yt:seq(4,j=>lo+j*step),l:57,r:12,t:h>325?74:56,b:h>325?112:62,ylabel:'读头电压 / mV',xlabel:'记录区位置'});
 const nodes=[];
 for(let i=0;i<8;i++){const y=a.y(V[i]);nodes.push([a.x(i+.5),y],[a.x(i+1.5),y])}
 const threshold=a.y(s.threshold);
 box(g,a.x(idx+.5),a.T,a.W/8,a.H,p.alt+'15');
 path(g,nodes,p.alt,4);
 if(threshold>=a.T){
  line(g,a.L,threshold,a.R,threshold,p.accent,2.3,[7,5])
 }else{
  arrow(g,a.L+7,a.T+25,a.L+7,a.T,p.accent,2.4,10)
 }
 dot(g,a.x(idx+1),a.y(V[idx]),7.7,p.alt,p.bg,2);
 end(g,w-4,24,'门限 '+fmt(s.threshold,Number.isInteger(s.threshold)?0:1)+' mV',20,p.accent,650);
 if(h>322) {
  for(let i=0;i<8;i++){
   let on=V[i]>=s.threshold-1e-9,correct=Number(on)===bits[i],x=a.x(i+1);
   box(g,x-16,h-44,32,36,correct?p.wash:'#f3d1c4',4);
   mid(g,x,h-26,on?'1':'0',23,correct?p.ink:p.accent,700)
  }
  txt(g,0,h-26,'读出',19,p.sub)
 }
}
function magnet(g,w,h,p,s){
 head(g,w,'单畴磁粒',p,'示意比例');
 const cx=w/2,cy=h*.47;
 const r=Math.cbrt(s.v/600)*min(w*.245,h*.243);
 const a=s.theta*PI/180;
 const body=g.createRadialGradient(cx-r*.4,cy-r*.49,r*.02,cx,cy,r);
 [0,.32,.68,1].forEach((k,i)=>body.addColorStop(k,['#fffdf3','#e8c49f','#b5805c','#804930'][i]));
 dot(g,cx,cy,r,body);
 g.save();g.beginPath();g.arc(cx,cy,r-2,0,tau);g.clip();
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
  let x=cx+i*r*.365,y=cy+j*r*.365,u=.105*r*sin(a),v=-.105*r*cos(a);
  arrow(g,x-u,y-v,x+u,y+v,'#412d2698',1.6,r*.083)
 }
 g.restore();
 line(g,cx,cy-r*1.31,cx,cy+r*1.31,p.ink,1.5,[5,4]);
 const L=r*1.2;arrow(g,cx,cy,cx+L*sin(a),cy-L*cos(a),'#eefbef',8,20);arrow(g,cx,cy,cx+L*sin(a),cy-L*cos(a),p.alt,4,14);dot(g,cx,cy,5,p.ink);
 end(g,w-5,cy-r*.8,'易轴',19,p.sub);
 line(g,cx+5,cy-r*.8,w-54,cy-r*.8,p.thin,1,[4,7]);
 under(g,w,h,fmt(s.v,0)+' nm³  ·  偏离 '+fmt(s.theta,0)+'°',p.ink)
}
function well(g,w,h,p,s){
 const b=M.stability(s.k,s.v,s.T),lim=Number(s.limit||100);
 const scale=b>lim?Math.ceil(b/50)*50:lim;
 const a=axes(g,w,h,p,{xr:[0,180],yr:[0,scale],xt:[[0,'0°'],[90,'90°'],[180,'180°']],yt:[0,scale/2,scale],l:54,r:26,t:h>330?83:60,b:67,ylabel:'能量 / kT',xlabel:'磁化与易轴的夹角'});
 a.plot(x=>M.stability(.4,600,300)*sq(sin(PI*x/180)),p.thin,2.4,[6,6]);a.plot(x=>b*sq(sin(PI*x/180)),p.accent,4.8);
 const x=a.x(s.theta),Y=a.y(b*sq(sin(PI*s.theta/180)));
 line(g,x,Y,x,a.B,p.alt,2,[4,4]);dot(g,x,Y,7,p.alt,p.bg,2);
 if(h>330){
  const y=a.y(b);
  dim(g,a.x(90),y,a.x(90),a.B,p.ink);
  label(g,a.x(90),clip(y-24,a.T+13,a.B-32),s.hideNumber?'能垒':fmt(b,1)+' kT',p.ink,p.bg,20)
 }
 end(g,w-2,23,scale===100?'虚线为起始状态':'纵轴已扩展',19,p.sub,550)
}
function floatingGate(g,w,h,p,s){
 const y=h*.71,x0=17,x1=w-17,lo=w*.269,hi=w*.731,q=s.q,
   compact=h<355,H=compact?22:33,vg=s.op==='read'?s.readV:0;
 head(g,w,s.heading||'浮栅型存储单元',p,s.hint||'单比特示意');
 const yTop=y-2*H-47,yt=y-H-22;
 box(g,x0,y,x1-x0,min(h*.14,73),'#bad0d0',3,p.thin);
 box(g,x0,y,lo-x0,H,'#72bdb0',3);box(g,hi,y,x1-hi,H,'#72bdb0',3);
 mid(g,(x0+lo)/2,y+H/2,'源',19,p.ink,600);mid(g,(hi+x1)/2,y+H/2,'漏',19,p.ink,600);
 box(g,lo-12,yTop-8,hi-lo+24,y-yTop+5,'#f5d492',5);
 box(g,lo,yTop,hi-lo,H,'#425967',3);mid(g,w/2,yTop+H/2,'控制栅',18,'#fff',600);
 box(g,lo,yt,hi-lo,H,'#5b848f',3);
 if(q)for(let i=0;i<7;i++){const x=mix(lo+14,hi-14,i/6);dot(g,x,yt+H/2,7.5,'#dbfff5');line(g,x-3.7,yt+H/2,x+3.7,yt+H/2,p.accent,1.8)}
 else mid(g,w/2,yt+H/2,'浮栅',18,'#fff',600);
 if(s.op==='program'||s.op==='erase'){
   let down=s.op==='erase',top=yt+H+2,bottom=y+H*.94;
   for(let i=1;i<=4;i++){
    const x=mix(lo,hi,i/5);arrow(g,x,down?top:bottom,x,down?bottom:top,p.alt,3,10)
   }
 }else if(s.op==='read'&&M.storage(q,vg).on){
   box(g,lo,y,hi-lo,8,p.accent,1);dotFlow(g,lo+5,y+4,hi-5,y+4,s.time||0,.4,'#edfff6',3.1,7)
 }
 const yy=yTop-31;line(g,w/2,yTop,w/2,yy+12,p.ink,2);
 const opLabels={program:'强场写入',erase:'反向擦除',off:'撤去偏压',read:'读取  '+fmt(vg,1)+' V'};
 mid(g,w/2,yy,opLabels[s.op],compact?20:24,p.ink,650);
 if(!compact){if(q)end(g,lo-22,yt+H/2,'浮栅',20,p.sub);txt(g,hi+19,yt+H*.7,'绝缘层',19,p.alt);
   const stages=['program','off','read','erase'];for(let i=0;i<4;i++){
     const x=mix(46,w-46,i/3);if(i<3)line(g,x,78,mix(46,w-46,(i+1)/3),78,p.thin,1.3,[3,5]);
     const on=stages[i]===s.op;dot(g,x,78,on?8:4,on?p.alt:p.thin);mid(g,x,109,['写入','断电','读取','擦除'][i],20,on?p.alt:p.sub,on?650:500);
   }
 }
 under(g,w,h,q?'浮栅有额外电子':'浮栅无额外电子',p.ink,20)
}
function readThreshold(g,w,h,p,s){
 const a=axes(g,w,h,p,{xr:[0,3],yr:[0,1.05],xt:[0,.8,1.5,2.2,3],yt:[0,.5,1],l:47,r:17,t:h>340?99:62,b:66,xlabel:'读栅压 / V',ylabel:'归一化沟道响应'});
 const fn=(x,vt)=>clip((x-vt)/.56);
 for(let i=0;i<=1;i++){
  const vt=M.storage(i,s.readV).vt,c=i?p.alt:p.accent;
  a.plot(x=>fn(x,vt),c,s.q===i?5.1:2.7,s.q===i?null:[7,5]);if(s.op==='read')dot(g,a.x(s.readV),a.y(fn(s.readV,vt)),6,c,p.bg,1.6);
 }
 if(s.op==='read')line(g,a.x(s.readV),a.T,a.x(s.readV),a.B,p.ink,1.8,[5,4]);
 if(h>340){txt(g,4,24,'擦除态 0.8 V',21,p.accent,{weight:600});end(g,w-7,24,'写入态 2.2 V',21,p.alt,600)}
 else end(g,w-5,27,'当前为实线',19,p.sub);
}
function arrayFace(g,w,h,p,s){
 const st=clip(round(s.stage),0,4),H=h>370?64:40,T=h>370?102:62;
 head(g,w,'两个物理块',p,'简化页阵列');
 const all=[['A','B','C','D'],['','','','']];
 if(st>=1)all[1][0]='B′';
 if(st>=3){all[1][1]='A';all[1][2]='C';all[1][3]='D'}
 if(st===4)all[0]=['','','',''];
 const ww=(w-42)/2,dx=ww+24;
 for(let n=0;n<2;n++){
  let X=8+n*dx;
  mid(g,X+ww/2,T-15,'块 '+(n+1),20,p.ink,650);
  for(let i=0;i<4;i++){
   const y=T+i*H,t=all[n][i],invalid=!!t&&n===0&&((st>=2&&i===1)||st>=3),
    fc=!t?p.wash:invalid?'#d2c7bf':t==='B′'?'#f6caa1':'#cae5e0';
   box(g,X,y,ww,H-5,fc,3,p.thin,1.2);
   txt(g,X+8,y+(H-5)/2,'页 '+(i+1),18,p.sub);mid(g,X+ww*.72,y+(H-5)/2,!t?'空白':invalid?t+' 失效':t,19,invalid?p.accent:p.ink,600,ww*.46);
   if(invalid)line(g,X+3,y+H-8,X+ww-4,y+4,p.accent+'83',1.4);
  }
 }
 under(g,w,h,'着色表示占用状态，页数按比例缩减',p.sub,18);
}
const labels=['原数据','新页写入','映射切换','有效页迁移','回收旧块'];
function pages(g,w,h,p,s){
 const st=clip(round(s.stage),0,4);head(g,w,'逻辑地址 B',p,'映射表');
 const x=w/2,r=w*.193,y=h*.31;
 box(g,x-r,y-25,2*r,50,p.ink,5);mid(g,x,y,'逻辑 B',23,p.bg,650);
 const X=st<2?w*.25:w*.75,Y=h*.67;
 arrow(g,x,y+29,X,Y-31,p.accent,3.3,13);
 for(let n=0;n<2;n++){
  const u=w*(.25+.5*n),active=(n===1)===(st>=2);
  box(g,u-w*.221,Y-24,w*.442,48,active?'#f2c09d':p.wash,5,active?p.accent:p.grid,2);
  mid(g,u,Y,n?'块 2 · 页 1':'块 1 · 页 2',21,p.ink,600,w*.41);
 }
 if(h>330){mid(g,w*.25,Y+57,st===4?'已擦除':st>1?'旧版失效':'仍指向原版',20,p.sub);mid(g,w*.75,Y+57,st===0?'可用':'已写新版 B′',20,p.sub)}
 under(g,w,h,'第 '+(st+1)+' 步  ·  '+labels[st],p.accent,22)
}
Object.assign(D,{bits,drive,readHead,magnet,well,floatingGate,readThreshold,arrayFace,pages,labels});
})(globalThis.QM);


(function(Q){
'use strict';
const D=Q.device,{C,model:M,palette:P,ref,fmt,power,sci,clip,mix,sq,frac,ease,seq,rng,font,txt,mid,end,path,line,box,dot,arrow,glow,label,move,linear,alpha,crop,pair,head,under,axes,dial,arrowText,dim,ring,meters,sphere,dotFlow}=D;
const {PI,sin,cos,exp,log,sqrt,max,min,abs,hypot,atan2,round,floor}=Math,tau=PI*2;
const ir='#ffb373',infra='#f794c2',green='#89ed99';
function optic(g,x,y,w,h,c){
 const r=min(16,w*.26),v=linear(g,x,y,x,y+h,[c+'78',c+'18',c+'38',c+'8c']);
 path(g,[[x,y],[x+r,y-r],[x+w+r,y-r],[x+w+r,y+h-r],[x+w,y+h],[x,y+h]],null,0,'#063536');
 path(g,[[x,y],[x+r,y-r],[x+w+r,y-r],[x+w,y]],c+'b9',1.5,c+'4e');
 path(g,[[x+w,y],[x+w+r,y-r],[x+w+r,y+h-r],[x+w,y+h]],c+'94',1.5,c+'40');
 box(g,x,y,w,h,v,2,c,2.1);
 line(g,x+6,y+5,x+w-6,y+5,c+'87',1.7)
}
function beam(g,x,y,u,v,col,w=3,phase=null,dash=false) {
 g.save();g.globalCompositeOperation='screen';g.shadowColor=col;g.shadowBlur=15;line(g,x,y,u,v,col+'65',w*2.2);g.shadowBlur=0;
 line(g,x,y,u,v,col,w,dash?[9,6]:null);
 if(phase!==null){let a=frac(phase);glow(g,mix(x,u,a),mix(y,v,a),26,col,.75);dot(g,mix(x,u,a),mix(y,v,a),min(w*1.4,6),'#effff3')}
 g.restore()
}
function resonator(g,w,h,p,s){
 const t=s.lap||0,k=floor(t),v=frac(t),off=t%1<.5,centre=h*.48,ph=s.gain,mt=s.R,y=centre+min(20,h*.048),z=centre-min(20,h*.048),lx=42,rx=w-46;
 const info=M.cavity(ph,mt),I=info.gain**k,amp=clip(2.7*sqrt(I),1,9);
 head(g,w,'两镜之间的往返',p,'慢放示意');
 const hh=min(h*.32,145),ab=w*.25;
 optic(g,ab,centre-hh*.37,w*.48,hh*.74,p.accent);
 for(const x of [lx,rx]){const a=x===lx?1:-1;
   box(g,x-8,centre-hh*.68,16,1.36*hh,linear(g,x-8,0,x+8,0,['#b4ddda','#487178','#dff8ec']),3);
   for(let i=0;i<9;i++)line(g,x-a*8,centre-hh*.62+i*hh*.15,x-a*15,centre-hh*.62+i*hh*.15+6,p.thin,1.8)
 }
 beam(g,lx+8,z,rx-8,z,p.accent,off?amp:1.8,off?v*2:null);
 beam(g,rx-8,y,lx+8,y,p.accent,!off?amp:1.8,!off?(v-.5)*2:null);
 arrow(g,lx+26,z,lx+58,z,p.ink,2.6,11);arrow(g,rx-24,y,rx-56,y,p.ink,2.6,11);
 mid(g,w/2,centre-hh*.37-32,'增益介质',21,p.ink,550);
 const cy=centre+hh*.37+30;
 dim(g,ab,cy,w*.73,cy,p.thin,1.8);label(g,w/2,cy,'0.10 m',p.ink,p.bg,20);
 if(!s.hideResults){
   if(h>330){mid(g,w/2,h*.756,'两镜强度反射率之积  '+fmt(s.R,2),21,p.sub,500);mid(g,w/2,h*.826,'往返次数  '+k,25,p.ink,650)}
   under(g,w,h,'相对起始光强  ×'+fmt(I,3),p.accent,24)
 }
}
function gain(g,w,h,p,s){
 const t=M.cavity(s.gain,s.R),limit=8,gmax=Math.max(1.3,t.gain**limit),ys=gmax<2?2:Math.ceil(gmax);
 const a=axes(g,w,h,p,{xr:[0,8],yr:[0,ys*1.07],xt:[0,2,4,6,8],yt:[0,ys/2,ys],xlabel:'完成的往返次数',ylabel:'相对光强 I / I₀',t:60,b:h<350?62:92,l:44,r:22});
 if(ys!==2)line(g,a.L,a.y(1),a.R,a.y(1),p.sub,1.6,[6,5]);
 const k=clip(floor(s.lap),0,8),pts=seq(limit+1,i=>[a.x(i),a.y(t.gain**i)]);
 path(g,pts,p.thin,2.3,'',[6,6]);path(g,pts.slice(0,k+1),p.accent,4.4);
 for(let i=0;i<=limit;i++)dot(g,...pts[i],i===k?8:i<k?5:4,i===k?p.alt:i<k?p.accent:p.bg,i<=k?p.bg:p.thin,2.2);
 end(g,w-4,28,'每圈 ×'+fmt(t.gain,3),22,p.alt,650);
 if(h>345)under(g,w,h,'阈值增益 '+fmt(t.threshold,3)+' m⁻¹  ·  纵轴自适应',p.sub,19)
}
function greenKit(g,w,h,p,s){
 const stage=s.stage,cy=h*.5,H0=min(h*.24,120),L=x=>w*x;
 head(g,w,'绿光从哪里产生',p,'光路示意');
 const a=L(.08),b=L(.30),c=L(.67),endX=L(.95),dir=s.time||0;
 box(g,a-25,cy-H0*.38,50,H0*.76,linear(g,a-19,0,a+16,0,['#51756c','#6ca595','#385447']),5,'#88b29e');
 for(let i=0;i<6;i++)line(g,a-17,cy-H0*.29+i*H0*.116,a+.25,cy-H0*.29+i*H0*.116,p.bg,2.3);
 box(g,a+17,cy-11,10,22,ir,1.5);
 optic(g,b,cy-H0*.49,w*.164,H0*.98,'#7ebcc6');optic(g,c,cy-H0*.45,w*.129,H0*.9,'#add49c');
 const d=H0*.5;
 if(stage>=0)beam(g,a+29,cy,b+w*.075,cy,ir,4,dir*.62,true);
 if(stage>=1)beam(g,b+w*.076,cy,c+w*.06,cy,infra,4,dir*.62+.4,true);
 if(stage>=2)beam(g,c+w*.063,cy,endX,cy,green,5,dir*.62+.1);
 const labels=[['泵浦源',a+10],['掺钕晶体',b+w*.085],['倍频晶体',c+w*.072]];
 for(let [t,x] of labels)mid(g,x,cy-d-32,t,20,p.ink,600);
 const y=cy+d+32;
 const a1=[['808 nm',L(.16),ir],['1064 nm',L(.49),infra],['532 nm',L(.844),green]];
 for(let i=0;i<=stage;i++){const [v,x,col]=a1[i];mid(g,x,y,v,21,col,650)}
 if(h>340){mid(g,w/2,cy-d-90,'近红外 · 示意色             绿光 · 可见',20,p.sub)}
 under(g,w,h,'虚线为不可见的近红外光路',p.sub,20)
}
function spectrum3(g,w,h,p,s){
 head(g,w,'一个光子的能量',p,'eV');
 const L=97,R=w-32,Y=h*.22,dy=h*.218;
 for(const [i,nm,color] of [[0,808,ir],[1,1064,infra],[2,532,green]]){
  const visible=i<=s.stage,yy=Y+dy*i,len=(R-L)*M.energy(nm)/2.8;
  end(g,L-10,yy,nm+' nm',19,visible?p.ink:p.thin,500);
  line(g,L,yy,R,yy,p.grid,2);
  if(visible){
   box(g,L,yy-7,len,14,color,4);dot(g,L+len,yy,9,color,p.bg,1.9);mid(g,L+len,yy-26,fmt(M.energy(nm),3),20,color,650)
  }
 }
 under(g,w,h,['808 nm 向增益介质供能','1064 nm 是这里的基频激光','基频光的二次谐波为 532 nm'][s.stage],p.ink,21)
}
function populations(g,w,h,p,s){
 const T=s.T,ratio=M.thermal(.1,T),p2=ratio/(1+ratio);
 head(g,w,'正温热平衡',p,'两级等简并');
 const n=40,levels=[{v:p2,y:.36,col:p.alt},{v:1-p2,y:.73,col:p.accent}];
 for(let [idx,R]of levels.entries()){
  const y=h*R.y,nrow=20;
  line(g,27,y,w-27,y,R.col,3.2);
  const N=idx===0?round(40*p2):40-round(40*p2);
  for(let j=0;j<N;j++){
   let x=42+(j%nrow)*(w-84)/(nrow-1),t=y-13-17*floor(j/nrow);
   dot(g,x,t,6.2,R.col)
  }
  txt(g,28,y+22,idx===0?'上能级':'下能级',20,p.sub);
  end(g,w-28,y+22,fmt(100*R.v,1)+'%',22,R.col,650);
 }
 under(g,w,h,'能级差 0.10 eV  ·  点数取整示意',p.sub,19)
}
function four(g,w,h,p,s){
 head(g,w,'四能级泵浦',p,'示意布居');
 const slots=[.87,.689,.363,.196],Y=i=>h*slots[i],L=43,R=w-116;
 const values=[16-s.upper,s.lower,s.upper,0];
 for(let i=0;i<4;i++){
  const y=Y(i),c=i===2?p.accent:i===1?p.alt:p.sub;
  line(g,L,y,R,y,c,i===2||i===1?3.6:2);
  txt(g,R+9,y,['基态','下工作级','上工作级','泵浦终态'][i],19,p.ink,{width:106});
  if(i===1||i===2){
   let n=values[i];
   for(let j=0;j<n;j++){const x=L+30+(R-L-60)*(j+.5)/12;dot(g,x,y-12,5.4,c)}
  }
 }
 arrow(g,L+7,Y(0)-4,L+7,Y(3)+4,ir,2.8,12);
 arrow(g,R-11,Y(3)+5,R-11,Y(2)-3,p.sub,2.8,11);arrow(g,R-11,Y(1)+3,R-11,Y(0)-5,p.sub,2.8,11);
 arrow(g,(L+R)/2,Y(2)+4,(L+R)/2,Y(1)-22,s.upper>s.lower?p.accent:p.thin,4,14);
 const xp=(L+R)/2;
 const yMid=(Y(2)+Y(1))/2;
 txt(g,xp+15,yMid,s.upper>s.lower?'可净放大':s.upper===s.lower?'吸收相抵':'净吸收',20,s.upper>s.lower?p.accent:p.sub,{weight:600,width:R-xp-18});
 if(h>340){mid(g,w*.28,yMid,'泵浦',20,ir);mid(g,w/2,h-19,'短箭头表示快速弛豫',19,p.sub)}
}
const regions=[
 {name:'无线电与微波',nm:1.25e8,tag:'12.5 cm',c:'#385ca4'},
 {name:'近红外',nm:1064,tag:'1064 nm',c:'#972830'},
 {name:'可见光',nm:532,tag:'532 nm',c:'#006a45'},
 {name:'紫外线',nm:266,tag:'266 nm',c:'#6c409a'},
 {name:'X 射线',nm:.1,tag:'0.1 nm',c:'#1c639b'},
 {name:'γ 射线',nm:.001,tag:'1 pm',c:'#663a81'},
 {name:'红光',nm:650,tag:'650 nm',c:'#a5331a'},
 {name:'蓝光',nm:450,tag:'450 nm',c:'#2f549a'}];
function specRail(g,w,h,p,s){
 head(g,w,'真空波长 / nm',p,'对数刻度');
 const x=v=>38+(8.5-log(v)/Math.LN10)/12.1*(w-76),R=regions[s.sel],Y=h*.48;
 const X=x(R.nm);
 const spans=[[-3.6,-1,'#d7c4dc'],[-1,1,'#bfd3e8'],[1,2.6,'#cfbfec'],[2.6,2.9,'#abe2bd'],[2.9,6,'#efc1a8'],[6,8.5,'#c4dce8']];
 for(let [a,b,col]of spans)box(g,x(10**b),Y-15,x(10**a)-x(10**b)+.5,30,col,0);
 for(let j=8;j>=-3;j--){
  const X=x(10**j);line(g,X,Y+15,X,Y+24+j%2*5,p.thin,1.5);
  if((j-1)%2===0)mid(g,X,Y+48,'10'+power(j),19,p.sub);
 }
 line(g,X,Y-44,X,Y+25,R.c,3.5);dot(g,X,Y,7.5,R.c,p.bg,2.1);
 label(g,clip(X,71,w-71),Y-60,R.tag,p.bg,R.c,21);
 if(h>360){
   arrowText(g,41,h*.75,w-36,h*.75,'单光子能量增大',p.sub,19);
   mid(g,w/2,h*.848,'色带仅作区域示意，横轴为 nm',20,p.sub)
 }
 under(g,w,h,'代表点  ·  '+R.name,p.ink,23)
}
function lightCounts(g,w,h,p,s){
 const b=M.light(regions[s.sel].nm,s.energy);
 head(g,w,'总能量相同时',p,'计数模型');
 const bars=[['光子能量 / eV',b.e,-6,7,p.accent],['对应光子数',b.N,10,26,p.alt]];
 for(let [i,el] of bars.entries()){
  let [name,v,a,m,col]=el,Y=h*(i?.705:.35),q=clip((Math.log10(v)-a)/(m-a));
  txt(g,10,Y-34,name,21,p.ink,{weight:600});end(g,w-10,Y-34,sci(v,3),23,col,650,w*.556);
  box(g,11,Y,w-22,12,p.grid,3);box(g,11,Y,(w-22)*q,12,col,3);dot(g,11+(w-22)*q,Y+6,8,col,p.bg);
  txt(g,10,Y+32,'10'+power(a),18,p.sub);end(g,w-10,Y+32,'10'+power(m),18,p.sub)
 }
 under(g,w,h,'两把对数尺的单位不同',p.sub,20)
}
Object.assign(D,{optic,beam,resonator,gain,greenKit,spectrum3,populations,four,regions,specRail,lightCounts});
})(globalThis.QM);
