(function (Q) {
  'use strict';
  // The first three palette swatches also set the chapter player's margins.
  const themes = {
    ring: {bg:'#071c21', ink:'#ecfbf6', accent:'#ffcc80', cool:'#85f2c2', dim:'#abcec8', line:'#31565a', back:'#0c2c31'},
    wave: {bg:'#101c2b', ink:'#f6f6ef', accent:'#ffb572', cool:'#7dd8fe', dim:'#bbcdda', line:'#32495c', back:'#1c3243'},
    atom: {bg:'#0b152b', ink:'#f0f5ff', accent:'#ffd285', cool:'#8bdbff', dim:'#b9cce7', line:'#334b68', back:'#14253e'},
    orbit:{bg:'#f5f1e8', ink:'#152c41', accent:'#933d1e', cool:'#03696f', dim:'#475e68', line:'#b9c6c3', back:'#e8e5db'},
    spin: {bg:'#101a25', ink:'#f7f6ec', accent:'#ffc47d', cool:'#78e6dd', dim:'#bacdd0', line:'#365263', back:'#172d3c'},
    slit: {bg:'#091626', ink:'#f4f8ff', accent:'#ffcb80', cool:'#8fdbfa', dim:'#adcadb', line:'#2d506a', back:'#11283c'},
    flux: {bg:'#17172a', ink:'#fffbf3', accent:'#ffd28c', cool:'#a7d9ff', dim:'#ccc9e6', line:'#464463', back:'#282843'}
  };
  const refs = {
    nist:['NIST · CODATA 2022 基本常数简表','https://physics.nist.gov/cuu/pdf/wallet_2022.pdf'],
    tube:['电子衍射管仪器说明 · 第 2 页的石墨晶面间距、屏距与测量几何','https://community.wvu.edu/~miholcomb/Electron%20Diffraction%20Tube%20Manual.pdf#page=2'],
    electron:['日本电子 · 电子波长与加速电压的关系','https://www.jeol.com/words/emterms/20121023.071258.php'],
    rel:['日本电子 · 电子动量的相对论修正','https://www.jeol.com/words/emterms/20121023.055258.php'],
    sch:['OpenStax 大学物理第 3 卷 · §7.3 含时方程与定态','https://openstax.org/books/university-physics-volume-3/pages/7-3-the-schrodinger-equation'],
    well:['OpenStax 大学物理第 3 卷 · §7.4 一维无限深势阱','https://openstax.org/books/university-physics-volume-3/pages/7-4-the-quantum-particle-in-a-box'],
    h1:['特拉华大学 · 氢原子的球壳概率，式 (1)–(3)','https://www1.udel.edu/pchem/C444/spLectures/04222008a.pdf#page=1'],
    atom:['OpenStax 大学物理第 3 卷 · §8.1 氢原子的能级和径向分布','https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom'],
    cut:['圣本笃学院与圣约翰大学 · 氢原子波函数，表 1 的 1s 和 2p 态','https://employees.csbsju.edu/hjakubowski/classes/ch123/Quantum/EquationsOribtalsH.htm'],
    lyman:['NIST · 中性氢原子的 1s 与 2p 跃迁，真空波长表','https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable3.htm'],
    rules:['NIST · 原子光谱，§17 单光子电偶极跃迁的选择定则','https://physics.nist.gov/Pubs/AtSpec/node17.html'],
    spin:['OpenStax 化学第 2 版 · §6.3 四个量子数与泡利不相容原理','https://openstax.org/books/chemistry-2e/pages/6-3-development-of-quantum-theory'],
    config:['NIST · 中性原子基态电子组态表，氩、钾、钙和钪','https://math.nist.gov/DFTdata/atomdata/configuration.html'],
    ag:['NIST · 银原子平均原子量和基态组态','https://physics.nist.gov/PhysRefData/Handbook/Tables/silvertable1.htm'],
    magnet:['威斯康星大学麦迪逊分校 · 从磁场梯度到束流偏移的推导','https://www.physics.wisc.edu/courses/home/spring2018/407/experiments/stern-gerlach/stern.pdf#page=7'],
    sg:['俄勒冈州立大学 · 施特恩–格拉赫连续测量实验','https://paradigms-new.physics.oregonstate.edu/act/handout/2453'],
    series:['佐治亚理工学院 · 沿 z、x、z 方向依次分束','https://quantum-mechanics.gatech.edu/resources/L3.pdf#page=9'],
    oblique:['罗格斯大学 · 旋转坐标系中的自旋投影概率，习题 3(b) 式 (14)','https://www.physics.rutgers.edu/~haule/501/sol_hmw7.pdf#page=3'],
    bach:['Bach 等，2013 · 正式发表版图 1 与图 3，装置和累积计数','https://doi.org/10.1088/1367-2630/15/3/033018'],
    bachPDF:['巴拉那联邦大学物理系所存期刊版 · 双缝几何与探测记录','https://fisica.ufpr.br/mossanek/etc/double-slit.pdf#page=4'],
    free:['得克萨斯大学奥斯汀分校 · 单能电子与双缝干涉','https://farside.ph.utexas.edu/teaching/qmech/lectures/node24.html'],
    far:['加州大学圣迭戈分校 · 远场双缝的包络和干涉调制，第 14 页','https://courses.physics.ucsd.edu/2018/Winter/physics2c/lecture22.pdf#page=14'],
    peaks:['OpenStax 大学物理第 3 卷 · §4.3 双缝衍射，峰位的微小偏移与缺级','https://openstax.org/books/university-physics-volume-3/pages/4-3-double-slit-diffraction'],
    phase:['密歇根大学 · 两路复振幅与磁通产生的相位差','https://www.eecs.umich.edu/courses/eecs598/handouts/1006_phase_coherence.pdf'],
    ab:['日立研究团队 · 超导铌层屏蔽磁通和电子干涉图样','https://www.hitachi.com/rd/research/materials/quantum/aharonov-bohm/index.html']
  };
  const cite = ids => ids.split(' ').map(id => refs[id]);
  const colors = id => {
    const {bg, ink, accent} = themes[id];
    return {bg, ink, accent};
  };
  const M = Q.measure = {themes, refs, cite, colors};

  // Physics and drawing primitives
  const PI = Math.PI, TAU = 2*PI, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
  const fix=(a,n=1)=>((Math.abs(a)<0.5*10**-n?0:a).toFixed(n)).replace('-','−');
  const sign=(a,n=1)=>(a>=.5*10**-n?'+':'')+fix(a,n);
  const tick=(x,s)=>Math.round(Math.round(x/s)*s*1e8)/1e8;
  const H=6.62607015e-34, E=1.602176634e-19, ME=9.1093837139e-31, C=299792458;
  const MUB=9.2740100657e-24, U=1.66053906892e-27, FLUX=H/E*1e15;
  const photon=nm=>H*C/E*1e9/nm;
  const wave=(ev,rel=true)=>H*1e12/Math.sqrt(2*ME*E*ev*(rel?1+E*ev/(2*ME*C*C):1)); // pm
  const diameter=(pm,d,L=135)=>2*L*Math.tan(2*Math.asin(pm/(2000*d))); // d in nm, L in mm
  const invert=(D,d,L=135)=>2000*d*Math.sin(.5*Math.atan(D/(2*L)));
  const rings=(kV,rel=true)=>{
    const pm=wave(1000*kV,rel);
    return {pm,inner:diameter(pm,.213),outer:diameter(pm,.123)};
  };
  const rho1=u=>Math.exp(-2*u); // normalised by 1s density at the nucleus
  const rho2=(z,x=0)=>z*z*Math.exp(-Math.hypot(x,z))/32;
  const radial=u=>4*u*u*rho1(u);
  const F=u=>1-(1+2*u+2*u*u)*rho1(u);
  const box=(p,t,L)=>{
    const e=H*H/(8*ME*(L*1e-9)**2)/E, period=1e15*H/(3*e*E), ang=t*TAU;
    const cw=Math.cos(ang), ca=Math.cos(ang/3), cb=Math.cos(4*ang/3);
    const a=Math.sqrt(2*(1-p)),b=Math.sqrt(2*p);
    return {e,period,left:.5+8/(3*PI)*Math.sqrt(p*(1-p))*cw,
      real:x=>a*Math.sin(PI*x)*ca+b*Math.sin(TAU*x)*cb,
      imag:x=>-a*Math.sin(PI*x)*Math.sin(ang/3)-b*Math.sin(TAU*x)*Math.sin(4*ang/3),
      prob:x=>clamp(x-(1-p)*Math.sin(TAU*x)/TAU-p*Math.sin(2*TAU*x)/(2*TAU)
        +2*Math.sqrt(p*(1-p))*cw*(Math.sin(PI*x)/PI-Math.sin(3*PI*x)/(3*PI))),
      rho:x=>{const u=a*Math.sin(PI*x),v=b*Math.sin(TAU*x);return Math.max(0,u*u+v*v+2*u*v*cw);}};
  };
  // A counter-based sequence makes scrubbing and restarting exactly reproducible.
  function noise(i,seed=0){
    let x=(Math.imul((seed|0)+13,0x9e3779b1)+(i|0))|0;
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return ((x^(x>>>16))>>>0)/4294967296;
  }
  function counts(theta,closed=false,batch=false,seed=1){
    const p = theta<=0?1:theta>=180?0:(1+Math.cos(theta*PI/180))/2;
    let pass=0,plus=0;
    if(!closed){
      if(!batch){pass=400*p;plus=pass*p;}
      else for(let i=0;i<400;i++){
        if(noise(i*2,seed)<p){pass++;if(noise(i*2+1,seed)<p)plus++;}
      }
    }
    return {p,pass,plus,minus:pass-plus,blocked:400-pass,cond:pass?plus/pass:null,all:plus/400};
  }
  // Motion in a constant gradient region followed by drift. Coordinates returned in millimetres.
  function deflection(G,v,z=.235){
    const a=MUB*G/(107.8682*U), L=Math.min(z,.035);
    return 1e3*a*L*(z-L*.5)/(v*v);
  }
  const sinc=t=>Math.abs(t)<1e-8?1:Math.sin(t)/t;
  const slitLambda=wave(600)*.001; // nm
  const slitState=(a=62,d=272,V=1)=>{
    const k=PI/slitLambda, env=theta=>sinc(k*a*Math.sin(theta*.001))**2;
    const cos=theta=>Math.cos(2*k*d*Math.sin(theta*.001));
    return {a,d,V,lambda:slitLambda,gap:1000*Math.asin(slitLambda/d),zero:1000*Math.asin(slitLambda/a),
      env,mod:theta=>(1+V*cos(theta))/(1+V),intensity:theta=>env(theta)*(1+V*cos(theta))/(1+V)};
  };
  const fringe=(ev,d,L)=>wave(ev,false)*L/d; // d in micrometres, L in m, result in micrometres
  const ab=(x,f,v=1)=>(1+v*Math.cos(TAU*(x+f)))*.5;
  // Each slot is replaced on change, never enlarged by the number of frames.
  function cached(id,key,make){
    const name='measure:'+id, c=Q.cache.get(name);
    if(c && c.key===key)return c.v;
    const v=make();Q.cache.set(name,{key,v});return v;
  }
  const field=.46, cases=[2,7,209,1004,6235], bins=65;
  function population(V=1,seed=12,slot=0){
    return cached('events'+slot,V+'_'+seed,()=>{
      const N=4096, state=slitState(62,272,V), cdf=new Float64Array(N+1);
      for(let i=0;i<N;i++)cdf[i+1]=cdf[i]+state.intensity(field*(2*(i+.5)/N-1));
      const norm=cdf[N];for(let i=0;i<=N;i++)cdf[i]/=norm;
      const x=new Float32Array(6235),y=new Float32Array(6235), bp=new Float64Array(bins);
      const bin=u=>{const v=u*N, i=Math.floor(v);return i>=N?1:lerp(cdf[i],cdf[i+1],v-i);};
      for(let j=0;j<bins;j++)bp[j]=bin((j+1)/bins)-bin(j/bins);
      for(let i=0;i<x.length;i++){
        const t=noise(2*i,seed);
        let l=0,r=N;
        while(r>l+1){const m=(l+r)>>>1;if(cdf[m]<=t)l=m;else r=m;}
        x[i]=(l+(t-cdf[l])/(cdf[r]-cdf[l]))/N;
        y[i]=noise(2*i+1,seed);
      }
      return {x,y,bp};
    });
  }
  function histogram(pop,n){
    const a=new Uint16Array(bins);
    for(let i=0;i<n;i++)a[Math.min(bins-1,Math.floor(pop.x[i]*bins))]++;
    return a;
  }
  Object.assign(M,{PI,TAU,clamp,lerp,smooth,fix,sign,tick,H,E,ME,C,MUB,U,FLUX,photon,wave,diameter,
    invert,rings,rho1,rho2,radial,F,box,noise,counts,deflection,sinc,slitLambda,slitState,fringe,ab,
    cached,field,cases,bins,population,histogram});

  // All drawing functions leave the host's transform and clipping region intact.
  const font='"Microsoft YaHei", "Segoe UI Symbol", "PingFang SC", "Arial", "Cambria Math", sans-serif';
  const serif='"Georgia", "Cambria Math", "Microsoft YaHei", "Segoe UI Symbol", serif';
  function tx(g,t,x,y,n,col,align='left',weight=600,cap=0,face=font){
    g.font=weight+' '+n+'px '+face;
    g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';
    if(cap>0)g.fillText(String(t),x,y,cap);else g.fillText(String(t),x,y);
  }
  function num(g,t,x,y,n,col,align='left',cap=0){tx(g,t,x,y,n,col,align,600,cap,serif);}
  function boxFill(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function line(g,x,y,u,v,c,w=2,dash){
    g.strokeStyle=c;g.lineWidth=w;if(dash)g.setLineDash(dash);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
    g.stroke();if(dash)g.setLineDash([]);
  }
  function path(g,pts,c,w=2,fill=false,dash=false){
    g.beginPath();g.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);
    if(fill){g.closePath();g.fillStyle=c;g.fill();}
    else{g.strokeStyle=c;g.lineWidth=w;if(dash)g.setLineDash(dash);g.stroke();if(dash)g.setLineDash([]);}
  }
  function circle(g,x,y,r,fill,stroke=null,w=1,dash){
    g.beginPath();g.arc(x,y,Math.max(.001,r),0,TAU);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;if(dash)g.setLineDash(dash);g.stroke();if(dash)g.setLineDash([]);}
  }
  function ellipse(g,x,y,rx,ry,fill,stroke,w=2){
    g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);
    if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
  }
  function grad(g,x,y,u,v,colors){
    const z=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z;
  }
  function fan(g,x,y,r,colors){
    const z=g.createRadialGradient(x,y,0,x,y,r);colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z;
  }
  function head(g,x,y,a,col,s=10){
    const c=s*Math.cos(a),v=s*Math.sin(a);
    path(g,[[x,y],[x-c+.5*v,y-v-.5*c],[x-c-.5*v,y-v+.5*c]],col,0,true);
  }
  function arrow(g,x,y,u,v,c,w=2,s=10,both=false){
    const a=Math.atan2(v-y,u-x);
    if(Math.hypot(u-x,v-y)<1)return;
    line(g,x,y,u,v,c,w);head(g,u,v,a,c,s);if(both)head(g,x,y,a+PI,c,s);
  }
  function bracket(g,x1,x2,y,c,depth=10,w=2){
    path(g,[[x1,y+depth],[x1,y],[x2,y],[x2,y+depth]],c,w);
  }
  function fit(g,x,y,w,h,run){
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();run();g.restore();
  }
  function fade(g,a,fn){
    if(a<=0)return;
    g.save();g.globalAlpha*=clamp(a);fn();g.restore();
  }
  function place(g,x,y,k,fn){
    g.save();g.translate(x,y);g.scale(k,k);fn();g.restore();
  }
  function curve(g,x0,x1,fn,c,w=3,dash=null,segments=360,base=null){
    if(x1<=x0)return;
    const dx=(x1-x0)/segments;
    g.beginPath();g.moveTo(x0,fn(0));
    for(let i=1;i<=segments;i++)g.lineTo(x0+i*dx,fn(i/segments));
    if(base!==null){g.lineTo(x1,base);g.lineTo(x0,base);g.closePath();g.fillStyle=c;g.fill();}
    else{g.strokeStyle=c;g.lineWidth=w;if(dash)g.setLineDash(dash);g.stroke();if(dash)g.setLineDash([]);}
  }
  function ruler(g,x,w,y,span,step,subs,T,n=22,digits=0,opt={}){
    const {side=1,hideEnd=false,start=-span,showPlus=false}=opt;
    const end=span,offset=side*(n*.7+14);
    const f=t=>x+w*(t-start)/(end-start);
    line(g,x,y,x+w,y,T.line,2);
    for(let k=Math.ceil(start/step*subs-1e-7);k<=end/step*subs+1e-7;k++){
      const v=k*step/subs,xx=f(v), root=k%subs===0;
      line(g,xx,y,xx,y+side*(root?12:subs%2===0&&k%(subs/2)===0?8:5),root?T.dim:T.line,root?1.8:1);
      if(root && !(hideEnd&&(v===start||v===end)))tx(g,showPlus?sign(v,digits):fix(v,digits),xx,y+offset,n,T.dim,'center',500);
    }
  }
  Object.assign(M,{font,serif,tx,num,boxFill,line,path,circle,ellipse,grad,fan,head,arrow,bracket,fit,fade,place,curve,ruler});

  function speckle(g,x,y,w,h,alpha=.3){
    const cv=cached('phosphor',1,()=>{
      const n=321, a=Q.canvas(n,n), ctx=a.getContext('2d'), p=ctx.createImageData(n,n);
      for(let i=0;i<n*n;i++){
        const t=noise(i,503);
        p.data[i*4]=t>.5?185:0;p.data[i*4+1]=t>.5?255:2;p.data[i*4+2]=t>.5?223:5;
        p.data[i*4+3]=Math.round(128*Math.abs(t-.5)**1.3);
      }
      ctx.putImageData(p,0,0);return a;
    });
    fade(g,alpha,()=>g.drawImage(cv,x,y,w,h));
  }
  function glowRing(g,x,y,r,k,amp=1){
    if(r<.01||amp<=0)return;
    fade(g,amp,()=>{
      // Broad phosphor glow and a narrower central band have different apparent widths.
      const sigma=Math.max(.8,k*.30), halo=Math.min(r*.88,5.3*k);
      const band=g.createRadialGradient(x,y,r-halo,x,y,r+halo);
      for(let j=0;j<=50;j++){
        const d=(j-25)*halo/25, q=Math.exp(-.5*(d/sigma)**2), a=.62*q+.32*Math.exp(-.5*(d/(sigma*2.6))**2)+.08*Math.exp(-.5*(d/(sigma*6))**2);
        band.addColorStop(j/50,'rgba('+Math.round(67+126*q)+',255,'+Math.round(153+78*q)+','+Math.min(.99,a)+')');
      }
      const R=r+halo;boxFill(g,x-R,y-R,R*2,R*2,band);
    });
  }
  function screen(g,x,y,R,k,o={}){
    const s=R/222,cx=x+(o.shift||0)*k, cy=y;
    if(o.housing!==false){
      const r=R+15*s;
      circle(g,x,y,r,grad(g,x-r,y-r,x+r,y+r,['#101f28','#77959c','#162f36','#45646d','#0b171c']),'#05151c',4*s);
      circle(g,x,y,r-4*s,null,'#9cc2c553',1.4*s);
      circle(g,x,y,r-9*s,'#08171d','#102930',3*s);
      for(let i=0;i<8;i++){
        const a=(i+.5)*TAU/8, X=x+Math.cos(a)*(R+8*s),Y=y+Math.sin(a)*(R+8*s);
        circle(g,X,Y,3*s,'#0b2022','#94a4a1',.8*s);
        line(g,X-1.5*s,Y+1.5*s,X+1.5*s,Y-1.5*s,'#b8ccc8',.8*s);
      }
    }
    circle(g,x,y,R,fan(g,x,y,R,['#17493f','#104137','#0e352e','#0b2827','#061616']),'#54847d',1.4*s);
    g.save();g.beginPath();g.arc(x,y,R,0,TAU);g.clip();
    if(o.grid){
      const n=Math.floor(.99*R/(k*5));
      for(let i=-n;i<=n;i++){
        const c=i===0?'#aeece34d':'#9ad2d122';
        line(g,x+i*5*k,y-R,x+i*5*k,y+R,c,s,[3*s,4*s]);
        line(g,x-R,y+i*5*k,x+R,y+i*5*k,c,s,[3*s,4*s]);
      }
    }
    const a=o.strength??1;
    if(o.inner)glowRing(g,cx,cy,o.inner*k*.5,k,a*(o.innerAmp??1));
    if(o.outer)glowRing(g,cx,cy,o.outer*k*.5,k,a*(o.outerAmp??.84));
    if(o.spot!==false){
      const s0=(o.spot??1);
      fade(g,s0,()=>{
        const size=7*k;
        circle(g,cx,cy,size,fan(g,cx,cy,size,['#f2fff8e8','#71feb882','#40e08436','#31b67618','#31b67600']));
        circle(g,cx,cy,1.65*k,fan(g,cx,cy,1.65*k,['#ffffff','#f8fff5','#c5fff4aa','#a8ffcc00']));
      });
    }
    if(o.ref){
      const base=x+(o.ref.shift||0)*k;
      for(let d of [o.ref.inner,o.ref.outer])if(d>0)circle(g,base,y,d*k/2,null,'#ffcc80db',Math.max(1.9,s*1.9),[6*s,6*s]);
    }
    speckle(g,x-R,y-R,2*R,2*R,.30);
    const glint=g.createLinearGradient(x-R,y-R,x+R,y+R);
    glint.addColorStop(0,'#bafaf61d');glint.addColorStop(.27,'#bafaf600');glint.addColorStop(1,'#bafaf600');
    circle(g,x,y,R,glint);
    g.beginPath();g.arc(x,y,.959*R,PI*1.09,PI*1.37);g.strokeStyle='#b6ddd92f';g.lineWidth=3*s;g.stroke();
    g.restore();
  }
  // Brightness is a non-linear but shared display transfer, never renormalised by orbital.
  const heatStops=[[11,21,43],[16,35,70],[24,62,111],[37,113,163],[102,192,224],[226,248,246],[255,221,153],[255,250,222]];
  const intensityColor=v=>Math.log1p(1600*clamp(v))/Math.log(1601);
  function rgb(t){
    const p=clamp(t)*(heatStops.length-1), j=Math.min(heatStops.length-2,Math.floor(p));
    return heatStops[j].map((a,k)=>Math.round(lerp(a,heatStops[j+1][k],p-j)));
  }
  function cloud(g,x,y,R,span,p=false){
    // x and z are in a0. A central pixel lies exactly on the node z=0.
    const cv=cached('density'+(p?2:1),span,()=>{
      const n=391,mid=(n-1)/2, a=Q.canvas(n,n),ctx=a.getContext('2d'),data=ctx.createImageData(n,n);
      const lookup=Array.from({length:512},(_,i)=>rgb(i/511));
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const X=(i-mid)*span/mid,Z=(mid-j)*span/mid,r=Math.hypot(X,Z);
        const c=lookup[Math.round(intensityColor(p?rho2(Z,X):rho1(r))*511)],off=4*(j*n+i);
        data.data[off]=c[0];data.data[off+1]=c[1];data.data[off+2]=c[2];data.data[off+3]=255;
      }
      ctx.putImageData(data,0,0);return a;
    });
    g.drawImage(cv,x-R,y-R,2*R,2*R);
  }
  function colorKey(g,x,y,w,T,n=22){
    const gradient=g.createLinearGradient(x,y,x+w,y);
    heatStops.forEach((c,i)=>gradient.addColorStop(i/(heatStops.length-1),'rgb('+c.join(',')+')'));
    boxFill(g,x,y,w,n*.46,gradient);
    for(const val of [0,.01,1]){
      let p=x+w*intensityColor(val);
      line(g,p,y+n*.46,p,y+n*.78,T.dim,1.5);
      tx(g,String(val),p,y+1.36*n,n,T.dim,'center',500);
    }
  }
  function pulse(g,x,y,L,col,w=3,a=18,n=5){
    const N=120;
    curve(g,x-L/2,x+L/2,t=>y-Math.sin(TAU*n*t)*a*Math.sin(PI*t)**2,col,w,null,N);
  }
  function spinArrow(g,x,y,h,sgn,c,w=4){
    arrow(g,x,y+h*.5*sgn,x,y-h*.5*sgn,c,w,Math.max(8,h*.29));
  }
  // A short horizontal strip gives the same physical abscissa as the graph below.
  function strip(g,x,y,w,h,fn,T,opacity=1){
    const steps=Math.max(400,Math.ceil(w*1.5));
    const {a,ctx,data}=cached('screen-strip',steps,()=>{
      const a=Q.canvas(steps,1),ctx=a.getContext('2d');
      return {a,ctx,data:ctx.createImageData(steps,1)};
    });
    for(let i=0;i<steps;i++){
      const u=clamp(fn((i+.5)/steps)),v=u*opacity,j=4*i;
      data.data[j]=3+(69+153*u)*v;data.data[j+1]=14+(158+72*u)*v;data.data[j+2]=27+228*v;data.data[j+3]=255;
    }
    ctx.putImageData(data,0,0);
    g.drawImage(a,x,y,w,h);
    boxFill(g,x,y,w,h,grad(g,x,y,x,y+h,['#030c1c85','#030c1c0e','#030c1c00','#030c1c0e','#030c1c85']));
    line(g,x,y,x+w,y,T.line,1.7);line(g,x,y+h,x+w,y+h,T.line,1.7);
  }
  function eventDots(g,x,y,w,h,pop,n,film=false){
    const size=film?4.1:2.65;
    g.fillStyle='#efffff';
    for(let j=0;j<n;j++){
      const u=x+pop.x[j]*w,v=y+pop.y[j]*h;
      if(n<=15)circle(g,u,v,size*.77,'#fff','#a6e3ff90',size*.48);
      else g.fillRect(u-size*.5,v-size*.5,size,size);
    }
  }
  function hCeil(n){return n<=1?1:n<=3?3:n<=6?6:n<=12?12:n<=20?20:n<=40?40:n<=70?70:n<=120?120:n<=200?200:n<=320?320:Math.ceil(n/100)*100;}
  function bars(g,x,y,w,h,A,max,T,old=null,seq=1){
    const dx=w/A.length;
    for(let i=0;i<A.length;i++){
      const k=x+dx*i,v=h*A[i]/max;
      if(v>.01)boxFill(g,k+.5,y+h-v*seq,Math.max(.5,dx-1),v*seq,grad(g,0,y,0,y+h,['#c7f2fd','#6cbadf','#277397']));
      if(old){const yo=y+h-old[i]*h/max;line(g,k,yo,k+dx,yo,T.accent,2.3);}
    }
  }
  Object.assign(M,{screen,speckle,glowRing,cloud,colorKey,pulse,spinArrow,strip,eventDots,bars,hCeil});

  function beam(g,x,y,u,v,h1,h2,c,amount=1){
    if(h1<=0&&h2<=0||amount<=0)return;
    const L=u-x,fn=t=>lerp(y,v,smooth(t)),pts=[];
    for(let j=0;j<=48;j++){const t=j*amount/48;pts.push([x+L*t,fn(t)-lerp(h1,h2,t)/2]);}
    for(let j=48;j>=0;j--){const t=j*amount/48;pts.push([x+L*t,fn(t)+lerp(h1,h2,t)/2]);}
    path(g,pts,c,0,true);
  }
  function polar(g,x,y,r,angle,T,n=20){
    const a=angle*PI/180;
    circle(g,x,y,r,T.back,T.line,1.7);
    line(g,x,y-r+2,x,y+r-2,T.dim,1.5,[3,5]);
    line(g,x-r+2,y,x+r-2,y,T.dim,1.5,[3,5]);
    g.beginPath();g.arc(x,y,r*.49,-PI/2,a-PI/2);g.lineWidth=2.7;g.strokeStyle=T.accent;g.stroke();
    arrow(g,x,y,x+.9*r*Math.sin(a),y-.9*r*Math.cos(a),T.cool,3.4,r*.21);
    circle(g,x,y,4,T.ink);
    tx(g,'z',x-r*.28,y-r*.81,n,T.dim,'center',500);
    tx(g,'x',x+r*.8,y+r*.28,n,T.dim,'center',500);
  }
  function fluxDiagram(g,x,y,w,h,f,T,film=false){
    const cx=x+w*.5,cy=y+h*.5,r=Math.min(h*.34,w*.23),d=r*1.48;
    const lw=film?6:3.2;
    const a=x+w*.07,b=x+w*.93;
    const col=T.cool;
    for(let dY of [-d,d]){
      g.beginPath();g.moveTo(x,cy);g.lineTo(a,cy);
      g.bezierCurveTo(x+w*.26,cy,x+w*.24,cy+dY,cx,cy+dY);
      g.bezierCurveTo(x+w*.76,cy+dY,x+w*.74,cy,b,cy);
      g.lineTo(x+w,cy);
      g.strokeStyle=col;g.lineWidth=lw;g.stroke();
      head(g,cx+.03*w,cy+dY,0,col,film?21:13);
    }
    for(let p of [a,b]){
      circle(g,p,cy,film?11:7,T.bg,T.ink,film?4:2.5);
    }
    circle(g,cx,cy,r,fan(g,cx,cy,r,['#302329','#271e27','#141929']));
    const colors=['#454b64','#b2becd','#4d6072','#9ba6b0','#32394e','#a5bcc8'];
    circle(g,cx,cy,r,null,grad(g,cx-r,cy-r,cx+r,cy+r,colors),r*.18);
    circle(g,cx,cy,r*.875,null,'#cdd2db80',1.5);
    circle(g,cx,cy,r*.72,fan(g,cx,cy,r*.72,['#ffbf651f','#ffc76d07','#c5733200']));
    const nr=Math.abs(f)<1e-8?0:9;
    const mark='rgba(255,210,140,'+(.4+.6*Math.abs(f))+')';
    for(let j=0;j<nr;j++){
      const t=j*2.3999632,q=r*.68*Math.sqrt((j+.5)/Math.max(nr,1));
      const X=cx+Math.cos(t)*q,Y=cy+Math.sin(t)*q,s=film?7:4.8;
      if(f>0){
        circle(g,X,Y,s,null,mark,1.55);circle(g,X,Y,s*.4,mark);
      }else{
        line(g,X-s*.7,Y-s*.7,X+s*.7,Y+s*.7,mark,2);
        line(g,X-s*.7,Y+s*.7,X+s*.7,Y-s*.7,mark,2);
      }
    }
    if(nr===0)tx(g,Math.abs(f)<1e-8?'0':'Φ',cx,cy,film?42:28,T.accent,'center');
  }
  Object.assign(M,{beam,polar,fluxDiagram});

  function maskPair(g,x,y,w,h,a,d,T){
    const k=w/740,c=x+w*.5,W=a*k;
    boxFill(g,x,y,w,h,grad(g,x,y,x,y+h,['#6b849a','#31516a','#183044','#1c3345','#405c6e']));
    line(g,x,y,x+w,y,'#a7c9dc',1.5);line(g,x,y+h,x+w,y+h,'#718e9f',1.3);
    for(let s of [-1,1]){
      const x0=c+s*d*k*.5;
      boxFill(g,x0-W/2,y,W,h,grad(g,x0-W/2,0,x0+W/2,0,['#25769a','#5cb6d6','#a7e5ff','#6dcff1','#2c7592']));
      line(g,x0-W/2,y,x0-W/2,y+h,'#182e3d',2);
      line(g,x0+W/2,y,x0+W/2,y+h,'#a0dafe',1.5);
      line(g,x0,y,x0,y+h,'#17212bcc',1.5,[4,5]);
    }
    return {left:c-d*k*.5,right:c+d*k*.5,slit:W};
  }
  Object.assign(M,{maskPair});

})(globalThis.QM);

