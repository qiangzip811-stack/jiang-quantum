(function(Q){
'use strict';
const T = Q.theory = {};
T.sources = {
  "B": [
    "OpenStax · University Physics 3，§6.1 黑体辐射",
    "https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation"
  ],
  "RJ": [
    "Sethna · Entropy, Order Parameters, and Complexity，图 7.8 附近的黑体谱与低频极限",
    "https://courses.physics.ucsd.edu/2020/Fall/physics210b/Sethna.pdf#page=168"
  ],
  "H": [
    "Aitchison 等 · 重读海森伯 1925 年论文，式（8）及振幅乘法",
    "https://faculty.cst.temple.edu/~tuf43817/PHYS3701/Heisenberg1925Interpretation.pdf#page=3"
  ],
  "L": [
    "波特兰州立大学 · Photoelectric Effect，莱纳德的强度实验",
    "https://web.pdx.edu/~egertonr/ph311-12/peeffect.htm"
  ],
  "E": [
    "OpenStax · University Physics 3，§6.2 光电效应，图 6.9、图 6.10",
    "https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect"
  ],
  "M": [
    "Millikan · 光电法直接测量普朗克常数，1916 年，第 372–374 页",
    "https://staff.emu.edu.tr/huriyegursel/en/Documents/Robert%20A.%20Millikan%201916.pdf#page=20"
  ],
  "Q": [
    "滨松光子学 · Photomultiplier Tubes 手册，§4.1 光阴极量子效率",
    "https://www.hamamatsu.com/content/dam/hamamatsu-photonics/sites/documents/99_SALES_LIBRARY/etd/PMT_handbook_v4E.pdf#page=52"
  ],
  "N": [
    "NIST · 2022 CODATA 基本物理常数",
    "https://physics.nist.gov/cuu/pdf/wall_2022.pdf"
  ],
  "Bo": [
    "OpenStax · University Physics 3，§6.4 氢原子的玻尔模型，能级关系",
    "https://openstax.org/books/university-physics-volume-3/pages/6-4-bohrs-model-of-the-hydrogen-atom"
  ],
  "N1": [
    "NIST · Atomic Spectroscopy，辐射跃迁概率与谱线强度",
    "https://physics.nist.gov/Pubs/AtSpec/node17.html"
  ],
  "N2": [
    "NIST · Atomic Spectroscopy，式（27）至（29），寿命与分支比",
    "https://physics.nist.gov/Pubs/AtSpec/node18.html"
  ],
  "AMP": [
    "IBM Quantum Learning · 单系统的复振幅、测量与连续两步运算",
    "https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information"
  ],
  "BASE": [
    "MIT RES.18-011 · §24.3 线性算符的换基公式",
    "https://ocw.mit.edu/courses/res-18-011-algebra-i-student-notes-fall-2021/mit18_701f21_full_lec_new.pdf#page=122"
  ],
  "PHA": [
    "IBM Quantum Learning · 整体相位与可区分性",
    "https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/quantum-circuits/limitations-on-quantum-information"
  ],
  "TU": [
    "代尔夫特理工大学 · Introduction to quantum mechanics，§1.4 厄米算符与对易子",
    "https://interactivetextbooks.tudelft.nl/introduction-to-quantum-mechanics/content/introduction.html"
  ],
  "U": [
    "OpenStax · University Physics 3，§7.2 位置与动量的不确定性关系",
    "https://openstax.org/books/university-physics-volume-3/pages/7-2-the-heisenberg-uncertainty-principle"
  ],
  "W": [
    "OpenStax · University Physics 3，§7.1 波函数与区间概率",
    "https://openstax.org/books/university-physics-volume-3/pages/7-1-wave-functions"
  ],
  "PA": [
    "加州大学圣迭戈分校 PHYS 142 · 第 10–11 页，路径相位与作用量",
    "https://courses.physics.ucsd.edu/2019/Spring/physics142/Labs/Lab6/CM2006_lectures.pdf#page=10"
  ],
  "FP": [
    "Feynman · 非相对论量子力学的时空方法，1948 年",
    "https://doi.org/10.1103/RevModPhys.20.367"
  ],
  "RUTH": [
    "Embry-Riddle · Rutherford Scattering，瞄准距离与偏转角",
    "https://physicsx.erau.edu/Courses/CoursesF2025/PS405/Lectures/Chapter%2011/Rutherford%20Scattering.pdf#page=1"
  ],
  "BEAM": [
    "马萨诸塞大学 · 电子束的静电偏转，板长与屏距",
    "https://people.umass.edu/physlabs/labresources/P184/manuals/Ex4_184_E_Beam.pdf#page=1"
  ],
  "BAL": [
    "NIST · 氢同位素的莱曼系和巴耳末系，表 3",
    "https://www.nist.gov/system/files/documents/srd/jpcrd382009565p.pdf#page=8"
  ],
  "GAUSS": [
    "普林斯顿大学 PHY 505 · 高斯波包与二次相位",
    "https://bernevig.lab.princeton.edu/teaching/phy505-week09.pdf#page=10"
  ],
  "Nwave": [
    "路易斯安那州立大学 · 等间隔波数的叠加",
    "https://www.math.lsu.edu/~shipman/courses/09B-7380/Notes2.pdf#page=1"
  ],
  "Fwave": [
    "肯塔基大学 · 第 8 讲，离散波数与波包重复周期",
    "https://www.pa.uky.edu/~crawford/phy520/L08-gaussian.pdf#page=1"
  ],
  "PATH": [
    "MIT 8.321 · 第 11 讲，按作用量为路径赋相位",
    "https://ocw.mit.edu/courses/8-321-quantum-theory-i-fall-2017/ea27e6d1653b49990d3d9d317d570328_MIT8_321F17_lec11.pdf"
  ],
  "RITZ": [
    "MIT 光谱实验室 · 跃迁与频率组合",
    "https://web.mit.edu/spectroscopy/history/history-quantum.html"
  ],
  "RUTH0": [
    "Rutherford · 粒子散射与原子结构，1911",
    "https://www.lnl.infn.it/wp-content/uploads/Articolo_Rutherford_1911.pdf"
  ]
};

// 00-foundation.js
// Shared canvas primitives. Coordinates and type sizes are always logical pixels.
{
const PI = Math.PI, TAU=2*PI;
function clip(x,a=0,b=1){return x<a?a:x>b?b:x}
function mix(a,b,t){return a+(b-a)*t}
function remap(x,a,b){return clip((x-a)/(b-a))}
function ease(x){x=clip(x);return x*x*(3-2*x)}
function stage(f,a,b){return ease(remap(f,a,b))}
function hash(n){let i=Math.imul((n|0)^0x7df17a9,0x45d9f3b);i=Math.imul(i^(i>>>16),0x45d9f3b);return ((i^(i>>>16))>>>0)/4294967296}
function alpha(hex,x){return hex.length===7?hex+Math.round(255*clip(x)).toString(16).padStart(2,'0'):hex}
function fmt(v,d=2){if(!Number.isFinite(v))return '—';if(Math.abs(v)<.5*10**(-d))v=0;return v.toFixed(d).replace('-','−')}
function sign(v,d=2){return (v>=.5*10**(-d)?'+':'')+fmt(v,d)}
function superscript(n){return String(n).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')}
function compact(n,d=2){
 if(!Number.isFinite(n))return '—'; if(!n)return '0';
 let e=Math.floor(Math.log10(Math.abs(n))),m=n*10**(-e);if(Math.abs(+m.toFixed(d))>=10){e++;m/=10}
 if(e>=-2&&e<=2)return fmt(n,Math.max(0,d-e));
 return fmt(m,d)+'×10'+superscript(e);
}
function colwave(w){
 const ends=[[350,'9e83fe'],[400,'a780fd'],[450,'599fff'],[490,'56d9ff'],[510,'51e9bc'],[540,'9eec60'],[578,'f4df66'],[610,'ff9d56'],[656,'ff605a'],[750,'c34d52']];
 if(w<380)return '#af98ff';
 for(let i=1;i<ends.length;i++)if(w<=ends[i][0]){
   const f=remap(w,ends[i-1][0],ends[i][0]),a=ends[i-1][1],b=ends[i][1];
   return '#'+[0,2,4].map(j=>Math.round(mix(parseInt(a.slice(j,j+2),16),parseInt(b.slice(j,j+2),16),f)).toString(16).padStart(2,'0')).join('')
 }
 return '#d56252';
}
const sans='"Microsoft YaHei","PingFang SC","Segoe UI Symbol","Arial",sans-serif';
const math='"Cambria","Georgia","Segoe UI Symbol","Microsoft YaHei",serif';
const num='"Arial","Microsoft YaHei","Segoe UI Symbol",sans-serif';
function art(g){
 function save(fn){g.save();try{return fn()}finally{g.restore()}}
 function at(x,y,fn,s=1,sy=s){return save(()=>{g.translate(x,y);g.scale(s,sy);return fn()})}
 function fade(a,fn){if(a<.001)return;return save(()=>{g.globalAlpha*=clip(a);return fn()})}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function round(x,y,w,h,r,c,b=null,d=1){
   r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);
   g.arcTo(x+w,y,x+w,y+r,r);g.lineTo(x+w,y+h-r);g.arcTo(x+w,y+h,x+w-r,y+h,r);g.lineTo(x+r,y+h);
   g.arcTo(x,y+h,x,y+h-r,r);g.lineTo(x,y+r);g.arcTo(x,y,x+r,y,r);g.closePath();finish(c,b,d);
 }
 function finish(c,b,d=1){if(c){g.fillStyle=c;g.fill()}if(b){g.lineWidth=d;g.strokeStyle=b;g.stroke()}}
 function grad(x,y,X,Y,stops){let v=g.createLinearGradient(x,y,X,Y);for(const [pos,c] of stops)v.addColorStop(pos,c);return v}
 function rad(x,y,r,stops){let v=g.createRadialGradient(x,y,0,x,y,Math.max(1e-4,r));for(const [pos,c] of stops)v.addColorStop(pos,c);return v}
 function dot(x,y,r,c,b=null,d=1){if(r<=0)return;g.beginPath();g.arc(x,y,r,0,TAU);finish(c,b,d)}
 function oval(x,y,rx,ry,c,b=null,d=1){if(rx<=0||ry<=0)return;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);finish(c,b,d)}
 function arc(x,y,r,a,b,c,d=2,rev=false){if(r<=0)return;g.beginPath();g.arc(x,y,r,a,b,rev);finish(null,c,d)}
 function glow(x,y,r,c,p=.6){if(r<=0)return;dot(x,y,r,rad(x,y,r,[[0,alpha(c,p)],[.38,alpha(c,p*.45)],[1,alpha(c,0)]]))}
 function path(pts,c,d=2,dash=null,fill=null){
   if(!pts||pts.length<2)return;
   if(dash)g.setLineDash(dash);
   g.beginPath();g.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)g.lineTo(...pts[j]);
   if(fill)g.closePath();finish(fill,c,d);if(dash)g.setLineDash([]);
 }
 function line(x,y,X,Y,c,d=2,dash=null){if(dash)g.setLineDash(dash);g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);finish(null,c,d);if(dash)g.setLineDash([])}
 function arrow(x,y,X,Y,c,d=3,size=12,both=false,dash=null){
   let len=Math.hypot(X-x,Y-y);if(len<1e-5){dot(x,y,.65*d,c);return}
   let A=(X-x)/len,B=(Y-y)/len;size=Math.min(size,len*(both?.43:.72));
   line(x+(both?A*size*.8:0),y+(both?B*size*.8:0),X-A*size*.8,Y-B*size*.8,c,d,dash);
   function tip(X,Y,a,b){path([[X,Y],[X-size*a+.42*size*b,Y-size*b-.42*size*a],[X-size*a-.42*size*b,Y-size*b+.42*size*a]],null,0,null,c)}
   tip(X,Y,A,B);if(both)tip(x,y,-A,-B)
 }
 function text(str,x,y,size,color,weight=500,align='left',maxW=0,family=sans){
   str=String(str);if(!str)return;
   g.textAlign=align;g.textBaseline='middle';let h=size;
   g.font=weight+' '+h+'px '+family;
   if(maxW>0){let w=g.measureText(str).width;if(w>maxW){h=Math.floor(size*maxW/w*10)/10;g.font=weight+' '+h+'px '+family}}
   g.fillStyle=color;g.fillText(str,x,y);
 }
 function ti(t,x,y,z,c,wt=600,max=0,font=sans){text(t,x,y,z,c,wt,'center',max,font)}
 function tr(t,x,y,z,c,wt=600,max=0,font=sans){text(t,x,y,z,c,wt,'right',max,font)}
 function fig(t,x,y,z,c,align='center',max=0,wt=600){text(t,x,y,z,c,wt,align,max,num)}
 function mt(t,x,y,z,c,align='center',max=0,wt=500){text(t,x,y,z,c,wt,align,max,math)}
 function clipRect(x,y,w,h,fn){return save(()=>{g.beginPath();g.rect(x,y,w,h);g.clip();return fn()})}
 function plot(x,y,w,h,fx,fy,samples=320,from=0,to=1){
   const pts=[];if(to<=from)return pts;
   for(let j=0;j<=samples;j++){let t=mix(from,to,j/samples);pts.push([x+w*fx(t),y+h*(1-fy(t))]);}return pts
 }
 function haloText(str,x,y,z,c,bg,wt=600,align='center'){
   save(()=>{g.font=wt+' '+z+'px '+sans;g.textAlign=align;g.textBaseline='middle';g.strokeStyle=bg;g.lineWidth=8;g.strokeText(str,x,y);g.fillStyle=c;g.fillText(str,x,y)})
 }
 return {g,save,at,fade,rect,round,finish,grad,rad,dot,oval,arc,glow,path,line,arrow,text,ti,tr,fig,mt,clipRect,plot,haloText}
}
function range(key,label,min,max,step,digits=0,unit='',show){return {type:'range',key,label,min,max,step,digits,unit,...(show?{show}:{})}}
function choice(key,label,options,show){return {type:'choice',key,label,options,...(show?{show}:{})}}
function button(label,run,show,disabled){return {type:'button',label,run,...(show?{show}:{}),...(disabled?{disabled}:{})}}
function preset(label,values){return typeof values==='function'?{label,run:values}:{label,values}}
function refs(...ids){return ids.map(k=>T.sources[k])}
function bindLab(lab){
 const original=lab.draw;
 lab.draw=function(g,s,f){let a=art(g);return a.save(()=>{g.lineJoin='round';g.lineCap='round';a.rect(0,0,f.w,f.h,lab.bg);return original(a,s,f)})};
 Q.addLab(lab);
}
function bindFilm(view,id,fn){view[id]=function(g,f,meta){let a=art(g);return a.save(()=>{g.lineJoin='round';g.lineCap='round';fn(a,f,meta)})}}
Object.assign(T,{PI,TAU,clip,mix,remap,ease,stage,hash,alpha,fmt,sign,compact,superscript,colwave,sans,math,num,art,range,choice,button,preset,refs,bindLab,bindFilm});
}

