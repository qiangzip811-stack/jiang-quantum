(function(Q){
  'use strict';
  const E=Q.early;
  const {
    colors,style,pi,tau,clip,mix,ease,wrap,round,fixed,pct,signed,
    orbit,ramp,wave,standing,boltz,clearSample,sample,gas,gasSample,bond,membrane,orbital,pairCounts,
    txt,num,ink,grad,fade,inside,fillStroke,line,rect,box,dot,oval,polygon,curve,arrow,bracket,hatch,sphere,glow
  }=E;
  function lab(code,anchor,spec){
    const sec=anchor.slice(0,anchor.lastIndexOf('.'));
    Q.addLab({code,sec,anchor,...style(code),...spec});
  }
  function range(key,label,min,max,step,unit='',digits=0,other={}){
    return {type:'range',key,label,min,max,step,unit,digits,...other};
  }
  function choice(key,label,options){return {type:'choice',key,label,options};}
  function button(label,run,disabled){return {type:'button',label,run,disabled};}

  function orbitLayout(narrow){
    return narrow ? {cx:280,cy:207,a:162} : {cx:276,cy:278,a:221};
  }
  function eccentricity(e){return Math.abs(e-1/3)<1e-8?'1/3':fixed(e,3);}
  function drawK1(g,s,{w,h,narrow}){
    const p=colors('K1'),O=orbit(s),{cx,cy,a}=orbitLayout(narrow);
    E.sky(g,w,h);
    E.orbitPlate(g,p,cx,cy,a,O,{speedScale:.037});
    num(g,'e = '+eccentricity(O.e),24,29,22,p.ink,'left',500);
    if(narrow)num(g,'Δt / T = '+pct(O.q,0),w-20,22,21,p.ink,'right',500);
    const x=narrow?24:559,right=w-(narrow?24:30),W=right-x;
    const scale=Math.ceil(Math.max(O.a.arc,O.b.arc)*4)/4;
    if(!narrow){
      txt(g,'两段时间',x,65,23,p.muted);
      num(g,'Δt / T = '+pct(O.q,0),right,65,26,p.ink,'right');
      line(g,x,102,right,102,p.grid,1.5);
      txt(g,'沿轨迹量弧长',x,151,24,p.ink,'left',600);
      num(g,'0 – '+fixed(scale,2)+' a',right,151,21,p.muted,'right',500);
    }
    for(const [i,S,c] of [[0,O.a,p.accent],[1,O.b,p.alt]]){
      const y=narrow?426+i*54:205+i*77;
      const bx=x+(narrow?72:42),bw=W-(narrow?205:169);
      txt(g,narrow?(i?'乙弧':'甲弧'):(i?'乙':'甲'),x,y,23,c,'left',600);
      line(g,bx,y,bx+bw,y,p.grid,2);
      for(let j=0;j<=4;j++)line(g,bx+j*bw/4,y-7,bx+j*bw/4,y+7,p.grid,1.4);
      const d=bw*S.arc/scale;
      line(g,bx,y,bx+d,y,c,6);
      line(g,bx+d,y-11,bx+d,y+11,c,2.5);
      num(g,fixed(S.arc,3)+' a',right,y,narrow?28:27,c,'right');
    }
    if(narrow){
      line(g,x,515,right,515,p.grid,1.5);
      txt(g,'扫过面积占比',x,559,22,p.ink,'left',600);
      for(const [i,c] of [[0,p.accent],[1,p.alt]]){
        const k=right-145+i*145;
        txt(g,i?'乙':'甲',k-112,560,22,c,'center',600);
        num(g,pct(O.q,1),k,560,31,c,'right');
      }
      txt(g,'箭头表示每段中间时刻的速度',w/2,598,20,p.muted,'center');
    }else{
      line(g,x,331,right,331,p.grid,1.4);
      txt(g,'占整个椭圆的面积',x,376,23,p.ink,'left',600);
      for(const [i,S,c] of [[0,O.a,p.accent],[1,O.b,p.alt]]){
        const k=x+i*W/2,y=430;
        inside(g,k,y-15,37,30,()=>{hatch(g,k,y-15,37,30,c,7,i?1:-1,2);});
        rect(g,k,y-15,37,30,ink(c,.12),c,1);
        num(g,pct(S.area/(pi*S.b),1),k+52,y,32,c);
      }
      txt(g,'箭头表示每段中间时刻的速度',x,505,21,p.muted);
    }
  }
  lab('K1','1.1.1',{
    targets:['1.1.1','1.1.4','1.1.5'],
    title:'把两段等时轨迹摊开量',short:'等时扫面积',kind:'轨道观测',
    intro:'两段弧相隔半个周期。移动甲弧，乙弧同步跟随，量尺把两段弧按同一比例展开。',
    question:'在近日点附近走过的弧更长，太阳和小行星的连线扫过的面积也更大吗？',
    steps:['选“两端等时”，比较甲、乙的弧长和阴影面积占比。','沿轨道点按或拖动甲弧，把它移到最上方再观察。','改成圆轨道，调长两段时间，比较两根速度箭头。'],
    transfer:'若甲、乙两段的时长改为一比二，扫过的面积比会随偏心率改变吗？',
    answer:'引力对日心的力矩为零，角动量守恒。每条轨道上的面积速率都是常数，所以两段的面积比为一比二。换一条轨道，面积速率的数值可以改变。',
    theory:[
      ['等时点','半长轴为 a，周期为 T。t 从近日点起算。解 u − e sin u = 2πt/T，得到偏近点角 u。取日心为原点，x = a(cos u − e)，y = b sin u，b = a√(1 − e²)。'],
      ['扫过面积','单位时间扫过 r v⊥/2 的面积，v⊥ 为速度垂直于日心连线的分量。角动量守恒给出 ΔA = πab Δt/T。图中百分数相对于整个椭圆。'],
      ['速率与弧长','偏心率为 1/3 时，近日点离太阳的距离为远日点的一半，瞬时速率恰好两倍。两段各取 10% 周期时，弧长比约 1.97。']
    ],
    limit:'太阳固定在右焦点，只计其引力。点的尺寸示意，轨道小刻点每隔 1/36 周期。弧长由数值积分得到，刻尺随两段中较长的一段调整，读数单位为 a。',
    initial:{ecc:20,phase:0,span:10,running:false},
    controls:[
      range('ecc','偏心率',0,45,1,'',0,{format:v=>eccentricity(v/60)}),
      range('phase','甲段中心时刻',0,100,.5,'% T',1),
      range('span','每段时长',2,20,1,'% T')
    ],
    presets:[{label:'两端等时',values:{ecc:20,phase:0,span:10,running:false}},
      {label:'圆轨道',values:{ecc:0,phase:0,span:10,running:false}},
      {label:'更扁的椭圆',values:{ecc:39,phase:0,span:10,running:false}}],
    tick(s,dt){s.phase=wrap(s.phase+dt*4.5,100);},
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up')return;
      const {cx,cy,a}=orbitLayout(narrow),e=s.ecc/60;
      const X=(x-cx)/a,Y=(cy-y)/(a*Math.sqrt(1-e*e));
      if(Math.abs(Math.hypot(X,Y)-1)>.34)return;
      const u=Math.atan2(Y,X);
      s.phase=wrap(Math.round((u-e*Math.sin(u))/tau*200)/2,100);s.running=false;
    },
    draw:drawK1,
    read(s){
      const {a,b,e,q}=orbit(s);
      return {stats:[['甲、乙弧长比',fixed(a.arc/b.arc,3)],['时窗中心速率比',fixed(a.speed/b.speed,3)],['每段扫面积',fixed(pi*a.b*q,3)+' a²']],
        status:`甲段中心在周期的 ${pct(wrap(s.phase/100),1)} 处，偏心率为 ${eccentricity(e)}。调小每段时长，比较弧长比与时窗中心速率比。`,
        extra:[['弧段','弧长 (a)','面积 (a²)','中点速率 (a/T)'],...[[a,'甲'],[b,'乙']].map(([z,k])=>[k,fixed(z.arc,4),fixed(z.area,4),fixed(z.speed,4)])]};
    },
    snapshot(s){
      const {a,b,e}=orbit(s);
      return {'偏心率':e,'甲中心时刻 (% T)':s.phase,'乙中心时刻 (% T)':wrap(s.phase+50,100),'每段时长 (% T)':s.span,
        '甲弧长 (a)':a.arc,'乙弧长 (a)':b.arc,'弧长比':a.arc/b.arc,'甲面积 (a²)':a.area,'乙面积 (a²)':b.area,
        '甲速率 (a/T)':a.speed,'乙速率 (a/T)':b.speed,'速率比':a.speed/b.speed};
    }
  });

  function rampLayout(narrow){
    return narrow ? {x:63,y:101,w:423,h:131,z:1} : {x:66,y:135,w:513,h:166,z:1.12};
  }
  function drawK2(g,s,{narrow,w,h}){
    const p=colors('K2'),v=ramp(s.mass),{x,y,w:len,h:drop,z}=rampLayout(narrow);
    const x0=narrow?259:46,y0=narrow?382:431;
    const right=narrow?532:584;
    txt(g,'相同用时',narrow?23:35,34,22,p.muted);
    dot(g,narrow?185:210,34,9,p.accent);
    txt(g,'匀加速',narrow?205:231,34,22,p.accent,'left',600);
    dot(g,narrow?380:373,34,11,null,p.alt,2.4,[5,3]);
    txt(g,'匀速',narrow?400:396,34,22,p.alt,'left',600);
    E.rollingTrack(g,p,x,y,len,drop,s.mass,{z});
    const bottleX=narrow?112:768,bottleY=narrow?546:383;
    E.waterMeter(g,p,bottleX,bottleY,s.mass,narrow ? .76 : 1.09,s.running?s.mass*.19:0);
    num(g,fixed(s.mass,1)+' g',bottleX,narrow?592:458,narrow?30:36,p.ink,'center');
    if(!narrow)txt(g,'水钟收水质量',bottleX,502,22,p.muted,'center');
    if(narrow)line(g,26,311,w-26,311,p.grid,1.5);
    else line(g,38,390,590,390,p.grid,1.5);
    const cols=narrow?[[x0,y0],[x0,y0+64]]:[[x0,y0],[x0+289,y0]];
    for(const [i,name,r,c] of [[0,'匀加速',v.accelerated,p.accent],[1,'匀速',v.uniform,p.alt]]){
      const [left,top]=cols[i];
      const r1=narrow?right:left+234;
      txt(g,name,left,top,22,c,'left',600);
      num(g,pct(r,2),r1,top,27,c,'right');
      line(g,left,top+24,r1,top+24,p.grid,3);
      line(g,left,top+24,mix(left,r1,r),top+24,c,5,i?[7,4]:undefined);
    }
    if(narrow){
      txt(g,'走过全程的比例',x0,342,21,p.muted);
      txt(g,'复现均值',x0,521,21,p.muted,'left',600);
      txt(g,'1/4 程    28 g',x0,553,22,p.ink);
      txt(g,'全程      56 g',x0,586,22,p.ink);
    }else{
      txt(g,'复现均值',x0,514,21,p.muted,'left',600);
      txt(g,'1/4 程    28 g',x0+155,514,22,p.ink);
      txt(g,'全程    56 g',right-9,514,22,p.ink,'right');
    }
  }
  lab('K2','1.1.2',{
    targets:['1.1.2','1.1.3'],
    title:'称一杯水，预测滚珠位置',short:'斜槽与水钟',kind:'历史数据',
    intro:'两种模型都用 56 g 水对应全程。移动滚珠或调收水量，让实心滚珠和虚线圆圈分别给出匀加速和匀速的预测位置。',
    question:'接到 28 g 水时，哪种模型能解释滚珠只滚过了四分之一程？',
    steps:['选“用时一半”，对照两种模型的停点与复现均值。','把收水质量调到 42 g，记录两种预测相差多少。','按“从头计时”，观察两种预测何时相距最远。'],
    transfer:'如果在全程九分之一处停表，两个模型各预言能收到多少克水？',
    answer:'匀速时，时间与路程成正比，收水量为 56/9 ≈ 6.22 g。从静止匀加速时，时间与路程的平方根成正比，收水量为 56/3 ≈ 18.67 g。',
    theory:[
      ['水钟定标','设流量恒定，全程用时 T，全程收水 56 g。接到 m 克水时，经过的时间占比为 q = t/T = m/56。'],
      ['两种预测','匀速模型给出 s/L = q。从静止开始，以恒定加速度 a 运动，s = at²/2，故 s/L = q²。L 是全程。'],
      ['哪里分得最开','两预测的位置差为 q − q² = 1/4 − (q − 1/2)²。收水 28 g 时差值最大，等于全程的四分之一。']
    ],
    limit:'弗吉尼亚大学 1996 年课堂复现中两处各称三次，图上列均值。其他位置是模型预测。以一致的计时起点和稳定流量为前提，画面时间经过缩放。',
    initial:{mass:28,running:false},
    controls:[range('mass','收水质量',0,56,.1,'g',1),button('从头计时',s=>{s.mass=0;s.running=true;})],
    presets:[{label:'用时一半',values:{mass:28,running:false}},{label:'试算 42 g',values:{mass:42,running:false}},
      {label:'全程定标',values:{mass:56,running:false}}],
    tick(s,dt){
      if(s.mass>=56)s.mass=0;
      s.mass=Math.min(56,s.mass+dt*7);
      if(s.mass>=56)s.running=false;
    },
    change(s,key){if(key==='mass')s.running=false;},
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up')return;
      const t=rampLayout(narrow),dx=x-t.x,dy=y-t.y;
      const u=(t.w*dx+t.h*dy)/(t.w*t.w+t.h*t.h);
      if(u<-.045||u>1.045||Math.abs(dx*t.h-dy*t.w)>55*Math.hypot(t.w,t.h))return;
      s.mass=round(56*Math.sqrt(clip(u)),1);s.running=false;
    },
    draw:drawK2,
    read(s){
      const v=ramp(s.mass);
      const match=Math.abs(s.mass-28)<.001||Math.abs(s.mass-56)<.001;
      return {stats:[['用时占比',pct(v.t)],['匀加速路程',pct(v.accelerated,2)],['匀速路程',pct(v.uniform,2)]],
        status:`收水 ${fixed(s.mass,1)} g，两种预测相差全程的 ${pct(v.uniform-v.accelerated,2)}。${match?'此处可与下方的复现均值核对。':'此处只有预测值，可选择增测位置。'}`,
        extra:[['数据','水量 (g)','路程占比'],['复现均值','28','25%'],['复现均值','56','100%'],['匀加速预测',fixed(s.mass,1),pct(v.accelerated,2)],['匀速预测',fixed(s.mass,1),pct(v.uniform,2)]]};
    },
    snapshot(s){
      const {t,uniform,accelerated}=ramp(s.mass);
      return {'收水质量 (g)':s.mass,'用时占比':t,'匀加速预测占比':accelerated,'匀速预测占比':uniform,'两预测之差':uniform-accelerated};
    }
  });

  function scopeLayout(w,narrow){
    const x=narrow?62:76;
    return {x,w:w-x-(narrow?36:54),h:narrow?89:78,top:narrow?157:143,bottom:narrow?460:415};
  }
  function currentWave(s){return wave(s.amp,s.freq,s.time,s.x);}
  function drawW1(g,s,{w,narrow}){
    const p=colors('W1'),a=scopeLayout(w,narrow),D=currentWave(s),R=wave(10,400,s.time,s.x);
    const X=a.x,H=a.h,W=a.w,end=X+W;
    for(const [i,y] of [[0,a.top],[1,a.bottom]]){
      const cols=i?4:narrow?3:6;
      const titleY=y-H-34;
      txt(g,i?'探头记录':'空间剖面',24,titleY,23,p.ink,'left',600);
      num(g,'E  (V/m)',139,titleY,22,p.muted,'left',500);
      num(g,i?'E = '+signed(D.e,2)+' V/m':'x = '+fixed(s.x,0)+' nm',w-24,titleY,25,p.alt,'right');
      E.scopeGrid(g,p,X,y,W,H,cols);
      for(const v of [-20,0,20])num(g,v===-20?'−20':v,X-12,y-v*H/20,20,p.muted,'right',500);
      const trace=(model,t)=>i?model.field(s.x,s.time-4+4*t)/20:model.field(1800*t,s.time)/20;
      if(s.compare)E.scopeWave(g,p,X,y,W,H,t=>trace(R,t),p.muted,1,1,true);
      E.scopeWave(g,p,X,y,W,H,t=>trace(D,t),p.accent);
      const xx=i?end:X+s.x/1800*W;
      E.probe(g,p,xx,y-H*D.e/20,y-H-10);
      for(let k=0;k<=cols;k++){
        const v=i?(k===cols?'0':'−'+(4-k)):String(1800*k/cols);
        num(g,v,X+W*k/cols,y+H+23,20,p.muted,'center',500);
      }
      const axis=i?'相对当前时刻  Δt (fs)':'位置  x (nm)';
      txt(g,axis,X+W*.5,y+H+(narrow?49:47),21,p.muted,'center');
    }
  }
  lab('W1','2.1.2',{
    targets:['2.1.2','2.1.3','4.2.7'],title:'同一个探头，读位置和时间',short:'光波探头',kind:'双轴读数',
    intro:'上图是一列在真空中向右传播的光波。移动探头，观察下图同一位置在最近四飞秒内的电场，比较振幅和频率的效果。',
    question:'电场峰值加倍，或只把频率加倍，哪次使平均能流密度变成四倍？',
    steps:['运行后暂停，沿上图点按，核对两个橙圈指示的电场。','选“峰值加倍”，与基准虚线比较，并记录平均能流。','选“频率加倍”，再比较波长、周期和单光子能量。'],
    transfer:'电场峰值不变，频率从 400 THz 升到 800 THz，每秒穿过单位面积的平均光子数怎样变？',
    answer:'同一真空平面简谐波的平均能流密度由电场峰值决定。频率加倍，单光子能量加倍。为保持相同的平均能流密度，光子通量降到原来的一半。',
    theory:[
      ['两种横轴','E(x,t) = E₀ cos[2π(x/λ − ft)]，λ = c/f，周期 T = 1/f。下图零点代表当前时刻，向左是更早的时刻。1 fs = 10⁻¹⁵ s。'],
      ['平均能流','B₀ = E₀/c，电场和磁场同相。垂直于传播方向的平面上，平均能流密度 S = ε₀ c E₀²/2。这里用电场峰值，若用有效值则不再除以 2。'],
      ['光子数','单光子能量为 hf，平均光子通量为 S/(hf)。能流用 W/m² 表示，光子通量按每平方米每秒计。']
    ],
    limit:'单色平面行波，电场刻度固定在 ±20 V/m，时间慢放。虚线的峰值为 10 V/m、频率为 400 THz，和实线在初始时刻的原点同相。探头不扰动波，换参数后按新条件重绘整段记录。',
    initial:{amp:10,freq:400,x:440,time:0,compare:0,running:false},
    controls:[range('amp','电场峰值',2,20,1,'V/m'),range('freq','频率',200,900,10,'THz'),
      range('x','探头位置',0,1800,10,'nm'),choice('compare','基准波',[[0,'隐藏'],[1,'虚线叠加']])],
    presets:[
      {label:'基准',values:{amp:10,freq:400,time:0,compare:0,running:false}},
      {label:'峰值加倍',values:{amp:20,freq:400,time:0,compare:1,running:false}},
      {label:'频率加倍',values:{amp:10,freq:800,time:0,compare:1,running:false}}
    ],
    tick(s,dt){s.time+=dt*.48;},
    pointer(s,{x,y,phase,w,narrow}){
      if(phase==='up')return;
      const a=scopeLayout(w,narrow);if(Math.abs(y-a.top)>a.h+25)return;
      s.x=Math.round(180*clip((x-a.x)/a.w))*10;
    },
    draw:drawW1,
    read(s){
      const b=currentWave(s);
      return {stats:[['平均能流密度',fixed(b.S,4)+' W/m²'],['单光子能量',fixed(b.photon,3)+' eV'],['波长',fixed(b.lambda,1)+' nm'],['周期',fixed(b.period,2)+' fs']],
        status:`探头距原点 ${s.x} nm。上图橙圈和下图右端，都读到 ${signed(b.e,2)} V/m。${s.compare?'虚线是同一位置的基准波。':'选一个加倍预设可叠上基准波。'}`,
        extra:[['量','峰值电场 (V/m)','峰值磁场 (nT)','光子通量 (m⁻²·s⁻¹)'],['基准','10',fixed(10/E.C.c*1e9,2),wave(10,400,0,0).flux.toExponential(3)],
          ['当前',String(s.amp),fixed(b.B,2),b.flux.toExponential(3)]]};
    },
    snapshot(s){
      const b=currentWave(s);
      return {'峰值电场 (V/m)':s.amp,'频率 (THz)':s.freq,'位置 (nm)':s.x,'时刻 (fs)':s.time,'基准线':s.compare,
        '电场 (V/m)':b.e,'峰值磁场 (nT)':b.B,'波长 (nm)':b.lambda,'周期 (fs)':b.period,'平均能流 (W/m²)':b.S,
        '单光子能量 (eV)':b.photon,'光子通量 (m⁻²·s⁻¹)':b.flux};
    }
  });

  function railLayout(w,narrow){
    const x=narrow?58:78,L=w-x-(narrow?62:90);
    return {x,L,y:narrow?181:167,h:narrow?74:67,top:narrow?76:69,
      rail:narrow?286:260,base:narrow?494:452,signal:narrow?78:74};
  }
  function drawW2(g,s,{w,narrow}){
    const p=colors('W2'),b=standing(s),a=railLayout(w,narrow),X=x=>a.x+a.L*x/30;
    const {x,y,h,L,rail,base,signal}=a,probe=X(s.x);
    txt(g,'金属板',22,28,21,p.ink,'left',600);
    line(g,x-15,48,x-15,y-h-19,p.muted,1.4,[4,3]);
    num(g,fixed(s.f,2)+' GHz',w/2,29,23,p.ink,'center');
    num(g,'x = '+fixed(s.x,1)+' cm',w-22,29,23,p.alt,'right');
    E.mirror(g,p,x,y-h-19,2*h+38);
    line(g,x,y,x+L,y,p.muted,1.3);
    for(const dir of [-1,1])curve(g,380,q=>[x+L*q,y-dir*h*b.amp(30*q)],'#839faa',1.9,[5,4]);
    curve(g,380,q=>[x+L*q,y-h*b.field(30*q)],p.accent,3.5);
    line(g,probe,y,probe,rail,p.alt,1.7,[6,5]);
    line(g,probe,base-signal,probe,base,p.alt,1.7,[6,5]);
    E.rail(g,p,x,rail,L,30);
    txt(g,'cm',x+L+26,rail+49,19,p.muted);
    E.railProbe(g,p,probe,y,a.top);
    const labelY=base-signal-35;
    txt(g,'探头相对信号',x,labelY,22,p.ink,'left',600);
    num(g,pct(b.levelHere,1),x+L,labelY,26,p.alt,'right');
    for(const j of [0,.5,1]){
      line(g,x,base-j*signal,x+L,base-j*signal,p.grid,1.3,j===.5?[6,4]:undefined);
      if(j!==.5)num(g,j,x-12,base-j*signal,19,p.muted,'right');
    }
    const trace=q=>[x+L*q,base-signal*b.level(30*q)];
    g.beginPath();g.moveTo(x,base);
    for(let i=0;i<=420;i++)g.lineTo(...trace(i/420));
    g.lineTo(x+L,base);g.closePath();fillStroke(g,ink(p.accent,.09));
    curve(g,420,trace,p.accent,3.2);
    dot(g,probe,base-signal*b.levelHere,6.5,p.bg,p.alt,3);
    for(const [i,v,c] of [[0,s.a,p.accent],[1,s.b,p.alt]]){
      if(!Number.isFinite(v))continue;
      const xx=X(v);
      line(g,xx,base-signal-3,xx,base+14,c,1.6,[5,4]);
      polygon(g,[[xx-7,base+14],[xx+7,base+14],[xx,base+3]],c);
      if(Math.abs(probe-xx)>10)dot(g,xx,base-signal*b.level(v),4.2,c,p.bg,1.1);
    }
    const marker=v=>Number.isFinite(v)?fixed(v,1)+' cm':'未标记';
    txt(g,'起点  '+marker(s.a),x,base+46,21,p.accent,'left',600);
    txt(g,'终点  '+marker(s.b),x+L,base+46,21,p.alt,'right',600);
    const note=b.valid?`首尾 ${fixed(b.distance,1)} cm　按 ${s.gaps} 段计算`:'在信号最低处设置起点和终点';
    txt(g,note,w/2,base+(narrow?94:81),narrow?22:21,p.ink,'center');
  }
  lab('W2','2.1.4',{
    targets:['2.1.4','2.1.2'],
    title:'沿滑轨寻找不动的波节',short:'驻波测速',kind:'标尺实验',
    intro:'探头沿金属板法线滑动。上图画瞬时电场和包络，下图给出按当地电场均方值标定的相对信号。标出两个波节，用间隔数测波速。',
    question:'当探头经过四个连续的信号极小点，第一点到第四点之间有几个半波长？',
    steps:['选“只留起点”，从 6 cm 处向右拖动探头。','数过三个波节间隔，在信号为零处点“设为终点”。','选“频率加倍”，比较同样三段的总长和推算波速。'],
    transfer:'若把四个波节误计为四段，读数仍是 18.0 cm，算出的波速会偏高还是偏低？',
    answer:'波长估计值为两倍总长除以间隔数。误将间隔数从 3 改为 4，估计值只有原来的 3/4。乘上相同频率后会得到 2.25 × 10⁸ m/s。',
    theory:[
      ['信号','理想反射产生的电场可写成 E = 2E₀ sin(2πx/λ) cos(2πft)。屏幕按最大值归一化后，探头信号为 sin²(2πx/λ)。'],
      ['读尺','相邻电场波节相距半个波长。两个标记相距 L，之间有 j 个波节间隔，则 λ = 2L/j，行波速率为 v = fλ。计算时把厘米和吉赫兹换为米和赫兹。'],
      ['分辨率','探头按 0.1 cm 步进。每个标记取最近刻线，单点最大舍入误差为 0.05 cm。跨多个间隔有助于减小相对误差。']
    ],
    limit:'空气中的理想微波正入射，模拟波速取 3.00 × 10⁸ m/s。探头信号与局部电场均方值成正比，不能当作驻波的净能流。电场波动慢放。改变频率后清除旧标记。',
    initial:{f:2.5,x:9,phase:.11,a:6,b:24,gaps:3,running:false},
    controls:[range('x','探头位置',0,30,.1,'cm',1),range('f','微波频率',2,5,.1,'GHz',2),
      button('设为起点',s=>{s.a=s.x;}),button('设为终点',s=>{s.b=s.x;}),range('gaps','波节间隔数',1,10,1,'段')],
    presets:[
      {label:'只留起点',values:{f:2.5,x:6,a:6,b:null,gaps:3}},
      {label:'四个波节',values:{f:2.5,x:24,a:6,b:24,gaps:3}},
      {label:'频率加倍',values:{f:5,x:12,a:3,b:12,gaps:3}}
    ],
    change(s,key){if(key==='f'){s.a=null;s.b=null;}},
    tick(s,dt){s.phase=wrap(s.phase+.135*s.f*dt);},
    pointer(s,{w,x,y,phase,narrow}){
      if(phase==='up')return;
      const a=railLayout(w,narrow);
      if(y<a.top-26||y>a.base+25)return;
      s.x=round(30*clip((x-a.x)/a.L),1);
    },
    draw:drawW2,
    read(s){
      const d=standing(s);
      let note='移动探头到信号极小处，各设一个不同的起点和终点。';
      if(d.valid){
        if(!d.nodesOk)note='至少一处标记偏离极小值。先在下图找零点，再用步进键微调。';
        else if(s.gaps!==d.count)note='标记靠近波节，但间隔数和图形不相符。重新数两点间的峰。';
        else note=`两端均靠近信号极小值。每个间隔长约 ${fixed(d.distance/s.gaps,2)} cm。`;
      }
      const mark=(name,x)=>[name,x==null?'—':fixed(x,1),x==null?'—':pct(d.level(x),2)];
      return {stats:[['探头信号',pct(d.levelHere,1)],['首尾距离',d.valid?fixed(d.distance,1)+' cm':'待标记'],
        ['推算波长',d.valid?fixed(d.inferred,2)+' cm':'待标记'],['推算波速',d.valid?fixed(d.v/1e8,2)+' × 10⁸ m/s':'待标记']],
        status:note,extra:[['位置','读尺 (cm)','相对信号'],mark('起点',s.a),mark('终点',s.b),mark('探头',s.x)]};
    },
    snapshot(s){
      const d=standing(s);
      return {'频率 (GHz)':s.f,'探头 (cm)':s.x,'探头信号比':d.levelHere,'相位 (周)':s.phase,'起点 (cm)':s.a??'','终点 (cm)':s.b??'',
        '间隔数':s.gaps,'首尾距离 (cm)':d.distance??'','测得波长 (cm)':d.inferred??'','推算速率 (m/s)':d.v??''};
    }
  });

  function probLabel(r,d=1){return r>0 && 100*r<.5*10**(-d)?'<'+(10**(-d)).toFixed(d)+'%':pct(r,d);}
  function drawG1(g,s,{w,narrow}){
    const p=colors('G1'),m=boltz(s.gap,s.temp,s.model);
    const left=narrow?94:350,right=w-(narrow?18:36),unit=(right-left)/m.n;
    const bottom=narrow?375:334,H=narrow?273:232;
    const center=i=>left+(i+.5)*unit;
    const R=narrow?40:42;
    rect(g,24,23,20,20,p.accent);txt(g,'理论占比',56,34,22,p.accent,'left',600);
    dot(g,narrow?198:224,34,8,p.bg,p.alt,3.2);
    txt(g,'样本频率',narrow?216:245,34,22,p.alt,'left',600);
    num(g,'N = '+s.N,w-24,34,26,p.ink,'right');
    if(!narrow){
      line(g,252,82,252,517,p.grid,1.5);
      txt(g,'能量 (meV)',37,94,22,p.muted,'left',600);
      E.levelLadder(g,p,m,84,262+1.065*m.gap*(m.n-1),124,2.13,{last:s.last});
      num(g,'Δ = '+s.gap+' meV',40,431,24,p.ink);
      txt(g,s.model?'高能级有三个态':'每个能级一个态',40,471,20,p.muted);
      txt(g,s.last<0?'尚未抽样':'上次  '+(s.last*s.gap)+' meV',40,511,20,p.alt,'left',600);
    }
    for(let j=0;j<=4;j++){
      const y=bottom-H*j/4;
      line(g,left,y,right,y,j?p.grid:p.muted,j?1.3:2);
      num(g,(j*25)+'%',left-10,y,20,p.muted,'right',500);
    }
    const by=narrow?429:384;
    for(const [j,label,c] of [[0,'能量',p.muted],[1,'理论',p.accent],[2,'样本',p.alt],[3,'次数',p.muted]]){
      txt(g,label,left-10,by+R*j,narrow?21:20,c,'right',500);
    }
    for(let j=0;j<m.n;j++){
      const x=center(j),bw=Math.min(unit*.52,92);
      E.probabilityBar(g,p,x-bw/2,bottom,bw,H,m.p[j]);
      if(s.N){
        const y=bottom-H*s.counts[j]/s.N;
        line(g,x-bw*.65,y,x+bw*.65,y,p.bg,5.4);
        line(g,x-bw*.65,y,x+bw*.65,y,p.alt,2.1);
        dot(g,x,y,7,p.bg,p.alt,3.1);
      }
      num(g,j*s.gap+' meV',x,by,narrow?20:21,p.ink,'center',500);
      num(g,probLabel(m.p[j]),x,by+R,23,p.accent,'center');
      num(g,s.N?probLabel(s.counts[j]/s.N):'—',x,by+2*R,23,p.alt,'center');
      num(g,s.counts[j],x,by+3*R,22,p.ink,'center',500);
    }
    if(narrow)txt(g,s.model?'低能级一个态，高能级三个态':'四个能级，每级一个态',w/2,592,21,p.muted,'center');
  }
  function seedG1(s){clearSample(s);sample(s,24);}
  lab('G1','3.1.2',{
    targets:['3.1.2','3.1.1'],title:'温度变了，能级占比也会变吗',short:'能级抽样',kind:'统计抽样',
    intro:'紫柱给出选定能级的热平衡概率，橙圈统计实际抽到的频率。先变温度，再变能级间距，比较大样本与小样本。',
    question:'把绝对温度和能级间距都加倍，哪几根理论概率柱会回到原来的高度？',
    steps:['记录“初始四级”的概率，再选“只升温”作比较。','选“间距也加倍”，逐个核对四根柱子的高度。','在“三重高能级”下增抽 200 次，比较样本与理论。'],
    transfer:'两能级系统中，若每个高能态的权重只有低能态的四分之一，高能级共有三个态，总概率还会过半吗？',
    answer:'令唯一低能态的权重为 1。高能级的总权重为 3/4，归一化后占比为 (3/4)/(1 + 3/4) = 3/7，低于一半。',
    theory:[
      ['能级权重','设第 j 级能量为 jΔ，有 gⱼ 个态。单态权重为 exp(−jΔ/kT)，同一级的权重相加得到 wⱼ = gⱼ exp(−jΔ/kT)。k 为玻耳兹曼常数。'],
      ['归一化','pⱼ = wⱼ/Σwᵢ。间距与绝对温度同比变化，Δ/(kT) 不变，所有概率保持原值。18 meV、300 K 时每升一级的单态权重约乘 0.498。'],
      ['抽样','每次按这些概率独立抽取一次能级。有限样本的频率可以偏离理论概率。哪怕某级暂未出现，它的理论概率也可能大于零。']
    ],
    limit:'只在选定的两级或四级内归一，假定正温热平衡。抽样用固定种子，便于课堂复现。预设各显示首批 24 次，手调条件时清空旧记录。样本上限为 10000 次。',
    initial:{temp:300,gap:18,model:0,running:false,N:0,counts:[0,0,0,0],part:0,last:-1},
    controls:[
      range('temp','绝对温度',120,900,10,'K'),range('gap','相邻能级间距',12,42,1,'meV'),
      choice('model','能级与态数',[[0,'四级各一态'],[1,'两级，一态与三态']]),
      button('增抽 1 次',s=>sample(s,1),s=>s.N>=10000),
      button('增抽 200 次',s=>sample(s,200),s=>s.N>=10000),
      button('清空样本',s=>{clearSample(s);s.running=false;})
    ],
    presets:[
      {label:'初始四级',values:{temp:300,gap:18,model:0,running:false}},
      {label:'只升温',values:{temp:600,gap:18,model:0,running:false}},
      {label:'间距也加倍',values:{temp:600,gap:36,model:0,running:false}},
      {label:'三重高能级',values:{temp:300,gap:18,model:1,running:false}}
    ],
    init:seedG1,
    change(s,key){
      if(key==='preset')seedG1(s);
      else if(['temp','gap','model'].includes(key)){clearSample(s);s.running=false;}
    },
    tick(s,dt){
      s.part+=36*dt;const n=Math.floor(s.part);s.part-=n;
      if(n)sample(s,n);
    },
    draw:drawG1,
    read(s){
      const m=boltz(s.gap,s.temp,s.model),top=m.n-1;
      const intro=s.N?`已抽 ${s.N} 次，最高级出现 ${s.counts[top]} 次。`:'已清空旧样本，可单次抽样或按运行连续抽样。';
      return {stats:[['相邻单态权重比',fixed(m.q,3)],['最高级理论占比',probLabel(m.p[top],2)],['平均能量',fixed(m.mean,2)+' meV']],
        status:intro+(s.N>=10000?'已到上限，清空后可以重做。':s.model?'高能级有三个态，观察总占比能否过半。':'比较理论与样本一栏的差值。'),
        extra:[['能量 (meV)','态数','理论概率','抽到次数','频率'],...m.p.map((v,i)=>[String(i*s.gap),String(m.g[i]),probLabel(v,2),String(s.counts[i]),s.N?probLabel(s.counts[i]/s.N,2):'—'])]};
    },
    snapshot(s){
      const m=boltz(s.gap,s.temp,s.model);
      const result={'温度 (K)':s.temp,'间距 (meV)':s.gap,'能级数':m.n,'最高级态数':m.g[m.n-1],'单态权重比':m.q,'平均能量 (meV)':m.mean,'样本数':s.N};
      for(let i=0;i<4;i++){
        result['第'+(i+1)+'级理论概率']=m.p[i]??'';
        result['第'+(i+1)+'级计数']=i<m.n?s.counts[i]:'';
        result['第'+(i+1)+'级频率']=s.N&&i<m.n?s.counts[i]/s.N:'';
      }
      return result;
    }
  });

  function gasModels(s){return [gas(s.temp,s.density,1),gas(s.temp,s.density,s.ratio)];}
  function drawG2(g,s,{w,narrow}){
    const p=colors('G2'),models=gasModels(s);
    const W=narrow?207:366,H=narrow?174:154,Y=narrow?104:88;
    const scale=2.3*Math.sqrt(s.temp*s.ratio/300);
    const base=narrow?392:350;
    line(g,w/2,26,w/2,narrow?588:535,p.grid,1.5);
    for(const [j,d] of models.entries()){
      const c=j?p.alt:p.accent,cx=w*(j ? .75 : .25),x=cx-W*.5;
      const A=gasSample(d,s.time,s.window,W/H);
      txt(g,(j?'乙':'甲')+'  '+(d.ratio*4)+' u',cx,narrow?30:29,24,c,'center',600);
      txt(g,'均方根  '+fixed(d.rms,0)+' m/s',cx,narrow?64:57,21,p.ink,'center',500);
      E.cell(g,p,x,Y,W,H,A,c,narrow ? .86 : 1);
      txt(g,'右壁 '+s.window+' 秒内 '+A.hits.length+' 次',cx,narrow?311:270,21,p.ink,'center');
      E.impulses(g,p,x,base,W,narrow?51:52,A.hits,s.window,scale,c);
      E.gauge(g,p,cx,narrow?535:475,narrow?87:89,d.p/1000,{color:c,font:narrow?28:30});
    }
  }
  lab('G2','3.2.1',{
    targets:['3.2.1','3.2.2','1.1.3'],title:'两箱气体，哪面壁受压更大',short:'碰壁与压强',kind:'粒子统计',
    intro:'甲箱粒子的质量固定为 4 u。让乙箱粒子变重，比较两箱的均方根速率、右壁碰撞记录和平均压强表。',
    question:'同温、同数密度下，单个粒子的质量变为四倍，单位面积每秒收到的冲量也会增加吗？',
    steps:['选“同质量”并运行，观察碰壁留下的冲量刻线。','选“质量四倍”，对照两箱的速率和撞壁次数。','回看时窗改成 8 秒，再核对两只压强表的读数。'],
    transfer:'保持两箱温度和体积相同，若也要求气体总质量相同，乙箱粒子仍重四倍，压强比会怎样？',
    answer:'总质量相同，每个乙粒子的质量是甲的四倍，故乙箱的粒子数密度为甲的四分之一。用 p = nkT，乙箱平均压强为甲的四分之一。',
    theory:[
      ['均分定理','对单原子理想气体，每个独立平动方向的平均动能为 kT/2。平均平动动能为 3kT/2，均方根速率为 √(3kT/m)。1 u 是统一原子质量单位。'],
      ['撞壁率','单位面积每秒的平均撞击次数为 J = n√[kT/(2πm)]。n 为粒子数密度。撞壁粒子按到达率取样，平均单次法向冲量为 √(2πmkT)。'],
      ['压强','两者相乘得 p = nkT。粒子质量变为四倍，均方根速率与撞壁率减半，平均单次冲量加倍，压强不变。']
    ],
    limit:'按三维理想气体和弹性反射计算。小窗是同一组初态按质量与温度缩放的代表粒子投影。刻线高度表示单次冲量，横向为慢放时间。压强表显示系综均值，单位为 kPa，量程 0 至 260 kPa。',
    initial:{temp:300,density:2,ratio:4,time:4,window:4,running:false},
    controls:[
      choice('ratio','乙、甲单粒子质量比',[[1,'1 倍'],[2,'2 倍'],[4,'4 倍'],[9,'9 倍']]),
      range('temp','两箱温度',150,600,25,'K'),
      range('density','共同数密度',1,3,.25,'',2,{format:v=>fixed(v,2)+' × 10²⁵ m⁻³'}),
      choice('window','回看时窗（慢放）',[[2,'2 秒'],[4,'4 秒'],[8,'8 秒']])
    ],
    presets:[
      {label:'同质量',values:{temp:300,density:2,ratio:1,time:4,window:4}},
      {label:'质量四倍',values:{temp:300,density:2,ratio:4,time:4,window:4}},
      {label:'同升到 600 K',values:{temp:600,density:2,ratio:4,time:4,window:4}}
    ],
    tick(s,dt){s.time+=dt;},
    change(s,key){if(['temp','ratio','density'].includes(key))s.time=4;},
    draw:drawG2,
    read(s){
      const [a,b]=gasModels(s),hits=[a,b].map(m=>gasSample(m,s.time,s.window).hits.length);
      const row=(d,k)=>[k,fixed(d.rms,1),fixed(d.J/1e27,3),fixed(d.impulse/1e-23,3),fixed(d.p/1e3,2)];
      return {stats:[['乙/甲撞壁率',fixed(b.J/a.J,3)],['乙/甲平均冲量',fixed(b.impulse/a.impulse,3)],['平均平动动能',fixed(a.E,2)+' meV'],['平均压强',fixed(a.p/1e3,2)+' kPa']],
        status:`慢放 ${s.window} 秒内，每箱跟踪 ${Math.round(s.density*12)} 个代表粒子，甲箱右壁记录 ${hits[0]} 次撞击，乙箱记录 ${hits[1]} 次。小样本次数比会波动。`,
        extra:[['箱','均方根速率 (m/s)','撞壁率 (10²⁷ m⁻²·s⁻¹)','平均冲量 (10⁻²³ N·s)','压强 (kPa)'],row(a,'甲'),row(b,'乙')]};
    },
    snapshot(s){
      const obj={'共同温度 (K)':s.temp,'数密度 (m⁻³)':s.density*1e25,'质量比':s.ratio,'慢放时刻 (s)':s.time,'回看时窗 (s)':s.window,'代表粒子数':Math.round(12*s.density)};
      for(const [j,m] of gasModels(s).entries()){
        const k=j?'乙':'甲';
        obj[k+'质量 (u)']=m.ratio*4;obj[k+'均方根速率 (m/s)']=m.rms;
        obj[k+'平均动能 (meV)']=m.E;obj[k+'撞壁率 (m⁻²·s⁻¹)']=m.J;
        obj[k+'单次平均冲量 (N·s)']=m.impulse;obj[k+'压强 (Pa)']=m.p;
        obj[k+'示例碰壁数']=gasSample(m,s.time,s.window).hits.length;
      }
      return obj;
    }
  });

  function bondLayout(narrow){
    return narrow ? {left:68,y:104,L:302,x:68,Y:261,W:462,H:221,A:495}
      : {left:101,y:107,L:545,x:97,Y:253,W:494,H:237,A:825};
  }
  function bondLegend(g,p,x,y,c,label,dashed=false){
    line(g,x,y,x+38,y,c,3.5,dashed?[7,4]:undefined);
    txt(g,label,x+50,y,21,c,'left',600);
  }
  function drawM1(g,s,{w,narrow}){
    const p=colors('M1'),a=bondLayout(narrow),m=bond(s.alpha,s.strain,s.area);
    const X=q=>a.x+a.W*(q+4)/12,top=a.Y,base=a.Y+a.H;
    const isStress=s.mode===1;
    const max=isStress?Math.ceil(Math.max(...[-4,8].map(q=>Math.abs(bond(s.alpha,q).sigma)))*1.055/5)*5:80;
    const min=isStress?-max:0;
    const Y=v=>base-(v-min)*a.H/(max-min);
    const value=d=>isStress?d.sigma:d.U*1000;
    const vRef=u=>isStress?bond(s.alpha,u):bond(10,u);
    const ref=isStress?'A = 0.040 nm²':'α = 10 nm⁻¹';
    const live=isStress?'A = '+fixed(s.area,3)+' nm²':'α = '+s.alpha+' nm⁻¹';
    num(g,'r = '+fixed(m.r,4)+' nm',narrow?19:38,34,narrow?20:24,p.ink);
    num(g,'F = '+signed(m.F,3)+' nN',narrow?182:348,34,narrow?20:24,p.accent);
    num(g,'A = '+fixed(m.A,3)+' nm²',w-(narrow?19:34),34,narrow?20:24,p.alt,'right');
    E.chain(g,p,a.left,a.y,a.L,s.strain,{z:narrow ? .89 : 1.28});
    E.sectionView(g,p,a.A,a.y,s.area,narrow ? .81 : 1.16);
    line(g,narrow?20:32,168,w-(narrow?20:32),168,p.grid,1.4);
    if(narrow){
      bondLegend(g,p,31,197,p.accent,live);
      bondLegend(g,p,290,197,p.alt,ref,true);
    }else{
      bondLegend(g,p,653,264,p.accent,live);
      bondLegend(g,p,653,313,p.alt,ref,true);
    }
    const yLabel=narrow?233:209;
    txt(g,isStress?'名义应力 (GPa)':'势能 (meV)',a.x,yLabel,21,p.ink,'left',600);
    txt(g,isStress?'轴向应变 (%)':'键长变化 (pm)',a.x+a.W,yLabel,21,p.muted,'right');
    for(let i=0;i<=4;i++){
      const v=mix(min,max,i/4);
      line(g,a.x,Y(v),a.x+a.W,Y(v),v===0?p.muted:p.grid,v===0?1.8:1.2);
      num(g,fixed(v,v%1?1:0),a.x-10,Y(v),20,p.muted,'right',500);
    }
    for(let i=-4;i<=8;i+=2){
      line(g,X(i),top,X(i),base,i===0?p.muted:p.grid,i===0?1.8:1.1);
      num(g,fixed((isStress?1:2)*i,0),X(i),base+24,20,p.muted,'center',500);
    }
    const tx=X(s.strain),ty=Y(value(m));
    inside(g,a.x-1,top-2,a.W+2,a.H+4,()=>{
      curve(g,181,u=>[X(12*u-4),Y(value(bond(s.alpha,12*u-4,s.area)))],p.accent,4.2);
      const same=isStress?Math.abs(s.area-.04)<1e-6:s.alpha===10;
      curve(g,181,u=>[X(12*u-4),Y(value(vRef(12*u-4)))],p.alt,same?2.2:3,[9,6]);
      if(isStress)line(g,X(-4),Y(-.04*m.E),X(8),Y(.08*m.E),p.ink,2.3,[4,5]);
      else{
        const t=q=>1000*(m.U+(m.F/.1602176634)*m.r0*(q-s.strain)/100);
        line(g,X(s.strain-2.2),Y(t(s.strain-2.2)),X(s.strain+2.2),Y(t(s.strain+2.2)),p.ink,2.3,[4,5]);
      }
      line(g,tx,ty,tx,base,p.muted,1.6,[5,4]);
    });
    dot(g,tx,ty,7.2,p.accent,p.bg,2.5);
    const read=isStress?fixed(m.E,2)+' GPa':fixed(m.k,2)+' N/m';
    const name=isStress?'初始有效模量':'平衡点单键刚度';
    if(narrow){
      txt(g,name,28,562,23,p.ink,'left',600);
      num(g,read,w-28,562,31,p.accent,'right');
      txt(g,isStress?'黑色点线为原点处切线':'黑色点线为所选键长处的切线',w/2,597,19,p.muted,'center');
    }else{
      line(g,653,357,w-37,357,p.grid,1.4);
      txt(g,name,653,397,23,p.ink,'left',600);
      num(g,read,653,448,35,p.accent);
      txt(g,isStress?'点线为原点处切线':'点线为标记处切线',653,504,21,p.muted);
    }
  }
  lab('M1','7.1.4',{
    targets:['7.1.4','7.1.5'],
    title:'从单键势阱量到拉伸模量',short:'单键与拉伸',kind:'材料拉伸',
    intro:'拖动链的右端，比较两条势能曲线。切到拉伸视图，改变约定截面积，读应力和应变在原点的切线斜率。',
    question:'两条势能曲线一样深，谷底较窄的那一条，单键刚度会更大吗？',
    steps:['选“宽势阱”和“窄势阱”，记录两次的单键刚度。','在图上向两边拖动橙点，观察平衡位置两侧的拉力。','选“截面一份”和“截面加倍”，比较拉力和初始模量。'],
    transfer:'若把五根相同的键改为十根串联，截面约定不变，整条链的拉伸刚度和有效模量各怎样变？',
    answer:'相同单键串联，整链刚度为 k/N，键数加倍使它减半。原长 Nr₀ 同时加倍。整链刚度乘原长再除以约定截面，仍得初始有效模量 kr₀/A。',
    theory:[
      ['势能与外力','U = D[1 − exp(−α(r − r₀))]²，取 D = 1 eV，r₀ = 0.200 nm。准静态维持键长的外力 F = dU/dr，以拉伸为正。内部恢复力方向相反。'],
      ['单键刚度','平衡点的一阶导数为零，二阶导数 k = 2Dα²。相同阱深下，α 加倍使 k 变为四倍。1 eV/nm² 约为 0.1602 N/m。'],
      ['拉伸换算','各键应变 ε = (r − r₀)/r₀，名义应力 σ = F/A。1 nN/nm² = 1 GPa。原点处 dσ/dε = kr₀/A，求导时应变用小数。']
    ],
    limit:'均匀轴向拉伸或压缩的一维莫尔斯键链，右方剖面只含一根链。A 仅用来折算应力。应力纵轴按当前 α 的参考曲线调整，跨图比较看数值。这些参数用于教学比较，未拟合具体晶体。',
    initial:{alpha:20,strain:4,area:.04,mode:0},
    controls:[
      choice('mode','查看曲线',[[0,'键长与势能'],[1,'应变与应力']]),
      range('strain','轴向应变',-4,8,.1,'%',1),range('alpha','势阱参数 α',10,20,1,'nm⁻¹'),
      range('area','约定截面积',.04,.08,.005,'nm²',3)
    ],
    presets:[{label:'宽势阱',values:{alpha:10,area:.04,mode:0,strain:4}},
      {label:'窄势阱',values:{alpha:20,area:.04,mode:0,strain:4}},
      {label:'截面一份',values:{alpha:10,area:.04,mode:1,strain:2}},
      {label:'截面加倍',values:{alpha:10,area:.08,mode:1,strain:2}}],
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up')return;
      const b=bondLayout(narrow);
      if(y>b.Y-15&&y<b.Y+b.H+25)s.strain=round(clip(12*(x-b.x)/b.W-4,-4,8),1);
      else if(Math.abs(y-b.y)<45&&Math.abs(x-b.left-b.L)<b.L*.14)s.strain=round(clip(((x-b.left)/b.L-1)*100,-4,8),1);
    },
    draw:drawM1,
    read(s){
      const b=bond(s.alpha,s.strain,s.area);
      const same=s.mode?Math.abs(s.area-.04)<1e-6:s.alpha===10;
      return {stats:[['单键刚度',fixed(b.k,2)+' N/m'],['外力',signed(b.F,3)+' nN'],['名义应力',signed(b.sigma,2)+' GPa'],['初始模量',fixed(b.E,2)+' GPa']],
        status:`键长变化 ${signed(b.dr*1000,1)} pm，单键势能 ${fixed(b.U*1000,3)} meV。${same?'实线与虚线重合。':s.mode?'两条曲线使用同一单键参数，面积约定不同。':'两条曲线阱深相同，参数 α 不同。'}`,
        extra:[['量','整链长度 (nm)','单键势能 (meV)','切线模量 (GPa)'],['当前',fixed(5*b.r,4),fixed(b.U*1000,3),fixed(b.tangent,2)],
          ['平衡点',fixed(5*b.r0,4),'0',fixed(b.E,2)]]};
    },
    snapshot(s){
      const b=bond(s.alpha,s.strain,s.area);
      return {'曲线':s.mode?'应力':'势能','阱深 (eV)':b.D,'α (nm⁻¹)':s.alpha,'轴向应变 (%)':s.strain,'截面 (nm²)':s.area,
        '键长 (nm)':b.r,'整链长度 (nm)':5*b.r,'势能 (meV)':b.U*1e3,'外力 (nN)':b.F,
        '单键刚度 (N/m)':b.k,'名义应力 (GPa)':b.sigma,'初始模量 (GPa)':b.E,'当前切线模量 (GPa)':b.tangent};
    }
  });

  function resonanceLayout(narrow){
    return narrow?{x:63,y:343,w:462,h:153}:{x:519,y:142,w:402,h:197};
  }
  function drawM2(g,s,{w,narrow}){
    const p=colors('M2'),d=membrane(s.mass,s.stiff,s.drive),r=resonanceLayout(narrow);
    const cx=narrow?280:233,cy=narrow?153:234;
    if(narrow){
      txt(g,'等效质量  '+s.mass+'%',23,29,22,p.ink,'left',600);
      txt(g,'等效刚度  '+s.stiff+'%',w-23,29,22,p.ink,'right',600);
    }else{
      txt(g,'一阶振型',32,40,24,p.ink,'left',600);
      txt(g,'位移放大 · 慢放',421,40,20,p.muted,'right');
    }
    E.membraneMesh(g,p,cx,cy,narrow?416:382,narrow?165:216,s.phase,d,{z:narrow ? .85 : 1});
    const headY=narrow?293:40;
    txt(g,'归一化振速',narrow?25:r.x,headY,22,p.accent,'left',600);
    line(g,narrow?217:690,headY,narrow?255:728,headY,p.alt,2.5,[7,5]);
    txt(g,'基准',narrow?263:738,headY,20,p.alt);
    if(!narrow)num(g,'100 MHz',921,headY,22,p.alt,'right');
    txt(g,'频率 (MHz)',narrow?534:921,narrow?293:91,21,p.muted,'right');
    E.responsePlot(g,p,r,d);
    if(narrow){
      txt(g,'驱动  '+fixed(s.drive,1)+' MHz',27,568,21,p.ink);
      num(g,fixed(d.velocity,4),w-25,568,29,p.accent,'right');
      txt(g,'白点标出当前驱动频率下的振速',w/2,603,19,p.muted,'center');
    }else{
      line(g,32,397,w-32,397,p.grid,1.6);
      txt(g,'等效质量',37,440,21,p.muted);
      txt(g,'等效刚度',255,440,21,p.muted);
      txt(g,'驱动频率',519,440,21,p.muted);
      txt(g,'相对振速',776,440,21,p.muted);
      num(g,s.mass+'%',37,495,36,p.ink);
      num(g,s.stiff+'%',255,495,36,p.ink);
      num(g,fixed(s.drive,1)+' MHz',519,495,33,p.ink);
      num(g,fixed(d.velocity,4),776,495,36,p.accent);
    }
  }
  lab('M2','7.1.5',{
    targets:['7.1.5','7.1.4'],title:'追踪纳米膜的共振峰',short:'纳米膜称量',kind:'扫频实验',
    intro:'改变一阶振动的等效质量或刚度。沿曲线扫动白点，让薄膜在所选频率下振动，比较峰位相同的两组条件。',
    question:'原来位于 100 MHz 的共振峰移到约 89.4 MHz，只凭这个读数能确定附着质量吗？',
    steps:['选“等效增重”，运行并沿曲线移动白点，找出峰位。','选“刚度降低”，记录同一峰位对应的等效质量。','选“两者同增”，和“基准膜”比较归一化振速曲线。'],
    transfer:'如果等效质量增加 25%，要让固有频率保持原值，等效刚度需要增加多少？',
    answer:'固有频率的平方正比于等效刚度与等效质量的比。等效质量乘以 1.25，刚度也要乘以 1.25，即增加 25%。',
    theory:[
      ['一阶近似','取模态位移为 q，m q″ + b q′ + kq = F₀ cos(ωt)。m、k、b 为等效质量、刚度、阻尼。固有频率 f₀ = √(k/m)/(2π)。'],
      ['为什么读振速','令 r = f/f₀，品质因数 Q = √(km)/b。归一化振速幅值为 (r/Q)/√[(1 − r²)² + (r/Q)²]，在 r = 1 时达到峰值 1。位移幅值的峰位会受阻尼影响。'],
      ['如何称量','在刚度确知不变时，质量比等于原频率除以新频率再平方。石墨烯谐振器实验表明，附着物也会改变膜张力。实际称量还需要标定质量附着位置和振型。']
    ],
    limit:'教学设定的张紧方膜，单一线性模态，品质因数固定为 20，基准峰位为 100 MHz。网格示意振型，白点标出中心，金色小点提示附加质量。位移放大，时钟慢放，参数用于课堂对照。',
    initial:{mass:125,stiff:100,drive:89.4,phase:.21,running:false},
    controls:[
      range('drive','驱动频率',55,130,.1,'MHz',1),range('mass','相对等效质量',100,160,1,'%'),
      range('stiff','相对等效刚度',60,130,1,'%'),
      button('移至峰值附近',s=>{s.drive=round(membrane(s.mass,s.stiff,s.drive).f0,1);s.phase=.21;})
    ],
    presets:[
      {label:'基准膜',values:{mass:100,stiff:100,drive:100,phase:.21}},
      {label:'等效增重',values:{mass:125,stiff:100,drive:89.4,phase:.21}},
      {label:'刚度降低',values:{mass:100,stiff:80,drive:89.4,phase:.21}},
      {label:'两者同增',values:{mass:125,stiff:125,drive:100,phase:.21}}
    ],
    tick(s,dt){s.phase=wrap(s.phase+.44*dt*s.drive/100);},
    draw:drawM2,
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up')return;
      const r=resonanceLayout(narrow);
      if(y<r.y-24||y>r.y+r.h+38||x<r.x-30)return;
      s.drive=round(55+75*clip((x-r.x)/r.w),1);
    },
    read(s){
      const d=membrane(s.mass,s.stiff,s.drive);
      const apparent=(100/d.f0)**2;
      const hint=s.mass===s.stiff?'两条曲线重合。':s.stiff===100?'当前刚度与基准一致。':'当前刚度已经改变，检查质量估计的前提。';
      return {stats:[['峰位',fixed(d.f0,2)+' MHz'],['相对频移',signed(d.f0-100,2)+'%'],['归一化振速',fixed(d.velocity,4)]],
        status:`若假定刚度未变，峰位会给出基准质量的 ${pct(apparent,1)}。输入的等效质量是基准的 ${s.mass}%。${hint}`,
        extra:[['工况','质量比','刚度比','峰位 (MHz)'],['基准','1.00','1.00','100.00'],['当前',fixed(s.mass/100,2),fixed(s.stiff/100,2),fixed(d.f0,2)]]};
    },
    snapshot(s){
      const d=membrane(s.mass,s.stiff,s.drive);
      return {'质量比':s.mass/100,'刚度比':s.stiff/100,'品质因数':d.Qf,'驱动相位 (周)':s.phase,'驱动频率 (MHz)':s.drive,
        '峰位 (MHz)':d.f0,'归一化振速':d.velocity,'频率比':d.f0/100,'若刚度不变的质量比':(100/d.f0)**2};
    }
  });

  function moleculeLayout(narrow){
    const map=narrow ? {x:68,y:62,w:446} : {x:80,y:53,w:552};
    const plot={x:map.x,w:map.w,y:narrow?377:387,h:narrow?128:105};
    return {map,plot};
  }
  function drawM3(g,s,{narrow,w}){
    const p=colors('M3'),m=orbital(s.R,s.sign),{map,plot}=moleculeLayout(narrow);
    const {X,Y}=E.orbitalXY(map);
    const psi=m.psi(s.x,s.y),rho=psi*psi,number=s.mode?fixed(rho,5):signed(psi,4);
    const label=s.mode?'|ψ|²':'ψ',name=s.sign===1?'同相':'反相';
    const cap=s.mode?'概率密度':'振幅';
    const read=name+'组合 · '+cap;
    txt(g,read,24,27,22,p.ink,'left',600);
    num(g,'R = '+fixed(s.R,1)+' a₀',narrow?w-24:X(4),28,23,p.ink,'right');
    E.orbitalMap(g,p,map,m,s.mode);
    rect(g,map.x,map.y,map.w,map.w*.5,null,p.grid,1.3);
    if(s.sign<0)line(g,X(0),Y(2),X(0),Y(-2),ink(p.muted,.6),1.3,[4,7]);
    for(const j of [-2,0,2]){
      line(g,X(-4)-7,Y(j),X(-4),Y(j),p.muted,1.5);
      num(g,fixed(j,0),X(-4)-13,Y(j),19,p.muted,'right',500);
    }
    txt(g,'y',22,Y(1),20,p.muted,'center');
    line(g,X(-4),Y(s.y),X(4),Y(s.y),p.ink,1.45,[7,6]);
    line(g,X(s.x),Y(-2),X(s.x),Y(2),ink(p.ink,.56),1.35,[6,5]);
    E.nuclei(g,p,map,s.R);
    dot(g,X(s.x),Y(s.y),11.3,null,p.bg,4);dot(g,X(s.x),Y(s.y),11.3,null,p.ink,1.8);
    const legendY=narrow?311:358;
    if(!s.mode){
      rect(g,X(-4),legendY-7,16,16,p.accent);
      txt(g,'正',X(-4)+23,legendY,20,p.accent);
      rect(g,X(-4)+82,legendY-7,16,16,p.alt);
      txt(g,'负',X(-4)+105,legendY,20,p.alt);
    }else{
      txt(g,'亮处密度高',X(-4),legendY,20,p.accent);
    }
    num(g,'y = '+signed(s.y,2)+' a₀',X(4),legendY,21,p.ink,'right');
    E.orbitalProfile(g,p,plot,m,s.mode,s.y,s.x);
    if(narrow){
      txt(g,'原子单位',X(-4),345,20,p.muted);
      txt(g,'沿虚线读数',X(4),345,20,p.muted,'right');
      num(g,'x = '+signed(s.x,2)+' a₀',32,579,22,p.muted);
      num(g,label+' = '+number,w-25,579,28,p.ink,'right');
    }else{
      num(g,'x / a₀',X(4)+31,plot.y+plot.h+21,20,p.muted);
      line(g,689,70,689,478,p.grid,1.4);
      txt(g,'截面读数',721,98,22,p.ink,'left',600);
      num(g,'x = '+signed(s.x,2)+' a₀',721,156,23,p.muted);
      num(g,'y = '+signed(s.y,2)+' a₀',721,201,23,p.muted);
      txt(g,cap+'  '+label,721,273,22,p.muted);
      num(g,number,721,324,36,p.ink);
      txt(g,'原子单位',721,375,20,p.muted);
      txt(g,'白点标出两颗核',721,454,20,p.ink);
    }
  }
  lab('M3','7.1.2',{
    targets:['7.1.2'],
    title:'沿中垂线寻找轨道节点',short:'双中心轨道',kind:'截面测量',
    intro:'在氢分子离子的过核截面里移动圆环。水平虚线下方的曲线给出这条线上每一点的振幅或概率密度。',
    question:'两个相同的氢原子 1s 轨道相减时，零振幅只会出现在两核正中间吗？',
    steps:['选“反相振幅”，固定 x 为零，改变测点的高度。','切到“反相密度”，在左右两瓣之间横向拖动圆环。','选“同相密度”，改变核间距，再读核间中点的数值。'],
    transfer:'若把整个反相组合乘以 −1，左右两瓣的符号、概率密度和节点各怎样变化？',
    answer:'整个波函数乘以 −1，左右两瓣的振幅都反号。模平方保持不变，节点也留在原处。两轨道的相对符号决定中垂面上能否相消。',
    theory:[
      ['双中心基函数','取玻尔半径 a₀ 为长度单位，两质子位于 x = ±R/2。两个 1s 轨道为 φᵢ = exp(−rᵢ)/√π，rᵢ 为到第 i 个核的距离。'],
      ['归一化','三维重叠积分 S = exp(−R)(1 + R + R²/3)。ψ± = (φ₁ ± φ₂)/√[2(1 ± S)]。振幅的单位为 1/√(a₀³)。'],
      ['截面与节面','概率密度为 |ψ|²，单位 a₀⁻³。x = 0 时，到两核的距离相等，反相组合处处为零。截面上是一条线，扩展到三维是一个平面。']
    ],
    limit:'固定双核、单电子的最小基组近似。图为 z = 0 的截面，归一化在三维完成。亮度经过非线性映射，准确读数看曲线和数值。颜色表示振幅符号或密度大小，未求解精确能级。',
    initial:{R:2,sign:-1,mode:0,x:0,y:.5},
    controls:[
      choice('sign','轨道组合',[[1,'同相相加'],[-1,'反相相减']]),
      choice('mode','测量对象',[[0,'振幅 ψ'],[1,'概率密度 |ψ|²']]),
      range('R','核间距',1.2,4,.1,'a₀',1),range('x','测点 x',-3.8,3.8,.05,'a₀',2),range('y','测点 y',-1.8,1.8,.05,'a₀',2)
    ],
    presets:[
      {label:'反相振幅',values:{sign:-1,mode:0,R:2,x:0,y:.5}},
      {label:'反相密度',values:{sign:-1,mode:1,R:2,x:0,y:0}},
      {label:'同相密度',values:{sign:1,mode:1,R:2,x:0,y:0}},
      {label:'右瓣取样',values:{sign:-1,mode:0,R:2,x:1.25,y:.35}}
    ],
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up')return;
      const {map:r,plot}=moleculeLayout(narrow);
      const a=y>=r.y-7&&y<=r.y+r.w*.5+7,b=y>=plot.y-14&&y<=plot.y+plot.h+14;
      if((!a&&!b)||x<r.x-20||x>r.x+r.w+20)return;
      s.x=round(Math.round(20*clip((x-r.x)*8/r.w-4,-3.8,3.8))/20,2);
      if(a)s.y=round(Math.round(20*clip(2-(y-r.y)*8/r.w,-1.8,1.8))/20,2);
    },
    draw:drawM3,
    read(s){
      const m=orbital(s.R,s.sign),v=m.psi(s.x,s.y);
      const dA=Math.hypot(s.x+s.R*.5,s.y),dB=Math.hypot(s.x-s.R*.5,s.y);
      return {stats:[['测点振幅（原子单位）',signed(v,5)],['测点密度',fixed(v*v,6)+' a₀⁻³'],['中点密度',fixed(m.density(0,0),6)+' a₀⁻³'],['重叠积分',fixed(m.S,4)]],
        status:`圆环到两核的距离分别为 ${fixed(dA,3)} 和 ${fixed(dB,3)} 个玻尔半径。${s.x===0?'保持 x 为零，比较同相和反相。':'把 x 调到零，再沿中垂线移动。'}`};
    },
    snapshot(s){
      const m=orbital(s.R,s.sign),v=m.psi(s.x,s.y);
      return {'组合':s.sign>0?'同相':'反相','视图':s.mode?'密度':'振幅','核间距 (a₀)':s.R,'x (a₀)':s.x,'y (a₀)':s.y,
        '重叠积分':m.S,'振幅 (原子单位)':v,'密度 (a₀⁻³)':v*v,'中点密度 (a₀⁻³)':m.density(0,0)};
    }
  });

  const sets=['甲','乙','丙','丁'],fractions=[0,100,40,60];
  function tapeLayout(narrow){
    return narrow ? {x:79,y:172,w:457,row:47,pitch:163} : {x:114,y:145,w:797,row:46,pitch:153};
  }
  function drawM4(g,s,{w,narrow}){
    const p=colors('M4'),d=pairCounts(fractions[s.group],s.n),r=tapeLayout(narrow);
    const center=w*.5;
    txt(g,sets[s.group]+'组 · 20 次均值',narrow?21:45,36,23,p.ink,'left',600);
    txt(g,'左区 1　右区 1',w-(narrow?23:47),36,25,p.accent,'right',600);
    line(g,narrow?22:44,66,w-(narrow?22:44),66,p.grid,1.6);
    txt(g,'一列为一次记录',narrow?22:46,narrow?99:93,20,p.muted);
    txt(g,'已揭开  '+s.n+' / 20',w-(narrow?25:48),narrow?99:93,21,p.ink,'right',600);
    E.pairTape(g,p,r,d,d.n,{z:narrow ? .97 : 1.03,indices:19,label:21});
    const y=narrow?482:437;
    for(const [j,label,val,c] of [[0,'分居两侧',d.apart,p.accent],[1,'同处一侧',d.same,p.alt]]){
      const x=(j ? .75 : .25)*w;
      txt(g,label+'  '+val+' 次',x,y,22,c,'center',600);
    }
    const x=narrow?33:103,L=w-2*x;
    line(g,x,y+36,x+L,y+36,p.grid,12);
    if(s.n){
      const middle=x+L*d.apart/s.n;
      line(g,x,y+36,middle,y+36,p.accent,12);
      line(g,middle,y+36,x+L,y+36,p.alt,12);
      line(g,middle,y+23,middle,y+49,p.ink,1.6);
    }
    const msg=s.n?`同侧占比   ${d.same} / ${s.n} = ${pct(d.observed)}`:'先揭开一列，再计算同侧占比';
    txt(g,msg,center,y+90,narrow?25:28,s.n?p.ink:p.muted,'center',600);
  }
  function nextEvent(s){
    s.n=Math.min(20,s.n+1);
    if(s.n===20)s.running=false;
  }
  lab('M4','7.1.3',{
    targets:['7.1.3'],
    title:'平均各一个，逐次记录怎样',short:'双电子计数',kind:'联合计数',
    intro:'每列上下两格记录同一次测量，实点分别是左右区检出的电子。点按一列揭示此前记录，比较两区均值和同侧次数。',
    question:'四组完整记录中，左右两区平均各有一个电子。逐次检查时，两电子也一定分居两侧吗？',
    steps:['选“甲组均值”，再按“全部揭示”，记录同侧占比。','选“乙组均值”，先猜同侧次数，再逐列揭开。','在丙组里比较前五次和全部二十次的同侧占比。'],
    transfer:'若左右两区平均仍各一个，二十次里有八次两电子同处一侧，能分辨同在左区和同在右区各几次吗？',
    answer:'其余十二次均分居两侧，已为左区贡献十二个电子。左区总计应有二十个，还差八个，因此同在左区四次，同在右区也有四次。',
    theory:[
      ['区域平均数','把空间电子数密度在左区积分，得到左区内的平均电子数。每次合计两电子，因此左右均值之和为二。'],
      ['联合记录','一次可能记录为 (2,0)、(1,1) 或 (0,2)。若同在左、同在右各占 q/2，分居两侧占 1 − q，则左右均值均为 1，同侧占比却为 q。'],
      ['可作出的判断','只给两个区域的均值，无法还原每一对记录。基态密度泛函理论另有固定相互作用、基态及完整空间密度等前提。']
    ],
    limit:'四组各 20 次人为编排的计数记录，顺序固定，不作独立随机抽样。区域可以容纳不同自旋或不同空间态。此处未求解两电子哈密顿量。',
    initial:{group:1,n:6,running:false,part:0},
    controls:[
      choice('group','记录组',[[0,'甲组'],[1,'乙组'],[2,'丙组'],[3,'丁组']]),
      range('n','揭开至第',0,20,1,'次'),
      button('再揭一列',s=>{s.running=false;nextEvent(s);},s=>s.n===20),
      button('全部揭示',s=>{s.n=20;s.running=false;}),
      button('只看均值',s=>{s.n=0;s.running=false;s.part=0;})
    ],
    presets:[
      {label:'甲组均值',values:{group:0,n:0,running:false,part:0}},
      {label:'乙组均值',values:{group:1,n:0,running:false,part:0}},
      {label:'丙组前五次',values:{group:2,n:5,running:false,part:0}}
    ],
    change(s,key){
      if(key==='group'){s.n=0;s.running=false;s.part=0;}
      if(key==='n'){s.running=false;s.part=0;}
    },
    tick(s,dt){
      if(s.n>=20){s.n=0;s.part=0;}
      s.part+=2.1*dt;
      if(s.part>=1){s.part-=1;nextEvent(s);}
    },
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up')return;
      const r=tapeLayout(narrow),j=Math.round((y-r.y-r.row)/r.pitch);
      if(j<0||j>1||x<r.x||x>r.x+r.w||Math.abs(y-r.y-j*r.pitch-r.row)>r.row+22)return;
      s.n=Math.min(10,Math.floor((x-r.x)*10/r.w)+1)+10*j;s.running=false;s.part=0;
    },
    draw:drawM4,
    read(s){
      const d=pairCounts(fractions[s.group],s.n);
      const readout=v=>v==null?'待揭示':fixed(v,2);
      const count=(name,value)=>[name,String(value),s.n?pct(value/s.n,1):'待揭示'];
      return {stats:[['已揭左区均值',readout(d.meanL)],['已揭右区均值',readout(d.meanR)],['同侧占比',s.n?pct(d.observed):'待揭示']],
        status:s.n?`当前只统计已揭开的 ${s.n} 次。${s.n===20?'换组比较同侧占比。':'上方给出的是全组均值，留意已揭部分的均值。'}`:'已知完整记录的区域均值，单次结果尚未揭示。',
        extra:[['一次检出结果','次数','占已揭记录'],count('两个都在左',d.bothL),count('左右各一个',d.apart),count('两个都在右',d.bothR)]};
    },
    snapshot(s){
      const d=pairCounts(fractions[s.group],s.n);
      return {'记录组':sets[s.group],'已揭次数':s.n,'左区总数':d.left,'右区总数':d.right,
        '已揭左区均值':d.meanL??'','已揭右区均值':d.meanR??'','都在左区次数':d.bothL,
        '分居两侧次数':d.apart,'都在右区次数':d.bothR,'同侧占比':d.observed??''};
    }
  });


})(globalThis.QM);

