(function (Q) {
  'use strict';
  const M=Q.measure, {PI,TAU,clamp,lerp,smooth,fix,sign,tick,FLUX,wave,photon,rings,invert,rho1,rho2,radial,F,
    box,noise,counts,deflection,slitState,fringe,ab,field,cases,bins,population,histogram,tx,num,boxFill,line,
    path,circle,ellipse,grad,fan,head,arrow,bracket,fit,fade,place,curve,ruler,screen,cloud,colorKey,pulse,spinArrow,
    strip,eventDots,bars,hCeil}=M;
  const range=(key,label,min,max,step,unit,digits=0,x={})=>({type:'range',key,label,min,max,step,unit,digits,...x});
  const choice=(key,label,options,x={})=>({type:'choice',key,label,options,...x});
  const button=(label,run,x={})=>({type:'button',label,run,...x});
  const preset=(label,values)=>({label,values});
  const pct=(a,d=1)=>a===null?'无定义':fix(100*a,d)+'%';
  const rd=(a,d=4)=>a===null?'无定义':Number(a.toFixed(d));
  const valid=(row,n)=>Array.isArray(row)&&row.length===n&&row.every(Number.isFinite);
  function lab(theme,opt){
    const draw=opt.draw;
    Q.addLab({...M.colors(theme),...opt,refs:M.cite(opt.refs),draw(g,s,f){
      g.save();g.lineJoin='round';g.lineCap='round';
      boxFill(g,0,0,f.w,f.h,M.themes[theme].bg);
      draw(g,s,f,M.themes[theme]);g.restore();
    }});
  }

  // D1. Each pair of jaws remains where the observer left it, even when voltage changes.
  function ringRead(s,i=s.ring){
    const left=s['l'+i],right=s['r'+i],diam=right-left, mid=(left+right)/2;
    const model=rings(s.kV),d=i?model.outer:model.inner,pm=invert(diam,i ? .123 : .213),err=(pm/model.pm-1)*100;
    const fit=Math.max(Math.abs(left-s.dx+d/2),Math.abs(right-s.dx-d/2));
    return {left,right,diam,mid,pm,err,fit,d,model};
  }
  function ringLayout(n){return n?{x:280,y:241,r:215,k:6.52,base:486}:{x:278,y:252,r:229,k:6.96,base:505};}
  function readJaws(g,x,y,k,base,a,b,T){
    const A=x+a*k,B=x+b*k,span=B-A,top=y-126;
    for(const [p,s] of [[A,1],[B,-1]]){
      line(g,p,top,p,base,'#07172090',4.6);
      line(g,p,top,p,base,T.accent,1.65);
      line(g,p-11,y,p+11,y,T.accent,2.4);
      circle(g,p,y,5.2,T.bg,T.accent,2.3);
      path(g,[[p,base-1],[p-10,base-19],[p+10,base-19]],T.accent,0,true);
      const Y=top-13,X=p-s*10;
      path(g,[[p,top+7],[p-s*20,top-3],[p-s*20,top-25],[p,top-25]],T.accent,0,true);
      line(g,X,Y-5,X,Y+5,T.bg,1.7);
    }
    if(span>45)arrow(g,A,y-70,B,y-70,T.accent,2,10,true);
    else line(g,A,y-70,B,y-70,T.accent,2);
    line(g,.5*(A+B),y-78,.5*(A+B),y-62,T.accent,2.6);
  }
  function diameterControls(i){
    const opt={show:s=>s.ring===i};
    return [range('l'+i,'左游标',-31,-1,.1,'mm',1,opt),range('r'+i,'右游标',1,31,.1,'mm',1,opt)];
  }
  function extraRows(rows){
    const data=[['电压 kV','内径 mm','外径 mm','屏距 mm','内环 pm','外环 pm']];
    for(let [v,a,b,L] of rows)data.push([String(v),String(a),String(b),String(L),fix(invert(a,.213,L),2),fix(invert(b,.123,L),2)]);
    return data;
  }
  lab('ring',{
    code:'D1',sec:'5.3',anchor:'5.3.2',targets:['5.3.2','5.3.5'],
    title:'用石墨衍射环量电子波长',short:'衍射环测量',kind:'游标测量',
    intro:'沿过中心亮斑的水平线，拖动两根游标对准同一条亮带的左右带心。换环复测，或录入已换算成平屏直径的数据。',
    question:'只升高加速电压，外环会往哪儿走？内外环能给出同一个波长吗？',
    steps:['选外环，左右游标各对准一处亮带中心，记下直径。','换量内环，开启模型核对，比较两次反算的波长。','保留旧环再升压，重测直径，检查圆心是否移动。'],
    transfer:'若右端坐标减小了 3 mm，怎样知道图样有没有整体左移？',
    answer:'还要读左端。两端同时减小 3 mm 则直径不变，圆心向左移动 3 mm。若左端增加 3 mm，圆心不动，直径缩小 6 mm。',
    theory:[
      ['从电压到波长','动能为 eU。电子动量 p 满足 p² = 2mₑeU(1 + eU/2mₑc²)，波长 λ = h/p。U 用伏特，长度用米。'],
      ['从亮环到波长','一级布拉格条件为 λ = 2d sinθ。屏上散射角为 2θ，D = 2L tan(2θ)。反算时用 λ = 2d sin[½ arctan(D/2L)]，D 与 L 用同一长度单位。'],
      ['选对晶面','内环 d = 0.213 nm，外环 d = 0.123 nm。图上平屏距离 L = 135 mm。左右带心坐标之差给出直径，平均值给出圆心。'],
      ['读尺范围','步进 0.1 mm。两端各错半个分度时，直径最多相差 0.1 mm。亮带本身有宽度，选择带心也可能带来偏差。']
    ],
    refs:'tube electron rel nist',
    limit:'合成亮环只示意一级位置，亮度和带宽不作定量。整体平移仅作几何对照。真实弧屏须按其屏面几何换算，不能将沿曲面量出的弧长直接填为直径。',
    initial:{kV:3,dx:0,ring:1,l0:-12,r0:12,l1:-22,r1:22,ref:null,check:0,rows:[],grab:''},
    controls:[
      choice('ring','目标亮带',[[0,'内环'],[1,'外环']]),
      ...diameterControls(0),...diameterControls(1),
      range('kV','加速电压',2.5,5,.1,'kV',1),
      button(s=>s.ref?'去掉旧环':'保留当前环作虚线',s=>{s.ref=s.ref?null:{kV:s.kV,dx:s.dx};}),
      choice('check','显示',[[0,'自己量'],[1,'模型核对']]),
      range('dx','图样整体平移',-3,3,.1,'mm',1)
    ],
    presets:[
      preset('从 3 kV 开始',{kV:3,dx:0,ref:null,check:0,ring:1,l0:-12,r0:12,l1:-22,r1:22}),
      {label:'升到 5 kV',run:s=>{s.kV=5;s.dx=0;s.ref={kV:3,dx:0};s.check=0;}},
      {label:'只移圆心',run:s=>{s.kV=3;s.dx=-3;s.ref={kV:3,dx:0};s.check=0;}}
    ],
    table:{label:'录入双环读数，分别反算波长',headers:['电压 (kV)','内环直径 (mm)','外环直径 (mm)','等效屏距 (mm)'],
      hint:'每行四个数，按电压、内环直径、外环直径、等效平屏距离填写。示例是取整后的模型读数，屏上图样不会随手录表改变。',
      example:'3.0,28.5,49.7,135\n4.0,24.6,42.9,135\n5.0,22.0,38.3,135',
      apply(s,rows){
        if(!Array.isArray(rows)||!rows.length||rows.length>12)return '请录入 1 到 12 行，每行四个读数。';
        for(let i=0;i<rows.length;i++){
          const r=rows[i],label='第 '+(i+1)+' 行';
          if(!valid(r,4))return label+'需要四个有限数值。';
          const [v,a,b,L]=r;
          if(v<.1||v>100)return label+'电压请按 kV 填写，分析范围为 0.1 到 100 kV。';
          if(a<=0||b<=0||L<=0||L>5000||b>2*L)return label+'请核对直径和屏距的毫米数。三者均需为正，屏距最多 5000 mm，外环直径不超过两倍屏距。';
          if(a>=b)return label+'内环直径应小于外环，请检查列顺序。';
        }
        s.rows=rows.map(row=>[...row]);return '';
      }},
    pointer(s,{x,y,narrow,phase}){
      const p=ringLayout(narrow);
      if(phase==='up'){s.grab='';return;}
      if(phase==='down'){
        s.grab='';if(y<32||y>p.base+36||Math.abs(x-p.x)>p.k*34)return;
        s.grab=(x<p.x?'l':'r')+s.ring;
      }
      if(!s.grab)return;
      const left=s.grab[0]==='l';
      s[s.grab]=clamp(tick((x-p.x)/p.k,.1),left?-31:1,left?-1:31);
    },
    draw(g,s,{narrow:n},T){
      const {x,y,r,k,base}=ringLayout(n),m=ringRead(s);
      const ref=s.ref?{...rings(s.ref.kV),shift:s.ref.dx}:null;
      screen(g,x,y,r,k,{...m.model,shift:s.dx,grid:true,ref});
      readJaws(g,x,y,k,base,m.left,m.right,T);
      ruler(g,x-31*k,62*k,base,31,10,10,T,21);
      tx(g,'mm',x+31*k+18,base+25,19,T.dim,'left',500);
      const target=s.ring?'外环':'内环', same=s.ref&&s.ref.dx===s.dx&&s.ref.kV===s.kV;
      const old=s.ref?(same?'与旧环重合':'虚线  '+fix(s.ref.kV)+' kV'):'固定毫米尺';
      if(n){
        tx(g,fix(s.kV)+' kV',16,26,22,T.ink);
        tx(g,old,542,26,21,s.ref?T.accent:T.dim,'right');
        tx(g,'左端',27,551,21,T.dim);tx(g,'右端',533,551,21,T.dim,'right');
        tx(g,target+' · 试读',280,551,21,T.accent,'center');
        tx(g,fix(m.left),27,586,27,T.ink);tx(g,sign(m.right),533,586,27,T.ink,'right');
        tx(g,fix(m.diam)+' mm',280,588,35,T.accent,'center');
        return;
      }
      const X=569,W=352;
      tx(g,'等效平屏    '+fix(s.kV)+' kV',X,43,23,T.dim);
      tx(g,target+'试读',X,100,25,T.ink);
      tx(g,fix(m.diam)+' mm',X+W,97,41,T.accent,'right');
      line(g,X,141,X+W,141,T.line);
      tx(g,'过中心的亮度剖面',X,182,23,T.ink);
      tx(g,'示意',X+W,182,21,T.dim,'right',500);
      const Y=320,h=93,q=W/62;
      const gauss=(a,b,z)=>Math.exp(-.5*((a-b)/z)**2);
      const mag=t=>{
        const u=Math.abs((t-.5)*62-s.dx);
        return Y-h*(gauss(u,0,.75)+.76*gauss(u,m.model.inner/2,.55)+.65*gauss(u,m.model.outer/2,.55));
      };
      curve(g,X,X+W,mag,'#6ef8b823',1,null,450,Y);
      curve(g,X,X+W,mag,T.cool,2.8);
      for(let v of [m.left,m.right])line(g,X+W/2+q*v,Y-h-5,X+W/2+q*v,Y,T.accent,2);
      ruler(g,X,W,Y,31,10,2,T,19);
      tx(g,'左端  '+fix(m.left),X,395,22,T.ink);
      tx(g,'右端  '+sign(m.right)+' mm',X+W,395,22,T.ink,'right');
      line(g,X,427,X+W,427,T.line);
      tx(g,'d = '+(s.ring?'0.123':'0.213')+' nm',X,464,22,T.cool);
      tx(g,old,X+W,464,21,s.ref?T.accent:T.dim,'right',500,172);
      tx(g,s.check?'模型直径  '+fix(m.d,2)+' mm':'拖动黄线，对准左右峰顶',X,514,24,T.accent);
    },
    read(s){
      const a=ringRead(s),i=s.ring?'外环':'内环';
      let status=i+'的两处带心都已接近游标。换到另一圈复测，比较两次反算值。';
      if(a.fit>.28)status='当前量'+i+'。'+(s.ring?'外环离亮斑更远。':'内环靠近亮斑。')+'点按亮带或拖动黄线，把两端都对准带心。';
      if(s.check)status='前两项来自游标。'+i+'模型直径 '+fix(a.d,2)+' mm，反算波长相对模型值偏差 '+sign(a.err,2)+'%。';
      if(s.ref)status+=' 虚线标记保留的旧图样。';
      const stats=[['游标间距',fix(a.diam)+' mm'],['试读换算',fix(a.pm,2)+' pm'],['游标中点',sign(a.mid,2)+' mm']];
      if(s.check)stats.push(['电压所给波长',fix(a.model.pm,2)+' pm']);
      const result={stats,status};
      if(s.rows.length){
        result.extra=extraRows(s.rows);
        result.note='手录表共 '+s.rows.length+' 行，末两列分别由内外环反算。上面的游标读数仍取自当前模型屏。';
      }else if(s.check){
        result.extra=[['当前游标','直径 (mm)','波长 (pm)','直径偏差 (mm)'],...[0,1].map(i=>{const a=ringRead(s,i);return [i?'外环':'内环',fix(a.diam),fix(a.pm,2),sign(a.diam-a.d,2)];})];
      }
      return result;
    },
    snapshot(s){
      const a=ringRead(s),b=ringRead(s,0),c=ringRead(s,1);
      return {'目标':s.ring?'外环':'内环','电压 (kV)':s.kV,'平移 (mm)':s.dx,'等效屏距 (mm)':135,'左端 (mm)':a.left,
        '右端 (mm)':a.right,'中点 (mm)':rd(a.mid,2),'内环游标直径 (mm)':rd(b.diam,1),'外环游标直径 (mm)':rd(c.diam,1),
        '内环换算 (pm)':rd(b.pm),'外环换算 (pm)':rd(c.pm),'模型波长 (pm)':rd(a.model.pm),'手录电压与内外径、屏距 (kV/mm/mm/mm)':s.rows.map(r=>r.join('/')).join(' | ')};
    }
  });
  // D2. The phase of each stationary state is kept, so Re and Im are continuous through 3T.
  lab('wave',{
    code:'D2',sec:'5.3',anchor:'5.3.4',targets:['5.3.3','5.3.4','5.3.5','6.1.1'],
    title:'势阱里，定态的什么量不动',short:'势阱中的定态',kind:'相位演化',
    intro:'让一个电子处于无限深方势阱。移动竖线选择左侧探测区，比较复振幅的两个分量和该区间的探测概率。',
    question:'振幅的实部在变，探测到电子的概率也一定跟着变吗？',
    steps:['选基态后运行，用左半区的数值检查概率是否改变。','改用等权叠加，把时间从零推到半个拍频周期。','将竖线移至右壁，再改变两态的权重，检查总概率。'],
    transfer:'把两态改成各占一半、没有相干性的统计混合，左半区概率还会随时间起伏吗？',
    answer:'不会。两个定态各自在左半区都有 1/2 的概率。统计混合按权重相加，没有随相对相位变化的干涉项，左半区始终占 1/2。',
    theory:[
      ['空间与时间','阱宽 L，阱内势能为零。第 n 态的空间波函数为 √(2/L) sin(nπx/L)，能量 Eₙ = n²h²/(8mₑL²)。时间因子为 exp(−iEₙt/ℏ)。'],
      ['叠加方式','两态初始相位相同。第一、第二态的振幅权重分别为 √(1−p) 和 √p。分量图画 √L ψ 的实部和虚部，下图画二者的平方和 L|ψ|²。'],
      ['读概率','时间单位 T = h/(E₂−E₁)。左半区概率为 1/2 + 8√[p(1−p)] cos(2πt/T)/(3π)。竖线换位置时，阴影按新积分上限重算。']
    ],
    limit:'一维刚性阱内的非相对论单电子。曲线是波函数及同态重复制备的分布。每次动画循环覆盖 3T，播放速度不对应真实飞秒。',
    refs:'sch well nist',
    initial:{p:.5,time:0,L:1,region:.5,running:false},
    controls:[range('p','第二态权重',0,1,.01,'',2,{format:v=>pct(v,0)}),
      range('time','演化时间',0,3,.01,'T',2),range('region','探测区右端',0,1,.01,'L',2),range('L','阱宽',.5,2,.05,'nm',2)],
    presets:[preset('基态',{p:0,time:0,region:.5,running:false}),preset('第二定态',{p:1,time:0,region:.5,running:false}),
      preset('等权叠加',{p:.5,time:0,region:.5,running:false}),preset('半个周期后',{p:.5,time:.5,region:.5,running:false})],
    change(s,key){if(key==='time')s.running=false;},
    tick(s,dt){s.time=(s.time+dt/7)%3;},
    pointer(s,{x,w,narrow:n,phase}){if(phase==='up')return;const a=n?54:72;s.region=tick(clamp((x-a)/(w-a-(n?42:64))),.01);},
    draw(g,s,{narrow:n,w},T){
      const b=box(s.p,s.time,s.L),x=n?54:72,right=w-(n?42:64),W=right-x,sel=x+W*s.region;
      const A=n?175:160,ha=n?95:85,B=n?532:480,hb=n?166:150;
      tx(g,'√L ψ',x,34,24,T.ink);
      tx(g,'实部',x+119,34,23,T.cool);line(g,x+84,34,x+109,34,T.cool,3.6);
      tx(g,'虚部',x+226,34,23,T.accent);line(g,x+185,34,x+217,34,T.accent,3.6,[7,6]);
      tx(g,'t = '+fix(s.time,2)+' T',right,34,25,T.ink,'right');
      for(let v of [-2,0,2]){
        const y=A-v*ha/2;
        line(g,x,y,right,y,v?T.line:T.dim,v?1:1.6);
        tx(g,fix(v,0),x-12,y,20,T.dim,'right',500);
      }
      line(g,x,A-ha,x,A+ha,T.dim,4);line(g,right,A-ha,right,A+ha,T.dim,4);
      line(g,x+W/2,A-ha,x+W/2,A+ha,T.line,1.3,[5,6]);
      curve(g,x,right,t=>A-ha*b.real(t)/2,T.cool,3.8);
      curve(g,x,right,t=>A-ha*b.imag(t)/2,T.accent,3.3,[9,8]);
      const Y=n?316:287;
      tx(g,'L |ψ|²',x,Y,n?24:27,T.ink);
      tx(g,'阴影概率  '+pct(b.prob(s.region),2),right,Y,n?25:29,T.accent,'right');
      for(let i=0;i<=4;i+=2){
        const y=B-hb*i/4;
        line(g,x,y,right,y,T.line,1.5);tx(g,i,x-12,y,20,T.dim,'right',500);
      }
      for(let t of [x,right])line(g,t,B-hb,t,B,T.dim,4);
      line(g,x+W/2,B-hb,x+W/2,B,T.line,1.6,[5,6]);
      curve(g,x,sel,t=>B-hb*b.rho(s.region*t)/4,grad(g,0,B-hb,0,B,['#ffc372ba','#ffc37235']),1,null,260,B);
      curve(g,x,right,t=>B-hb*b.rho(t)/4,T.cool,4);
      line(g,sel,B-hb-3,sel,B,T.accent,2.8);
      path(g,[[sel,B+1],[sel-11,B+17],[sel+11,B+17]],T.accent,0,true);
      for(let j=0;j<=4;j++)tx(g,['0','¼','½','¾','1'][j],x+j*W/4,B+37,22,T.dim,'center',500);
      tx(g,'x / L',(x+right)/2,B+67,21,T.ink,'center',500);
    },
    read(s){
      const m=box(s.p,s.time,s.L);
      return {stats:[['区间概率',pct(m.prob(s.region),2)],['能级差',fix(3*m.e,3)+' eV'],['周期 T',fix(m.period,3)+' fs'],['物理时刻',fix(m.period*s.time,3)+' fs']],
        status:'阴影从左壁到 '+fix(s.region,2)+' L。'+(s.p===0||s.p===1?'当前为单一定态，比较两分量的平方和。':'两态相干叠加。拖动下图的竖线，或换到半个周期后读数。')};
    },
    snapshot(s){
      const m=box(s.p,s.time,s.L);
      return {'阱宽 (nm)':s.L,'第二态概率':s.p,'时刻 (T)':rd(s.time),'时刻 (fs)':rd(s.time*m.period),
        'E1 (eV)':rd(m.e),'E2 (eV)':rd(4*m.e),'区间上限 (L)':s.region,'区间概率':rd(m.prob(s.region),6),'左半区概率':rd(m.left,6)};
    }
  });

  // H1. The gold band is a 3-D shell in section. Only the integral of the radial density is a probability.
  const shell=s=>F(s.r+s.dr)-F(s.r);
  function shellScene(g,x,y,R,s,T){
    cloud(g,x,y,R,5,false);
    const k=R/5,r=k*s.r,d=k*s.dr;
    for(let i=1;i<=4;i++)circle(g,x,y,i*k,null,'#81cced44',1,[3,6]);
    line(g,x-R,y,x+R,y,'#b7e3ff65',1.3);
    circle(g,x,y,r+d*.5,null,'#ffb04888',d);
    circle(g,x,y,r,null,'#33251fa8',4);
    circle(g,x,y,r+d,null,'#33251fb3',3,[4,4]);
    circle(g,x,y,r,null,T.accent,2.2);circle(g,x,y,r+d,null,T.accent,1.5,[4,4]);
    if(r>22)arrow(g,x,y,x+r,y,r<2*k?'#574234':T.ink,2.2,10);
    circle(g,x,y,3.6,T.ink,T.bg,1.2);
    circle(g,x+r,y,6,T.accent,T.bg,1.8);
  }
  function shellChart(g,x,y,w,h,s,T,rad,n){
    const x1=x+w*s.r/5,x2=x+w*(s.r+s.dr)/5;
    const f=rad?radial:u=>rho1(u)/PI;
    const max=rad ? .6 : .35,y0=y+h;
    const yy=t=>y0-f(t)*h/max;
    tx(g,rad?'径向密度  (1/a₀)':'体密度  (1/a₀³)',x,y-32,n?22:23,T.ink);
    tx(g,fix(f(s.r),4),x+w,y-32,25,rad?T.accent:T.cool,'right');
    for(const u of [0,max/2,max])line(g,x, y0-u*h/max,x+w,y0-u*h/max,T.line,1);
    tx(g,rad?'0.6':'0.35',x-9,y,19,T.dim,'right',500);tx(g,'0',x-9,y0,19,T.dim,'right',500);
    for(let i=0;i<=5;i++){
      const xp=x+w*i/5;
      line(g,xp,y,xp,y0,T.line,1,[3,4]);
      if(rad)tx(g,i,xp,y0+23,20,T.dim,'center',500);
    }
    if(rad){
      curve(g,x,x1,t=>yy(t*s.r),'#78d7f525',1,null,160,y0);
      curve(g,x1,x2,t=>yy(s.r+t*s.dr),'#ffd285bd',1,null,35,y0);
      line(g,x2,yy(s.r+s.dr),x2,y0,T.accent,1.5,[3,4]);
    }
    curve(g,x,x+w,t=>yy(t*5),rad?T.accent:T.cool,3.5);
    line(g,x1,y,x1,y0,T.ink,1.5,[4,5]);
    circle(g,x1,yy(s.r),6,T.ink,T.bg,2);
    if(rad)tx(g,'半径  r / a₀',x+w*.5,y0+51,20,T.dim,'center',500);
  }
  lab('atom',{
    code:'H1',sec:'6.1',anchor:'6.1.1',targets:['6.1.1','6.1.2','5.3.5'],
    title:'在氢原子里量一层球壳',short:'氢原子球壳',kind:'区间积分',
    intro:'拖动电子云上的圆环或曲线上的竖线，取半径 r 到 r + Δr 的整层球壳。共同的白点标明两条曲线在内半径处的高度。',
    question:'如果每次取同样厚的一层，最靠近原子核的一层会含有最多概率吗？',
    steps:['选择核处，比较体密度和径向密度的起始值。','把内半径拖到一个玻尔半径，读取该球内的累计概率。','保持内半径不变，增大壳厚，比较金色面积和峰高。'],
    transfer:'在两个半径处，若改取同样小的体积，应该比较哪条曲线？',
    answer:'比较体密度。足够小且相同的体积元中，概率近似等于当地体密度乘体积。等厚球壳的体积会随半径变化，所以还要计入球面积。',
    theory:[
      ['体密度','氢 1s 态取 u = r/a₀，a₀ 约为 52.92 pm。单位体积的概率密度 ρ = exp(−2u)/(πa₀³)，在核处最大。'],
      ['径向密度','球面面积乘体密度给出 Pᵣ = 4πr²ρ，单位为长度的倒数。对 4u² exp(−2u) 求导，非零极大值在 u = 1。'],
      ['从高度到面积','半径 r 内的概率 F(u) = 1 − (1 + 2u + 2u²) exp(−2u)。金色薄壳用外、内端的 F 作差，蓝色面积是内球的概率。']
    ],
    refs:'h1 atom nist',
    limit:'定核、非相对论氢原子基态。画面是过核截面，明暗用非线性色标显示体密度。概率按三维球体积分，不按切片像素计数。a₀ 为玻尔半径。',
    initial:{r:1,dr:.25},
    controls:[range('r','球壳内半径',0,4.4,.05,'a₀',2),range('dr','壳厚',.05,.6,.05,'a₀',2)],
    presets:[preset('从核处开始',{r:0,dr:.25}),preset('一个玻尔半径',{r:1,dr:.25}),preset('同厚外移',{r:2,dr:.25}),preset('薄壳对照',{r:1,dr:.05})],
    pointer(s,{x,y,narrow:n,phase}){
      if(phase==='up')return;
      const cloudPoint=n?y<270&&x<285:x<453;
      if(n&&y<270&&!cloudPoint)return;
      const v=cloudPoint?5*Math.hypot(x-(n?139:226),y-(n?139:253))/(n?123:198):5*(x-(n?65:528))/(n?454:386);
      s.r=tick(clamp(v,0,4.4),.05);
    },
    draw(g,s,{narrow:n},T){
      if(n){
        shellScene(g,139,139,123,s,T);
        tx(g,'1s  过核截面',290,39,23,T.cool);
        tx(g,'内半径  '+fix(s.r,2)+' a₀',290,92,23,T.ink);
        tx(g,'壳厚      '+fix(s.dr,2)+' a₀',290,132,23,T.ink);
        tx(g,'金色壳内的概率',290,187,22,T.accent);
        tx(g,pct(shell(s),2),290,229,35,T.accent);
        shellChart(g,65,326,454,85,s,T,false,true);shellChart(g,65,476,454,79,s,T,true,true);
      }else{
        tx(g,'氢 1s    过核截面',36,37,24,T.cool);
        shellScene(g,226,253,198,s,T);
        tx(g,'r = '+fix(s.r,2)+' a₀',42,485,24,T.ink);tx(g,'Δr = '+fix(s.dr,2)+' a₀',419,485,24,T.accent,'right');
        tx(g,'金色球壳',42,528,22,T.accent);tx(g,pct(shell(s),2),419,527,31,T.accent,'right');
        shellChart(g,528,81,386,146,s,T,false,false);shellChart(g,528,320,386,151,s,T,true,false);
      }
    },
    read(s){return {stats:[['球壳概率',pct(shell(s),2)],['内球累计',pct(F(s.r),2)],['外半径',fix(s.r+s.dr,2)+' a₀']],
      status:'金色区域从 '+fix(s.r,2)+' 到 '+fix(s.r+s.dr,2)+' 个玻尔半径。下图蓝色面积对应内球，金色面积对应球壳。拖动圆环或竖线复测。'};},
    snapshot(s){return {'内半径 (a₀)':s.r,'厚度 (a₀)':s.dr,'体密度 (1/a₀³)':rd(rho1(s.r)/PI,7),'径向密度 (1/a₀)':rd(radial(s.r),7),
      '内球概率':rd(F(s.r),7),'壳内概率':rd(shell(s),7),'外部概率':rd(1-F(s.r+s.dr),7)};}
  });

  // H2. A matching bin checks the line centre, it does not simulate a finite linewidth.
  function match(s){return Math.round(s.nm*100)===12157;}
  const allowed=s=>s.target===1&&match(s);
  const high=s=>s.stage===2&&allowed(s);
  function lightNote(s){
    if(s.stage===0)return '待核对入射光';
    if(!s.target)return '电偶极禁阻';
    if(!match(s))return '偏离共振';
    if(s.stage===1)return '允许吸收';
    return s.stage===2?'已吸收样本':'已退激发光';
  }
  const lineEnergy=photon(121.57);
  function energyLadder(g,x,y,w,h,s,T,n){
    const excited=high(s),lower=y+h,upper=y,inc=photon(s.nm),Y=lower-h*inc/lineEnergy;
    const x1=x+(n?57:68),x2=x+w,marker=x1+(x2-x1)*.32,a=x1+(x2-x1)*.74;
    const hot=s.stage>=1&&!allowed(s)?'#ffab8a':T.accent;
    for(let i of [0,1]){
      const Y=i?upper:lower;
      const c=excited===!!i?T.cool:T.dim;
      line(g,x1,Y,x2,Y,c,excited===!!i?4:2);
      tx(g,i?(s.target?'2p':'2s'):'1s',x,Y,n?26:29,c);
    }
    const A=excited?upper:lower;
    circle(g,marker,A,14,'#76ddff31');circle(g,marker,A,7,T.cool,T.bg,1.7);
    if(s.stage<=1){
      arrow(g,a,lower,a,Y,hot,3.5,13);line(g,a-12,Y,a+13,Y,hot,2);
      pulse(g,x1+.24*(x2-x1),y+h*.48,(x2-x1)*.55,hot,2.8,n?15:20,3);
      if(s.stage===1&&!allowed(s)){
        const b=a-20,cy=.5*(upper+lower);
        line(g,b-7,cy-7,b+7,cy+7,hot,3.5);line(g,b-7,cy+7,b+7,cy-7,hot,3.5);
      }
    }else if(s.stage===2){
      arrow(g,a,lower,a,upper,T.accent,3.5,13);
    }else{
      arrow(g,a,upper,a,lower,T.accent,3.5,13);
      pulse(g,x1+.23*(x2-x1),y+h*.40,(x2-x1)*.55,T.accent,2.8,n?15:20,3);
    }
    tx(g,s.stage===3?'ℓ = 1 → 0':s.target?'ℓ = 0 → 1':'ℓ = 0 → 0',x+w/2+3,lower+(n?34:38),n?22:24,T.dim,'center',500);
  }
  function zProfile(g,x,y,w,h,excited,zoom,T,n){
    const fn=z=>excited?rho2(z):rho1(Math.abs(z)),q=1/zoom;
    const v0=y+h,top=y-37,tail=x+w;
    tx(g,'轴上体密度  ρ / ρ₀',x,top,n?21:23,T.ink);
    tx(g,'纵轴 ×'+zoom,tail,top,n?22:25,T.accent,'right');
    if(!excited&&zoom>1)tx(g,'峰顶截断',x+w*(n?.565:.55),top,n?19:22,'#ffa38b','center');
    for(let v of [0,.5,1])line(g,x,y+v*h,tail,y+v*h,T.line,1.3);
    tx(g,String(q),x-10,y,n?19:21,T.dim,'right',500);
    tx(g,'0',x-10,v0,n?19:21,T.dim,'right',500);
    for(let j=-6;j<=6;j+=2){
      let p=x+(j+6)/12*w;
      line(g,p,y,p,v0,j?T.line:T.dim,1.3,[4,5]);
      tx(g,fix(j,0),p,v0+21,20,T.dim,'center',500);
    }
    const yy=t=>v0-h*fn(12*t-6)*zoom;
    fit(g,x-1,y-2,w+2,h+5,()=>{
      curve(g,x,tail,yy,grad(g,0,y,0,v0,['#6fd8ff70','#4ca0da11']),1,null,480,v0);
      curve(g,x,tail,yy,T.cool,3.3,null,480);
    });
    if(excited){
      for(let i of [1,2])circle(g,x+w*i/3,yy(i/3),4.5,T.accent,T.bg,1.5);
      circle(g,x+w*.5,v0,5,T.ink,T.bg,1.5);
    }else if(zoom>1){
      head(g,x+w*.5,y+1,-PI/2,T.accent,12);
    }
    tx(g,'z / a₀',x+w/2,v0+50,21,T.dim,'center',500);
  }
  lab('atom',{
    code:'H2',sec:'6.1',anchor:'6.1.2',targets:['6.1.1','6.1.2','4.3.4'],
    title:'用紫外光试探氢原子的能级',short:'光激发与退激',kind:'光谱辨析',
    intro:'先比较入射光与能级差，再核对允许的跃迁。选择一次已吸收的样本，观察过核截面，放大下方体密度曲线的纵轴。',
    question:'光子能量与能级差匹配，为什么还不能断言这次一定吸收？',
    steps:['先核对 130 nm，再用共振预设，比较两次能量。','核对后看一次已吸收样本，把密度纵轴放大 50 倍。','恢复纵轴并退激，再选 2s 对照，核对同一束光。'],
    transfer:'同样把光调到这档波长，把目标从 2p 换成 2s，单光子电偶极跃迁是否允许？',
    answer:'不允许。这里 1s 和 2s 的轨道角量子数都为零，变化量为零。单光子电偶极跃迁要求该量改变一，1s 到 2p 才满足这条规则。',
    theory:[
      ['能量与线中心','真空中 Eγ = hc/λ。氢原子的两条莱曼 α 精细结构线，取到 0.01 nm 都为 121.57 nm，约合 10.20 eV。光子能量近似相等时，还要看偏振和跃迁规则。'],
      ['允许的样本','从 1s 的 ℓ = 0、m = 0 出发，沿 z 偏振的光可连接 2p 的 ℓ = 1、m = 0 态。这里展示一次成功吸收后的状态，未指定每个光子的吸收概率。'],
      ['读两幅图','上图表示 y = 0 的 xz 截面，z 轴竖直。曲线沿 x = 0 取样，横轴为 z/a₀。以 1s 核处体密度 ρ₀ 为基准，截面用同一非线性色标，曲线用线性纵轴。'],
      ['为什么需要放大','令 u = r/a₀，ζ = z/a₀。1s 的 ρ/ρ₀ 为 exp(−2u)，2p 取 m = 0 时为 ζ² exp(−u)/32，后者最大值只有约 0.0169。']
    ],
    limit:'弱光单光子电偶极近似。忽略精细结构、反冲、寿命和其他跃迁。按 0.01 nm 的显示档位核对中心线，不把步长当作谱线宽度。图中光波只标示光子，颜色不代表可见紫外光。',
    refs:'lyman rules cut nist',
    initial:{nm:130,target:1,stage:0,zoom:1},
    controls:[choice('target','目标跃迁',[[1,'1s → 2p'],[0,'1s → 2s']]),
      range('nm','真空波长',115,135,.01,'nm',2),
      button(s=>s.stage===0?'核对入射光':s.stage===1?(allowed(s)?'看一次已吸收样本':'改用 2p 共振条件'):s.stage===2?'退激并发光':'再送一束光',
        s=>{if(s.stage===1&&!allowed(s)){s.nm=121.57;s.target=1;s.stage=0;return;}s.stage=(s.stage+1)%4;}),
      choice('zoom','密度纵轴',[[1,'原倍率'],[10,'放大 10 倍'],[50,'放大 50 倍']])],
    presets:[preset('1s → 2p 共振',{nm:121.57,target:1,stage:0,zoom:1}),preset('偏离共振',{nm:130,target:1,stage:0,zoom:1}),
      preset('已吸收样本',{nm:121.57,target:1,stage:2,zoom:50}),preset('2s 对照',{nm:121.57,target:0,stage:0,zoom:1})],
    change(s,key){if(key==='nm'||key==='target')s.stage=0;},
    draw(g,s,{narrow:n},T){
      const excited=high(s),x=n?409:776,y=n?149:151,R=n?96:108,h=n?137:166;
      const flag=lightNote(s),col=s.stage===1&&!allowed(s)?'#ffae8e':T.accent;
      const word=s.stage===3?'发射光':'入射光';
      tx(g,word+'   '+fix(s.nm,2)+' nm',n?25:42,n?30:34,n?23:25,T.accent);
      energyLadder(g,n?25:45,n?82:81,n?224:250,h,s,T,n);
      cloud(g,x,y,R,6,excited);
      g.strokeStyle=T.line;g.lineWidth=1.4;g.strokeRect(x-R,y-R,2*R,2*R);
      line(g,x,y-R+7,x,y+R-7,'#d1e6f98e',1.5,[4,5]);
      line(g,x-R+5,y,x+R-5,y,'#d1e6f94d',1.2,[4,5]);
      tx(g,'z',x+13,y-R+13,20,T.dim);
      tx(g,'x',x+R-15,y-18,20,T.dim,'center');
      tx(g,(excited?'2p':'1s')+'   过核截面',x,n?29:21,n?21:22,T.ink,'center');
      if(n){
        tx(g,'m = 0',x,263,19,T.dim,'center',500);
        line(g,25,290,535,290,T.line,1);
        tx(g,'光子  '+fix(photon(s.nm),2)+' eV',25,319,21,T.ink);
        tx(g,'能级差  10.20 eV',535,319,21,T.dim,'right');
        tx(g,flag,280,359,24,col,'center');
        zProfile(g,65,446,459,111,excited,s.zoom,T,true);
      }else{
        tx(g,'光子能量',359,62,22,T.dim);
        tx(g,fix(photon(s.nm),2)+' eV',356,102,33,T.ink);
        tx(g,'目标能级差',359,157,22,T.dim);
        tx(g,'10.20 eV',356,197,32,T.ink);
        tx(g,flag,359,264,25,col);
        tx(g,'ρ / ρ₀',616,287,20,T.dim);
        colorKey(g,693,277,205,T,18);
        line(g,35,329,925,329,T.line,1.4);
        zProfile(g,85,399,814,97,excited,s.zoom,T,false);
      }
    },
    read(s){
      const e=photon(s.nm),note=lightNote(s);
      let status='按“核对入射光”比较能量和轨道角量子数。共振预设可直接选中 121.57 nm。';
      if(s.stage===1)status=!s.target?'1s 和 2s 的轨道角量子数都为零。这一单光子电偶极跃迁不允许。':!match(s)?
        '按 0.01 nm 档位核对，当前偏离 121.57 nm 的中心线。即使光子能量偏高，也不能自动补上这次跃迁。':
        '这束光与中心线匹配，电偶极跃迁允许。原子尚在基态，下一步只跟随一次确实吸收的样本。';
      if(s.stage===2)status='选定的样本已在 2p 态。'+(s.zoom===50?'两个峰在 z = ±2a₀，零点在原子核处。':'把密度纵轴放大 50 倍，再观察两峰。');
      if(s.stage===3)status='这个样本发光回到 1s 态。上图显示新发射的光子。';
      if(s.zoom>1&&!high(s))status+=' 1s 峰顶超出当前纵轴，请选原倍率查看。';
      return {stats:[['核对进度',note],['当前状态',high(s)?'2p，m = 0':'1s，m = 0'],['光子能量',fix(e,4)+' eV'],['光子能量减能级差',sign(e-lineEnergy,4)+' eV']],
        status,note:'纵轴放大只改变下图的显示比例。ρ₀ 为 1s 在原子核处的体密度。'};
    },
    snapshot(s){return {'真空波长 (nm)':s.nm,'目标':s.target?'2p':'2s','光子能量 (eV)':rd(photon(s.nm),6),'相对线中心偏差 (eV)':rd(photon(s.nm)-lineEnergy,6),
      '电偶极规则':s.target?'允许':'禁阻','当前进度':lightNote(s),'示例状态':high(s)?'2p m=0':'1s m=0','密度纵轴倍率':s.zoom,'轴上峰值比':rd(high(s)?rho2(2):1,6)};}
  });

  // H3. A two-bit mask records the spin orbitals of one spatial state.
  const names={18:'氩 Ar',19:'钾 K',20:'钙 Ca',21:'钪 Sc'};
  const countBits=c=>c.reduce((a,x)=>a+(x&1)+((x>>1)&1),0);
  function rowsOf(s){
    const N=s.atom?3:s.n,rows=[];
    for(let j=0;j<N;j++)rows.push({name:N+'spd'[j],ell:j,start:j*j});
    if(s.atom)rows.push({name:'4s',ell:0,start:9});
    return rows;
  }
  function orbitalName(i,n){
    const l=Math.floor(Math.sqrt(i)),m=i-l*l-l;
    return n+'spd'[l]+'，m = '+sign(m,0);
  }
  function orbitalCells(s){
    if(!s.atom)return s.cells;
    const cells=[3,3,3,3,0,0,0,0,0,0];
    if(s.atom===21)cells[6]=1;
    if(s.atom>=19)cells[9]=s.atom===19?1:3;
    return cells;
  }
  function placeElectron(s,i,bit){
    if(s.atom)return;
    s.orb=i+1;
    if(s.mode){
      if(!(s.cells[i]&bit))s.result='empty';
      else{s.cells[i]&=~bit;s.result='taken';}
    }else if(s.cells[i]&bit)s.result='repeat';
    else{s.cells[i]|=bit;s.result='added';}
    s.spin=bit;
  }
  function gridOf(s,n,w){
    const rows=rowsOf(s),a=n?96:194,end=w-(n?16:43),y=n?84:83,b=n?521:465;
    const interval=(b-y)/rows.length,slotW=Math.min((end-a)/5,n?88:138),cellW=slotW-(n?7:12);
    const cells=[],series=[];
    rows.forEach(({name,ell,start},i)=>{
      const p=2*ell+1,cy=y+(i+.5)*interval+(n?11:9),h=Math.min(interval-(n?40:36),n?81:82);
      const x0=(a+end)/2-p*slotW/2;
      series.push({label:name,ell,cy,base:y+(i+1)*interval});
      for(let j=0;j<p;j++)cells.push({x:x0+(j+.5)*slotW-cellW/2,y:cy-h/2,w:cellW,h,idx:start+j,m:j-ell});
    });
    return {series,cells};
  }
  const editing=s=>!s.atom;
  lab('orbit',{
    code:'H3',sec:'6.1',anchor:'6.1.3',targets:['6.1.3','6.1.4'],
    title:'给每个电子选一个自旋轨道',short:'自旋与填充',kind:'轨道填充',
    intro:'一个框对应一个空间轨道，框内两列表示沿同一轴的两种自旋投影。点空位放入电子，再点已占用的位置试试。',
    question:'第二壳层的四个空间轨道里各有一个向上自旋，还能再放几个向上自旋？',
    steps:['在第一格左边再放一个向上自旋，观察计数。','换成向下自旋，试着把第二层的空位全部补齐。','切到钾和钪的基态对照，比较第三层和 4s 的占据。'],
    transfer:'第三壳层可容纳 18 个电子，为什么氩之后的钾没有继续填第三层？',
    answer:'容量只数可用状态。实际占据还要比较多电子原子的能量。中性钾基态为 [Ar] 4s¹，到了钪已有 3d¹ 4s²，第三层从八个增至九个电子。',
    theory:[
      ['空间态','壳层 n 的轨道角量子数 ℓ 从 0 到 n−1。每个 ℓ 有 2ℓ+1 个磁量子数 m。空间轨道总数为 n²。'],
      ['自旋轨道','每个空间轨道配上两种自旋投影，形成两个自旋轨道。泡利不相容原理使每个自旋轨道至多容纳一个电子，壳层容量为 2n²。'],
      ['基态对照','自由填充练习只检查是否重复占据。元素对照采用中性基态组态，省略闭合的第一、第二壳层。4s 单列，不计入第三层。']
    ],
    refs:'spin config',
    limit:'图中箭头是自旋投影的标签。格子排列不表示能量排序。简并轨道中的选位和孤立箭头方向只作一种示例，不用来判断真实样品的极化。',
    initial:{n:2,atom:0,mode:0,cells:[1,1,1,1],orb:1,spin:1,result:''},
    controls:[
      choice('atom','组态对照',[[0,'自由填充'],[18,'氩'],[19,'钾'],[20,'钙'],[21,'钪']]),
      choice('n','练习壳层',[[2,'第二层'],[3,'第三层']],{show:editing}),
      choice('mode','操作',[[0,'放入'],[1,'移出']],{show:editing}),
      range('orb','空间轨道',1,s=>s.n*s.n,1,'',0,{show:editing,format:v=>'第 '+v+' 格'}),
      button(s=>s.mode?'移出 ↑':'放入 ↑',s=>placeElectron(s,s.orb-1,1),{show:editing}),
      button(s=>s.mode?'移出 ↓':'放入 ↓',s=>placeElectron(s,s.orb-1,2),{show:editing}),
      button('清空练习壳层',s=>{s.cells.fill(0);s.mode=0;s.result='';},{show:editing})
    ],
    presets:[{label:'四个向上',run:s=>{Object.assign(s,{n:2,atom:0,cells:[1,1,1,1],orb:1,mode:0,result:''});}},
      {label:'空第三层',run:s=>{Object.assign(s,{n:3,atom:0,cells:Array(9).fill(0),orb:1,mode:0,result:''});}},
      preset('钾的基态',{atom:19}),preset('钪的基态',{atom:21})],
    change(s,k){if(k==='n'){s.cells=Array(s.n*s.n).fill(0);s.orb=1;s.mode=0;}if(k!=='button')s.result='';},
    pointer(s,{x,y,w,narrow:n,phase}){
      if(phase!=='down'||s.atom)return;
      for(const cell of gridOf(s,n,w).cells){
        if(x>=cell.x&&x<=cell.x+cell.w&&y>=cell.y&&y<=cell.y+cell.h){
          placeElectron(s,cell.idx,x<cell.x+cell.w/2?1:2);break;
        }
      }
    },
    draw(g,s,{w,narrow:n},T){
      const {series,cells}=gridOf(s,n,w),data=orbitalCells(s),N=s.atom?3:s.n;
      const used=countBits(data.slice(0,N*N));
      tx(g,s.atom?names[s.atom]+'   基态对照':'第'+(N===2?'二':'三')+'层    n = '+N,n?25:42,42,n?26:30,T.ink);
      tx(g,(s.atom?'第三层  ':'已占据  ')+used+' / '+2*N*N,w-(n?26:43),42,n?25:32,T.cool,'right');
      line(g,23,80,w-23,80,T.line,1.5);
      for(const {label,ell,cy,base} of series){
        tx(g,label,n?24:46,cy-(n?24:6),n?26:32,T.ink);
        tx(g,'ℓ = '+ell,n?24:110,cy+(n?8:-6),n?19:22,T.dim,'left',500);
        line(g,23,base,w-23,base,T.line,1.25);
      }
      for(const {x,y,w:W,h,idx,m} of cells){
        const sel=!s.atom&&idx===s.orb-1;
        tx(g,'m = '+sign(m,0),x+W/2,y-16,n?18:20,sel?T.accent:T.dim,'center',sel?600:500);
        boxFill(g,x,y,W,h,sel?'#fbe3c9':'#fffefa');
        g.strokeStyle=sel?T.accent:'#687f85';g.lineWidth=sel?2.7:1.6;g.strokeRect(x,y,W,h);
        line(g,x+W/2,y+4,x+W/2,y+h-4,T.line,1.5,[3,4]);
        for(let j=0;j<2;j++){
          const X=x+W*(.25+.5*j),b=1<<j,on=data[idx]&b;
          if(on)spinArrow(g,X,y+h/2,h*.64,j?-1:1,j?T.accent:T.cool,n?3.6:4.5);
          else{circle(g,X,y+h/2,n?9:11,null,'#8a9999',1.6,[3,3]);}
          if(sel&&s.spin===b&&s.result==='repeat')circle(g,X,y+h/2,Math.min(h*.43,W*.21),null,'#bc4d32',2.8);
        }
      }
      const y=n?554:505;
      if(s.atom){
        tx(g,'3s² 3p⁶'+(s.atom===21?' 3d¹':'')+(s.atom===18?'':s.atom===19?' 4s¹':' 4s²'),n?26:43,y,n?25:27,T.ink);
        tx(g,'4s 属于第四层',w-(n?24:42),y,22,T.accent,'right');
        if(n)tx(g,'仅展示外层组态，点“自由填充”可回到练习。',26,594,19,T.dim,'left',500);
      }else{
        const str={repeat:'该自旋轨道已被占据',empty:'这个位置原本就是空的',added:'已放入一个电子',taken:'已移出一个电子'}[s.result]||'左格向上，右格向下';
        tx(g,'选中  '+orbitalName(s.orb-1,s.n),n?25:42,y,n?22:24,T.accent);
        tx(g,str,n?25:w-43,n?594:y,n?21:23,s.result==='repeat'?T.accent:T.cool,n?'left':'right');
      }
    },
    read(s){
      const a=orbitalCells(s),N=s.atom?3:s.n,part=a.slice(0,N*N),used=countBits(part),up=part.filter(v=>v&1).length;
      let status=s.atom?names[s.atom]+' 的基态组态已锁定，第三层单独计数。换另一种元素，或回到“自由填充”继续试放。':
        '当前选中 '+orbitalName(s.orb-1,s.n)+'。可直接点左、右半格，或选轨道后用向上、向下按钮。';
      if(!s.atom&&s.result==='repeat')status='该位置已有同一自旋投影的电子，数量保持不变。换到同框的另一种投影试试。';
      return {stats:[['第 '+N+' 层',used+' 个'],['剩余容量',(2*N*N-used)+' 个'],['向上空位',(N*N-up)+' 个'],
        s.atom?['4s 占据',countBits([a[9]])+' 个']:['向下空位',(N*N-used+up)+' 个']],status};
    },
    snapshot(s){
      const a=orbitalCells(s),N=s.atom?3:s.n;
      return {'模式':s.atom?names[s.atom]:'自由填充','壳层':N,'层内电子数':countBits(a.slice(0,N*N)),
        '层内排列':a.slice(0,N*N).map(v=>['空','↑','↓','↑↓'][v]).join(' · '),'4s 电子数':s.atom?countBits([a[9]]):'未列',
        '当前选择':s.atom?'对照组态':orbitalName(s.orb-1,s.n)};
    }
  });

  function amount(a){
    if(a===0)return '0';
    if(a<.05)return '不足 0.1';
    return Math.abs(a-Math.round(a))<1e-7?fix(a,0):fix(a,1);
  }
  function ratioText(a){
    if(a===null)return '无定义';
    if(a>0&&a<.0005)return '不足 0.1%';
    if(a>.9995&&a<1)return '超过 99.9%';
    return pct(a,1);
  }
  function spinFlow(g,s,T,n,w){
    const m=counts(s.theta,s.closed,s.batch,s.seed);
    const a=n?24:43,b=n?117:204,c=n?349:604,d=n?535:910;
    const y=n?216:186,yA=n?122:115,yB=n?330:301,yp=n?82:89,ym=n?243:235;
    const q=n?44:62,L=n?2:3,sx=n?249:466,r=(b+c)/2;
    const pass=q*m.pass/400,off=q-pass,plus=q*m.plus/400,minus=q*m.minus/400;
    const low='#a6aaba', hi=T.cool, passColor='#66aacc';
    function bar(x,z,t,u,sheet,color,width=1){
      if(sheet>0)M.beam(g,x,z,t,u,Math.max(width,sheet),Math.max(width,sheet),color);
    }
    bar(a,y,b,y,q,'#c2d9e7');
    bar(b,y-off/2,r-12,yA,pass,passColor);
    bar(r-12,yA,c,yA,pass,passColor);
    bar(b,y+pass/2,r-12,yB,off,'#687e8c');
    bar(r-12,yB,sx,yB,off,'#687e8c');
    bar(c,yA-minus/2,(c+d)/2,yp,plus,hi);
    bar((c+d)/2,yp,d,yp,plus,hi);
    bar(c,yA+plus/2,(c+d)/2,ym,minus,T.accent);
    bar((c+d)/2,ym,d,ym,minus,T.accent);
    for(let [p,z] of [[b,y],[c,yA]]){
      line(g,p,z-q*.6,p,z+q*.6,T.ink,L);
    }
    if(off>0)line(g,sx,yB-q*.54,sx,yB+q*.54,low,L+2);
    tx(g,s.batch?'本批计数':'期望计数',a,30,n?21:23,T.dim,'left',500);
    tx(g,'+z   400',(a+b)/2,y-q*.5-26,n?21:25,T.ink,'center');
    tx(g,s.closed?'通路关闭':'+n    '+amount(m.pass),r+6,yA-q*.5-26,n?21:25,T.cool,'center',600,n?176:280);
    tx(g,'+z   '+amount(m.plus),d,yp-q*.5-26,n?21:25,T.cool,'right',600,n?158:235);
    tx(g,'−z   '+amount(m.minus),d,ym+q*.5+31,n?21:25,T.accent,'right',600,n?161:243);
    tx(g,'未放行  '+amount(m.blocked),r+8,yB+q*.5+31,n?21:23,T.dim,'center',500,n?183:275);
    const px=n?76:102,py=n?340:323;
    M.polar(g,px,py,n?51:53,s.theta,T,n?18:20);
    if(n)tx(g,s.theta+'°',px,420,23,T.cool,'center');
    else tx(g,'轴角  '+s.theta+'°',px+79,py+12,22,T.cool);
    tx(g,'沿 n 筛选',(a+b)/2,y+q*.5+28,n?19:21,T.dim,'center',500);
    tx(g,'再测 z',c-(n?30:33),yA+q*.5+31,n?19:21,T.dim,'center',500);
    const B=n?470:419;
    line(g,a,B-10,d,B-10,T.line,1.5);
    function report(Y,label,D,ratio){
      tx(g,label,a,Y,n?20:23,T.ink);
      const text=D===0?'无粒子通过':amount(m.plus)+' / '+amount(D);
      tx(g,text,n?279:475,Y,n?22:26,T.dim,'center',500,n?210:326);
      tx(g,ratioText(ratio),d,Y,n?25:31,T.cool,'right',600,n?126:206);
    }
    report(B+31,'+z 占过筛束',m.pass,m.cond);
    report(B+(n?103:98),'+z 占初始束',400,m.all);
  }
  lab('spin',{
    code:'S1',sec:'6.2',anchor:'6.2.4',targets:['6.2.2','6.2.4'],
    title:'连续两次筛选，该除以谁',short:'序贯自旋测量',kind:'条件统计',
    intro:'从 400 个已制备为 +z 的粒子出发，随分析轴 n 转动，只放行 +n，再沿 z 测量。对照期望计数和一次抽样的结果。',
    question:'中间轴转到 x 方向，最后的 +z 出口约占最初粒子数的几分之几？',
    steps:['选正交轴，分别读出过筛和最终得到 +z 的数目。','改看一批抽样，重抽几次，比较两个分母中哪一个会变。','完全挡住中间通路，检查两个比例是否都有定义。'],
    transfer:'把中间轴转到与 +z 成 60°，末级 +z 的期望计数是多少？',
    answer:'中间通过概率为 cos²30° = 3/4。通过后的粒子已经处于 +n 态，再得 +z 的条件概率也为 3/4。400 × 3/4 × 3/4 = 225。',
    theory:[
      ['一级筛选','初态为 +z。中间分析轴 n 和 +z 相差 θ，得到 +n 的概率 p = cos²(θ/2)。只将这一支送到下一台分析器。'],
      ['两个分母','若通路打开且有粒子通过，过筛束中再得到 +z 的理论比例为 p。相对初始束的联合概率为 p²，得到 −z 的联合概率为 p(1−p)。'],
      ['零通过','全挡或理论通过率为零时，末级没有输入。按初始总数算，两出口都占 0%。按过筛总数算，分母为零，条件比例无定义。']
    ],
    refs:'sg series oblique',
    limit:'理想自旋 1/2 投影测量，不考虑飞行期间的进动与额外损失。宽带表示通量，极小的非零通量用细线标出。圆盘箭头画分析轴的方向。有限计数由模型抽样。',
    initial:{theta:90,closed:0,batch:0,seed:11},
    controls:[range('theta','中间轴与 +z 夹角',0,180,1,'°'),choice('closed','中间通路',[[0,'只放行 +n'],[1,'完全挡住']]),
      choice('batch','读数方式',[[0,'期望计数'],[1,'一批抽样']]),
      button('再抽 400 个',s=>{s.seed=(s.seed+1)>>>0;},{show:s=>!!s.batch})],
    presets:[preset('同轴 0°',{theta:0,closed:0,batch:0}),preset('正交轴 90°',{theta:90,closed:0,batch:0}),
      preset('反向 180°',{theta:180,closed:0,batch:0}),preset('挡住中间通路',{theta:90,closed:1,batch:0})],
    pointer(s,{x,y,narrow:n,phase}){
      if(phase==='up')return;const dx=x-(n?76:102),dy=y-(n?340:323);
      if(Math.hypot(dx,dy)>74||Math.hypot(dx,dy)<8)return;
      s.theta=Math.round(Math.atan2(Math.abs(dx),-dy)*180/PI);
    },
    draw(g,s,{w,narrow:n},T){spinFlow(g,s,T,n,w);},
    read(s){
      const m=counts(s.theta,s.closed,s.batch,s.seed);
      let status=m.pass?'中间筛选后有 '+amount(m.pass)+' 个粒子参与末次测量。上方分支给出 +z，下方分支给出 −z。':
        '当前没有粒子进入末级。按 400 个初始粒子计算，+z 比例为零。按过筛束计算，分母为零。';
      if(s.batch)status+=' 数值来自第 '+(s.seed-10)+' 批模拟抽样。';
      else status+=' 图中为期望计数，显示时取近似值。';
      return {stats:[['通过 +n',amount(m.pass)+' 个'],['末级 +z',amount(m.plus)+' 个'],['占过筛束',ratioText(m.cond)],['占初始束',ratioText(m.all)]],status};
    },
    snapshot(s){
      const m=counts(s.theta,s.closed,s.batch,s.seed);
      return {'轴角 (°)':s.theta,'中间通路':s.closed?'全挡':'放行 +n','计数类型':s.batch?'抽样':'期望','样本种子':s.batch?s.seed:'无',
        '初始数':400,'过筛数':rd(m.pass,7),'末级 +z':rd(m.plus,7),'末级 −z':rd(m.minus,7),'占过筛束':rd(m.cond,9),'占初始束':rd(m.all,9)};
    }
  });

  // S2. Classical and two-valued moment distributions share exactly the same drift geometry.
  const sigma=.035;
  function erf(x){
    const z=Math.abs(x),u=1/(1+.3275911*z);
    const r=1-(((((1.061405429*u-1.453152027)*u)+1.421413741)*u-.284496736)*u+.254829592)*u*Math.exp(-z*z);
    return x<0?-r:r;
  }
  function profile(d,classic){
    d=Math.abs(d);
    const q=z=>Math.exp(-.5*(z/sigma)**2);
    if(d<1e-7)return q;
    if(!classic){
      const f=z=>.5*(q(z-d)+q(z+d));
      let peak=f(0);for(let i=1;i<=42;i++)peak=Math.max(peak,f(d*i/42));
      return z=>f(z)/peak;
    }
    const a=sigma*Math.sqrt(2),norm=2*erf(d/a);
    return z=>(erf((z+d)/a)-erf((z-d)/a))/norm;
  }
  function beamApparatus(g,n,s,T){
    const x=n?107:162,X=n?383:694,W=X-x,Y=n?280:248;
    const h=n?163:157,dx=W*.035/.235,src=n?20:37,plate=n?24:33,rulerX=n?492:864;
    const d=deflection(s.G,s.v),p=profile(d,s.classic),rescale=h/1.5;
    const Mx=t=>x+W*t/.235;
    const top=Y-h,bot=Y+h;
    tx(g,'银原子束',src,35,n?23:25,T.ink);
    tx(g,s.classic?'经典连续投影':'两种磁矩投影',n?535:917,35,n?24:26,T.accent,'right');
    tx(g,'G = '+fix(s.G,0)+' T/m',src,79,n?21:23,T.dim,'left',500);
    tx(g,'z / mm',rulerX+15,top-28,20,T.dim,'center',500);
    for(let i=-3;i<=3;i++){
      const y=Y-h*i/3;
      line(g,x,y,rulerX-1,y,i===0?'#acc0d186':T.line,i===0?1.5:1,[4,6]);
      tx(g,fix(i*.5,1),rulerX+5,y,n?18:20,T.dim,'left',500);
    }
    const barGrad=grad(g,x,0,x+dx,0,['#3d5466','#aabcce','#597587','#354957']);
    for(let j of [-1,1]){
      const u=Y+46*j,v=Y+98*j;
      boxFill(g,x,Math.min(u,v),dx,52,barGrad);
      path(g,[[x,u],[x+dx,u],[x+dx*.83,u-j*12],[x+dx*.17,u-j*12]],'#88a8bb',0,true);
      line(g,x+dx*.18,u-j*12,x+dx*.82,u-j*12,T.ink,1.7);
    }
    if(dx>50)tx(g,'磁极',x+dx/2,Y-124,21,T.dim,'center');
    boxFill(g,x,Y-31,dx,62,'#93dede17');
    boxFill(g,src,Y-18,(x-src)*.52,36,grad(g,0,Y-18,0,Y+18,['#395364','#a7bac5','#53656e']));
    for(let u of [x-34,x-20]){line(g,u,Y-31,u,Y-6,T.dim,4);line(g,u,Y+6,u,Y+31,T.dim,4);}
    line(g,src+(x-src)*.44,Y,x,Y,T.ink,2.7);
    const ray=(m,c,width)=>{
      const arr=[];
      for(let j=0;j<=22;j++){
        const t=.035*j/22;arr.push([Mx(t),Y-rescale*deflection(s.G,s.v,t)*m]);
      }
      arr.push([X,Y-rescale*d*m]);path(g,arr,c,width);
    };
    if(!s.G)ray(1,T.ink,3.1);
    else if(!s.classic){ray(1,T.cool,3.2);ray(-1,T.accent,3.2);}
    else for(let j=-9;j<=9;j++)ray(j/9,'#a8e1f2a6',j%9===0?2.3:1.2);
    boxFill(g,X,top,plate,2*h,'#07101a');
    const width=rulerX-X-plate-15;
    const profileLine=[];
    for(let j=0;j<=2*h;j++){
      let y=top+j, q=p((Y-y)/rescale);
      boxFill(g,X,y,plate,1,'rgba(196,246,255,'+clamp(q)+')');
      profileLine.push([X+plate+7+q*width,y]);
    }
    path(g,profileLine,T.ink,2.2);
    line(g,X,top,X,bot,T.dim,1.5);line(g,X+plate,top,X+plate,bot,T.dim,1.5);
    tx(g,'屏',X+plate/2,top-24,21,T.ink,'center');
    const y=bot+19;
    bracket(g,x,x+dx,y,T.dim,-9,1.6);bracket(g,x+dx,X,y,T.dim,-9,1.6);
    tx(g,'35 mm',x+dx/2,y+24,n?19:21,T.dim,'center',500);
    tx(g,'200 mm',x+dx+(X-x-dx)*.54,y+24,n?19:21,T.dim,'center',500);
    const B=n?540:487;
    if(!s.classic){
      line(g,src,B,src+31,B,T.cool,4);tx(g,'+μ    '+sign(d,3)+' mm',src+43,B,n?21:23,T.cool);
      const left=n?295:488;
      line(g,left,B,left+31,B,T.accent,4);tx(g,'−μ    '+sign(-d,3)+' mm',left+43,B,n?21:23,T.accent);
    }else tx(g,'连续投影    −μ  到  +μ',src,B,24,T.cool);
    tx(g,'横向为飞行距离，竖直偏移已放大',src,n?590:532,n?20:21,T.dim,'left',500);
  }
  lab('spin',{
    code:'S2',sec:'6.2',anchor:'6.2.1',targets:['6.2.1','6.2.2','6.2.3'],
    title:'什么样的磁场能分开银原子束',short:'银原子束分裂',kind:'装置对照',
    intro:'给一束单速银原子设置磁场梯度。比较两种磁矩投影与经典连续取向的屏上分布，再把梯度改为零。',
    question:'即使磁场很强，只要它在束流附近空间均匀，屏上能出现两条分离的亮带吗？',
    steps:['选均匀磁场，先记下原子束在屏上的中心位置。','恢复梯度，依次比较两种投影和连续投影的预言。','将梯度反向，追踪同一颜色的磁矩投影和对应偏转。'],
    transfer:'保持磁矩、磁极长度和漂移距离，原子的入射速度加倍，偏转量怎样变？',
    answer:'通过磁极和漂移区的时间都减半。出口竖直速度因而减半，漂移距离上的竖直位移减到四分之一。磁极内部的竖直位移同样缩为四分之一。',
    theory:[
      ['梯度产生的力','近轴取 F_z = μ_z G，其中 G 是 z 分量沿 z 的梯度，单位 T/m。令 μ 为一个玻尔磁子，比较 μ_z = ±μ 和各向同性取向的连续投影。'],
      ['两段位移','磁极长度 l = 35 mm，出磁极后漂移 L = 200 mm。轴向速度为 v 时，匀加速段和匀速漂移段相加，屏上 z = μ_z G l(L+l/2)/(mv²)。'],
      ['屏上形状','理想窄束在两种投影下给出两个中心。经典各向同性时投影在 −μ 到 +μ 之间均匀分布。二者都与标准差 0.035 mm 的示意高斯响应卷积。']
    ],
    refs:'magnet ag nist',
    limit:'银原子质量按 107.8682 u 取平均。分支标的是磁矩投影，忽略核自旋、热速度分布、边缘场与沿程进动。右侧剖面各自按最大值归一，竖直尺度放大。装置尺寸和响应为教学设定。',
    initial:{G:200,v:500,classic:0},
    controls:[range('G','磁场梯度',-400,400,10,'T/m'),range('v','入射速度',350,750,10,'m/s'),
      choice('classic','投影模型',[[0,'两种投影'],[1,'经典连续投影']])],
    presets:[preset('均匀磁场',{G:0,v:500,classic:0}),preset('恢复梯度',{G:200,v:500,classic:0}),
      preset('经典预言',{G:200,v:500,classic:1}),preset('反转梯度',{G:-200,v:500,classic:0})],
    draw(g,s,{narrow:n},T){beamApparatus(g,n,s,T);},
    read(s){
      const d=deflection(s.G,s.v);
      return {stats:[['入射速度',s.v+' m/s'],[s.classic?'投影端点跨度':'两中心间距',fix(2*Math.abs(d),3)+' mm'],['+μ 偏移',sign(d,3)+' mm']],
        status:!s.G?'梯度为零，磁矩不引起竖直分束。改变梯度后再比较两种预言。':s.classic?
          '图中细线只抽取若干取向。屏上的连续带按全部投影计算，宽度受示意响应影响。':'蓝色为正磁矩投影，橙色为负投影。两中心很近时，仪器有限分辨率可能把两峰合在一起。'};
    },
    snapshot(s){
      const d=deflection(s.G,s.v);
      return {'投影':s.classic?'连续':'两种','梯度 (T/m)':s.G,'入射速度 (m/s)':s.v,'磁极长 (mm)':35,'漂移距离 (mm)':200,
        '正投影偏转 (mm)':rd(d,6),'负投影偏转 (mm)':rd(-d,6),'端点间距 (mm)':rd(2*Math.abs(d),6),'响应标准差 (mm)':sigma};
    }
  });

  // F1. The angular field is fixed. New events extend an immutable seeded sample.
  const modeText=['双缝相干','只开左缝','只开右缝','双缝去相干'];
  const seedFor=s=>s.seed+367*s.mode;
  const batchOf=s=>population(s.mode===0?1:0,seedFor(s));
  const binCenter=i=>(i-.5)*2*field/bins-field;
  function binState(s){
    const pop=batchOf(s),a=histogram(pop,s.total),cell=a[s.bin-1],frac=pop.bp[s.bin-1];
    return {pop,a,cell,frac};
  }
  function freqPose(n){return n?{x:50,w:482,y:82,h:208,cy:366,ch:173}:{x:71,w:838,y:75,h:205,cy:350,ch:132};}
  function freqDrawing(g,s,n,T){
    const {x,w,y,h,cy,ch}=freqPose(n),{pop,a,cell,frac}=binState(s);
    const unit=w/bins,x0=x+(s.bin-1)*unit,mid=x0+unit/2;
    const high=hCeil(Math.max(1,Math.max(...a),s.theory?Math.max(...pop.bp)*s.total:0));
    tx(g,'探测窗   '+modeText[s.mode],x,36,n?21:24,T.ink);
    tx(g,'累计  '+s.total+' 点',x+w,36,n?24:29,T.cool,'right');
    boxFill(g,x,y,w,h,grad(g,x,y,x,y+h,['#03111e','#061726','#03111e']));
    speckled(g,x,y,w,h);
    line(g,x,y,x+w,y,T.line,1.5);line(g,x,y+h,x+w,y+h,T.line,1.5);
    for(let i=-2;i<=2;i++){
      const XX=x+w*(.5+.1*i/field);
      line(g,XX,y,XX,y+h,T.line,1,[3,6]);
      line(g,XX,cy,XX,cy+ch,T.line,1,[3,6]);
    }
    boxFill(g,x0,y,unit,h,'#ffc67623');boxFill(g,x0,cy,unit,ch,'#ffc67624');
    for(let X of [x0,x0+unit])line(g,X,y,X,y+h,'#ffd28a87',1.2);
    fit(g,x,y,w,h,()=>eventDots(g,x,y,w,h,pop,s.total));
    if(!s.total)tx(g,'按运行或逐个加入',x+w/2,y+h/2,n?21:26,T.dim,'center');
    if(s.total&&s.total<=15)for(let i=0;i<s.total;i++){
      const px=x+w*pop.x[i],py=y+h*pop.y[i];
      circle(g,px,py,6.4,null,'#c7f1ffa0',1.6);
    }
    const row=cy-33;
    tx(g,'每格计数',x,row,n?20:22,T.ink);
    if(s.theory){line(g,x+(n?110:150),row,x+(n?137:186),row,T.accent,2.8,[5,4]);
      tx(g,'期望',x+(n?146:195),row,n?20:22,T.accent);}
    tx(g,'第 '+s.bin+' 格   '+cell+' 点',x+w,row,n?21:23,T.accent,'right');
    line(g,x,cy,x+w,cy,T.line,1.3);
    if(high>3)line(g,x,cy+ch*.5,x+w,cy+ch*.5,T.line,1,[3,6]);
    tx(g,high,x-9,cy,n?18:20,T.dim,'right',500);tx(g,'0',x-9,cy+ch,n?18:20,T.dim,'right',500);
    bars(g,x,cy,w,ch,a,high,T);
    if(s.theory&&s.total){
      const pts=Array.from(pop.bp,(q,j)=>[x+(j+.5)*unit,cy+ch*(1-s.total*q/high)]);
      path(g,pts,T.accent,2.8,false,[6,5]);
    }
    const v=cy+ch*(1-cell/high);
    if(cell)boxFill(g,mid-unit*.275,v,unit*.55,cy+ch-v,T.accent);
    head(g,mid,cy+ch-1,-PI/2,T.accent,n?10:12);
    ruler(g,x,w,cy+ch,field,.2,4,T,20,1);
    tx(g,'散射角  θ / mrad',x+w*.5,cy+ch+(n?61:58),21,T.dim,'center',500);
  }
  function speckled(g,x,y,w,h){M.speckle(g,x,y,w,h,.09);}
  lab('slit',{
    code:'F1',sec:'6.3',anchor:'6.3.3',targets:['6.3.1','6.3.2','6.3.3','6.3.4','5.3.5'],
    title:'逐个记录电子的双缝落点',short:'单电子累积',kind:'计数抽样',
    intro:'固定散射角窗口，看单次落点如何累积。点按一列，查看对应的分箱计数，再打开模型期望对照。',
    question:'只看到七个点时，你能预测下一次的准确位置，还是许多次之后的分布？',
    steps:['选前七个点，先猜继续累积时哪些区域会变密。','按到下一档，直到 6235 点，再打开期望线。','固定累计数，改成单缝或去相干双缝，重抽一批。'],
    transfer:'若左右两缝分别单开，能把两张归一化图按固定非负权重拼成相干双缝图吗？',
    answer:'在这里左右单缝的归一化包络相同，任何非负加权平均仍是该包络。相干双缝多了相位相关的干涉项，在包络内部也能出现接近零的计数谷。',
    theory:[
      ['实验参照','取正式发表的 600 eV 电子、缝宽 a = 62 nm、中心距 d = 272 nm。图 3 的五个累计数为 2、7、209、1004、6235。这里重新抽取落点，未复用实测图。'],
      ['角分布','波长 λ 约为 50.05 pm。令 A = πa sinθ/λ，单缝包络为 (sin A/A)²。相干双缝还要乘 1 + cos(2πd sinθ/λ)。去相干后干涉项消失。'],
      ['计数的分母','在 −0.46 至 +0.46 mrad 的固定窗口内归一，再分为 65 格。期望计数为每格概率乘累计事件数。单缝和去相干双缝在这个条件下形状相同，透射总量不在比较范围。'],
      ['怎样复测','同一批中后续画面包含先前记录，不能把几帧相加。重抽时用独立序列，单个坐标会变。直方图随计数范围调整纵轴，比较前先看刻度。']
    ],
    limit:'一维矩形缝远场近似，横轴为角度，纵向散点仅为分开显示事件。忽略透镜、缝高和挡片边缘。屏上只记到达位置。演示速率由用户选定，不代表真实探测率。',
    refs:'bach bachPDF far phase',
    initial:{mode:0,total:209,bin:33,theory:0,seed:12,rate:600,part:0,running:false},
    controls:[
      choice('mode','开缝方式',modeText.map((v,i)=>[i,v])),
      range('total','本批累计',0,6235,1,'点'),
      button(s=>s.total>=6235?'回到前两点':'到下一档',s=>{s.running=false;s.part=0;s.total=cases.find(v=>v>s.total)||2;}),
      button('同条件重抽',s=>{s.running=false;s.part=0;s.seed=(s.seed+1)>>>0;}),
      choice('rate','演示速率',[[5,'5 点/秒'],[100,'100 点/秒'],[600,'600 点/秒']]),
      choice('theory','模型期望',[[0,'隐藏'],[1,'叠加']]),range('bin','选取计数格',1,bins,1,'格')
    ],
    presets:[preset('前 2 点',{total:2,mode:0,theory:0}),preset('前 7 点',{total:7,mode:0,theory:0}),
      preset('209 点',{total:209,mode:0,theory:0}),preset('1004 点',{total:1004,mode:0,theory:0}),
      preset('6235 点',{total:6235,mode:0,theory:0})],
    change(s,k){if(['total','mode','preset'].includes(k)){s.running=false;s.part=0;}},
    tick(s,dt){
      if(s.total===6235){s.total=0;s.part=0;}
      s.part+=dt*s.rate;
      const add=Math.floor(s.part+1e-10);s.part=Math.max(0,s.part-add);s.total=Math.min(6235,s.total+add);
      if(s.total===6235){s.running=false;s.part=0;}
    },
    pointer(s,{x,narrow:n,phase}){if(phase==='up')return;const p=freqPose(n);s.bin=clamp(1+Math.floor((x-p.x)/p.w*bins),1,bins);},
    draw(g,s,{narrow:n},T){freqDrawing(g,s,n,T);},
    read(s){
      const a=binState(s),center=binCenter(s.bin);
      const stats=[['累计事件',s.total+' 点'],['格中心',sign(center,3)+' mrad'],['格内计数',a.cell+' 点']];
      if(s.theory)stats.push(['该格期望',fix(s.total*a.frac,2)+' 点']);
      else stats.push(['格内占比',s.total?pct(a.cell/s.total,2):'无样本']);
      const status=(s.total>=6235?'本批到达最后一档。再运行会从头累积。':'每秒演示 '+s.rate+' 个落点。')+
        '黄线选中第 '+s.bin+' 格，横轴是散射角。'+(s.theory?'虚线连接各格期望值。':'先挑一列读计数，再叠加期望。');
      const batch='当前为'+modeText[s.mode]+'第 '+(s.seed-11)+' 批。切换开缝方式时保留点数，按新条件另取落点。';
      return {stats,status:batch+status,note:'在同一批内回拨点数可重看。每格宽 '+fix(2*field/bins,5)+' mrad，纵向散点不作空间测量。'};
    },
    snapshot(s){
      const a=binState(s);
      return {'开缝方式':modeText[s.mode],'动能 (eV)':600,'缝宽 (nm)':62,'中心距 (nm)':272,'样本种子':seedFor(s),
        '演示速率 (点/秒)':s.rate,'累计数':s.total,'选中格':s.bin,'格中心 (mrad)':rd(binCenter(s.bin),6),
        '分箱宽度 (mrad)':rd(2*field/bins,7),'格内计数':a.cell,'模型格概率':rd(a.frac,7),'期望计数':rd(s.total*a.frac),
        '从左到右 65 格计数':Array.from(a.a).join(' | ')};
    }
  });

  // F2. A separate, free-space two-source example with a screen in micrometres.
  const f2state=s=>{
    const pm=wave(s.ev,false),dx=fringe(s.ev,s.d,s.L),span=s.b-s.a,per=span/s.n;
    return {pm,dx,span,per,est:per*s.d/s.L,err:100*(per/dx-1)};
  };
  function f2view(g,s,n,w,T){
    const {dx,span,per}=f2state(s);
    const x=n?40:55,W=w-2*x,Y=n?137:114,hh=n?100:88,A=n?319:268,B=n?460:402;
    const X=v=>x+W*(v+12)/24,xa=X(s.a),xb=X(s.b);
    const p=t=>Math.cos(PI*(24*t-12)/dx)**2;
    tx(g,s.ev+' eV',x,36,24,T.ink);
    tx(g,'缝距 '+s.d+' μm',w/2,36,n?21:24,T.dim,'center');
    tx(g,'屏距 '+fix(s.L,1)+' m',x+W,36,n?21:24,T.dim,'right');
    strip(g,x,Y,W,hh,p,T);
    for(let c of [xa,xb]){
      line(g,c,Y-25,c,Y+hh+6,T.accent,2.2);
      line(g,c,A-6,c,B,T.accent,2.2);
      head(g,c,Y+1,PI/2,T.accent,13);
      circle(g,c,Y+hh*.5,7,T.bg,T.accent,2);
    }
    const dimY=Y-24;
    if(xb-xa>27)arrow(g,xa,dimY,xb,dimY,T.accent,2,11,true);
    for(let j=1;j<s.n;j++){
      const pos=lerp(xa,xb,j/s.n);
      line(g,pos,dimY-7,pos,dimY+7,T.accent,1.8);
    }
    tx(g,'跨 '+s.n+' 段',x,dimY-23,21,T.accent);
    tx(g,fix(span,2)+' μm',x+W,dimY-23,23,T.accent,'right');
    tx(g,'相对强度',x,A-35,21,T.ink);
    tx(g,'左 '+fix(s.a,2)+'    右 '+sign(s.b,2)+' μm',x+W,A-35,n?20:22,T.ink,'right');
    line(g,x,A,x+W,A,T.line,1);line(g,x,(A+B)/2,x+W,(A+B)/2,T.line,1,[3,5]);
    tx(g,'1',x-10,A,20,T.dim,'right',500);tx(g,'0',x-10,B,20,T.dim,'right',500);
    curve(g,x,x+W,t=>B-(B-A)*p(t),'#83d4ff21',1,null,900,B);
    curve(g,x,x+W,t=>B-(B-A)*p(t),T.cool,3.2,null,900);
    for(let c of [xa,xb])circle(g,c,B-(B-A)*p((c-x)/W),5.5,T.accent,T.bg,1.7);
    ruler(g,x,W,B,12,n?4:2,4,T,20);
    tx(g,'屏上位置  y / μm',w/2,B+57,21,T.dim,'center',500);
    tx(g,'每段试读',x,n?571:512,n?23:25,T.dim);
    tx(g,fix(per,3)+' μm',x+W,n?571:512,n?32:35,T.accent,'right');
  }
  lab('slit',{
    code:'F2',sec:'6.3',anchor:'6.3.1',targets:['6.3.1','6.3.2','5.3.2'],
    title:'跨过几条亮纹量一次间距',short:'亮纹读尺',kind:'多段测量',
    intro:'在没有透镜的自由传播模型中，拖动两根黄线，对准两条亮纹的中心。数清跨过几个间隔，再用读数反算电子波长。',
    question:'从第一条亮纹的中心量到第五条的中心，要把总长度除以几？',
    steps:['选两米屏距，把黄线对准中心两边各第二条亮纹。','把跨越间隔数调成四，记录平均间距和反算波长。','保持电子动能和缝距不变，将屏距减半后复测。'],
    transfer:'若两端游标位置各有约 0.05 μm 的误差，量四段后求平均能怎样改善结果？',
    answer:'两端读数之差的最坏误差约为 0.10 μm。若间隔数无误，除以四后单段误差上限约为 0.025 μm。标尺整体比例误差不会因此消除。',
    theory:[
      ['窄缝近似','两缝等幅同相，中心距 d，屏距 L。靠近中心时两路程差约为 dy/L。相邻亮纹对应的程差增量为一个波长，所以 Δy ≈ λL/d。'],
      ['反算与预测','若跨度 S 对应 N 段，试读 Δy = S/N，反算 λ ≈ dS/(LN)。电子动能为 K 时，非相对论近似给出 λ = h/√(2mₑK)。'],
      ['量纲','d 和 Δy 以微米计，L 以米计，二者相乘再除以 L 的数值正好是 λ 的皮米数。1 pm 等于 10⁻¹² m。']
    ],
    limit:'独立教学设例。两条理想窄缝、中心附近的自由传播，不含透镜和有限缝宽包络。图中显示归一化强度，横轴固定为 ±12 μm。与 600 eV 装置的角分布分开。',
    refs:'free electron phase nist',
    initial:{ev:200,d:40,L:2,a:-8,b:8,n:4,check:0,grab:''},
    controls:[range('a','左游标',-12,0,.01,'μm',2),range('b','右游标',.01,12,.01,'μm',2),
      range('n','跨越间隔数',1,26,1,'段'),range('ev','电子动能',100,500,10,'eV'),
      range('d','两缝中心距',30,60,1,'μm'),range('L','屏距',1,2.5,.1,'m',1),
      choice('check','对照',[[0,'先量'],[1,'核对模型']])],
    presets:[preset('两米屏距',{ev:200,d:40,L:2,a:-8,b:8,n:4,check:0}),
      preset('屏距减半',{ev:200,d:40,L:1,a:-4,b:4,n:4,check:0}),preset('只量一段',{ev:200,d:40,L:2,a:0,b:4,n:1,check:0})],
    pointer(s,{x,w,narrow:n,phase}){
      if(phase==='up'){s.grab='';return;}
      const a=n?40:55,t=tick(clamp(24*(x-a)/(w-2*a)-12,-12,12),.01);
      if(phase==='down')s.grab=t<=0?'a':'b';
      if(s.grab==='a')s.a=Math.min(0,t);
      if(s.grab==='b')s.b=Math.max(.01,t);
    },
    draw(g,s,{narrow:n,w},T){f2view(g,s,n,w,T);},
    read(s){
      const m=f2state(s),k=Math.round(s.b/m.dx)-Math.round(s.a/m.dx);
      const close=Math.max(...[s.a,s.b].map(v=>Math.abs(v/m.dx-Math.round(v/m.dx))))<.035;
      let status='先把两条黄线放在两处亮纹中心。横线上的小刻度把当前跨度等分，检查它们是否对准中间各条亮纹。';
      if(close)status=k===s.n?'两个游标都接近亮纹，间隔数也一致。把屏距减半再量一次。':'游标已靠近亮纹。请数两端之间的间隔，别把亮纹总数填进去。';
      const stats=[['游标跨度',fix(m.span,2)+' μm'],['每段试读',fix(m.per,3)+' μm'],['试读换算',fix(m.est,2)+' pm']];
      if(s.check){stats.push(['模型间距',fix(m.dx,3)+' μm']);status='按动能算得波长 '+fix(m.pm,2)+' pm。当前间距相对偏差 '+sign(m.err,2)+'%。'+status;}
      return {stats,status};
    },
    snapshot(s){
      const m=f2state(s);return {'动能 (eV)':s.ev,'缝距 (μm)':s.d,'屏距 (m)':s.L,'左游标 (μm)':s.a,'右游标 (μm)':s.b,'间隔数':s.n,
        '试读间距 (μm)':rd(m.per,5),'模型间距 (μm)':rd(m.dx,5),'试读波长 (pm)':rd(m.est),'模型波长 (pm)':rd(m.pm)};
    }
  });

  // F3. The fixed angle window shows both the single-slit envelope and the fine modulation.
  function angleChart(g,s,n,w,T){
    const m=slitState(s.a,s.d),x=n?54:67,W=w-x-(n?34:56),X=v=>x+W*(v+1.2)/2.4;
    const Y=n?167:156,h=n?78:68,A=n?335:303,B=n?532:481;
    const k=n?421:652,left=(w-k)/2;
    const z=M.maskPair(g,left,60,k,46,s.a,s.d,T);
    bracket(g,z.left,z.right,46,T.cool,12,1.8);
    tx(g,'中心距 '+s.d+' nm',w/2,25,n?21:23,T.cool,'center');
    bracket(g,z.left-z.slit/2,z.left+z.slit/2,117,T.accent,-11,1.8);
    tx(g,'缝宽 '+s.a+' nm',z.left,136,n?20:22,T.accent,'center');
    tx(g,'600 eV',x+W,133,21,T.dim,'right',500);
    strip(g,x,Y,W,h,t=>m.intensity(2.4*t-1.2),T);
    const titleY=A-43;
    tx(g,'相对强度',x,titleY,n?21:23,T.ink);
    if(s.env){
      const p=n?206:327;
      line(g,p,titleY,p+37,titleY,T.accent,2.6,[7,5]);tx(g,'单缝包络',p+46,titleY,n?20:22,T.accent);
    }
    tx(g,sign(s.theta,3)+' mrad',x+W,titleY,n?20:23,T.dim,'right',500);
    for(let i=0;i<=2;i++){
      const y=lerp(B,A,i/2);
      line(g,x,y,x+W,y,T.line,1);
      tx(g,i===1?'0.5':String(i/2),x-9,y,19,T.dim,'right',500);
    }
    for(let i=-3;i<=3;i++){
      const xx=X(.3*i);line(g,xx,A,xx,B,T.line,1,[4,6]);
    }
    const fn=t=>B-(B-A)*m.intensity(2.4*t-1.2);
    curve(g,x,x+W,fn,'#68ccff21',1,null,1000,B);
    curve(g,x,x+W,fn,T.cool,2.9,null,1000);
    if(s.env){
      curve(g,x,x+W,t=>B-(B-A)*m.env(2.4*t-1.2),T.accent,2.7,[8,6],560);
      for(let u of [-m.zero,m.zero])circle(g,X(u),B,5,T.accent,T.bg,1.5);
    }
    const sx=X(s.theta);
    line(g,sx,Y,sx,Y+h,T.accent,2);line(g,sx,A,sx,B,T.ink,1.5,[5,4]);
    circle(g,sx,fn((s.theta+1.2)/2.4),5.4,T.ink,T.bg,1.8);
    ruler(g,x,W,B,1.2,.3,3,T,n?18:20,1);
    tx(g,'散射角  θ / mrad',x+W/2,B+60,21,T.dim,'center',500);
  }
  lab('slit',{
    code:'F3',sec:'6.3',anchor:'6.3.4',targets:['6.3.1','6.3.2','6.3.4'],
    title:'在同一把角尺上分开两层纹理',short:'缝宽和缝距',kind:'控制变量',
    intro:'上方是双缝的局部放大，下方是远场条纹和强度曲线。缝宽和中心距分别可调，横轴保持在同一角度范围。',
    question:'只把两缝的中心拉远，金色包络的第一处零点会跟着移动吗？',
    steps:['从原几何开始，在第一处包络零点附近点一下。','只加宽两缝，比较零点位置和中央细纹的间隔。','恢复缝宽再拉远两缝，观察刚才两个量各自怎样变。'],
    transfer:'若缝宽为 90 nm，中心距为 270 nm，为什么第三级相长位置还会是暗的？',
    answer:'第三级相长要求 d sinθ = 3λ。代入 d = 3a，得到 a sinθ = λ，恰好遇到单缝包络的第一个零点。该方向的总强度仍为零。',
    theory:[
      ['两层纹理','远场中令 A = πa sinθ/λ，B = πd sinθ/λ。双缝峰值归一的角强度为 (sin A/A)² cos²B。A = 0 处第一项取极限 1。'],
      ['两个尺度','单缝包络的第一处零点满足 a sinθ = λ。中央相邻调制极大之间的角距为 arcsin(λ/d)。乘上包络后，实际局部峰位可能有轻微偏移。'],
      ['固定角度','角尺固定在 ±1.2 mrad。若改用 d sinθ/λ 作横轴，改变 d 也会改变刻度，容易掩盖真正的角间隔变化。']
    ],
    refs:'bach bachPDF far peaks electron',
    limit:'初始几何取自正式发表的 600 eV 电子实验，其他参数为课堂对照。采用相干、等幅、理想矩形缝的远场模型。每图把中央峰归一，不比较透射总量。',
    initial:{a:62,d:272,theta:0,env:1},
    controls:[range('a','每条缝的宽度',45,145,1,'nm'),range('d','两缝中心距',180,460,1,'nm'),
      range('theta','读数角度',-1.2,1.2,.001,'mrad',3),choice('env','包络线',[[0,'隐藏'],[1,'显示']])],
    presets:[preset('原几何',{a:62,d:272}),preset('只加宽',{a:100,d:272}),preset('只拉远',{a:62,d:408}),
      preset('第三级缺失',{a:90,d:270,theta:.556,env:1})],
    pointer(s,{x,w,narrow:n,phase}){
      if(phase==='up')return;const a=n?54:67,b=w-(n?34:56);s.theta=tick(2.4*clamp((x-a)/(b-a))-1.2,.001);
    },
    draw(g,s,{narrow:n,w},T){angleChart(g,s,n,w,T);},
    read(s){
      const m=slitState(s.a,s.d);
      return {stats:[['包络首零角',fix(m.zero,3)+' mrad'],['中央调制间隔',fix(m.gap,3)+' mrad'],['游标相对强度',pct(m.intensity(s.theta),2)]],
        status:'当前游标 '+sign(s.theta,3)+' mrad。'+(s.env?'金色圆点标出包络的第一对零点。':'曲线只显示双缝的总强度。')+'改变几何时，游标仍停在同一方向。'};
    },
    snapshot(s){
      const m=slitState(s.a,s.d);return {'电子动能 (eV)':600,'波长 (pm)':rd(m.lambda*1000),'缝宽 (nm)':s.a,'中心距 (nm)':s.d,
        '读数角度 (mrad)':s.theta,'包络首零角 (mrad)':rd(m.zero,7),'中央调制间隔 (mrad)':rd(m.gap,7),
        '单缝包络':rd(m.env(s.theta),7),'相干调制':rd(m.mod(s.theta),7),'相对强度':rd(m.intensity(s.theta),7)};
    }
  });

  // A2. Distinct equilibrated configurations only; no particle is traced down either arm.
  function fluxView(g,s,n,w,T){
    const x=n?56:63,W=w-x-(n?38:51),R=x+W;
    const a=n?300:261,h=n?46:47,b=a+h+15,Y=n?473:419,B=n?547:489;
    const flux=s.f*FLUX;
    const f=t=>ab(5*t-2.5,s.f,s.V),ref=t=>ab(5*t-2.5,0,s.V);
    const left=n?37:43,region=n?222:439;
    M.fluxDiagram(g,left,n?66:55,region,n?114:126,s.f,T);
    tx(g,'两路电子波',left+region/2,n?28:25,n?21:23,T.cool,'center');
    tx(g,'磁通屏蔽区',left+region/2,n?212:213,21,T.dim,'center',500);
    const pos=n?315:580;
    tx(g,'磁通  Φ',pos,n?39:41,22,T.dim,'left',500);
    tx(g,sign(flux,3)+' fWb',pos,n?80:84,n?28:34,T.accent);
    tx(g,'磁相位差',pos,n?136:146,22,T.dim,'left',500);
    tx(g,sign(2*s.f,2)+' π',pos,n?177:191,n?30:36,T.ink);
    if(n){tx(g,'P 为参考亮纹周期',x,257,20,T.dim,'left',500);}
    const lx=x+64,L=W-64,m=lx+L*(s.probe+2.5)/5;
    for(const [y,fn,label] of [[a,ref,'参考'],[b,f,'当前']]){
      strip(g,lx,y,L,h,fn,T);tx(g,label,x-10,y+h*.5,21,T.ink);
      line(g,m,y-3,m,y+h+3,T.bg,5.8);line(g,m,y-3,m,y+h+3,T.accent,2.8);
    }
    tx(g,'当前相对强度',lx,Y-26,20,T.dim,'left',500);
    tx(g,pct(ab(s.probe,s.f,s.V)),R,Y-27,23,T.accent,'right');
    line(g,lx,Y,R,Y,T.line,1);tx(g,'1',lx-10,Y,19,T.dim,'right',500);tx(g,'0',lx-10,B,19,T.dim,'right',500);
    curve(g,lx,R,t=>B-(B-Y)*ref(t),T.dim,1.8,[5,6],540);
    curve(g,lx,R,t=>B-(B-Y)*f(t),T.cool,3,null,540);
    line(g,m,Y,m,B,T.accent,1.8);
    circle(g,m,B-(B-Y)*ab(s.probe,s.f,s.V),5,T.accent,T.bg,1.8);
    ruler(g,lx,L,B,2.5,1,4,T,19);
    tx(g,'屏上位置  x / P',lx+L/2,B+52,20,T.dim,'center',500);
  }
  lab('flux',{
    code:'A2',sec:'6.4',anchor:'6.4.1',targets:['6.4.1','6.4.2','6.3.1'],
    title:'绕过屏蔽磁通，比较条纹位置',short:'磁通与相移',kind:'干涉对照',
    intro:'上方通道围住屏蔽区。把同一根黄线留在屏上，同时看零磁通参考与当前图样，比较磁通相差半个和一个周期的读数。',
    question:'两路电子经过的区域磁场都可忽略，改变它们围住的磁通，还能改变亮纹位置吗？',
    steps:['选零磁通，把黄线对准中央亮纹，记录相对强度。','选半个周期，再选一个周期，读同一位置的两次强度。','将磁通改为负值，再把可见度调到零，比较两路图样。'],
    transfer:'两次实验的磁通增量分别为正、负半个周期，只比较末态的整幅屏纹，能判断方向吗？',
    answer:'不能。相位变化分别为 +π 和 −π，两者相差 2π，给出同一条纹图样。要分辨移动方向，可增加小于半周期的已知中间读数，并明确坐标正向。',
    theory:[
      ['相位约定','取使正磁通引入正相位差的环路方向。令 f = Φ/(h/e)，磁相位差为 2πf。改变电子环路的定向会改变符号。单电子的磁通周期 h/e 约为 4.136 fWb。'],
      ['屏上读数','P 为几何条纹周期，光程类比下取 u = x/P。归一到理想强度上限后，I = [1 + V cos 2π(u + f)]/2。参考曲线取 f = 0，可见度 V 与当前图相同。'],
      ['实验检验','日立研究团队的环形磁体实验用超导层屏蔽磁通。要排除沿电子路径的磁场力，仍需控制漏场。此处连续调量只用于相位模型。']
    ],
    refs:'phase ab nist',
    limit:'两路等强、几何相位稳定，蓝线表示相干通道，不提供单个电子的轨迹。点和叉只标正、负方向，不计磁通量子。每幅图均为静态比较，忽略调场过程中的感应场。',
    initial:{f:.25,probe:0,V:1},
    controls:[range('f','磁通 Φ/(h/e)',-1,1,.01,'',2),range('probe','探测位置',-2.5,2.5,.01,'P',2),
      choice('V','条纹可见度',[[1,'完全相干'],[.4,'40%'],[0,'无干涉']])],
    presets:[preset('零磁通',{f:0}),preset('半个周期',{f:.5}),preset('一个周期',{f:1}),preset('反向四分之一',{f:-.25})],
    pointer(s,{x,y,w,narrow:n,phase}){
      if(phase==='up'||y<(n?270:235))return;
      const a=(n?56:63)+64,b=w-(n?38:51);s.probe=tick(5*clamp((x-a)/(b-a))-2.5,.01);
    },
    draw(g,s,{narrow:n,w},T){fluxView(g,s,n,w,T);},
    read(s){return {stats:[['屏蔽磁通',sign(s.f*FLUX,3)+' fWb'],['磁相位差',sign(2*s.f,2)+' π'],
      ['参考强度',pct(ab(s.probe,0,s.V))],['当前强度',pct(ab(s.probe,s.f,s.V))]],
      status:'黄线在 x/P = '+sign(s.probe,2)+'。'+(s.V===0?'可见度为零，两行均匀，看不到相位差的变化。':
        '上排取零磁通。下方虚线为参考，实线为当前。拖动黄线或调磁通，比较同一位置。')};},
    snapshot(s){return {'磁通 (h/e)':s.f,'磁通 (fWb)':rd(s.f*FLUX,6),'相位差 (π)':rd(2*s.f,2),'可见度':s.V,'探测位置 (P)':s.probe,
      '参考相对强度':rd(ab(s.probe,0,s.V),6),'当前相对强度':rd(ab(s.probe,s.f,s.V),6)};}
  });

})(globalThis.QM);