// 10-models.js
// SI constants, exact h/e/c/k. Labeled laboratory model units are used at the boundary.
{
 const {TAU,PI,clip} = T;
 const h=6.62607015e-34, e=1.602176634e-19, c=299792458, kb=1.380649e-23;
 const me=9.1093837139e-31,mp=1.67262192595e-27,eps=8.8541878188e-12;
 const hbar=h/TAU,hc=h*c*1e9/e,RH=10973731.568157/(1+me/mp),EI=RH*h*c/e;
 const fTHz=nm=>c*.001/nm;
 // abscissa: micrometres (axis 0) or THz (axis 1), ordinate: MW per square metre per abscissa unit.
 function spectrum(t,q,axis=0,rj=false){
    if(!(q>0&&t>0))return 0;
    if(axis===0){
       const L=q*1e-6;
       if(rj)return TAU*c*kb*t/(L**4)*1e-12;
       return TAU*h*c*c/(L**5*Math.expm1(h*c/(L*kb*t)))*1e-12;
    }
    const f=q*1e12;
    if(rj)return TAU*f*f*kb*t/(c*c)*1e6;
    return TAU*h*f**3/(c*c*Math.expm1(h*f/(kb*t)))*1e6;
 }
 function peak(t,axis=0){return axis===0 ? h*c*1e6/(kb*t*4.965114231744276) : 2.8214393721220787*kb*t/(h*1e12)}
 // Assumed emission density is uniform in longitudinal kinetic energy. Reverse voltage is negative.
 function photo(nm,W,power,voltage){
   let photon=hc/nm,kmax=photon-W,emits=kmax>1e-12 && power>0;
   const sat=emits?power*100/photon:0; // 10 percent yield and power in microwatts, nA
   const fraction=emits?clip(1+voltage/kmax):0;
   return {photon,frequency:fTHz(nm),emits,kmax:emits?kmax:null,sat,current:sat*fraction, fraction, voltage};
 }
 function scan(nm,W,power){
   const max=photo(nm,W,power,0);if(!max.emits)return null;
   for(let i=1;i<=250;i++){
     const x=photo(nm,W,power,-i/100);
     if(x.current===0)return {nm,lo:(i-1)/100,hi:i/100};
   }
   return null
 }
 function fit(rows){
   // Inputs are [wavelength (nm), potential (V)]. Fit a free intercept in THz units.
   if(!rows||rows.length<2)return null;
   let points=rows.map(([nm,V])=>[fTHz(nm),V]);
   let n=points.length,x0=0,y0=0;for(let [x,y] of points){x0+=x/n;y0+=y/n}
   let xx=0,yy=0,xy=0;
   for(let [x,y] of points){xx+=(x-x0)**2;yy+=(y-y0)**2;xy+=(x-x0)*(y-y0)}
   if(xx<1e-13)return null;
   let m=xy/xx,b=y0-m*x0;let residuals=points.map(([x,y])=>y-(b+m*x));
   let ss=residuals.reduce((a,t)=>a+t*t,0);
   return {m,b,q:m*1e-12,planck:m*1e-12*e,r2:yy>1e-24?clip(1-ss/yy):null,rms:Math.sqrt(ss/n),residuals,points,x0,y0};
 }
 const historical=[[546.1,-2.05],[433.9,-1.49],[404.7,-1.30],[365,-.92],[312.6,-.39],[253.5,.51]];
 function histData(s){return historical.slice(0,s.n).map(([nm,V],i)=>[nm,V+s.offset+(i===s.k?s.err:0)])}
 // Repulsive Coulomb hyperbola, incoming direction +x and impact at y=b. Distances in fm.
 const kGold=(e/(4*PI*eps))*1e9*2*79;
 function scattered(energy,b,ratioMode=false){
   const a=kGold/(2*energy);if(ratioMode)b*=a;
   const r=b/a,d=Math.hypot(1,r),theta=2*Math.atan2(a,b);
   return {a,b,r,d,theta,deg:theta*180/PI,closest:a*(1+d),energy};
 }
 function hyper(p,q){
   const {a,b,r,d}=p;
   return [-a+a*(r*r*Math.sinh(q)-Math.cosh(q))/d,b*(1+Math.exp(q)/d)];
 }
 function hyperTime(p,limit,t){
   // Kepler-type parametrization. The time derivative in q is proportional to radius.
   const end=p.d*Math.sinh(limit)+limit,tau=(2*t-1)*end;
   let q=Math.asinh(tau/p.d);
   for(let i=0;i<5;i++)q-=(p.d*Math.sinh(q)+q-tau)/(p.d*Math.cosh(q)+1);
   return q
 }
 // Deflection of an electron moving in the +x direction. Top minus bottom potential deflects upward.
 function beam(U,V){ // mm, mm and volts
    const L=40,d=20,D=60;
    let y=x=>x<=0?0:U*(x<=L?x*x:L*(2*x-L))/(4*d*V);
    return {L,d,D,y,exit:y(L),dy:y(L+D),vyvx:U*L/(2*d*V),field:-U/(d*1e-3),speed:Math.sqrt(2*e*V/me)}
 }
 function hydrogen(n,f=2){
   const a=-EI/n**2,b=-EI/f**2,energy=a-b;
   return {n,f,a,b,energy,nm:hc/energy};
 }
 // Two-step composition and projected probabilities in a real two-dimensional subspace.
 const rt=Math.SQRT1_2;
 const matrices={X:[[0,1],[1,0]],Z:[[1,0],[0,-1]],H:[[rt,rt],[rt,-rt]]};
 function act(M,v){return [M[0][0]*v[0]+M[0][1]*v[1],M[1][0]*v[0]+M[1][1]*v[1]]}
 const stateFromDeg=d=>[Math.cos(d*PI/180),Math.sin(d*PI/180)];
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1];
 function operate(pair,theta,basis){
    const [l,r]=['XZ','XH','ZH'][pair],a=matrices[l],b=matrices[r],v=stateFromDeg(theta),axis=stateFromDeg(basis);
    const row=(a,b)=>{const w=act(a,v),out=act(b,w),p=clip(dot(out,axis)**2);return {w,out,p}};
    const first=row(a,b),second=row(b,a);
    return {l,r,v,a,b,axis,first,second,overlap:clip(Math.abs(dot(first.out,second.out)))}
 }
 function diffAt(x,w,family=0){
    const u=x/w,base=Math.exp(-.5*u*u),val=family?u*base:base;
    const der=family?(1-u*u)*base/w:-u*base/w;
    return {x,val,der,dThenX:x*der,xThenD:val+x*der,delta:val}
 }
 function gaussian(sx,beta){
   const sk=Math.hypot(1,beta)/(2*sx);
   return {sx,beta,sk,sp:sk*1e9*hbar,product:sx*sk,phase:x=>beta*(x/sx)**2/4};
 }
 const bell=(x,s)=>Math.exp(-x*x/(2*s*s));
 function components(n,dk,mode=0,sig=.65){
   let terms=[],norm=0;
   for(let j=0;j<n;j++){
       let k=((j%2)?1:-1)*Math.ceil(j/2)*dk;
       let amp=mode===1?Math.exp(-((sig*k)**2)):1;
       terms.push([k,amp]);norm+=amp;
   }
   let profile=(x)=>{
      if(mode===2)return bell(x,sig);
      if(mode===0){const u=dk*x/2,D=n*Math.sin(u);return Math.abs(D)<1e-10?1:(Math.sin(n*u)/D)**2}
      let re=0,im=0;
      for(let i=0;i<n;i++){let v=terms[i],phi=v[0]*x;re+=v[1]*Math.cos(phi);im+=v[1]*Math.sin(phi)}
      return (re*re+im*im)/(norm*norm)
   };
   return {n,dk,mode,sig,terms,norm,profile,period:mode!==2&&n>=2?TAU/dk:null,zero:mode===0&&n>=2?TAU/(n*dk):null}
 }
 function paths(Tfs,d,n){
   let x=0,y=0,rows=[];
   for(let j=0;j<n;j++){
     const pos=(j%2?1:-1)*Math.ceil(j/2)*d;
     const phi=2*me*(pos*1e-9)**2/(Tfs*1e-15*hbar);
     let u=Math.cos(phi),v=Math.sin(phi);
     rows.push({pos:pos||0,phi,u,v,x,y});x+=u;y+=v;
   }
   return {rows,n,Tfs,d,x,y,norm:Math.hypot(x,y)}
 }
 Object.assign(T,{h,e,c,kb,me,mp,eps,hbar,hc,RH,EI,fTHz,spectrum,peak,photo,scan,fit,historical,histData,scattered,hyper,hyperTime,beam,hydrogen,
  matrices,act,operate,diffAt,gaussian,bell,components,paths});
}