;
(function(Q){
  'use strict';
  // 与主脚本同一注册接口，补足两处独立教材入口。
  const E=Q.early;
  const {pi,tau,clip,mix,round,fixed,signed,pct,txt,num,ink,grad,radial,inside,fillStroke,
    line,rect,box,dot,oval,polygon,curve,arrow,bracket,hatch,sphere}=E;
  function range(key,label,min,max,step,unit='',digits=0){return {type:'range',key,label,min,max,step,unit,digits};}
  function choice(key,label,options){return {type:'choice',key,label,options};}
  function block(value){
    return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  }

  // 只比较 1865 年论文所列的历史值。相对半宽为学生另加的假定。
  const archive={
    bg:'#f8f3e8',ink:'#2b322f',accent:'#0b6564',alt:'#a54815',muted:'#5d655f',rule:'#ccbfa8'
  };
  const electric=310740;
  const readings=[
    {name:'傅科 · 转镜',value:298000,method:'测量光往返期间转镜转过的角度和光程'},
    {name:'斐索 · 齿轮',value:314858,method:'比较齿轮转速和光到远镜的往返路程'},
    {name:'天文 · 光行差',value:308000,method:'由光行差系数和当时采用的地球轨道半径推算'}
  ];
  function displayed(v,digits){
    if(digits===0)return block(v);
    return (v/1e5).toFixed(digits-1)+' × 10⁵';
  }
  function compareSpeeds(s){
    const optical=readings[s.source].value;
    const diff=electric-optical,delta=Math.abs(diff);
    const a=s.band*.01,halfE=electric*a,halfO=optical*a;
    const interval1=[electric-halfE,electric+halfE],interval2=[optical-halfO,optical+halfO];
    const lo=Math.max(interval1[0],interval2[0]),hi=Math.min(interval1[1],interval2[1]);
    const gap=Math.abs(hi-lo)<1e-8?0:lo-hi;
    return {optical,diff,delta,relative:delta/optical,interval1,interval2,lo,hi,gap,
      electricText:displayed(electric,s.digits),opticalText:displayed(optical,s.digits)};
  }
  function speedLayout(w,narrow){
    const x=narrow?75:118,span=w-x-(narrow?40:65);
    const yA=narrow?346:317,yB=narrow?429:391;
    return {x,span,yA,yB,axis:narrow?480:440,X:v=>x+span*(v-280000)/50000};
  }

  // 顶部图标标明读数来源。细节示意仪器功能，不按历史器材比例。
  function apparatus(g,kind,cx,cy,z){
    const p=archive,metal='#6d786f',dark='#384f54',beam='#bd5213',wire='#386567';
    g.save();g.translate(cx,cy);g.scale(z,z);g.lineCap='round';g.lineJoin='round';
    const brass=grad(g,0,-48,0,48,[[0,'#eac388'],[.5,'#996143'],[1,'#cc9a53']]);
    if(kind<0){
      // 电容器和检流计，画的是放电读数阶段。
      polygon(g,[[-77,-12],[-77,-45],[60,-45],[60,-29]],null,wire,4,false);
      polygon(g,[[-77,12],[-77,45],[60,45],[60,29]],null,wire,4,false);
      for(const side of [-1,1]){
        box(g,-108,side*10-3,62,6,2,brass,'#734626',1.5);
        dot(g,-77,side*44,4,wire);
      }
      arrow(g,-47,-45,0,-45,wire,3.4,12);
      dot(g,60,0,43,brass,dark,2.5);
      dot(g,60,0,36,'#fffaf0',dark,2);
      for(let j=0;j<13;j++){
        const a=pi*(1.13+.74*j/12),r=j%3===0?21:25;
        line(g,60+30*Math.cos(a),30*Math.sin(a),60+r*Math.cos(a),r*Math.sin(a),dark,1.75);
      }
      line(g,60,8,79,-20,beam,3);
      dot(g,60,8,4,dark);line(g,49,23,71,23,metal,2);
    }else if(kind===0){
      // 入射光向下，转镜折向右侧的远镜。回程时镜面转过小角。
      const x=-55,y=8;
      box(g,x-8,-57,16,14,3,brass,'#714e32',1.6);
      line(g,-100,-49,-73,-49,dark,3);
      for(let i=0;i<6;i++)line(g,-100+i*5,-50,-100+i*5,-55,dark,1.2);
      box(g,96,-24,12,64,2,dark,metal,1.7);line(g,95,-24,95,40,'#729da5',4);
      line(g,x-25,y-25,x+25,y+25,dark,7);
      line(g,x-23,y-26,x+26,y+23,'#6da1a3',3.8);
      line(g,x-29,y-17,x+29,y+17,metal,2.5,[5,4]);
      arrow(g,x,-41,x,y-3,beam,2.6,10);
      line(g,x,y-3,95,y-3,beam,2.9);
      arrow(g,-3,y-3,34,y-3,beam,2.8,10);
      line(g,95,y+5,x-1,y+5,p.accent,2.9);
      arrow(g,60,y+5,17,y+5,p.accent,2.8,10);
      arrow(g,x-1,y+5,-86,-46,p.accent,2.8,10);
      dot(g,-86,-49,4.3,p.accent);
      g.beginPath();g.arc(x,y,42,.25,1.42);fillStroke(g,null,metal,2);
      arrow(g,x+18,y+39,x+5,y+43,metal,2.4,8);
    }else if(kind===1){
      const x=-40,y=10,n=20,R=43;
      for(let i=0;i<n;i++){
        g.save();g.translate(x,y);g.rotate(tau*(i+.5)/n);
        rect(g,R-5,-3.3,12,6.6,'#98673c');g.restore();
      }
      dot(g,x,y,R,brass,'#744b2f',1.7);
      dot(g,x,y,34,p.bg,'#744b2f',1.3);
      for(let i=0;i<8;i++)line(g,x,y,x+33*Math.cos(tau*i/8),y+33*Math.sin(tau*i/8),'#996b3d',4.5);
      dot(g,x,y,8,dark,'#744b2f',1.5);
      line(g,95,-55,95,-17,dark,10);line(g,89,-55,89,-17,'#729da5',4);
      line(g,-111,-37,89,-37,beam,3.2);
      arrow(g,-7,-37,51,-37,beam,3.2,11);
      arrow(g,89,-29,9,-29,p.accent,3.2,11);
      dot(g,-111,-37,5,beam);
    }else{
      oval(g,-17,9,78,35,null,metal,1.8,[6,5]);
      sphere(g,-17,9,14,'#fffce8','#edb457','#9e6034');
      sphere(g,53,24,12,'#dbf6f9','#538ba8','#1a435e',dark);
      arrow(g,48,37,4,53,p.accent,3,11);
      line(g,53,-55,53,10,metal,1.8,[5,5]);
      arrow(g,19,-55,47,11,beam,3.2,12);
      g.beginPath();g.arc(53,24,47,pi*1.37,pi*1.5);fillStroke(g,null,beam,2.2);
      for(let k=0;k<4;k++){
        const a=pi*k/4;
        line(g,19-9*Math.cos(a),-55-9*Math.sin(a),19+9*Math.cos(a),-55+9*Math.sin(a),beam,1.8);
      }
    }
    g.restore();
  }
  function drawComparator(g,s,{w,narrow}){
    const p=archive,b=compareSpeeds(s),r=speedLayout(w,narrow),o=readings[s.source];
    const mid=w/2,objs=[['电容器 · 检流计',b.electricText,p.accent],[o.name,b.opticalText,p.alt]];
    line(g,mid,25,mid,narrow?224:212,p.rule,1.4);
    for(const [j,[title,value,c]] of objs.entries()){
      const cx=w*(j ? .75 : .25);
      txt(g,title,cx,31,narrow?22:24,c,'center',600);
      apparatus(g,j?s.source:-1,cx,117,narrow ? .9 : 1.04);
      num(g,value+' km/s',cx,narrow?211:208,narrow?25:31,c,'center',600);
    }
    const y0=narrow?249:239;
    line(g,24,y0,w-24,y0,p.rule,1.4);
    txt(g,'按原始值定位',25,y0+35,21,p.ink,'left',600);
    txt(g,'假设半宽  ±'+fixed(s.band,2)+'%',w-25,y0+35,21,p.muted,'right');
    if(b.gap<0)rect(g,r.X(b.lo),r.yA-28,r.X(b.hi)-r.X(b.lo),r.yB-r.yA+56,ink(p.alt,.11));
    for(let i=28;i<=33;i++){
      const x=r.X(i*10000);
      line(g,x,r.yA-32,x,r.axis,p.rule,1.15,[5,4]);
      line(g,x,r.axis,x,r.axis+8,p.muted,1.4);
      num(g,i,x,r.axis+26,21,p.ink,'center',500);
    }
    line(g,r.x,r.axis,r.x+r.span,r.axis,p.muted,1.7);
    // 连接最近的两个区间端点，便于比较间距。
    const u=b.diff>0?b.interval1[0]:b.interval1[1],v=b.diff>0?b.interval2[1]:b.interval2[0];
    const ym=(r.yA+r.yB)/2;
    if(s.band>0){
      line(g,r.X(u),r.yA+16,r.X(u),ym,p.accent,1.6,[4,3]);
      line(g,r.X(v),r.yB-16,r.X(v),ym,p.alt,1.6,[4,3]);
      bracket(g,r.X(u),r.X(v),ym,b.gap>0?p.muted:p.ink,10,1.7);
    }
    for(const [name,y,d,v,c] of [['电测',r.yA,b.interval1,electric,p.accent],[s.source===2?'天文':'光测',r.yB,b.interval2,b.optical,p.alt]]){
      txt(g,name,r.x-16,y,22,c,'right',600);
      line(g,r.x,y,r.x+r.span,y,p.rule,1.55);
      const a=r.X(d[0]),z=r.X(d[1]),x=r.X(v);
      rect(g,a,y-13,z-a,26,ink(c,.16));
      bracket(g,a,z,y,c,32,2.7);
      line(g,x,y-21,x,y+20,c,2.4);
      dot(g,x,y,7.8,p.bg,c,3.2);dot(g,x,y,3.2,c);
    }
    const note=b.gap>0?'两段相距':b.gap<0?'公共区间宽度':'两段恰好接触';
    const label=(b.gap?note+'  '+fixed(Math.abs(b.gap),2)+' km/s':note);
    if(narrow){
      txt(g,'速度  (10⁴ km/s)',w/2,r.axis+61,21,p.muted,'center');
      txt(g,label,w/2,589,25,p.ink,'center',600);
    }else{
      txt(g,'速度  (10⁴ km/s)',r.x,521,22,p.muted);
      txt(g,label,w-47,520,25,p.ink,'right',600);
    }
  }

  Q.addLab({
    code:'W3',sec:'2.1',anchor:'2.1.1',targets:['2.1.1'],
    title:'麦克斯韦的两把测速尺',short:'历史测速',kind:'史料读数',
    intro:'对照麦克斯韦 1865 年论文列出的电学推算值和三项光速估计。先改变显示位数，再拖动两条读数带的端点，观察差距。',
    question:'若两边都只显示 30 万千米每秒，原始读数的差值也为零吗？',
    steps:[
      '选“只留一位”，比较上面的显示值和下方的刻度位置。',
      '用傅科的转镜结果，把假设半宽从 2% 调到 2.1%。',
      '把对照改为齿轮法或天文推算，估计两段相接所需的半宽。'
    ],
    transfer:'仍用傅科的结果，若两边改用相同的绝对半宽，至少各放宽多少，两段才会接触？',
    answer:'两原数相差 310 740 − 298 000 = 12 740 km/s。若两段都向对方延伸 d，首次接触时 2d 等于这个差值，故 d = 6 370 km/s。',
    theory:[
      ['独立的测法','韦伯和科尔劳施用电容器充放电及检流计读数，得到两种电学单位换算所涉及的速度。傅科用已知光程和转镜转过的角度测光速。两边没有用对方的结果定标。'],
      ['比较基准','电学值记为 v，对照值记为 V。相对差为 |v − V|/V。采用傅科的数据，以光速估计为基准得到约 4.275%。取整会掩盖这项差异。'],
      ['两段何时接触','假设两边都取相对半宽 h，区间为 v(1 ± h) 和 V(1 ± h)。首次相接满足 |v − V| = h(v + V)，以傅科的原数为例，h 约为 2.093%，落在相邻两格 2.05% 和 2.10% 之间。'],
      ['证据边界','方法独立且数值接近，为光的电磁理论提供线索。要判断差值能否由测量误差解释，还应核对当时的仪器定标、重复测量和系统误差。']
    ],
    limit:'数值取自原刊第 499 页，统一换算为 km/s。上方仪器仅示意测法，天文项是独立推算。下方半宽由你假定，原文未给出这些区间，不能把它们当作史实或统计置信区间。',
    refs:[
      ['麦克斯韦 1865 年论文 · 原刊第 499 页，第 96、97 段','https://clara.nz/docs/research/Electromagnetic%20Wave/Maxwell-DynamicalTheoryElectromagnetic-1865.pdf#page=42'],
      ['华盛顿大学 Physics 331A · 斐索齿轮与傅科转镜','https://courses.washington.edu/phys331/SoL/speed_of_light.pdf#page=1']
    ],
    bg:archive.bg,ink:archive.ink,accent:archive.accent,
    initial:{source:0,digits:0,band:1},
    controls:[
      choice('source','光速对照',[[0,'傅科转镜'],[1,'斐索齿轮'],[2,'天文推算']]),
      choice('digits','上方有效数字',[[0,'原始值'],[1,'一位'],[2,'两位'],[3,'三位']]),
      range('band','两边假设的相对半宽',0,4,.05,'%',2)
    ],
    presets:[
      {label:'原刊对照',values:{source:0,digits:0,band:0}},
      {label:'只留一位',values:{source:0,digits:1,band:0}},
      {label:'半宽 2%',values:{source:0,digits:0,band:2}},
      {label:'半宽 2.1%',values:{source:0,digits:0,band:2.1}}
    ],
    pointer(s,{x,y,w,narrow,phase}){
      if(phase==='up')return;
      const a=speedLayout(w,narrow);
      if(x<a.x-15||x>a.x+a.span+15||Math.min(Math.abs(y-a.yA),Math.abs(y-a.yB))>34)return;
      const value=280000+50000*(x-a.x)/a.span,ref=y<(a.yA+a.yB)/2?electric:readings[s.source].value;
      s.band=round(clip(Math.round(2000*Math.abs(value/ref-1))/20,0,4),2);
    },
    draw:drawComparator,
    read(s){
      const b=compareSpeeds(s),o=readings[s.source];
      const same=b.electricText===b.opticalText;
      const state=b.gap===0?'刚好接触':b.gap>0?'分开':'相交';
      const row=(name,v,pair)=>[name,block(v),fixed(pair[0],2),fixed(pair[1],2)];
      return {stats:[['原数相差',block(b.delta)+' km/s'],['相对差',pct(b.relative,3)],['假设区间',state]],
        status:o.method+'。'+(same?'上方显示相同，原始标记仍有间距。':'移动半宽滑杆，估计两条读数带首次相接的条件。'),
        extra:[['方法','原数 (km/s)','假设下限 (km/s)','假设上限 (km/s)'],
          row('电学',electric,b.interval1),row(o.name,b.optical,b.interval2)]};
    },
    snapshot(s){
      const b=compareSpeeds(s);
      return {'光速对照':readings[s.source].name,'有效数字':s.digits||'原始值','电学原数 (km/s)':electric,
        '光速原数 (km/s)':b.optical,'绝对差 (km/s)':b.delta,'相对差 (%)':100*b.relative,
        '上方同数':b.electricText===b.opticalText?'是':'否','假设相对半宽 (%)':s.band,
        '电学下限 (km/s)':b.interval1[0],'电学上限 (km/s)':b.interval1[1],
        '光速下限 (km/s)':b.interval2[0],'光速上限 (km/s)':b.interval2[1],
        '两段间距 (km/s)':Math.max(0,b.gap),'公共区间宽度 (km/s)':Math.max(0,-b.gap)};
    }
  });

  const orbitalInk={
    bg:'#eef3f3',ink:'#152f40',accent:'#99501d',alt:'#0a6184',muted:'#506876',rule:'#bccdd0'
  };
  function preciseZero(value){return Math.abs(value)<1e-13?0:value;}
  function overlap(s){
    // 长度以高斯宽度为单位，两核在 z = ±1，指数因子 exp(−r²)。
    const t=s.theta*pi/180,f=s.phi*pi/180;
    const ss=Math.sin(t),cc=Math.cos(t),k=s.phase*Math.exp(-2);
    const sigma=preciseZero(-3*k*cc*cc),pion=preciseZero(k*ss*ss*Math.cos(f));
    const S=preciseZero(sigma+pion);
    return {t,f,ss,cc,sigma,pion,S,abs:Math.abs(S)};
  }
  function planeCamera(cx,cy,L,view){
    const a=.443,b=.342,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    return (u,v,z)=>{
      const x=view?v:u,y=view?-u:v;
      return [cx+L*(ca*z+sa*y),cy+L*(-cb*x+sb*(ca*y-sa*z)),L*(sb*x+cb*(ca*y-sa*z))];
    };
  }
  function hull(points){
    // 单瓣为对数凹函数的超水平集，正交投影仍凸。由等值面采样求轮廓。
    const p=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const half=a=>{
      const t=[];
      for(const x of a){
        while(t.length>1&&cross(t[t.length-2],t[t.length-1],x)<=0)t.pop();
        t.push(x);
      }
      t.pop();return t;
    };
    return [...half(p),...half(p.reverse())].map(v=>[v[0],v[1]]);
  }
  function widthRings(){
    // zeta=1 的 p 型高斯。沿本征轴的距离为 s，截面半径满足 s·exp(−s²−ρ²)=0.12。
    const level=.12;
    const root=(lo,hi)=>{
      const rising=lo===0;
      for(let i=0;i<48;i++){
        const a=(lo+hi)*.5;
        if((a*Math.exp(-a*a)<level)===rising)lo=a;else hi=a;
      }
      return (lo+hi)*.5;
    };
    const low=root(0,Math.SQRT1_2),high=root(Math.SQRT1_2,3);
    return Array.from({length:33},(_,i)=>{
      const u=mix(low,high,(1-Math.cos(i*pi/32))*.5);
      return [u,Math.sqrt(Math.max(0,Math.log(u/level)-u*u))];
    });
  }
  const rings=widthRings();
  function lobe(camera,z0,t,f,side,phase){
    const a=Math.cos(t),b=Math.sin(t),c=Math.cos(f),d=Math.sin(f);
    // 局部正交标架第一轴沿 p 轨道，其余两轴张成横截面。
    function xyz(h,u,v){
      const r=side*h*b+u*a;
      return camera(r*c-v*d,r*d+v*c,z0+side*h*a-u*b);
    }
    const pts=[],ribs=[];
    for(let i=0;i<rings.length;i++){
      const [h,r]=rings[i];
      const rib=[];
      for(let j=0;j<40;j++){
        const v=xyz(h,r*Math.cos(tau*j/40),r*Math.sin(tau*j/40));
        pts.push(v);if(i===8||i===15||i===22)rib.push([v[0],v[1]]);
      }
      if(rib.length)ribs.push(rib);
    }
    const center=xyz(.76,0,0);
    return {z0,side,plus:side*phase===1,center,boundary:hull(pts),ribs};
  }

  function paintLobe(g,d,L){
    const p=orbitalInk;
    const c=d.plus?p.accent:p.alt;
    const [x,y]=d.center;
    const colors=d.plus?['#fff3c6','#f5ad5d','#bc6030']:['#d4f7fa','#63bed0','#1b7198'];
    const wash=radial(g,x-L*.2,y-L*.4,L*1.7,[[0,ink(colors[0],.79)],[.45,ink(colors[1],.73)],[1,ink(colors[2],.84)]]);
    polygon(g,d.boundary,wash,ink(c,.87),1.9);
    for(const rib of d.ribs)polygon(g,rib,null,ink(c,.26),1);
  }
  function markLobe(g,d,camera,L){
    const p=orbitalInk,[x,y]=camera(0,0,d.z0);
    const dx=d.center[0]-x,dy=d.center[1]-y,q=Math.hypot(dx,dy);
    if(q<.17*L)return;
    const r=clip(q,32,.695*L),xx=x+r*dx/q,yy=y+r*dy/q;
    const c=d.plus?p.accent:p.alt;
    dot(g,xx,yy,12.5,ink('#ffffff',.93),c,1.8);
    line(g,xx-6,yy,xx+6,yy,c,2.7);
    if(d.plus)line(g,xx,yy-6,xx,yy+6,c,2.7);
  }
  function triad(g,cx,cy,z,view){
    const p=orbitalInk,cam=planeCamera(cx,cy,z,view);
    for(const a of [[[1,0,0],'x'],[[0,1,0],'y'],[[0,0,1],'z']]){
      const [u,name]=a,[x,y]=cam(...u),d=Math.hypot(x-cx,y-cy);
      const dx=(x-cx)/d,dy=(y-cy)/d,v=z*.73;
      arrow(g,cx,cy,cx+dx*v,cy+dy*v,p.muted,1.9,8);
      num(g,name,cx+dx*(v+12),cy+dy*(v+12),19,p.ink,'center');
    }
    dot(g,cx,cy,3,p.ink);
  }
  function pScene(g,s,b,narrow){
    const p=orbitalInk,cx=narrow?280:301,cy=narrow?177:234,L=narrow?77:97;
    const cam=planeCamera(cx,cy,L,s.view);
    const near=cam(0,0,-2.9),far=cam(0,0,2.9);
    const lobes=[];
    for(const z of [-1,1])for(const v of [-1,1])lobes.push(lobe(cam,z,b.t,z<0?0:b.f,v,z<0?1:s.phase));
    lobes.sort((a,b)=>a.center[2]-b.center[2]);
    for(const d of lobes)paintLobe(g,d,L);
    line(g,near[0],near[1],far[0],far[1],ink(p.ink,.7),1.9,[7,5]);
    arrow(g,far[0]-14,far[1]+2,far[0]+3,far[1],p.ink,2,9);
    num(g,'z',far[0]+14,far[1]-9,21,p.ink);
    for(const d of lobes)markLobe(g,d,cam,L);
    for(const z of [-1,1]){
      const [x,y]=cam(0,0,z);
      dot(g,x,y,14.5,p.ink,p.bg,2);
      num(g,z<0?'A':'B',x,y+1,19,'#ffffff','center');
    }
    return lobes.some(d=>{
      const [x,y]=cam(0,0,d.z0);
      return Math.hypot(x-d.center[0],y-d.center[1])<.17*L;
    });
  }
  function drawOverlap(g,s,{w,narrow}){
    const p=orbitalInk,b=overlap(s);
    const side=pScene(g,s,b,narrow);
    const upperW=narrow?w:593;
    num(g,'θ = '+s.theta+'°',24,29,24,p.ink);
    num(g,'φ = '+s.phi+'°',upperW-23,29,24,p.ink,'right');
    const y0=narrow?329:456;
    triad(g,narrow?48:67,narrow?278:433,narrow?34:47,s.view);
    for(const [i,c] of [[0,p.accent],[1,p.alt]]){
      const x=narrow?(i?320:145):(i?361:166);
      dot(g,x,y0,12,p.bg,c,1.9);
      line(g,x-6,y0,x+6,y0,c,2.6);if(!i)line(g,x,y0-6,x,y0+6,c,2.6);
      txt(g,i?'负振幅':'正振幅',x+23,y0,21,c,'left',600);
    }
    if(narrow)line(g,22,360,w-22,360,p.rule,1.55);
    else{
      line(g,604,34,604,524,p.rule,1.7);
      txt(g,'带符号的重叠积分',636,65,24,p.ink,'left',600);
    }
    const xC=narrow?268:780,B=narrow?139:145;
    const X=v=>xC+B*v/.45;
    for(const [j,key,part] of [[0,'轴向 σ',b.sigma],[1,'侧向 π',b.pion],[2,'总计 S',b.S]]){
      const y=narrow?408+62*j:182+114*j;
      const c=part>0?p.accent:part<0?p.alt:p.ink;
      txt(g,key,narrow?26:637,narrow?y:y-38,22,p.ink,'left',600);
      num(g,signed(part,4),w-28,narrow?y:y-38,narrow?24:29,c,'right');
      line(g,X(-.42),y,X(.42),y,p.rule,2);
      for(const tick of [-.4,-.2,.2,.4])line(g,X(tick),y-8,X(tick),y+8,p.muted,1.3);
      const left=X(Math.min(0,part)),width=Math.abs(X(part)-X(0));
      if(width>.5){
        rect(g,left,y-7.5,width,15,c);
        if(part<0)inside(g,left,y-7.5,width,15,()=>hatch(g,left,y-7.5,width,15,'#9acbd6',9,-1,1.8));
      }
      line(g,xC,y-15,xC,y+15,p.ink,1.7);
      dot(g,X(part),y,5.5,c,p.bg,1.8);
    }
    const y=narrow?564:451;
    for(const x of [-.4,0,.4])num(g,x?signed(x,1):'0',X(x),y,19,p.muted,'center',500);
    const caption=side?'轨道接近视线方向，可切换视角':'黑点为原子核，虚线沿核间轴';
    txt(g,caption,narrow?280:294,narrow?598:516,narrow?19:21,p.muted,'center');
    if(!narrow){
      txt(g,'绝对值  |S|',638,508,22,p.muted);
      num(g,fixed(b.abs,4),w-28,508,31,p.ink,'right');
    }
  }

  Q.addLab({
    code:'M5',sec:'7.1',anchor:'7.1.1',targets:['7.1.1'],
    title:'转动两个 p 轨道看重叠',short:'轨道取向',kind:'构型实验',
    intro:'两核沿 z 轴排列。改变两根 p 轨道轴的共同倾角 θ，再把 B 绕 z 轴转过 φ，比较轴向和侧向的重叠积分。',
    question:'两根 p 轨道轴彼此平行，就一定是端对端的 σ 型重叠吗？',
    steps:[
      '对照“端对端”和“肩并肩”，找出有贡献的分量。',
      '选“横向正交”，将 B 的方位角从 90° 调回零。',
      '选“同倾 60°”，将 B 反号，核对两分量和总和。'
    ],
    transfer:'如果两根轨道轴都沿 x 轴，保持它们不动，只把核间连线从 z 轴转到 x 轴，重叠方式怎样变？',
    answer:'起初两根轨道轴都垂直于核间连线，形成侧向的 π 型重叠。旋转核间连线后，轨道轴与它平行，变成端对端的 σ 型重叠。',
    theory:[
      ['方向','A 在 xz 平面内，B 从同一平面绕 z 轴转过 φ。两轨道轴和 z 轴的夹角同为 θ。θ = 0° 时只有轴向 σ 项，θ = 90° 时只可能有侧向 π 项。'],
      ['符号','设两实轨道为 χA、χB，重叠积分 S = ∫χA χB d³r。将 B 的整体符号反转，相当于选择另一种相位约定，S 随之反号，|S| 和两轨道各自的密度不变。'],
      ['高斯模型','以高斯宽度为长度单位，两核在 z = ±1。单个归一化 p 型基函数与沿轨道轴的有符号坐标乘 exp(−r²) 成正比，r 为到本核的距离。'],
      ['相消','令 η = ±1 表示 B 的符号。此例 Sσ = −3η exp(−2) cos²θ，Sπ = η exp(−2) sin²θ cosφ。两项相加得 S。当 θ = 60°、φ = 0° 时，σ、π 分量逐项非零，总和却为零。']
    ],
    limit:'采用指定核间距和两个同宽的实高斯 p 轨道。图中叶瓣是振幅等值面的投影，交叠面积不能代替三维积分。正负号标记波函数取值，电子电荷不变。仅比较轨道几何，未计算成键能或电子配对。',
    refs:[
      ['OpenStax 化学第 2 版 §8.1 · 价键理论与 σ、π 型重叠','https://openstax.org/books/chemistry-2e/pages/8-1-valence-bond-theory'],
      ['佛罗里达州立大学 DePrince 课题组 · 笛卡尔高斯基函数与重叠积分','https://www.chem.fsu.edu/~deprince/tutorials/jupyter_notebooks/molecular_integrals/molecular_integrals.html'],
      ['卡尔斯鲁厄理工学院文库 · 两中心重叠矩阵与方向余弦，附录表 A.1','https://publikationen.bibliothek.kit.edu/1000013158/1013686#page=120']
    ],
    bg:orbitalInk.bg,ink:orbitalInk.ink,accent:orbitalInk.accent,
    initial:{theta:0,phi:0,phase:-1,view:0,grab:null},
    controls:[
      range('theta','共同倾角 θ',0,90,1,'°'),
      range('phi','B 的方位角 φ',0,180,1,'°'),
      choice('phase','B 的符号 η',[[1,'原号 +1'],[-1,'反号 −1']]),
      choice('view','观察方向',[[0,'初始视角'],[1,'绕 z 转 90°']])
    ],
    presets:[
      {label:'端对端',values:{theta:0,phi:0,phase:-1,view:0,grab:null}},
      {label:'肩并肩',values:{theta:90,phi:0,phase:1,view:0,grab:null}},
      {label:'横向正交',values:{theta:90,phi:90,phase:1,view:0,grab:null}},
      {label:'同倾 60°',values:{theta:60,phi:0,phase:1,view:0,grab:null}}
    ],
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up'){s.grab=null;return;}
      if(phase==='down'){
        s.grab=null;
        if(y<40||y>(narrow?312:413)||x>(narrow?550:598))return;
        s.grab={x,y,t:s.theta,f:s.phi,j:x<(narrow?280:301)?0:1};return;
      }
      if(!s.grab)return;
      const a=s.grab;
      if(a.j===0)s.theta=clip(Math.round(a.t+(a.y-y)*.72),0,90);
      else s.phi=clip(Math.round(a.f+(x-a.x)*1.1),0,180);
    },
    draw:drawOverlap,
    read(s){
      const d=overlap(s);
      const note=s.theta===0?'两轨道都沿 z 轴，绕 z 轴转动 B 不改变重叠。':d.S===0&&d.sigma!==0?
        '轴向和侧向两项相消。改变倾角 1° 再看。':
        s.theta===90&&s.phi===90?'横向轨道彼此垂直，正负贡献相消。':'试着把 B 反号，比较 S 与 |S|。';
      return {stats:[['轴向 Sσ',signed(d.sigma,4)],['侧向 Sπ',signed(d.pion,4)],['总重叠 S',signed(d.S,4)],['绝对值 |S|',fixed(d.abs,4)]],
        status:note+'在 A 一侧上下拖动改倾角，在 B 一侧左右拖动改方位角。'};
    },
    snapshot(s){
      const d=overlap(s);
      return {'共同倾角 θ (°)':s.theta,'方位角 φ (°)':s.phi,'B 符号 η':s.phase,
        '绕轴观察角 (°)':90*s.view,'核间距 (高斯宽度)':2,'轴向 Sσ':d.sigma,'侧向 Sπ':d.pion,'总重叠 S':d.S,'绝对值 |S|':d.abs};
    }
  });


})(globalThis.QM);