;
(function(Q){
  'use strict';
  // Three small, independent activities. Everything here uses the current setting, never the previous frame.
  const M=Q.measure;
  const {PI,clamp,fix,sign,tx,boxFill,line,path,circle,ellipse,grad,fan,arrow,head,bracket}=M;
  const pct=a=>fix(100*clamp(a),2)+'%';
  const round=(a,n=6)=>Number(a.toFixed(n));
  const choice=(key,label,options)=>({type:'choice',key,label,options});
  const range=(key,label,min,max,unit,options={})=>({type:'range',key,label,min,max,step:1,unit,digits:0,...options});
  const preset=(label,values)=>({label,values});
  function register(theme,config){
    const {draw}=config;
    Q.addLab({...M.colors(theme),...config,draw(g,s,f){
      g.save();
      try{
        g.lineJoin='round';g.lineCap='round';
        const T=M.themes[theme];
        boxFill(g,0,0,f.w,f.h,T.bg);draw(g,s,f,T);
      }finally{g.restore();}
    }});
  }

  // R4. Use integer twelfths of a gram for comparisons, so a rounded label cannot trigger balance.
  function gcd(a,b){while(b){const t=b;b=a%b;a=t;}return a;}
  const grams=a=>fix(a/12,2)+' g';
  function weigh(s){
    const x=[36,48],y=[s.parts*6,s.parts*(s.pair?12:16)],i=s.base,j=1-i;
    const d=y[i]-x[i],r=gcd(y[j],x[j]);
    return {x,y,i,j,d,ok:d===0,name:s.pair?'丙':'乙',label:'XY'[i],other:'XY'[j],ratio:(y[j]/r)+' 比 '+(x[j]/r)};
  }
  function pan(g,x,y,span,mass,label,ink,T,n){
    const r=n?61:75;
    for(let j of [-1,1]){
      line(g,x,y,x+j*r,y+span,'#6b5235',2.4);
      line(g,x,y,x+j*r*.52,y+span,'#b79255',1.3);
    }
    circle(g,x,y,7,'#654423','#d1ae77',2.2);
    circle(g,x,y,2,'#f7e1ad');
    const y0=y+span;
    // The mass is read from its label. The brass pan and sample block are diagrammatic.
    const q=clamp(mass/192),a=r*.49,b=19+19*q;
    boxFill(g,x-a,y0-b,2*a,b,grad(g,x-a,0,x+a,0,[ink,'#4c6570',ink]));
    ellipse(g,x,y0-b,a,5,'#e7cca3','#795e37',1.3);
    g.beginPath();g.moveTo(x-r-3,y0);g.quadraticCurveTo(x,y0+39,x+r+3,y0);
    g.closePath();g.fillStyle=grad(g,x-r,0,x+r,0,['#775328','#c29550','#e1c385','#ac7938','#563b22']);
    g.fill();g.strokeStyle='#695132';g.lineWidth=1.7;g.stroke();
    line(g,x-r-4,y0,x+r+4,y0,'#604224',3.4);
    tx(g,label+'   '+grams(mass),x,y0+46,n?22:25,T.ink,'center');
  }
  function balance(g,X,Y,a,T,n){
    const span=n?170:199,h=n?87:104,base=n?317:386;
    const ang=.138*Math.tanh(a.d/Math.max(26,a.x[a.i]*.6)),dx=span*Math.cos(ang),dy=span*Math.sin(ang);
    const warm=grad(g,X-14,0,X+14,0,['#4c3423','#c8995d','#8c602e','#e0bc78','#81572d']);
    const ink=a.i===0?T.cool:T.accent;
    boxFill(g,X-14,Y,28,base-Y-15,warm);
    path(g,[[X-17,base-49],[X+17,base-49],[X+44,base-9],[X-44,base-9]],warm,0,true);
    boxFill(g,X-68,base-16,136,13,'#725331');line(g,X-73,base,X+73,base,'#36281a',4);
    // Read the sign of the imbalance from the pointer, not the angle as a force calibration.
    const r=n?55:65;
    g.beginPath();g.arc(X,Y,r,-PI*.5-.68,-PI*.5+.68);g.lineWidth=2.4;g.strokeStyle='#83643f';g.stroke();
    for(let j=-4;j<=4;j++){
      let t=j*.155;const k=r+(j===0?13:7);
      line(g,X+r*Math.sin(t),Y-r*Math.cos(t),X+k*Math.sin(t),Y-k*Math.cos(t),j===0?ink:'#88673f',j===0?3.3:1.9);
    }
    arrow(g,X,Y,X+r*Math.sin(ang*3.45),Y-r*Math.cos(ang*3.45),a.ok?T.cool:T.accent,3,12);
    line(g,X-dx,Y-dy,X+dx,Y+dy,'#473322',13);
    line(g,X-dx,Y-dy-2,X+dx,Y+dy-2,'#c89c5e',5.4);
    circle(g,X,Y,19,'#9d6f35','#573a24',2.6);circle(g,X,Y,8,'#efce8c','#54321c',2);
    pan(g,X-dx,Y-dy,h,a.x[a.i],'甲',ink,T,n);
    pan(g,X+dx,Y+dy,h,a.y[a.i],a.name,ink,T,n);
    const word=a.ok?'等量':a.d>0?a.name+'偏重':'甲偏重';
    const y=Y+(n?53:62);
    boxFill(g,X-51,y-19,102,37,'#fffdf7');g.strokeStyle='#b9a181';g.lineWidth=1.6;g.strokeRect(X-51,y-19,102,37);
    tx(g,word,X,y,n?20:22,a.ok?T.cool:T.accent,'center');
  }
  function aliquot(n,w){return {x:n?29:47,w:w-(n?58:94),y:n?552:481,h:n?39:45};}
  function massChart(g,s,w,n,T){
    const a=weigh(s),ink=a.i===0?T.cool:T.accent,other=a.i===0?T.accent:T.cool;
    const X=n?280:303,Y=n?136:149,Q=n?32:631;
    tx(g,'天平比较 '+a.label,n?25:45,n?31:40,n?24:27,ink);
    tx(g,'甲与'+a.name+'   等臂示意',n?535:561,n?31:40,n?20:21,T.dim,'right',500);
    balance(g,X,Y,a,T,n);
    if(!n)line(g,590,33,590,391,T.line,1.7);
    const R=w-(n?31:44),header=n?352:44,massMax=a.j===1?16:6;
    if(n)line(g,Q,332,R,332,T.line,1.6);
    tx(g,'另一种元素  '+a.other,Q,header,n?22:25,other);
    if(n)tx(g,a.ok?a.name+' 对甲   '+a.ratio:'先让 '+a.label+' 等量',R,header,22,a.ok?other:T.dim,'right');
    for(let j of [0,1]){
      const y=n?399+j*55:107+j*96,mass=(j?a.y:a.x)[a.j],name=j?a.name:'甲';
      tx(g,name,Q,y,23,T.ink);
      tx(g,grams(mass),R,y,n?23:26,T.ink,'right');
      const x=n?Q+47:Q,y0=n?y-8:y+23,L=n?R-x-121:R-Q;
      boxFill(g,x,y0,L,16,'#dadbd0');
      boxFill(g,x,y0,L*mass/(massMax*12),16,other);
      for(let t=1;t<4;t++)line(g,x+L*t/4,y0,x+L*t/4,y0+16,'#f5f1e8',1.6);
    }
    if(!n){
      line(g,Q,269,R,269,T.line,1.4);
      tx(g,a.other+' 的质量比    '+a.name+' 对甲',Q,307,21,T.dim);
      tx(g,a.ok?a.ratio:'先让 '+a.label+' 等量',Q,359,a.ok?36:28,a.ok?other:T.ink);
    }
    const bar=aliquot(n,w);
    const nme=a.name+'样品    取 '+s.parts+' / 12';
    line(g,bar.x,bar.y-80,bar.x+bar.w,bar.y-80,T.line,1.6);
    tx(g,nme,bar.x,bar.y-40,n?22:25,T.ink);
    tx(g,'点按或拖动取样',bar.x+bar.w,bar.y-40,n?20:22,T.dim,'right',500);
    for(let i=0;i<12;i++){
      const W=bar.w/12,x=bar.x+i*W,active=i<s.parts;
      boxFill(g,x+2,bar.y,W-4,bar.h,active?ink:'#e3e1d8');
      tx(g,i+1,x+W/2,bar.y+bar.h/2,20,active?'#fffdf5':T.dim,'center');
    }
    head(g,bar.x+bar.w*s.parts/12-2,bar.y-2,PI/2,ink,12);
  }
  register('orbit',{
    code:'R4',sec:'4.3',anchor:'4.3.1',targets:['4.3.1'],title:'把两份称量放到同一基准',short:'倍比称量',kind:'取样配平',
    intro:'甲样品不动。把另一份均匀样品分成十二等份，点取其中几份，让天平两边指定元素的质量相同，再读另一种元素的质量比。',
    question:'乙整份样品中的 Y 是甲的四倍。只比较与同样多的 X 结合的 Y，仍然是四倍吗？',
    steps:['选甲和乙，天平只比较 X，先看哪边较重。','点下方取样条，让天平平衡，再读 Y 的质量比。','改为固定 Y，重新取样，比较两份样品中 X 的质量。'],
    transfer:'把乙换成丙，丙含 6 g 的 X 和 12 g 的 Y。固定 X 后，丙和甲结合的 Y 是几比几？',
    answer:'甲含 3 g 的 X 和 4 g 的 Y。丙取一半就含 3 g 的 X 和 6 g 的 Y。基准相同后，6 比 4 约成 3 比 2，倍比也可以是两个小整数之比。',
    theory:[
      ['从组成到称量','以道尔顿的原子论为线索，两元素形成不同化合物时，固定其中一种元素的质量，另一种元素的质量可成简单整数比。'],
      ['同一基准','设整份乙含 X 质量 b，整份甲含 X 质量 a。取乙的 a/b 后，乙中 X 和 Y 都按相同比例缩小。只有基准相等后，才能直接比较另一种元素。'],
      ['可推出什么','相同基准下 Y 的质量比为 2 比 1，支持按整数个数结合的解释。仅凭这个倍数，不能唯一断定两种分子式就是 XY 和 XY₂。']
    ],
    limit:'甲、乙、丙是理想二元化合物的教学数据。每份按同一组成等比例取样。天平只画组分分析后指定元素的等效质量，倾角表示哪端较重。计算使用未取整的质量。',
    refs:[
      ['道尔顿 · 《化学哲学新体系》第三章，化学合成，1808 年原文选段','https://web.lemoyne.edu/Giunta/dalton.html'],
      ['OpenStax 化学第 2 版 · §2.1 倍比定律与质量基准，例 2.2','https://openstax.org/books/chemistry-2e/pages/2-1-early-ideas-in-atomic-theory']
    ],
    initial:{pair:0,base:0,parts:12},
    controls:[choice('pair','比较样品',[[0,'甲与乙'],[1,'甲与丙']]),choice('base','天平比较',[[0,'X 的质量'],[1,'Y 的质量']]),
      range('parts','取用份数',1,12,'份',{format:v=>v+' / 12'})],
    presets:[preset('两份原样',{pair:0,base:0,parts:12}),preset('等量 X',{pair:0,base:0,parts:6}),
      preset('改用 Y',{pair:0,base:1,parts:6}),preset('换成丙',{pair:1,base:0,parts:12})],
    pointer(s,{x,y,w,narrow:n,phase}){
      const a=aliquot(n,w);if(phase==='up'||y<a.y-21||y>a.y+a.h+21)return;
      s.parts=clamp(Math.ceil(12*(x-a.x)/a.w),1,12);
    },
    draw(g,s,{w,narrow:n},T){massChart(g,s,w,n,T);},
    read(s){
      const a=weigh(s),whole=s.pair?12:16,other=a.other;
      const status=a.ok?'两边的 '+a.label+' 都是 '+grams(a.x[a.i])+'。现在用'+a.name+'中 '+other+' 的质量除以甲中 '+other+' 的质量。':
        a.name+'中的 '+a.label+' 比甲'+(a.d>0?'多 ':'少 ')+grams(Math.abs(a.d))+'。'+(a.d>0?'少取几份':'多取几份')+'，让两边的 '+a.label+' 先等量。';
      return {stats:[['基准差值',sign(a.d/12,2)+' g'],['甲中 '+other,grams(a.x[a.j])],[a.name+'中 '+other,grams(a.y[a.j])],[other+' 质量比',a.ok?a.ratio:'待配平']],
        status,extra:[['样品','X (g)','Y (g)','合计 (g)'],['甲整份','3.00','4.00','7.00'],[a.name+'整份','6.00',fix(whole,2),fix(6+whole,2)],
          [a.name+'取样',fix(a.y[0]/12,2),fix(a.y[1]/12,2),fix((a.y[0]+a.y[1])/12,2)]]};
    },
    snapshot(s){
      const a=weigh(s);
      return {'固定元素':a.label,'对照样品':a.name,'取用份数':s.parts,'总份数':12,'甲 X (g)':3,'甲 Y (g)':4,
        '对照 X (g)':round(a.y[0]/12),'对照 Y (g)':round(a.y[1]/12),'对照减甲 (g)':round(a.d/12),
        '比较元素':a.other,'等基准质量比':a.ok?a.ratio:'待配平'};
    }
  });
  // D3. Four orthogonal sites and their complete energy basis. Only a coordinate system changes.
  const index=[0,1,2,3],S=Math.SQRT1_2;
  const U=index.map(j=>index.map(k=>Math.sqrt(2/5)*Math.sin(PI*(j+1)*(k+1)/5)));
  const prepNames=['只在格点 1','格点 1、2 同相','格点 1、2 差 90°'];
  const methodNames=['格点基','只换态','同步换基'];
  function project(s){
    const j=s.site-1,m=s.method===2?s.keep:4;
    const real=s.prep===0?[1,0,0,0]:s.prep===1?[S,S,0,0]:[S,0,0,0],imag=s.prep===2?[0,S,0,0]:[0,0,0,0];
    const dot=(u,v,n)=>u.slice(0,n).reduce((a,b,i)=>a+b*v[i],0);
    const transform=v=>s.method===0?v:index.map(n=>dot(v,U.map(row=>row[n]),4));
    const cr=transform(real),ci=transform(imag);
    const u=s.method===2?U[j]:index.map(n=>j===n?1:0);
    const detector=u.map(x=>u.map(y=>x*y));
    const p=real[j]**2+imag[j]**2;
    const prob=dot(u,cr,m)**2+dot(u,ci,m)**2;
    const weight=dot(cr,cr,m)+dot(ci,ci,m);
    return {j,m,cr,ci,u,detector,p,prob,weight,real,imag};
  }
  function siteAxis(n,w){
    const left=n?73:129,step=(w-2*left)/3;
    return index.map(k=>left+k*step);
  }
  function basisView(g,s,w,n,T){
    const a=project(s),margin=n?23:39,R=w-margin,centers=siteAxis(n,w),y=n?94:96;
    const accent=s.method===1?'#ffb182':T.cool;
    tx(g,prepNames[s.prep],margin,31,n?21:24,T.ink);
    tx(g,'探头    格点 '+s.site,R,31,n?21:24,T.accent,'right');
    line(g,centers[0],y,centers[3],y,T.line,9);
    line(g,centers[0],y-1,centers[3],y-1,T.dim,1.2);
    for(let j of index){
      const x=centers[j],p=a.real[j]**2+a.imag[j]**2;
      circle(g,x,y,25,T.back,T.dim,1.5);
      if(p>0){
        circle(g,x,y,24*Math.sqrt(p),fan(g,x-6,y-9,32,[T.cool,'#2c98ac','#1b5877']));
      }
      tx(g,j+1,x,y,22,p>0?T.bg:T.ink,'center');
      if(j===a.j){
        for(let q of [0,1,2,3]){
          g.beginPath();g.arc(x,y,34,PI*.5*q+.09,PI*.5*(q+1)-.09);g.strokeStyle=T.accent;g.lineWidth=3;g.stroke();
        }
        head(g,x,y+29,-PI*.5,T.accent,12);
      }
    }
    line(g,margin,146,R,146,T.line,1.4);
    const x0=n?241:444,W=R-x0,dx=W*.25;
    const A=n?230:222,h=n?51:47;
    const cols=n?[29,93,181]:[70,194,318];
    tx(g,s.method?'能量基振幅':'格点振幅',margin,177,n?22:24,T.ink);
    tx(g,'探测投影',x0+5,177,n?22:24,T.ink);
    tx(g,s.method===1?'仍用格点基':s.method===0?'格点基':a.m===4?'能量基':'保留 '+a.m+' 项',R,177,n?19:23,accent,'right');
    for(let j=0;j<3;j++)tx(g,['序号','实部','虚部'][j],cols[j],A,n?18:21,T.dim,'center',500);
    for(let j of index)tx(g,j+1,x0+dx*(j+.5),A,n?19:21,T.dim,'center',500);
    line(g,n?229:406,201,n?229:406,A+4*h+23,T.line,1.3);
    function scalar(v,x,y,active){
      const col=!active?T.line:Math.abs(v)<.0001?T.dim:v<0?T.accent:T.cool;
      tx(g,active?(Math.abs(v)<.0001?'0':fix(v,3)):'—',x,y,n?19:23,active?col:T.dim,'center',active?600:500);
    }
    for(let i of index){
      const yy=A+(i+1)*h;
      tx(g,i+1,cols[0],yy,n?20:22,T.dim,'center',500);
      scalar(a.cr[i],cols[1],yy,i<a.m);scalar(a.ci[i],cols[2],yy,i<a.m);
      if(i<3)line(g,margin,yy+h*.5,n?216:385,yy+h*.5,T.line,1);
      for(let j of index){
        const active=i<a.m&&j<a.m,key=a.detector[i][j],x=x0+dx*j,y0=yy-h/2;
        const col=key<0?'232,151,89':'67,178,203',alpha=.08+.38*Math.min(1,Math.abs(key)*2.6);
        boxFill(g,x+2,y0+2,dx-4,h-4,active?'rgba('+col+','+alpha+')':'#132332');
        if(active)tx(g,Math.abs(key)<.00001?'0':fix(key,2),x+dx*.5,yy,n?19:22,Math.abs(key)<.00001?T.dim:T.ink,'center',Math.abs(key)<.00001?500:600);
        else line(g,x+12,yy,x+dx-12,yy,T.line,1.6);
      }
    }
    const base=n?483:447;
    line(g,margin,base,R,base,T.line,1.4);
    const label=s.method===1?'错配试算':a.m<4?'截断估计':'完整计算';
    for(let j of [0,1]){
      const x=j?w*.54:margin,c=j?accent:T.ink;
      tx(g,j?label:'原位置概率',x,base+(n?34:31),n?21:22,j?c:T.dim);
      tx(g,pct(j?a.prob:a.p),x,base+(n?87:77),n?38:39,c);
    }
    line(g,w*.5,base+20,w*.5,base+(n?105:94),T.line,1.4);
  }
  register('wave',{
    code:'D3',sec:'5.3',anchor:'5.3.1',targets:['5.3.1','5.2.8'],title:'换了表象，探头还在原位吗',short:'同一探头换基',kind:'表象核对',
    intro:'四个格点连成一条开链。选定金色探头的位置，比较同一时刻的三种写法，找出哪一次只换了态的坐标。',
    question:'原来确定在第一个格点，换成能量基以后，同一个位置探头的命中率会降到约 14% 吗？',
    steps:['选只在格点 1 的初态，先记下格点基的结果。','点“只换态”，再同步换基，观察探测投影的变化。','先只留两个能量项，再逐项补齐，看误差怎样变。'],
    transfer:'探测格点 2，初态只在格点 1。若仅保留前两个能量项，为什么会得到一个非零数？',
    answer:'用完整的四个能量本征态展开时，各项在格点 2 恰好相消。截断只保留一部分贡献，余下的振幅不一定为零。逐项补回后应恢复原位置概率。',
    theory:[
      ['历史问题','薛定谔在 1926 年讨论波动力学和矩阵力学的关系。这里用四个离散位置代替连续坐标，在同一时刻把同一组物理量写入两套基。'],
      ['格点到能量','取相邻格点之间的矩阵元为 −J，其余为零，J 为正。开链两端外的振幅为零。第 k 个归一化能量态在格点 j 上的分量为 Uⱼₖ = √(2/5) sin(jkπ/5)，j、k 取 1 到 4。'],
      ['两个变换','态列向量变为 c = Uᵀψ。位置 j 的投影矩阵 P 只有第 j 个对角元为 1，同步换基后为 UᵀPU。若仍用 P，就读成了第 j 个能量态的概率。'],
      ['截断检查','正确位置概率等于前述各项 Uⱼₖ cₖ 的和的模平方。只留前几项时不重新归一。保留权重为所留各项 |cₖ|² 之和，完整基时等于 1。']
    ],
    limit:'单粒子四格点开链。圆点只标原态所在格点，光圈标探头，连线表示相邻耦合。蓝色为正，橙色为负。矩阵元按显示精度取舍，横杠表示被截去的项。错配和截断仅供查错。',
    refs:[
      ['玻恩 · 1954 年诺贝尔讲演第 6 页，薛定谔与两种力学表述','https://www.nobelprize.org/uploads/2018/06/born-lecture.pdf#page=6'],
      ['麻省理工学院代数学讲义 · §9.3 线性算符的换基公式','https://ocw.mit.edu/courses/res-18-011-algebra-i-student-notes-fall-2021/mit18_701f21_full_lec_new.pdf#page=40'],
      ['Joglekar 等 · 第 3 页式 (3) 后，取 γ = 0 的开边界紧束缚链','https://arxiv.org/pdf/1008.2968#page=3']
    ],
    initial:{prep:0,site:1,method:0,keep:4},
    controls:[
      choice('method','计算方式',[[0,'格点基'],[1,'只换态'],[2,'同步换基']]),
      choice('prep','制备',[[0,'只在格点 1'],[1,'两点同相'],[2,'两点相差 90°']]),
      choice('site','探测格点',[[1,'1'],[2,'2'],[3,'3'],[4,'4']]),
      range('keep','保留低能项',1,4,'项',{show:s=>s.method===2})
    ],
    presets:[preset('格点起点',{prep:0,site:1,method:0,keep:4}),preset('只换态的错例',{prep:0,site:1,method:1,keep:4}),
      preset('两项截断',{prep:0,site:2,method:2,keep:2}),preset('复系数对照',{prep:2,site:2,method:2,keep:4})],
    pointer(s,{x,y,w,narrow:n,phase}){
      if(phase==='up'||y<52||y>139)return;
      const a=siteAxis(n,w);
      s.site=clamp(Math.round((x-a[0])/(a[1]-a[0]))+1,1,4);
    },
    draw(g,s,{narrow:n,w},T){basisView(g,s,w,n,T);},
    read(s){
      const a=project(s);
      const status=s.method===0?'上方四个格点可点选。保留制备和探头位置，先只换态，再让探测投影同步换基。':
        s.method===1?'当前错用原来的位置矩阵，读到第 '+s.site+' 个能量态的概率。选“同步换基”恢复位置探测。':
        a.m===4?'四个能量项已补齐。比较两种表象中的位置概率，再试着截去一项。':'当前只合并前 '+a.m+' 个振幅，未重新归一。把保留项增加到四，再读同一位置。';
      return {stats:[['格点参考',pct(a.p)],[s.method===1?'错配结果':a.m<4?'截断试算':'当前概率',pct(a.prob)],['保留权重',pct(a.weight)]],
        status,note:'图中系数四舍五入显示，计算保留原精度。两点制备各占一半，后一格相位相对前一格为 0° 或 +90°。'};
    },
    snapshot(s){
      const a=project(s);
      return {'制备':prepNames[s.prep],'探测格点':s.site,'计算方式':methodNames[s.method],'保留项数':a.m,
        '保留权重':round(a.weight,9),'参考概率':round(a.p,9),'当前试算':round(a.prob,9),'试算减参考':round(a.prob-a.p,9)};
    }
  });

  // A3. A toy discrete walk, not a drawing of any particular particle in flight.
  // In the (+,−) basis a Hadamard step has a minus sign only for − to −.
  const schedule=[[],[2],[1,2,3]],names=['甲','乙','丙'],modes=['只看出口','另记第二步','每步都记录'];
  const paths=[[1,-1,-1,1],[-1,1,-1,1],[-1,-1,1,1]].map((moves,i)=>{
    let last=-1,weight=1,x=[0];
    for(let step of moves){
      if(last<0&&step<0)weight*=-1;
      x.push(x[x.length-1]+step);last=step;
    }
    return {x,weight,name:names[i]};
  });
  function analysis(s){
    const times=schedule[s.record],map=new Map();
    paths.forEach((p,i)=>{
      const key=times.map(t=>p.x[t]).join('/');
      if(!map.has(key))map.set(key,{members:[],amp:0,record:p.x});
      const row=map.get(key);
      row.members.push(i);row.amp+=p.weight;
    });
    const groups=Array.from(map.values());
    const active=groups[s.receipt%groups.length];
    const total=groups.reduce((a,b)=>a+b.amp**2,0);
    const match=active.members.includes(s.focus);
    const log=times.length?times.map(t=>sign(active.record[t],0)).join('，'):'没有中间记录';
    return {times,groups,active,total,match,log};
  }
  function walkLayout(w,n){
    const x=n?67:88,W=w-x-(n?70:113),mid=n?169:163,h=54;
    return {x,W,X:t=>x+W*t/4,Y:j=>mid-h*j};
  }
  function drawWalk(g,s,w,n,T){
    const {times,groups,active,total,match}=analysis(s);
    const {x,W,X,Y}=walkLayout(w,n);
    const margin=n?25:43,bottom=Y(-2),end=X(4);
    line(g,margin,33,margin+40,33,T.cool,4,[9,7]);
    tx(g,'候选'+names[s.focus],margin+52,33,n?22:24,T.cool);
    circle(g,w-margin-(n?109:119),33,7,T.accent);
    tx(g,'记录样例',w-margin,33,n?22:24,T.accent,'right');
    tx(g,'位置 / 格',margin,72,n?18:20,T.dim,'left',500);
    tx(g,'出口 D    回到 0，末步为正向',w-margin,72,n?19:21,T.dim,'right',500);
    for(let j=-2;j<=1;j++){
      line(g,x,Y(j),end,Y(j),T.line,1.45,j?[4,6]:null);
      tx(g,sign(j,0),x-16,Y(j),n?19:21,T.dim,'right',500);
    }
    for(let j=0;j<=4;j++){
      line(g,X(j),Y(1),X(j),bottom,T.line,1.3);
      tx(g,j,X(j),bottom+25,20,T.dim,'center',500);
    }
    tx(g,'步数',end+14,bottom+24,n?19:21,T.dim,'left',500);
    for(let t of times){
      const px=X(t);
      boxFill(g,px-14,Y(1)-9,28,bottom-Y(1)+18,'#ffcf7713');
      line(g,px,Y(1)-7,px,bottom+7,'#f7be6a93',1.5,[4,5]);
    }
    for(let id of [0,1,2])if(id!==s.focus){
      const pts=paths[id].x.map((v,t)=>[X(t),Y(v)]);
      path(g,pts,'#7f80a4',2.7,false,[5,7]);
    }
    const pts=paths[s.focus].x.map((v,t)=>[X(t),Y(v)]);
    path(g,pts,T.bg,7.5);path(g,pts,T.cool,4.2,false,[10,8]);
    for(let [u,v] of pts)circle(g,u,v,5,T.bg,T.cool,2);
    for(let t of [...times,4]){
      const px=X(t),py=Y(active.record[t]);
      circle(g,px,py,11,T.bg,T.accent,2.3);circle(g,px,py,5.8,T.accent);
    }
    tx(g,'D',end+19,Y(0),25,T.accent);
    const y=n?330:319,grpW=(w-2*margin)/groups.length;
    line(g,margin,y,w-margin,y,T.line,1.8);
    tx(g,'相同记录归为一组',margin,y+28,n?20:21,T.dim,'left',500);
    tx(g,'各组对出口概率的贡献',w-margin,y+28,n?19:21,T.dim,'right',500);
    const h1=n?73:68,h2=n?116:111;
    groups.forEach((row,i)=>{
      const q=margin+(i+.5)*grpW,selected=row===active;
      const col=selected?T.accent:T.ink;
      if(i)line(g,q-grpW/2,y+h1-14,q-grpW/2,y+h2+16,T.line,1.7);
      tx(g,row.members.map(v=>names[v]).join('、'),q,y+h1,n?23:25,col,'center');
      tx(g,(row.amp*row.amp)+' / 16',q,y+h2,n?27:32,col,'center');
      if(selected)line(g,q-53,y+h2+24,q+53,y+h2+24,T.accent,2.6);
    });
    const foot=n?509:480;
    line(g,margin,foot,w-margin,foot,T.line,1.6);
    tx(g,'候选'+names[s.focus]+(match?'相容':'不符'),margin,foot+(n?35:38),n?24:26,match?T.cool:'#ffb398');
    tx(g,'出口总概率',w-(n?178:225),foot+(n?35:38),n?20:23,T.dim,'right',500);
    tx(g,total+' / 16',w-margin,foot+(n?35:36),n?32:38,T.ink,'right');
    if(n)tx(g,'第 0 步标出制备位置，虚线只表示候选。',margin,591,19,T.dim,'left',500);
  }
  register('flux',{
    code:'A3',sec:'5.4',anchor:'5.4.1',targets:['5.4.1','5.4.3'],
    title:'只看一个出口，能认出哪条路',short:'路径与记录',kind:'记录辨析',
    intro:'四步离散量子行走有三条候选通向出口 D。先切换高亮虚线，再改变实际记录的步数，看哪些候选仍与同一份记录相容。',
    question:'在图上选中一条候选，和让探测器真的多记一次位置，会产生同样的结果吗？',
    steps:['只看出口时轮流选甲、乙、丙，留意总概率。','改成另记第二步，比较甲和乙在这一步的位置。','换一份记录样例，再逐步记录，检查还能区分几条。'],
    transfer:'第二步的位置已由仪器区分并保留。只要不打开记录，出口概率就会恢复到未测的值吗？',
    answer:'不会。这里的记录存成相互正交的标记，哪怕没有人查看，不同记录之间也不能再相干相加。要恢复干涉，需要改变装置条件，单纯不读记录做不到。',
    theory:[
      ['费曼提出的问题','1948 年的时空表述把能到达同一终点的不同可能性纳入振幅求和。这里改用有限的四步网络，观察改变记录方式会怎样改变求和分组。'],
      ['一步的规则','初始位置为 0，内部方向为负。每步先等幅分成正、负两路，再各移动一格。每个分支振幅的绝对值为 1/√2，仅负向接负向时带负号。'],
      ['选定出口','D 要求第四步到位置 0 且末步为正向。三条候选的振幅按甲、乙、丙排列为 −1/4、−1/4、+1/4。未记录中间位置时先相加再平方，得 1/16。'],
      ['改变记录','若另记第二步，甲乙同在 0，丙在 −2。按记录分成两组，概率相加得 4/16 + 1/16。若每步都记录，三组各为 1/16。各组概率均相对全部入射归一。']
    ],
    limit:'教学用四步量子行走，图中只列出抵达指定出口的候选。折线连接离散格点，未展示中间运动。金点表示所选记录样例，改变测量方式意味着另做一组实验。这里不计算连续空间的路径积分。',
    refs:[
      ['费曼 · 非相对论量子力学的时空方法，1948 年，论文摘要','https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.20.367'],
      ['Brun、Carteret、Ambainis · 量子行走，第 4 页式 (II.1) 与一步平移','https://arxiv.org/pdf/quant-ph/0210161#page=4'],
      ['伊利诺伊大学物理 214 · 第 18 页，可区分记录和相干相加','https://courses.physics.illinois.edu/phys214/su2013/lectures/lecture8.pdf#page=18']
    ],
    initial:{focus:0,record:0,receipt:0},
    controls:[choice('focus','图上高亮',[[0,'候选甲'],[1,'候选乙'],[2,'候选丙']]),
      choice('record','仪器记录',[[0,'只看出口'],[1,'另记第二步'],[2,'每步都记录']]),
      {type:'button',label:'换一份记录样例',show:s=>s.record!==0,run:s=>{s.receipt=(s.receipt+1)%analysis(s).groups.length;}}],
    presets:[preset('只看出口',{focus:0,record:0,receipt:0}),preset('第二步在 0',{focus:1,record:1,receipt:0}),
      preset('第二步在 −2',{focus:2,record:1,receipt:1}),preset('每步都记录',{focus:0,record:2,receipt:0})],
    change(s,k){if(k==='record')s.receipt=0;},
    pointer(s,{x,y,w,narrow:n,phase}){
      if(phase!=='down')return;
      const {x:a,W,Y}=walkLayout(w,n);
      if(x<a||x>a+W||y<Y(1)-23||y>Y(-2)+23)return;
      const t=(x-a)*4/W,j=Math.min(3,Math.floor(t));
      const delta=paths.map(q=>Math.abs(y-Y(q.x[j]+(t-j)*(q.x[j+1]-q.x[j]))));
      const v=Math.min(...delta);if(v>26)return;
      for(let i=1;i<=3;i++){
        const k=(s.focus+i)%3;
        if(delta[k]<=v+.01){s.focus=k;break;}
      }
    },
    draw(g,s,{w,narrow:n},T){drawWalk(g,s,w,n,T);},
    read(s){
      const a=analysis(s),p=paths[s.focus],same=a.active.members.map(i=>names[i]).join('、');
      const status=s.record===0?'只保存出口，甲乙丙都相容。切换高亮虚线不会改变出口总概率。':
        (s.record===1?'第二步样例位置为 '+a.log+'。':'前三步样例位置依次为 '+a.log+'。')+'相容候选为'+same+'。更换样例只改变眼前的记录，不改变总概率。';
      return {stats:[['相容候选',a.active.members.length+' 条'],['记录分组',a.groups.length+' 组'],['出口概率',pct(a.total/16)]],
        status,note:'金色下划线对应当前记录样例。各组贡献均按全部入射归一。',
        extra:[['候选','第 1 步','第 2 步','第 3 步','第 4 步','振幅'],...paths.map(q=>[q.name+(p===q?' · 选中':''),...q.x.slice(1).map(z=>sign(z,0)),sign(q.weight,0)+'/4'])]};
    },
    snapshot(s){
      const a=analysis(s);
      return {'记录方式':modes[s.record],'高亮候选':names[s.focus],'中间记录样例':a.log,'相容候选':a.active.members.map(i=>names[i]).join('、'),
        '高亮是否相容':a.match?'是':'否','分组数':a.groups.length,'选中组联合概率':a.active.amp**2/16,'出口总概率':a.total/16};
    }
  });

})(globalThis.QM);