// 20-tube.js
// Side view of the same teaching phototube for screen and film.
{
 const {PI,TAU,clip,mix,fmt,sign,alpha,colwave,hash,photo}=T;
 const glass='#88dbec',elec='#ffd584',blue='#7de6fa',ice='#dff7ff',soft='#accece';
 function tube(a,x,y,width,o){
    const {g,line,rect,dot,oval,round,path,grad,rad,glow,arrow,text,ti,tr,fig,save,fade,clipRect}=a;
    let scale=width/840;
    let {nm=450,W=2.2,power=1,U=.2,t=0,font=23,particle=null,showField=true,fieldLabel=true}=o;
    const p=photo(nm,W,power,U),c=colwave(nm),z=font/scale;
    let cy=199,tx=170,rx=670;
    a.at(x,y,()=>{
      // Evacuated envelope, ground glass, conductor feedthroughs.
      const chrome=grad(0,cy-10,0,cy+10,[[0,'#506271'],[.3,'#e1eced'],[.6,'#8fa8ae'],[1,'#344e5c']]);
      round(14,cy-9,tx-14,18,7,chrome);round(rx,cy-9,824-rx,18,7,chrome);
      for(const lx of [62,753]) {
        round(lx-20,cy-26,48,52,19,alpha(glass,.19),alpha(glass,.38),1.8);
        round(lx-12,cy-23,30,46,12,null,alpha('#efffff',.33),1.8)
      }
      round(63,61,714,276,105,grad(0,61,0,336,[[0,'#aacfd944'],[.043,'#e1fbff33'],[.15,'#237c9127'],[.46,'#31869b14'],[.72,'#30697916'],[.93,'#9dffff14'],[1,'#7dc0d240']]),'#a4deedb0',2.2);
      round(71,69,698,260,98,null,'#b6edff31',1.5);
      round(97,78,199,16,8,grad(97,0,310,0,[[0,'#b7eafa00'],[.37,'#dbf9ff38'],[1,'#dbf9ff00']]));
      line(165,68,639,68,'#d0f7ff44',2.3);
      line(172,328,660,328,'#bce8f552',2.1);
      // Incident light. Wavelength controls hue. Width and intensity are illustrative.
      if(power>0){
        let f=clip(.44+.52*power/2.5);
        let v=grad(420,45,tx+10,195,[[0,alpha(c,.05)],[.41,alpha(c,.21*f)],[1,alpha(c,.63*f)]]);
        path([[393,45],[492,45],[193,242],[171,190]],null,0,null,v);
        for(let j=0;j<4;j++){
          const q=j/3,X=395+q*87,Y=46,xx=180+q*10,yy=188+q*47;
          line(X,Y,xx,yy,alpha(c,.2+.38*f),1.55);
          const phase=((j*.273+t*.71)%1);
          const pc=mix(.05,.97,phase);
          arrow(mix(X,xx,pc-.09),mix(Y,yy,pc-.09),mix(X,xx,pc),mix(Y,yy,pc),alpha('#f6fbff',.8*f),2.4,8);
        }
        glow(184,198,70,c,.48*f);
      }
      for(const right of [false,true]){
        let xg=right?rx:tx,metal=right?'#c1e8fa':'#fddfa0';
        let v=grad(xg-20,0,xg+20,0,[[0,'#324656'],[.23,'#a9bac8'],[.46,'#edf5f3'],[.64,'#8599a2'],[1,'#394d5b']]);
        let ox=right?10:-10;
        oval(xg+ox,cy,25,105,v,'#dae8eea0',1.8);
        oval(xg,cy,20,103,grad(0,cy-103,0,cy+103,[[0,'#33464b'],[.28,alpha(metal,.95)],[.57,right?'#61798c':'#b2864e'],[1,'#233547']]),alpha(metal,.9),2.3);
        line(xg+(right?-15:15),134,xg+(right?-15:15),264,alpha(metal,.6),2);
        if(!right)for(let k=0;k<16;k++){
           let yy=132+k*8.7;line(xg+1,yy,xg+12,yy-3,alpha('#312919',.32),1.5);
        }
      }
      // Planar field and force. The collector's sign is taken relative to the cathode.
      const s=Math.sign(U),show=o.voltageKnown!==false;
      if(showField && s && show){
        for(let iy of [117,280]){
          const wid=104,cy2=iy;
          for(let cx of [299,435,571])arrow(cx+wid*s/2,cy2,cx-wid*s/2,cy2,'#8edeefaf',2.1,10);
        }
      }
      if(fieldLabel&&show){
        let str=U===0?'无外场':s>0?'电场向左':'电场向右';
        ti(str,427,304,z,blue,600,234)
      }
      if(particle){
         let cx=tx+20+460*particle.position, y=cy;
         if(particle.ghost!==undefined)line(tx+19,y,tx+20+460*particle.ghost,y,'#ffe3a991',1.6,[4,7]);
         if(particle.trace!==false)line(tx+20,y,cx,y,grad(tx+20,y,cx+1,y,[[0,'#ffd48018'],[1,'#ffd480b0']]),4);
         glow(cx,y,42,elec,.78);dot(cx,y,12,elec,'#fff4dc',1.5);line(cx-5,y,cx+5,y,'#432702',3);
         if(particle.label)ti(particle.label,cx,y-35,24,elec)
      }else if(p.emits){
        const count=Math.max(4,Math.round(15*power));
        for(let j=0;j<count;j++){
           const K=p.kmax*(j+.44)/count,a0=Math.sqrt(K),through=K+U>0;
           const life=through?1/(a0+Math.sqrt(K+U)):-2*a0/U;
           const t0=(hash(j+203)*life+t*.65)%life;
           const xx=clip(2*a0*t0+U*t0*t0);
           const sx=188+461*xx,sy=cy+(hash(32+j)-.5)*122;
           const vel=(a0+U*t0);
           let q=clip(Math.abs(vel)*.66+.2,.12,.86),tail=23*vel;
           if(Math.abs(tail)>1.5)line(sx-tail,sy,sx,sy,grad(sx-tail,sy,sx,sy,[[0,'#ffd58400'],[1,alpha(elec,q)]]),2.6);
           glow(sx,sy,12,elec,.53);dot(sx,sy,3.5,elec);dot(sx-.7,sy-.7,1.8,'#fff6dc');
        }
      }
      if(show&&U!==0){
        const cond=s>0?['−','+']:['+','−'];
        for(let j=0;j<2;j++){
           const x=j?704:134,y=cy;
           dot(x,y,16,'#0a2632ce','#daeff58a',1.5);
           ti(cond[j],x,y,30,'#e1f9ff',700)
        }
      }
      ti('光阴极',tx,27,z,ice,600,205);
      ti('收集极',rx,27,z,ice,600,205);
      ti(o.lightCaption || (Math.round(nm)+' nm'),430,27,z,ice,600,245);
      if(o.note)ti(o.note,427,cy,z*1.05,ice,700,380);
    },scale);
    return {left:x+14*scale,right:x+824*scale,wire:y+cy*scale,bottom:y+337*scale};
 }
 function photocircuit(a,r,s,o={}){
   const {rect,line,dot,oval,round,path,grad,glow,arrow,text,ti,tr,fig}=a;
   const {w,h,narrow:n}=r;
   const V=s.polarity*s.v,p=photo(s.nm,s.W,s.power,V);
   const W=n?w-20:Math.min(w-32,915),x=(w-W)/2;
   let tub=tube(a,x,n?7:4,W,{nm:s.nm,W:s.W,power:s.power,U:V,t:s.time,font:n?22:23,
     note:s.power<=0?'光源关闭':!p.emits?'无光电子出射':null});
   let ywire=n?348:465,xa=n?146:296,xb=n?408:679;
   let left=tub.left,right=tub.right;
   path([[left,tub.wire],[left,ywire],[right,ywire],[right,tub.wire]],'#80a9b2',3.9);
   [left,right].forEach(t=>{dot(t,tub.wire,6,'#bad0d6');dot(t,tub.wire,2.8,'#54777e')});
   // The power supply is in series. Conventional current through it travels from cathode to collector.
   if(p.current>0)arrow(xa+(n?105:152),ywire,xb-(n?105:152),ywire,elec,3.6,14);
   let bw=n?191:265,bh=n?139:116;
   const instrument=(x,label,value,color)=>{
     round(x-bw/2,ywire-bh/2,bw,bh,13,grad(0,ywire-bh/2,0,ywire+bh/2,[[0,'#355160'],[.04,'#253e4f'],[1,'#122e41']]),'#638893',1.8);
     for(let r of [-1,1])dot(x+r*(bw/2-13),ywire-bh/2+14,3.2,'#8aaab2');
     ti(label,x,ywire-bh*.25,n?21:20,'#c1d8df',600,bw-28);
     round(x-bw*.448,ywire-6,bw*.896,bh*.46,6,'#071b26','#52707d',1);
     fig(value,x,ywire-6+bh*.235,n?30:34,color,'center',bw*.85);
   };
   instrument(xa,'光电流表',p.current>0&&p.current<.005?'＜0.01 nA':fmt(p.current)+' nA',elec);
   instrument(xb,'板间电源',sign(V)+' V',blue);
   if(n){
     const m=ywire+113;
     ti('收集极电势减去阴极电势',w/2,m,22,'#b9d9dd');
     line(55,m+39,w-55,m+39,'#739ba4',2);
     for(let j=-2;j<=2;j++){
       const xx=w/2+j*(w-110)/5;
       line(xx,m+33,xx,m+47,'#b0cbd1',2);
       fig(sign(j,0),xx,m+68,21,soft,'center')
     }
     const p0=w/2+V*(w-110)/5;
     dot(p0,m+39,8,blue,'#e3f6ff',2);
     ti(V<0?'反向电压 · 电子减速':V>0?'正向电压 · 帮助收集':'零偏压 · 无外加电场',w/2,588,24,'#ebf4f1',600)
   }
 }
 Object.assign(T,{tube,photocircuit});
}

// 21-fit.js
{
  const {mix,fmt,clip,alpha,fit}=T;
  function fitNumber(v,d=3){
     if(!Number.isFinite(v))return '—';
     if(v===0||Math.abs(v)>=.01&&Math.abs(v)<1000)return fmt(v,d);
     return T.compact(v,2)
  }
  function tickPlan(low,high,goal=5){
    if(high<=low){low-=.5;high+=.5}
    const d0=(high-low)/goal,p=10**Math.floor(Math.log10(d0));
    const d=[1,2,2.5,5,10].find(u=>u*p>=d0*.97)*p;
    const lo=Math.floor(low/d)*d,hi=Math.ceil(high/d)*d;
    const n=Math.round((hi-lo)/d);
    return {lo,hi,items:Array.from({length:n+1},(_,i)=>+((lo+i*d).toPrecision(9)))}
  }
  function cartesian(a,{x,y,w,h},ox,oy,opts={}){
    const {line,text,fig,tr,ti}=a,ink=opts.ink||'#d9ebf3',grid=opts.grid||alpha(ink,.18),z=opts.z||20;
    const X=u=>x+w*(u-ox.lo)/(ox.hi-ox.lo),Y=v=>y+h*(oy.hi-v)/(oy.hi-oy.lo);
    for(let u of ox.items) {
      let ix=X(u);line(ix,y,ix,y+h,grid,1.2);
      fig(opts.xfmt?opts.xfmt(u):fmt(u,0),ix,y+h+z*1.15,z,ink,'center',opts.xcap||0,500)
    }
    for(let u of oy.items) {
      let iy=Y(u);
      line(x,iy,x+w,iy,u===0?alpha(ink,.57):grid,u===0?1.7:1.2);
      fig(opts.yfmt?opts.yfmt(u):fmt(u,1),x-z*.57,iy,z,ink,'right',opts.ycap||0,500)
    }
    line(x,y,x,y+h,alpha(ink,.65),1.7);
    line(x,y+h,x+w,y+h,alpha(ink,.65),1.7);
    if(opts.ytitle)text(opts.ytitle,x,y-z*1.65,z+1,ink,600);
    if(opts.xtitle)ti(opts.xtitle,x+w/2,y+h+z*2.72,z+1,ink,600);
    return {X,Y,x,y,w,h}
  }
  function plotFit(a,b,rows,conf={}){
    const {line,path,dot,clipRect,fig,haloText,text,tr,ti}=a;
    const {ink='#d6edf1',guide='#7cdcef',accent='#ffcd77',bg='#0a2030',z=20,history=false,sel=-1,noLine=false,amount=1,narrow=false}=conf;
    const pts=rows.map(([nm,v])=>[T.fTHz(nm),v]);
    let xlo=Math.min(...pts.map(p=>p[0])),xhi=Math.max(...pts.map(p=>p[0]));
    let ylo=Math.min(...pts.map(p=>p[1])),yhi=Math.max(...pts.map(p=>p[1]));
    const dx=Math.max(10,xhi-xlo),dy=Math.max(.04,yhi-ylo);
    let ox=conf.ox||(history?{lo:450,hi:1250,items:[500,700,900,1100,1200].filter(u=>u!==1200||!narrow)}:
     (pts.length<2?{lo:470,hi:1010,items:[500,650,800,950]}:tickPlan(xlo-.09*dx,xhi+.09*dx,narrow?3.4:5.1)));
    let oy=conf.oy||(history?{lo:-2.55,hi:1.05,items:[-2.5,-2,-1.5,-1,-.5,0,.5,1].filter(v=>!narrow||Number.isInteger(v))}:
     (pts.length<2?{lo:0,hi:2.2,items:[0,.5,1,1.5,2]}:tickPlan(Math.min(0,ylo-.12*dy),yhi+.12*dy,narrow?4:5)));
    const xdec=ox.items.length>1&&ox.items[1]-ox.items[0]<1?2:0;
    const ydec=oy.items.length>1&&oy.items[1]-oy.items[0]<.1?3:2;
    const {X,Y,x,y,w,h}=cartesian(a,b,ox,oy,{ink,z,
      xtitle:conf.xtitle||'频率  ν  /  THz',ytitle:conf.ytitle||(history?'图 6 电势  /  V':'遏止电压大小  /  V'),
      yfmt:v=>fmt(v,history?1:ydec),xfmt:u=>fmt(u,xdec),ycap:conf.ycap??z*3.15,xcap:conf.xcap??(b.w/(ox.items.length-1))*.92});
    let model=fit(rows),base=conf.base?fit(conf.base):null;
    function drawLine(m,r,c,d,dash=null){
       if(!m||r<=0)return;
       const hi=mix(ox.lo,ox.hi,r);
       line(x,Y(m.m*ox.lo+m.b),X(hi),Y(m.m*hi+m.b),c,d,dash)
    }
    clipRect(x-2,y-3,w+4,h+6,()=>{
      if(base){
        drawLine(base,1,alpha(ink,.56),2.4,[7,8]);
        base.points.forEach(([u,v])=>dot(X(u),Y(v),z*.36,bg,alpha(ink,.63),2));
      }
      if(!noLine)drawLine(model,amount,guide,z*.18);
    });
    pts.forEach(([u,v],j)=>{
       const px=X(u),py=Y(v);
       const active=j===sel;
       if(active)dot(px,py,z*.75,null,alpha(accent,.96),z*.09);
       dot(px,py,z*.36,accent,bg,z*.1);
       if(conf.labels){
         const align=px-x>z*4.48?'right':'left';
         const offset=align==='right'?-z*1.01:py<y+h-z*2.25?z*1.12:-z*1.14;
         haloText(fmt(rows[j][0],0)+' nm',px+(align==='right'?-1:1)*z*.60,py+offset,z,ink,bg,500,align)
       }
    });
    return {model,X,Y,x,y,w,h}
  }
  function fitBoard(a,lab,s,r,rows,hist){
    const {text,ti,tr,fig,line}=a;
    let {w,h,narrow:n}=r, dark=!hist,ink=dark?'#e5f6fc':'#233443',bg=lab.bg,
       teal=dark?'#70dfeb':'#167379',amber=dark?'#ffce75':'#a8471c';
    const model=fit(rows);
    const notReady=rows.length<3||!model;
    const spaced=rows.length===3&&rows.every((r,i)=>rows.every((q,j)=>i===j||Math.abs(r[0]-q[0])>=25));
    text(hist?'1916  ·  图 6 读图':s.mode===1?(s.demo?'三波长快扫  ·  截止上界':'模拟自测  ·  截止上界'):'手录数据  ·  有效读数',n?24:42,36,n?24:27,ink,700);
    tr(hist?'带符号电势':rows.length+' 组读数',w-(n?24:42),36,n?22:23,teal);
    line(n?24:42,69,w-(n?24:42),69,alpha(ink,.25),1.6);
    const box=n?{x:96,y:148,w:w-143,h:280}:{x:101,y:153,w:w-452,h:282};
    const compare=hist&&(Math.abs(s.offset)>1e-12||Math.abs(s.err)>1e-12);
    plotFit(a,box,rows,{history:hist,sel:hist?s.k:-1,ink,guide:teal,accent:amber,bg,z:n?21:21,narrow:n,
       noLine:notReady,base:compare?T.historical.slice(0,s.n):null,labels:!hist&&spaced&&s.mode===1});
    const vals=[
      [hist?'选中波长':n?'斜率 mV/THz':'直线斜率',hist?fmt(rows[Math.min(s.k,rows.length-1)][0],1)+' nm':notReady?'—':fitNumber((model?.m??0)*1e3,3)+(n?'':' mV/THz')],
      [hist?(n?'斜率 mV/THz':'读图斜率'):'纵截距',notReady?'—':hist?fmt(model.m*1e3,3)+(n?'':' mV/THz'):fitNumber(model.b,3)+' V'],
      ['h  /  (10⁻³⁴ J·s)',notReady||model.planck<=0?'—':fitNumber(model.planck*1e34,3)]];
    if(n){
      line(24,515,w-24,515,alpha(ink,.25),1.5);
      let pos=[.19,.51,.83];
      vals.forEach(([t,v],i)=>{ti(t,w*pos[i],542,20,ink,500,165);fig(v,w*pos[i],584,i===2?31:24,i===2?amber:teal,'center',170)})
    } else {
      let left=w-285;
      vals.forEach(([t,v],i)=>{text(t,left,144+i*119,21,ink,500);fig(v,left,189+i*119,i===2?42:31,i===2?amber:teal,'left',248)});
      if(compare){line(left,490,left+48,490,ink,2,[8,7]);text('原读数拟合',left+63,490,21,ink)}
    }
    if(!rows.length)ti('等待录入',box.x+box.w/2,box.y+box.h/2,28,ink);
  }
  Object.assign(T,{fitNumber,tickPlan,cartesian,plotFit,fitBoard});
}