;
(function(Q){
  'use strict';
  // 五个相互独立的读数实验。解析轨迹、理想充电与小应变拟合均在本地计算。
  const E = Q.early;
  const {pi,tau,clip,mix,wrap,round,fixed,pct,signed,ink,grad,radial,inside,
    fillStroke,line,rect,box,dot,oval,polygon,curve,arrow,bracket,hatch,sphere,glow}=E;
  // 正常窄屏最小字号为 21；在 540 方形预览里仍有 18 像素。
  const txt=(g,v,x,y,px,...rest)=>E.txt(g,v,x,y,Math.max(21,px),...rest);
  const num=(g,v,x,y,px,...rest)=>E.num(g,v,x,y,Math.max(21,px),...rest);
  const refs={
    newton:['NASA 格伦研究中心 · 牛顿第二定律和动量变化','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-laws-of-motion/'],
    central:['MIT 18.02 · 中心力和等面积关系','https://ocw.mit.edu/courses/18-02-multivariable-calculus-spring-2006/a4c724f1c276413535f8e6b608024918_kepler_secnd_law.pdf'],
    third:['MIT 16.07 第 16 讲 · 椭圆轨道的半长轴与周期','https://ocw.mit.edu/courses/16-07-dynamics-fall-2009/0bb19205a6316ba88f88284bf7257ec6_MIT16_07F09_Lec16.pdf#page=2'],
    orbit:['NASA 喷气推进实验室 · 由平近点角求椭圆轨道坐标','https://ssd.jpl.nasa.gov/planets/approx_pos.html'],
    oscillator:['里德学院 N. Wheeler · 中心力问题，图 9 的二维各向同性振子','https://www.reed.edu/physics/faculty/wheeler/documents/Classical%20Mechanics/Class%20Notes/Chapter%204.pdf#page=19'],
    maxwell:['OpenStax 大学物理卷二 §16.1 · 同一回路的两个曲面，图 16.3','https://openstax.org/books/university-physics-volume-2/pages/16-1-maxwells-equations-and-electromagnetic-waves'],
    constants:['NIST · 真空介电常数与基本物理常数','https://physics.nist.gov/cuu/Constants/Table/allascii.txt'],
    energy:['MIT 16.20 · 应变能密度和单轴应变能，第 6–7 页','https://web.mit.edu/16.20/homepage/10_EnergyMethods/EnergyMethods_files/module_10_no_solutions.pdf#page=6'],
    cell:['exciting 教学实例 · 应变能对形变参数的导数与弹性常数','https://www.exciting-code.org/uploads/exciting/tutorial-notebooks-sodium/energy_vs_strain_calculations.html'],
    isotropic:['加州理工学院 · 各向同性应力应变关系与泊松比','https://web.gps.caltech.edu/~clay/Ge102-Notes/Seismology-Notes.pdf#page=5'],
    elasticity:['夏威夷大学 GG303 · 各向同性线弹性，单轴应力与单轴应变','https://www.soest.hawaii.edu/martel/Courses/GG303/Lecture_20.pdf#page=5']
  };
  const range=(key,label,min,max,step,unit='',digits=0,extra={})=>({type:'range',key,label,min,max,step,unit,digits,...extra});
  const choice=(key,label,options,extra={})=>({type:'choice',key,label,options,...extra});
  const button=(label,run,extra={})=>({type:'button',label,run,...extra});
  const style=(p,...links)=>({bg:p.bg,ink:p.ink,accent:p.a,refs:links.map(k=>refs[k].slice())});
  const center='center',right='right';
  function frame(g,env,draw){
    const n=env.narrow,w=n?560:960,h=n?620:560;
    const z=Math.min(env.w/w,env.h/h);
    g.save();g.translate((env.w-z*w)/2,(env.h-z*h)/2);g.scale(z,z);
    g.lineJoin='round';g.lineCap='round';draw(w,h,n);g.restore();
  }
  function point(e){
    const n=e.narrow,w=n?560:960,h=n?620:560;
    const z=Math.min(e.w/w,e.h/h);
    return {w,h,n,x:(e.x-e.w/2)/z+w/2,y:(e.y-e.h/2)/z+h/2};
  }
  function heading(g,p,w,n,leftLabel,rightLabel){
    txt(g,leftLabel,n?23:32,34,n?23:25,p.ink,'left',600);
    txt(g,rightLabel,w-(n?23:32),34,n?21:23,p.a,right,600);
    line(g,n?23:32,64,w-(n?23:32),64,p.grid,1.4);
  }
  function handle(g,x,y,c,p,r=8){
    dot(g,x,y,r+4,ink(c,.2));dot(g,x,y,r,c,p.bg,3);dot(g,x,y,r*.32,p.bg);
  }
  function timeInput(s,key,value){
    s[key]=value;s.running=false;
  }


  // K3    用一条运动轨迹和连续的 v–t 记录分清速度、力、冲量。
  const cartP={bg:'#f5f2e9',ink:'#18303c',a:'#00696f',b:'#b13b21',grid:'#c8ceca',soft:'#53646c'};
  const initialV=1.20, cartEnd=1.20;
  function cartState(s,t=s.time){
    const a=-s.force/s.mass,zero=-initialV/a;
    const position=q=>initialV*q+a*q*q/2;
    const v=initialV+a*t;
    return {a,zero,v:Math.abs(v)<1e-10?0:v,x:position(t),impulse:-s.force*t,position};
  }
  function cartPlot(n){
    return n?{x:78,y:376,w:451,h:172}:{x:101,y:346,w:814,h:143};
  }
  function labCart(g,x,y,z,phase){
    g.save();g.translate(x,y);g.scale(z,z);
    const steel='#183947',body=grad(g,0,-56,0,-15,[[0,'#5fa5a5'],[.42,'#2a7d82'],[1,'#145d67']]);
    // 轮圈、辐条和标点随位移转动。箭头之外的车身只作方向和位置标记。
    oval(g,0,1,81,5,'#273d4b20');
    box(g,-74,-42,148,25,6,steel);
    box(g,-68,-58,136,32,6,body,steel,1.5);
    line(g,-63,-54,63,-54,'#a6d0c8',2);
    box(g,-30,-72,60,14,3,grad(g,0,-72,0,-58,[[0,'#f1d18a'],[1,'#b97728']]),'#8e591f',1);
    for(let x0 of [-54,54])dot(g,x0,-40,3.8,'#d3dcda',steel,1.4);
    for(let x0 of [-43,43]){
      g.save();g.translate(x0,-16);g.rotate(phase);
      dot(g,0,0,16,steel);dot(g,0,0,11.7,'#dddeda');
      for(let j=0;j<3;j++){line(g,-11,0,11,0,'#56747b',2.2);g.rotate(pi/3);}
      dot(g,0,0,4.8,steel);dot(g,0,-13,2.6,'#ffc354');g.restore();
    }
    line(g,0,-51,0,-30,'#bdeae4',2);
    polygon(g,[[-5,-30],[5,-30],[0,-24]],'#e0faf5');
    g.restore();
  }
  function cartDrawing(g,s,w,h,n){
    const p=cartP,q=cartState(s),cy=n?251:235;
    const hi=q.position(q.zero),lo=Math.min(0,q.position(cartEnd));
    const pad=n?87:134,vScale=n?32:57,left=Math.max(pad,-(initialV+q.a*cartEnd)*vScale+23);
    const DX=(w-pad-left)/(hi-lo),X=x=>left+(x-lo)*DX,cx=X(q.x);
    heading(g,p,w,n,'直轨  ·  向右为正','t = '+fixed(s.time,3)+' s');
    // 同一个零点画力和瞬时速度。两行各用各的单位，长度只在本行内比较。
    const top=121,z=n?.81:1;
    const drawVector=(y,dx,c)=>{
      line(g,cx,y-9,cx,y+9,c,2.5);
      if(Math.abs(dx)>1.5)arrow(g,cx,y,cx+dx,y,c,4.2,13);
      else dot(g,cx,y,4.5,c);
    };
    const reach=n?75:118;
    const forceLen=reach*s.force/1.2,vLen=vScale*q.v;
    line(g,cx,top-8,cx,cy-65*z,p.grid,1.4,[4,6]);
    drawVector(top,-forceLen,p.b);drawVector(top+30,vLen,p.a);
    txt(g,'合力  −'+fixed(s.force)+' N',n?23:32,91,n?21:23,p.b,'left',600);
    txt(g,'速度  '+signed(q.v,2)+' m/s',w-(n?23:32),91,n?21:23,p.a,right,600);
    rect(g,26,cy,w-52,9,grad(g,0,cy,0,cy+9,[[0,'#244858'],[1,'#7a8f93']]));
    const step=(hi-lo)<=.7?.10:(hi-lo)<=1.4?.2:.5;
    const m0=Math.ceil((lo+(30-left)/DX)*5/step),m1=Math.floor((hi+(pad-30)/DX)*5/step);
    for(let j=m0;j<=m1;j++){
      const m=j*step/5,x=X(m);
      line(g,x,cy+10,x,cy+(j%5===0?22:15),j%5===0?p.ink:p.soft,1.2);
      if(j%5===0&&x>=43&&x<=w-61)num(g,fixed(m,1),x,cy+40,n?19:21,p.soft,center,500);
    }
    line(g,X(0),cy-22,X(0),cy-1,p.soft,1.3,[3,4]);
    const trailEnd=Math.min(s.time,q.zero),rightmost=X(q.position(trailEnd));
    if(s.time>0){
      line(g,X(0),cy-7,rightmost,cy-7,ink(p.a,.6),3);
      if(s.time>q.zero)line(g,cx,cy-13,rightmost,cy-13,ink(p.b,.7),3,[6,4]);
    }
    labCart(g,cx,cy,z,(cx-X(0))/(16*z));
    line(g,cx,cy+1,cx,cy+24,p.a,2.5);
    polygon(g,[[cx-5,cy+24],[cx+5,cy+24],[cx,cy+29]],p.a);
    txt(g,'m',w-20,cy+40,20,p.soft,right);
    const a=cartPlot(n),vmin=Math.min(-.6,initialV+q.a*cartEnd),vmax=1.2;
    const Xg=t=>a.x+a.w*t/cartEnd,Y=v=>a.y+(vmax-v)*a.h/(vmax-vmin);
    txt(g,'速度  /  (m/s)',26,a.y-38,n?22:23,p.ink,'left',600);
    txt(g,'拖动图上的计时线',w-27,a.y-38,n?20:21,p.soft,right);
    const yStep=(vmax-vmin)>3.6?1.2:.6;
    for(let i=0;i<=8;i++){
      const value=vmax-i*yStep;
      if(value<vmin-.001)break;
      const y=Y(value);
      line(g,a.x,y,a.x+a.w,y,Math.abs(value)<1e-6?p.ink:p.grid,Math.abs(value)<1e-6?2:1);
      num(g,fixed(value,1),a.x-13,y,20,p.soft,right,500);
    }
    for(let j=0;j<=6;j++){
      const t=j*.2,x=Xg(t);
      line(g,x,a.y,x,a.y+a.h,p.grid,1,[4,5]);
      num(g,fixed(t,1),x,a.y+a.h+22,n?19:21,p.soft,center,500);
    }
    line(g,a.x,a.y,a.x,a.y+a.h,p.soft,1.5);
    const cursor=Xg(s.time),yy=Y(q.v);
    if(s.time>0){
      const elapsed=Math.min(q.zero,s.time);
      polygon(g,[[a.x,Y(0)],[a.x,Y(initialV)],[Xg(elapsed),Y(initialV+q.a*elapsed)],[Xg(elapsed),Y(0)]],ink(p.a,.13));
      line(g,a.x,Y(initialV),Xg(elapsed),Y(initialV+q.a*elapsed),p.a,3.6);
      if(s.time>q.zero){
        polygon(g,[[Xg(q.zero),Y(0)],[cursor,yy],[cursor,Y(0)]],ink(p.b,.13));
        line(g,Xg(q.zero),Y(0),cursor,yy,p.b,3.6);
      }
    }
    line(g,cursor,a.y-7,cursor,a.y+a.h+3,p.ink,1.8,[4,5]);
    handle(g,cursor,yy,q.v<0?p.b:p.a,p);
    txt(g,'时间  /  s',a.x+a.w/2,h-18,20,p.soft,center);
  }
  Q.addLab({
    ...style(cartP,'newton'),code:'K3',sec:'1.1',anchor:'1.1.3',targets:['1.1.3'],
    title:'追踪小车受力后的速度',short:'小车换向',kind:'直轨测量',
    intro:'让向右行驶的小车受到恒定向左的合力。拖动计时线，比较车身的位置、速度箭头和图线的斜率。',
    question:'从计时开始的 0.40 s 内，向左的冲量能把小车原来的动量完全抵消吗？',
    steps:['从题中起点开始，拖到 0.40 s，记下带符号的速度。','定位到速度为零的一刻，记录位置，再向前走 0.10 s。','选“相同冲量”，检查末速度相同时，两次位移也相同吗？'],
    transfer:'保持题中的质量和初速度，换成 1.00 N 向左的力，作用 0.32 s。末速度和位移与原来相同吗？',
    answer:'两次冲量均为 −0.32 N·s，末速度同为向右 0.40 m/s。匀变速时平均速度为 0.80 m/s，作用时间不同，位移分别是 0.32 m 和 0.256 m。',
    theory:[['方向','取向右为正，合力 F 为负。由 a = F/m 得速度变化量 Δv = Ft/m。'],['轨迹','初速度 v₀ = +1.20 m/s。v = v₀ + at，x = v₀t + at²/2。零线上方取正、下方取负，图线与时间轴之间的有向面积等于位移。'],['过零','若力持续，t = −v₀/a 时速度瞬时为零，合力和加速度仍指向左方。']],
    limit:'按质心的一维运动计算。质量和水平合力在每次行驶中恒定。车身、轮子与箭头为示意，合力和速度各用独立比例尺。慢放约为真实时间的五分之一。',
    initial:{mass:.4,force:.8,time:0,running:false},
    presets:[{label:'题中起点',values:{mass:.4,force:.8,time:0,running:false}},
      {label:'经过 0.40 s',values:{mass:.4,force:.8,time:.4,running:false}},
      {label:'相同冲量',values:{mass:.4,force:1,time:.32,running:false}}],
    controls:[range('time','受力时间',0,cartEnd,.01,'s',2),
      button('定位到速度为零',s=>timeInput(s,'time',cartState(s).zero)),
      button(s=>s.time>cartEnd-.1+1e-9?'到 1.20 s':'前进 0.10 s',s=>timeInput(s,'time',Math.min(cartEnd,s.time+.10)),{disabled:s=>s.time>=cartEnd-1e-9}),
      range('force','向左的合力大小',.6,1.2,.05,'N',2),range('mass','小车质量',.3,.6,.05,'kg',2)],
    change(s,key){
      if(key==='running'&&s.running&&s.time>=cartEnd-1e-9)s.time=0;
      if(key==='mass'||key==='force')timeInput(s,'time',0);
      if(key==='time')s.running=false;
    },
    tick(s,dt){
      s.time=Math.min(cartEnd,s.time+dt/5);
      if(s.time>=cartEnd)s.running=false;
    },
    pointer(s,e){
      if(e.phase==='up')return;
      const {x,y,n}=point(e),r=cartPlot(n);
      if(y>=r.y-17&&y<=r.y+r.h+30)timeInput(s,'time',round(clip((x-r.x)/r.w)*cartEnd,2));
    },
    draw(g,s,env){frame(g,env,(w,h,n)=>cartDrawing(g,s,w,h,n));},
    read(s){
      const q=cartState(s);
      return {stats:[['速度',signed(q.v,3)+' m/s'],['位置',signed(q.x,3)+' m'],['合力的冲量',signed(q.impulse,3)+' N·s'],['加速度',signed(q.a,2)+' m/s²']],
        status:s.time===0?'初速度向右。先预测 0.40 s 时的方向，再推进时间。':q.v===0?(s.time>=cartEnd-1e-9?'已在观察末端瞬时停下。换更大的合力，试着在时间窗内看到换向。':'当前速度为零。看合力是否也变成零，再往前推一段时间。'):q.v>0?'小车仍向右，速度图在零线上方。':'小车已向左，速度图在零线下方。位置的正负还取决于先前走过的路程。',
        note:'上图以出发点为 x = 0。调合力或质量将从起点重新计时。'};
    },
    snapshot(s){
      const q=cartState(s);
      return {'质量 (kg)':s.mass,'合力 (N)':-s.force,'初速度 (m/s)':initialV,'时刻 (s)':s.time,
        '冲量 (N·s)':q.impulse,'位置 (m)':q.x,'速度 (m/s)':q.v,'加速度 (m/s²)':q.a};
    }
  });

  // K4    两个起点、同一只钟。沿课堂定义，时间以甲的周期为单位。
  const satP={bg:'#0d2033',ink:'#eef5ff',a:'#6fe0d3',b:'#ffcc79',grid:'#38556d',soft:'#b4c9d9'};
  function satState(s){
    const a=1+s.height,e=s.shape?1-2/a:0,b=a*Math.sqrt(1-e*e),T=(a/2)**1.5;
    const ua=tau*s.time+pi/2,ub=E.anomaly(s.time/T,e);
    const xa=2*Math.cos(ua),ya=2*Math.sin(ua);
    const xb=a*(Math.cos(ub)-e),yb=b*Math.sin(ub);
    return {a,e,b,T,ua,ub,xa,ya,xb,yb,r:Math.hypot(xb,yb),
      peri:a*(1-e),apo:a*(1+e),done:s.time>=T-1e-10};
  }
  function planet(g,cx,cy,r){
    glow(g,cx,cy,1.56*r,'#368dca',.36);
    sphere(g,cx,cy,r,'#a7e7e1','#367b92','#0d3750','#8ed5e8');
    g.save();g.beginPath();g.arc(cx,cy,r-.2,0,tau);g.clip();
    g.translate(cx,cy);g.rotate(-.29);
    for(const [dy,dx,span,c] of [[-.52,-.63,.77,'#c9eadf55'],[-.35,-.14,.76,'#9fd4ce5a'],[.18,-1,.55,'#b4d4bd53'],[.31,-.9,.85,'#5fa79f70'],[.58,-.23,.77,'#95b9b568']]){
      oval(g,r*dx,r*dy,r*span,.08*r,c);
    }
    g.restore();
    dot(g,cx,cy,3.5,'#fdf7db');
  }
  function spacecraft(g,x,y,angle,z,c,which){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(z,z);
    glow(g,0,0,38,c,.19);
    line(g,0,-26,0,26,c,2.5);
    for(let side of [-1,1]){
      const cy=side*18;
      box(g,-6,cy-8,12,16,1.3,'#143e58',c,1.4);
      for(let j of [-4,0,4])line(g,-5,cy+j,5,cy+j,c,.7);
      line(g,0,cy-8,0,cy+8,c,.8);
    }
    if(which===0)polygon(g,[[-8,-6],[4,-6],[12,0],[4,6],[-8,6]],c,'#102437',1.5);
    else box(g,-10,-7.5,20,15,3,c,'#102437',1.5);
    line(g,15,0,22,0,c,1.3);
    polygon(g,[[27,0],[19,-4],[19,4]],c);g.restore();
  }
  function satTimer(g,p,x,y,r,q,c,name,n,finished){
    const u=wrap(q);
    dot(g,x,y,r,'#122b41',p.grid,2);
    for(let i=0;i<12;i++){
      const a=tau*i/12-pi/2;
      line(g,x+(r-5)*Math.cos(a),y+(r-5)*Math.sin(a),x+(r-2)*Math.cos(a),y+(r-2)*Math.sin(a),p.soft,1.3);
    }
    if(q>0){
      g.beginPath();g.arc(x,y,r,-pi/2,-pi/2+tau*(u<1e-10?1:u));
      fillStroke(g,null,c,n?3.6:5);
    }
    const theta=tau*q-pi/2;
    line(g,x,y,x+.72*r*Math.cos(theta),y+.72*r*Math.sin(theta),c,2.6);
    dot(g,x,y,3,c);
    const tx=x+r+(n?14:24);
    txt(g,name,tx,y-(n?14:20),n?20:23,p.soft);
    txt(g,finished,tx,y+(n?15:19),n?24:28,c,'left',600);
  }
  function satScale(n){return n?{x:44,y:566,w:472}:{x:516,y:474,w:393};}
  function satDrawing(g,s,w,h,n){
    const p=satP,q=satState(s),scale=(n?135:175)/q.a;
    const mid=n?280:246,cx=mid+q.e*q.a*scale,cy=n?225:280;
    const xy=(x,y)=>[cx+x*scale,cy-y*scale];
    const first=u=>xy(2*Math.cos(u),2*Math.sin(u));
    const second=u=>xy(q.a*(Math.cos(u)-q.e),q.b*Math.sin(u));
    E.sky(g,w,h);heading(g,p,w,n,s.shape?'乙  ·  椭圆轨道':'乙  ·  圆轨道','t / T甲 = '+fixed(s.time,3));
    for(const [get,start,end,col] of [[first,pi/2,q.ua,p.a],[second,0,q.ub,p.b]]){
      curve(g,128,t=>get(start+t*tau),ink(col,.50),2.2,[6,6]);
      if(end-start>1e-5)curve(g,140,t=>get(start+t*Math.min(tau,end-start)),ink(col,.85),3.2);
      const [x0,y0]=get(start);
      dot(g,x0,y0,9,null,col,1.8);dot(g,x0,y0,3,col);
    }
    const [aX,aY]=first(q.ua),[bX,bY]=second(q.ub);
    const off=s.origin?0:1;
    const measure=(u,v,c)=>{
      const x=u-cx,y=v-cy,d=Math.hypot(x,y);
      const startX=cx+off*x*scale/d,startY=cy+off*y*scale/d;
      line(g,startX,startY,u,v,ink(c,.8),2.0,[5,4]);
      line(g,startX-y/d*5,startY+x/d*5,startX+y/d*5,startY-x/d*5,c,2);
    };
    planet(g,cx,cy,scale);
    measure(aX,aY,p.a);measure(bX,bY,p.b);
    if(s.shape){
      line(g,mid-5,cy,mid+5,cy,p.soft,1.3);line(g,mid,cy-5,mid,cy+5,p.soft,1.3);
    }
    spacecraft(g,bX,bY,Math.atan2(-q.b*Math.cos(q.ub),-q.a*Math.sin(q.ub)),n?.72:.90,p.b,1);
    spacecraft(g,aX,aY,Math.atan2(-Math.cos(q.ua),-Math.sin(q.ua)),n?.64:.81,p.a,0);
    const sx=n?24:501,rx=w-(n?24:39),my=n?394:111;
    const title=s.origin?'从行星中心量':'从行星表面量';
    const labelA='甲  '+fixed(2-off,2)+' R',labelB='乙  '+fixed(q.r-off,2)+' R';
    if(n){
      txt(g,labelA,24,my,21,p.a,'left',600);
      txt(g,title,w/2,my,20,p.soft,center);
      txt(g,labelB,w-24,my,21,p.b,right,600);
    }else{
      txt(g,title,sx,my,23,p.soft,'left',500);
      txt(g,'行星半径 R',rx,my,21,p.soft,right);
      txt(g,labelA,sx,my+49,26,p.a,'left',600);txt(g,labelB,rx,my+49,26,p.b,right,600);
      line(g,sx,my+80,rx,my+80,p.grid,1.2);
    }
    const tA=Math.floor(s.time+1e-9);
    const aStatus=tA?'已过 '+tA+' 圈':'未满一圈';
    const bStatus=q.done?fixed(q.T,3)+' T甲':'未满一圈';
    if(n){
      satTimer(g,p,58,469,32,s.time,p.a,'甲  ·  整圈',true,aStatus);
      satTimer(g,p,319,469,32,s.time/q.T,p.b,'乙  ·  首圈用时',true,bStatus);
      line(g,276,430,276,508,p.grid,1);
    }else{
      satTimer(g,p,548,257,39,s.time,p.a,'甲  ·  整圈',false,aStatus);
      satTimer(g,p,548,366,39,s.time/q.T,p.b,'乙  ·  首圈用时',false,bStatus);
      txt(g,s.shape?'十字标在椭圆中心':'虚线量到各自的当前位置',mid,506,21,p.soft,center);
    }
    const a=satScale(n);
    txt(g,'计时  /  T甲',a.x,a.y-32,20,p.soft);
    txt(g,'拖动时间标记',a.x+a.w,a.y-32,20,p.soft,right);
    line(g,a.x,a.y,a.x+a.w,a.y,p.grid,3);
    line(g,a.x,a.y,a.x+a.w*s.time/4,a.y,p.a,3);
    for(let j=0;j<=4;j++){
      const x=a.x+a.w*j/4;
      line(g,x,a.y-5,x,a.y+6,p.soft,1.5);
      num(g,j,x,a.y+26,20,p.soft,center,500);
    }
    handle(g,a.x+a.w*s.time/4,a.y,p.a,p);
  }
  Q.addLab({
    ...style(satP,'third','orbit'),code:'K4',sec:'1.1',anchor:'1.1.4',targets:['1.1.4'],
    title:'给两颗卫星各计一圈',short:'卫星计时',kind:'轨道计时',
    intro:'两颗轻卫星绕同一颗行星运转。把测距起点从地表移到中心，等乙回到出发点时读计时器。',
    question:'甲和乙离地表的高度分别为 R、3R。乙绕一圈，甲会绕几圈？',
    steps:['先从表面量，再从中心量，分别写下两次距离比。','令甲先走一圈，观察乙的位置，再计到乙首次回到起点。','保留半长轴，把乙改为椭圆轨道，检查两次计时是否一致。'],
    transfer:'乙改走近心距为 2R、远心距为 6R 的椭圆轨道，哪个量决定它的周期？',
    answer:'椭圆的半长轴为 (2R + 6R)/2 = 4R。围绕同一颗行星、可忽略卫星质量时，周期只取决于半长轴。原来的 4R 圆轨道与这条椭圆轨道周期相同。',
    theory:[['从哪里量','球对称行星外的引力按距行星中心的距离 r 计算。离地表高度 h 对应圆轨道半径 r = R + h。'],['一圈多长','圆轨道上 GM/r² = 4π²r/T²。椭圆轨道用半长轴 a，满足 T² = 4π²a³/(GM)。'],['计时单位','把甲的一圈记为 T甲。乙的计时器按已过周期的比例转动，椭圆上的卫星则按开普勒方程推进。']],
    limit:'固定中心、点质量卫星，忽略阻力、摄动和两卫星之间的作用。初相位不同，卫星大小为示意。切换轨道只比较两种运动，不模拟变轨点火。',
    initial:{height:3,shape:0,origin:0,time:0,running:false},
    presets:[{label:'题中高度',values:{height:3,shape:0,origin:0,time:0,running:false}},
      {label:'乙改走椭圆',values:{height:3,shape:1,origin:1,time:0,running:false}},
      {label:'乙再升高 R',values:{height:4,shape:0,origin:1,time:0,running:false}}],
    controls:[choice('origin','测距起点',[[0,'地表'],[1,'行星中心']]),
      button('计到甲第一圈',s=>timeInput(s,'time',1)),button('计到乙第一圈',s=>timeInput(s,'time',satState(s).T)),
      range('time','两星共同计时',0,4,.01,'T甲',3),
      choice('shape','乙的轨道',[[0,'圆'],[1,'等半长轴椭圆']]),
      range('height','乙在圆轨道时离地表的高度',1.5,4,.25,'R',2,{show:s=>!s.shape})],
    change(s,k){
      if(k==='height')timeInput(s,'time',0);
      if(k==='time'||k==='shape')s.running=false;
      if(k==='running'&&s.running&&s.time>=4-1e-10)s.time=0;
    },
    tick(s,dt){
      const q=satState(s),next=s.time+.27*dt;
      if(s.time<q.T-1e-10&&next>=q.T){timeInput(s,'time',q.T);return;}
      s.time=Math.min(4,next);if(s.time>=4)s.running=false;
    },
    pointer(s,e){
      if(e.phase==='up')return;
      const {x,y,n}=point(e),a=satScale(n);
      if(Math.abs(y-a.y)<=38)timeInput(s,'time',round(4*clip((x-a.x)/a.w),2));
    },
    draw(g,s,env){frame(g,env,(w,h,n)=>satDrawing(g,s,w,h,n));},
    read(s){
      const q=satState(s),off=s.origin?0:1;
      const which=s.origin?'距中心':'离地表';
      return {stats:[['甲'+which,fixed(2-off,2)+' R'],['乙'+which,fixed(q.r-off,2)+' R'],['已计时',fixed(s.time,3)+' T甲'],['乙一圈用时',q.done?fixed(q.T,3)+' T甲':'尚未走完']],
        status:q.done?'乙的首次回归已记录。保留同一计时点，切换乙的轨道，再看它是否也回到起点。':s.origin?'测距从行星中心开始。用“计到乙第一圈”或运行观察首次回归。':'测距从地表开始。改为从行星中心量，观察两条测距线的长度变化。',
        note:s.shape?'乙的近心距为 '+fixed(q.peri,2)+' R，远心距为 '+fixed(q.apo,2)+' R。椭圆上的距离随时间变化。':'时钟以甲的一圈为单位。运行时将在乙首次回到起点处自动暂停。'};
    },
    snapshot(s){
      const q=satState(s);
      return {'乙轨道':s.shape?'椭圆':'圆','测距起点':s.origin?'中心':'地表','原圆轨道高度 (R)':s.height,
        '甲至中心 (R)':2,'乙至中心 (R)':q.r,'乙半长轴 (R)':q.a,'乙偏心率':q.e,'近心距 (R)':q.peri,'远心距 (R)':q.apo,
        '计时 (T甲)':s.time,'乙一圈 (T甲)':q.done?q.T:'','甲 x (R)':q.xa,'甲 y (R)':q.ya,'乙 x (R)':q.xb,'乙 y (R)':q.yb};
    }
  });

  // K5    固定同一初位置与初速，分别解反平方场和二维各向同性振子。
  const forceP={bg:'#f2f2ea',ink:'#182c41',a:'#006766',b:'#ab4422',grid:'#c0cdc9',soft:'#516575'};
  function central(s,i){
    if(s.view){
      const r=s.radius,T=i?tau:tau*r**1.5;
      return {T,offset:0,a:r,b:r,xy:t=>[r*Math.cos(t*tau/T),r*Math.sin(t*tau/T)]};
    }
    const v=s.v0;
    if(i)return {T:tau,offset:0,a:1,b:v,xy:t=>[Math.cos(t),v*Math.sin(t)]};
    const e=1-v*v,a=1/(1+e),b=a*Math.sqrt(1-e*e),T=tau*a**1.5;
    // 初始点为远心点 (+1,0)，u 从该点量。解 u + e sin u = 2πt/T。
    return {T,offset:a*e,a,b,xy:t=>{
      const u=E.anomaly(t/T,-e);
      return [a*(Math.cos(u)+e),b*Math.sin(u)];
    }};
  }
  function sectorArea(q,t,dt){
    // 从坐标求面积。用 256、512 弦两次三角形有向面积和，消去主要的二阶截断误差。
    let [x,y]=q.xy(t),X=x,Y=y,sum=0,coarse=0;
    for(let j=1;j<=512;j++){
      const [u,v]=q.xy(t+dt*j/512);
      sum+=x*v-y*u;x=u;y=v;
      if(!(j%2)){coarse+=X*v-Y*u;X=u;Y=v;}
    }
    return Math.abs((4*sum-coarse)/6);
  }
  function centralMeasure(s){
    return [0,1].map(i=>{
      const q=central(s,i),t=q.T*s.phase/100;
      if(s.view)return {q,t,done:s.clock>=q.T-1e-9};
      if(!s.measured)return {q,t};
      return {q,t,A:sectorArea(q,0,s.dt),B:sectorArea(q,t,s.dt)};
    });
  }
  function centralScale(n){return n?{x:30,y:580,w:500}:{x:80,y:512,w:800};}
  function sectorDrawing(g,s,q,t,i,n){
    const p=forceP,c=n?147:243+474*i,y=n?183+245*i:255;
    const z=(n?105:132)/(s.view?1.8:1);
    const x=c-z*q.offset,a=q.a*z,b=q.b*z;
    const xy=u=>{const r=q.xy(u);return [x+z*r[0],y-z*r[1]];};
    const main=i?'#514789':'#234961';
    line(g,c-a-14,y,c+a+14,y,p.grid,1,[3,4]);
    line(g,x,y-b-10,x,y+b+10,p.grid,1,[3,4]);
    if(s.view)dot(g,c,y,z,null,ink(p.soft,.54),1.3,[3,5]);
    oval(g,c,y,a,b,null,main,2.9);
    if(!s.view){
      const sector=(u,col,hatched)=>{
        g.beginPath();g.moveTo(x,y);
        for(let j=0;j<=96;j++)g.lineTo(...xy(u+s.dt*j/96));
        g.closePath();fillStroke(g,ink(col,.24),col,1.8);
        if(hatched){
          g.save();g.clip();
          for(let t=-2*a-b;t<=2*a+b;t+=8)line(g,c+t-b,y+b,c+t+b,y-b,ink(col,.66),1.2);
          g.restore();
        }
        curve(g,96,f=>xy(u+s.dt*f),col,4.5);
        const [x0,y0]=xy(u),[x1,y1]=xy(u+s.dt);
        if(hatched)rect(g,x0-4,y0-4,8,8,p.bg,col,2.1);
        else dot(g,x0,y0,4.6,p.bg,col,2);
        dot(g,x1,y1,4,col);
      };
      sector(0,p.a,true);sector(t,p.b,false);
      // 十字为几何中心。O 始终为力心。
      if(q.offset*z>14){
        line(g,c-5,y,c+5,y,p.soft,1.4);line(g,c,y-5,c,y+5,p.soft,1.4);
      }
    }else{
      const current=Math.min(q.T,s.clock),[x1,y1]=xy(current);
      if(current>0)curve(g,130,v=>xy(v*current),i?p.b:p.a,5);
      line(g,x,y,x1,y1,main,1.6,[4,4]);
      dot(g,c+a,y,7,p.bg,main,2);
      sphere(g,x1,y1,9,'#ffffff',i?'#db7651':'#269091',main);
    }
    dot(g,x,y,5.5,p.ink,p.bg,1.4);
    // 依据固定首段与轨迹选标字位置，避免拖动后段时 O 字在力心周围跳动。
    const obstacles=s.view?[xy(0)]:[xy(0),xy(s.dt)];
    let mark=[x+16,y+18],score=-1;
    for(let k=0;k<16;k++){
      const angle=pi/4+tau*k/16,X=x+23*Math.cos(angle),Y=y+23*Math.sin(angle);
      let space=1e6;
      for(const [u,v] of obstacles){
        const z=clip(((X-x)*(u-x)+(Y-y)*(v-y))/((u-x)**2+(v-y)**2));
        space=Math.min(space,Math.hypot(X-x-z*(u-x),Y-y-z*(v-y)));
      }
      const radialDistance=Math.hypot((X-c)/a,(Y-y)/b);
      space=Math.min(space,Math.abs(1-radialDistance)*Math.min(a,b));
      if(space>score+.25){score=space;mark=[X,Y];}
    }
    dot(g,...mark,10.5,ink(p.bg,.86));num(g,'O',...mark,18,p.ink,center,600);
  }
  function forceDrawing(g,s,w,h,n){
    const p=forceP,meas=centralMeasure(s);
    heading(g,p,w,n,s.view?'圆轨道  ·  同一半径':'等时段  ·  初速 '+fixed(s.v0,2)+' m/s',
      s.view?'r = '+fixed(s.radius,2)+' m':'每段 '+fixed(s.dt)+' s');
    if(n)line(g,24,306,w-24,306,p.grid,1.2);
    else line(g,480,87,480,455,p.grid,1.2);
    for(let i=0;i<2;i++){
      const {q,t,A,B,done}=meas[i];
      const name=i?'乙  ·  正比于 r':'甲  ·  正比于 1/r²';
      const tx=n?297:243+474*i,ty=n?118+245*i:94;
      txt(g,name,tx,ty,n?23:24,p.ink,n?'left':center,600);
      sectorDrawing(g,s,q,t,i,n);
      if(s.view){
        const result=done?fixed(q.T,3)+' s':'尚未走完';
        const detail=done?'已完成一圈':'走过 '+pct(s.clock/q.T,0);
        if(n){
          txt(g,detail,tx,ty+59,21,p.soft);
          txt(g,result,tx,ty+113,28,i?p.b:p.a,'left',600);
        }else{
          txt(g,detail,tx-15,428,22,p.soft,right);
          txt(g,result,tx+14,428,26,i?p.b:p.a,'left',600);
        }
      }else{
        for(let j=0;j<2;j++){
          const col=j?p.b:p.a,name=j?'后段':'首段',area=j?B:A;
          const text=s.measured?fixed(area,5)+' m²':'待测';
          const ax=n?tx:(tx-193+j*203),ay=n?ty+58+j*50:429;
          if(j)dot(g,ax+5,ay,5,col);else rect(g,ax,ay-5,10,10,null,col,2);
          txt(g,name,ax+21,ay,n?21:20,col);
          txt(g,text,ax+(n?225:s.measured?189:130),ay,n?22:21,col,right,600);
        }
        if(n)txt(g,'后段起点 '+fixed(t,2)+' s',tx,ty+151,19,p.soft);
      }
    }
    const bar=centralScale(n),fraction=s.view?s.clock/16:(s.phase-20)/60;
    const desc=s.view?'计时  '+fixed(s.clock,3)+' s':'后段从各自周期的 '+fixed(s.phase,0)+'% 开始';
    const side=s.view?'到一圈各自停下':'拖动后段';
    txt(g,desc,bar.x,bar.y-32,n?20:22,p.ink);
    txt(g,side,bar.x+bar.w,bar.y-32,n?19:21,p.soft,right);
    line(g,bar.x,bar.y,bar.x+bar.w,bar.y,p.grid,3);
    line(g,bar.x,bar.y,bar.x+bar.w*fraction,bar.y,s.view?p.a:p.b,3);
    const labels=s.view?[0,4,8,12,16]:['20%','35%','50%','65%','80%'];
    for(let j=0;j<5;j++){
      const xx=bar.x+bar.w*j/4;
      line(g,xx,bar.y-5,xx,bar.y+6,p.soft,1.5);
      num(g,labels[j],xx,bar.y+23,19,p.soft,center,500);
    }
    handle(g,bar.x+bar.w*fraction,bar.y,s.view?p.a:p.b,p);
  }
  Q.addLab({
    ...style(forceP,'central','third','oscillator'),code:'K5',sec:'1.1',anchor:'1.1.5',targets:['1.1.5'],
    title:'比较两种中心力的扫面积',short:'辨认中心力',kind:'模型对照',
    intro:'让两个质点从力心 O 右侧 1 m 处以相同初速度起跑。比较各自首段和后段的面积，再换圆轨道测周期。',
    question:'两种力的大小随距离变化的方式不同。仅凭各自的等时扫面积，能排除哪一种？',
    steps:['先看两条椭圆与力心 O 的相对位置，移动第二个时间段。','测量两段面积，改变切向初速或时长，检查判断是否改变。','切换到圆轨道，先选半径 1 m 再改为 1.60 m，各计一圈。'],
    transfer:'如果只看到运动轨迹也是椭圆，能据此认定为反平方力吗？还应标出哪一点？',
    answer:'两种模型都能出现椭圆。对于非圆椭圆，反平方吸引力的力心在焦点，线性回复力的力心在几何中心。可标出力心 O，或另测不同半径下的圆周运动周期。',
    theory:[['面积怎样读','将轨迹分别分成 256 和 512 根短弦，连接力心 O，累加三角形有向面积。用两次结果消去主要的二阶误差。后段起点按各自周期的比例指定。'],['角动量','合力始终沿半径，关于 O 的力矩为零。面积速率为 |r × v|/2，因角动量守恒而保持不变。'],['再比周期','取甲的加速度大小 μ/r²，乙取 ω²r。圆轨道条件给出甲的周期 2π√(r³/μ)，乙的周期 2π/ω。']],
    limit:'二维质点，μ = 1 m³/s²，ω = 1 rad/s。等时段视图有相同初始条件。圆轨道视图为各自选择维持圆运动所需的速度。运行时移动后段起点，比较的两段时长保持不变。',
    initial:{view:0,v0:.70,phase:45,dt:.4,measured:false,radius:1,clock:0,running:false},
    presets:[{label:'同一起点',values:{view:0,v0:.70,phase:45,dt:.4,measured:false,radius:1,clock:0,running:false}},
      {label:'靠近力心',values:{view:0,v0:.50,phase:41,dt:.5,measured:false,radius:1,clock:0,running:false}},
      {label:'改做圆运动',values:{view:1,v0:.70,phase:45,dt:.4,measured:false,radius:1,clock:0,running:false}}],
    controls:[choice('view','比较方式',[[0,'测扫过的面积'],[1,'测圆轨道周期']]),
      button(s=>s.measured?'遮住面积读数':'测量两段面积',s=>{s.measured=!s.measured;},{show:s=>!s.view}),
      range('phase','后段起点占各自周期的比例',20,80,1,'%',0,{show:s=>!s.view}),
      range('dt','每段时长',.20,.50,.05,'s',2,{show:s=>!s.view}),
      range('v0','初始切向速度',.50,.95,.05,'m/s',2,{show:s=>!s.view}),
      range('radius','共同的圆轨道半径',.6,1.8,.1,'m',2,{show:s=>!!s.view}),
      button('计到两者各满一圈',s=>timeInput(s,'clock',Math.max(tau,central(s,0).T)),{show:s=>!!s.view}),
      range('clock','计时',0,16,.01,'s',3,{show:s=>!!s.view})],
    change(s,k){
      if(k==='view'||k==='radius')timeInput(s,'clock',0);
      if(k==='dt'||k==='phase'||k==='v0'||k==='clock')s.running=false;
      if(k==='running'&&s.running){
        if(s.view&&s.clock>=Math.max(tau,central(s,0).T)-1e-8)s.clock=0;
        if(!s.view&&s.phase>=80)s.phase=20;
      }
    },
    tick(s,dt){
      if(s.view){
        const end=Math.max(tau,central(s,0).T);
        s.clock=Math.min(end,s.clock+1.55*dt);if(s.clock>=end)s.running=false;
      }else{
        s.phase=Math.min(80,s.phase+dt*9);if(s.phase>=80)s.running=false;
      }
    },
    pointer(s,e){
      if(e.phase==='up')return;
      const {x,y,n}=point(e),a=centralScale(n);
      if(Math.abs(y-a.y)>33)return;
      const f=clip((x-a.x)/a.w);
      if(s.view)timeInput(s,'clock',round(16*f,2));else timeInput(s,'phase',Math.round(20+60*f));
    },
    draw(g,s,env){frame(g,env,(w,h,n)=>forceDrawing(g,s,w,h,n));},
    read(s){
      const m=centralMeasure(s);
      if(s.view){
        const value=i=>m[i].done?fixed(m[i].q.T,3)+' s':'待计满';
        return {stats:[['轨道半径',fixed(s.radius)+' m'],['甲的周期',value(0)],['乙的周期',value(1)]],
          status:'各自在第一次回到出发点时停表。换一个半径后再计时，哪一列随半径变化？',
          note:'虚线参考圈的半径为 1 m。每次改变半径都会重新计时。'};
      }
      const value=x=>s.measured?fixed(x,5)+' m²':'待测';
      return {stats:[['甲 · 首段',value(m[0].A)],['甲 · 后段',value(m[0].B)],['乙 · 首段',value(m[1].A)],['乙 · 后段',value(m[1].B)]],
        status:s.measured?'把后段移到轨道的另一端。比较扇形的形状和面积，再选“测圆轨道周期”寻找第二项证据。':'斜纹从起点开始，实色为后段。先判断两块面积的大小，再点“测量两段面积”。',
        note:'力心用 O 标记。运行时只移动取样时段，模拟轨迹保持不变。'};
    },
    snapshot(s){
      const [a,b]=centralMeasure(s);
      const xy=o=>o.q.xy(s.view?Math.min(s.clock,o.q.T):o.t);
      const [xa,ya]=xy(a),[xb,yb]=xy(b);
      return {'方式':s.view?'圆轨道':'等时段','初速度 (m/s)':s.view?'':s.v0,'时长 (s)':s.view?'':s.dt,
        '后段周期百分数':s.view?'':s.phase,'甲后段起点 (s)':s.view?'':a.t,'乙后段起点 (s)':s.view?'':b.t,
        '甲首段 (m²)':a.A??'','甲后段 (m²)':a.B??'','乙首段 (m²)':b.A??'','乙后段 (m²)':b.B??'',
        '取点':s.view?'当前':'后段起点','甲 x (m)':xa,'甲 y (m)':ya,'乙 x (m)':xb,'乙 y (m)':yb,
        '圆轨道半径 (m)':s.view?s.radius:'','计时 (s)':s.view?s.clock:'','甲周期 (s)':a.done?a.q.T:'','乙周期 (s)':b.done?b.q.T:''};
    }
  });
  // W4    保持边界 C 不动，分别让积分面穿过引线、包到板间。
  const capP={bg:'#092a31',ink:'#f0fbf9',a:'#79e8ce',b:'#ffd47e',grid:'#355b60',soft:'#b2cdcf'};
  const plateArea=.0100,plateGap=.001,chargeEnd=1,capEnd=1.6;
  function capacitor(s){
    // mA × μs = nC。断流瞬间采用右侧值，转折处不取双侧导数。
    const I=s.time<chargeEnd-1e-10?s.rate:0;
    const Qn=s.rate*Math.min(chargeEnd,s.time),phi=Qn*1e-9/E.C.eps;
    const field=phi/plateArea;
    return {I,Qn,phi,field,U:field*plateGap,c:s.face?0:I,d:s.face?I:0};
  }
  function capPlot(n){return n?{x:82,y:422,w:430,h:88}:{x:88,y:389,w:387,h:102};}
  function capDims(n){
    return n?{C:90,L:226,R:434,y:222,r:89,a:14,rr:49,f:12}:{C:159,L:415,R:724,y:203,r:91,a:21,rr:53,f:16};
  }
  function plate(g,x,y,r,a,polarity,strength){
    const c=polarity>0?'#ffc688':'#8ed8ff',body=polarity>0?'#aa5b2f':'#397491';
    const metal=grad(g,x,y-r,x,y+r,[[0,c],[.16,body],[.48,c],[.78,body],[1,c]]);
    const side=polarity>0?-9:9;
    oval(g,x+side,y,a,r,metal,'#d4ebe6',1.1);
    rect(g,Math.min(x,x+side),y-r,9,2*r,metal);
    const face=grad(g,x-a,y,x+a,y,[[0,body],[.34,ink(c,.93)],[1,body]]);
    oval(g,x,y,a,r,face,c,1.3);
    if(strength>0){
      const sx=x+polarity*(a+16);
      for(let j=-3;j<=3;j++){
        const yy=y+j*r*.262;
        const sign=ink(c,.46+.54*Math.sqrt(strength));
        line(g,sx-5.5,yy,sx+5.5,yy,sign,2.4);
        if(polarity>0)line(g,sx,yy-5.5,sx,yy+5.5,sign,2.4);
      }
    }
  }
  function capDrawing(g,s,w,h,n){
    const p=capP,m=capDims(n),o=capacitor(s);
    const {C,L,R,y,r,a,rr,f}=m,D=(L+R)/2,over=r+(n?31:29),strength=o.Qn/4;
    const faceColor=s.face?p.b:p.a;
    heading(g,p,w,n,s.face?'曲面乙  ·  伸入板间':'曲面甲  ·  穿过导线',o.I&&s.time>=.995?'充电中  t < 1 μs':(o.I?'充电中  ':'已断流  ')+fixed(s.time,2)+' μs');
    // 曲面乙有一只张开的罩状侧壁和板间端面。侧壁在极板外，忽略边缘场后不贡献电通量。
    const cup=(side,paint)=>{
      const xx=C+(L-C)*.70;
      g.beginPath();g.moveTo(C,y-rr);
      g.bezierCurveTo(C+30,y-rr,xx-60,y-over,xx,y-over);
      g.lineTo(D,y-over);
      g.bezierCurveTo(D+side*f*1.48,y-over,D+side*f*1.48,y+over,D,y+over);
      g.lineTo(xx,y+over);
      g.bezierCurveTo(xx-60,y+over,C+30,y+rr,C,y+rr);
      g.bezierCurveTo(C+side*f*1.35,y+rr,C+side*f*1.35,y-rr,C,y-rr);
      g.closePath();fillStroke(g,ink(faceColor,paint),ink(faceColor,side>0?.47:.3),1.6,side>0?null:[5,5]);
    };
    if(s.face){
      cup(-1,.07);
      for(let u of [-.70,-.35,.35,.70]){
        g.beginPath();g.moveTo(C,y+u*rr);
        g.bezierCurveTo(C+30,y+u*rr,L-80,y+u*over,L,y+u*over);
        g.lineTo(D,y+u*over);fillStroke(g,null,ink(p.b,.21),1.2,[5,5]);
      }
      oval(g,D,y,f,over,ink(p.b,.15),p.b,2.2);
    }else oval(g,C,y,f,rr,ink(p.a,.26),p.a,2);
    const wire=grad(g,0,y-6,0,y+6,[[0,'#a96c3d'],[.33,'#ffd398'],[.75,'#d68f5a'],[1,'#733e2f']]);
    rect(g,16,y-6,L-16,12,wire);
    rect(g,R,y-6,w-R-16,12,wire);
    // 箭头仅在导线内移动，代表约定电流方向。真空中只画静止方向的场线。
    if(o.I){
      const spacing=n?34:48;
      for(const [left,right] of [[16,L-a-8],[R+a+9,w-16]]){
        inside(g,left,y-14,right-left,28,()=>{
          const phase=wrap(s.time*s.rate*3);
          for(let j=-1;j<(right-left)/spacing+2;j++){
            const x=left+(j+phase)*spacing;
            polygon(g,[[x-6,y-6],[x+6,y],[x-6,y+6]],'#543015');
          }
        });
      }
      arrow(g,C+18,y-25,L-a-19,y-25,p.a,3.3,12);
      arrow(g,R+a+15,y-25,w-24,y-25,p.a,3.3,12);
    }
    plate(g,L,y,r,a,1,strength);plate(g,R,y,r,a,-1,strength);
    if(o.Qn>0){
      const active=ink(p.b,.53+.47*Math.sqrt(strength));
      for(let j=-2;j<=2;j++){
        const yy=y+j*r*.33;
        arrow(g,L+a+31,yy,R-a-31,yy,active,1.6+2.1*Math.sqrt(strength),12);
      }
    }
    if(s.face)cup(1,.035);
    g.beginPath();g.ellipse(C,y,f,rr,0,-pi/2,pi/2);fillStroke(g,null,p.a,2.8);
    g.beginPath();g.ellipse(C,y,f,rr,0,pi/2,pi*1.5);fillStroke(g,null,ink(p.a,.87),2,[4,4]);
    line(g,C,y+rr+4,C,y+rr+26,p.a,1.6);
    txt(g,'回路 C',C,y+rr+45,n?21:22,p.a,center,600);
    txt(g,'I = '+fixed(o.I,1)+' mA',C,n?103:99,n?20:22,p.a,center,600);
    txt(g,o.Qn?'E  →':'E = 0',D-f-(n?29:38),y-r+9,n?19:21,p.b,center,600);
    txt(g,'真空间隙',D,y+over+20,n?20:22,p.soft,center);
    if(o.I)txt(g,'I',n?492:831,y-49,22,p.a,center,600);

    const a0=capPlot(n),X=t=>a0.x+t/capEnd*a0.w,Y=z=>a0.y+a0.h*(1-z);
    const fluxMax=s.rate*1e-9/E.C.eps,delta=s.graph?o.phi:o.Qn;
    const tag=s.graph?'板间电通量':'正板电荷';
    const maxVal=s.graph?fluxMax:s.rate;
    const u=s.graph?' V·m':' nC';
    txt(g,tag+'  '+fixed(delta,s.graph?1:2)+u,a0.x,a0.y-30,n?20:21,p.ink,'left',600);
    txt(g,'拖动计时',a0.x+a0.w,a0.y-30,n?19:20,p.soft,right);
    for(let j of [0,.5,1]){
      line(g,a0.x,Y(j),a0.x+a0.w,Y(j),p.grid,1.3);
      if(j!==.5)num(g,j?fixed(maxVal,1):'0',a0.x-12,Y(j),19,p.soft,right);
    }
    for(const t0 of [0,.5,1,1.5]){
      const x=X(t0);
      line(g,x,Y(1),x,Y(0),p.grid,1.4,[5,5]);
      num(g,fixed(t0,1),x,Y(0)+21,19,p.soft,center);
    }
    txt(g,'μs',a0.x+a0.w+18,Y(0)+21,19,p.soft,center);
    const t=Math.min(1,s.time),cursor=X(s.time);
    if(s.time>0){
      line(g,X(0),Y(0),X(t),Y(t),p.b,3);
      if(s.time>1)line(g,X(1),Y(1),cursor,Y(1),p.b,3);
    }
    line(g,cursor,Y(1)-3,cursor,Y(0),p.soft,1.6,[4,5]);
    handle(g,cursor,Y(t),p.b,p);
    const currentBar=(j,label,v,col)=>{
      const x0=n?(j?295:26):558,y0=n?572:392+j*76,x1=n?x0+230:923;
      txt(g,label,x0,y0,n?20:22,col);
      txt(g,fixed(v,1)+' mA',x1,y0,n?22:25,col,right,600);
      line(g,x0,y0+23,x1,y0+23,p.grid,5);
      if(v>0)line(g,x0,y0+23,mix(x0,x1,v/4),y0+23,col,5);
      dot(g,mix(x0,x1,v/4),y0+23,5.2,col);
    };
    currentBar(0,'传导电流',o.c,p.a);currentBar(1,'位移电流',o.d,p.b);
  }
  Q.addLab({
    ...style(capP,'maxwell','constants'),code:'W4',sec:'2.1',anchor:'2.1.2',targets:['2.1.2'],
    title:'同一回路换个积分面',short:'充电与通量',kind:'电场剖面',
    intro:'固定绕着导线的回路 C。先让积分面截过导线，再把曲面绕过极板伸进真空，观察两个电流读数。',
    question:'充电时导线中有 2.0 mA 的电流。换一张曲面后，传导电流和位移电流各是多少？',
    steps:['从曲面甲开始，记录两项电流的读数及其和。','保持时刻不变，选曲面乙，核对板间的两项读数。','把图线切换到电通量，再让计时超过 1 μs，比较场和斜率。'],
    transfer:'极板电荷已经保持不变，板间仍有电场。为什么此时还要检查通量对时间的导数？',
    answer:'真空间隙内没有自由电荷穿过，位移电流取决于电通量的变化率。断流后电荷和通量都保持不变，即使电场不为零，位移电流也为零。',
    theory:[['共用一个边界','曲面甲跨过导线，曲面乙绕过极板边缘伸入板间。两者的边界同为回路 C，电流以向右为正。'],['导线与间隙','理想导线上位移项忽略。真空中无传导电流。忽略边缘场时，曲面乙只有覆盖整块极板的端面贡献电通量 Φ = EA = Q/ε₀。'],['电流从哪来','位移电流 I移 = ε₀ dΦ/dt = dQ/dt。沿同一回路计算磁场环流时，两张曲面各自的传导与位移电流之和相同。']],
    limit:'真空平行板面积 100 cm²，间隔 1 mm，图中间距放大。假设准静态、边缘场可忽略。先恒流充电 1 μs，再保持电荷，开始与断流瞬间取右侧值。导线箭头表示约定电流方向。',
    initial:{rate:2,time:.4,face:0,graph:0,running:false},
    presets:[{label:'导线截面',values:{rate:2,time:.4,face:0,graph:0,running:false}},
      {label:'板间截面',values:{rate:2,time:.4,face:1,graph:1,running:false}},
      {label:'停止充电',values:{rate:2,time:1.4,face:1,graph:1,running:false}}],
    controls:[choice('face','积分面',[[0,'甲 · 穿导线'],[1,'乙 · 入板间']]),
      range('time','从开始充电计时',0,capEnd,.01,'μs',2),
      choice('graph','下方曲线',[[0,'正板电荷'],[1,'板间电通量']]),
      range('rate','充电阶段的恒流',.5,4,.5,'mA',1)],
    change(s,k){
      if(k==='time'||k==='rate'||k==='face')s.running=false;
      if(k==='running'&&s.running&&s.time>=capEnd)s.time=0;
    },
    tick(s,dt){s.time=Math.min(capEnd,s.time+.18*dt);if(s.time>=capEnd)s.running=false;},
    pointer(s,e){
      if(e.phase==='up')return;
      const {n,x,y}=point(e),a=capPlot(n),m=capDims(n);
      if(y>a.y-13&&y<a.y+a.h+30){timeInput(s,'time',round(capEnd*clip((x-a.x)/a.w),2));return;}
      if(e.phase==='down'&&Math.abs(y-m.y)<m.r+15&&x<m.R){
        s.face=x<m.L?0:1;s.running=false;
      }
    },
    draw(g,s,env){frame(g,env,(w,h,n)=>capDrawing(g,s,w,h,n));},
    read(s){
      const o=capacitor(s);
      return {stats:[['传导电流',fixed(o.c,1)+' mA'],['位移电流',fixed(o.d,1)+' mA'],['两项之和',fixed(o.c+o.d,1)+' mA'],['场强',fixed(o.field/1000,2)+' kV/m']],
        status:!o.I?'导线已断流。对比电通量曲线的高度和斜率，板间的场还在吗？':s.face?'乙面绕过极板，同一回路 C 保持不动。注意真空里的场箭头与导线里的电流方向标记。':'甲面截过导线。先记下两项读数，再点两板之间切换积分面。',
        note:'1 mA 持续 1 μs 转移 1 nC 电荷。场线方向不代表有电荷穿过真空。'};
    },
    snapshot(s){
      const o=capacitor(s);
      return {'曲面':s.face?'乙 · 板间':'甲 · 导线','计时 (μs)':s.time,'恒流设定 (mA)':s.rate,
        '导线电流 (mA)':o.I,'正板电荷 (nC)':o.Qn,'板间电通量 (V·m)':o.phi,'场强 (V/m)':o.field,
        '板间电压 (V)':o.U,'板面积 (cm²)':100,'间隙 (mm)':1,'传导电流 (mA)':o.c,'位移电流 (mA)':o.d,'合计 (mA)':o.c+o.d};
    }
  });

  // M6    ΔU 以 mJ 计，V₀ 以 mm³ 计，二者的比值正好是 MJ/m³。
  const fitP={bg:'#f3f0e7',ink:'#172e3b',a:'#006764',b:'#ae401b',grid:'#c6cdc5',soft:'#526570'};
  const nu=.30,shapeFactor=(1-nu)/((1+nu)*(1-2*nu));
  const specimenNames=['侧面自由','含高阶项','横向锁定'];
  const builtin=[0,1,2].map(kind=>Array.from({length:9},(_,j)=>{
    const x=(j-4)*.25;
    // 取参考体积 20 mm³。第二组加入正四次项，第三组限定两个横向应变为零。
    const ratio=kind===1?1+.32*x*x:kind===2?shapeFactor:1;
    return [x,100*x*x*ratio];
  }));
  const energies=s=>s.mode===1&&s.rows.length?s.rows:builtin[s.dataset];
  const fitName=s=>s.mode?'录入组':specimenNames[s.dataset];
  function energyFit(s){
    const array=energies(s);
    const span=Math.max(...array.map(v=>Math.abs(v[0])));
    const window=span*s.band/100;
    const points=array.map(([x,energy],j)=>({x,energy,j,u:energy/s.volume,active:Math.abs(x)<=window+1e-10}));
    const kept=points.filter(p=>p.active);
    // 使用过原点的二次项 u = A x² 最小二乘，x 是以百分数表示的应变。
    const possible=new Set(kept.filter(p=>Math.abs(p.x)>1e-12).map(p=>Math.abs(p.x))).size>=2;
    const A=possible?kept.reduce((a,p)=>a+p.u*p.x**2,0)/kept.reduce((a,p)=>a+p.x**4,0):null;
    const valid=possible&&A>0&&Number.isFinite(A),shown=valid&&s.fitted;
    for(const p of points){
      p.fit=valid?A*p.x**2:null;p.res=valid?p.u-p.fit:null;
      if(valid&&Math.abs(p.res)<=1e-13*Math.max(p.u,p.fit))p.res=0;
    }
    const rms=valid?Math.sqrt(kept.reduce((a,p)=>a+p.res**2,0)/kept.length):null;
    return {points,kept,chosen:points[s.selected],span,window,possible,valid,shown,A,
      modulus:valid?20*A:null,rms,locked:s.mode===0&&s.dataset===2};
  }
  function nearestStrain(rows,value){
    let j=0;
    const dist=k=>rows[k][0]===0?Infinity:Math.abs(Math.abs(rows[k][0])-value);
    for(let i=1;i<rows.length;i++)if(dist(i)<dist(j)||(dist(i)===dist(j)&&rows[i][0]>rows[j][0]))j=i;
    return j;
  }
  function applyEnergies(s,rows){
    if(!Array.isArray(rows)||rows.length<3||rows.length>16)return '请填写 3 至 16 行读数。';
    const mags=new Set();let positive=false;
    for(let j=0;j<rows.length;j++){
      const row=rows[j],where='第 '+(j+1)+' 行';
      if(!Array.isArray(row)||row.length!==2||!row.every(Number.isFinite))return where+'需要应变和能量两个有限数值。';
      const [x,u]=row,absolute=Math.abs(x);
      if(absolute>3||(x!==0&&absolute<.001))return where+'请将非零工程应变写成百分数，绝对值在 0.001 至 3 之间。';
      if(u<0||u>1e6||(u>0&&u<1e-10))return where+'请给出零或 10⁻¹⁰ 至 10⁶ mJ 范围内的能量增量，核对参考值和单位。';
      if(x===0&&u!==0)return where+'零应变的增量应为零，请先减去未变形时的总能量。';
      if(x!==0)mags.add(absolute);
      if(u>0)positive=true;
    }
    if(mags.size<2)return '至少取两档不同的非零应变绝对值，正负同幅值只算一档。';
    if(!positive)return '所有能量增量均为零，不能得到正的弹性模量。';
    s.rows=rows.map(row=>row.slice());
    s.selected=nearestStrain(s.rows,1);s.mode=1;s.fitted=true;s.band=100;
    s.inputVolume=s.volume;s.units=0;
    return '';
  }
  function energyLabel(v,d=2){
    if(!Number.isFinite(v))return '—';
    if(v===0)return fixed(0,d);
    const a=Math.abs(v);
    if(a<.5*10**(-d)||a>=10000)return v.toExponential(2).replace('-','−').replace('e+','e');
    return fixed(v,d);
  }
  function energyAxes(n,f){
    const a=n?{x:79,y:354,w:445,h:179}:{x:398,y:137,w:514,h:279};
    const lo=Math.min(0,...f.points.map(p=>p.x)),hi=Math.max(0,...f.points.map(p=>p.x));
    const sy=Math.max(...f.points.map(p=>p.u),f.shown?f.A*f.window*f.window:0,1e-16);
    const y0=10**Math.floor(Math.log10(sy));
    const dy=[.25,.5,1,1.5,2,2.5,3].map(k=>k*y0).find(v=>4*v>=sy*.99999)??y0*3;
    const scaleY=4*dy;
    const X=x=>a.x+12+(a.w-24)*(x-lo)/(hi-lo),Y=u=>a.y+a.h-8-(a.h-19)*u/scaleY;
    return {...a,lo,hi,sy,scaleY,X,Y};
  }
  // 每 1 meV/Å³ 等于 160.2176634 MJ/m³。只换算储能尺度，不推定晶体结构。
  const energyFactor=E.C.q*1e21;
  const isCell=s=>!s.mode&&s.units===1;
  const cellEnergy=(s,row)=>row.u*s.cellVolume/energyFactor;
  function drawCell(g,s,f,cx,cy,z){
    const p=fitP,d=f.chosen.x*.08;
    const side=46*(s.cellVolume/20)**(1/3),a=side*(1-(f.locked?0:nu*d)),b=side*(1+d);
    // 晶胞采用斜投影。八个球只标出几何顶点。
    const vertex=(i,j,k,pristine=false)=>{
      const w=pristine?side:a,h=pristine?side:b;
      return [i*w+.40*k*w,j*h-.24*k*w];
    };
    g.save();g.translate(cx,cy);g.scale(z,z);
    const edge=(start,end,colour,width,dash)=>line(g,...start,...end,colour,width,dash);
    for(const i of [-1,1])for(const j of [-1,1]){
      edge(vertex(i,j,-1,true),vertex(i,j,1,true),p.soft,1,[3,3]);
      edge(vertex(-1,i,j,true),vertex(1,i,j,true),p.soft,1,[3,3]);
      edge(vertex(i,-1,j,true),vertex(i,1,j,true),p.soft,1,[3,3]);
    }
    for(const k of [1,-1]){
      const poly=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>vertex(i,j,k));
      polygon(g,poly,ink(p.a,k===1?.06:.10),p.a,k===1?1.6:2.5);
      for(const i of [-1,1])for(const j of [-1,1]){
        const a0=vertex(i,j,k);
        if(k===1)edge(a0,vertex(i,j,-1),p.a,2);
        sphere(g,...a0,k===1?6:7.5,'#ecfcf1','#5eb9ae','#115b5a',p.a);
      }
    }
    if(d!==0)for(const sign of [-1,1]){
      const y0=b+.24*a+10,y1=y0+21;
      arrow(g,0,sign*(d>0?y0:y1),0,sign*(d>0?y1:y0),p.b,3.4,10);
    }
    g.restore();
  }
  function tensionSpecimen(g,s,f,cx,cy,z){
    if(isCell(s)){drawCell(g,s,f,cx,cy,z*.88);return;}
    const p=fitP;
    const d=f.chosen.x*.01*8;
    const r=40*(1-(f.locked?0:nu*d)),H=63*(1+d),depth=15;
    g.save();g.translate(cx,cy);g.scale(z,z);
    // 虚线示意初形。放大只用于几何展示，不参与拟合与读数。
    const cyan=grad(g,-r,0,r,0,[[0,'#137374'],[.25,'#57b3a6'],[.85,'#32938c'],[1,'#1a7575']]);
    const top=grad(g,-r,0,r,0,[[0,'#a7d8cb'],[1,'#6dbaae']]);
    polygon(g,[[-r,-H],[r,-H],[r+depth,-H-9],[-r+depth,-H-9]],top,p.a,1.4);
    polygon(g,[[r,-H],[r+depth,-H-9],[r+depth,H-9],[r,H]],'#155d62',p.a,1.4);
    rect(g,-r,-H,r*2,H*2,cyan,p.a,1.3);
    for(let j=1;j<6;j++){
      const y=H*(2*j/6-1);
      line(g,-r,y,r,y,'#e1f5eb94',1.1);line(g,r,y,r+depth,y-9,'#a9c6c5',1);
    }
    for(let j=1;j<4;j++)line(g,-r+2*r*j/4,-H,-r+2*r*j/4,H,'#c6e5da9c',1.15);
    for(let side of [-1,1]){
      const y=side*63;
      line(g,-65,y,64,y,'#173a46',1.8,[5,4]);
      const start=H+14+(side<0?6:0);
      const a=side*start,b=side*(start+26);
      if(d>0)arrow(g,6,a,6,b,p.b,3.6,11);
      else if(d<0)arrow(g,6,b,6,a,p.b,3.6,11);
      else line(g,-11,a,22,a,p.soft,2);
    }
    if(f.locked){
      for(const [x,sign] of [[-r-16,-1],[r+depth+2,1]]){
        rect(g,x,-H-4,14,H*2+6,'#d6c6a5','#665f51',1);
        inside(g,x,-H-4,14,H*2+6,()=>hatch(g,x,-H-4,14,H*2+6,'#76644d',7,sign,1.3));
      }
    }else{
      line(g,-40,-64,-40,64,'#173a4699',1.4,[5,4]);
      line(g,40,-64,40,64,'#173a4699',1.4,[5,4]);
    }
    g.restore();
  }
  function strainTick(x){
    if(!x)return '0';
    if(Math.abs(x)<.01)return String(+x.toPrecision(3)).replace('-','−');
    return fixed(x,Math.abs(x)<.1?3:2).replace(/0+$/,'').replace(/\.$/,'');
  }
  function energyDrawing(g,s,w,h,n){
    const p=fitP,f=energyFit(s),v=f.chosen,ax=energyAxes(n,f);
    const result=f.shown?(f.locked?'M = ':'拟合 ')+energyLabel(f.modulus)+' GPa':s.fitted?'需扩大范围':'选点后拟合';
    heading(g,p,w,n,fitName(s)+'  ·  '+f.points.length+' 点',result);
    if(n){
      tensionSpecimen(g,s,f,105,177,.77);
      txt(g,'变形放大 8 倍',111,285,19,p.soft,center);
    }else{
      tensionSpecimen(g,s,f,158,194,.94);
      txt(g,'变形放大 8 倍',162,326,20,p.soft,center);
      line(g,326,85,326,505,p.grid,1.3);
    }
    const rows=[['工程应变',signed(v.x,Math.abs(v.x)<.1&&v.x!==0?3:2)+' %'],
      [isCell(s)?'晶胞体积':'初始体积',isCell(s)?fixed(s.cellVolume,0)+' Å³':fixed(s.volume,1)+' mm³'],
      ['能量增量',isCell(s)?energyLabel(cellEnergy(s,v),4)+' meV':energyLabel(v.energy)+' mJ'],
      ['能量密度',energyLabel(v.u)+' MJ/m³']];
    rows.forEach(([key,val],j)=>{
      const x=n?209:30,x1=n?534:300,y=n?109+47*j:366+42*j;
      txt(g,key,x,y,n?20:20,p.soft);
      txt(g,val,x1,y,n?22:21,j===3?p.a:p.ink,right,600);
    });
    const {X,Y,x,y,w:W,h:H,lo,hi}=ax;
    const power=ax.scaleY>=1000||ax.scaleY<.1?Math.floor(Math.log10(ax.scaleY)):0;
    const raised=String(power).split('').map(d=>d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');
    const yTitle=power?'能量密度 / (10'+raised+' MJ/m³)':'能量密度  /  (MJ/m³)';
    txt(g,yTitle,x-8,y-37,n?21:22,p.ink,'left',600);
    txt(g,f.shown?'线为拟合值':'点选一行',x+W,y-37,n?20:21,p.a,right);
    if(s.band<100){
      const left=X(Math.max(lo,-f.window)),end=X(Math.min(hi,f.window));
      if(left>X(lo))rect(g,X(lo),y,left-X(lo),H-8,'#8f958f20');
      if(end<X(hi))rect(g,end,y,X(hi)-end,H-8,'#8f958f20');
    }
    for(let j=0;j<=4;j++){
      const u=j*ax.scaleY/4,yy=Y(u);
      line(g,x,yy,x+W,yy,j?p.grid:p.ink,j?1:1.6);
      const tick=String(+(u*10**(-power)).toPrecision(4));
      num(g,tick,x-12,yy,n?18:19,p.soft,right,500);
    }
    let ticks=[lo,hi,0];
    if(lo!==0&&hi!==0){
      if(Math.abs(lo)>.36*(hi-lo))ticks.push(lo/2);
      if(hi>.36*(hi-lo))ticks.push(hi/2);
    }else ticks.push((hi+lo)/2,(hi+lo)/4,3*(hi+lo)/4);
    const used=[];
    for(const t of (hi-lo<.02?[lo,hi,0]:ticks)){
      const xx=X(t);
      if(used.some(u=>Math.abs(u-xx)<70))continue;
      used.push(xx);line(g,xx,y+5,xx,Y(0),t?p.grid:p.soft,1,t?[4,5]:null);
      num(g,strainTick(t),xx,Y(0)+24,n?18:20,p.soft,center,500);
    }
    if(f.shown){
      const start=Math.max(lo,-f.window),end=Math.min(hi,f.window);
      curve(g,118,t=>{const x=mix(start,end,t);return [X(x),Y(f.A*x*x)];},p.a,3.3);
      for(const row of f.kept){
        if(Math.abs(Y(row.fit)-Y(row.u))>.9)line(g,X(row.x),Y(row.fit),X(row.x),Y(row.u),'#7d3976',3.4);
      }
    }
    const xx=X(v.x),yy=Y(v.u);
    line(g,xx,Y(0),xx,yy,p.b,1.8,[4,5]);line(g,x,yy,xx,yy,p.b,1.8,[4,5]);
    for(let pt of f.points){
      const x=X(pt.x),y=Y(pt.u);
      if(pt.active)dot(g,x,y,5.6,p.bg,p.ink,2.2);
      else {line(g,x-4,y-4,x+4,y+4,p.soft,2);line(g,x-4,y+4,x+4,y-4,p.soft,2);}
    }
    handle(g,xx,yy,p.b,p);
    txt(g,'工程应变  /  %',x+W/2,Y(0)+59,21,p.ink,center,600);
    if(!n){
      const status=f.shown?'残差均方根  '+energyLabel(f.rms,3)+' MJ/m³':s.fitted?'加宽取点范围后重试':'选两个不同幅值，先估算再拟合';
      txt(g,status,x+W/2,517,21,p.soft,center);
    }
  }
  function snapshotFit(s){
    const f=energyFit(s),p=f.chosen;
    return {'样本':fitName(s),'初始体积 (mm³)':s.volume,'选中行':s.selected+1,'应变 (%)':p.x,'能量增量 (mJ)':p.energy,
      '能量密度 (MJ/m³)':p.u,'取点范围 (%)':s.band,'参与点数':f.kept.length,'拟合量':f.locked?'横向约束模量':'单轴能量曲率',
      '拟合模量 (GPa)':f.shown?f.modulus:'','残差均方根 (MJ/m³)':f.shown?f.rms:'',
      '显示尺度':isCell(s)?'晶胞等效换算':'试样','晶胞体积 (Å³)':isCell(s)?s.cellVolume:'','每晶胞能量 (meV)':isCell(s)?cellEnergy(s,p):'',
      '全部数据 (% / mJ)':energies(s).map(([x,v])=>x+' / '+v).join(' | ')};
  }
  Q.addLab({
    ...style(fitP,'energy','elasticity','isotropic','cell','constants'),code:'M6',sec:'7.1',anchor:'7.1.5',targets:['7.1.5'],
    title:'用一组应变能拟合模量',short:'应变能拟合',kind:'材料反算',
    intro:'样品的总能量随拉伸量变化。先除以初始体积，再从能量密度曲线的弯曲程度反推模量。可录入自己的小应变数据。',
    question:'侧面自由的试样在 1.0% 应变下每立方米储能 5.0 MJ。怎样从曲线求出这个方向的杨氏模量？',
    steps:['选应变 1.00% 的点，用能量增量和初始体积复算能量密度。','点“拟合所选点”，再比较含高阶项的样本在两个取点范围下的读数。','换到横向锁定样本，观察侧面。此时曲率还能直接读作杨氏模量吗？'],
    transfer:'若总能量增量保持不变，误把初始体积录成真实值的两倍，拟合结果会怎样？',
    answer:'能量密度 u = ΔU/V₀ 会被低估一半。各点的应变不变，拟合的二次项系数也变为原来的一半，求得的模量随之减半。',
    theory:[['先除以体积','用相对零应变的能量增量 ΔU 除以初始体积 V₀。1 mJ/mm³ = 1 MJ/m³ = 1 MPa。工程应变 ε = ΔL/L₀，无量纲。'],['从能量到模量','无初应力、侧面自由且线弹性时，u = Eε²/2。令 x 为百分数读数，ε = x/100，对 u（MJ/m³）拟合 u = A x²，则 E（GPa）= 20 A。'],['拟合与偏离','各行等权，A = Σ(x²u)/Σ(x⁴)。残差等于样点能量密度减去拟合值。改变取点范围后，曲率若明显改变，应检查高阶项或数据质量。'],['约束条件','各向同性材料若两横向应变都锁为零，读出的是约束模量 M = E(1−ν)/[(1+ν)(1−2ν)]。内置锁定组的泊松比 ν = 0.30。'],['晶胞尺度','保持能量密度不变，给定示意晶胞的初始体积，就能换算每个晶胞的储能。1 meV/Å³ 约为 160.218 MJ/m³。晶胞示意只标出几何顶点。']],
    limit:'内置样本为三维教学数据，初始体积 20 mm³。晶胞读数按相同能量密度换算，未做电子结构计算。调体积只改换算，原始能量不变。示意图的变形放大 8 倍，横向变形取 ν = 0.30。录入组按无初应力、侧面自由的单轴小应变解释，请自行核对边界与线性范围。',
    initial:{mode:0,rows:[],selected:8,dataset:0,volume:20,inputVolume:20,fitted:false,band:100,units:0,cellVolume:20},
    presets:[{label:'题中样本',values:{mode:0,units:0,cellVolume:20,dataset:0,selected:8,volume:20,fitted:false,band:100}},
      {label:'含高阶项',values:{mode:0,units:0,cellVolume:20,dataset:1,selected:8,volume:20,fitted:true,band:100}},
      {label:'横向锁定',values:{mode:0,units:0,cellVolume:20,dataset:2,selected:8,volume:20,fitted:true,band:100}}],
    controls:[choice('mode','选用的数据',[[0,'内置组'],[1,'录入组']],{show:s=>s.rows.length>0}),
      range('selected','查看数据行',0,s=>energies(s).length-1,1,'',0,{format:(v,s)=>(v+1)+' / '+energies(s).length}),
      button(s=>s.fitted?'遮住拟合结果':'拟合所选点',s=>{s.fitted=!s.fitted;}),
      choice('band','纳入的最大应变幅值',[[100,'全部'],[75,'最大值的 75%'],[50,'最大值的 50%']]),
      choice('units','显示尺度',[[0,'整件试样'],[1,'换算到晶胞']],{show:s=>!s.mode}),
      range('cellVolume','示意晶胞的初始体积',10,60,1,'Å³',0,{show:isCell}),
      range('volume','换算用的初始体积',1,100,.1,'mm³',1,{show:s=>!isCell(s)})],
    table:{label:'录入试样的应变与总能量增量',
      headers:['工程应变 (%)','总能量增量 (mJ)'],
      hint:'先在整件试样视图设初始体积。每行填应变百分数和相对零应变的总能量增量，1% 写 1。填 3 至 16 行，非零幅值在 0.001% 至 3% 之间且至少两档。仅用于侧面自由的单轴小应变。',
      example:'-1,96.8\n-0.5,24.2\n0,0\n0.5,25.1\n1,99.4',apply:applyEnergies},
    change(s,k){
      if(k==='volume'&&s.mode)s.inputVolume=s.volume;
      if(k==='mode'){
        if(!s.rows.length)s.mode=0;
        s.units=0;s.volume=s.mode?s.inputVolume:20;
        s.selected=nearestStrain(energies(s),1);s.band=100;s.fitted=!!s.mode;
      }
    },
    pointer(s,e){
      if(e.phase==='up')return;
      const {n,x,y}=point(e),f=energyFit(s),a=energyAxes(n,f);
      if(x<a.x-16||x>a.x+a.w+16||y<a.y-16||y>a.y+a.h+24)return;
      const dist=p=>(a.X(p.x)-x)**2+(a.Y(p.u)-y)**2;
      s.selected=f.points.reduce((a,b)=>dist(a)<=dist(b)?a:b).j;
    },
    draw(g,s,env){frame(g,env,(w,h,n)=>energyDrawing(g,s,w,h,n));},
    read(s){
      const f=energyFit(s),v=f.chosen;
      let status=f.locked?'横向已经锁定。先比较样点，再拟合约束模量。':'先检查单位。选非零应变的点，用 2u/ε² 试算，再拟合整个范围。';
      if(s.fitted){
        status=!f.valid?'所选范围缺少两档有效的非零应变幅值或正能量。请扩大取点范围。':
          f.locked?'两侧的夹具限制横向变形，拟合结果应按约束模量解释。':
          '采用 '+f.kept.length+' 点，残差均方根为 '+energyLabel(f.rms,4)+' MJ/m³。缩小取点范围，观察结果是否稳定。';
      }
      const rows=[['行','应变 (%)',isCell(s)?'ΔU (meV)':'ΔU (mJ)','u (MJ/m³)','取点','残差 (MJ/m³)']];
      for(const q of f.points)rows.push([String(q.j+1),String(q.x),energyLabel(isCell(s)?cellEnergy(s,q):q.energy,4),energyLabel(q.u,5),
        q.active?'纳入':'不纳入',f.shown&&q.active?energyLabel(q.res,5):'—']);
      return {stats:[['选中应变',energyLabel(v.x,3)+' %'],['能量密度',energyLabel(v.u,3)+' MJ/m³'],
        ['参与点数',f.kept.length+' / '+f.points.length],[f.locked?'约束模量':'拟合模量',f.shown?energyLabel(f.modulus)+' GPa':s.fitted?'需更多数据':'尚未拟合']],
        status,extra:rows,note:isCell(s)?'按同一能量密度换算。改变晶胞体积，看每晶胞的储能和曲率是否一起变化。':(s.mode?'录入组按单轴、侧面自由解释。':'内置组为教学算例。')+'变更初始体积不会改变各行能量。灰底点不参与拟合。'};
    },
    snapshot:snapshotFit
  });
})(globalThis.QM);