;
(function(Q){
  'use strict';
  // Five short experiments on energy, projection and interference.
  // Each redraw is a pure function of the controls. No persistent canvas or external data.
  const M=Q.measure;
  const {PI,TAU,clamp,lerp,tick,fix,sign,tx,boxFill,line,path,circle,ellipse,grad,fan,arrow,head,fit,fade,curve}=M;
  const round=(x,n=8)=>Number(x.toFixed(n)), percent=(x,n=1)=>fix(x,n)+'%';
  const choice=(key,label,options,cfg={})=>({type:'choice',key,label,options,...cfg});
  const range=(key,label,min,max,step,unit,digits=0,cfg={})=>({type:'range',key,label,min,max,step,unit,digits,...cfg});
  const button=(label,run,cfg={})=>({type:'button',label,run,...cfg});
  const preset=(label,values)=>({label,values});
  const amplitudeRef=['加州理工学院 · 费曼物理学讲义第三卷第 1 章，双缝概率与振幅','https://www.feynmanlectures.caltech.edu/III_01.html'];
  function register(theme,lab){
    const T=M.themes[theme];
    Q.addLab({...M.colors(theme),...lab,draw(g,s,f){
      g.save();
      try{
        g.lineJoin='round';g.lineCap='round';
        boxFill(g,0,0,f.w,f.h,T.bg);
        lab.draw(g,s,f,T);
      }finally{g.restore();}
    }});
  }
  function diamond(g,x,y,r,c,outline=null){
    const a=[[x-r,y],[x,y-r],[x+r,y],[x,y+r]];
    path(g,a,c,0,true);
    if(outline)path(g,a.concat([a[0]]),outline,2);
  }
  function hatch(g,x,y,w,h,c,gap=12){
    if(w<=0||h<=0)return;
    fit(g,x,y,w,h,()=>{for(let t=-h;t<=w;t+=gap)line(g,x+t,y+h,x+t+h,y,c,1.3);});
  }
  


  // H4 — the candidate final energy is a test, never a claim that the photon was absorbed.
  const level=n=>-13.6/(n*n);
  const hState=(n,mode,eg,m,zoom=1,ell=1)=>({n,mode,eg,m,zoom,ell});
  const windows=[[-15,13],[-3.8,.8],[-.8,.2]];
  const modeName=['手调光子','对准能级','调到电离限'];
  function hydrogen(s){
    const ei=level(s.n),gap=-ei;
    const eg=s.mode===1?level(s.m)-ei:s.mode===2?gap:s.eg;
    const raw=eg+ei,ef=Math.abs(raw)<1e-10?0:raw;
    let m=0;
    if(ef<0){
      const j=Math.round(Math.sqrt(-13.6/ef));
      if(j>s.n&&Math.abs(level(j)-ef)<1e-9)m=j;
    }
    const term=m?m+(s.ell?'p':'s'):'';
    const feature=ef>0?'连续谱':ef===0?'电离限':!m?'能级之间':s.ell?'允许激发':'此跃迁禁阻';
    let status;
    if(ef>0)status='若吸收这一个光子并电离，远处电子动能约 '+fix(ef,3)+' eV。多出的能量不必再对准离散能级。';
    else if(ef===0)status='刚到电离限。若发生电离，电子到无穷远时动能趋于零。切回手调，把光子能量提高 0.01 eV 试试。';
    else if(m)status=s.ell?'试算值对准 '+term+'。单光子电偶极跃迁允许，不能由此断言一定吸收。换成同能量的 '+m+'s 再核对。':
      '指定的 '+s.n+'s → '+term+' 不满足电偶极选择定则。相同主量子数的 '+m+'p 通道仍可允许。';
    else{
      const j=Math.max(s.n,Math.floor(Math.sqrt(-13.6/ef)));
      status='试算值在 n = '+j+' 与 n = '+(j+1)+' 之间。这里没有对应的束缚态。选“对准能级”比较，或继续提高光子能量。';
    }
    const [lo,hi]=windows[s.zoom],outside=ef<lo||ef>hi;
    if(outside)status+=' 黄标在视窗'+(ef<lo?'下':'上')+'方，选“全能区”查看。';
    return {ei,gap,eg,ef,m,term,feature,status,lo,hi,outside};
  }
  function hFrame(n){
    return {x0:n?86:106,x1:n?252:436,b0:n?362:580,b1:n?527:912,
      top:n?131:122,bottom:n?443:406,divide:n?273:472,foot:n?508:465};
  }
  function band(g,x,y,w,h,T){
    if(h<=0)return;
    boxFill(g,x,y,w,h,grad(g,x,y,x,y+h,['#113555','#1b405c']));
    hatch(g,x,y,w,h,'#659dc04c',13);
    line(g,x,y+h,x+w,y+h,T.cool,2.6);
  }
  function hydrogenGraphic(g,s,n,w,T){
    const a=hydrogen(s),b=hFrame(n),{x0,x1,b0,b1,top,bottom,foot,divide}=b;
    const dx=x1-x0,Y=E=>bottom-(E+15)*(bottom-top)/18.5,Z=E=>bottom-(E-a.lo)*(bottom-top)/(a.hi-a.lo);
    const pad=n?19:32,u=n?20:22,hot=T.accent;
    tx(g,'初态  '+s.n+'s',pad,34,n?24:27,T.ink);
    tx(g,'光子  '+fix(a.eg,3)+' eV',w*.48,34,n?24:28,hot,'center');
    tx(g,'阈值  '+fix(a.gap,2)+' eV',w-pad,34,n?22:26,T.cool,'right');
    line(g,pad,67,w-pad,67,T.line,1.6);
    tx(g,'库仑势和能级  / eV',pad,n?98:95,n?21:23,T.dim);
    tx(g,'试算能量  / eV',divide+(n?17:38),n?98:95,n?21:23,T.dim);
    if(!n)tx(g,'初态 + 光子',b1+10,95,21,T.dim,'right',500);
    line(g,divide,85,divide,foot-18,T.line,1.5);
    // U(r) diverges. The rounded end below the graph is a continuation arrow, not a floor.
    band(g,x0,top,dx,Y(0)-top,T);
    tx(g,'连续谱',x1-10,(top+Y(0))/2,u,T.cool,'right');
    for(const [E,label] of [[0,'0'],[-3.4,'−3.4'],[-13.6,'−13.6']]){
      tx(g,label,x0-11,Y(E),u,T.dim,'right',500);
      line(g,x0-6,Y(E),x0,Y(E),T.dim,1.6);
    }
    line(g,x0,top,x0,bottom,T.dim,1.65);line(g,x0,bottom,x1,bottom,T.dim,1.65);
    for(let j=0;j<4;j++){
      const x=x0+dx*j/3;
      line(g,x,bottom,x,bottom+6,T.dim,1.4);
      if(j)tx(g,8*j,x,bottom+22,u,T.dim,'center',500);
    }
    tx(g,'r/a₀',x0-9,bottom+22,u,T.dim,'right',500);
    for(let j=1;j<=15;j++){
      const y=Y(level(j));
      line(g,x0+1,y,x1,y,j===s.n?T.cool:j<=2?'#a8c5dd':'#5d829d',j===s.n?3:j<=2?2:1);
      if(j<=2)tx(g,'n = '+j,x1-5,y-16,u,j===s.n?T.cool:T.ink,'right');
    }
    const xR=t=>x0+dx*t/24;
    const left=27.2/15;
    curve(g,xR(left),x1,v=>Y(-27.2/lerp(left,24,v)),'#e1adf9',3.5,null,180);
    head(g,xR(left),bottom+1,PI*.5,'#e1adf9',10);
    tx(g,'U(r)',xR(n?9:7.2),Y(-8),u+2,'#e1adf9','center');
    line(g,xR(n?6.8:5.9),Y(-7.5),xR(27.2/6.7),Y(-6.7),'#e1adf9',1.7);
    const bx=x1-(n?76:100);
    arrow(g,bx,Y(a.ei)-2,bx,Y(0)+2,T.cool,2.5,9,true);
    circle(g,bx,Y(a.ei),4,T.cool);
    // The right energy ruler is independent of r. Separate zero and high-n lines by zooming.
    const R=b1-b0,zero=Z(0);
    band(g,b0,top,R,zero-top,T);
    tx(g,'0',b0-13,zero,u,T.cool,'right',600);
    tx(g,'+'+fix(a.hi,s.zoom===2?2:1),b0-13,top,u,T.dim,'right',500);
    tx(g,fix(a.lo,s.zoom===2?2:1),b0-13,bottom,u,T.dim,'right',500);
    line(g,b0,top,b0,bottom,T.dim,1.6);
    line(g,b0,bottom,b1,bottom,T.line,1.4);
    let previous=zero;
    for(let j=70;j>=1;j--){
      const E=level(j);
      if(E<a.lo)continue;
      const y=Z(E),col=j===s.n?T.cool:j===a.m?hot:j<13?'#8aaac9':'#547d9f';
      if(j>15&&Math.abs(y-previous)<1.2)continue;
      previous=y;line(g,b0,y,b1,y,col,j===s.n||j===a.m?3:1.65);
    }
    // Label only separated lines. A dedicated readout identifies the selected sublevel even in a dense cluster.
    let last=bottom+5;
    for(let j=1;j<=16;j++){
      const E=level(j),y=Z(E);
      if(E<a.lo||last-y<27||y-zero<26)continue;
      last=y;
      tx(g,'n = '+j,b0-13,y,u,j===a.m?hot:j===s.n?T.cool:T.dim,'right',500);
    }
    const q=clamp(Z(a.ef),top,bottom),iy=clamp(Z(a.ei),top,bottom),xx=b0+R*.60;
    boxFill(g,b0+1,q-4,R-1,8,'#ffd2851e');
    line(g,b0,q,b1,q,hot,2.8,a.m||a.ef===0?null:[7,6]);
    if(iy-q>12)arrow(g,xx,iy,xx,q,hot,3,11);
    if(a.ei<a.lo&&q<bottom-23)for(let y of [bottom-4,bottom-11]){
      line(g,xx-7,y+3,xx+7,y-3,T.bg,5);line(g,xx-7,y+3,xx+7,y-3,hot,1.7);
    }
    if(a.ei>=a.lo)circle(g,xx,iy,4,T.cool,T.bg,1);
    if(a.outside)head(g,b1+7,q+(a.ef<a.lo?12:-12),a.ef<a.lo?PI/2:-PI/2,hot,16);
    else{head(g,b1-7,q,PI,hot,18);circle(g,b1+10,q,6.5,hot,T.bg,2);}
    tx(g,a.outside?'超出视窗':'拖动黄标',b1,bottom+25,n?20:22,hot,'right',500);
    if(!n)tx(g,['全能区','n = 2 附近','零点附近'][s.zoom],b0,bottom+25,21,T.dim,'left',500);
    line(g,pad,foot,w-pad,foot,T.line,1.6);
    const desc=a.term?a.term+' · '+a.feature:a.feature;
    if(n){
      tx(g,'试算  '+sign(a.ef,3)+' eV',pad,544,24,hot);
      tx(g,desc,w-pad,544,23,T.ink,'right');
      tx(g,a.ef>=0?'电离后远处动能  '+fix(a.ef,3)+' eV':'零点以下只在离散能级核对跃迁',w/2,589,22,T.dim,'center',500);
    }else{
      tx(g,'试算  '+sign(a.ef,3)+' eV',pad,511,30,hot);
      tx(g,desc,w*.514,511,27,T.ink,'center');
      tx(g,a.ef>=0?'若电离   K = '+fix(a.ef,3)+' eV':'零点以下看离散能级',w-pad,511,22,T.dim,'right',500);
    }
  }
  function setH(s){
    s.m=clamp(s.m,s.n+1,12);
    if(s.mode===1)s.eg=tick(level(s.m)-level(s.n),.01);
    else if(s.mode===2)s.eg=-level(s.n);
  }
  register('atom',{
    code:'H4',sec:'6.1',anchor:'6.1.2',targets:['6.1.2'],title:'从第二能级到电离限还差多少',short:'电离阈值',kind:'能谱判读',
    intro:'左图用同一个零点标出氢原子的势能和各级总能量。右图拖动黄标，试算吸收一个光子后能量将落在哪里。',
    question:'若氢原子已在 n = 2，给它一个 3.40 eV 的光子，能量刚好够电离吗？',
    steps:['从 2s 开始，比较光子为 3.20 和 3.40 eV 时的黄标。',
      '切到手调，再加 0.01 eV，读电子在远处的动能。',
      '选“对准 3p”，再把指定末态改为 s，核对选择定则。'],
    transfer:'同一个 10.20 eV 光子，照到 1s 和 2s 的氢原子，若被吸收，各有什么可能的结果？',
    answer:'从 1s 出发，能量恰好对准 2p，电偶极跃迁允许。从 2s 出发，光子能量已超过 3.40 eV 的电离阈值。若电离，远处电子动能约为 6.80 eV。',
    theory:[
      ['先定能量零点','电子与质子在无穷远相对静止时取 E = 0。氢原子束缚态总能量 Eₙ = −13.6 eV / n²。电离阈值是从初态到零点的能量差。'],
      ['看清势阱','a₀ 是玻尔半径，库仑势 U(r) ≈ −27.2 eV × a₀/r。曲线向核处继续降低，图框下沿只是截断。13.6 eV 是基态结合能，库仑势本身没有有限井深。'],
      ['离散能级','令 E试 = E初 + Eγ。若 E试 为负，须恰好落在允许的束缚能级。这里从 s 态出发，取沿 z 偏振的光。单光子电偶极跃迁可到 m = 0 的 p 态，不能直接到另一个 s 态。'],
      ['连续谱','E试 达到零即为电离边界。再增加的能量可转为远处的电子动能。计算给出可能的末态，不能预报每个光子是否被吸收。'],
      ['精确对线','按 0.01 eV 手调，对准离散能级时用未舍入的差值。拖动时靠近可选线或零点会对准，回到手调会就近取整。高能级趋近零点，图中只标出部分线。']
    ],
    limit:'氢原子单光子电偶极近似，忽略精细结构、线宽、反冲及寿命。两列纵轴均为 eV，量程不同。黄色标线只给出试算能量，图中未计算吸收率。',
    refs:[...M.cite('atom rules'),['NIST · 中性氢的 1s、2s、2p 能级与电离限，表以基态为零','https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable5.htm'],
      ['新墨西哥州立大学 · 类氢原子，式 (4.46) 至 (4.48) 的光电子动能与阈值','https://astronomy.nmsu.edu/cwc/CWC/CUP/book.pdf#page=140']],
    initial:hState(2,0,3.2,3,2),
    controls:[choice('n','制备初态',[[1,'1s'],[2,'2s']]),
      choice('mode','光子能量',[[0,'手调'],[1,'对准能级'],[2,'调到电离限']]),
      range('eg','单光子能量',.01,16,.01,'eV',2,{show:s=>s.mode===0}),
      range('m','对准的主量子数',s=>s.n+1,12,1,'',0,{show:s=>s.mode===1}),
      choice('ell','指定束缚末态',[[1,'p 态'],[0,'s 态']],{show:s=>hydrogen(s).ef<0}),
      choice('zoom','右图量程',[[0,'全能区'],[1,'n = 2 附近'],[2,'零点附近']])],
    presets:[preset('低于阈值',hState(2,0,3.2,3,2)),preset('刚好电离',hState(2,2,3.4,3,2)),
      preset('进入连续谱',hState(2,0,3.9,3)),preset('对准 3p',hState(2,1,1.89,3)),
      preset('从基态出发',hState(1,1,10.2,2,0))],
    change(s,key){
      if(key==='n'&&s.n===1&&s.mode===0&&s.eg<9.8)s.zoom=0;
      if(s.mode===1&&(key==='mode'||key==='m'||key==='n'))s.zoom=s.m>=5?2:s.m===2?0:1;
      setH(s);
    },
    pointer(s,{x,y,narrow:n,phase}){
      const b=hFrame(n);if(phase==='up'||x<b.b0-5||y<b.top-12||y>b.bottom+14)return;
      const [lo,hi]=windows[s.zoom];
      const energy=lerp(hi,lo,clamp((y-b.top)/(b.bottom-b.top))),dy=(hi-lo)/(b.bottom-b.top);
      const j=energy<0?Math.round(Math.sqrt(-13.6/energy)):0;
      if(Math.abs(energy)<dy*3)s.mode=2;
      else if(j>s.n&&j<=12&&Math.abs(level(j)-energy)<3*dy){s.mode=1;s.m=j;}
      else{s.mode=0;s.eg=clamp(tick(energy-level(s.n),.01),.01,16);}
      setH(s);
    },
    draw(g,s,{w,narrow:n},T){hydrogenGraphic(g,s,n,w,T);},
    read(s){
      const a=hydrogen(s);return {stats:[['初态能量',fix(a.ei,2)+' eV'],['电离阈值',fix(a.gap,2)+' eV'],
        ['光子能量',fix(a.eg,4)+' eV'],a.ef>=0?['电离后动能',fix(a.ef,3)+' eV']:['试算总能量',fix(a.ef,4)+' eV']],
        status:a.status,extra:[['初态','光子能量 (eV)','试算总能量 (eV)','指定末态','判断'],
        [s.n+'s',fix(a.eg,6),fix(a.ef,6),a.term||'—',a.feature]]};
    },
    snapshot(s){const a=hydrogen(s);return {'初态':s.n+'s','初态能量 (eV)':a.ei,'电离阈值 (eV)':a.gap,
      '调法':modeName[s.mode],'光子能量 (eV)':round(a.eg,10),'试算能量 (eV)':round(a.ef,10),
      '束缚末态要求':a.ef<0?(s.ell?'p':'s'):'','对准的主量子数':a.m||'','指定末态':a.term,
      '判断':a.feature,'若电离的远处动能 (eV)':a.ef<0?'':round(a.ef),'右图下界 (eV)':a.lo,'右图上界 (eV)':a.hi};}
  });


  // S3 — compare counts in equal strips, retaining the same denominator for both hypotheses.
  const modelNames=['球面均匀','极角均匀','磁针同向'];
  const atoms=360,edge=.45;
  const sState=(kind,bin,field=1,theta=60,parts=9)=>({kind,bin,field,theta,parts});
  const fromU=(s,u)=>1+clamp(Math.floor((u+1)*s.parts*.5+1e-12),0,s.parts-1);
  function magnetic(s){
    const mu=Math.cos(s.theta*PI/180),spot=fromU(s,s.field?mu:0);
    const rows=Array.from({length:s.parts},(_,j)=>{
      const lo=2*j/s.parts-1,hi=2*(j+1)/s.parts-1,central=j===(s.parts-1)/2;
      let classic=0,quantum=0;
      if(!s.field){classic=quantum=central?1:0;}
      else{
        classic=s.kind===0?1/s.parts:s.kind===1?(Math.acos(lo)-Math.acos(hi))/PI:+(spot===j+1);
        quantum=(j===0||j===s.parts-1) ? .5 : 0;
      }
      const z0=edge*lo,z1=edge*hi;
      return {lo,hi,z0,z1,classic,quantum,c:classic*atoms,q:quantum*atoms,i:j+1,
        label:'['+fix(z0,2)+', '+fix(z1,2)+(j===s.parts-1?']':')')};
    });
    const mark=rows[s.bin-1];
    return {mu,spot,rows,mark,scale:s.field&&s.kind!==2?180:360};
  }
  function spinFrame(n){
    const center=n?255:252,r=n?113:156;
    return {center,r,cx:n?146:216,top:center-r,bottom:center+r,
      zero:n?413:714,span:n?114:199,tag:n?278:478,foot:n?443:473};
  }
  function orientation(g,s,a,b,T,n){
    const {r,cx,center:y}=b,highlight=a.mark;
    const ly=z=>y-z*r;
    circle(g,cx,y,r,fan(g,cx-r*.21,y-r*.42,r*1.54,['#23565d','#18444f','#173344','#0a1723']),T.line,2);
    g.save();
    g.beginPath();g.arc(cx,y,r,0,TAU);g.clip();
    if(s.field||a.mark.c){
      const high=s.field?highlight.hi:1,low=s.field?highlight.lo:-1;
      boxFill(g,cx-r,ly(high),2*r,(high-low)*r,'#58e3d92c');
    }
    for(const ratio of [.26,.55,.79,.95])ellipse(g,cx,y,ratio*r,r,null,'#6eafbd57',1.3);
    for(let i=1;i<s.parts;i++){
      const u=2*i/s.parts-1;line(g,cx-r,ly(u),cx+r,ly(u),'#6eafbd68',1.35);
    }
    if(s.kind!==2){
      // Representative orientations on the sphere. Equal areas have equal changes in cos(theta).
      for(let i=0;i<atoms;i++){
        const t=(i+.5)/atoms,u=s.kind===0?1-2*t:Math.cos(PI*t);
        const p=i*2.399963229728653,x=cx+r*Math.cos(p)*Math.sqrt(1-u*u);
        const active=fromU(s,s.field?u:0)===s.bin;
        circle(g,x,ly(u),active?(n?2.7:3.2):(n?1.9:2.25),active?'#fff7df':Math.sin(p)>0?'#88ded3d0':'#83ccdc57');
      }
    }
    g.restore();
    circle(g,cx,y,r,null,'#76aebb',1.4);
    const xaxis=n?16:31;
    for(let u of [-1,0,1]){
      const v=ly(u);
      tx(g,u===1?'+1':u<0?'−1':'0',xaxis,v,n?18:21,T.dim,'center',500);
    }
    if(s.kind===2){
      const phi=s.theta*PI/180,ux=cx+r*Math.sin(phi),uy=ly(a.mu);
      line(g,cx,y,cx,y-r,T.dim,1.8,[5,6]);
      g.beginPath();g.arc(cx,y,r*.35,-PI/2,phi-PI/2);g.strokeStyle=T.accent;g.lineWidth=2.8;g.stroke();
      line(g,ux,uy,cx+r+6,uy,T.cool,2,[5,6]);
      arrow(g,cx,y,ux,uy,T.cool,5,18);circle(g,cx,y,5,T.ink);
      circle(g,ux,uy,6,T.cool,T.bg,2);
    }
    if(s.field){
      for(const u of [highlight.lo,highlight.hi]){
        const v=ly(u),half=r*Math.sqrt(Math.max(0,1-u*u));
        line(g,cx-half,v,cx+half,v,'#b6f6ee',1.7);
        line(g,cx+half,v,b.zero-b.span-3,v,'#80ccc996',1.5,[4,4]);
      }
    }
  }
  function magneticGraphic(g,s,n,w,T){
    const b=spinFrame(n),a=magnetic(s),{cx,r,center,zero,span,top,bottom,foot}=b;
    const pad=n?18:34,half=span/2,rowHeight=2*r/s.parts;
    tx(g,modelNames[s.kind],cx,n?35:34,n?25:27,T.cool,'center');
    tx(g,'经典',zero-half,n?35:34,n?22:25,T.cool,'center');
    tx(g,'二值',zero+half,n?35:34,n?22:25,T.accent,'center');
    tx(g,s.kind===2?'θ = '+s.theta+'°':'磁矩投影  /  μ',cx,n?84:69,n?21:22,T.dim,'center',500);
    tx(g,n?'每格期望数  /  个':'每列 360 个原子  ·  每格期望数',zero,n?84:69,n?21:22,T.dim,'center',500);
    orientation(g,s,a,b,T,n);
    const Ch=zero-span,Qh=zero+span;
    for(const v of [-1,-.5,.5,1]){
      const x=zero+span*v;
      line(g,x,top,x,bottom,T.line,1.5,[3,4]);
    }
    for(const row of a.rows){
      const y=center-r*row.hi,mid=y+rowHeight/2,act=s.bin===row.i,h=Math.min(32,rowHeight*.64);
      if(act){
        boxFill(g,Ch,y,span*2,rowHeight,'#dbedfb18');
        line(g,Ch,y,Qh,y,'#aacacb',1.4);line(g,Ch,y+rowHeight,Qh,y+rowHeight,'#aacacb',1.4);
      }else line(g,Ch,y,Qh,y,T.line,1);
      const c=span*row.c/a.scale,q=span*row.q/a.scale;
      if(c>0)boxFill(g,zero-c,mid-h/2,c,h,act?'#9ffff2':'#49cbbb');
      if(q>0){
        boxFill(g,zero,mid-h/2,q,h,act?'#ffe1ad':'#ffb461');
        hatch(g,zero,mid-h/2,q,h,'#6b360b88',9);
      }
      if(act){
        head(g,Ch-4,mid,0,T.ink,10);
        if(!n)tx(g,'第 '+s.bin+' 格',Ch-25,mid,21,T.ink,'right');
      }
    }
    line(g,Ch,bottom,Qh,bottom,T.dim,1.6);line(g,zero,top,zero,bottom,T.ink,2.1);
    for(const v of [-1,0,1]){
      const x=zero+span*v;
      line(g,x,bottom,x,bottom+6,T.dim,1.5);
      tx(g,Math.abs(v)*a.scale,x,bottom+24,n?19:21,T.dim,'center',500);
    }
    tx(g,!s.field?'梯度关闭':s.kind===2?'拖动磁针':'方向示意',cx,bottom+26,n?20:22,T.dim,'center',500);
    line(g,pad,foot,w-pad,foot,T.line,1.6);
    const digits=s.kind===1&&s.field?1:0;
    if(n){
      tx(g,'第 '+s.bin+' 格    z ∈ '+a.mark.label+' mm',w/2,481,24,T.ink,'center');
      tx(g,'经典   '+fix(a.mark.c,digits)+' 个',w*.26,534,27,T.cool,'center');
      tx(g,'二值   '+fix(a.mark.q,0)+' 个',w*.75,534,27,T.accent,'center');
      tx(g,s.field?'点按条形图，逐格比较 360 个原子':'关掉梯度，两组都回到中央格',w/2,587,22,T.dim,'center',500);
    }else{
      tx(g,'z ∈ '+a.mark.label+' mm',pad,516,25,T.ink);
      tx(g,'经典   '+fix(a.mark.c,digits)+' 个',zero-half,516,28,T.cool,'center');
      tx(g,'二值   '+fix(a.mark.q,0)+' 个',zero+half,516,28,T.accent,'center');
    }
  }
  register('spin',{
    code:'S3',sec:'6.2',anchor:'6.2.3',targets:['6.2.3','6.2.2'],title:'在银原子屏上数一格',short:'磁矩投影',kind:'分区计数',
    intro:'把 360 个原子的接收屏等分，点一格比较两种假设的期望计数。左侧球面表示经典磁针的方向，右侧条形图向两边展开。',
    question:'磁矩方向在球面上均匀分布，平均投影为零。所有原子都会打到屏幕中央吗？',
    steps:['保持球面均匀，点中央格和最上格，分别读两列。',
      '把左侧改成极角均匀，再看靠近两极的格子。',
      '改成磁针同向并拖动针尖，最后关掉梯度作对照。'],
    transfer:'改成三格，保持正梯度。球面均匀和二值等概率两种模型在中央格各预言多少个原子？',
    answer:'各向同性时 cos θ 均匀，三格等宽，每格期望 120 个。二值投影只在上下两端各有 180 个，中央格为零。单看平均偏转，两种模型都给出零。',
    theory:[
      ['投影到屏幕','经典磁针大小相同。令 θ 为磁矩与 +z 的夹角，u = cos θ。窄束等速、正梯度时取 z = 0.45u mm。关掉梯度后 z = 0。'],
      ['均匀取方向','球面带的面积正比于 sin θ dθ，投影 u 在 −1 到 1 上均匀。若把极角 θ 本身取成均匀分布，靠近两极的格子就会聚集更多原子。'],
      ['怎样分格','对投影区间 [a, b]，球面均匀时概率为 (b−a)/2，极角均匀时为 (arccos a−arccos b)/π。计数期望等于概率乘 360。每格含下界，最上格也含上界。'],
      ['两束痕迹','右列取未极化束，沿选定轴的两种可分辨投影等概率，对应屏幕上下两端。改动左侧磁针不会制备右侧原子。原有痕迹无法预告逐个原子在另一个分析轴上的出口。']
    ],
    limit:'只比较给定投影模型。偏转标尺和 360 个入射原子均为教学设定，忽略热速度分布、核自旋和屏幕展宽。球面圆点示意方向，条形图由区间概率计算，分格从下往上编号，两列共用的计数刻度随设置调整。',
    refs:[['威斯康星大学麦迪逊分校 · 球面取向与屏幕偏移的分布推导','https://www.physics.wisc.edu/courses/home/spring2018/407/experiments/stern-gerlach/stern_html.html'],
      ['加州理工学院 · 费曼物理学讲义第二卷第 35 章，银原子束的偏转与两束痕迹','https://www.feynmanlectures.caltech.edu/II_35.html'],M.refs.ag],
    initial:sState(0,5),
    controls:[choice('kind','左侧经典模型',[[0,'球面均匀'],[1,'极角均匀'],[2,'磁针同向']]),
      range('theta','磁针与 +z 的夹角',0,180,1,'°',0,{show:s=>s.kind===2}),
      choice('field','磁场梯度',[[1,'开启'],[0,'关闭']]),
      choice('parts','屏幕等分',[[9,'九格'],[3,'三格']]),
      range('bin','从下往上数',1,s=>s.parts,1,'格')],
    presets:[preset('中央格',sState(0,5)),preset('最上格',sState(0,9)),preset('极角均匀',sState(1,9)),
      preset('全部同向',sState(2,7)),preset('关掉梯度',sState(0,5,0))],
    change(s,key,old){
      if(key==='parts')s.bin=fromU(s,(s.bin-.5)*2/(old||(s.parts===9?3:9))-1);
      else if(key==='theta'||key==='kind'&&s.kind===2)s.bin=fromU(s,s.field?Math.cos(s.theta*PI/180):0);
      else if(key==='field'&&!s.field)s.bin=(s.parts+1)/2;
    },
    pointer(s,{x,y,narrow:n,phase}){
      const b=spinFrame(n);if(phase==='up'||y<b.top-13||y>b.bottom+13)return;
      const u=clamp((b.center-y)/b.r,-1,1);
      if(s.kind===2&&x<=b.cx+b.r+16){
        s.theta=Math.round(Math.acos(u)*180/PI);s.bin=fromU(s,s.field?Math.cos(s.theta*PI/180):0);
      }else if(x>=b.zero-b.span-22||s.field)s.bin=fromU(s,u);
    },
    draw(g,s,{w,narrow:n},T){magneticGraphic(g,s,n,w,T);},
    read(s){
      const a=magnetic(s);
      let why=!s.field?'没有梯度，两种模型都只落在中央。恢复梯度后，在同一格再比较一次。':
        s.kind===0?'经典取向在球面上均匀。点按等宽的另一格，对照经典预言与右侧两种等概率投影。':
        s.kind===1?'极角等概率时，靠近两极的小角度变化只引起很小的投影变化。点最上格，再点中央格。':
        '经典磁针全部指向同一个方向，偏转为 '+sign(edge*a.mu,3)+' mm，集中在第 '+a.spot+' 格。右列仍用未极化的二值模型。';
      return {stats:[['选中范围',a.mark.label+' mm'],['经典期望',fix(a.mark.c,2)+' 个'],['二值期望',fix(a.mark.q,0)+' 个'],
        ['经典平均偏转',sign(s.field&&s.kind===2?edge*a.mu:0,3)+' mm']],status:why,
        extra:[['格号','范围 (mm)','经典 (%)','经典期望 (个)','二值 (%)','二值期望 (个)'],
          ...a.rows.slice().reverse().map(x=>[String(x.i),x.label,fix(x.classic*100,3),fix(x.c,3),fix(x.quantum*100,2),fix(x.q,0)])]};
    },
    snapshot(s){const a=magnetic(s);return {'经典取向':modelNames[s.kind],'同向夹角 (°)':s.kind===2?s.theta:'',
      '梯度':s.field?'开启':'关闭','每种入射数':atoms,'等分数':s.parts,'选中格':s.bin,
      '格下界 (mm)':round(a.mark.z0),'格上界 (mm)':round(a.mark.z1),'经典期望 (个)':round(a.mark.c),
      '二值期望 (个)':a.mark.q,'经典平均偏转 (mm)':s.field&&s.kind===2?round(edge*a.mu):0,
      '二值平均偏转 (mm)':0,'经典自下而上':a.rows.map(x=>round(x.c,5)).join(' | '),
      '二值自下而上':a.rows.map(x=>x.q).join(' | ')};}
  });


  // F4 — one screen element at fixed incident fluence. Random phases are sampled, not electron counts.
  const f4State=(a,b,phase,random=0,N=16)=>({a,b,phase,random,N,seed:7,running:false,elapsed:0,origin:phase,shown:N});
  function endScan(s){s.running=false;s.elapsed=0;s.origin=s.phase;s.shown=s.N;}
  function runScan(s,dt){
    if(!s.running)return;
    const length=s.random?6:8;
    if(s.elapsed===0)s.origin=s.phase;
    s.elapsed=Math.min(length,s.elapsed+dt);
    if(s.random)s.shown=Math.min(s.N,1+Math.floor(s.elapsed*s.N/length));
    else{
      const q=s.origin+s.elapsed*2/length;
      s.phase=tick(q>2?q-2:q,.01);
    }
    if(s.elapsed>=length-1e-9){if(!s.random)s.phase=s.origin;endScan(s);}
  }
  function phasors(s){
    const A=Math.sqrt(s.a),B=Math.sqrt(s.b),sum=s.a+s.b,amp=2*A*B;
    const cos=q=>Math.cos(q*PI),interference=s.random?0:amp*cos(s.phase);
    const mean=sum+interference,min=(A-B)**2,max=(A+B)**2;
    let draws=[],estimate=0;
    if(s.random){
      const used=s.running||s.elapsed>0?clamp(s.shown,1,s.N):s.N;
      for(let j=0;j<used;j++){
        const q=M.noise(j,s.seed)*2;
        draws.push(q);estimate+=sum+amp*cos(q);
      }
      estimate/=used;
    }
    return {A,B,sum,amp,mean,min,max,interference,draws,estimate,ceiling:[1,2,4,8,16,25,36,49,64].find(q=>q+1e-9>=max)};
  }
  const f4Frame=n=>n?{cx:142,cy:148,r:104,left:57,right:526,top:340,base:487,foot:542}:
    {cx:213,cy:235,r:146,left:498,right:915,top:90,base:377,foot:451};
  function dial(g,s,a,b,T,n){
    const {cx,cy,r}=b,scale=r/4,root=cx-scale*a.A,ang=PI*s.phase;
    const px=t=>cx+Math.cos(t)*r,py=t=>cy-Math.sin(t)*r;
    circle(g,cx,cy,r,fan(g,cx,cy,r,['#1c3947','#172c3f','#15273b']),T.line,1.6);
    for(let j=0;j<32;j++){
      const t=TAU*j/32,d=j%8===0?13:j%4===0?8:4;
      line(g,px(t),py(t),px(t)-d*Math.cos(t),py(t)+d*Math.sin(t),d===13?T.ink:T.dim,d>6?2:1.1);
    }
    for(let j of [1,2,3])circle(g,cx,cy,j*scale,null,'#345064',1.05);
    line(g,cx,cy-r+16,cx,cy+r-16,T.line,1.6,[4,5]);line(g,cx-r+15,cy,cx+r-15,cy,T.line,1.6,[4,5]);
    if(!s.random&&s.phase>0){
      g.beginPath();g.arc(cx,cy,r*.86,0,-ang,true);
      g.lineWidth=3.5;g.strokeStyle='#f3b77178';g.stroke();
    }
    // A goes from the hollow dot to the centre. B rotates about the centre. The diamond marks their common sum.
    if(a.A){
      line(g,root,cy,cx,cy,'#153f59',16);
      line(g,root,cy,cx,cy,T.cool,10);
      head(g,cx+2,cy,0,T.cool,21);
    }
    if(a.B)circle(g,cx,cy,scale*a.B,null,'#f3b77192',1.7,[5,5]);
    if(s.random){
      for(const p of a.draws.slice(0,64)){
        const x=cx+scale*a.B*Math.cos(PI*p),y=cy-scale*a.B*Math.sin(PI*p);
        if(a.B)line(g,cx,cy,x,y,'#ffbe775e',1.5);
        circle(g,x,y,n?2.6:3.1,T.accent,T.bg,.8);
      }
    }else{
      const x=cx+Math.cos(ang)*scale*a.B,y=cy-Math.sin(ang)*scale*a.B;
      if(a.B){
        line(g,cx,cy,px(ang),py(ang),'#ffc889bb',1.8,[4,5]);
        line(g,cx,cy,x,y,'#5e4026',7);
        arrow(g,cx,cy,x,y,T.accent,4.6,14);
      }
      const l=Math.hypot(x-root,y-cy);
      if(l>7){
        // Offset the dimension line normally, so collinear phasors remain legible.
        const ux=-(y-cy)/l,uy=(x-root)/l;
        const h=(uy<0?-1:1)*(n?20:23),dx=ux*h,dy=uy*h;
        line(g,root,cy,root+dx,cy+dy,'#e8f2fa85',1.6);
        line(g,x,y,x+dx,y+dy,'#e8f2fa85',1.6);
        line(g,root+dx,cy+dy,x+dx,y+dy,T.ink,2.5,[5,4]);
        for(const [p,q] of [[root,cy],[x,y]])line(g,p+dx-ux*5,q+dy-uy*5,p+dx+ux*5,q+dy+uy*5,T.ink,2.1);
      }
      circle(g,px(ang),py(ang),10,T.accent,T.bg,2.5);
      diamond(g,x,y,8,T.ink,T.bg);
    }
    circle(g,root,cy,5,T.bg,T.ink,2);
  }
  function phaseCurve(g,s,a,b,T,n){
    const {left:x,right:X,top:y,base:Y}=b,w=X-x,h=Y-y;
    const plot=p=>x+w*p/2,eye=v=>Y-v*h/a.ceiling;
    const expected=p=>a.sum+a.amp*Math.cos(PI*p),mid=eye(a.sum);
    for(let i=0;i<=4;i++){
      const q=plot(i/2);
      line(g,q,y,q,Y,T.line,i===2?2:1.4,i%2?[5,4]:null);
      tx(g,['0','π/2','π','3π/2','2π'][i],q,Y+25,n?20:22,T.dim,'center',500);
    }
    for(let v of [0,a.ceiling]){
      const z=eye(v);
      line(g,x,z,X,z,T.line,1.7);
      tx(g,String(v),x-14,z,n?20:22,T.dim,'right',500);
    }
    if(Y-mid>23&&mid-y>23)tx(g,String(a.sum),x-14,mid,n?20:22,T.cool,'right',500);
    if(!s.random&&a.amp>0){
      for(const [P0,P1,col] of [[0,.5,'#9ee8fc20'],[.5,1.5,'#f89e5b24'],[1.5,2,'#9ee8fc20']]){
        curve(g,plot(P0),plot(P1),q=>eye(expected(lerp(P0,P1,q))),col,1,null,80,mid);
      }
    }
    line(g,x,mid,X,mid,T.cool,s.random?3.8:2.2,[7,6]);
    curve(g,x,X,q=>eye(expected(2*q)),s.random?'#c5d7e682':T.ink,s.random?2:3.4,null,160);
    if(s.random){
      for(let p of a.draws){
        const u=plot(p),v=eye(expected(p));
        circle(g,u,v,s.N>64?2.6:4.3,'#ffb572d8',T.bg,.8);
      }
      const est=eye(a.estimate);
      line(g,x,est,X,est,T.accent,2.5);
      diamond(g,X,est,7,T.accent,T.bg);
    }else{
      const u=plot(s.phase),v=eye(a.mean);
      line(g,u,y,u,Y,T.accent,1.9);
      circle(g,u,v,8.5,T.accent,T.bg,2.7);
      if(Y-v>21)head(g,u,Y+2,PI/2,T.accent,11);
    }
  }
  function phaseGraphic(g,s,n,w,T){
    const b=f4Frame(n),a=phasors(s),pad=n?23:36;
    const left=n?278:b.cx,yy=n?74:35;
    dial(g,s,a,b,T,n);
    if(n){
      tx(g,s.random?'相位均匀随机':'相位差   '+fix(s.phase,2)+'π',left,46,23,T.ink);
      tx(g,'甲  √'+s.a+' = '+fix(a.A,2),left,105,23,T.cool);
      tx(g,'乙  √'+s.b+' = '+fix(a.B,2),left,146,23,T.accent);
      tx(g,s.random?'已抽 '+a.draws.length+' / '+s.N:'合成模长  '+fix(Math.sqrt(a.mean),2),left,199,24,T.ink);
      tx(g,s.random?'黄线为样本均值':'拖动圆周或下图',left,243,20,T.dim,'left',500);
      line(g,pad,279,w-pad,279,T.line,1.5);
    }else{
      tx(g,s.random?'已抽 '+a.draws.length+' / '+s.N+' 个相位':'相位差  '+fix(s.phase,2)+'π',left,yy,27,T.ink,'center');
      tx(g,'甲  √'+s.a+' = '+fix(a.A,2),109,430,22,T.cool,'center');
      tx(g,'乙  √'+s.b+' = '+fix(a.B,2),314,430,22,T.accent,'center');
      line(g,422,30,422,b.foot-18,T.line,1.5);
    }
    tx(g,'同一格的平均计数  /  个',n?pad:b.left-24,n?306:37,n?21:24,T.ink);
    tx(g,s.random?'蓝虚线为理论均值':'横轴为相位差',w-pad,n?306:37,n?20:21,T.dim,'right',500);
    phaseCurve(g,s,a,b,T,n);
    line(g,pad,b.foot,w-pad,b.foot,T.line,1.6);
    const interference=(a.interference<-.0001?' − ':' + ')+fix(Math.abs(a.interference),2);
    const expression=s.a+' + '+s.b+interference+' = '+fix(a.mean,2);
    if(n){
      if(s.random){
        tx(g,'理论  '+fix(a.mean,2)+' 个',w*.26,581,25,T.cool,'center');
        tx(g,'样本  '+fix(a.estimate,2)+' 个',w*.74,581,25,T.accent,'center');
      }else tx(g,expression+' 个',
        w/2,581,27,T.accent,'center');
    }else{
      tx(g,s.random?'样本均值   '+fix(a.estimate,2)+' 个':'合成模长   '+fix(Math.sqrt(a.mean),2),left,505,26,s.random?T.accent:T.ink,'center');
      tx(g,s.random?'理论均值   '+fix(a.mean,2)+' 个':expression+' 个',693,505,30,s.random?T.cool:T.accent,'center');
    }
  }
  register('wave',{
    code:'F4',sec:'6.3',anchor:'6.3.1',targets:['6.3.1'],title:'两路不等强，怎样调到最暗',short:'相消余量',kind:'振幅合成',
    intro:'盯住屏上同一小格，两路单开时的平均数给出两支振幅箭头。拖动相位，观察合成长度和平均数，再把相位打乱。',
    question:'相同入射量下，单开分别平均有 9 和 4 个落点。两路同时开放，相位差 π 时能完全抵消吗？',
    steps:['选“9 与 4 反相”，比较两支箭头，读曲线最低点。',
      '点“运行”扫一周，再使两路等强，重测最低点。',
      '选“随机相位”，改成 256 次后运行，看样本均值变化。'],
    transfer:'固定相位差为 π/2 时也得到平均 13 个。只看这一个平均数，能认定相位已经完全随机了吗？',
    answer:'不能。同样的 9 和 4 在固定 π/2 时交叉项为零。改变两路的相对相位，固定相位的读数能从 1 变到 25，均匀随机时理论均值仍为 13。',
    theory:[
      ['计数与振幅','比较同一小格，入射量和探测效率固定。把共同的计数标度吸收到振幅中，令 A = √N甲，B = √N乙。图中的空心点是起点，乙箭头绕甲箭头的末端转动。'],
      ['先相加再平方','相位差为 φ 时，双开平均计数 N = A² + B² + 2AB cos φ。白色菱形标出合成终点，白色虚线量合成长度。蓝色虚线是两路单开平均数之和。'],
      ['相消的限度','同相时得到 (A+B)²，反相时得到 (A−B)²。两路都非零时，要完全相消，须等强且相位差为 π。'],
      ['相位平均','φ 在一周内均匀随机时，cos φ 的期望为零。先算每个相位的模平方再求平均。黄点是各次抽到的相位和相应条件均值，黄线是样本均值。']
    ],
    limit:'同一极小区内振幅比和相位差近似不变，两路同开保持各自振幅大小。固定模式逐个比较静态相位。随机模式只抽相位，不另抽电子计数。圆盘最多示意前 64 个相位，均值使用已抽取的全部样本。',
    refs:[M.refs.phase,amplitudeRef],
    initial:f4State(9,4,1),
    controls:[range('a','甲单开平均数',0,16,1,'个'),range('b','乙单开平均数',0,16,1,'个'),
      choice('random','相位条件',[[0,'固定相位'],[1,'均匀随机']]),
      range('phase','两路相位差',0,2,.01,'π',2,{show:s=>!s.random}),
      choice('N','抽取相位数',[[16,'16 次'],[64,'64 次'],[256,'256 次']],{show:s=>!!s.random}),
      button('重抽一批相位',s=>{s.seed=(s.seed+1)%1000000;},{show:s=>!!s.random})],
    presets:[preset('9 与 4 反相',f4State(9,4,1)),preset('同相',f4State(9,4,0)),preset('等强反相',f4State(9,9,1)),
      preset('相差 π/2',f4State(9,4,.5)),preset('随机相位',f4State(9,4,1,1))],
    pointer(s,{x,y,narrow:n,phase}){
      if(phase==='up')return;
      const b=f4Frame(n);let p;
      if(x>=b.left-22&&x<=b.right+22&&y>=b.top-9&&y<=b.base+36)p=2*clamp((x-b.left)/(b.right-b.left));
      else{
        const r=Math.hypot(x-b.cx,y-b.cy);if(r<8||r>b.r+17)return;
        p=(Math.atan2(b.cy-y,x-b.cx)/PI+2)%2;
      }
      s.random=0;s.phase=tick(p,.01);endScan(s);
    },
    change(s,key){
      if(key!=='running')endScan(s);
      else if(s.running&&s.elapsed===0){s.origin=s.phase;s.shown=s.random?1:s.N;}
    },
    tick(s,dt){runScan(s,dt);},
    draw(g,s,{w,narrow:n},T){phaseGraphic(g,s,n,w,T);},
    read(s){
      const a=phasors(s),variable=s.random;
      let status=variable?'黄色点是不同相位各自的条件均值。比较蓝虚线的理论值和黄线的 '+a.draws.length+' 次样本均值。点图可回到固定相位。':
        '把黄点拖到曲线最低处，再看两支箭头能否首尾重合。蓝虚线标出 '+a.sum+' 个，即甲乙单开平均数之和。';
      if(!a.amp)status='至少有一路的振幅为零。改变相位不会出现干涉起伏。把两路平均数都调到非零再试。';
      return {stats:[['相位条件',variable?'均匀随机':fix(s.phase,2)+' π'],['平均干涉项',sign(a.interference,2)+' 个'],
        ['理论平均',fix(a.mean,2)+' 个'],variable?['样本均值',fix(a.estimate,2)+' 个']:['最小平均数',fix(a.min,2)+' 个']],
        status,note:s.random?'运行时逐个显示本批相位。按“重抽一批相位”换一组，再比较。':'点“运行”从当前相位绕行一周。每个位置表示一次固定相位的独立比较。',
        extra:[['条件','相位差','干涉项 (个)','平均数 (个)'],
          ...[0,.5,1,1.5].map(q=>['固定',fix(q,1)+'π',sign(a.amp*Math.cos(PI*q),3),fix(a.sum+a.amp*Math.cos(PI*q),3)]),
          ['均匀随机','整周','0.000',fix(a.sum,3)],
          ...(variable?[['抽样 '+a.draws.length+' 次','整周',sign(a.estimate-a.sum,3),fix(a.estimate,3)]]:
            [['当前',fix(s.phase,2)+'π',sign(a.interference,3),fix(a.mean,3)]])]};
    },
    snapshot(s){const a=phasors(s);return {'甲单开平均数':s.a,'乙单开平均数':s.b,'甲振幅大小':round(a.A),'乙振幅大小':round(a.B),
      '相位条件':s.random?'均匀随机':'固定','固定相位差 (π)':s.random?'':s.phase,
      '平均干涉项':round(a.interference),'双开理论平均数':round(a.mean),'固定相位最小值':round(a.min),'固定相位最大值':round(a.max),
      '抽样种子':s.random?s.seed:'','计划抽取数':s.random?s.N:'','相位抽取数':s.random?a.draws.length:'','抽样均值':s.random?round(a.estimate):''};}
  });


  // F5 — exact probability tables in percent. Every coarse bin is the sum of adjacent fine bins.
  const singles=[[8,16,20,8,8,16,16,8],[12,12,12,12,16,8,12,16]];
  const targets=[[2,22,16,10,12,12,14,12],[10,14,18,8,14,10,14,12],[11,13,14,11,14,10,13,14]];
  const sheets=['甲','乙','丙'],letters='ABCDEFGH';
  const f5State=(sheet,parts=8,bin=1,weight=50)=>({sheet,parts,bin,weight,reveal:0});
  function mixture(s){
    const size=8/s.parts;
    const rows=Array.from({length:s.parts},(_,i)=>{
      const start=i*size,part=p=>p.slice(start,start+size).reduce((a,b)=>a+b,0);
      const l=part(singles[0]),r=part(singles[1]),z=part(targets[s.sheet]);
      const low=Math.min(l,r),high=Math.max(l,r),valid=z>=low&&z<=high;
      const m=(s.weight*l+(100-s.weight)*r)/100;
      const req=l===r?null:(z-r)/(l-r),name=letters.slice(start,start+size);
      return {l,r,z,m,low,high,valid,req,name,err:round(z-m,4),answer:!valid?'无解':req===null?'任意':fix(req,2)};
    });
    // Test one and the same w for every bin over the entire continuous interval [0,1].
    const miss=rows.find(x=>!x.valid),first=rows.find(x=>x.req!==null);
    const conflict=first&&rows.find(x=>x.req!==null&&(x.z-x.r)*(first.l-first.r)!==(first.z-first.r)*(x.l-x.r));
    const fit=!miss&&!conflict,solved=fit&&first?first.req:null;
    const possible=miss?'存在越界区':conflict?'权重不一致':first?'有共同权重':'任意权重';
    const peak=Math.max(...rows.map(x=>Math.abs(x.err)));
    return {size,rows,focus:rows[s.bin-1],miss,first,conflict,fit,solved,possible,peak};
  }
  const f5Frame=n=>n?{x:53,X:536,top:111,bottom:330,rail:40,end:520,slider:563}:
    {x:72,X:920,top:78,bottom:305,rail:53,end:907,slider:517};
  function mixtureGraphic(g,s,n,w,T){
    const {x,X,top,bottom,rail,end,slider}=f5Frame(n),a=mixture(s),f=a.focus;
    const pad=n?21:34,mid=n?73:35,bar=(X-x)/s.parts,ceiling=s.parts===8?25:s.parts===4?30:56;
    const coarse=s.parts<8,base=coarse?bottom-103:bottom,lower=s.parts===8?0:s.parts===4?20:44;
    const y=z=>base-(z-lower)*(base-top)/(ceiling-lower),L=n?40:395,P=n?238:620,D=n?395:798;
    const ribbon='#b0d4ce',actual=T.accent,blended=T.cool;
    tx(g,'各区占比  /  %',pad,n?29:35,n?23:25,T.ink);
    if(n)tx(g,'目标图 '+sheets[s.sheet],w-pad,29,22,T.ink,'right');
    else tx(g,'目标图 '+sheets[s.sheet],229,35,23,T.ink);
    boxFill(g,L-8,mid-9,16,18,ribbon);line(g,L-11,mid-9,L+11,mid-9,blended,2);line(g,L-11,mid+9,L+11,mid+9,blended,2);
    tx(g,'单缝界限',L+20,mid,n?20:22,T.ink,'left',500);
    line(g,P-14,mid,P+14,mid,blended,5);tx(g,'混合值',P+22,mid,n?20:22,T.ink,'left',500);
    diamond(g,D,mid,9,actual);
    tx(g,'双开目标',D+18,mid,n?20:22,T.ink,'left',500);
    const selected=x+bar*(s.bin-1);
    boxFill(g,selected,top-4,bar,bottom-top+44,'#e4e5da');
    for(let j=lower;j<=ceiling;j+=s.parts===2?6:5){
      line(g,x,y(j),X,y(j),j===lower?'#90a4a2':'#c6ceca',j===lower?1.8:1);
      tx(g,String(j),x-11,y(j),n?19:21,T.dim,'right',500);
    }
    for(let [i,z] of a.rows.entries()){
      const center=x+bar*(i+.5),b=Math.min(n?22:34,bar*.39);
      const lo=y(z.low),hi=y(z.high),target=y(z.z),calc=y(z.m);
      boxFill(g,center-b/2,hi,b,lo-hi,ribbon);
      for(let t of [hi,lo])line(g,center-b*.63,t,center+b*.63,t,'#538f86',2.2);
      if(Math.abs(target-calc)>2)line(g,center,calc,center,target,'#91472fd9',1.8,[3,4]);
      const dx=Math.min(bar*.38,n?37:51);
      line(g,center-dx,calc,center+dx,calc,T.bg,8);
      line(g,center-dx,calc,center+dx,calc,blended,4.6);
      diamond(g,center,target,n?9:10,actual,T.bg);
      const on=s.bin===i+1;
      tx(g,z.name,center,bottom+24,n?21:23,on?T.ink:T.dim,'center',on?700:500);
      if(on)line(g,center-dx,bottom+39,center+dx,bottom+39,T.ink,3);
    }
    if(coarse){
      // Show why a broad bin can agree even though its individual, signed discrepancies do not.
      const fine=mixture({...s,parts:8,bin:1}).rows,cell=(X-x)/8;
      tx(g,'合并前各格的偏差',x,base+22,n?19:21,T.dim,'left',500);
      tx(g,'目标减预言  /  百分点',X,base+22,n?19:21,T.dim,'right',500);
      for(let [i,r] of fine.entries()){
        const xc=x+cell*(i+.5),v=sign(r.err,2).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1');
        tx(g,r.name,xc,base+52,n?19:20,T.dim,'center',500);
        tx(g,v,xc,base+80,n?18:22,r.err?actual:T.dim,'center',600);
      }
      for(let i=0;i<=s.parts;i++)line(g,x+bar*i,base+44,x+bar*i,bottom-6,'#9baaa6',1.55);
      line(g,x,bottom,X,bottom,'#9baaa6',1.5);
    }
    const pos=[.135,.38,.625,.865],titles=['左单缝','右单缝','混合预言','双开目标'],values=[f.l,f.r,f.m,f.z];
    for(let j=0;j<4;j++){
      const center=w*pos[j],col=[T.ink,T.ink,blended,actual][j];
      tx(g,titles[j],center,n?408:376,n?21:22,col,'center',500);
      tx(g,percent(values[j],j===2?2:0),center,n?449:414,n?26:29,col,'center');
    }
    line(g,pad,n?485:447,w-pad,n?485:447,T.line,1.5);
    const split=lerp(rail,end,s.weight/100),h=18;
    tx(g,'左 '+s.weight+'%',pad,n?523:480,n?22:24,T.ink);
    const note=s.reveal?a.possible:'拖动分界调权重';
    tx(g,note,w/2,n?523:480,n?21:23,s.reveal?(a.fit?blended:actual):T.dim,'center',600);
    tx(g,'右 '+(100-s.weight)+'%',w-pad,n?523:480,n?22:24,T.ink,'right');
    boxFill(g,rail,slider-h/2,split-rail,h,'#327e80');
    boxFill(g,split,slider-h/2,end-split,h,'#82969d');
    hatch(g,split,slider-h/2,end-split,h,'#f6f7eeaa',10);
    for(let j=0;j<=10;j++){
      const x0=lerp(rail,end,j/10);
      line(g,x0,slider-h/2,x0,slider+h/2,'#f7f5ea99',1.5);
      if(j%5===0)line(g,x0,slider+h/2+4,x0,slider+h/2+10,T.dim,1.8);
    }
    circle(g,split,slider,15,T.bg,T.ink,2.8);
    for(let d of [-1,1])head(g,split+10*d,slider,d<0?PI:0,T.ink,7);
  }
  register('orbit',{
    code:'F5',sec:'6.3',anchor:'6.3.4',targets:['6.3.4'],title:'一组权重能拼出整张双缝图吗',short:'全图混合',kind:'模型检验',
    intro:'左单缝、右单缝和双开目标各自归一到 100%。点一格读两端界限，拖动底部的分界线，整张图共用同一个左权重。',
    question:'同一区间的两个单缝占比为 8% 和 12%。怎样分配左右权重，才能让双开时的占比降到 2%？',
    steps:['选“甲图八区”，拖到左权重 100%，看 A 区能否到 2%。',
      '把相邻两区合并成四区，改为各占一半，再检验全部分区。',
      '选“乙图八区”，按 A 区反推权重，点 C 区再比一次。'],
    transfer:'乙图的 A 区恰好占 10%，而且每一区都在两个单缝值之间。是否一定能共用一个权重？',
    answer:'A 区由 8% 和 12% 配成 10%，要求左权重 0.50。C 区要用 20% 和 12% 配成 18%，要求左权重 0.75。两区需要的权重不同，整图无法同时配成。',
    theory:[
      ['保持同一分母','固定屏幕窗口，分别把每一张图的各格计数除以本图总数。混合时 w 表示窗口内来自左单缝分布的比例，各区都用同一个 w。'],
      ['一格就能否决','第 i 区的预测是 wLᵢ + (1−w)Rᵢ，0 ≤ w ≤ 1，必在两个单缝值之间。甲图的 A 区低于下界 6 个百分点，远大于题设误差。'],
      ['逐格反推','双开目标为 Dᵢ。若 Lᵢ 与 Rᵢ 不同，要求 w = (Dᵢ−Rᵢ)/(Lᵢ−Rᵢ)。若两端相同，目标也相同才允许任意权重。全图检验逐格寻找共同解。'],
      ['合并的代价','A、B 相邻两区合成 AB，概率直接相加。若两个偏差方向相反，就可能抵消。粗分区能配成，并不保证细分区也能配成。']
    ],
    limit:'各图为自拟归一化教学数据，按给定比例精确检验，不模拟计数误差。只检验单缝分布保持不变、权重固定的混合假设。否决该假设不能单独确定具体相位或实验误差来源。',
    refs:[['华盛顿大学 STAT 512 · 全概率公式与加权分布','https://faculty.washington.edu/yenchic/20A_stat512/Lec1_probability.html'],amplitudeRef,M.refs.phase],
    initial:f5State(0),
    controls:[choice('sheet','双开目标',[[0,'甲图'],[1,'乙图'],[2,'丙图']]),
      choice('parts','相邻格合并',[[8,'八区'],[4,'四区'],[2,'两区']]),
      range('bin','选中分区',1,s=>s.parts,1,'',0,{format:(v,s)=>letters.slice((v-1)*8/s.parts,v*8/s.parts)+' 区'}),
      range('weight','左单缝权重',0,100,1,'%',0),
      button('按选中区反推权重',s=>{const f=mixture(s).focus;if(f.valid&&f.req!==null)s.weight=Math.round(f.req*100);},
        {disabled:s=>{const f=mixture(s).focus;return !f.valid||f.req===null;}}),
      button(s=>s.reveal?'收起全图检验':'检验全部分区',s=>{s.reveal=1-s.reveal;})],
    presets:[preset('甲图八区',f5State(0)),preset('甲图合并',f5State(0,4)),preset('乙图八区',f5State(1)),
      preset('丙图八区',f5State(2))],
    change(s,key,old){
      if(key==='parts'){
        const oldSize=old||8;
        s.bin=clamp(1+Math.floor((s.bin-1)*s.parts/oldSize),1,s.parts);s.reveal=0;
      }
      if(key==='sheet')s.reveal=0;
    },
    pointer(s,{x,y,narrow:n,phase}){
      const b=f5Frame(n);if(phase==='up')return;
      if(y>=b.top-17&&y<=b.bottom+43&&x>=b.x-12&&x<=b.X+12)
        s.bin=clamp(1+Math.floor((x-b.x)*s.parts/(b.X-b.x)),1,s.parts);
      else if(Math.abs(y-b.slider)<33)s.weight=Math.round(100*clamp((x-b.rail)/(b.end-b.rail)));
    },
    draw(g,s,{w,narrow:n},T){mixtureGraphic(g,s,n,w,T);},
    read(s){
      const a=mixture(s),f=a.focus;
      let status=f.name+' 区的左、右单缝分别为 '+f.l+'% 和 '+f.r+'%。';
      if(!s.reveal){
        status+=!f.valid?'目标在单缝界限外，无法反推出合法权重。拖到两端核对最小值与最大值。':
          f.req===null?'两端数相同，区内目标也相同。改点别的区才能确定权重。':
          '按选中区反推权重，再看看其他区的绿线与菱形能否同时对齐。';
      }else if(a.miss)status='至少 '+a.miss.name+' 区越界。两个单缝值限定在 '+a.miss.low+'% 至 '+a.miss.high+'%，目标为 '+a.miss.z+'%。任何非负混合都无法达到。';
      else if(a.conflict)status='各区都未越界，但 '+a.first.name+' 区要求左权重 '+a.first.answer+'，'+a.conflict.name+' 区要求 '+a.conflict.answer+'。没有共同解。';
      else if(a.solved===null)status='所有区的三个占比都相同。这种分法不能确定权重。试试分得更细。';
      else status='这些分区可共用左权重 '+fix(a.solved,2)+'。'+(a.peak?'拖到对应比例，核对全部偏差。':'全部目标已对齐。')+(s.parts<8?' 再分回八区检验。':' 其他形成机制仍有可能。');
      return {stats:[['选中区',f.name+' 区'],['混合预言',percent(f.m,2)],['双开目标',percent(f.z,0)],
        s.reveal?['最大绝对偏差',fix(a.peak,2)+' 个百分点']:['目标减预言',sign(f.err,2)+' 个百分点']],
        status,note:s.parts===8?'横线随全图权重改变，菱形表示给定的双开分布。':'上方纵轴放大了合并后的概率范围。下方按同一权重重算原八区的偏差。相邻的正、负偏差可能抵消。',
        extra:[['分区','左 (%)','右 (%)','预测 (%)','目标 (%)',s.reveal?'要求的左权重':'差 (百分点)'],
          ...a.rows.map(z=>[z.name,String(z.l),String(z.r),fix(z.m,2),String(z.z),s.reveal?z.answer:sign(z.err,2)])]};
    },
    snapshot(s){const a=mixture(s),f=a.focus;return {'目标图':sheets[s.sheet],'分区数':s.parts,'选中区':f.name,'左权重':s.weight/100,
      '左单缝 (%)':f.l,'右单缝 (%)':f.r,'混合预言 (%)':f.m,'目标 (%)':f.z,'目标减预言 (百分点)':f.err,
      '全图检验':s.reveal?a.possible:'待检验','全图所需左权重':s.reveal&&a.solved!==null?a.solved:'',
      '最大绝对偏差 (百分点)':s.reveal?a.peak:'','各区预测 (%)':a.rows.map(x=>x.m).join(' | '),
      '各区目标 (%)':a.rows.map(x=>x.z).join(' | ')};}
  });


  // F6 — an ideal, co-planar aperture and a separate incident counter. The real mask is downstream.
  const f6State=(mask,rate=10000,timing=0,probe=0)=>({mask,rate,timing,probe});
  const width=62,pitch=272,halfSlot=2250,beamWidth=1240,halfField=.46;
  function aperture(s){
    const left=s.mask-halfSlot,right=s.mask+halfSlot;
    const gates=[-pitch/2,pitch/2].map(x=>{
      const l=Math.max(x-width/2,left),r=Math.min(x+width/2,right),open=Math.max(0,r-l);
      return {x,open,c:open?(l+r)*.5:x,l,r};
    });
    const [A,B]=gates,total=A.open+B.open;
    const state=!total?'全部遮住':total===124?'两缝全开':A.open&&B.open?(A.open<width?'左缝部分遮挡':'右缝部分遮挡'):
      (A.open?'左缝':'右缝')+(total===width?'单开':'部分开放');
    const time=s.timing?10000/s.rate:1,incident=s.timing?10000:s.rate;
    const T=total/beamWidth,count=incident*T,per=10000*T;
    function intensity(theta){
      const k=PI*Math.sin(.001*theta)/M.slitLambda;
      const l=A.open/width*M.sinc(k*A.open),r=B.open/width*M.sinc(k*B.open);
      return Math.max(0,l*l+r*r+2*l*r*Math.cos(2*k*(B.c-A.c)));
    }
    return {gates,left,right,A,B,total,state,time,incident,T,count,per,intensity};
  }
  const f6Frame=n=>n?{x:24,X:536,y:89,high:39,detail:157,dh:58,over:243,bar:273,
    gx:55,gX:529,header:303,ribbon:331,rh:30,top:381,base:483,foot:538}:
    {x:32,X:433,y:103,high:58,detail:232,dh:107,over:379,bar:460,
    gx:522,gX:918,header:43,ribbon:102,rh:59,top:197,base:376,foot:460};
  const xOn=(b,u,span)=>b.x+(b.X-b.x)*(.5+u/(2*span));
  function plate(g,b,a,s,T,n){
    const {x,X,y,high,detail:d,dh,over}=b,center=(x+X)/2;
    const px=u=>xOn(b,u,5000),xx=u=>xOn(b,u,226);
    const left=px(a.left),right=px(a.right),mark=px(s.mask);
    tx(g,'挡片中心   '+sign(s.mask,0)+' nm',x,n?31:42,n?23:24,T.ink);
    tx(g,a.state,X,n?31:42,n?22:23,T.accent,'right');
    // Entire 4.5 μm slot is visible on the rail, even with both slits closed.
    const bg=grad(g,0,y,0,y+high,['#263f48','#081821','#19353a']);
    boxFill(g,x,y,X-x,high,bg);
    for(const q of a.gates){
      const col=q.open>0?T.cool:'#586f78';
      line(g,px(q.x),y+3,px(q.x),y+high-3,col,Math.max(2.5,px(62)-center));
    }
    for(const [p,z] of [[x,left],[right,X]]){
      boxFill(g,p,y,z-p,high,grad(g,0,y,0,y+high,['#ad9a7d','#5e5344','#796648','#a99573']));
      hatch(g,p,y,z-p,high,'#24272097',10);
    }
    line(g,x,y,X,y,T.dim,2);line(g,x,y+high,X,y+high,T.dim,2);
    line(g,left,y,left,y+high,T.accent,2);line(g,right,y,right,y+high,T.accent,2);
    for(let p of [-2250,0,2250]){
      const c=px(p);line(g,c,y-9,c,y-17,T.dim,2);
      if(!n)tx(g,p<0?'左':p>0?'右':'双',c,y-33,19,p===s.mask?T.accent:T.dim,'center');
    }
    line(g,mark,y-3,mark,y+high+3,T.accent,1.8,[3,4]);
    const hy=y-6;
    circle(g,mark,hy,11,T.accent,T.bg,2);
    for(let k of [-1,1])arrow(g,mark+k*14,hy,mark+k*31,hy,T.accent,2.5,9);
    for(const k of [-1,1]){
      const c=px(k*226);
      line(g,c,y+high,c,d-9,'#80a99f55',1,[3,4]);
      line(g,c,y+high,k<0?x:X,d,T.dim,1.5);
    }
    // Enlarged common plane: outlined slots are fixed, amber hatching follows the opaque foil.
    boxFill(g,x,d,X-x,dh,grad(g,x,d,x,d+dh,['#3f6265','#284348','#1a3b3f','#203f44','#416266']));
    for(const q of a.gates){
      const p=xx(q.x-width/2),u=xx(q.x+width/2),v=d+5,h=dh-10;
      boxFill(g,p,v,u-p,h,'#06191f');
      if(q.open){
        const r=xx(q.l),t=xx(q.r);
        boxFill(g,r,v,t-r,h,grad(g,r,d,t,d,['#3b9983','#95ffdb','#dbfff6','#95ffdb','#3b9983']));
      }
    }
    for(const [p,u] of [[x,clamp(xx(a.left),x,X)],[clamp(xx(a.right),x,X),X]]){
      if(u<=p)continue;
      boxFill(g,p,d,u-p,dh,'#4c3a27bc');hatch(g,p,d,u-p,dh,'#d5ac6d9f',13);
      const edge=p===x?u:p;
      if(edge>x&&edge<X)line(g,edge,d,edge,d+dh,T.accent,3);
    }
    for(const q of a.gates){
      const l=xx(q.x-width/2),r=xx(q.x+width/2),v=d+5,h=dh-10;
      g.strokeStyle=q.open?T.ink:'#dabe95';g.lineWidth=1.9;g.strokeRect(l,v,r-l,h);
      const cell=q.x<0 ? .24 : .76;
      tx(g,(q.x<0?'左  ':'右  ')+fix(q.open,0)+' nm',x+(X-x)*cell,over,n?21:24,q.open?T.cool:T.dim,'center');
    }
    line(g,x,d,X,d,T.dim,1.7);line(g,x,d+dh,X,d+dh,T.dim,1.7);
    if(!n){
      tx(g,'固定双缝  ·  局部放大',center,d-27,20,T.dim,'center',500);
      tx(g,'拖动上方黄点，比较两缝的开放宽度',center,428,21,T.dim,'center',500);
    }
  }
  function angleProfile(g,a,s,b,n,w,T){
    const {gx:x,gX:X,top,base,ribbon:y,rh,header,foot}=b,dx=X-x;
    const I=a.intensity(s.probe),fx=t=>a.intensity((2*t-1)*halfField);
    const px=u=>x+dx*(.5+u/(2*halfField)),py=v=>base-v*(base-top)/4;
    tx(g,'相对角强度',x-(n?31:16),header,n?21:24,T.dim);
    tx(g,'θ = '+sign(s.probe,3)+' mrad',n?276:x+213,header,n?20:21,T.ink,'center');
    tx(g,I>0&&I<.0005?'＜0.001':fix(I,3),X+(n?4:0),header,I>0&&I<.0005?20:n?24:27,T.cool,'right');
    // Use the same linear intensity scale for every aperture. No independent peak rescaling.
    const columns=Math.ceil(dx);
    for(let j=0;j<columns;j++){
      const I=clamp(fx((j+.5)/columns)/4);
      const red=Math.round(7+203*I),green=Math.round(23+232*I),blue=Math.round(25+200*I);
      boxFill(g,x+j,y,1,rh,'rgb('+red+','+green+','+blue+')');
    }
    line(g,x,y,X,y,T.line,1.7);line(g,x,y+rh,X,y+rh,T.line,1.7);
    for(let i of [0,1,2,3,4]){
      const Y=py(i);line(g,x,Y,X,Y,i===0?T.dim:T.line,1.5,i%2?[4,6]:null);
      if(!n||i%2===0)tx(g,i,x-14,Y,n?20:21,T.dim,'right',500);
    }
    for(let i of [-.4,-.2,0,.2,.4]){
      const u=px(i);line(g,u,base,u,base+7,T.dim,1.7);
      tx(g,i?fix(i,1):'0',u,base+26,n?20:21,T.dim,'center',500);
    }
    curve(g,x,X,t=>py(fx(t)),'#72f5c117',1,null,320,base);
    if(s.shadow){
      const old=aperture(s.shadow);
      curve(g,x,X,t=>py(old.intensity((2*t-1)*halfField)),T.ink,2.4,[6,6],320);
    }
    curve(g,x,X,t=>py(fx(t)),T.cool,3.4,null,320);
    const u=px(s.probe);
    line(g,u,y-4,u,base,T.accent,1.9);head(g,u,y+6,PI*.5,T.accent,12);
    circle(g,u,py(I),6.3,T.accent,T.bg,2.5);
    if(!n)tx(g,s.shadow?'角度  /  mrad      白虚线为上次留影':'角度  /  mrad      拖动黄线读强度',(x+X)/2,435,20,T.dim,'center',500);
    line(g,22,foot,w-22,foot,T.line,1.6);
  }
  function maskGraphic(g,s,n,w,T){
    const b=f6Frame(n),a=aperture(s);
    plate(g,b,a,s,T,n);
    if(n)line(g,22,b.bar,w-22,b.bar,T.line,1.5);
    else line(g,471,24,471,440,T.line,1.6);
    angleProfile(g,a,s,b,n,w,T);
    const fields=[['入射数',a.incident+' 个'],['全屏期望',fix(a.count,2)+' 个'],['透过比例',percent(a.T*100,2)]];
    for(let j=0;j<3;j++){
      const x=(j+.5)*w/3;
      tx(g,fields[j][0],x,b.foot+(n?23:26),n?20:22,T.dim,'center',500);
      tx(g,fields[j][1],x,b.foot+(n?56:66),n?24:29,j===1?T.accent:T.ink,'center');
    }
  }
  function maskStats(s){
    const a=aperture(s);return [a.state,sign(s.mask,0),String(a.incident),fix(a.count,3),fix(a.per,3),fix(a.intensity(s.probe),5)];
  }
  register('ring',{
    code:'F6',sec:'6.3',anchor:'6.3.2',targets:['6.3.2'],title:'平移挡片，给三次曝光找同一基准',short:'挡片曝光',kind:'对照测量',
    intro:'在双缝旁平移一块带长孔的挡片，依次开放左缝、双缝和右缝。记录入射数和透过数，试试让两次曝光的总计数相同。',
    question:'两次都收到了约 500 个电子。能由此判断两次开放的缝数相同吗？',
    steps:['选“只开左缝”，留下曝光对照，记下全屏期望值。',
      '选“半束流双开”，比较总数、入射数和条纹形状。',
      '改成“积够一万个”，再平移挡片，依次核对三个位置。'],
    transfer:'两缝全开，入射率为每秒 5000 个。怎样让入射总数和左缝单开时每秒一万、曝光一秒相同？',
    answer:'把双开的曝光时间延长到 2 s，使两次都入射 10000 个电子。按教学设定，全屏期望数分别为双开 1000 个、左缝单开 500 个。应同时核对角分布。',
    theory:[
      ['可逆的开口','以双缝中点为零，正方向向右。两缝中心在 ±136 nm，缝宽各 62 nm。挡片开口宽 4500 nm，中心移到 −2250、0、+2250 nm 时依次打开左、双、右缝。'],
      ['先控制入射量','取均匀入射束宽 1240 nm。两缝剩余开放宽度为 a、b，透过比例为 (a+b)/(1240 nm)，分子和分母同用 nm。全屏期望数为入射数乘透过比例。'],
      ['比较条纹','600 eV 电子的波长 λ 约为 50.05 pm。令 k = π sin θ/λ。一段开口宽 a，振幅大小按 [a/(62 nm)] sinc(ka) 计算，sinc x = sin x/x。相位差为 2k 乘两段开放区的中心距。'],
      ['图中刻度','双开时将两段开口的振幅相加再取模平方。以一条 62 nm 狭缝全开时的中心强度为 1。角强度按相同入射量比较，图窗仅覆盖 ±0.46 mrad。全屏期望数含窗外落点。'],
      ['实验与模型','原实验的可移动挡片在双缝下游约 240 μm，边缘衍射会影响单缝图。这里把两者投影到同一平面，按重叠宽度估算。移动挡片改变开放条件，没有逐个记录电子路径。']
    ],
    limit:'采用正式发表版的缝宽、中心距、挡片开口宽和电子能量。束宽、曝光参数与全屏无损收集为教学设定，忽略缝高、支撑结构和透镜。总数为模型期望，未加计数噪声。',
    refs:[M.refs.bach,M.refs.bachPDF,['OpenStax 大学物理第 3 卷 · §4.2 狭缝的远场振幅与强度','https://openstax.org/books/university-physics-volume-3/pages/4-2-intensity-in-single-slit-diffraction'],M.refs.peaks],
    initial:{...f6State(-2250),shadow:null},
    controls:[range('mask','挡片中心位置',-2600,2600,1,'nm'),
      button('移到下一个开缝位置',s=>{s.mask=s.mask<-1125?0:s.mask<1125?2250:-2250;}),
      range('rate','入射率',5000,20000,500,'个/s'),
      choice('timing','曝光方式',[[0,'固定 1 秒'],[1,'积够一万个']]),
      range('probe','读数角度',-halfField,halfField,.001,'mrad',3),
      button(s=>s.shadow?'撤掉曝光对照':'留下曝光对照',s=>{s.shadow=s.shadow?null:f6State(s.mask,s.rate,s.timing,s.probe);})],
    presets:[preset('只开左缝',f6State(-2250)),preset('两缝同开',f6State(0)),preset('只开右缝',f6State(2250)),
      preset('半束流双开',f6State(0,5000)),preset('露出半条左缝',f6State(-2386))],
    pointer(s,{x,y,narrow:n,phase}){
      if(phase==='up')return;
      const b=f6Frame(n);
      if(x>=b.x-15&&x<=b.X+15&&y>=b.y-26&&y<=b.y+b.high+13){
        const m=Math.round(10000*((x-b.x)/(b.X-b.x)-.5));
        const stop=[-2250,0,2250].find(v=>Math.abs(m-v)<69);
        s.mask=stop??clamp(m,-2600,2600);
      }else if(y>=b.ribbon-14&&y<=b.base+39&&x>=b.gx-18&&x<=b.gX+18)
        s.probe=tick(halfField*(2*clamp((x-b.gx)/(b.gX-b.gx))-1),.001);
    },
    draw(g,s,{w,narrow:n},T){maskGraphic(g,s,n,w,T);},
    read(s){
      const a=aperture(s),r=a.intensity(s.probe);
      let status=a.state+'，曝光 '+fix(a.time,3)+' s。';
      status+=!a.total?'挡片已遮住两道缝。向中间移动黄点，让一侧开口先露出来。':
        '在 '+sign(s.probe,3)+' mrad 处相对强度为 '+fix(r,4)+'。比较总数前先看有多少电子入射。';
      if(s.shadow)status+=' 白虚线为'+aperture(s.shadow).state+'时的留影。';
      return {stats:[['开放宽度',a.A.open+' / '+a.B.open+' nm'],['入射数',a.incident+' 个'],
        ['全屏期望',fix(a.count,2)+' 个'],['每万入射透过',fix(a.per,2)+' 个']],
        status,note:'斜线区域表示挡片遮挡。表中角强度均读当前黄线所指位置，以左缝全开时的中心值为 1。',
        extra:[['开缝状态','中心 (nm)','入射数','全屏期望','每万入射透过','角强度比'],maskStats(s),
          ...(s.shadow?[maskStats({...s.shadow,probe:s.probe})]:[])]};
    },
    snapshot(s){
      const a=aperture(s),old=s.shadow?aperture(s.shadow):null;
      return {'挡片中心 (nm)':s.mask,'状态':a.state,'左开宽度 (nm)':a.A.open,'右开宽度 (nm)':a.B.open,
        '左开口中心 (nm)':a.A.open?a.A.c:'','右开口中心 (nm)':a.B.open?a.B.c:'',
        '入射率 (个/s)':s.rate,'曝光方式':s.timing?'积够一万个':'固定 1 秒','时间 (s)':round(a.time),
        '入射数':a.incident,'透过比例':round(a.T,10),'全屏期望数':round(a.count),'每万入射透过数':round(a.per),
        '角度 (mrad)':s.probe,'相对角强度':round(a.intensity(s.probe),10),
        '留影中心 (nm)':s.shadow?s.shadow.mask:'','留影入射数':old?old.incident:'',
        '留影全屏期望数':old?round(old.count):'','留影在当前角度的强度比':old?round(old.intensity(s.probe),10):''};
    }
  });

})(globalThis.QM);