// 22-electron.js

// Single electron. Gap L=10 mm. u is a signed square root of the kinetic energy in eV.
// With dτ/dt = sqrt(e/(2m))/L, dξ/dτ = 2u, du/dτ = U where ξ = x/L.
{
 const {clip,fmt,sign,alpha,tube,me,e}=T;
 const L=.010,rate=1e-9*Math.sqrt(e/(2*me))/L,speedScale=Math.sqrt(2*e/me)/1000;
 const k0=.20,voltage=.85;
 function oneState(){
   const u=Math.sqrt(k0+voltage*.25);
   return {onePolarity:1,oneV:voltage,oneT:.25/(Math.sqrt(k0)+u)/rate,oneX:.25,oneU:u,
         oneEvent:'flight',oneApplied:voltage,oneChanges:0,oneAt:null,onePrevious:null}
 }
 const beforeContact=s=>s.oneEvent==='collected'||s.oneEvent==='returned';
 function startOne(s){
   s.oneT=0;s.oneX=0;s.oneU=Math.sqrt(k0);s.oneEvent='flight';
   s.oneApplied=oneBias(s);s.oneChanges=0;s.oneAt=null;s.onePrevious=null;s.running=false
 }
 const oneBias=s=>s.onePolarity*s.oneV;
 function switchOne(s){
   const previous=s.oneApplied;s.oneApplied=oneBias(s);
   if(beforeContact(s)||previous===oneBias(s))return;
   s.oneAt=s.oneX;s.oneChanges++;s.onePrevious=previous;
 }
 function stepOne(s,ns){
   if(beforeContact(s)){s.running=false;return}
   const U=oneBias(s),xi=s.oneX,u=s.oneU;
   let tau=rate*ns,event='flight';
   if(U===0&&u===0){s.oneEvent='atRest';s.running=false;return}
   if(U*u<0){
      const turn=-u/U;
      if(tau>=turn){tau=turn;event='turn'}
   }
   const target=xi+2*u*tau+U*tau*tau;
   if(target>=1-1e-12&&u+U*tau>=-1e-12){
      const vf=Math.sqrt(Math.max(0,u*u+U*(1-xi)));
      tau=(1-xi)/(u+vf);
      event='collected'
   }else if(target<=1e-12&&u+U*tau<=1e-12){
      const vf=-Math.sqrt(Math.max(0,u*u-U*xi));
      tau=-xi/(u+vf);
      event='returned'
   }
   s.oneT+=tau/rate;s.oneU=event==='turn'?0:u+U*tau;
   s.oneX=event==='collected'?1:event==='returned'?0:clip(xi+2*u*tau+U*tau*tau);
   s.oneEvent=event;if(event!=='flight')s.running=false;
 }
 function oneRead(s){
    let U=oneBias(s),v=s.oneU*speedScale,truth=beforeContact(s);
    let hint=s.oneEvent==='collected'?'已到达收集极，保留到达前一刻的速度。':s.oneEvent==='returned'?'已回到光阴极，保留到达前一刻的速度。':
      s.oneEvent==='turn'?'速度恰为零，已自动暂停。检查极性，继续运行可看到电子接下来向哪边运动。':
      s.oneEvent==='atRest'?'速度和电场都为零，电子保持静止。改变电压后再运行。':
      U*v<0?'电子正减速。点击运行，将在速度恰好为零或触及极板时暂停。':
      U*v>0?'电子正加速。可切换极性，观察速度是否突变。':'电场不改变当前速度。';
    if(!truth&&v===0&&U===0)hint='电子静止且没有外电场。改变电压后再运行。';
    if(!truth&&v===0&&U!==0&&s.oneEvent!=='turn')hint='当前速度为零。开始运行，电子向受力方向运动。';
    return {stats:[['板间电压',sign(U)+' V'],['离开阴极',fmt(s.oneX*10,3)+' mm'],[truth?'到达前速度':'水平速度',sign(v,1)+' km/s'],['已飞行',fmt(s.oneT,2)+' ns']],
       status:hint,note:'单电子模式独立于稳态电流表。间距 10 mm，光子波长 450 nm，电子初动能 0.20 eV。朝右为正，播放时间放慢。'}
 }
 function oneSnapshot(s){
    return {'来源':'理想模拟','视图':'单个电子','波长 (nm)':450,'逸出功 (eV)':2.2,'板距 (mm)':10,
      '初动能 (eV)':k0,'收集极电压 (V)':oneBias(s),'飞行时间 (ns)':s.oneT,'距阴极 (mm)':s.oneX*10,
      '水平速度 (m/s)':s.oneU*speedScale*1000,'当前动能 (eV)':s.oneU**2,'电压改变次数':s.oneChanges,
      '上次改变位置 (mm)':s.oneAt===null?'':10*s.oneAt,'上次改变前的电压 (V)':s.onePrevious??'',
      '事件':{flight:'飞行',turn:'瞬时静止',atRest:'静止',collected:'到达收集极',returned:'返回光阴极'}[s.oneEvent]}
 }
 function oneDraw(a,s,r){
    const {line,ti,text,tr,fig,arrow,dot,glow}=a,{w,narrow:n}=r;
    const U=oneBias(s),z=n?21:22,velocity=s.oneU*speedScale,stopped=beforeContact(s);
    const cx=n?10:17,cy=n?11:1,width=n?w-20:925,scale=width/840;
    tube(a,cx,cy,width,{nm:450,W:2.20,power:1,U,t:s.oneT*.066,font:z,particle:{position:s.oneX,ghost:s.oneAt??0},fieldLabel:false});
    let px=cx+scale*(190+460*s.oneX),py=cy+scale*199;
    if(s.oneAt!==null)dot(cx+scale*(190+460*s.oneAt),py,6.5,null,'#ffe3b4',1.7);
    let end=px+Math.sign(velocity)*Math.min(scale*108,Math.abs(velocity)*.235*scale);
    if(Math.abs(end-px)>2)arrow(px,py-33*scale,end,py-33*scale,'#ffe0a4',3.7,13);
    else dot(px,py-33*scale,4,'#ffe0a4');
    const ink='#effbff',gold='#ffdb90',mint='#8ce8e3',gray='#c8dce3',red='#ffbaba',dx=n?2:4;
    const direction=t=>t>0?'向右':t<0?'向左':'为零';
    const fields=[
       ['电场',-Math.sign(U),mint,direction(-U)],
       ['电子受力',Math.sign(U),red,direction(U)],
       [stopped?'到达前速度':'电子速度',clip(velocity/700,-1,1),gold,sign(velocity,1)+' km/s'],
       ['常规电流方向',-Math.sign(velocity),ink,direction(-velocity)]
    ];
    line(26,n?246:388,w-26,n?246:388,'#385b70',1.6);
    for(let j=0;j<fields.length;j++){
       let [label,d,c,val]=fields[j],X=((j%dx)+.5)*w/dx,Y=n?286+137*Math.floor(j/dx):420;
       ti(label,X,Y,z,gray,500);
       let col=n?95:84,yy=Y+39;
       line(X-col,yy,X+col,yy,'#3d6272',1.8);line(X,yy-10,X,yy+10,'#8faebb',2.1);
       if(Math.abs(d)<.002)dot(X,yy,4.6,c);
       else arrow(X,yy,X+d*col,yy,c,4.1,15);
       ti(val,X,Y+79,n?23:24,c,600,221)
    }
    if(n){
       text('板间 '+sign(U,2)+' V',24,580,23,ink,600);
       tr('飞行 '+fmt(s.oneT,2)+' ns',535,580,23,ink,600)
    }
    if(!n){
       ti('板间 '+sign(U,2)+' V      ·      飞行 '+fmt(s.oneT,2)+' ns',w/2,538,21,gray,500)
    }
 }
 Object.assign(T,{oneState,beforeContact,startOne,oneBias,switchOne,stepOne,oneRead,oneSnapshot,oneDraw});
}