;
(function(Q){
  'use strict';
  // Narrowly targeted experiments. All states, including an in-progress sweep, are serialisable.
  const E=Q.early;
  const {C,pi,tau,clip,mix,wrap,round,fixed,pct,signed,ink,grad,radial,inside,txt,num,
    fillStroke,line,rect,box,dot,oval,polygon,curve,arrow,bracket,hatch,sphere,glow}=E;
  const right='right',center='center';
  const range=(key,label,min,max,step,unit='',digits=0,extra={})=>({type:'range',key,label,min,max,step,unit,digits,...extra});
  const choice=(key,label,options,extra={})=>({type:'choice',key,label,options,...extra});
  const button=(label,run,extra={})=>({type:'button',label,run,...extra});
  const preset=(label,values)=>({label,values});
  const sources={
    constants:['NIST · CODATA 2022 基本常数、真空特性阻抗及维恩位移常数','https://physics.nist.gov/cuu/Constants/Table/allascii.txt'],
    power:['OpenStax 大学物理卷二 §16.3 · 平面电磁波的能流与场强','https://openstax.org/books/university-physics-volume-2/pages/16-3-energy-carried-by-electromagnetic-waves'],
    echo:['哈佛大学 · 电磁波第 8.4.3 节，式 (54) 至 (57) 与驻波的平均能流','https://davidmorin.physics.fas.harvard.edu/files/2023/11/waves_electromagnetic.pdf#page=15'],
    planck:['OpenStax 大学物理卷三 §6.1 · 维恩位移定律和普朗克辐射定律','https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation'],
    photo:['OpenStax 大学物理卷三 §6.2 · 光电效应与遏止电压','https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect'],
    tube:['PASCO SE-6609 实验手册第 6 页图 2 · 同频率、不同光强的光电流曲线','https://cdn.pasco.com/product_document/Photoelectric-Effect-Apparatus-Manual.pdf#page=6'],
    lenard:['弗吉尼亚大学 · 莱纳德的光强对照与电子的最大动能','https://galileo.phys.virginia.edu/classes/252/photoelectric_effect.html']
  };
  function layout(f){
    const n=f.narrow,w=n?560:960,h=n?620:560,z=Math.min(f.w/w,f.h/h);
    return {n,w,h,z,x0:(f.w-z*w)/2,y0:(f.h-z*h)/2};
  }
  function instrument(p,refs,ex){
    const {draw,pointer}=ex;
    Q.addLab({bg:p.bg,ink:p.ink,accent:p.a,refs:refs.map(s=>sources[s].slice()),...ex,
      draw(g,s,f){
        const {n,w,h,z,x0,y0}=layout(f);
        g.save();
        try{
          rect(g,0,0,f.w,f.h,p.bg);g.translate(x0,y0);g.scale(z,z);g.lineJoin='round';g.lineCap='round';
          draw(g,s,w,h,n,p);
        }finally{g.restore();}
      },
      pointer(s,f){
        if(f.phase==='up')return;
        const {n,w,h,z,x0,y0}=layout(f);
        const x=(f.x-x0)/z,y=(f.y-y0)/z;
        if(x>=0&&x<=w&&y>=0&&y<=h)pointer(s,{x,y,w,h,n,phase:f.phase});
      }
    });
  }
  function handle(g,x,y,c,p,r=7.5){
    dot(g,x,y,r+4,ink(c,.15));dot(g,x,y,r,c,p.bg,2.5);dot(g,x,y,2.5,p.bg);
  }
  function diamond(g,x,y,r,c,stroke,w=2){
    polygon(g,[[x-r,y],[x,y-r],[x+r,y],[x,y+r]],c,stroke,w);
  }
  function dashedBox(g,x,y,w,h,c){
    g.save();g.setLineDash([6,4]);g.lineWidth=2.4;g.strokeStyle=c;g.strokeRect(x,y,w,h);g.restore();
  }
  const nice=(x,d=3)=>fixed(x,d).replace(/(\.\d*?[1-9])0+$/,'$1').replace(/\.0+$/,'');


  // W5. Sinusoidal fields in air. The source amplitude is adjusted *only* to keep
  // E_rms(0) fixed when the reflected-to-forward amplitude ratio changes.
  const waveP={bg:'#09252d',ink:'#effbf7',a:'#6ae4c7',b:'#ffca80',grid:'#315361',soft:'#bad3d8'};
  const zAir=1/(C.eps*C.c),freq=900e6,lambda=C.c/freq,power0=1e6/zAir;
  const radioState=(origin=.1,echo=0,probe=0,peak=0,shown=0,zoom=1)=>({origin,echo,probe,peak,shown,zoom,scope:0,cycles:.125,running:false});
  const readRatio=x=>x===0?'0%':pct(x,x>=.001?2:x>=1e-5?4:6);
  function radio(s){
    const rho=s.echo/100,A=s.origin/(1+rho),B=A*rho,root=Math.SQRT2;
    const xr=s.probe,phi=tau*s.cycles;
    const E=u=>Math.hypot((A+B)*Math.cos(tau*u),(A-B)*Math.sin(tau*u));
    const ZH=u=>Math.hypot((A-B)*Math.cos(tau*u),(A+B)*Math.sin(tau*u));
    const instant=u=>root*(A*Math.cos(phi-tau*u)+B*Math.cos(phi+tau*u));
    const local=E(xr),mh=ZH(xr),er=local<1e-12?0:local,hy=(mh<1e-12?0:mh)/zAir;
    const net=(A+B)*(A-B),power=net*power0,guess=er*er,scale=s.peak?root:1;
    return {A,B,E,ZH,instant,er,hy,net,power,guess,scale,ex:instant(xr),u:100*xr*lambda};
  }
  const radioFrame=n=>n?
    {left:87,right:525,top:121,bottom:261,gx:26,gy:371,size:195}:
    {left:99,right:573,top:155,bottom:363,gx:665,gy:134,size:229};
  function Ewave(g,s,a,b,n,p){
    const {left:x,right:X,top,bottom}=b,w=X-x,h=bottom-top,y=(top+bottom)/2;
    const paired=s.echo===0&&s.scope===0;
    const max=(paired?1:s.origin)*Math.SQRT2,py=q=>y-h*.5*q/max,xp=u=>x+w*(.5+u),cursor=xp(s.probe);
    const titleY=n?88:102,mark=n?253:273;
    txt(g,'电场  /  (V/m)',n?23:32,titleY,n?21:23,p.ink,'left',600);
    line(g,mark-44,titleY,mark-10,titleY,p.a,3.5);
    txt(g,paired?'测量组':'瞬时值',mark,titleY,21,p.a);
    line(g,mark+112,titleY,mark+146,titleY,p.soft,2,[6,4]);txt(g,paired?'参考行波':'峰值包络',mark+158,titleY,21,p.soft);
    for(let j=-4;j<=4;j++){
      const q=xp(j/8);
      line(g,q,top,q,bottom,j?p.grid:'#678e99',j?1.3:1.8,j%2?[2,6]:null);
    }
    for(let k=-2;k<=2;k++){
      const yy=py(max*k/2);
      line(g,x,yy,X,yy,k?p.grid:'#81a3ab',k?1.25:1.8);
      if(k%2===0)num(g,k?fixed(max*k/2,max<.1?3:2):'0',x-11,yy,n?21:22,p.soft,right,500);
    }
    if(paired)
      curve(g,180,q=>[x+q*w,py(Math.SQRT2*Math.cos(tau*(s.cycles-q+.5)))],p.soft,2.4,[7,6]);
    else for(let k of [-1,1])curve(g,180,q=>[x+q*w,py(k*Math.SQRT2*a.E(q-.5))],p.soft,2.2,[7,6]);
    curve(g,180,q=>[x+q*w,py(a.instant(q-.5))],p.a,3.5);
    line(g,cursor,top-7,cursor,bottom+7,p.b,2.4);
    handle(g,cursor,py(a.ex),p.b,p);
    for(let i=0;i<=4;i++)
      txt(g,['−λ/2','−λ/4','0','λ/4','λ/2'][i],xp(i*.25-.5),bottom+28,21,p.soft,center);
    txt(g,'探头   x = '+signed(a.u,2)+' cm',n?23:32,n?329:438,n?21:23,p.b,'left',600);
    txt(g,'λ = '+fixed(100*lambda,2)+' cm',X,n?329:438,n?21:23,p.soft,right);
  }
  function powerArea(g,s,a,b,n,p){
    const {gx:x,gy:y,size:w}=b,base=y+w,D=s.shown?s.zoom:1;
    const fx=x+w*(s.shown?s.origin:a.er)*D,fy=base-w*(a.A-a.B)*D,measured=w*a.er*D;
    rect(g,x,y,w,w,'#0d3039');
    if(s.shown&&a.net>0){
      rect(g,x,fy,fx-x,base-fy,grad(g,x,fy,x,base,[[0,'#71eac9'],[1,'#40b79e']]));
    }
    for(let j=0;j<=10;j++){
      const z=w*j/10,c=j%5===0?'#638896':'#375f6b',k=j%5===0?1.6:1.1;
      line(g,x+z,y,x+z,base,c,k);line(g,x,y+z,x+w,y+z,c,k);
    }
    if(!s.shown){
      // The single length is known before students predict the enclosed area.
      bracket(g,x,fx,base-1,p.b,12,3.8);
      dot(g,fx,base-1,5,p.b,p.bg,1.5);
      rect(g,x+6,y+w*.41,w-12,w*.18,'#09252deb');
      txt(g,'先猜占几格',x+w/2,y+w/2,n?23:25,p.ink,center,600);
    }else if(measured>1e-4){
      dashedBox(g,x,base-measured,measured,measured,p.b);
    }else dot(g,x,base,4.5,p.b,p.bg,1.5);
    const note=D===10?'整图占基准 1%':'整图为基准 100%';
    txt(g,note,x+w/2,n?596:96,n?21:22,p.soft,center);
    if(!n){
      txt(g,s.shown?'净能流占基准':'按行波先预测',x+w/2,404,23,p.ink,center,600);
      txt(g,s.shown?readRatio(a.net):'等待核对',x+w/2,441,s.shown?32:23,p.a,center,600);
    }
  }
  function radioImage(g,s,w,h,n,p){
    const a=radio(s),b=radioFrame(n),pad=n?23:32;
    txt(g,'900 MHz  ·  空气',pad,34,n?23:26,p.ink,'left',600);
    txt(g,s.echo?'回波幅值比  '+s.echo+'%':'样片前后  ·  行波',w-pad,34,n?22:24,p.a,right,600);
    line(g,pad,63,w-pad,63,p.grid,1.6);
    Ewave(g,s,a,b,n,p);
    powerArea(g,s,a,b,n,p);
    const unit=s.peak?'峰值':'有效值',R=fixed(a.scale,3)+' V/m',v=a.scale*a.er,test=fixed(v,v>0&&v<.01?5:3)+' V/m';
    if(n){
      line(g,pad,352,w-pad,352,p.grid,1.5);
      const x=251;
      txt(g,'参考'+unit,x,389,21,p.soft);num(g,R,w-pad,389,22,p.ink,right);
      txt(g,'测点'+unit,x,434,21,p.soft);num(g,test,w-pad,434,22,p.ink,right);
      line(g,x,461,w-pad,461,p.grid,1.4);
      txt(g,s.shown?'按行波估计':'电场读数比',x,492,21,p.b);
      txt(g,readRatio(s.shown?a.guess:a.er),w-pad,492,22,p.b,right,600);
      txt(g,'净能流占基准',x,538,21,p.ink);
      txt(g,s.shown?readRatio(a.net):'等待核对',w-pad,579,s.shown?34:24,p.a,right,600);
    }else{
      line(g,614,81,614,462,p.grid,1.6);
      line(g,pad,472,w-pad,472,p.grid,1.6);
      for(const [x,k,v,c] of [[32,'参考'+unit,R,p.ink],[339,'测点'+unit,test,p.ink],
        [644,s.shown?'按行波估计':'电场读数比',readRatio(s.shown?a.guess:a.er),p.b]]){
        txt(g,k,x,516,21,p.soft);
        txt(g,v,x+273,516,24,c,right,600);
      }
    }
  }
  function resetZoom(s){
    if(s.origin>.1000001||!s.shown)s.zoom=1;
  }
  instrument(waveP,['power','echo','constants'],{
    code:'W5',sec:'2.1',anchor:'2.1.3',targets:['2.1.3'],title:'电场降到一成，能流还剩多少',short:'样片前后',kind:'场强测量',
    intro:'用同一个探头比较样片前后的电场，先在百格图上估计平均能流。换成回波对照后，拖动探头检查单点读数能否代表净通量。',
    question:'900 MHz 正入射，样片前后接收区都为空气中的平面行波。有效值由 1.0 降为 0.10 V/m，测点平均功率密度还剩几成？',
    steps:['选“题中读数”，先比较有效值，再点“核对平均能流”。',
      '选“改读峰值”，看场强和平均功率密度各怎样变化。',
      '换“等幅回波”，从原点拖到四分之一波长，再看净能流。'],
    transfer:'原点同样读到 0.10 V/m。若回波有效值为正向波的四分之一，原点的净能流还能按单向行波计算吗？',
    answer:'两波在原点同相，正向波和回波的电场有效值分别为 0.08 与 0.02 V/m。相对参考行波，净通量比为 0.08²−0.02² = 0.006，即 0.60%。',
    theory:[
      ['固定测量条件','比较 900 MHz 的单色正入射。参考行波的电场有效值为 1.0 V/m。若要推广到别的频率或方向，需逐组改变频率或角度，保持极化、测点和入射量可比，每组都测空白与样片。'],
      ['有效值和峰值','单向正弦行波中，电场峰值是有效值的 √2 倍。平均功率密度为 E有效²/Z，也等于 E峰²/(2Z)。空气的波阻抗取 Z ≈ 376.73 Ω，波长约 33.31 cm。'],
      ['比较两种能流','设正向与反向波有效值为 A、B，两波电场在原点同相。磁场方向相反，周期平均净通量为 (A²−B²)/Z。原点电场读数是 A+B，磁场有效值是 (A−B)/Z。'],
      ['读面积图','把 A+B 和 A−B 各除以参考场强，得到绿色矩形的两边，面积表示净通量比。黄虚线正方形则用当地电场读数比直接平方。正向波与回波等幅时，矩形高度降到零。'],
      ['移动探头','设 k = 2π/λ，位置 x 的电场有效值平方为 A²+B²+2AB cos(2kx)。拖动探头能改变当地读数，穿过不同截面的平均净通量相同。']
    ],
    limit:'只比较电磁场与能流。使用同极化、一维无损空气模型。回波模式为独立反例，改变回波比例时会重设正向波以保持原点读数。波形按周期慢放。同轴对照将两组行波的初相对齐，仅比较振幅。只看测量组或存在回波时，纵轴随原点场强调节。题给数据仅代表指定频率、方向与测点。',
    initial:radioState(),
    presets:[preset('题中读数',radioState()),preset('改读峰值',radioState(.1,0,0,1,1)),
      preset('四分之一回波',radioState(.1,25,0,0,1,10)),preset('等幅回波',radioState(.1,100,0,0,1,10)),
      preset('场强减半',radioState(.5,0,0,0,1))],
    controls:[
      button(s=>s.shown?'收起平均能流':'核对平均能流',s=>{s.shown=1-s.shown;resetZoom(s);}),
      choice('peak','仪表读数',[[0,'有效值'],[1,'峰值']]),
      choice('scope','行波显示',[[0,'同轴对照'],[1,'只看测量组']],{show:s=>s.echo===0}),
      range('origin','测量组原点有效值',.01,1,.01,'V/m',2),
      range('echo','回波与正向波幅值比',0,100,5,'%',0),
      range('probe','探头位置 x/λ',-.5,.5,.005,'',3),
      choice('zoom','面积图的总量程',[[1,'参考量的 100%'],[10,'参考量的 1%']],{show:s=>s.shown&&s.origin<=.1000001})
    ],
    change(s,key){resetZoom(s);if(key==='running'&&s.running&&s.cycles>=2)s.cycles=0;},
    tick(s,dt){if(!s.running)return;s.cycles=Math.min(2,s.cycles+dt/3);if(s.cycles>=2)s.running=false;},
    pointer(s,{x,y,n}){
      const b=radioFrame(n);
      if(x>=b.left-16&&x<=b.right+16&&y>=b.top-17&&y<=b.bottom+37)
        s.probe=round(Math.round(200*clip((x-b.left)/(b.right-b.left)))/200-.5,3);
    },
    draw:radioImage,
    read(s){
      const a=radio(s),mode=s.peak?'峰值':'有效值';
      const meter=v=>fixed(v*a.scale,4)+' V/m';
      const row=(label,v,h,p)=>[label,fixed(v,5),fixed(v*Math.SQRT2,5),fixed(h*1000,5),fixed(p,5)];
      let status=!s.shown?'百格图的整幅面积代表参考行波。先猜当前平均能流能占几格，再核对。':
        s.echo===100?'等幅回波使平均净通量为零。移动探头可找到电场很强或很弱的位置。':
        s.echo?'绿面积给出净通量比。黄虚线用当地电场按行波估计，拖动探头看二者何时分开。':
        '单向行波中，电场读数比为 '+readRatio(a.er)+'。绿色面积占参考能流的 '+readRatio(a.net)+'。切换峰值与有效值再核对。';
      if(s.peak)status+=' 当前表头显示峰值，换算功率时须先除以 √2 得有效值。';
      return {stats:[['参考'+mode,meter(1)],['测点'+mode,meter(a.er)],['测点净通量',s.shown?fixed(a.power,4)+' μW/m²':'待核对'],
        ['占参考能流',s.shown?readRatio(a.net):'待核对']],status,
        note:'原点 x = 0。'+(s.echo===0&&s.scope===0?'绿线与虚线分别是两次测量的瞬时电场。两次波形按同相对齐，各自读数。':'绿线表示测量组的瞬时电场，浅色虚线标峰值包络。')+(s.zoom===10?'面积图已局部放大，整图仅代表参考能流的 1%。':'面积图每格代表参考能流的 1%。'),
        extra:s.shown?[['测量条件','E 有效值 (V/m)','E 峰值 (V/m)','H 有效值 (mA/m)','平均净通量 (μW/m²)'],
          row('参考行波',1,1/zAir,power0),row('正向波',a.A,a.A/zAir,power0*a.A*a.A),
          row('回波',a.B,a.B/zAir,-power0*a.B*a.B),row('测点合场',a.er,a.hy,a.power)]:undefined};
    },
    snapshot(s){
      const a=radio(s);return {'频率 (MHz)':900,'空气波阻抗 (Ω)':round(zAir,8),'波长 (cm)':round(lambda*100,8),
        '仪表':s.peak?'峰值':'有效值','波形':s.echo?'合场与包络':s.scope?'只看测量组':'同轴对照','参考有效值 (V/m)':1,'测量组原点有效值 (V/m)':s.origin,'回波幅值比':s.echo/100,
        '正向波有效值 (V/m)':round(a.A,9),'回波有效值 (V/m)':round(a.B,9),'探头位置 (λ)':s.probe,'探头位置 (cm)':round(a.u,8),
        '电场有效值 (V/m)':round(a.er,9),'电场峰值 (V/m)':round(a.er*Math.SQRT2,9),
        '慢放周期数':round(s.cycles,7),'瞬时电场 (V/m)':round(a.ex,9),'磁场有效值 (mA/m)':round(a.hy*1000,9),
        '参考能流 (μW/m²)':s.shown?round(power0,8):'','净能流 (μW/m²)':s.shown?round(a.power,8):'',
        '净通量比':s.shown?round(a.net,10):'','按行波估计的比值':s.shown?round(a.guess,10):'','面积图满度 (%)':s.zoom===10?1:100};
    }
  });


  // B4. Discrete, point-like observations of blackbody spectral exitance M_lambda.
  // The sampler and the continuous peak locator are intentionally independent.
  const bbP={bg:'#f8f5ec',ink:'#132d36',a:'#086581',b:'#a3441d',c:'#794565',soft:'#536770',grid:'#c1cdc9',mute:'#ede6d8'};
  const BBedge=.5,BBend=3,wien=2897.771955;
  const bbState=(temp=1500,lo=1,gap=.01,trace=0)=>({temp,lo,gap,trace,scan:1,running:false});
  function exitance(u,T){
    const l=u*1e-6;
    // W m^-3 -> kW m^-2 (micrometre)^-1
    return tau*C.h*C.c*C.c*1e-9/(l**5*Math.expm1(C.h*C.c/(l*C.k*T)));
  }
  function thermometer(s){
    const M=u=>exitance(u,s.temp),top=wien/s.temp,peak=M(top),M1=M(1);
    // The extra band is deliberately constructed, not a historical radiation law.
    const bump=u=>u>BBedge&&u<1 ? .25*M1*Math.sin(tau*(u-BBedge))**2:0;
    const alt=u=>M(u)+bump(u);
    const N=Math.floor((BBend-s.lo+1e-8)/s.gap),last=Math.floor(s.scan*N+1e-9);
    const u=i=>round(s.lo+i*s.gap,2);
    let best=0,high=-1,split=0,sep=0;
    const data=[];
    for(let i=0;i<=last;i++){
      const lam=u(i),m=M(lam),delta=bump(lam);
      data.push({lam,m,delta});
      if(m>high){high=m;best=i;}
      if(delta>sep){sep=delta;split=i;}
    }
    const mid=data[best].lam,done=last===N,left=best>0,right=best<last;
    const bound=!left?'缺左邻点':!right?'缺右邻点':'双侧均低';
    const at75=data.find(d=>d.lam===.75);
    const max=1.075*(peak+(s.trace===2 ? .25*M1 : 0)),order=10**Math.floor(Math.log10(max/4))/4;
    const ceiling=4*Math.ceil(max/(4*order))*order;
    return {M,bump,alt,top,peak,inside:top>=s.lo&&top<=BBend,N,last,u,best,high,data,mid,sep,split,
      done,left,right,bound,at75,ceiling};
  }
  const bbFrame=n=>n?{l:78,r:532,t:129,b:298}:{l:95,r:552,t:142,b:388};
  function spectrumGraph(g,s,a,n,p){
    const {l,r,t,b}=bbFrame(n),x=u=>l+(r-l)*(u-BBedge)/(BBend-BBedge),y=v=>b-(b-t)*v/a.ceiling;
    const edge=x(s.lo),last=x(a.data[a.last].lam),ys=n?92:97;
    txt(g,'Mλ  /  [kW/(m²·μm)]',n?21:30,ys,n?21:22,p.ink,'left',600);
    const m=n?296:322;
    line(g,m-31,ys,m-9,ys,p.a,3);
    dot(g,m-20,ys,4.5,p.a);
    txt(g,'采样',m,ys,21,p.a);
    if(s.trace){
      line(g,m+64,ys,m+88,ys,p.b,3,[5,5]);
      txt(g,'理论',m+96,ys,21,p.b);
    }
    if(s.trace===2){
      line(g,m+160,ys,m+184,ys,p.c,3,[10,4,2,4]);
      txt(g,'候选',m+192,ys,21,p.c);
    }
    if(edge>l){
      rect(g,l,t,edge-l,b-t,p.mute);
      inside(g,l,t,edge-l,b-t,()=>hatch(g,l,t,edge-l,b-t,'#dcd1bf',12,1,1.25));
    }
    for(let i=0;i<=4;i++){
      const v=a.ceiling*i/4,yy=y(v);
      line(g,l,yy,r,yy,i?p.grid:'#74848b',i?1.3:1.8);
      num(g,nice(v,1),l-10,yy,21,p.soft,right,500);
    }
    for(let i=1;i<=6;i++){
      const u=.5*i,xx=x(u);
      line(g,xx,t,xx,b,p.grid,1,[3,6]);
      line(g,xx,b,xx,b+6,p.soft,1.6);
      num(g,fixed(u,1),xx,b+25,21,p.soft,center,500);
    }
    if(edge-l>=64&&!s.trace)txt(g,'窗外',(edge+l)/2,(t+b)*.5,21,p.soft,center,600);
    if(s.trace){
      curve(g,260,z=>{const u=mix(BBedge,BBend,z);return [x(u),y(a.M(u))];},p.b,2.8,[6,5]);
      if(s.trace===2)
        curve(g,120,z=>{const u=mix(BBedge,1,z);return [x(u),y(a.alt(u))];},p.c,3.4,[11,4,2,4]);
      const c=x(a.top);
      line(g,c,t-3,c,b,p.b,1.7,[5,5]);
      polygon(g,[[c-7,t-10],[c,t],[c+7,t-10]],p.b);
    }
    // Only the observed interval has an under-curve wash. The thin connecting
    // segments are a reading aid. Every computed sample is drawn as a point.
    if(a.last){
      const path=a.data.map(d=>[x(d.lam),y(d.m)]);
      polygon(g,[[edge,b],...path,[last,b]],grad(g,l,t,l,b,[[0,ink(p.a,.18)],[1,ink(p.a,.025)]]));
      polygon(g,path,null,p.a,s.gap===.01?2.6:1.9,false);
    }
    for(const d of a.data)dot(g,x(d.lam),y(d.m),s.gap===.01?1.7:s.gap===.05?3.2:5,p.a);
    if(!a.done){
      line(g,last,t,last,b,p.a,1.7,[3,5]);
      dot(g,last,y(a.data[a.last].m),5,p.bg,p.a,2);
    }
    line(g,edge,t-4,edge,b,p.ink,2.1);
    line(g,edge,b-1,edge,b+4,p.ink,3.2);
    handle(g,edge,b,p.ink,p,8.4);
    const q=x(a.mid),v=y(a.high);
    dot(g,q,v,8.8,p.bg,p.a,2.8);
    dot(g,q,v,4.5,p.a);
    if(!n)txt(g,'波长 λ  /  μm',(l+r)/2,453,23,p.ink,center);
  }
  function spectrumDetail(g,s,a,n,p){
    const xp=n?[106,280,454]:[650,768,886];
    const t=n?406:172,b=n?455:294,header=n?365:97,label=n?482:323,value=n?517:367;
    const neighbors=[a.best-1,a.best,a.best+1].map(i=>a.data[i]);
    const bottom=Math.min(...neighbors.filter(Boolean).map(o=>o.m));
    const width=Math.max(a.high-bottom,a.high*1e-12),scale=m=>t+(b-t)*(a.high-m)/width;
    if(n){
      line(g,22,344,538,344,p.grid,1.5);
      txt(g,'波长 λ  /  μm',21,header,21,p.soft);
      txt(g,'邻点纵差放大  ·  最高为 100%',538,header,21,p.ink,right,600);
    }else{
      line(g,588,85,588,463,p.grid,1.5);
      txt(g,'邻点纵差放大',xp[1],header,24,p.ink,center,600);
      txt(g,'最高读数为 100%',xp[1],133,21,p.soft,center);
    }
    line(g,xp[0]-33,t,xp[2]+33,t,p.grid,1.5,[4,4]);
    for(let j=0;j<3;j++){
      const d=neighbors[j],x=xp[j],isMiddle=j===1,q=a.u(a.best+j-1),c=isMiddle?p.a:p.soft;
      if(d){
        const yy=scale(d.m);
        if(!isMiddle)line(g,x,yy,xp[1],t,p.a,2.6);
        line(g,x,yy+9,x,b+3,p.grid,1.4,[2,4]);
        if(!isMiddle)dot(g,x,yy,6,p.bg,p.a,2.4);
      }else{
        const y=(t+b)/2;
        const outside=q<s.lo-1e-8||q>BBend+1e-8;
        rect(g,x-41,t-1,82,b-t+2,p.mute);
        inside(g,x-41,t-1,82,b-t+2,()=>hatch(g,x-41,t-1,82,b-t+2,'#d9cdbb',10,1,1.2));
        txt(g,outside?'窗外':'待扫',x,y,22,p.b,center,600);
      }
      num(g,fixed(q,2),x,label,isMiddle?24:22,c,center,isMiddle?600:500);
      txt(g,d?(isMiddle?'100%':pct(d.m/a.high,d.m/a.high>.99999949?5:4)):'—',x,value,isMiddle?24:21,c,center,isMiddle?600:500);
    }
    dot(g,xp[1],t,9,p.bg,p.a,2.6);dot(g,xp[1],t,4.6,p.a);
    if(!n){
      line(g,612,402,924,402,p.grid,1.5);
      txt(g,'步距 '+fixed(s.gap,2)+' μm',613,438,21,p.soft);
      txt(g,a.done?a.bound:'扫描中',924,438,22,a.left&&a.right?p.a:p.b,right,600);
    }
  }
  function spectrumImage(g,s,w,h,n,p){
    const a=thermometer(s),pad=n?22:30;
    txt(g,'黑体  ·  '+s.temp+' K',pad,34,n?23:26,p.ink,'left',600);
    txt(g,'拖动下限  '+fixed(s.lo,2)+' μm',w-pad,34,n?22:24,p.a,right,600);
    line(g,pad,63,w-pad,63,p.grid,1.5);
    spectrumGraph(g,s,a,n,p);
    spectrumDetail(g,s,a,n,p);
    line(g,pad,h-76,w-pad,h-76,p.grid,1.5);
    const left=(a.done?'最高点  ':'已扫至  ')+fixed(a.done?a.mid:a.data[a.last].lam,2)+' μm';
    const note=s.trace?'理论峰  '+fixed(a.top,3)+' μm':!n?'最高点波长 × T  =  '+nice(a.mid*s.temp,2)+' μm·K':a.done?a.bound:'扫描中';
    txt(g,left,pad,h-38,n?23:26,p.a,'left',600);
    txt(g,note,w-pad,h-38,n?23:25,s.trace||n&&!a.left?p.b:p.soft,right,600);
  }


  function bbRead(s){
    const a=thermometer(s),f=u=>fixed(u,2)+' μm';
    let status=!a.done?'从下限向长波端扫描，当前最高读数只在已扫过的点中比较。':
      a.left?'最高点的两个相邻读数都较低。改变步距，检验最高点的波长能否保持。':
      '第一格的读数最高，左侧没有采样。先向短波端放宽下限，再判断是否看到了峰顶。';
    if(s.trace)status+=' 理论峰'+(a.inside?'落在探测窗内。':'落在下限以外。');
    if(s.trace&&a.done&&a.inside&&!a.left)status+=s.gap>.01?' 缩小步距，找出第一格与第二格之间漏掉的峰。':' 将下限再向左移一格，检查最高点的两侧。';
    if(s.trace===2)status+=' '+(!a.sep?'目前的样点还不能区分两条曲线。向短波端取样试试。':
      '已测点中两条曲线在 '+f(a.data[a.split].lam)+' 相差最大，差值为 '+nice(a.sep,4)+' kW/(m²·μm)。');
    const rows=[['样点','λ (μm)','模拟 Mλ','相对高度']];
    if(s.trace===2)rows[0].push('理论 Mλ','候选 Mλ');
    const append=(label,u,d)=>{
      const row=[label,fixed(u,2),d?fixed(d.m,5):u<s.lo||u>BBend?'窗外':'未采样',d?pct(d.m/a.high,5):'—'];
      if(s.trace===2)row.push(fixed(a.M(u),5),fixed(a.alt(u),5));
      rows.push(row);
    };
    for(const j of [-1,0,1])append(['左邻','最高','右邻'][j+1],a.u(a.best+j),a.data[a.best+j]);
    if(s.trace===2&&!rows.slice(1).some(r=>r[1]==='0.75'))append('对照',.75,a.at75);
    return {
      stats:[['采样最高点',f(a.mid)],['波长读数 × 温度',nice(a.mid*s.temp,2)+' μm·K'],
        ['已采样点数',String(a.last+1)],['理论峰位',s.trace?fixed(a.top,4)+' μm':'待核对']],
      status,
      note:'横轴为波长，斜纹区在窗外。实心点是模拟读数，细线帮助辨认顺序。邻点图只放大相对差异。表中 Mλ 单位为 kW/(m²·μm)。'+
        (s.trace===2?'候选在 1.00 μm 及以上与理论谱重合，短波端另加一段自拟信号。':''),
      extra:rows
    };
  }
  function bbReset(s){s.running=false;s.scan=1;}
  instrument(bbP,['planck','constants'],{
    code:'B4',sec:'4.1',anchor:'4.1.2',targets:['4.1.2','4.1.1'],title:'探测窗会把谱峰挡住吗',short:'光谱仪下限',kind:'光谱采样',
    intro:'把模拟光谱仪的下限设在 1.00 μm。升温后先比较最高读数和它左右的邻点，再把探测窗向短波端放宽。',
    question:'由 1500 K 升到 3000 K 后，按单位波长记录的黑体谱峰移到了哪里？从 1.00 μm 起测，第一格读数最高就能报出峰位吗？',
    steps:['选“1500 K”，记下最高点的波长，再比较左右两点。',
      '换“3000 K”，先判断缺了哪个邻点，再选“核对理论峰”。',
      '向左拖下限到 0.50 μm，比较最高点与理论峰位。'],
    transfer:'选择“粗步距”，下限已到 0.90 μm，第一格仍然最高。怎样区分峰在窗外，还是采样太稀？',
    answer:'保持下限和温度不变，将步距从 0.20 减至 0.01 μm。最高点从 0.90 移到 0.97 μm，左右两点都低。理论峰约 0.966 μm，原先已在窗内，粗采样漏掉了峰顶。',
    theory:[
      ['先看量纲','Mλ 表示黑体单位面积、单位时间、单位波长间隔向半球发出的能量。按单位波长取谱，峰位满足 λ峰 T ≈ 2897.772 μm·K。换成单位频率取谱需要重新找峰。'],
      ['计算模拟读数','在 λ 处计算 Mλ = 2πhc²/{λ⁵[exp(hc/(λkT))−1]}。λ 先换成米，结果以 W/m³ 计，乘 10⁻⁹ 得 kW/(m²·μm)。采样点从下限开始，按等步距取到不超过 3.00 μm 的最后一点。'],
      ['找峰要看两侧','实心点中的最高点由逐点比较得到。只有一边的邻点时，很难看出峰是否落在窗内。若两侧都有较低读数，可以缩小步距进一步定位。局部图按相邻三点的最大差值放大。'],
      ['安排下一次测量','选“两条曲线”，给理论谱另加一段假想信号。两条曲线在 1.00 μm 及以上完全重合。在 0.50 至 1.00 μm，附加量为 Mλ(1 μm) × sin²[2π(λ/μm−0.5)]/4。在哪里取样，辨别力最大？']
    ],
    limit:'模拟黑体、点采样、无噪声。整幅谱图的纵轴随温度和对照模式调整，邻点图只比较相对高度。候选曲线用于讨论检验范围，属自拟数学例子，不代表历史公式或另一种黑体定律。实际探测器还受带宽、响应和噪声限制。',
    initial:bbState(),
    presets:[preset('1500 K',bbState()),preset('3000 K',bbState(3000)),
      preset('放宽下限',bbState(3000,.5,.01,1)),preset('粗步距',bbState(3000,.9,.2)),
      preset('两条曲线',bbState(3000,1,.01,2))],
    controls:[
      range('temp','温度',1250,4000,50,'K'),
      range('lo','探测窗下限',BBedge,2,.01,'μm',2),
      choice('gap','采样步距',[[.01,'0.01 μm'],[.05,'0.05 μm'],[.2,'0.20 μm']]),
      choice('trace','曲线对照',[[0,'只看采样'],[1,'核对理论峰'],[2,'两条曲线']]),
      button('直接扫完',bbReset,{show:s=>s.scan<1})
    ],
    change(s,key){
      if(key==='running'&&s.running&&s.scan>=1)s.scan=0;
      if(['temp','lo','gap'].includes(key))bbReset(s);
    },
    tick(s,dt){if(!s.running)return;s.scan=Math.min(1,s.scan+dt/4);if(s.scan>=1)s.running=false;},
    pointer(s,{x,y,n}){
      const {l,r,t,b}=bbFrame(n);
      if(x<l-18||x>r+12||y<t-16||y>b+32)return;
      s.lo=round(clip(BBedge+(BBend-BBedge)*(x-l)/(r-l),BBedge,2),2);bbReset(s);
    },
    draw:spectrumImage,read:bbRead,
    snapshot(s){
      const a=thermometer(s),side=i=>a.data[i]?round(a.data[i].m,7):'';
      return {'温度 (K)':s.temp,'下限 (μm)':s.lo,'上限 (μm)':BBend,'步距 (μm)':s.gap,'已采样点数':a.last+1,
        '扫描完成':a.done?'是':'否','最后采样波长 (μm)':a.data[a.last].lam,'已扫最高点 (μm)':a.mid,'波长乘温度 (μm·K)':round(a.mid*s.temp,4),
        '左邻 (kW/(m²·μm))':side(a.best-1),'最高 (kW/(m²·μm))':side(a.best),'右邻 (kW/(m²·μm))':side(a.best+1),
        '邻点判断':a.done?a.bound:'扫描中','理论峰 (μm)':s.trace?round(a.top,9):'','理论峰在窗内':s.trace?a.inside?'是':'否':'',
        '对照模式':['只看采样','核对理论峰','两条曲线'][s.trace],
        '候选差最大样点 (μm)':s.trace===2&&a.sep?a.data[a.split].lam:'',
        '两曲线最大采样差 (kW/(m²·μm))':s.trace===2?round(a.sep,7):''};
    }
  });


  // P6. Deliberately non-unique two-trace inverse problem. Up to +0.20 V,
  // models 0 and 1 give identical data on BOTH channels at every voltage.
  const tubeP={bg:'#151f33',ink:'#f7f6f0',a:'#73e5d0',b:'#ffc579',soft:'#bdcede',grid:'#394e66'};
  const vMin=-1.6,vMax=3.2;
  const pairState=(model=0,volts=.2,du=0,cover=.2)=>({model,volts,du,cover,carry:0,running:false});
  const modeNames=['同频变光强','改变收集条件','改变入射频率'];
  const vmax=s=>round(vMax-s.du,2),voltage=v=>signed(v,2)+' V';
  const rate=i=>i*1e-6/C.q;
  function phototube(s){
    const future=round(s.volts+s.du,2);
    function channel(sat,stop,knee){
      const current=v=>sat*clip((v+stop)/(knee+stop));
      const now=current(s.volts),again=current(future),add=again-now;
      const flat=s.du>0&&s.volts>=0&&now>0&&Math.abs(add)<1e-9;
      const label=!s.du?'待复测':flat?'已饱和':again<1e-10?'零电流':'仍上升';
      // A zero at only one voltage does not locate the onset of the cutoff.
      const known=s.cover> -stop+1e-8;
      return {sat,stop,knee,current,now,again,add,flat,label,known};
    }
    const A=s.model===1?channel(6,.8,2.2):channel(2,.8,.2);
    const B=s.model===2?channel(2,1.2,.2):channel(6,.8,.2);
    const fit=A.flat&&B.flat,ratio=A.now>1e-10?B.now/A.now:null;
    return {A,B,fit,ratio,future};
  }
  function pairAdjust(s,stop=true){
    s.volts=round(clip(Math.round(s.volts*20)/20,vMin,vmax(s)),2);
    s.cover=round(clip(Math.max(s.cover,s.volts+s.du),vMin,vMax),2);
    if(stop){s.running=false;s.carry=0;}
  }
  const pairFrame=n=>n?{l:54,r:524,t:124,b:296}:{l:72,r:576,t:142,b:386};
  function plotPair(g,s,a,n,p){
    const {l,r,t,b}=pairFrame(n),w=r-l,h=b-t;
    const X=v=>l+(v-vMin)*w/(vMax-vMin),Y=i=>b-i*h/6.8;
    const legend=n?90:100;
    txt(g,'光电流 I  /  μA',n?21:30,legend,n?22:24,p.ink,'left',600);
    const mark=n?273:302;
    line(g,mark-60,legend,mark-14,legend,p.a,3.4);
    dot(g,mark-37,legend,5.6,p.bg,p.a,2.5);txt(g,'甲 · 实线',mark,legend,21,p.a);
    line(g,mark+102,legend,mark+148,legend,p.b,3.4,[7,5]);
    diamond(g,mark+125,legend,6.5,p.bg,p.b,2.1);txt(g,'乙 · 虚线',mark+162,legend,21,p.b);
    const veil=X(s.cover);
    if(veil<r){
      rect(g,veil,t,r-veil,h,'#1c2b43');
      inside(g,veil,t,r-veil,h,()=>hatch(g,veil,t,r-veil,h,'#273953',14,1,1.45));
    }
    for(let j=0;j<=6;j+=2){
      const y=Y(j);
      line(g,l,y,r,y,j?p.grid:'#8ea3bb',j?1.2:1.7);
      num(g,j,l-12,y,22,p.soft,right,500);
    }
    for(let j=-2;j<=4;j++){
      const v=j*.8,x=X(v);
      line(g,x,t,x,b,j?p.grid:'#95a9bd',j?1.25:1.8,j?[3,5]:null);
      line(g,x,b+1,x,b+6,p.soft,1.5);
      num(g,j?fixed(v,1):'0',x,b+26,21,p.soft,center,500);
    }
    if(r-veil>137){
      const cx=(r+veil)/2,cy=(t+b)/2;
      const label=r-veil>215?'向右拖动，继续测':'升压再测';
      txt(g,label,cx,cy-15,n?21:22,p.soft,center,600);
      arrow(g,cx-41,cy+18,cx+41,cy+18,p.soft,2.2,9);
    }
    const VA=X(s.volts),VB=X(a.future);
    if(s.du)rect(g,VA,t,VB-VA,h,ink(p.ink,.075));
    function trace(row,c,dash){
      // Exact breakpoints; no interpolation of an unobserved tail.
      const vertices=[vMin,-row.stop,row.knee].filter(u=>u<s.cover).concat(s.cover);
      g.beginPath();g.moveTo(X(vertices[0]),Y(row.current(vertices[0])));
      for(let i=1;i<vertices.length;i++)g.lineTo(X(vertices[i]),Y(row.current(vertices[i])));
      fillStroke(g,null,c,dash?3.5:4,dash?[9,7]:null);
    }
    trace(a.A,p.a,false);trace(a.B,p.b,true);
    const tags=[a.A,a.B].filter(v=>v.known).map(v=>v.stop);
    for(const v of new Set(tags)){
      const x=X(-v);
      polygon(g,[[x-5,b+8],[x,b+1],[x+5,b+8]],p.soft);
    }
    function cursor(v,second){
      const x=X(v),A=Y(a.A.current(v)),B=Y(a.B.current(v));
      line(g,x,t-3,x,b+5,second?p.soft:p.ink,second?1.9:2.4,second?[3,5]:null);
      const gap=Math.abs(A-B),same=gap<1e-6,rad=clip(gap*.45-1,2.8,7.7);
      dot(g,x,A,same?8.1:rad,p.bg,p.a,same||rad>6?2.6:1.9);
      diamond(g,x,B,same?4.4:rad+.3,same?p.b:p.bg,p.b,same||rad<6?1.7:2.4);
      if(!second)line(g,x-5.5,t-4,x+5.5,t-4,p.ink,3.4);
    }
    if(s.du)cursor(a.future,true);cursor(s.volts,false);
    if(n){
      txt(g,'U  /  V',522,356,21,p.soft,right);
      txt(g,'收集极相对阴极电压',22,356,21,p.soft);
    }else{
      txt(g,'收集极相对阴极电压  U  /  V',(l+r)/2,453,22,p.soft,center);
    }
  }
  function tablePair(g,s,a,n,p){
    const l=n?22:628,r=n?538:930,x=n?[276,457]:[789,891];
    const title=n?396:102,v1=n?430:164,v2=n?469:219,delta=n?505:273;
    if(n)line(g,l,377,r,377,p.grid,1.5);
    else line(g,600,82,600,465,p.grid,1.5);
    txt(g,'I  /  μA',l,title,22,p.soft);
    txt(g,'甲',x[0],title,23,p.a,center,600);
    txt(g,'乙',x[1],title,23,p.b,center,600);
    if(!n)line(g,l,128,r,128,p.grid,1.6);
    txt(g,voltage(s.volts),l,v1,22,p.ink,'left',600);
    txt(g,s.du?voltage(a.future):'升压复测',l,v2,22,p.soft);
    txt(g,'电流增量',l,delta,21,p.soft);
    if(n){
      txt(g,'遏止电压大小',l,541,21,p.soft);
      for(const [j,row] of [a.A,a.B].entries())txt(g,row.known?fixed(row.stop,2)+' V':'—',x[j],541,22,p.ink,center);
    }
    for(const [j,row] of [a.A,a.B].entries()){
      const col=j?p.b:p.a;
      num(g,fixed(row.now,2),x[j],v1,32,col,center,600);
      num(g,s.du?fixed(row.again,2):'—',x[j],v2,25,col,center,500);
      num(g,s.du?signed(row.add,2):'—',x[j],delta,23,p.ink,center,500);
    }
    if(!n){
      line(g,l,307,r,307,p.grid,1.5);
      txt(g,'判据',l,342,22,p.soft);
      txt(g,a.A.label,x[0],342,22,p.a,center,600);
      txt(g,a.B.label,x[1],342,22,p.b,center,600);
      line(g,l,377,r,377,p.grid,1.5);
      txt(g,'遏止电压大小  /  V',l,407,21,p.soft);
      for(const [j,row] of [a.A,a.B].entries()){
        const xx=j?846:681;
        txt(g,j?'乙':'甲',xx-52,447,21,j?p.b:p.a);
        num(g,row.known?fixed(row.stop,2):'—',xx+15,447,26,p.ink,center);
      }
    }
  }
  function tubeImage(g,s,w,h,n,p){
    const a=phototube(s),pad=n?22:30;
    txt(g,modeNames[s.model],pad,34,n?23:26,p.ink,'left',600);
    txt(g,s.du?'U   '+signed(s.volts,2)+' → '+voltage(a.future):'U   '+voltage(s.volts),
      w-pad,34,n?22:24,p.ink,right,600);
    line(g,pad,63,w-pad,63,p.grid,1.5);
    plotPair(g,s,a,n,p);tablePair(g,s,a,n,p);
    const footer=n?591:518;
    line(g,pad,n?563:483,w-pad,n?563:483,p.grid,1.5);
    if(n){
      txt(g,'甲  '+a.A.label,pad,footer,22,p.a,'left',600);
      txt(g,'乙  '+a.B.label,175,footer,22,p.b,'left',600);
      txt(g,a.ratio===null?'比值未定':'乙/甲  '+nice(a.ratio,2),w-pad,footer,23,p.ink,right,600);
    }else{
      const msg=!s.du?'再升一点电压，两组读数会变吗？':a.fit?'两组都已进入正向平台':
        a.A.again===0&&a.B.again===0?'零电流段不能用来确认饱和':'还有电流在变，继续升压';
      txt(g,msg,pad,footer,24,p.ink,'left',600);
      const result=a.ratio===null?'甲为零，无法取比值':(a.fit?'电子发射率比':'当前电流比')+'  乙/甲 = '+nice(a.ratio,3);
      txt(g,result,w-pad,footer,24,a.fit?p.a:p.soft,right,600);
    }
  }


  function tubeRead(s){
    const a=phototube(s),v=voltage(s.volts);
    let status;
    if(!s.du)status='在 '+v+' 比较两次读数。选“再升 0.20 V”，检查两条曲线是否都进入平坦段。';
    else if(a.fit)status='正向升压后两组非零读数都不再增加。按本模型，两组均已饱和收集，乙每秒发射的电子数是甲的 '+nice(a.ratio,3)+' 倍。';
    else if(a.A.again===0&&a.B.again===0)status='两个测点都在零电流段。反向电压挡住了电子，继续向右测到正电压，再找非零平台。';
    else status='升到 '+voltage(a.future)+'，甲'+(a.A.flat?'已到平台':a.A.label==='零电流'?'仍为零':'仍在增加')+
        '，乙'+(a.B.flat?'已到平台':a.B.label==='零电流'?'仍为零':'仍在增加')+'。此时 I/e 只能给出收集率，继续向右测。';
    if(a.fit&&a.A.known&&a.B.known)status+=s.model===2?' 两条曲线的遏止端不同，最快电子的动能也不同。':
       ' 两组遏止电压大小相同，最快电子动能都为 0.80 eV。';
    const cut=q=>q.known?fixed(q.stop,2):'待扫';
    const row=(tag,q)=>[tag,fixed(q.now,4),s.du?fixed(q.again,4):'—',fixed(rate(q.now)/1e13,5),
      q.flat?fixed(rate(q.now)/1e13,5):'未确认',q.known?fixed(q.stop,2):'未确认'];
    return {stats:[['甲电流',fixed(a.A.now,3)+' μA'],['乙电流',fixed(a.B.now,3)+' μA'],
      ['甲、乙遏止电压大小',a.A.known||a.B.known?cut(a.A)+' / '+cut(a.B)+' V':'待扫'],
      ['电子发射率比 乙/甲',a.fit?nice(a.ratio,3):'待确认']],
      status,
      note:'白实线是当前电压，白虚线标出复测点。斜纹区尚未扫描。表中电流用 μA，电子率用每秒 10¹³ 个，动能用 eV。增量与比值按未舍入读数计算。'+
        (s.model===1?'本组只改收集条件，专门检验另一种解释。':s.model===2?'调节光子通量，使两次发射率相同，再比较遏止端。':'本组保持同一光电管与入射光频率，只调光强。'),
      extra:[['组别','当前 I','复测 I','收集率','发射率','最大动能'],row('甲',a.A),row('乙',a.B)]};
  }
  instrument(tubeP,['photo','tube','lenard','constants'],{
    code:'P6',sec:'4.2',anchor:'4.2.2',targets:['4.2.2'],title:'两条光电流曲线怎样判饱和',short:'升压复测',kind:'对照测量',
    intro:'把甲、乙两次电流扫描叠在同一坐标上。在 +0.20 V 读到 2 和 6 μA 后，再给两组升高相同电压，追查三倍差异从哪里来。',
    question:'同一光电管照同频率的光。若两次饱和电流为 2 和 6 μA，遏止电压大小都为 0.80 V，什么量变为三倍？怎样确认电流已经饱和？',
    steps:['选预设“同频变光强”，读电流，再选“再升 0.20 V”。',
      '换预设“收集反例”，重复升压。两组电流还都保持不变吗？',
      '拖到 +2.40 V，比平台高度，再从负电压一侧读遏止端。'],
    transfer:'只保留 −1.60 到 +0.20 V 的扫描记录，能区分“同频变光强”和“收集反例”吗？在什么电压补测能分开？',
    answer:'这一区间内两种设置的两条曲线完全相同。到 +0.40 V 补测，甲在同频变光强时仍是 2 μA，在收集反例中升到 2.4 μA。继续升到 +2.40 V，后者两组都到 6 μA。',
    theory:[
      ['先看电压方向','横轴 U 为收集极电势减阴极电势。U 为负会阻碍收集。在理想扫描里，从有电流一侧向左找到刚好截止的位置 −U₀。最大初动能为 eU₀。相同的 0.80 V 对应相同的 0.80 eV。'],
      ['再验正向平台','电流 I 除以元电荷 e，给出单位时间收集的电子数。只有确认全部收集，才能用它表示发射率。2、6 μA 分别约为每秒 1.25×10¹³、3.74×10¹³ 个。两者之比为 3。'],
      ['怎样构造反例','用折线模拟收集。U ≤ −U₀ 时电流为零，U ≥ U满 时达到饱和电流 I饱。在两者之间，I = I饱 (U+U₀)/(U满+U₀)。题组的 U满 均取 +0.20 V。反例将甲改为 6 μA、+2.20 V，于是两种设置在 +0.20 V 及其左侧给出相同读数。'],
      ['再看能量对照','同一材料改用不同频率的光，另调光子通量使发射率相同。两组饱和电流都为 2 μA，遏止电压大小分别为 0.80 与 1.20 V。比较两端能把数量和最大动能分开。']
    ],
    limit:'题设及反例均为无噪声教学模型。自拟折线仅用于检验读数，实际光电管的曲线未必呈折线。这里正向两点同为非零且电流不变即可判饱和。真实测量还要连续扫过一段电压，考虑暗电流、分辨率、接触电势和空间电荷。',
    initial:pairState(),
    presets:[preset('同频变光强',pairState()),preset('收集反例',pairState(1)),
      preset('不同平台',pairState(0,2.4,.2,vMax)),preset('相同平台',pairState(1,2.4,.2,vMax)),
      preset('能量对照',pairState(2,.2,.2,vMax)),preset('零电流段',pairState(0,-1.4,.2,vMax))],
    controls:[
      choice('model','两次测量的条件',[[0,'只改光强'],[1,'只改收集'],[2,'改变频率']]),
      range('volts','收集极相对阴极电压',vMin,vmax,.05,'V',2,{format:voltage}),
      choice('du','升压复测',[[0,'单点'],[.2,'再升 0.20 V'],[.4,'再升 0.40 V']]),
      button(s=>s.cover<vMax?'补全两条曲线':'只测到 +0.20 V',s=>{
        if(s.cover<vMax)s.cover=vMax;else Object.assign(s,pairState(s.model));
      }),
      button('移到 +2.40 V',s=>{s.volts=2.4;}),
      button('移到 −0.80 V',s=>{s.volts=-.8;})
    ],
    change(s,key){
      if(key==='running'){
        if(s.running&&s.volts>=vmax(s)-1e-8){
          s.volts=vMin;s.cover=round(vMin+s.du,2);s.carry=0;
        }
      }else pairAdjust(s);
    },
    tick(s,dt){
      if(!s.running)return;
      s.carry+=dt*16;
      const j=Math.floor(s.carry+1e-10);if(!j)return;
      s.carry=Math.max(0,s.carry-j);s.volts+=j*.05;pairAdjust(s,false);
      if(s.volts>=vmax(s)-1e-8){s.running=false;s.carry=0;}
    },
    pointer(s,{x,y,n}){
      const {l,r,t,b}=pairFrame(n);
      if(x<l-16||x>r+16||y<t-14||y>b+35)return;
      s.volts=vMin+(vMax-vMin)*(x-l)/(r-l);pairAdjust(s);
    },
    draw:tubeImage,read:tubeRead,
    snapshot(s){
      const a=phototube(s);
      const out={'对照条件':modeNames[s.model],'已扫上限 (V)':s.cover,'收集电压 (V)':s.volts,
        '复测升压 (V)':s.du,'复测电压 (V)':s.du?a.future:'',
        '当前电流比 乙/甲':a.ratio===null?'':round(a.ratio,8),'电子发射率比 乙/甲':a.fit?round(a.ratio,8):''};
      for(const [name,row] of [['甲',a.A],['乙',a.B]]){
        out[name+'电流 (μA)']=round(row.now,8);
        out[name+'复测电流 (μA)']=s.du?round(row.again,8):'';
        out[name+'电流增量 (μA)']=s.du?round(row.add,8):'';
        out[name+'收集电子数 (每秒)']=Math.round(rate(row.now));
        out[name+'判据']=row.label;
        out[name+'发射电子数 (每秒)']=row.flat?Math.round(rate(row.now)):'';
        out[name+'遏止电压大小 (V)']=row.known?row.stop:'';
        out[name+'最大初动能 (eV)']=row.known?row.stop:'';
      }
      return out;
    }
  });

})(globalThis.QM);