;
(function (Q) {
  'use strict';
  // Two independent experiments. Dimensionless coordinates are local to each model.
  const M=Q.measure;
  const {PI,TAU,H,E,ME,clamp,fix,sign,tick,tx,boxFill,line,path,circle,ellipse,
    grad,fan,arrow,fit,curve}=M;
  const {sin,cos,sqrt,exp,abs,log,min,max}=Math;
  const range=(key,label,min,max,step,unit,digits=0,opt={})=>
    ({type:'range',key,label,min,max,step,unit,digits,...opt});
  const choice=(key,label,options,opt={})=>({type:'choice',key,label,options,...opt});
  const button=(label,run,opt={})=>({type:'button',label,run,...opt});
  const preset=(label,values)=>({label,values});
  const round=(x,d=8)=>Number(x.toFixed(d));
  const align='center',end='right';
  function add(colors,lab){
    const {bg,ink,accent}=colors;
    Q.addLab({bg,ink,accent,...lab,draw(g,s,f){
      g.save();
      try{
        g.lineJoin='round';g.lineCap='round';
        boxFill(g,0,0,f.w,f.h,bg);
        lab.draw(g,s,f,colors);
      }finally{g.restore()}
    }});
  }
  function diamond(g,x,y,r,fill,outline){
    const points=[[x-r,y],[x,y-r],[x+r,y],[x,y+r]];
    path(g,points,fill,0,true);
    if(outline)path(g,[...points,points[0]],outline,1.8);
  }
  function arc(g,x,y,r,a,b,col,w){
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke();
  }

  // D5. Equal superposition or equal mixture of n=0,1 in a one-dimensional oscillator.
  // q=x/σ, σ²=ℏ/(2mω), ΔE=ℏω. Ground-state position standard deviation σ is measured in nm.
  const hMeVPs=H/E*1e15,hbar=H/TAU;
  const obsTime=5,radiusQ=2.5,rhoCeil=.16;
  const beatColors={bg:'#0d1e2b',ink:'#f5faf5',accent:'#ffca73',cool:'#7ce2d1',
    dim:'#b2ccda',line:'#315160',plot:'#112b39',dark:'#081923',muted:'#82a6b8'};
  const beat=(gap,q,time,gate=0,mix=0,ruler=1)=>({gap,q,time,gate,mix,ruler,running:false,drag:''});
  function oscillation(s){
    const period=hMeVPs/s.gap,sigma=1e9*hbar/sqrt(2*ME*s.gap*E*1e-3);
    const w=TAU/period,lag=w*s.time,phase=lag%TAU;
    const gate=s.gate,atten=gate===0?1:gate===1?0:sin(PI*gate)/(PI*gate);
    const visibility=s.mix?0:atten;
    const base=q=>exp(-.5*q*q)/(2*sigma*sqrt(TAU));
    const A=base(s.q)*(1+s.q*s.q),B=2*s.q*base(s.q),amp=visibility*B;
    const rho=(q,t,v=visibility)=>max(0,base(q)*(1+q*q+2*q*v*cos(w*t)));
    const temporal=t=>max(0,A+amp*cos(w*t)),instant=t=>max(0,A+(s.mix?0:B)*cos(w*t));
    const first=s.q<0?.5*period:0,moving=abs(amp)>1e-14;
    const reason=s.mix?'等权混合':s.q===0?'激发态在此为零':gate===1?'整周期平均':'';
    return {period,sigma,phase,rho,temporal,instant,first,second:first+period,
      A,B,amp,moving,reason,visibility,atten,now:temporal(s.time),x:sigma*s.q};
  }
  function beatLayout(n){
    return n?{
      dial:[87,81,60],plot:[77,244,452,146],span:[31,492,498,77],
      head:174,bracket:213,rule:439,spanHead:468
    }:{
      dial:[137,178,96],plot:[355,103,566,202],span:[328,410,592,95],
      head:34,bracket:69,rule:387,spanHead:426
    };
  }
  function angleDial(g,s,m,xy,n,C){
    const [x,y,r]=xy,phase=m.phase;
    circle(g,x,y,r,fan(g,x,y,r,[C.plot,C.dark]),C.line,2.1);
    circle(g,x,y,.74*r,null,C.line,1.1);
    const seg=(th,a,b,col,w)=>line(g,x+a*cos(th),y+a*sin(th),x+b*cos(th),y+b*sin(th),col,w);
    for(let i=0;i<48;i++){
      const major=i%12===0,mid=i%4===0;
      seg(i*TAU/48,r-(major?12:mid?8:5),r-1,major?C.ink:mid?C.muted:C.line,major?2.6:1.5);
    }
    line(g,x-r*.76,y,x+r*.76,y,C.muted,1.6);
    line(g,x,y-.76*r,x,y+.76*r,C.line,1.6);
    if(s.mix){
      circle(g,x,y,r*.55,null,C.dim,2.1,[6,7]);
      for(let j=0;j<8;j++)seg(j*TAU/8,3,r*.53,C.muted,2);
      circle(g,x,y,4,C.dim);
    }else{
      if(s.gate){
        const a=phase-PI*s.gate,b=phase+PI*s.gate;
        arc(g,x,y,r*.84,a,b,C.cool+'55',r*.15);
        arc(g,x,y,r*.92,a,b,C.cool,2.9);
      }
      const xx=x+r*.72*cos(phase),yy=y+r*.72*sin(phase);
      line(g,xx,yy,xx,y,C.cool,2,[4,5]);
      line(g,x,y,xx,y,C.cool,4.5);
      circle(g,xx,y,4.7,C.cool,C.dark,1.5);
      arrow(g,x,y,xx,yy,C.accent,n?3.7:4.3,n?11:14);
      circle(g,x,y,5.6,C.accent,C.dark,1.6);
      if(!s.gate&&phase>.015)arc(g,x,y,r-1.5,0,phase,C.accent,3.2);
    }
    if(!n){
      tx(g,'0',x+r+16,y,20,C.dim,align);
      tx(g,'π',x-r-16,y,22,C.dim,align);
      tx(g,'相位滞后',x,30,24,C.ink,align);
      tx(g,'ΔE = '+fix(s.gap,2)+' meV',x,59,20,C.dim,align,500);
      tx(g,s.mix?'无固定相差':fix(m.phase*180/PI,1)+'°',x,319,s.mix?28:36,s.mix?C.dim:C.accent,align,700);
      tx(g,s.mix?'两态概率各半':'顺时针计角',x,357,20,C.dim,align,500);
    }
  }
  function beatPlot(g,s,m,f,C){
    const n=f.narrow,a=beatLayout(n),[x,y,w,h]=a.plot,R=x+w,B=y+h;
    const X=t=>x+w*t/obsTime,Y=r=>B-r*h/rhoCeil;
    const e=n?21:22;
    tx(g,n?'测点密度 / nm⁻¹':'固定测点的概率密度 / nm⁻¹',n?22:294,a.head,n?22:24,C.ink);
    tx(g,s.gate?'曝光 '+fix(s.gate*m.period,3)+' ps':'瞬时读数',n?536:927,a.head,n?21:22,C.cool,end);
    boxFill(g,x,y,w,h,C.plot);
    for(let j=0;j<=4;j++){
      const r=j*.04,py=Y(r);
      line(g,x,py,R,py,C.line,1.35);
      tx(g,j?fix(r,2):'0',x-12,py,e,C.dim,end,500);
    }
    for(let j=0;j<=10;j++){
      const px=X(j*.5);
      line(g,px,y,px,B,j%2?C.line+'99':C.line,j%2?1.1:1.4,j%2?[2,5]:null);
      if(j%2===0)tx(g,j===10?'5 ps':j*.5,px,B+(n?25:26),e,C.dim,align,500);
    }
    const between=s.ruler&&m.moving;
    if(between){
      const x0=X(m.first),x1=X(m.second),z=a.bracket,top=Y(m.A+abs(m.amp));
      for(const k of [x0,x1]){
        line(g,k,z+6,k,top,C.cool+'c8',1.7,[4,5]);
        line(g,k,z-7,k,z+7,C.cool,2.3);
      }
      const label=fix(m.period,2)+' ps',half=n?43:49,mid=(x0+x1)/2;
      if(x1-x0>2*half+7){
        line(g,x0,z,mid-half,z,C.cool,2);line(g,mid+half,z,x1,z,C.cool,2);
      }
      tx(g,label,mid,z,n?21:23,C.cool,align,700);
    }else{
      tx(g,m.reason||'比较两次峰值的横坐标',(x+R)/2,a.bracket,n?21:23,C.dim,align);
    }
    const px=X(s.time),yy=Y(m.now);
    fit(g,x,y,w,h,()=>{
      if(s.gate){
        const half=w*m.period*s.gate/obsTime/2;
        boxFill(g,px-half,y,2*half,h,C.cool+'18');
        line(g,px-half,y,px-half,B,C.cool+'8f',1.4);
        line(g,px+half,y,px+half,B,C.cool+'8f',1.4);
        if(!s.mix&&s.q!==0)curve(g,x,R,t=>Y(m.instant(t*obsTime)),C.muted,2.3,[7,6]);
      }
      curve(g,x,R,t=>Y(m.temporal(t*obsTime)),grad(g,x,0,R,0,[C.accent+'22',C.accent+'08']),0,null,360,B);
    });
    curve(g,x,R,t=>Y(m.temporal(t*obsTime)),C.accent,3.7);
    if(between)for(let k of [m.first,m.second])diamond(g,X(k),Y(m.A+abs(m.amp)),5.6,C.cool,C.dark);
    line(g,px,y-5,px,B+4,C.ink,1.9);
    path(g,[[px-6.5,y-7],[px+6.5,y-7],[px,y+2]],C.ink,0,true);
    circle(g,px,yy,7.8,C.accent,C.dark,2.5);
    circle(g,px,yy,10,null,C.ink,1.3);
    if(!n){
      tx(g,'t = '+fix(s.time,2)+' ps',294,363,22,C.ink);
      tx(g,'读数 '+fix(m.now,4)+' nm⁻¹',553,363,22,C.accent,align,700);
      tx(g,s.gate&&!s.mix&&s.q!==0?'虚线为瞬时值':'拖动白线读时间',927,363,20,C.dim,end,500);
    }
  }
  function beatSpace(g,s,m,f,C){
    const n=f.narrow,a=beatLayout(n),[x,y,w,h]=a.span,R=x+w,B=y+h,X=q=>x+w*(q+radiusQ)/(2*radiusQ);
    const Y=q=>B-h*m.rho(q,s.time)/rhoCeil,px=X(s.q);
    line(g,n?22:30,a.rule,f.w-(n?22:30),a.rule,C.line,1.8);
    if(n){
      tx(g,'测点  x/σ = '+sign(s.q,2),23,a.spanHead,22,C.cool);
      tx(g,'x = '+sign(m.x,2)+' nm',536,a.spanHead,22,C.ink,end);
    }else{
      tx(g,s.gate?'平均位置分布':'瞬时位置分布',30,a.spanHead,23,C.dim);
      tx(g,'x/σ = '+sign(s.q,2),30,470,29,C.cool,'left',700);
      tx(g,'x = '+sign(m.x,2)+' nm',30,514,24,C.ink);
    }
    line(g,x,B,R,B,C.muted,1.6);
    for(let j=-2;j<=2;j++){
      const px=X(j);line(g,px,B,px,B+6,C.dim,1.8);
      tx(g,fix(j,0),px,B+24,21,C.dim,align,500);
      if(j===0)line(g,px,y,px,B,C.line,1.5,[4,5]);
    }
    curve(g,x,R,t=>Y(radiusQ*(2*t-1)),grad(g,0,y,0,B,[C.cool+'6b',C.cool+'10']),0,null,220,B);
    curve(g,x,R,t=>Y(radiusQ*(2*t-1)),C.cool,3,null,220);
    line(g,px,y-2,px,B+3,C.ink,1.7);
    diamond(g,px,Y(s.q),8.7,C.cool,C.dark);
    tx(g,'x/σ',R,B+24,20,C.dim,end,500);
  }
  function beatArt(g,s,f,C){
    const a=beatLayout(f.narrow),m=oscillation(s);
    angleDial(g,s,m,a.dial,f.narrow,C);
    if(f.narrow){
      tx(g,'相位滞后',181,32,22,C.dim);
      tx(g,s.mix?'无固定相差':fix(m.phase*180/PI,1)+'°',533,32,25,C.ink,end,700);
      tx(g,'t = '+fix(s.time,2)+' ps',181,81,28,C.ink,'left',700);
      tx(g,'ΔE '+fix(s.gap,2)+' meV',536,81,21,C.dim,end,500);
      tx(g,'读数 '+fix(m.now,4)+' nm⁻¹',181,126,26,C.accent,'left',700);
      line(g,22,150,538,150,C.line,1.8);
    }else{
      line(g,272,24,272,365,C.line,1.8);
    }
    beatPlot(g,s,m,f,C);beatSpace(g,s,m,f,C);
  }
  add(beatColors,{
    code:'D5',sec:'5.3',anchor:'5.3.3',targets:['5.3.3'],
    title:'固定一点，量出两态的拍频',short:'定点测拍频',kind:'时间分辨',
    intro:'把谐振子的基态和第一激发态等权叠加。选定空间测点，在时间曲线上量相邻波峰的间隔。',
    question:'能量差为 2.00 meV 时，测点的概率密度隔多久重复一次？把探头移到正中央呢？',
    steps:[
      '选“题设测点”，拖动白线，比较相邻两个波峰的时刻。',
      '把下图测点拖到中央，再移到左侧，观察起伏和峰位。',
      '回到题设测点，分别用半周期和整周期曝光，比较实线与虚线。'
    ],
    transfer:'某测点的读数始终不变，能据此断定两个能量本征态失去了相干性吗？',
    answer:'不能。第一激发态在中央的振幅为零，交叉项消失。即使避开节点，整周期曝光也会消去起伏。可先缩短曝光、换测点，再与非相干混合对照。',
    theory:[
      ['相对相位','一维谐振子势能不随时间变。令 ΔE = E₁ − E₀ = ℏω，初始两系数同相。去掉整体相位，等权叠加为 (φ₀ + φ₁ exp(−iθ))/√2，θ = ΔE t/ℏ。圆盘顺时针计相位滞后角。'],
      ['测点的振幅','取电子质量 m，σ = √[ℏ/(2mω)] 是基态的位置标准差。令 q = x/σ，基态密度 ρ₀ = exp(−q²/2)/(σ√(2π))，选择实波函数 φ₁ = qφ₀。改变能级差时保持 q，实际位置也会改变。'],
      ['从相位到读数','瞬时密度 ρ = ρ₀(1 + q² + 2q cos θ)/2，单位 nm⁻¹。q 不为零时，交叉项每转一周重复一次，T = 2πℏ/ΔE = h/ΔE。取 h ≈ 4.136 meV·ps。混合态只保留各自的模平方。'],
      ['时间分辨','以 t 为中心，在宽度 τ 的矩形窗内取平均，交叉项乘 sin(πτ/T)/(πτ/T)。瞬时极限为 1，整周期平均为 0。图中实线为选定读数，有差别时用虚线保留瞬时值。']
    ],
    refs:[
      ['伊利诺伊大学 · 谐振子基态与第一激发态的相干叠加，第 3 页','https://courses.physics.illinois.edu/phys487/sp2010/486Lectures/lect09.pdf#page=3'],
      ['OpenStax 大学物理第 3 卷 · §7.5 量子谐振子','https://openstax.org/books/university-physics-volume-3/pages/7-5-the-quantum-harmonic-oscillator'],
      ...M.cite('sch nist')
    ],
    limit:'一维非相对论单电子模型。读数来自同样制备的多次测量，曲线表示概率密度。假设周期演化延伸到图窗外，曝光窗跨过零点时仍取完整平均。下图只画 −2.5σ 至 2.5σ，动画慢放。',
    initial:beat(2,1,.32),
    presets:[
      preset('题设测点',beat(2,1,.32)),preset('激发态节点',beat(2,0,.32)),
      preset('移到左侧',beat(2,-1,.32)),preset('能差加倍',beat(4,1,.32)),
      preset('整周期曝光',beat(2,1,.32,1)),preset('等权混合',beat(2,1,.32,0,1))
    ],
    controls:[
      range('time','取样时刻',0,obsTime,.01,'ps',2),
      range('q','测点 x/σ',-radiusQ,radiusQ,.05,'',2),
      range('gap','能量差 ΔE',1.50,4.00,.10,'meV',2),
      choice('gate','曝光时长',[[0,'瞬时'],[.25,'四分之一周期'],[.5,'半周期'],[1,'整周期']]),
      choice('mix','制备方式',[[0,'等权相干叠加'],[1,'等权混合']]),
      choice('ruler','时间标尺',[[0,'自行读图'],[1,'标出相邻峰']],{show:s=>oscillation(s).moving})
    ],
    change(s,k){if(k==='running'){if(s.running&&s.time>=obsTime)s.time=0;}else if(k!=='ruler')s.running=false;},
    tick(s,dt){if(!s.running)return;s.time=min(obsTime,s.time+dt*.50);if(s.time>=obsTime)s.running=false;},
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up'){s.drag='';return}
      const a=beatLayout(narrow),p=a.plot,b=a.span;
      if(phase==='down'){
        const hit=c=>x>=c[0]-16&&x<=c[0]+c[2]+16&&y>=c[1]-17&&y<=c[1]+c[3]+21;
        s.drag=hit(p)?'time':hit(b)?'q':'';
      }
      if(!s.drag)return;
      s.running=false;
      if(s.drag==='time')s.time=tick(clamp((x-p[0])/p[2])*obsTime,.01);
      else s.q=tick(radiusQ*(2*clamp((x-b[0])/b[2])-1),.05);
    },
    draw:beatArt,
    read(s){
      const m=oscillation(s);
      const msg=s.mix?'两态各占一半，但没有固定相位关系。缩短曝光不会恢复起伏。':
        s.q===0?'第一激发态在中央的振幅为零。两态仍有相位差，测点的交叉项却始终为零。':
        s.gate===1?'整周期曝光使交叉项平均为零。改用瞬时读数，检查同一测点的起伏。':
        s.ruler?'相邻两峰在 '+fix(m.first,3)+' ps 和 '+fix(m.second,3)+' ps。改变能量差后再量一次。':
        '拖动时间线量两个相邻波峰，也可打开时间标尺核对。';
      return {stats:[['能量差',fix(s.gap,2)+' meV'],['测点位置',sign(m.x,2)+' nm'],
        [s.gate?'平均密度':'瞬时密度',fix(m.now,4)+' nm⁻¹'],['相邻峰距',m.moving?(s.ruler?fix(m.period,2)+' ps':'待测'):'无起伏']],
        status:msg,note:'下图横轴为 x/σ，拖动改变测点。'+(s.gate?'浅色带表示曝光窗在图内的部分。':'圆盘与时间曲线使用同一时刻。')};
    },
    snapshot(s){
      const m=oscillation(s);
      return {'制备':s.mix?'等权混合':'等权相干','能量差 (meV)':s.gap,'基态位置标准差 (nm)':round(m.sigma),
        '测点 x/σ':s.q,'测点 x (nm)':round(m.x),'时刻 (ps)':round(s.time),'相位滞后 (度)':s.mix?'':round(m.phase*180/PI,5),
        '曝光时长 / T':s.gate,'曝光时长 (ps)':round(s.gate*m.period),'能差时间尺度 h/ΔE (ps)':round(m.period),
        '瞬时密度 (nm⁻¹)':round(m.instant(s.time),10),'读出密度 (nm⁻¹)':round(m.now,10),
        '平均后余弦系数 (nm⁻¹)':round(m.amp,10),'首个峰 (ps)':m.moving?round(m.first):'',
        '后一个峰 (ps)':m.moving?round(m.second):'','可测峰距 (ps)':m.moving?round(m.period):'',
        '不见起伏的原因':m.reason};
    }
  });

  // H5. Outward intervals, consistent with H1. A shell is always integrated in three dimensions.
  const shellColors={bg:'#f7f4e9',ink:'#172f3f',accent:'#a33e20',cool:'#00685f',
    dim:'#4a6268',line:'#b7cac6',plot:'#fffdf6',dark:'#183447',muted:'#627c78'};
  const LN2=log(2),starts=[LN2,.5,1],origins=['a₀ ln 2','0.5 a₀','a₀'];
  const shell=(start,d,volume=0,form=0)=>({start,d,volume,form});
  const bohrPm=52.9177210544,N=1e6;
  const volumeCube=(u,d)=>d*(3*u*u+3*u*d+d*d);
  const shellProb=(u,d)=>M.F(u+d)-M.F(u);
  function pair(s,d=s.d){
    const u=starts[s.start],v=2*u,ka=volumeCube(u,d);
    const outer=s.volume?Math.cbrt(v*v*v+ka):v+d;
    const db=s.volume?ka/(outer*outer+outer*v+v*v):d;
    const pa=shellProb(u,d),pb=shellProb(v,db);
    const density=M.rho1(v)/M.rho1(u),volume0=s.volume?1:4;
    const limit=density*volume0,ratio=d>0?pb/pa:limit;
    const va=4*PI*ka/3,vb=4*PI*volumeCube(v,db)/3;
    return {u,v,da:d,db,pa,pb,density,volume0,limit,ratio,va,vb,
      actualVol:d>0?vb/va:volume0,dev:100*(ratio/limit-1)};
  }
  // Exclusive outcomes in the same preparation. Count B minus count A, not independent histograms.
  const difference=m=>({mean:N*(m.pb-m.pa),sd:sqrt(N*(m.pa+m.pb-(m.pb-m.pa)**2))});
  const units=['每百万次的期望数','两壳各自的概率'];
  const tally=(p,k)=>k?fix(100*p,4)+'%':fix(N*p,1);
  const shellLayout=n=>n?{
    graph:[75,367,451,167],formula:[34,521,231],title:321,base:596
  }:{
    graph:[514,232,401,207],formula:[455,927,94],title:179,base:528
  };
  function cup(g,x,y,r,dr,k,index,C){
    // Orthographic cutaway: the equatorial cut is an ellipse. The rear rim outlines the cavity.
    const R=(r+dr)*k,ri=r*k,tilt=.34;
    const sw=index?['#f3ab76','#bd6037','#71331f','#fce5ba','#8a391e']:
      ['#8ccbb9','#338979','#175758','#c9e8d3','#005954'];
    const pigment=index?C.accent:C.cool;
    const left=x-R,right=x+R;
    // Dashed reconstruction of the removed half and a meridian around the sphere.
    g.setLineDash([5,5]);arc(g,x,y,R,PI,TAU,pigment+'a0',1.7);
    g.beginPath();g.ellipse(x,y,R*.55,R,0,PI,TAU);
    g.strokeStyle=pigment+'7d';g.lineWidth=1.4;g.stroke();g.setLineDash([]);
    g.save();
    g.beginPath();g.arc(x,y,R,0,PI);g.closePath();g.clip();
    boxFill(g,left,y,R*2,R,fan(g,x-R*.44,y-R*.13,R*1.54,[sw[3],sw[0],sw[1],sw[2]]));
    // Latitude guides on the exterior stop at the spherical silhouette.
    for(let t of [.28,.52,.73,.9]){
      const w=sqrt(1-t*t)*R;
      g.beginPath();g.ellipse(x,y+t*R*sqrt(1-tilt*tilt),w,w*tilt,0,0,PI);
      g.lineWidth=1.3;g.strokeStyle='#fffbdf75';g.stroke();
    }
    for(let a of [-.86,-.52,0,.52,.86]){
      let pts=[];
      for(let i=0;i<=40;i++){
        const p=i*PI/80;
        pts.push([x+R*a*cos(p),y+R*(sin(p)*sqrt(1-tilt*tilt)+cos(p)*tilt*sqrt(1-a*a))]);
      }
      path(g,pts,'#fffbe852',1.3);
    }
    g.restore();
    arc(g,x,y,R,0,PI,pigment,1.5);
    // The inner and outer radii follow the physical scale. Only stroke widths have a minimum.
    ellipse(g,x,y,R,R*tilt,grad(g,left,0,right,0,[sw[0],sw[3],sw[0]]),sw[4],1.5);
    ellipse(g,x,y,ri,ri*tilt,grad(g,0,y-ri*tilt,0,y+ri*tilt,[sw[2],sw[1],sw[0]]),sw[4],1.6);
    line(g,x,y,x+ri,y,'#fffbe7',1.9);
    line(g,x+ri,y-4,x+ri,y+4,sw[4],2);
    circle(g,x,y,3.5,C.ink,'#fffbe7',1.6);
    circle(g,x+ri,y,2.2,'#fffbe7',sw[4],1.1);
  }
  function leftShell(g,s,m,n,C){
    const u=m.u,v=m.v,maxR=v+.50;
    const scale=(n?75:108)/maxR;
    const x1=n?72:96,x2=n?219:285,y=n?115:216;
    cup(g,x1,y,u,s.d,scale,0,C);cup(g,x2,y,v,m.db,scale,1,C);
    tx(g,'甲   r',x1,n?22:76,n?21:24,C.cool,align,700);
    tx(g,'乙   2r',x2,n?22:76,n?21:24,C.accent,align,700);
    if(n){
      tx(g,units[s.form],537,27,21,C.dim,end,600);
      for(let i=0;i<2;i++){
        const col=i?C.accent:C.cool,val=tally(i?m.pb:m.pa,s.form);
        const yy=76+i*49;
        tx(g,i?'乙':'甲',338,yy,22,col);
        tx(g,val,536,yy,27,col,end,700);
      }
      tx(g,'r = '+origins[s.start]+'  ·  '+(s.volume?'等体积':'等厚'),537,171,21,C.ink,end);
      line(g,23,202,537,202,C.line,1.8);
    }else{
      tx(g,'氢 1s  ·  两层球壳的剖面',28,34,24,C.ink);
      tx(g,'r = '+origins[s.start]+'   ·   '+(s.volume?'等体积':'等厚'),201,362,23,C.dim,align);
      line(g,28,392,388,392,C.line,1.8);
      tx(g,units[s.form],28,427,22,C.dim);
      for(let i=0;i<2;i++){
        const col=i?C.accent:C.cool,val=tally(i?m.pb:m.pa,s.form);
        const yy=475+i*50;
        tx(g,(i?'乙  2r':'甲    r'),28,yy,23,col);
        tx(g,val,387,yy,31,col,end,700);
      }
    }
  }
  function thinRule(g,s,m,n,C){
    const a=shellLayout(n),[x,R,y]=a.formula;
    const span=R-x,pos=[x+span*.125,x+span*.49,x+span*.86];
    if(!n)tx(g,'极薄时  ·  乙与甲之比',455,34,23,C.ink);
    const words=n?['体密度比','极薄体积比','极薄计数比']:['体密度比','体积比','计数比'];
    const vals=[fix(m.density,3),fix(m.volume0,0),fix(m.limit,3)];
    for(let j=0;j<3;j++){
      tx(g,words[j],pos[j],n?y:y-21,n?21:22,C.dim,align,500);
      tx(g,vals[j],pos[j],n?y+35:y+18,n?29:31,j===2?C.accent:C.ink,align,700);
    }
    for(let j=0;j<2;j++)tx(g,j?(s.start?'≈':'='):'×',(pos[j]+pos[j+1])/2,n?y+35:y+18,26,C.dim,align);
    line(g,n?23:455,n?293:145,n?537:927,n?293:145,C.line,1.7);
  }
  function ratioChart(g,s,m,n,C){
    const lay=shellLayout(n),[x,y,w,h]=lay.graph,R=x+w,B=y+h;
    const [low,step]=s.volume?[[.20,.05],[.35,.05],[.12,.02]][s.start]:
      [[.70,.10],[.90,.15],[.40,.05]][s.start];
    const xx=d=>x+w*d/.5,Y=p=>B-(p-low)*h/(4*step);
    tx(g,'积分计数比  乙 / 甲',n?24:455,lay.title,n?22:23,C.ink);
    tx(g,fix(m.ratio,5),n?535:927,lay.title,n?31:34,C.accent,end,700);
    boxFill(g,x,y,w,h,C.plot);
    for(let j=0;j<=4;j++){
      const u=low+j*step,p=Y(u);
      line(g,x,p,R,p,C.line,1.3);
      tx(g,fix(u,2),x-11,p,20,C.dim,end,500);
    }
    for(let j=0;j<=5;j++){
      const px=xx(j/10);
      line(g,px,y,px,B,C.line,1.1,[2,4]);
      tx(g,j?fix(.1*j,1):'0',px,B+23,21,C.dim,align,500);
    }
    const z=Y(m.limit);
    line(g,x,z,R,z,C.cool,2.8,[8,7]);
    curve(g,x,R,u=>Y(pair(s,u*.5).ratio),C.accent,3.6,null,171);
    const px=xx(s.d),p=Y(m.ratio);
    line(g,px,y-5,px,B+4,C.ink,1.8);
    circle(g,x,z,5,C.plot,C.cool,2);
    diamond(g,px,p,8.5,C.accent,C.plot);
    path(g,[[px-6,y-8],[px+6,y-8],[px,y+1]],C.ink,0,true);
    const ay=n?lay.base:499;
    tx(g,'甲壳厚度 / a₀',n?23:455,ay,21,C.ink);
    tx(g,fix(s.d,3),n?191:622,ay,22,C.ink,align,700);
    line(g,n?351:779,ay,n?385:813,ay,C.cool,2.6,[7,5]);
    tx(g,'薄壳极限',n?536:927,ay,21,C.cool,end,500);
    if(!n)tx(g,'拖动竖线，比较薄壳与较厚球壳。',455,534,20,C.dim,'left',500);
  }
  add(shellColors,{
    code:'H5',sec:'6.1',anchor:'6.1.1',targets:['6.1.1'],
    title:'两层等厚球壳，哪层计数多',short:'双壳计数',kind:'球壳积分',
    intro:'把氢原子 1s 态的两层球壳分开画。调节壳厚，比较两处的体密度、薄壳估计和积分得到的期望计数。',
    question:'半径加倍时，体密度降到四分之一。两层球壳等厚且同时趋薄，乙与甲的期望计数比趋近多少？',
    steps:[
      '选“题设薄壳”，对照体密度比和极薄时的体积比。',
      '拖动竖线加厚两壳，看积分计数比怎样偏离虚线。',
      '回到极薄的一档，改取等体积，再比较两层计数。'
    ],
    transfer:'仍从 r 和 2r 向外取壳，若控制两壳体积相同，且都趋于零，题设中的计数比会接近多少？',
    answer:'乙与甲的期望计数比趋近 1/4。体积相同且足够小时，概率比只取决于当地体密度。外壳的面积更大，所需厚度约为甲壳的四分之一。',
    theory:[
      ['先找半径','令 u = r/a₀。氢 1s 态的单位体积概率密度为 ρ(r) = exp(−2u)/(πa₀³)。ρ(2r)/ρ(r) = exp(−2u) = 1/4，解得 r = a₀ ln 2。'],
      ['等厚薄壳','从 r 到 r + Δr 的概率近似为 4πr²ρ(r)Δr。壳厚相同且趋于零时，乙壳体积约为甲壳的 4 倍，期望计数比趋近 4 exp(−2u)。厚度恰为零时，两壳概率均为零，只能讨论比值的极限。'],
      ['有限厚度','球内累计概率 F(u) = 1 − (1 + 2u + 2u²)exp(−2u)。以 a₀ 为长度单位，厚 d 的甲壳概率是 F(u+d) − F(u)，乙壳从 2u 起算。重复测量的期望计数等于总次数乘区间概率。'],
      ['改为等体积','若甲、乙壳厚分别为 d 和 b，等体积要求 (u+d)³ − u³ = (2u+b)³ − (2u)³。两壳都很薄时 b/d 趋近 1/4。'],
      ['单批计数会波动','一次测量落在甲、乙、其余区域时分别记为 −1、+1、0。若两壳概率为 p、q，N 次独立制备后，乙减甲的计数差期望为 N(q−p)，方差为 N[p+q−(q−p)²]。']
    ],
    refs:[...M.cite('h1 cut atom nist'),['佐治亚理工学院 · 多项分布的方差与协方差，§5.3.7 式 (5.8)','https://statbook.gatech.edu/statb4.pdf#page=204']],
    limit:'定核、非相对论的氢原子 1s 态。甲、乙从 r、2r 同时向外取壳。两图同尺，虚轮廓补出移去的半球，极薄边缘保留线宽。计数给出一百万次同样制备的期望值，包含小数。纵轴范围随起点和比较条件调整。',
    initial:shell(0,.001),
    presets:[
      preset('题设薄壳',shell(0,.001)),preset('同厚加宽',shell(0,.50)),
      preset('同体积极薄',shell(0,.001,1)),preset('改从半个 a₀ 起',shell(1,.10)),
      preset('改从一个 a₀ 起',shell(2,.10))
    ],
    controls:[
      range('d','甲壳厚度 Δr',.001,.500,.001,'a₀',3),
      choice('volume','怎样取乙壳',[[0,'与甲等厚'],[1,'与甲等体积']]),
      choice('start','甲壳内半径 r',[[0,'a₀ ln 2'],[1,'0.5 a₀'],[2,'1.0 a₀']]),
      choice('form','读数',[[0,'每百万次的期望数'],[1,'区间概率']]),
      button('把甲壳减薄一档',s=>{s.d=[.25,.1,.05,.01,.005,.001].find(d=>d<s.d)??.001},{disabled:s=>s.d<=.001})
    ],
    pointer(s,{x,y,narrow,phase}){
      if(phase==='up')return;
      const [left,top,w,h]=shellLayout(narrow).graph;
      if(y<top-24||y>top+h+24||x<left-22||x>left+w+22)return;
      s.d=tick(clamp(.5*(x-left)/w,.001,.5),.001);
    },
    draw(g,s,f,C){
      const m=pair(s),n=f.narrow;
      if(!n)line(g,416,22,416,535,C.line,1.8);
      leftShell(g,s,m,n,C);thinRule(g,s,m,n,C);ratioChart(g,s,m,n,C);
    },
    read(s){
      const m=pair(s),thin=s.d<=.01,diff=difference(m);
      const head=s.volume?'保持两壳体积相同，乙壳的厚度是甲壳的 '+fix(m.db/s.d,4)+' 倍。':
        thin&&s.start===0?'按题设的极薄近似，两壳的期望计数相同。':
        thin?'两壳等厚。极薄时的体积比为 4，实际比值会随厚度改变。':
        '两壳仍然等厚。壳内的体密度和球面积都在变化，需对整个区间积分。';
      return {stats:[['体密度比 乙/甲',fix(m.density,4)],['实际体积比',fix(m.actualVol,4)],
        ['极薄计数比',fix(m.limit,4)],['积分计数比',fix(m.ratio,5)]],
        status:head+'相对薄壳极限，积分比偏差为 '+sign(m.dev,3)+'%。',
        note:'同一批 100 万次独立制备，按乙减甲计算，计数差的期望为 '+sign(diff.mean,2)+' 个，标准差约 '+fix(diff.sd,1)+' 个。',
        extra:[['位置','内半径 (a₀)','厚度 (a₀)','概率 (%)','期望数'],
          ['甲',fix(m.u,5),fix(m.da,6),fix(m.pa*100,5),fix(N*m.pa,2)],
          ['乙',fix(m.v,5),fix(m.db,6),fix(m.pb*100,5),fix(N*m.pb,2)]]};
    },
    snapshot(s){
      const m=pair(s);
      return {'取壳方式':s.volume?'等体积':'等厚','甲内半径 (a₀)':round(m.u,10),'乙内半径 (a₀)':round(m.v,10),
        '甲内半径 (pm)':round(bohrPm*m.u),'乙内半径 (pm)':round(bohrPm*m.v),
        '甲厚度 (a₀)':m.da,'乙厚度 (a₀)':round(m.db,10),
        '甲内沿体密度 (a₀⁻³)':round(M.rho1(m.u)/PI,10),'乙内沿体密度 (a₀⁻³)':round(M.rho1(m.v)/PI,10),
        '甲体积 (a₀³)':round(m.va,10),'乙体积 (a₀³)':round(m.vb,10),
        '甲概率':round(m.pa,11),'乙概率':round(m.pb,11),'其余概率':round(1-m.pa-m.pb,11),
        '总制备次数':N,'甲期望计数':round(m.pa*N,5),'乙期望计数':round(m.pb*N,5),
        '乙减甲的计数差期望':round(difference(m).mean,5),'计数差标准差':round(difference(m).sd,5),
        '体密度比 乙/甲':round(m.density,10),'实际体积比 乙/甲':round(m.actualVol,10),
        '极薄计数比 乙/甲':round(m.limit,10),'积分计数比 乙/甲':round(m.ratio,10),'相对极限偏差 (%)':round(m.dev,7)};
    }
  });
})(globalThis.QM);