// 25-thermal.js
{
 const {alpha,fmt,PI,TAU,mix,clip,peak,spectrum,superscript}=T;
 function sourceFurnace(a,x,y,r,t,shine=1){
    const {g,glow,rad,dot,arc,line,path,oval}=a;
    const color=t<2300?'#ff692d':t<4600?'#ffb75b':t<6500?'#ffe2a3':'#e8f6ff';
    const b=clip((t-500)/7200);
    glow(x,y,r*1.55,color,.11+.14*b);
    dot(x,y,r,rad(x-.28*r,y-.35*r,r*1.5,[[0,'#84919b'],[.38,'#414654'],[.7,'#282731'],[1,'#0f141c']]),'#a79f90',Math.max(1,r*.012));
    const thick=r*.035;
    for(let j=0;j<60;j++){
       let q=TAU*j/60,r0=r*(j%5?.91:.86);
       line(x+r0*Math.cos(q),y+r0*Math.sin(q),x+r*.962*Math.cos(q),y+r*.962*Math.sin(q),j%5?'#717481':'#e7cba9',j%5?1:2.2);
    }
    dot(x,y,r*.81,'#121724','#c6aaaa',1.7);
    for(let j=0;j<12;j++){
       let q=j*PI/6;
       arc(x,y,r*.706,q+.032,q+PI/6-.034,alpha(color,.16+b*.42),r*.12)
    }
    const heat=rad(x,y,r*.658,[[0,'#fff6d7'],[.31,alpha(color,.52+b*.45)],[.55,'#da5a29'],[.8,'#521d1a'],[1,'#21141b']]);
    dot(x,y,.64*r,heat,color,r*.021);
    for(let j=0;j<3;j++)arc(x,y,(.47+j*.055)*r,-PI*.84,-PI*.28,alpha('#ffd6a0',.27),.012*r);
    dot(x,y,.365*r,'#502728','#ffdfaf',.016*r);
    const core=rad(x,y,.345*r,[[0,t>5500?'#f9fbff':color],[.84,color],[1,'#ff913c']]);
    dot(x,y,.336*r,core);
    glow(x,y,r*.67,color,clip(.68+b*.25)*shine);
    for(let j=0;j<6;j++){
      let q=TAU*j/6+PI/12;
      const X=x+r*.82*Math.cos(q),Y=y+r*.82*Math.sin(q);
      dot(X,Y,r*.045,'#222532','#9c9994',.95);
      line(X-.023*r,Y-.014*r,X+.023*r,Y+.014*r,'#7e8993',1.3)
    }
 }
 const ranges=[
   {lo:.2,hi:50,yd:[-6,6],ys:[-6,-4,-2,0,2,4,6],xs:[.2,.5,1,2,5,10,20,50],xn:[.2,.5,1,2,5,10,50]},
   {lo:5,hi:1500,yd:[-6,2],ys:[-6,-4,-2,0,2],xs:[5,10,25,50,100,250,500,1000],xn:[5,15,50,150,500,1500]}
 ];
 function heatBox(n){return n?{x:84,y:229,w:442,h:243}:{x:327,y:113,w:585,h:318}}
 function thermalX(b,m,x){const d=ranges[m];return d.lo*(d.hi/d.lo)**clip((x-b.x)/b.w)}
 function heatPlot(a,b,o){
    const {x,y,w,h}=b,{temp:t,axis:m=0,z=21,narrow:n=false,ref=null,classic=true,cursor:q=1,reveal=.2,markPeak=true,showCursor=true,markEdges=true}=o;
    const {ink='#dfe9f1',grid='#344053',amber='#ffc064',blue='#73d4ee'}=o;
    const {clipRect,line,text,tr,ti,dot,path,rect,grad,fig}=a;
    let d=ranges[m],log=Math.log10,low=d.yd[0],high=d.yd[1],ymid=(low+high)*.5;
    let X=u=>x+w*log(u/d.lo)/log(d.hi/d.lo),Y=p=>y+h*(high-clip(log(p),low-1,high+1))/(high-low);
    for(let q0 of (n?d.xn:d.xs)){
      let px=X(q0);
      line(px,y,px,y+h,grid,1);
      fig(String(q0),px,y+h+1.16*z,z,ink,'center',0,500)
    }
    for(let e0 of d.ys) {
      let py=Y(10**e0);line(x,py,x+w,py,grid,1.2);
      tr(e0===0?'1':'10'+superscript(e0),x-z*.5,py,z,ink,500)
    }
    text(m?'按频率  ·  MW / (m²·THz)':'按波长  ·  MW / (m²·μm)',x,y-z*1.62,z+1,ink,500);
    ti(m?'频率  ν  /  THz':'波长  λ  /  μm',x+w/2,y+h+2.78*z,z+1,ink,500);
    let xcut=X(clip(reveal,d.lo,d.hi)),pp=peak(t,m);
    const pts=(temp,rj=false)=>{let out=[];for(let j=0;j<=370;j++){let Xp=mix(xcut,x+w,j/370),q=thermalX(b,m,Xp);out.push([Xp,Y(spectrum(temp,q,m,rj))])}return out};
    clipRect(x-.6,y-.6,w+1.2,h+1.2,()=>{
      const curve=pts(t);
      path([...curve,[x+w,y+h],[xcut,y+h]],null,0,null,grad(0,y,0,y+h,[[0,alpha(amber,.22)],[1,alpha(amber,.012)]]));
      if(classic)path(pts(t,true),blue,z*.15,[z*.43,z*.34]);
      if(ref!==null&&ref!==t)path(pts(ref),'#b0a8ff',z*.14,[z*.14,z*.33]);
      path(curve,amber,z*.18);
      if(ref!==null&&ref===t)path(curve,'#514291',z*.09,[z*.28,z*.30]);
      if(pp>=reveal&&markPeak){
         let xp=X(pp),yp=Y(spectrum(t,pp,m));
         dot(xp,yp,z*.28,amber,ink,1.8);
         path([[xp-z*.29,yp-z*.87],[xp,yp-.44*z],[xp+.29*z,yp-.87*z]],'#fcf2d5',2.8);
      }
    });
    line(x,y,x,y+h,'#b5c8d6',1.8);line(x,y+h,x+w,y+h,'#b5c8d6',1.8);
    if(markEdges&&spectrum(t,d.lo,m)<10**low&&reveal<=d.lo) {
       const pt=pts(t).find(v=>v[1]<=y+h);
       if(pt)a.arrow(pt[0]+z*.28,y+h-z*.87,pt[0],y+h-2,amber,2.6,z*.42)
    }
    if(showCursor&&q>=reveal-1e-8){
       const px=X(q),py=Y(spectrum(t,q,m)),yy=Y(spectrum(t,q,m,true)),r=.31*z;
       line(px,y,px,y+h,alpha(ink,.74),1.7,[4,5]);
       dot(px,clip(py,y,y+h),r,amber,'#1e2032',2.2);
       if(classic)path([[px-r,yy-r],[px+r,yy-r],[px+r,yy+r],[px-r,yy+r]],blue,1.7,null,alpha(blue,Math.abs(py-yy)<2*r?.22:.95))
    }
    return {X,Y,pp}
 }
 Object.assign(T,{sourceFurnace,thermalX,heatPlot,heatBox})
}

// 30-orbits.js

