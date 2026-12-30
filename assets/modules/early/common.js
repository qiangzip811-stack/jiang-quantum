(function(Q){
  'use strict';
  // 在同一组的短片和实验之间共享色标、物理量及资料定位。
  const C = {
    c:299792458, eps:8.8541878188e-12, h:6.62607015e-34,
    q:1.602176634e-19, k:1.380649e-23, u:1.66053906892e-27
  };
  const ref = {
    orbit:['NASA · 开普勒定律及行星轨道','https://science.nasa.gov/solar-system/orbits-and-keplers-laws/'],
    position:['NASA 喷气推进实验室 · 开普勒方程与椭圆坐标','https://ssd.jpl.nasa.gov/planets/approx_pos.html'],
    area:['MIT 18.02 · 中心力与扫面积','https://ocw.mit.edu/courses/18-02-multivariable-calculus-spring-2006/a4c724f1c276413535f8e6b608024918_kepler_secnd_law.pdf'],
    water:['弗吉尼亚大学 · 1996 年斜面课堂实验，三次称量的均值','https://galileoandeinstein.phys.virginia.edu/lectures/gal_accn96.htm'],
    wave:['OpenStax 大学物理卷二 §16.3 · 电磁波的能流','https://openstax.org/books/university-physics-volume-2/pages/16-3-energy-carried-by-electromagnetic-waves'],
    quantum:['OpenStax 大学物理卷三 §6.2 · 光子能量与频率','https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect'],
    node:['石溪大学 · 微波驻波与波节间隔','https://labdemos.physics.sunysb.edu/k.-electromagnetic-principles/k8.-electromagnetic-waves/microwaves_standing_waves'],
    stand:['OpenStax 大学物理卷一 §16.6 · 驻波与共振','https://openstax.org/books/university-physics-volume-1/pages/16-6-standing-waves-and-resonance'],
    boltz:['得克萨斯大学奥斯汀分校 · 玻耳兹曼分布','https://farside.ph.utexas.edu/teaching/sm1/lectures/node61.html'],
    degeneracy:['加州大学洛杉矶分校 · 能级权重与简并度','https://astro.ucla.edu/~larkin/astro115/lecture3.PDF#page=2'],
    impulse:['剑桥大学 E. J. Hinch · 碰壁动量与气体压强，第 3 页','https://www.damtp.cam.ac.uk/user/hinch/teaching/B21La.pdf#page=3'],
    flux:['得克萨斯大学奥斯汀分校 · 分子通量，式 5.170','https://farside.ph.utexas.edu/teaching/355/Surveyhtml/node213.html'],
    morse:['LAMMPS · 莫尔斯键能函数与参数定义','https://docs.lammps.org/stable/bond_morse.html'],
    modulus:['加州大学洛杉矶分校 · 串联弹簧与杨氏模量','https://dbauer.physics.ucla.edu/5a/12-springs-and-elasticity/'],
    membrane:['Chen 等 · 石墨烯谐振器的附加质量与张力，图 5','https://arxiv.org/abs/0907.3721'],
    response:['OpenStax 大学物理卷一 §15.6 · 受迫振动','https://openstax.org/books/university-physics-volume-1/pages/15-6-forced-oscillations'],
    overlap:['MIT 5.61 · 氢分子离子双中心重叠积分，题 1','https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2017/baa9411b4794655a75eb93f81fa26239_MIT5_61F17_pset8_soln.pdf#page=1'],
    orbital:['F. Rioux · 氢分子离子的原子轨道线性组合','https://faculty.csbsju.edu/frioux/h2bond/h2p-bond.html'],
    occupations:['Carrascal 等 · 两格点电子占据与密度泛函理论，第 6、7 页','https://dft.uci.edu/pubs/CFSB15.pdf#page=6'],
    constants:['NIST · CODATA 基本物理常数表','https://physics.nist.gov/cuu/Constants/Table/allascii.txt']
  };
  const sources = {
    K1:[ref.orbit,ref.area,ref.position], K2:[ref.water], W1:[ref.wave,ref.quantum,ref.constants], W2:[ref.node,ref.stand],
    G1:[ref.boltz,ref.degeneracy,ref.constants], G2:[ref.impulse,ref.flux,ref.constants],
    M1:[ref.morse,ref.modulus,ref.constants], M2:[ref.membrane,ref.response],
    M3:[ref.overlap,ref.orbital], M4:[ref.occupations]
  };
  const palette = {
    K1:['#101d35','#eff5ff','#ffc767','#74dacd','#afc2de','#35536e'],
    K2:['#f6eedf','#352c27','#9d441e','#096d74','#665344','#d7bfa5'],
    W1:['#09252d','#f2fffb','#64e3c5','#ffc975','#abcccf','#25505a'],
    W2:['#edf3f4','#103343','#005d8c','#b74313','#425f6a','#c0d3dc'],
    G1:['#f6f1e9','#262047','#533b9c','#aa4a10','#5c5671','#d6cde1'],
    G2:['#142a30','#f3f9ed','#f8cc74','#71dbd8','#b1cdce','#375963'],
    M1:['#f1f2ed','#132f3d','#ae4e00','#086a75','#4b606c','#c2d0d2'],
    M2:['#141c32','#eef2fb','#70e2cc','#f9b975','#b6bfd3','#394960'],
    M3:['#11182c','#f0f4ff','#ffcc7a','#69deed','#b9c4e1','#334260'],
    M4:['#f5f3ed','#1c2a38','#095f74','#aa3b30','#536570','#ccd3cf']
  };
  function colors(code){
    const [bg,ink,accent,alt,muted,grid] = palette[code];
    return {bg,ink,accent,alt,muted,grid};
  }
  function style(code){
    const {bg,ink,accent} = colors(code);
    return {bg,ink,accent,refs:sources[code].map(r=>r.slice())};
  }

  const pi = Math.PI, tau = 2*pi;
  function clip(x,lo=0,hi=1){return Math.max(lo,Math.min(hi,x));}
  function mix(a,b,x){return a+(b-a)*x;}
  function ease(u,a=0,b=1){
    const t=clip((u-a)/(b-a));return t*t*(3-2*t);
  }
  function wrap(u,m=1){return u-m*Math.floor(u/m);}
  function round(x,d=2){return +x.toFixed(d);}
  function fixed(x,d=2){return (Math.abs(x)<.5*10**(-d)?0:x).toFixed(d).replace('-','−');}
  function pct(x,d=1){return fixed(100*x,d)+'%';}
  function signed(x,d=1){return (x>=.5*10**(-d)?'+':'')+fixed(x,d);}
  // t 为以轨道周期计的时间，近点时为 0。u 是偏近点角。
  function anomaly(t,e){
    const M=tau*t;
    let u=M+e*Math.sin(M);
    for(let i=0;i<12;i++){
      const du=(u-e*Math.sin(u)-M)/(1-e*Math.cos(u));
      u-=du;
      if(Math.abs(du)<1e-13)break;
    }
    return u;
  }
  function sweep(e,t,span){
    const b=Math.sqrt(1-e*e), u0=anomaly(t-span/2,e),u1=anomaly(t+span/2,e),u=anomaly(t,e);
    const ds=U=>Math.hypot(Math.sin(U),b*Math.cos(U));
    let L=ds(u0)+ds(u1);
    const h=(u1-u0)/64;
    for(let i=1;i<64;i++)L+=ds(u0+i*h)*(i%2?4:2);
    const r=1-e*Math.cos(u);
    return {e,b,u0,u1,u,t,span,arc:L*h/3,r,speed:tau*Math.sqrt((2-r)/r),
      area:b*(u1-u0-e*(Math.sin(u1)-Math.sin(u0)))/2};
  }
  function orbit(s){
    const e=s.ecc/60,t=s.phase/100,q=s.span/100;
    return {e,t,q,a:sweep(e,t,q),b:sweep(e,t+.5,q)};
  }
  function ramp(mass){
    const t=mass/56;
    return {mass,t,uniform:t,accelerated:t*t};
  }
  function wave(amp,f,t,x){
    const lambda=C.c/(1e3*f),period=1000/f;
    const field=(pos,time)=>amp*Math.cos(tau*(pos/lambda-time/period));
    const S=.5*C.eps*C.c*amp*amp,photon=C.h*f*1e12;
    return {amp,f,t,x,lambda,period,field,e:field(x,t),S,B:amp/C.c*1e9,photon:photon/C.q,flux:S/photon};
  }
  function standing(s){
    // 模拟标尺按 3.00 × 10^8 m/s 定标。x 为 cm，f 为 GHz。
    const lambda=30/s.f;
    const amp=x=>Math.sin(tau*x/lambda);
    const level=x=>amp(x)**2;
    const field=x=>amp(x)*Math.cos(tau*s.phase);
    const valid=Number.isFinite(s.a)&&Number.isFinite(s.b)&&Math.abs(s.a-s.b)>.04;
    const distance=valid?Math.abs(s.a-s.b):null;
    const inferred=valid?2*distance/s.gaps:null;
    const v=valid?s.f*inferred*1e7:null;
    const nearest=x=>Math.round(2*x/lambda);
    const close=x=>Math.abs(nearest(x)*lambda/2-x)<=.051;
    return {lambda,level,amp,field,valid,distance,inferred,v,levelHere:level(s.x),
      nodesOk:valid&&close(s.a)&&close(s.b),count:valid?Math.abs(nearest(s.a)-nearest(s.b)):null};
  }
  function boltz(gap,T,model=0){
    const q=Math.exp(-gap*.001*C.q/(C.k*T)),g=model?[1,3]:[1,1,1,1];
    const a=g.map((n,i)=>n*q**i), Z=a.reduce((x,y)=>x+y,0);
    const p=a.map(x=>x/Z);
    return {q,T,gap,p,g,Z,n:g.length,mean:gap*p.reduce((sum,x,i)=>sum+x*i,0)};
  }
  // 固定整数种子用于课堂复演。每个样本按累积分布选择一个能级。
  function rng(seed){
    let x=(seed+0x6d2b79f5)>>>0;
    x=Math.imul(x^(x>>>15),x|1);
    x^=x+Math.imul(x^(x>>>7),x|61);
    return (((x^(x>>>14))>>>0)+.5)/4294967296;
  }
  function clearSample(s){
    s.N=0;s.counts=[0,0,0,0];s.last=-1;s.part=0;
  }
  function sample(s,amount){
    const {p}=boltz(s.gap,s.temp,s.model);
    const end=Math.min(10000,s.N+amount);
    for(;s.N<end;s.N++){
      let u=rng(Math.imul(s.N+13,0x6d2b79f5));
      let k=0;
      while(k<p.length-1 && u>=p[k]){u-=p[k];k++;}
      s.counts[k]++;s.last=k;
    }
    if(s.N>=10000)s.running=false;
  }
  function gas(temp,density,ratio=1){
    const m=4*C.u*ratio,n=density*1e25,kT=C.k*temp;
    const J=n*Math.sqrt(kT/(2*pi*m)),impulse=Math.sqrt(2*pi*m*kT);
    return {m,n,temp,ratio,rms:Math.sqrt(3*kT/m),J,impulse,p:J*impulse,E:1.5*kT/C.q*1e3};
  }
  // 等宽箱投影。速度独立正态采样，反射在展开坐标中沿直线继续。
  function gasSample(model,time,seconds,aspect=1){
    const scale=.225*Math.sqrt(model.temp/(300*model.ratio));
    const dots=[],hits=[],count=Math.round(model.n/1e25*12);
    const reflect=t=>1-Math.abs(wrap(t,2)-1);
    for(let i=0;i<count;i++){
      const j=2387+i*31;
      const a=Math.sqrt(-2*Math.log(rng(j))),phi=tau*rng(j+3);
      const ux=a*Math.cos(phi),uy=a*Math.sin(phi);
      const vx=ux*scale,vy=uy*scale*aspect;
      const x=rng(j+5)+vx*time,y=rng(j+8)+vy*time;
      const interval=2/Math.abs(vx);
      const since=wrap((x-1)*Math.sign(vx)/2)*interval;
      const size=Math.abs(ux)*Math.sqrt(model.ratio*model.temp/300);
      dots.push({x:reflect(x),y:reflect(y),tailX:reflect(x-vx*.07),tailY:reflect(y-vy*.07),size});
      for(let age=since;age<seconds;age+=interval)hits.push({age,y:reflect(y-vy*age),size});
    }
    return {dots,hits};
  }

  function bond(alpha,strain,A=.04,D=1){
    // r₀ 以 nm 计。1 eV/nm = 0.1602176634 nN，1 nN/nm² = 1 GPa。
    const r0=.2,dr=r0*strain/100,r=r0+dr;
    const z=alpha*dr,u=-Math.expm1(-z),b=Math.exp(-z);
    const U=D*u*u,k=2*D*alpha*alpha*C.q*1e18;
    const F=2*D*alpha*b*u*C.q*1e18;
    const E=k*r0/A;
    return {alpha,strain,A,D,r0,dr,r,U,k,F,E,sigma:F/A,tangent:E*b*(2*b-1)};
  }
  function membrane(mass,stiff,drive){
    // 百分数乘在等效质量、等效刚度上。以振速幅值为纵轴，峰值归一。
    const f0=100*Math.sqrt(stiff/mass),Qf=20;
    const response=f=>{
      const r=f/f0,t=r/Qf;
      return t/Math.hypot(1-r*r,t);
    };
    const r=drive/f0,delay=Math.atan2(r/Qf,1-r*r),velocity=response(drive);
    return {mass,stiff,drive,f0,Qf,response,delay,velocity,displacement:velocity/r};
  }
  function orbital(R,sign){
    // 坐标以玻尔半径计。归一化在三维完成，截面仅取 z = 0。
    const S=Math.exp(-R)*(1+R+R*R/3);
    const norm=1/Math.sqrt(2*pi*(1+sign*S));
    const psi=(x,y)=>norm*(Math.exp(-Math.hypot(x+R/2,y))+sign*Math.exp(-Math.hypot(x-R/2,y)));
    const density=(x,y)=>psi(x,y)**2;
    return {R,sign,S,norm,psi,density};
  }
  function pairCounts(mixPct,n){
    // 20 对预制记录，组内顺序固定，左右同侧各占一半。不是独立随机抽样。
    const split=20-mixPct/5;
    const tape=Array.from({length:20},(_,i)=>{
      const j=(7*i+1)%20;
      return j<split?1:(j%2===0?2:0);
    });
    const shown=tape.slice(0,n),left=shown.reduce((a,b)=>a+b,0);
    const bothL=shown.filter(v=>v===2).length,bothR=shown.filter(v=>v===0).length;
    const same=bothL+bothR;
    return {tape,shown,n,left,right:2*n-left,bothL,bothR,apart:n-same,same,
      observed:n?same/n:null,meanL:n?left/n:null,meanR:n?2-left/n:null};
  }

  const UI='"Microsoft YaHei","Segoe UI Symbol","PingFang SC","Noto Sans CJK SC","Arial","Cambria Math",sans-serif';
  const NUM='Arial,"Microsoft YaHei","Segoe UI Symbol","PingFang SC","Cambria Math",sans-serif';
  function font(g,px,weight=500,face=UI){
    g.font=`${weight} ${px}px ${face}`;
  }
  function txt(g,value,x,y,px,color,align='left',weight=500,face=UI){
    font(g,px,weight,face);
    g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
    g.fillText(String(value),x,y);
  }
  function num(g,value,x,y,px,color,align='left',weight=600){
    txt(g,value,x,y,px,color,align,weight,NUM);
  }
  function ink(color,a){
    if(a>=1)return color;
    return color+Math.round(255*clip(a)).toString(16).padStart(2,'0');
  }
  function grad(g,x,y,x2,y2,pairs){
    const t=g.createLinearGradient(x,y,x2,y2);
    for(const [stop,color] of pairs)t.addColorStop(stop,color);
    return t;
  }
  function radial(g,x,y,r,pairs){
    const t=g.createRadialGradient(x,y,0,x,y,r);
    for(const [stop,color] of pairs)t.addColorStop(stop,color);
    return t;
  }
  function fade(g,amount,draw){
    if(amount<.001)return;
    g.save();g.globalAlpha*=clip(amount);draw();g.restore();
  }
  function inside(g,x,y,w,h,draw){
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();draw();g.restore();
  }
  function fillStroke(g,fill,color,width=1,dash){
    if(fill){g.fillStyle=fill;g.fill();}
    if(color&&width>0){
      g.strokeStyle=color;g.lineWidth=width;
      if(dash)g.setLineDash(dash);
      g.stroke();if(dash)g.setLineDash([]);
    }
  }
  function line(g,x,y,u,v,color,w=1,dash){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);fillStroke(g,null,color,w,dash);
  }
  function rect(g,x,y,w,h,fill,stroke,width=1){
    if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h);}
    if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.strokeRect(x,y,w,h);}
  }
  function box(g,x,y,w,h,r,fill,color,width=1){
    const R=Math.min(w/2,h/2,r);
    g.beginPath();g.moveTo(x+R,y);g.arcTo(x+w,y,x+w,y+h,R);g.arcTo(x+w,y+h,x,y+h,R);
    g.arcTo(x,y+h,x,y,R);g.arcTo(x,y,x+w,y,R);g.closePath();
    fillStroke(g,fill,color,width);
  }
  function dot(g,x,y,r,fill,color,width=1,dash){
    if(r<=0)return;
    g.beginPath();g.arc(x,y,r,0,tau);fillStroke(g,fill,color,width,dash);
  }
  function oval(g,x,y,a,b,fill,color,width=1,dash){
    if(a<=0||b<=0)return;
    g.beginPath();g.ellipse(x,y,a,b,0,0,tau);fillStroke(g,fill,color,width,dash);
  }
  function polygon(g,points,fill,color,width=1,close=true){
    g.beginPath();g.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
    if(close)g.closePath();
    fillStroke(g,fill,color,width);
  }
  function curve(g,N,xy,color,width=2,dash){
    g.beginPath();g.moveTo(...xy(0));
    for(let i=1;i<=N;i++)g.lineTo(...xy(i/N));
    fillStroke(g,null,color,width,dash);
  }
  function arrow(g,x,y,x2,y2,c,w=2,head=9){
    const d=Math.hypot(x2-x,y2-y);if(d<1e-4)return;
    const h=Math.min(head,d*.48),ux=(x2-x)/d,uy=(y2-y)/d;
    const a=x2-h*ux,b=y2-h*uy;
    line(g,x,y,a+ux*w*.5,b+uy*w*.5,c,w);
    polygon(g,[[x2,y2],[a-h*.46*uy,b+h*.46*ux],[a+h*.46*uy,b-h*.46*ux]],c);
  }
  function bracket(g,x,x2,y,color,height=10,width=2){
    line(g,x,y,x2,y,color,width);
    line(g,x,y-height*.5,x,y+height*.5,color,width);
    line(g,x2,y-height*.5,x2,y+height*.5,color,width);
  }
  function hatch(g,x,y,w,h,col,spacing=10,sign=1,width=1){
    g.beginPath();
    for(let i=-h;i<w+1;i+=spacing){
      g.moveTo(x+i,sign>0?y:y+h);g.lineTo(x+i+h,sign>0?y+h:y);
    }
    fillStroke(g,null,col,width);
  }
  function sphere(g,x,y,r,light,mid,shadow,stroke){
    const material=radial(g,x-r*.32,y-r*.38,1.5*r,[[0,light],[.45,mid],[.9,shadow],[1,mid]]);
    dot(g,x,y,r,material,stroke,Math.max(1,.04*r));
  }
  function glow(g,x,y,r,color,alpha=.35){
    dot(g,x,y,r,radial(g,x,y,r,[[0,ink(color,alpha)],[.55,ink(color,alpha*.22)],[1,ink(color,0)]]));
  }

  // 轨道图以几何中心为画面原点，扫面积一律从右焦点出发。
  function sky(g,w,h){
    for(let i=0;i<Math.floor(w*h/4100);i++){
      const k=i*19+300;
      dot(g,w*rng(k),h*rng(k+1),.55+rng(k+4)*.9,ink('#cedcef',.09+.29*rng(k+8)));
    }
  }
  function ellipseXY(cx,cy,a,b,u){return [cx+a*Math.cos(u),cy-a*b*Math.sin(u)];}
  function orbitPlate(g,p,cx,cy,a,O,opts={}){
    const {e}=O,b=O.a.b,fx=cx+a*e,z=opts.z||1;
    const xy=u=>ellipseXY(cx,cy,a,b,u);
    const marks=opts.marks??true;
    const dots=opts.dots??true;
    const stripes=opts.stripes??1;
    const sweepProgress=opts.progress||[1,1],arcProgress=opts.arcs||sweepProgress;
    const focus=opts.focus??true;
    const arrows=opts.arrows??1;
    const trace=opts.trace??false;
    const names=opts.names??true;
    line(g,cx-a-8*z,cy,cx+a+8*z,cy,ink(p.muted,.25),z,[5*z,6*z]);
    line(g,cx,cy-a*b-7*z,cx,cy+a*b+7*z,ink(p.muted,.19),z,[5*z,6*z]);
    if(marks){
      for(let i=0;i<36;i++){
        const [x,y]=xy(anomaly(i/36,e));
        dot(g,x,y,(i%3?1.65:2.7)*z,ink(p.muted,i%3 ? .8 : 1));
      }
    }
    oval(g,cx,cy,a,a*b,null,ink(p.muted,.68),1.6*z);
    for(const [i,S,c] of [[0,O.a,p.accent],[1,O.b,p.alt]]){
      const end=progress=>anomaly(S.t-S.span/2+S.span*progress,e);
      const q=sweepProgress[i],r=arcProgress[i],Ua=end(q),Ub=end(r);
      if(q>0&&stripes>0)fade(g,stripes,()=>{
        g.beginPath();g.moveTo(fx,cy);
        for(let k=0;k<=84;k++)g.lineTo(...xy(mix(S.u0,Ua,k/84)));
        g.closePath();fillStroke(g,ink(c,.13),ink(c,.68),1.6*z);
        g.save();g.clip();hatch(g,cx-a,cy-a*b,2*a,2*a*b,ink(c,.52),8.6*z,i?1:-1,1.25*z);g.restore();
      });
      if(r>0){
        curve(g,86,t=>xy(mix(S.u0,Ub,t)),ink(c,.22),11*z);
        curve(g,86,t=>xy(mix(S.u0,Ub,t)),c,4.2*z);
        for(const u of [S.u0,Ub])dot(g,...xy(u),2.6*z,c);
      }
      if(q>0&&trace){
        const [x,y]=xy(Ua);
        line(g,fx,cy,x,y,c,2.6*z);glow(g,x,y,16*z,c,.72);dot(g,x,y,5*z,p.ink,c,2*z);
      }
      if(r<.001)continue;
      const [x,y]=xy(S.u);
      if(names){
        const nx=Math.cos(S.u),ny=-Math.sin(S.u)/b,d=Math.hypot(nx,ny);
        txt(g,i?'乙':'甲',x+nx/d*24*z,y+ny/d*24*z,21*z,c,'center',700);
      }
      if(arrows>0)fade(g,arrows,()=>{
        const v=(opts.speedScale??.022)*a*tau/S.r;
        const vx=-v*Math.sin(S.u),vy=-v*b*Math.cos(S.u);
        line(g,fx,cy,x,y,ink(c,.78),1.5*z,[4*z,3*z]);
        arrow(g,x,y,x+vx,y+vy,p.bg,7.4*z,18*z);
        arrow(g,x,y,x+vx,y+vy,p.ink,3.2*z,13*z);
      });
      if(dots){
        glow(g,x,y,19*z,c,.6);
        sphere(g,x,y,6.7*z,'#ffffff',c,'#273a50',p.ink);
      }
    }
    if(focus){
      glow(g,fx,cy,50*z,'#ffb83b',.58);
      dot(g,fx,cy,13.9*z,null,ink('#ffbf60',.52),z);
      sphere(g,fx,cy,10.5*z,'#fffcec','#ffdd80','#e78626');
    }
    return {xy,fx};
  }

  function rollingTrack(g,p,X,Y,W,H,m,opts={}){
    const {accelerated:dist,uniform}=ramp(m),len=Math.hypot(W,H),z=opts.z||1,rad=17*z;
    const xAt=len*dist;
    const visible=opts.uniform??1;
    g.save();g.translate(X,Y);g.rotate(Math.atan2(H,W));g.lineJoin='round';
    // 细槽上滚珠质心的正投影与沿槽刻度共用原点。
    const wood=grad(g,0,0,0,34*z,[[0,'#ad7951'],[.2,'#c49362'],[.21,'#9f623e'],[.53,'#ac7145'],[1,'#704323']]);
    const rail=grad(g,0,-6*z,0,5*z,[[0,'#786952'],[.24,'#fff3ce'],[.58,'#b79c78'],[1,'#6d5d47']]);
    box(g,-11*z,1*z,len+22*z,28*z,3*z,wood,'#634126',1.5*z);
    for(let i=1;i<=6;i++){
      const h=(i*3+9)*z;
      curve(g,14,t=>[t*len,h+Math.sin(t*34+i*3)*.75*z],ink('#40220f',.19),.9*z);
    }
    box(g,-12*z,-4*z,len+24*z,10*z,2*z,rail,'#5f513c',z);
    for(let i=0;i<=16;i++){
      const x=len*i/16,major=i%4===0;
      line(g,x,7*z,x,(major?25:14)*z,major?'#fff0c7':'#efc986',(major?2:1)*z);
    }
    for(const r of [0,.25,1]){
      const x=len*r;
      line(g,x,-50*z,x,-5*z,ink(p.ink,.48),1.3*z,[4*z,4*z]);
      dot(g,x,36*z,4*z,p.alt);
    }
    if(opts.target!=null){
      const a=len*opts.target;
      line(g,a,-65*z,a,36*z,p.accent,2*z,[6*z,4*z]);
      polygon(g,[[a,-58*z],[a-7*z,-69*z],[a+7*z,-69*z]],p.accent);
    }
    const cy=-rad-4*z;
    if(opts.trail!==false)line(g,0,cy,xAt,cy,ink(p.accent,.7),2.8*z);
    fade(g,visible,()=>{
      const x=len*uniform;
      if(uniform>dist+.025)line(g,xAt,cy,x,cy,p.alt,2.6*z,[6*z,4*z]);
      dot(g,x,cy,rad,ink(p.alt,.1),p.alt,2.4*z,[5*z,3*z]);
      line(g,x,cy+rad,x,33*z,p.alt,2*z);
      polygon(g,[[x,35*z],[x-5*z,44*z],[x+5*z,44*z]],p.alt);
    });
    const y=cy;
    oval(g,xAt,y+rad+2*z,.97*rad,.22*rad,ink('#3f210e',.3));
    sphere(g,xAt,y,rad,'#fdf7e9','#d98043','#772e18','#6d2f1c');
    g.save();g.translate(xAt,y);g.rotate(xAt/rad);
    g.beginPath();g.arc(0,0,.74*rad,-.45,.66);fillStroke(g,null,'#ffe4ae',2.5*z);
    dot(g,rad*.43,0,2*z,'#f8d488');
    g.restore();g.restore();
    if(opts.labels!==false){
      for(const [q,t] of [[0,'0'],[.25,'1/4'],[1,'1']]){
        const x=X+W*q-(H/len)*55*z,y=Y+H*q+(W/len)*59*z;
        num(g,t,x,y,23*z,p.ink,'center');
      }
    }
  }
  function waterMeter(g,p,cx,base,mass,z=1,flow=0){
    // 下方为去皮质量秤。侧刻度按本次水钟的质量标定。
    g.save();g.translate(cx,base);g.scale(z,z);
    const brass=grad(g,0,-265,0,-238,[[0,'#826145'],[.3,'#f8cf8c'],[.65,'#b57a41'],[1,'#76552b']]);
    const top=-190,W=71,level=-8-(mass/56)*163;
    oval(g,0,26,108,9,ink('#784a21',.12));
    box(g,-97,1,194,27,5,'#856047','#463725',1.8);
    box(g,-102,-6,204,13,3,'#b99566','#534536',1.5);
    line(g,-95,-2,95,-2,'#f9e0b7',2);
    // 铜管、开关与水滴。
    box(g,-94,-261,104,20,4,brass,'#79512f',1.5);
    box(g,-10,-253,20,24,3,'#a2703b','#644623',1.2);
    box(g,-14,-236,28,10,2,'#cfad71','#664e2d',1.4);
    line(g,-45,-264,-45,-279,'#674f32',7);
    box(g,-70,-283,50,7,2,'#9d471e','#65311b',1.1);
    if(flow>0){
      for(let i=0;i<7;i++){
        const q=wrap(flow+i/7),y=-224+(level+224)*q*q;
        oval(g,Math.sin(17*q)*1.3,y,2.7,3+4*q,'#2f969e');
      }
    }
    box(g,-W,top,2*W,182,8,grad(g,-W,0,W,0,[[0,'#cee0d8'],[.22,'#fffcf1'],[.7,'#f7f3e5'],[1,'#c4dbd5']]),'#45615c',2);
    if(mass>.02){
      inside(g,-W+3,top+3,2*W-6,-top-12,()=>{
        const tint=grad(g,0,level,0,0,[[0,'#a5dbd9'],[1,'#459da3']]);
        rect(g,-W+3,level,2*W-6,-level,tint);
        line(g,-W+3,level,W-3,level,p.alt,2.2);
        if(flow>0){
          line(g,0,top,0,level,'#66bfc3',3);
          oval(g,0,level,11+5*Math.sin(flow*tau),2.1,null,'#ffffff',1.5);
        }
      });
    }
    line(g,-W+12,top+11,-W+12,-19,ink('#ffffff',.85),5);
    box(g,-W-6,top-5,2*W+12,9,4,'#e8ede2','#345955',1.7);
    for(let i=0;i<=8;i++){
      const y=-8-163*i/8;
      line(g,54-(i%2?0:12),y,68,y,p.ink,1.7);
      if(i&&i%2===0)num(g,i*7,85,y,24,p.muted,'left',500);
    }
    num(g,'g',84,-207,24,p.muted);
    g.restore();
  }

  function scopeGrid(g,p,x,y,w,h,cols,divisions=4){
    // y 为零电场坐标，h 是正负全量程的一半，网格始终保留同一刻度。
    rect(g,x,y-h,w,2*h,grad(g,x,y-h,x,y+h,[[0,'#08222a'],[.5,'#0b2c35'],[1,'#08222a']]));
    for(let i=0;i<=cols;i++){
      const xx=x+i*w/cols;
      line(g,xx,y-h,xx,y+h,ink(p.muted,.21),1.2);
      if(i<cols)for(let j=1;j<=4;j++){
        const k=xx+j*w/(cols*5);
        line(g,k,y-4,k,y+4,ink(p.muted,.38),1);
      }
    }
    for(let i=-divisions/2;i<=divisions/2;i++){
      const yy=y+i*2*h/divisions;
      line(g,x,yy,x+w,yy,ink(p.muted,i===0 ? .63 : .23),i===0?1.8:1.1);
    }
  }
  function scopeWave(g,p,x,y,w,h,fn,c,z=1,end=1,dashed=false){
    const xy=u=>[x+u*w*end,y-h*fn(u*end)];
    const n=Math.max(80,Math.floor(480*end));
    if(!dashed)curve(g,n,xy,ink(c,.14),10*z);
    curve(g,n,xy,c,z*(dashed?2.2:3.4),dashed?[9*z,6*z]:undefined);
  }
  function probe(g,p,x,y,end,z=1){
    line(g,x,y,x,end,p.alt,2*z,[6*z,4*z]);
    glow(g,x,y,26*z,p.alt,.5);
    dot(g,x,y,7*z,p.bg,p.alt,3*z);dot(g,x,y,2.6*z,p.alt);
    polygon(g,[[x,end+3*z],[x-9*z,end-9*z],[x+9*z,end-9*z]],p.alt);
  }
  function rail(g,p,x,y,w,span,z=1){
    const material=grad(g,0,y,0,y+29*z,[[0,'#8096a3'],[.09,'#ffffff'],[.19,'#b9c7cd'],[.73,'#ecf1f0'],[.95,'#8fa5b1'],[1,'#41565c']]);
    box(g,x-9*z,y,w+18*z,28*z,4*z,material,'#455e68',1.2*z);
    for(let i=0;i<=span*2;i++){
      const xx=x+w*i/(2*span);
      const len=i%12===0?21:i%2===0?13:7;
      line(g,xx,y+3*z,xx,y+(3+len)*z,p.ink,i%2===0?1.7*z:1.1*z);
      if(!(i%12))num(g,i/2,xx,y+49*z,21*z,p.ink,'center',500);
    }
  }
  function mirror(g,p,x,y,h,z=1){
    const material=grad(g,x-28*z,0,x,0,[[0,'#5e7480'],[.38,'#cedde2'],[.63,'#f6ffff'],[1,'#889da7']]);
    box(g,x-27*z,y,27*z,h,3*z,material,p.ink,1.6*z);
    inside(g,x-26*z,y,20*z,h,()=>hatch(g,x-26*z,y,20*z,h,ink(p.ink,.35),12*z,1,1.4*z));
    line(g,x,y,x,y+h,p.accent,3*z);
  }
  function railProbe(g,p,x,mid,top,z=1){
    const material=grad(g,x-18*z,0,x+18*z,0,[[0,'#994629'],[.3,'#e27e47'],[.7,'#ffd59f'],[1,'#a54723']]);
    line(g,x,top+13*z,x,mid,'#643419',4.3*z);
    line(g,x+z,top+13*z,x+z,mid,'#f1b678',1.5*z);
    box(g,x-18*z,top-12*z,36*z,28*z,4*z,material,'#693318',1.6*z);
    for(let i=-1;i<=1;i++)line(g,x-13*z,top+4*i*z,x+13*z,top+4*i*z,ink('#683119',.48),z);
    dot(g,x,mid,6.5*z,'#fff6df',p.alt,3*z);
  }

  function levelLadder(g,p,m,x,base,w,per,opts={}){
    const z=opts.z||1,alpha=opts.alpha??1;
    const H=m.gap*(m.n-1)*per;
    line(g,x,base+8*z,x,base-H-16*z,p.grid,2*z);
    for(let j=0;j<m.n;j++){
      const y=base-j*m.gap*per,active=opts.last===j;
      const a=active?p.alt:p.accent;
      fade(g,alpha,()=>{
        num(g,round(j*m.gap,0),x-12*z,y,21*z,p.ink,'right',500);
        line(g,x,y,x+w,y,a,active?3.5*z:2*z);
        for(let k=0;k<m.g[j];k++){
          const xx=x+w*(k+1)/(m.g[j]+1);
          dot(g,xx,y,7.1*z,active?p.alt:p.bg,a,2.1*z);
          if(active)dot(g,xx,y,3.1*z,p.bg);
        }
      });
    }
  }
  function probabilityBar(g,p,left,base,w,H,f,outline=null,z=1){
    const h=f*H;
    const wash=grad(g,left,base-h,left,base,[[0,p.accent],[1,'#8f7fc4']]);
    rect(g,left,base-h,w,h,wash);
    line(g,left,base-h,left+w,base-h,p.accent,3*z);
    if(outline!=null){
      g.beginPath();g.rect(left-3*z,base-H*outline,w+6*z,H*outline);
      fillStroke(g,null,p.alt,2*z,[6*z,4*z]);
    }
  }

  function cell(g,p,x,y,w,h,sample,c,z=1){
    const edge=13*z;
    polygon(g,[[x-edge,y-edge],[x+w-edge,y-edge],[x+w,y],[x,y]],'#44636c','#8ba6ac',1.15*z);
    polygon(g,[[x-edge,y-edge],[x,y],[x,y+h],[x-edge,y+h-edge]],'#1c424c','#6a929b',z);
    const glass=grad(g,x,y,x+w*.4,y+h,[[0,'#2d525b'],[.27,'#10313c'],[.9,'#09242e'],[1,'#122f35']]);
    rect(g,x,y,w,h,glass,'#71959c',1.5*z);
    line(g,x+1,y+2*z,x+w,y+2*z,ink('#ffffff',.24),2*z);
    line(g,x+5*z,y,x+5*z,y+h,ink('#ffffff',.1),3*z);
    rect(g,x+w+1,y-2*z,9*z,h+4*z,grad(g,x+w,y,x+w+10*z,y,[[0,c],[.4,ink(c,.72)],[1,ink(c,.4)]]));
    const r=5.2*z,l=x+r+2,rw=w-2*r-4,top=y+r+2,rh=h-2*r-4;
    for(const d of sample.dots){
      const X=l+d.x*rw,Y=top+d.y*rh,tx=l+d.tailX*rw,ty=top+d.tailY*rh;
      line(g,tx,ty,X,Y,ink(c,.62),2.2*z);
      dot(g,X,Y,r,c,ink('#f7fffa',.65),.8*z);
      dot(g,X-r*.28,Y-r*.36,1.6*z,'#f9ffff');
    }
    for(const d of sample.hits){
      if(d.age>.35)continue;
      const yhit=top+d.y*rh,alpha=1-d.age/.35;
      fade(g,alpha,()=>{
        glow(g,x+w,yhit,z*(22+5*d.size),c,.84);
        line(g,x+w,yhit-7*z,x+w,yhit+7*z,'#fff8d6',4*z);
        line(g,x+w+9*z,yhit,x+w+z*(13+6*alpha),yhit,c,2*z);
      });
    }
  }
  function impulses(g,p,x,y,w,h,events,window,scale,c,z=1){
    line(g,x,y,x+w,y,p.grid,2*z);
    for(let i=0;i<=8;i++){
      const xx=x+w*i/8;
      line(g,xx,y+4*z,xx,y-(i%2?3:7)*z,p.muted,1.3*z);
    }
    for(const a of events){
      const xx=x+w*(1-a.age/window),yy=y-a.size/scale*h;
      line(g,xx,y,xx,yy,c,2.1*z);
      dot(g,xx,yy,2.55*z,c);
    }
  }
  function gauge(g,p,x,y,r,val,options={}){
    const c=options.color||p.accent,lo=0,hi=260;
    const theta=pi*(1+clip((val-lo)/(hi-lo)));
    const z=options.z||1;
    const arc=(a,b,r,c,w)=>{
      g.beginPath();g.arc(x,y,r,a,b);
      fillStroke(g,null,c,w);
    };
    arc(pi,tau,r,p.grid,11*z);
    arc(pi,theta,r,c,6*z);
    for(let i=0;i<=26;i++){
      const t=pi*(1+i/26),dx=Math.cos(t),dy=Math.sin(t),a=r-(i%2===0?12:5)*z;
      line(g,x+a*dx,y+a*dy,x+(r+3*z)*dx,y+(r+3*z)*dy,p.ink,(i%2===0?2.1:1)*z);
    }
    const u=Math.cos(theta),v=Math.sin(theta);
    polygon(g,[[x+5*z*v,y-5*z*u],[x+(r-15*z)*u,y+(r-15*z)*v],[x-5*z*v,y+5*z*u]],p.ink);
    dot(g,x,y,7*z,p.ink,c,2*z);
    num(g,'0',x-r,y+20*z,18*z,p.muted,'center',500);
    num(g,'260',x+r,y+20*z,18*z,p.muted,'center',500);
    const a=options.show===false?'—':fixed(val,2)+' kPa';
    num(g,a,x,y+48*z,options.font||28*z,c,'center');
  }

  function chain(g,p,x,y,L,strain,opts={}){
    const n=opts.n||5,z=opts.z||1,r=(opts.radius||15)*z;
    const d=L*(1+strain/100)/n,end=x+d*n;
    const scale=opts.forceScale??Math.min(1,Math.abs(strain)/5);
    const cyl=grad(g,x,y-6*z,x,y+6*z,[[0,'#35565f'],[.24,'#b9d2cc'],[.57,'#628f94'],[1,'#264450']]);
    for(let i=0;i<n;i++){
      rect(g,x+d*i,y-5*z,d,10*z,cyl,'#36575e',.8*z);
      line(g,x+d*i,y-2*z,x+d*(i+1),y-2*z,'#d8ebe9',.9*z);
    }
    if(opts.reference!==false){
      const ref=x+L;
      line(g,ref,y-r-19*z,ref,y+r+21*z,p.muted,1.5*z,[4*z,4*z]);
      dot(g,ref,y,r,null,ink(p.muted,.75),1.6*z,[4*z,4*z]);
    }
    for(let i=0;i<=n;i++){
      const cx=x+d*i;
      oval(g,cx,y+r*.79,r*.96,r*.34,ink('#2c4b4e',.15));
      const coat=(i===0||i===n)?['#fff6d8','#dd8a61','#8f3c2d']:['#f0ffff','#58b9b6','#17515f'];
      sphere(g,cx,y,r,...coat,p.ink);
    }
    if(opts.forces!==false&&Math.abs(strain)>1e-6){
      const len=(22+18*scale)*z;
      for(const sign of [-1,1]){
        const a=(sign<0?x:end)+sign*(r+5*z),b=a+sign*len;
        if(strain>0)arrow(g,a,y,b,y,p.accent,3.2*z,10*z);
        else arrow(g,b,y,a,y,p.accent,3.2*z,10*z);
      }
    }
    return {n,d,end};
  }
  function sectionView(g,p,cx,y,A,z=1){
    // 截面只改变计算应力时的归一化面积，始终只有一根链。
    const d=42*z*Math.sqrt(A/.04),x=cx-d/2,t=y-d/2;
    rect(g,x,t,d,d,ink(p.alt,.08),p.alt,1.8*z);
    inside(g,x,t,d,d,()=>hatch(g,x,t,d,d,ink(p.alt,.48),8*z,1,1.25*z));
    line(g,cx,t-7*z,cx,t+d+7*z,p.muted,z,[4*z,3*z]);
    line(g,x-7*z,y,x+d+7*z,y,p.muted,z,[4*z,3*z]);
    dot(g,cx,y,7*z,p.ink,p.bg,1.7*z);
  }

  function membraneMesh(g,p,cx,cy,w,depth,phase,mode,opts={}){
    const z=opts.z||1,neu=opts.neutral||false;
    const a=(opts.amp??depth*.31)*mode.displacement*Math.cos(tau*phase-mode.delay);
    const shape=(u,v)=>Math.sin(pi*u)*Math.sin(pi*v);
    const xy=(u,v,off=0)=>[cx+w*(.68*(u-.5)+.32*(v-.5)),
      cy+depth*(.39*(u-.5)-.61*(v-.5))-a*shape(u,v)+off];
    const base=[xy(0,1),xy(1,1),xy(1,0),xy(0,0)];
    const bezel=(u,v,U,V,how)=>{
      const pt=(f,h)=>xy(mix(u,U,f),mix(v,V,f),h);
      polygon(g,[pt(0,0),pt(1,0),pt(1,15*z),pt(0,15*z)],how?'#4b6177':'#35465b',p.grid,1);
      line(g,...pt(0,0),...pt(1,0),how?'#8eacc3':'#5b768d',8*z);
      line(g,...pt(0,-2*z),...pt(1,-2*z),how?'#d6e2eb':'#91a9be',1.7*z);
      for(let i=1;i<9;i++){
        const [x,y]=pt(i/9,5*z);
        line(g,x,y,x,y+7*z,ink('#0e2033',.42),z);
      }
    };
    polygon(g,base.map(([x,y])=>[x,y+20*z]),ink('#020715',.33));
    polygon(g,base,'#132b3c');
    bezel(0,0,0,1,false);bezel(0,1,1,1,false);
    // 以固定方膜的第一振型作正交投影。网格由远到近绘制。
    const nu=22,nv=16;
    const grid=Array.from({length:nv+1},(_,j)=>Array.from({length:nu+1},(_,i)=>xy(i/nu,j/nv)));
    for(let j=nv;j>0;j--)for(let i=0;i<nu;i++){
      const u=(i+.5)/nu,v=(j-.5)/nv;
      const shapeUV=shape(u,v),uWave=a/depth/.31;
      const s=clip(uWave*shapeUV,-1,1);
      const slope=uWave*(.56*Math.cos(pi*u)*Math.sin(pi*v)-.49*Math.sin(pi*u)*Math.cos(pi*v));
      const l=clip(.28+.25*Math.abs(s)+.17*slope+.10*v,.16,.85);
      const hue=neu ? 194 : s<0 ? 195+36*Math.abs(s) : 195-29*s;
      const color=`hsl(${Math.round(hue)},${Math.round(45+25*Math.abs(s))}%,${Math.round(100*l)}%)`;
      const points=[grid[j][i],grid[j][i+1],grid[j-1][i+1],grid[j-1][i]];
      polygon(g,points,color,ink('#c8fff5',.26),.8*z);
    }
    for(const i of [0,.5,1]){
      curve(g,50,x=>xy(x,i),ink('#d9fffd',i===.5 ? .64 : .45),1.3*z);
      curve(g,50,y=>xy(i,y),ink('#d9fffd',i===.5 ? .64 : .45),1.3*z);
    }
    bezel(0,0,1,0,true);bezel(1,0,1,1,true);
    for(const [x,y] of base){
      dot(g,x,y,7*z,'#738396','#9db0c6',z);
      dot(g,x,y,3*z,'#142432','#c9d6e4',.8*z);
    }
    const p0=xy(.5,.5);
    const [x,y]=p0;
    if(!neu&&mode.mass>100){
      const k=Math.round((mode.mass-100)/5);
      for(let i=0;i<k;i++){
        const u=.5+.064*Math.sqrt(i+1)*Math.cos(2.4*i),v=.5+.065*Math.sqrt(i+1)*Math.sin(2.4*i);
        sphere(g,...xy(u,v,-4*z),4.2*z,'#fffade','#ffd184','#8a5a2c','#805226');
      }
    }
    if(opts.measure!==false){
      line(g,cx,cy-depth*.58,x,y,p.ink,1.5*z,[6*z,5*z]);
      glow(g,x,y,15*z,p.ink,.43);
      dot(g,x,y,5*z,p.ink,p.bg,1.4*z);
    }
    return {x,y,a,xy};
  }
  function responsePlot(g,p,r,m,opts={}){
    const z=opts.z||1,ref=membrane(100,100,100);
    const x=f=>r.x+(f-55)/75*r.w,y=q=>r.y+(1-q)*r.h;
    for(const q of [0,.5,1]){
      line(g,r.x,y(q),r.x+r.w,y(q),p.grid,1.35*z,q===.5?[5*z,4*z]:undefined);
      num(g,q===.5?'0.5':q,r.x-12*z,y(q),20*z,p.muted,'right',500);
    }
    for(const f of [60,80,100,120]){
      line(g,x(f),r.y,x(f),y(0),p.grid,1.2*z);
      num(g,f,x(f),y(0)+24*z,20*z,p.muted,'center',500);
    }
    const trace=(model,c,cut,dash)=>{
      if(cut<=0)return;
      curve(g,490,u=>[x(55+u*cut*75),y(model.response(55+u*cut*75))],c,dash?2.8*z:3.7*z,dash?[8*z,5*z]:undefined);
    };
    trace(ref,p.alt,opts.reference??1,true);
    trace(m,p.accent,opts.current??1,false);
    if(Math.abs(m.f0-100)<1e-7&&(opts.reference??1)>=1&&(opts.current??1)>=1)trace(ref,p.alt,1,true);
    if(opts.probe!==false){
      const q=x(m.drive),v=y(m.velocity);
      line(g,q,r.y-12*z,q,y(0),p.ink,1.4*z,[5*z,5*z]);
      dot(g,q,v,6.6*z,p.bg,p.ink,2.5*z);
      dot(g,q,v,2.6*z,p.ink);
    }
    return {x,y};
  }

  function orbitalPalette(mode,negative){
    const knots=mode ? [[17,24,44],[64,47,52],[148,79,45],[240,155,69],[255,243,192]]
      :negative ? [[17,24,44],[21,63,96],[23,127,176],[74,211,225],[216,250,255]]
      :[[17,24,44],[78,46,50],[160,84,51],[251,163,70],[255,248,199]];
    const cap=mode ? .45 : .70,k=mode?48:6;
    const table=new Uint8ClampedArray(1025*3);
    for(let i=0;i<=1024;i++){
      const u=Math.log1p(k*cap*i/1024)/Math.log1p(k*cap);
      const pos=u*4,n=Math.min(3,Math.floor(pos));
      for(let ch=0;ch<=2;ch++)table[3*i+ch]=mix(knots[n][ch],knots[n+1][ch],pos-n);
    }
    return table;
  }
  function orbitalTexture(R,sign,mode,slot){
    const key='early:orbital:'+slot;
    const old=Q.cache.get(key);
    const state=R+':'+sign+':'+mode;
    if(old&&old.state===state)return old.c;
    const W=641,H=321;
    const c=old?.c || Q.canvas(W,H),brush=c.getContext('2d');
    const pixels=brush.createImageData(W,H),buf=pixels.data;
    const positive=orbitalPalette(mode,false),negative=orbitalPalette(mode,true);
    const norm=orbital(R,sign).norm,scale=mode?1024/.45:1024/.70;
    const left=new Float64Array(W),right=new Float64Array(W);
    for(let i=0;i<W;i++){
      const x=(i-320)/80;
      left[i]=(x+R/2)**2;right[i]=(x-R/2)**2;
    }
    for(let j=0;j<=160;j++){
      const y2=((j-160)/80)**2;
      let a=4*j*W,b=4*(H-1-j)*W;
      for(let i=0;i<W;i++){
        const v=norm*(Math.exp(-Math.sqrt(left[i]+y2))+sign*Math.exp(-Math.sqrt(right[i]+y2)));
        const index=3*Math.min(1024,Math.round((mode?v*v:Math.abs(v))*scale));
        const t=mode||v>=0?positive:negative;
        buf[a]=buf[b]=t[index];buf[a+1]=buf[b+1]=t[index+1];
        buf[a+2]=buf[b+2]=t[index+2];buf[a+3]=buf[b+3]=255;
        a+=4;b+=4;
      }
    }
    brush.putImageData(pixels,0,0);
    Q.cache.set(key,{state,c});
    return c;
  }
  function orbitalXY(r){
    const X=x=>r.x+(x+4)*r.w/8,Y=y=>r.y+(2-y)*r.w/8;
    return {X,Y};
  }
  function orbitalMap(g,p,r,m,mode,slot=0){
    const {X,Y}=orbitalXY(r);
    const tex=orbitalTexture(m.R,m.sign,mode,slot);
    g.save();g.imageSmoothingEnabled=true;
    g.drawImage(tex,.5,.5,640,320,r.x,r.y,r.w,r.w/2);
    if(m.sign<0)line(g,X(0),Y(-2),X(0),Y(2),p.bg,2.1);
    g.restore();
  }
  function nuclei(g,p,r,R,z=1){
    const {X,Y}=orbitalXY(r);
    for(const d of [-1,1]){
      const x=X(R*d/2),y=Y(0);
      dot(g,x,y,7.1*z,p.bg,p.ink,1.6*z);
      dot(g,x,y,2.8*z,p.ink);
    }
  }
  function orbitalProfile(g,p,r,m,mode,height,xProbe,opts={}){
    const z=opts.z||1;
    const fn=mode?m.density:m.psi;
    const cap=mode ? .45 : .7,bot=mode?0:-cap;
    const X=x=>r.x+(x+4)*r.w/8;
    const Y=y=>r.y+r.h*(cap-y)/(cap-bot);
    for(const j of [-4,-2,0,2,4]){
      line(g,X(j),r.y,X(j),r.y+r.h,p.grid,1.2*z);
      num(g,fixed(j,0),X(j),r.y+r.h+21*z,19*z,p.muted,'center',500);
    }
    for(const q of (mode?[0,.225,cap]:[-cap,0,cap])){
      line(g,X(-4),Y(q),X(4),Y(q),q===0?p.muted:p.grid,(q===0?1.65:1.1)*z);
      if(q===.225)continue;
      num(g,q===0?'0':fixed(q,mode?2:1),X(-4)-8*z,Y(q),19*z,p.muted,'right',500);
    }
    for(const side of [-1,1]){
      const c=mode||m.sign===1||side===-1?p.accent:p.alt;
      const u=t=>4*t*side;
      const pts=[[X(0),Y(0)]];
      for(let i=0;i<=144;i++){const x=u(i/144);pts.push([X(x),Y(fn(x,height))]);}
      pts.push([X(4*side),Y(0)]);
      polygon(g,pts,ink(c,.12));
      curve(g,152,t=>[X(u(t)),Y(fn(u(t),height))],c,3.1*z);
    }
    if(xProbe!=null){
      const x=X(xProbe),v=fn(xProbe,height);
      line(g,x,r.y,x,r.y+r.h,p.ink,1.4*z,[5*z,4*z]);
      dot(g,x,Y(v),5.2*z,p.bg,p.ink,2.4*z);
    }
    return {X,Y};
  }

  // 每列对应一组同时记录，同一列的两个实点始终代表两个电子。
  function pairTape(g,p,geom,data,shown,options={}){
    const {x,y,w,row,pitch}=geom,step=w/10;
    const z=options.z||1,sz=options.label||20*z;
    const radius=Math.min(step*.132,row*.19);
    const s=options.emphasis??1;
    const fontLabel=options.indices||19*z;
    for(let group=0;group<2;group++){
      const y0=y+pitch*group;
      txt(g,options.compact?'左':'左区',x-14*z,y0+row*.5,sz,p.ink,'right',600);
      txt(g,options.compact?'右':'右区',x-14*z,y0+row*1.5,sz,p.ink,'right',600);
      rect(g,x,y0,w,row*2,ink('#ffffff',.72),p.grid,1.45*z);
      for(let j=0;j<10;j++){
        const idx=group*10+j,v=data.tape[idx],active=clip(shown-idx),a=x+j*step,mid=a+step*.5;
        const same=v!==1;
        if(j)line(g,a,y0,a,y0+2*row,p.grid,1.3*z);
        num(g,idx+1,mid,y0-20*z,fontLabel,idx<shown?p.ink:p.muted,'center',500);
        if(active>0){
          const c=same?p.alt:p.accent;
          rect(g,a+1.5*z,y0+1.5*z,step-3*z,2*row-3*z,ink(c,.055+.045*s));
          for(const [side,n] of [[0,v],[1,2-v]]){
            const yy=y0+row*(side+.5);
            for(let i=0;i<n;i++){
              const xx=mid+(i-(n-1)*.5)*2.52*radius;
              dot(g,xx,yy,radius,c);
              dot(g,xx-radius*.29,yy-radius*.32,.28*radius,ink('#ffffff',.52));
            }
            if(!n)line(g,mid-radius,yy,mid+radius,yy,p.muted,1.8*z);
          }
          if(same&&s>0)line(g,a+5*z,y0+row*2+4*z,a+step-5*z,y0+row*2+4*z,ink(p.alt,s),3.6*z);
        }
        if(active<1){
          const start=y0+row*2*active;
          rect(g,a+1,start,step-2,y0+2*row-start,'#dfe5e0');
          inside(g,a+1,start,step-2,y0+2*row-start,()=>{
            hatch(g,a+1,y0,step-2,2*row,'#c7d1cb',10*z,-1,z);
          });
        }
      }
      line(g,x,y0+row,x+w,y0+row,p.grid,1.15*z);
    }
  }

  Q.early={
    C,colors,style,pi,tau,clip,mix,ease,wrap,round,fixed,pct,signed,
    anomaly,sweep,orbit,ramp,wave,standing,boltz,rng,clearSample,sample,gas,gasSample,bond,membrane,orbital,pairCounts,
    font,txt,num,ink,grad,radial,fade,inside,fillStroke,line,rect,box,dot,oval,polygon,curve,arrow,bracket,hatch,sphere,glow,
    sky,ellipseXY,orbitPlate,
    rollingTrack,waterMeter,
    scopeGrid,scopeWave,probe,rail,mirror,railProbe,
    levelLadder,probabilityBar,
    cell,impulses,gauge,
    chain,sectionView,
    membraneMesh,responsePlot,
    orbitalXY,orbitalMap,nuclei,orbitalProfile,
    pairTape
  };
})(globalThis.QM);