;(function apply(Q,changes){
 for(const [k,rows]of Object.entries(changes)){
  const l=Q.labs[k];if(!l)throw Error('Missing '+k);
  if(k==='H3'){
   const base=l.read,snapshot=l.snapshot;
   function selected(s){
    if(s.atom||s.n!==3)return null;
    const e=s.orb===1?0:s.orb<=4?1:2,row=s.cells.slice(e*e,(e+1)**2);
    return {name:'3'+'spd'[e],total:row.length,up:row.filter(n=>n&1).length,down:row.filter(n=>n&2).length}
   }
   l.read=function(s){
    const info=base.call(this,s),r=selected(s);
    info.stats[1][0]='整层剩余';
    if(r){
     info.stats[2]=[r.name+' 已占 ↑',r.up+' / '+r.total];info.stats[3]=[r.name+' 已占 ↓',r.down+' / '+r.total];
     info.note='前两项统计整个第三层。后两项只数选中的 '+r.name+'，按同一轴上的自旋投影分别计数。'
    }
    return info
   };
   l.snapshot=function(s){
    const ret=snapshot.call(this,s),r=selected(s);
    if(r)Object.assign(ret,{'选中亚层':r.name,'亚层空间轨道总数':r.total,'亚层已占 ↑':r.up,'亚层已占 ↓':r.down});
    return ret
   };
   l.steps[0]='选“四个向上”。在第一格左边再放一个向上自旋，观察计数。';
   l.steps.push('选“3p 中已有两个向上”。先数 3p 那一行，再向空轨道放入 ↑，比较本行与整层的计数。')
  }
  if(k==='T1'){
   const base=l.read,snapshot=l.snapshot,M=Q.device.model;
   const average=s=>{
    const b=M.kappa(s.phi)*s.amp/1000;
    // Ibar=I(s0) sum_[n=0..∞] ((kappa*A)^n / n!)^2, A in nm.
    let u=1,term=1;
    for(let n=1;n<=8;n++){term*=(b/n)**2;u+=term}
    return u*M.current(s.gap,s.phi)
   };
   l.snapshot=function(s){
    const mean=average(s),mid=M.current(s.gap,s.phi);
    return {...snapshot.call(this,s),'中线间隙 (pm)':500+s.gap,'中线处无振动电流 (pA)':+mid.toFixed(8),'周期平均电流 (pA)':+mean.toFixed(8),'均值相对静止值的偏差 (pA)':+(mean-mid).toFixed(8)}
   };
   l.read=function(s){
    const r=base.call(this,s);
    if(s.amp>0){
      r.stats.push(['周期平均',average(s).toFixed(2)+' pA']);
      r.note='周期平均由完整正弦周期积分得到。试着把振动幅值减半，比较均值相对无振动时的偏差。'
    }
    return r
   };
   l.theory.push(['把振动带进来','让间隙在固定中线两侧作正弦振动，电流能跟上瞬时间隙，忽略仪器带宽和反馈。先对每一时刻算电流，再对一周期取平均。若振幅为 A，且 2κA 远小于 1，平均电流与中线处静态电流之比近似 1 + (κA)²。振幅减半时，多出的那部分约缩为四分之一。']);
   l.steps.push('选“振动 10 pm”，读完整周期的平均值，再切“振动 5 pm”。把两组均值分别减去 50.00 pA。')
  }
  for(let [idx,label,values]of rows){
   if(idx!==l.presets.length)throw Error('Check index '+k+' '+idx);
   if(Object.values(values).some(Array.isArray))l.presets.push({label,run(s){Object.assign(s,JSON.parse(JSON.stringify(values)))}});
   else l.presets.push({label,values})
  }
 }
})(globalThis.QM,{"H3":[[4,"3p 中已有两个向上",{"n":3,"mode":0,"atom":0,"cells":[0,1,1,0,0,0,0,0,0],"orb":4,"spin":1,"result":""}]],"F2":[[3,"100 eV · 跨两段",{"ev":100,"d":40,"L":2,"a":-6.13,"b":6.13,"n":2,"check":1}],[4,"400 eV · 跨四段",{"ev":400,"d":40,"L":2,"a":-6.13,"b":6.13,"n":4,"check":1}]]});