// Geometric illustrations used by both labs and films. The gold charge is the origin.
{
 const {PI,TAU,clip,mix,fmt,sign,alpha,scattered,hyper,hyperTime,beam,hydrogen,colwave}=T;
 // The asymptotes meet at (-a,b). Preserve a common scale in both directions.
 function orbitFrame(box,p,other=null){
   const {x,y,w,h}=box,aa=Math.max(p.a,other?.a||0),bb=Math.max(p.b,other?.b||0);
   const ox=x+w*.56,oy=y+h*.737,sc=Math.min(h*.14/aa,h*.644/(bb+aa*1.63),w*.118/aa);
   const X=t=>ox+sc*t,Y=t=>oy-sc*t;
   const lim=Math.acosh(Math.max(1.08,(Math.hypot(w*.59,h*.78)/sc/p.a-1)/p.d));
   return {sc,ox,oy,X,Y,lim};
 }
 function orbit(a,box,p,o={}){
   const {x,y,w,h}=box,{z=22,progress=.5,ref=null,grid=true,angle=1,guide=1,distance=1,peri=1,tail=1,showAll=true,ring=true,slot=null}=o;
   const {line,path,dot,glow,clipRect,arc,arrow,mt,fade,rad,grad,ti}=a;
   const {sc,ox,oy,X,Y,lim}=orbitFrame(box,p,ref),bX=X(-p.a),bY=Y(p.b),u=p.a*sc;
   const amber='#ffcb69',cyan='#8de4eb',ink='#faf4e7',mint='#a8efb2',dark='#181a2a',plum='#d6a2ff';
   let time=hyperTime(p,lim,progress),center=hyper(p,time).map((r,j)=>j?Y(r):X(r));
   const drawPart=(r,q0,q1,count)=>{
     let pts=[];
     for(let j=0;j<=count;j++){
       let [X1,Y1]=hyper(r,mix(q0,q1,j/count));pts.push([X(X1),Y(Y1)])
     }
     return pts
   };
   clipRect(x,y,w,h,()=>{
     let step=Math.max(1,Math.ceil(14/u))*u;
     if(grid){
        for(let j=-Math.ceil(w/step);j<w/step;j++)line(ox+j*step,y,ox+j*step,y+h,j?'#38394a':'#494755',1);
        for(let j=-Math.ceil(h/step);j<h/step;j++)line(x,oy+j*step,x+w,oy+j*step,j?'#38394a':'#5f5763',1);
        for(let j=1;j<=6;j++)dot(ox,oy,j*u,null,alpha(amber,.102),1.5);
     }
     glow(ox,oy,Math.max(2*u,z*2),amber,.105);
     if(ref){
        const rlim=Math.acosh(Math.max(1.1,(Math.hypot(w*.59,h*.78)/sc/ref.a-1)/ref.d));
        path(drawPart(ref,-rlim,rlim,200),plum,z*.13,[z*.30,z*.26])
     }
     fade(guide,()=>{
        line(x,bY,x+w,bY,alpha(cyan,.85),z*.091,[z*.36,z*.3]);
        if(p.b>0)line(ox,oy,ox,bY,alpha(cyan,.76),z*.062,[3,4]);
        let bx=x+z*.45;
        if(bX-bx>2.2*z)arrow(bx,bY,bx+2*z,bY,cyan,z*.13,z*.5);
     });
     const rx=bX+Math.cos(p.theta)*Math.hypot(w,h),ry=bY-Math.sin(p.theta)*Math.hypot(w,h);
     fade(angle,()=>{
        dot(bX,bY,z*.12,cyan);
        line(bX,bY,rx,ry,cyan,z*.095,[z*.36,z*.28]);
        const r=Math.min(1.06*u,bY-y-.12*z),an=p.theta;
        if(r>4){
          let wedge=[[bX,bY]];
          for(let k=0;k<=48;k++)wedge.push([bX+r*Math.cos(an*k/48),bY-r*Math.sin(an*k/48)]);
          path(wedge,null,0,null,alpha(cyan,.18));
          arc(bX,bY,r,0,-an,cyan,z*.12,true);
          if(r*an>z*.9&&an<PI-.05){
            let q=an*.56,dist=Math.min(r+z*.71,(bY-y-.54*z)/Math.sin(q));
            if(dist>r+z*.4)mt('θ',bX+dist*Math.cos(q),bY-dist*Math.sin(q),1.15*z,cyan)
          }
        }
     });
     if(showAll)path(drawPart(p,-lim,lim,250),alpha(amber,.48),z*.128);
     const pts=drawPart(p,-lim,time,184);
     if(progress>0){
        path(pts,alpha(amber,.125),z*.45);path(pts,amber,z*.17);
        if(tail>0&&time>-lim+.06)path(drawPart(p,Math.max(-lim,time-.5),time,32),'#fff1ae',z*.235*tail);
     }
     fade(peri,()=>{
       let q=hyper(p,0);line(ox,oy,X(q[0]),Y(q[1]),mint,z*.12,[z*.23,z*.18]);
       dot(X(q[0]),Y(q[1]),z*.229,'#1f2c3e',mint,z*.11)
     });
     const rr=Math.min(z*.58,.46*u),ra=Math.min(z*.34,.40*u);
     if(p.b>0)fade(distance,()=>{
       let offset=Math.min(w*.22,Math.max(1.18*u,z*2.6)),sx=ox+offset;
       line(ox,oy,sx+z*.27,oy,alpha(cyan,.66),1.6);
       if(oy-bY>z*.34)arrow(sx,bY,sx,oy,cyan,z*.12,z*.42,true);
       if(oy-bY>.54*z)mt('b',sx+.7*z,(oy+bY)*.5,z*1.13,cyan);
     });
     if(slot!==null){
       let bx=X(slot);line(bx,Y(p.b),bx,Y(p.b)+z*.52,cyan,z*.11)
     }
     if(ring){glow(ox,oy,2.8*rr,amber,.5);dot(ox,oy,rr*1.34,null,alpha(amber,.58),z*.048)}
     dot(ox,oy,rr,rad(ox-rr*.38,oy-rr*.38,rr*1.44,[[0,'#fff4c3'],[.48,'#ffc047'],[1,'#993e15']]),'#ffdc94',1.4);
     if(rr>z*.35){line(ox-rr*.45,oy,ox+rr*.45,oy,'#76431f',2.3);line(ox,oy-rr*.45,ox,oy+rr*.45,'#76431f',2.3)}
     if(progress>0&&progress<1){
       glow(...center,ra*4,amber,.68);dot(...center,ra,'#fff1a9','#ffce78',1.5);
     }
   });
   return {sc,ox,oy,X,Y,lim,center,bX,bY,u};
 }
 function crtFrame(box){
    let {x,y,w,h}=box;
    const dx=w/144,dy=h/53,xi=x+dx*23.2,yi=y+h/2;
    const X=t=>xi+dx*t,Y=t=>yi-dy*t;
    return {dx,dy,X,Y}
 }
 function crt(a,box,U,V,o={}){
   const {x,y,w,h}=box,{z=22,guide=true,dotProgress=1,signs=1,base=true,prev=null,stamp=null,marker=1,trace=1}=o;
   const {line,path,rect,dot,glow,clipRect,grad,oval,arrow,fig,fade,ti,round}=a;
   const {dx,dy,X,Y}=crtFrame(box),model=beam(U,V),ink='#d2ede4',mint='#90fac3',pos='#ffc28c',neg='#98c5ff';
   const tube=grad(0,Y(25),0,Y(-25),[[0,'#19444b'],[.07,'#0b3038'],[.40,'#061a22'],[.78,'#082126'],[.94,'#0c3338'],[1,'#255059']]);
   const body=[[X(-20),Y(9)],[X(-7),Y(9)],[X(-3),Y(15)],[X(43),Y(15)],[X(91),Y(24.5)],[X(100),Y(24.5)],[X(100),Y(-24.5)],[X(91),Y(-24.5)],[X(43),Y(-15)],[X(-3),Y(-15)],[X(-7),Y(-9)],[X(-20),Y(-9)],[X(-20),Y(9)]];
   path(body,'#57808a',1.7,null,tube);
   path([[X(48),Y(14.7)],[X(91),Y(23)],[X(98),Y(23)]],'#426571',z*.085);
   line(X(-18),Y(8),X(-8),Y(8),alpha(ink,.38),1.5);
   const metal=grad(X(-20),0,X(-9),0,[[0,'#406978'],[.38,'#94b6bb'],[.48,'#41657b'],[.74,'#344755'],[1,'#c2cecb']]);
   round(X(-20),Y(5),dx*12,dy*10,2,metal,'#648b93',1);
   for(let j=-19;j<=-11;j+=2)line(X(j),Y(4.3),X(j),Y(-4.3),'#22404a',dx*.53);
   rect(X(-9),Y(2),dx*3,dy*4,'#132b34');line(X(-6),Y(2.3),X(-6),Y(-2.3),'#d4e4e0',2.2);
   glow(X(-7),Y(0),z*.67,mint,.42);
   for(let j=50;j<=90;j+=10){
      let d=13+(j-45)*.19;
      line(X(j),Y(d),X(j),Y(-d),'#24434a',1,[2,5])
   }
   for(let j=-20;j<=20;j+=5){
      let xx=Math.max(44,44+(Math.abs(j)-14)*5.2);
      line(X(xx),Y(j),X(100),Y(j),'#204449',1,[2,5])
   }
   for(let side of [-1,1]){
     let up=side===1,top=up?Y(12.3):Y(-10),col=side*U>0?pos:(side*U<0?neg:'#c2cece');
     const plate=grad(0,top,0,top+dy*2.3,[[0,'#a1bbc1'],[.23,col],[.34,alpha(col,.85)],[.65,'#475763'],[1,'#425160']]);
     rect(X(0),top,dx*40,dy*2.3,plate);line(X(0),top,X(40),top,col,z*.078);
     fade(signs,()=>{
       if(U!==0){
         for(let j=5;j<=35;j+=10){
            let sx=X(j),sy=Y(17.4*side),r=z*.31;
            line(sx-r,sy,sx+r,sy,col,z*.122);if(side*U>0)line(sx,sy-r,sx,sy+r,col,z*.122);
         }
       }
     })
   }
   if(U&&guide)fade(.48+.34*clip(Math.abs(U)/45),()=>{
      for(let j=6;j<=36;j+=14){
         let direction=Math.sign(U);arrow(X(j),Y(8*direction),X(j),Y(-8*direction),'#99cbef',z*.107,z*.48,false,[4,5])
      }
   });
   if(base)line(X(-6),Y(0),X(104),Y(0),alpha('#f4eee0',.66),1.75,[z*.3,z*.26]);
   const screen=grad(X(98.5),0,X(103),0,[[0,'#1d5147'],[.26,'#6aa592'],[.66,'#24564f'],[1,'#102e37']]);
   round(X(98.7),Y(24.8),dx*4.3,49.6*dy,Math.min(3,dx),screen,'#6ea392',1.6);
   for(let j=-20;j<=20;j+=2){
      let width=j%10===0?3:1.7;
      line(X(103),Y(j),X(103+width),Y(j),j%10===0?ink:'#62988d',j%10===0?1.8:1);
      if(j%10===0)fig(sign(j,0),X(107.3),Y(j),z,ink,'left',12.7*dx,500)
   }
   const track=(p,end)=>{let pts=[[X(-6),Y(0)]];for(let j=0;j<=80;j++){let u=Math.min(end,40)*j/80;pts.push([X(u),Y(p.y(u))])}if(end>40)pts.push([X(end),Y(p.y(end))]);return pts};
   if(prev!==null) {
      const bp=beam(prev.U,prev.V);
      path(track(bp,100),'#ffca85',z*.11,[z*.27,z*.21]);
      dot(X(100),Y(bp.dy),z*.37,null,'#ffca85',z*.105)
   }
   fade(trace,()=>{
      let ps=track(model,100*dotProgress);
      path(ps,alpha(mint,.086),z*.64);path(ps,alpha(mint,.165),z*.29);path(ps,'#acffcf',z*.119);
      if(stamp!==null){
         let pt=clip(stamp)*100;
         glow(X(pt),Y(model.y(pt)),z*.78,mint,.76);dot(X(pt),Y(model.y(pt)),z*.224,'#f7ffe9')
      }
   });
   if(dotProgress>=.999)fade(marker,()=>{
      glow(X(100),Y(model.dy),1.4*z,mint,.92);glow(X(100),Y(model.dy),.79*z,mint,.92);
      oval(X(100),Y(model.dy),z*.17,z*.31,'#efffbd','#a9fcbb',1.3);
   });
   return {dx,dy,X,Y,model};
 }
 // True linear scale in vacuum wavelengths, with illustrative line widths and brightness.
 function comb(a,box,o={}){
   const {x,y,w,h}=box,{z=22,target=3,opacity=()=>1,selected=null,tick=true,lo=380,hi=690,ticks=[400,500,600],labels=false,showValue=false,framed=true,thick=1}=o;
   const {line,rect,clipRect,grad,glow,dot,path,round,fade,ti,fig}=a;
   let X=nm=>x+w*(nm-lo)/(hi-lo);
   if(framed)round(x-6,y-6,w+12,h+12,z*.22,'#080b16','#43485c',1.8);
   clipRect(x,y,w,h,()=>{
      rect(x,y,w,h,grad(0,y,0,y+h,[[0,'#050715'],[.5,'#090919'],[1,'#040715']]));
      for(let n=7;n>=3;n--){
        let p=hydrogen(n),px=X(p.nm),c=colwave(p.nm),b=clip(opacity(n));
        if(px<x||px>x+w||b<.001)continue;
        fade(b,()=>{
           const halo=z*.93;
           rect(px-halo,y,2*halo,h,grad(px-halo,0,px+halo,0,[[0,alpha(c,0)],[.44,alpha(c,.12)],[.5,alpha(c,.52)],[.56,alpha(c,.12)],[1,alpha(c,0)]]));
           const r=thick*z*(n===target?.12:.072);
           rect(px-r,y,r*2,h,c);
           line(px,y+.12*h,px,y+.88*h,alpha('#f8ecf5',n===target?.43:.17),r*.7)
        })
      }
   });
   if(tick)for(let k of ticks){
     let p=X(k);line(p,y+h+6,p,y+h+z*.61,'#b8c6db',1.8);
     fig(k,p,y+h+1.37*z,z,'#becde2','center',0,500)
   }
   if(selected!==null){
      const p=X(hydrogen(selected).nm);
      path([[p-z*.32,y+h+z*.62],[p,y+h+z*.15],[p+z*.32,y+h+z*.62]],'#ffc76c',z*.135);
   }
   if(target&&labels){
      let p=X(hydrogen(target).nm),color=colwave(hydrogen(target).nm);
      path([[p-z*.31,y-z*.70],[p,y-z*.20],[p+z*.31,y-z*.70]],color,z*.135);
      if(showValue)fig(fmt(hydrogen(target).nm,1)+' nm',p,y-z*1.55,z*1.13,color);
   }
   return X
 }
 function hLevel(a,box,o={}){
   const {x,y,w,h}=box,{z=22,n=3,show=1,travel=1,axisMark=true,labels=true,extent=7,strong='#ff9987',arrowX=.55,energy=false,arrowUp=false,unknown=false,base=true,light=1}=o;
   const {line,fig,ti,mt,tr,arrow,fade,glow,dot,grad}=a;
   const ink='#fceee6',p=hydrogen(n);
   const yHi=0,yLo=-T.EI/4;
   let Y=E=>y+h*(yHi-E)/(yHi-yLo);
   const X=x+w*arrowX;
   const endLabel=labels&&energy?w*.74:w;
   const levels=[];
   for(let j=2;j<=extent;j++){
      let E=-T.EI/(j*j),py=Y(E),ly=py;
      levels.push({j,E,py,ly})
   }
   let floor=y;
   for(let j=levels.length-1;j>=0;j--){levels[j].ly=Math.max(levels[j].py,floor);floor=levels[j].ly+z*1.16}
   if(axisMark) {
      line(x,y,x+endLabel,y,'#737e98',1.5,[6,5]);
   }
   for(let pt of levels){
      let {j,E,py,ly}=pt,on=j===n&&!unknown,hide=j===2&&!base;
      const c=on?strong:j===2?'#e6ebf9':'#79869e';
      let k=hide?0:on?Math.max(show,.5):1;
      fade(k,()=>{
         if(on||j===2)rectGlow(a,x,py,endLabel,z,c);
         line(x,py,x+endLabel,py,c,z*(on?.135:j===2?.105:.071));
         if(labels){
            if(Math.abs(ly-py)>1)line(x,py,x-z*.34,ly,'#75859c',1.3);
            tr(String(j),x-z*.59,ly,z,c,600);
            if(energy){if(Math.abs(ly-py)>1)line(x+endLabel,py,x+endLabel+.5*z,ly,'#75859c',1.3);fig(fmt(E,2),x+w,ly,z,c,'right')}
         }
      });
   }
   if(!unknown&&show>0)fade(show,()=>{
      let top=Y(p.a),bot=Y(p.b);
      if(arrowUp)[top,bot]=[bot,top];
      if(travel>.01)arrow(X,top,X,mix(top,bot,travel),strong,z*.168,z*.74);
      dot(X,top,.21*z,ink,strong,2);
      glow(X,mix(top,bot,travel),1.22*z,strong,light*.68);
   });
   return {X,Y,p};
 }
 function rectGlow(a,x,y,w,z,c){a.rect(x,y-z*.30,w,z*.60,a.grad(0,y-z*.30,0,y+z*.30,[[0,alpha(c,0)],[.5,alpha(c,.15)],[1,alpha(c,0)]]))}
 Object.assign(T,{orbitFrame,orbit,crtFrame,crt,comb,hLevel});
}

// 40-algebra.js

// Evidence plates and two signed amplitudes. Ink on paper separates calculation from the apparatus views.
{
 const {PI,TAU,clip,mix,fmt,sign,alpha,peak,spectrum,photo,hydrogen,diffAt}=T;
 const paper={ink:'#183343',blue:'#1a6878',red:'#a2462d',rule:'#c7c3af',soft:'#536369',gold:'#9b6522',goldsoft:'#edc885'};
 function notebook(a,b,z=22){
   const {line,dot,rect,grad}=a,{x,y,w,h}=b;
   for(let j=y+z*.5;j<y+h;j+=z*.89)line(x,j,x+w,j,alpha(paper.blue,.075),1);
   rect(x,y,w,h,grad(x,0,x+w,0,[[0,'#d8cab988'],[.05,'#f8f0db44'],[.8,'#fff8ec10'],[1,'#d8cab938']]));
 }
 function plate(a,b,k,amount,reveal=1,o={}){
   const {x,y,w,h}=b,{z=22,showTicks=true,dots=1,axis=true,accent=paper.red,color=paper.blue}=o;
   const {line,text,tr,ti,fig,dot,arrow,fade,clipRect,path,rect,grad}=a;
   const {ink,rule,soft}=paper;
   if(k===0){
     const X=t=>x+w*t/3.4, Y=t=>y+h*(1-t/1.05);
     let profile=(temp,l)=>spectrum(temp,l)/spectrum(temp,peak(temp));
     let style=(temp,c,hold,f)=>{
        let p=peak(temp);
        let pts=[];for(let j=0;j<=230;j++){
          let l=.1+(3.4-.1)*j/230;
          pts.push([X(l),Y(profile(temp,l))])
        }
        fade(f,()=>{
            if(!hold)path([...pts,[x+w,y+h],[X(.1),y+h]],null,0,null,grad(0,y,0,y+h,[[0,alpha(c,.19)],[1,alpha(c,.02)]]));
            path(pts,c,z*.143,hold?[z*.33,z*.27]:null);
            line(X(p),Y(1),X(p),Y(0),c,z*.074,[z*.24,z*.29]);
            dot(X(p),Y(1),z*.204,c)
        })
     };
     if(axis){for(let i of [0,1,2,3]){line(X(i),y,X(i),y+h,rule,1);
       if(showTicks)fig(i,X(i),y+h+z*1.06,z,soft,'center',0,500)}
       line(x,y,x,y+h,soft,1.5);line(x,y+h,x+w,y+h,soft,1.5)}
     style(3000,color,true,dots);style(mix(3000,6000,amount),accent,false,reveal);
     return {X,Y};
   }
   if(k===1){
     const X=t=>x+w*(t-480)/340,Y=t=>y+h*(1-t/1.28);
     const F=t=>t*1e12*T.h/T.e-2.2,L=480+340*amount;
     if(axis){
        for(let i of [500,600,700,800]){line(X(i),y,X(i),y+h,rule,1);if(showTicks)fig(i,X(i),y+h+z*1.06,z,soft,'center',0,500)}
        for(let i of [0,.5,1]){line(x,Y(i),x+w,Y(i),rule,1);if(showTicks)fig(fmt(i,1),x-.54*z,Y(i),z,soft,'right',0,500)}
        line(x,y,x,y+h,soft,1.5);line(x,y+h,x+w,y+h,soft,1.5)
     }
     const thresh=2.2*T.e/T.h*1e-12;
     line(X(545),Y(F(545)),X(600),Y(F(600)),color,z*.125);dot(X(600),Y(F(600)),z*.23,color);
     fade(reveal,()=>{
        if(L>600){
           line(X(600),Y(F(600)),X(L),Y(F(L)),accent,z*.146);
           line(X(L),Y(F(L)),X(L),Y(0),accent,z*.09,[.27*z,.25*z]);
           dot(X(L),Y(F(L)),.23*z,accent)
        }
     });
     return {X,Y,F,thresh};
   }
   if(k===2){
     const X=t=>x+w*(t-.12)/2, Y=t=>y+h*(.22-t)/3.91;
     let e=j=>-T.EI/(j*j);
     for(let i of [2,3,4]){let py=Y(e(i));line(x,py,x+w,py,soft,z*.083);
        if(showTicks)fig(String(i),x-z*.55,py,z,ink,'right')}
     const pairs=[[3,2],[4,3]];
     for(let [index,[n,f]] of pairs.entries()){
       if(index&&reveal<.001)continue;
       let upper=Y(e(n)),lower=Y(e(f)),px=x+w*(index?.687:.227),c=index?accent:color;
       let yy=mix(upper,lower,index?amount:1);
       if(index===0||reveal>.02)arrow(px,upper,px,yy,c,z*.172,z*.64);
       dot(px,upper,z*.19,c)
     }
     return {X,Y};
   }
   if(k===3)return branches(a,b,amount,{z,showTicks,axis,accent,color,reveal,dots})
 }
 function branches(a,b,q,o={}){
   const {x,y,w,h}=b,{z=22,showTicks=true,axis=true,accent=paper.red,color=paper.blue,reveal=1,dots=1}=o;
   const {line,text,tr,ti,fig,dot,arrow,fade,clipRect,path,rect,grad}=a;
   const {ink,rule,soft}=paper;
   const X=t=>x+w*t/760,Y=t=>y+h*(1-t/100);
   const peaks=[hydrogen(3,1),hydrogen(3,2)];
   if(axis){
     for(let i of reveal>.01?[0,50,100]:[]){
       line(x,Y(i),x+w,Y(i),rule,1);
       if(showTicks)fig(String(i),x-z*.44,Y(i),z,soft,'right',0,500)
     }
     if(reveal>.01)line(x,y,x,y+h,soft,1.5);line(x,y+h,x+w,y+h,soft,1.65)
   }
   const labels=[];
   for(let i=0;i<2;i++){
      let p=peaks[i],px=X(p.nm),n=i?100-q:q,c=i?accent:color;
      let top=Y(mix(100,n,reveal));
      fade(dots,()=>{
         line(px,top,px,y+h,c,z*.184,reveal<.04?[z*.27,z*.25]:null);
         if(reveal>.02)dot(px,top,.20*z,c);
         if(showTicks)fig(fmt(p.nm,1),px,y+h+z*1.12,z,c);
      });
      labels.push({x:px,y:top,n,nm:p.nm,c})
   }
   return {X,Y,labels}
 }
 function matrix(a,cx,cy,name,z,color,withH=true){
   const {line,path,fig,mt,ti}=a,m=T.matrices[name];
   let r=z*1.24,h=z*1.20;
   const ox=name==='H'&&withH?z*.73:0;
   let x=cx+ox;
   for(let j of [-1,1])path([[x+j*(r-z*.20),cy-h],[x+j*r,cy-h],[x+j*r,cy+h],[x+j*(r-z*.20),cy+h]],color,z*.087);
   for(let i=0;i<=1;i++)for(let j=0;j<=1;j++){
     let t=m[i][j];if(name==='H')t*=Math.SQRT2;
     fig(fmt(t,0),x+(j?1:-1)*z*.56,cy+(i?1:-1)*z*.54,z,color)
   }
   if(ox){
     fig('1',cx-1.41*z,cy-.56*z,z,color);line(cx-2.08*z,cy,cx-.75*z,cy,color,z*.09);
     mt('√2',cx-1.41*z,cy+.64*z,1.03*z,color);
   }
 }
 function ampDial(a,x,y,r,v,axis,c,z=22,phase=1){
   const {line,dot,arrow,arc,fade,fig,ti,mt}=a;
   dot(x,y,r,'#ffffff59','#b3b9ad',z*.072);
   for(let j=0;j<24;j++){
     let q=TAU*j/24;
     line(x+r*.92*Math.cos(q),y-r*.92*Math.sin(q),x+r*Math.cos(q),y-r*Math.sin(q),'#b8b9a8',1)
   }
   line(x-r*.93,y,x+r*.93,y,'#c9c7b9',1.3);
   line(x,y-r*.93,x,y+r*.93,'#c9c7b9',1.3);
   const ex=x+.85*r*v[0],ey=y-.85*r*v[1];
   if(axis)fade(phase,()=>{
      const [u,w]=axis,dim=r*.96,pr=v[0]*u+v[1]*w;
      let px=x+.85*r*pr*u,py=y-.85*r*pr*w;
      line(x-dim*u,y+dim*w,x+dim*u,y-dim*w,'#85551d',z*.083,[z*.19,z*.16]);
      line(ex,ey,px,py,'#8b8269',z*.081,[3,4]);
      line(x,y,px,py,'#d6a446',z*.285);
      dot(px,py,z*.165,'#d6a446','#80551a',1.3);
   });
   arrow(x,y,ex,ey,c,z*.169,z*.54);
   dot(x,y,z*.122,c)
 }
 function derivativePlot(a,b,o={}){
   const {x,y,w,h}=b,{z=22,family=0,width=1,at=0,reveal=[1,1,0],cursor=true,top=1.4,bottom=-1.4,qMax=3,tick=true,origin=true,labels=true,project=0,showF=0,graph=0,order=[0,1,2],mixDiff=0,shades=['#78cfe1','#fabc67','#9ce6be'],lineX=true}=o;
   const {line,fig,ti,tr,text,path,dot,clipRect,fade,grad,rect}=a;
   const ink='#c7d7e0',grid='#304357',X=q=>x+w*(q/qMax+1)/2,Y=v=>y+h*(top-v)/(top-bottom);
   const evaluate=(p,j)=>[p.dThenX,p.xThenD-mixDiff*p.dThenX,p.val][j];
   if(origin){
      for(let v of [-1,0,1]){
         line(x,Y(v),x+w,Y(v),v?'#394e63':'#7d93a0',v?1.2:1.8);
         if(labels)fig(fmt(v,0),x-z*.58,Y(v),z,ink,'right',0,500)
      }
      for(let k=-qMax;k<=qMax;k++){
         line(X(k),y,X(k),y+h,k?grid:'#7590a2',k?1.2:1.7);
         if(tick)fig(fmt(k,0),X(k),y+h+z*1.12,z,ink,'center',0,500)
      }
   }
   let point=diffAt(at,width,family);
   let fy=j=>{
      let pts=[];
      for(let i=0;i<=260;i++){
        let q=(i/130-1)*qMax;
        pts.push([X(q),Y(evaluate(diffAt(q,width,family),j))])
      }
      return pts
   };
   clipRect(x-3,y-3,w+6,h+6,()=>{
      fade(showF,()=>{path(fy(2),'#e9f8f8',z*.106,[z*.21,z*.23])});
      for(let j of order){
        if(!reveal[j])continue;
        fade(reveal[j],()=>{
           const pts=fy(j);
           path([...pts,[x+w,Y(0)],[x,Y(0)]],null,0,null,alpha(shades[j],.091));
           path(pts,shades[j],z*.154,j===2&&reveal[1]?[z*.38,z*.24]:null)
        })
      }
   });
   if(cursor&&lineX){
      line(X(at),y,X(at),y+h,'#d6ebe8',z*.083,[z*.20,z*.22]);
      for(let j of order)if(reveal[j])fade(reveal[j],()=>{
         dot(X(at),Y(evaluate(point,j)),z*.273,shades[j],'#112035',z*.095)
      });
   }
   return {X,Y,point};
 }
 Object.assign(T,{paper,notebook,plate,branches,matrix,ampDial,derivativePlot});
}

// 50-waves.js

// Finite sum on a reciprocal grid, and its continuum Gaussian comparison.
{
 const {PI,TAU,clip,mix,fmt,sign,alpha,bell,components,gaussian}=T;
 const cool='#89e4d6',gold='#ffca76',ink='#f7f5ee',blue='#8ebeff',soft='#bdcada',grid='#344963';
 function intensity(a,b,p,o={}){
   const {x,y,w,h}=b,{z=22,xmax=8,mark=1,at=null,cursor=1,ref=null,highlight=0,ticks=true,showY=true,showX=true,env=0,fill=.26,axis=true,color=cool,zero=true,period=false,progress=1}=o;
   const {line,path,clipRect,fade,rect,dot,grad,fig,arrow,ti}=a;
   const X=t=>x+w*(t/xmax+1)/2,Y=t=>y+h*(1-t/1.09);
   if(axis){
      if(showY)for(let j of [0,.5,1]){
         line(x,Y(j),x+w,Y(j),grid,1.3);
         fig(j===.5?'0.5':String(j),x-.47*z,Y(j),z,soft,'right',0,500)
      }
      for(let j=-2;j<=2;j++){
         let q=xmax*j/2;line(X(q),y,X(q),y+h,j?grid:'#687e93',1.6);
         if(ticks)fig(fmt(q,0),X(q),y+h+z*1.12,z,soft,'center',0,500)
      }
      line(x,y,x,y+h,'#879dab',1.6);line(x,y+h,x+w,y+h,'#879dab',1.6)
   }
   let graph=fx=>{
      let pts=[],count=Math.max(620,Math.ceil(w*1.35));
      for(let i=0;i<=count;i++){
        const q=xmax*(2*i/count-1);pts.push([X(q),Y(fx(q))])
      }
      return pts
   };
   let top=graph(p.profile);
   clipRect(x-2,y-2,(w+4)*progress,h+4,()=>{
      if(ref){path(graph(ref.profile),blue,z*.133,[z*.38,z*.27])}
      if(env>0)fade(env,()=>path(graph(q=>bell(q,p.sig)),gold,z*.131,[z*.28,z*.24]));
      path([...top,[x+w,y+h],[x,y+h]],null,0,null,grad(0,y,0,y+h,[[0,alpha(color,fill)],[1,alpha(color,.018)]]));
      path(top,color,z*.166);
      if(highlight&&p.period)fade(highlight,()=>{
        for(let k of [-1,1])if(p.period<=xmax){
          let xp=X(k*p.period);
          a.glow(xp,Y(1),z*.98,gold,.56);dot(xp,Y(1),z*.25,gold)
        }
      });
      if(at!==null)fade(cursor,()=>{
         line(X(at),y,X(at),y+h,'#dae5ed',z*.074,[.17*z,.25*z]);
         dot(X(at),Y(p.profile(at)),z*.269,'#f2f6ef','#243048',z*.104)
      });
   });
   if(mark>0&&zero&&p.zero&&p.zero<=xmax)fade(mark,()=>{
       const r=Math.min(z*.197,Math.abs(X(p.zero)-X(0))*.41);
       for(let k of [-1,1]){
         let xp=X(p.zero*k);dot(xp,y+h,r,gold);
         line(xp,y+h-.63*z,xp,y+h-.34*z,gold,2.6)
       }
   });
   if(period&&p.period&&p.period<=xmax){
      const l=X(0),r=X(p.period),yy=Y(1)-z*.69;
      arrow(l,yy,r,yy,gold,z*.108,z*.5,true)
   }
   return {X,Y}
 }
 function stems(a,b,p,o={}){
   const {x,y,w,h}=b,{z=22,limit=Math.max(4,Math.ceil((.5*p.n+1)*p.dk/2)*2),color=cool,highlight=gold,ticks=true,peakLabel=false,env=0,mode=p.mode,stemWidth=1,selected=p.n-1}=o;
   const {line,dot,fig,path,fade,clipRect,grad}=a;
   let X=t=>x+w*(t/limit+1)/2,Y=t=>y+h*(1-t/1.1);
   for(let k of [-limit,0,limit]){
       line(X(k),y,X(k),y+h,k?grid:'#587187',1.4);
       if(ticks)fig(fmt(k,0),X(k),y+h+1.08*z,z,soft,'center',0,500)
   }
   line(x,Y(1),x+w,Y(1),grid,1.5,[.22*z,.21*z]);
   line(x,y+h,x+w,y+h,'#819aa9',1.8);
   if(peakLabel)fig('1',x-z*.53,Y(1),z,soft,'right');
   const spectrum=t=>Math.exp(-((p.sig*t)**2));
   if(mode===2||env>0){
      let pts=[];
      for(let j=0;j<=200;j++){let t=limit*(j/100-1);pts.push([X(t),Y(spectrum(t))])}
      fade(mode===2?1:env,()=>{
         path([...pts,[x+w,y+h],[x,y+h]],null,0,null,grad(0,y,0,y+h,[[0,alpha(color,.24)],[1,alpha(color,.015)]]));
         path(pts,mode===2?color:gold,z*.144,mode===2?null:[z*.21,z*.18])
      })
   }
   if(mode!==2){
      let step=X(p.dk)-X(0);
      for(let j=0;j<p.terms.length;j++){
         let [k,v]=p.terms[j],col=j===selected?highlight:color;
         if(k>limit||k< -limit)continue;
         let dx=Math.min(z*(j===selected?.163:.116),.36*step)*stemWidth;
         line(X(k),y+h,X(k),Y(v),col,dx);
         dot(X(k),Y(v),Math.min(z*(j===selected?.254:.181),.37*step)*stemWidth,col)
      }
   }
   return {X,Y,limit}
 }
 function realWave(a,b,k,wt=1,o={}){
   const {x,y,w,h}=b,{z=22,xmax=8,color=gold,phase=0}=o;
   const {line,path,clipRect}=a;
   const X=t=>x+w*(t/xmax+1)/2,Y=t=>y+h*(.5-.44*t);
   line(x,y+h*.5,x+w,y+h*.5,'#52677d',1.5);
   line(X(0),y,X(0),y+h,'#657e95',1.5,[4,5]);
   const pts=[];
   for(let j=0;j<=520;j++){let t=xmax*(j/260-1);pts.push([X(t),Y(wt*Math.cos(k*t+phase))])}
   path(pts,color,z*.105)
 }
 function density(a,b,sigma,o={}){
   const {x,y,w,h}=b,{z=22,span=4,ref=null,color=gold,previous=cool,reveal=1,band=.22,widthLine=1,dots=1,label=true,axis=true,normalized=false,refOpacity=1,at=null,peak=null,over=1}=o;
   const {line,path,clipRect,fade,rect,dot,grad,fig,arrow}=a;
   const mag=s=>normalized?1:1/(s*Math.sqrt(TAU));
   let ceiling=peak||Math.max(mag(sigma),ref?mag(ref):0)*1.12;
   const X=t=>x+w*(t/span+1)/2,Y=t=>y+h*(1-t/ceiling);
   if(axis){
      for(let j=-2;j<=2;j++){
         let q=span*j/2;
         line(X(q),y,X(q),y+h,j?'#33445d':'#62738a',j?1:1.7);
         if(label)fig(fmt(q,Number.isInteger(q)?0:1),X(q),y+h+z*1.12,z,soft,'center',0,500)
      }
      line(x,y+h,x+w,y+h,'#8ba0ad',1.8);
      line(x,y,x,y+h,'#8ba0ad',1.8)
   }
   const graph=(s,min=-span,max=span,count=248)=>{
      let pts=[];for(let j=0;j<=count;j++){
         let xx=mix(min,max,j/count);pts.push([X(xx),Y(mag(s)*bell(xx,s))])
      }
      return pts;
   };
   clipRect(x-1,y-1,w+2,h+3,()=>{
      if(ref)fade(refOpacity,()=>{
       const yy=Y(mag(ref)*Math.exp(-.5));
       for(let side of [-1,1]){
         let xx=X(side*ref);line(xx,y+h,xx,yy,alpha(previous,.70),z*.085,[z*.25,z*.23])
       }
       path(graph(ref),previous,z*.136,[z*.36,z*.22]);
      });
      fade(reveal,()=>{
        let l=X(-sigma),r=X(sigma),yy=Y(mag(sigma)*Math.exp(-.5));
        if(band)path([...graph(sigma,-sigma,sigma),[r,y+h],[l,y+h]],null,0,null,alpha(color,band));
        path(graph(sigma),color,z*.172);
        if(ref&&Math.abs(sigma-ref)<1e-8)fade(refOpacity,()=>path(graph(ref),previous,z*.095,[z*.32,z*.29]));
        for(let xx of [l,r]){
           line(xx,y+h,xx,yy,color,z*.105);
           if(dots)dot(xx,yy,z*.178,color)
        }
        if(widthLine>0)fade(widthLine,()=>{
           let ty=y+h-(y+h-yy)*.56;
           arrow(X(0),ty,X(sigma),ty,color,z*.092,z*.42,true)
        });
      });
      if(at!==null){let xx=X(at),yy=Y(mag(sigma)*bell(at,sigma));dot(xx,yy,z*.27,ink)}
   });
   return {X,Y,mag,ceiling}
 }
 function phaseChain(a,b,p,o={}){
    const {x,y,w,h}=b,{z=22,count=9,radius=Math.min(w/(count-1)*.367,h*.46),color=gold,base=cool,progress=1,compare=true,label=false,samples=2}=o;
    const {line,dot,arrow,arc,fade,fig}=a;
    let step=w/(count-1),u=y+h/2;
    for(let j=0;j<count;j++){
       let X=x+j*step,rel=samples*(2*j/(count-1)-1),ph=p.phase(rel*p.sx)*progress,rr=radius;
       dot(X,u,rr,'#122439','#4b617f',1.4);
       line(X,u-.83*rr,X,u+.83*rr,'#425875',1.3);
       line(X-.83*rr,u,X+.83*rr,u,'#425875',1.3);
       if(compare)line(X,u,X+.85*rr,u,base,z*.118,[z*.19,z*.13]);
       if(Math.abs(ph)>.04)arc(X,u,rr*.62,0,-ph,alpha(color,.63),z*.094,ph>0);
       arrow(X,u,X+.82*rr*Math.cos(ph),u-.82*rr*Math.sin(ph),color,z*.127,z*.39);
       dot(X,u,z*.093,ink);
       if(label&&[0,(count-1)/2,count-1].includes(j))fig(fmt(rel,0),X,u+rr+z*.74,z,soft)
    }
 }
 Object.assign(T,{intensity,stems,realWave,density,phaseChain})
}

// 60-paths.js

// A finite set of broken-line paths and a head-to-tail sum of unit phasors.
{
 const {PI,TAU,clip,mix,fmt,sign,alpha}=T;
 const pathColors=['#a7c8f4','#77d7dc','#ffbc71','#c4aae8','#c7db77','#eba0bd','#6be0ba','#ff9377','#8e98ef'];
 const pathColor=j=>pathColors[Math.ceil(j/2)];
 const ink='#d8e7ee',grid='#385267',muted='#97acb8',gold='#ffca70',mint='#a2efd2';
 function stairBox(b,p,maxPos=0){
   let {x,y,w,h}=b;
   let range=maxPos||Math.max(p.d*2,Math.max(...p.rows.map(it=>Math.abs(it.pos))));
   return {range,X:u=>x+w*u,Y:pos=>y+h*(.5-.403*pos/range)}
 }
 function stairs(a,b,p,o={}){
   const {x,y,w,h}=b,{z=22,faint=1,fill=.14,selected=p.n-1,show=p.n,offset=0,maxPos=0,ticks=true,drawAnchor=true,plotTime=true,single=false,mark=0,hold=0}=o;
   const {line,fig,ti,tr,text,path,arrow,clipRect,fade,dot,glow}=a;
   const {range,X,Y}=stairBox(b,p,maxPos),mid=X(.5);
   for(let side of [-1,0,1]){
      line(x,Y(side*range),x+w,Y(side*range),side?grid:'#658399',side?1.3:1.9,side?[5,6]:null);
      if(ticks)fig(side===0?'0':fmt(side*range,2),x-z*.47,Y(side*range),z,ink,'right',0,500)
   }
   line(x,y,x,y+h,'#71899a',1.6);
   line(mid,y,mid,y+h,'#6b8898',1.65,[5,6]);line(x+w,y,x+w,y+h,'#708697',1.6);
   if(plotTime)for(let t of [0,.5,1])fig(t===0?'0':fmt(t*p.Tfs,t===1?2:3),X(t),y+h+z*.93,z,ink,'center',0,500);
   const A=[x,Y(0)],B=[x+w,Y(0)];
   const ordered=p.rows.map((v,j)=>j).filter(j=>j!==selected);
   if(selected>=0&&selected<p.n)ordered.push(selected);
   for(let j of ordered){
     let r=p.rows[j],progress=clip(show-j),active=selected===j;
     if(!progress)continue;
     let yy=Y(r.pos),point=[mid,yy],c=pathColor(j),l=active?z*.168:z*.105;
     let list=progress<.5?[A,[mix(x,mid,progress*2),mix(Y(0),yy,progress*2)]]:[A,point,[mix(mid,x+w,2*progress-1),mix(yy,Y(0),2*progress-1)]];
     fade(active?1:faint,()=>{
       if(active&&progress>=.999&&fill)path(list,null,0,null,alpha(c,fill));
       path(list,c,l);
       if(progress>=.5)dot(...point,z*(active?.24:.15),c,'#102439',1.4);
       if(active&&mark>0)fade(mark,()=>{glow(...point,z*.82,c,.74);dot(...point,z*.36,null,c,2.3)})
     })
   }
   if(drawAnchor){
     for(let pt of [A,B]){dot(...pt,z*.28,'#fcf7df','#183242',z*.083);dot(...pt,z*.41,null,'#abc8cc',z*.049)}
   }
   return {range,X,Y}
 }
 function sumScale(b,rows,initial=null){
   const {x,y,w,h}=b;
   let pts=[[0,0],...rows.map(r=>[r.x+r.u,r.y+r.v])];
   if(initial)pts.push([initial.x,initial.y]);
   let xs=pts.map(t=>t[0]),ys=pts.map(t=>t[1]);
   const lo=Math.min(...xs),hi=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys);
   let dx=hi-lo,dy=top-bottom;
   const scale=Math.min(.80*w/Math.max(1.56,dx),.80*h/Math.max(1.56,dy));
   const X=q=>x+w/2+(q-(lo+hi)/2)*scale,Y=q=>y+h/2-(q-(top+bottom)/2)*scale;
   return {scale,X,Y};
 }
 function phasors(a,b,p,o={}){
   const {x,y,w,h}=b,{z=22,show=p.n,selected=p.n-1,axis=true,fill=.12,gridOn=true,faint=.79,mark=0,sum=1,reference=null,range=p,vectorOnly=false,displace=0,retina=true}=o;
   const {line,path,dot,glow,clipRect,arrow,fade}=a;
   const {scale,X,Y}=sumScale(b,range.rows,reference);
   if(gridOn){
     let nx=Math.ceil(w/scale),ny=Math.ceil(h/scale);
     let skip=Math.ceil(19/scale);
     clipRect(x,y,w,h,()=>{
        for(let j=-nx;j<=nx;j++)if(j&&j%skip===0)line(X(j),y,X(j),y+h,grid,1,[2,5]);
        for(let j=-ny;j<=ny;j++)if(j&&j%skip===0)line(x,Y(j),x+w,Y(j),grid,1,[2,5]);
        if(axis){
          arrow(x,Y(0),x+w,Y(0),'#6a859a',1.55,z*.29);
          arrow(X(0),y+h,X(0),y,'#6a859a',1.55,z*.29)
        }
     })
   }
   let dx=0,dy=0;
   if(reference){
      arrow(X(0),Y(0),X(reference.x),Y(reference.y),'#a491c9',z*.114,z*.45,false,[.26*z,.19*z])
   }
   let trail=[[X(0),Y(0)]];
   for(let j=0;j<p.rows.length;j++){
      let row=p.rows[j],v=clip(show-j);
      if(v<=0)break;
      dx=row.x+v*row.u;dy=row.y+v*row.v;
      trail.push([X(dx),Y(dy)])
   }
   if(trail.length>2&&fill)path(trail,null,0,null,alpha('#b3eed3',fill));
   if(sum>.001)fade(sum,()=>{
      if(retina)glow(X(dx),Y(dy),z*.82,mint,.42);
      arrow(X(0),Y(0),X(dx),Y(dy),mint,z*.267,z*.83);
   });
   for(let j=0;j<p.rows.length;j++){
      let row=p.rows[j],v=clip(show-j);
      if(v<=0)break;
      let x1=X(row.x),y1=Y(row.y),x2=X(row.x+v*row.u),y2=Y(row.y+v*row.v),hi=j===selected,c=pathColor(j);
      fade(hi?1:faint,()=>{
         if(!vectorOnly){
            let w0=Math.min(z*(hi?.151:.116),scale*.128),tip=Math.min(z*(hi?.62:.49),scale*.44);
            if(hi&&mark>0)line(x1,y1,x2,y2,alpha(c,.18*mark),z*.48);
            arrow(x1,y1,x2,y2,c,w0,tip);
            dot(x1,y1,Math.min(z*.121,scale*.091),c)
         }
      })
   }
   dot(X(0),Y(0),z*.154,'#f1f6ef');
   if(sum>.001)fade(sum,()=>dot(X(dx),Y(dy),z*.19,null,mint,z*.08));
   return {scale,X,Y,dx,dy};
 }
 function phaseWheel(a,cx,cy,r,phi,z,c,details=false){
   const {line,dot,arc,arrow}=a;
   dot(cx,cy,r,'#142d3d','#5f738b',1.65);
   for(let j=0;j<12;j++){
      let q=TAU*j/12;
      line(cx+.87*r*Math.cos(q),cy-.87*r*Math.sin(q),cx+.99*r*Math.cos(q),cy-.99*r*Math.sin(q),'#7c95a2',1.3)
   }
   line(cx-.90*r,cy,cx+.90*r,cy,'#4e6176',1.6);
   line(cx,cy-.90*r,cx,cy+.90*r,'#4e6176',1.6);
   arc(cx,cy,.61*r,0,-(phi%TAU),alpha(c,.56),z*.102,true);
   arrow(cx,cy,cx+.83*r*Math.cos(phi),cy-.83*r*Math.sin(phi),c,z*.148,z*.48);
   dot(cx,cy,.119*z,'#f5f4e7')
 }
 Object.assign(T,{pathColor,stairBox,stairs,sumScale,phasors,phaseWheel});
}

})(globalThis.QM);

