(function(Q){
'use strict';
const T = Q.theory;

// 10-blackbody.js
{
 const {range,choice,button,preset,refs,bindLab,fmt,clip,compact,peak,spectrum}=T;
 const q=s=>s.axis?s.nu:s.lambda;
 const lab={
  code:'B1',sec:'4.1',anchor:'4.1.3',targets:['4.1.1','4.1.2','4.1.3','4.1.4','4.1.5'],
  title:'在黑体谱上移动一把标尺',short:'炉温与光谱',kind:'光谱测量',
  intro:'沿谱线移动标尺，比一比经典值与普朗克谱。留下当前曲线，再改变温度。',
  question:'在 3000 K 下把标尺从 40 μm 向短波移，在哪一段还可以用经典近似？',
  steps:['选长波端，沿图面把标尺拖到 1 μm，读出两模型之比。','留下一条参考曲线，升高温度，找到新峰。','保持炉温，改用频率谱，比较两种峰值的位置。'],
  transfer:'温度加倍时，波长谱的峰位减半。频率谱的峰值会恰好落在 c 除以这个新波长的位置吗？',
  answer:'不会。相等的波长小段对应不同宽度的频率区间。改写谱密度时还要乘换元因子，峰值随之改变。两种谱对各自变量积分后的总出射度相同。',
  theory:[
    ['读谱','纵轴为每单位面积、每单位波长或频率的辐射功率。横纵皆用对数刻度，光谱密度仍按线性波长或频率定义。'],
    ['波长谱','Mλ = 2πhc² / {λ⁵[exp(hc/(λkT))−1]}。长波近似 Mλ ≈ 2πckT/λ⁴，条件为 hc/(λkT) 远小于 1。'],
    ['频率谱','Mν = 2πhν³ / {c²[exp(hν/(kT))−1]}。同一段辐射满足 Mλ |dλ| = Mν |dν|，不能只替换横轴。'],
    ['峰位','波长谱的峰位乘绝对温度约为 2897.77 μm·K。频率谱的峰位除以温度约为 0.05879 THz/K。标尺读数与峰位独立。']],
  limit:'理想热平衡黑体，曲线为模型值。炉口为示意着色，图中只截取有限波段，低于下限的谱尾以向下箭头或状态文字说明。',
  refs:refs('B','RJ','N'),bg:'#111622',ink:'#f9f5ee',accent:'#ffc064',
  initial:{temp:3000,axis:0,lambda:1,nu:299.79,rj:1,ref:null},
  controls:[range('temp','绝对温度',1000,8000,50,0,'K'),choice('axis','按什么量计谱',[[0,'波长'],[1,'频率']]),
     range('lambda','标尺波长',.2,50,.01,2,'μm',s=>s.axis===0),
     range('nu','标尺频率',5,1500,.01,2,'THz',s=>s.axis===1),
     choice('rj','经典近似',[[1,'叠加'],[0,'隐藏']]),button('留下当前曲线',s=>s.ref=s.temp),
     button('撤掉参考线',s=>s.ref=null,s=>s.ref!==null)],
  presets:[preset('长波 40 μm',{temp:3000,axis:0,lambda:40,rj:1}),preset('短波 1 μm',{temp:3000,axis:0,lambda:1,rj:1}),
     preset('炉温加倍',{temp:6000,ref:3000,axis:0,rj:0,lambda:.48})],
  change(s,k){if(k==='axis'){if(s.axis)s.nu=+clip(T.c*1e-6/s.lambda,5,1500).toFixed(2);else s.lambda=+clip(T.c*1e-6/s.nu,.2,50).toFixed(2)}},
  pointer(s,{x,y,narrow}){let b=T.heatBox(narrow);if(y>=b.y-20&&y<=b.y+b.h+26&&x>b.x-20&&x<=b.x+b.w+27)s[s.axis?'nu':'lambda']=+T.thermalX(b,s.axis,x).toFixed(2)},
  draw(a,s,r){
    const {narrow:n,w}=r,{ti,tr,text,line,dot,fig}=a;
    const u=q(s),unit=s.axis?' THz':' μm',c1=lab.accent,c2='#76d4ee',ink=lab.ink;
    let ratio=spectrum(s.temp,u,s.axis,true)/spectrum(s.temp,u,s.axis);
    T.heatPlot(a,T.heatBox(n),{temp:s.temp,axis:s.axis,narrow:n,classic:!!s.rj,ref:s.ref,cursor:u,z:n?21:22});
    if(n){
      T.sourceFurnace(a,87,81,65,s.temp);
      text('炉温',182,42,21,'#bfc9d2');fig(s.temp+' K',182,92,30,ink,'left',153);
      text('标尺',354,42,21,'#bfc9d2');fig(fmt(u)+' '+unit.trim(),354,92,30,c1,'left',187);
      line(24,144,w-24,144,'#475465',1.5);
      text(s.rj?'经典 / 普朗克':'峰位',30,579,20,'#c1ced8');
      tr(s.rj?compact(ratio,2):fmt(peak(s.temp,s.axis),3)+unit,w-31,579,25,c1,600,279)
    }else{
      T.sourceFurnace(a,136,175,96,s.temp);
      ti('黑体炉口',136,42,22,'#ccd8e0',500);
      fig(s.temp+' K',136,314,38,ink);
      ti('标尺读数',136,383,21,'#bacbd3',500);fig(fmt(u)+unit,136,424,32,c1,'center',244);
      if(s.rj)ti('经典值为 '+compact(ratio,2)+' 倍',136,487,21,c2,600,244);
    }
    const x0=n?33:327,y=n?164:38;
    line(x0,y,x0+34,y,c1,4);text('普朗克谱',x0+46,y,21,c1,600);
    if(s.rj){let x2=n?207:525;line(x2,y,x2+36,y,c2,3,[7,5]);text('经典',x2+46,y,21,c2,600)}
    if(s.ref!==null){let xr=n?346:703;line(xr,y,xr+30,y,'#b0a8ff',4,[3,5]);
      text(s.ref===s.temp?'参考线重合':s.ref+' K 留底',xr+42,y,20,'#c0b6ff',600)}
  },
  read(s){
     const u=q(s),unit=s.axis?'THz':'μm',p=spectrum(s.temp,u,s.axis),classic=spectrum(s.temp,u,s.axis,true),pmax=peak(s.temp,s.axis);
     const msg=p<1e-6?'此处普朗克谱低于图的下边界。':'';
     const ref=s.ref===null?'可留下曲线，再改变温度。':s.ref===s.temp?'参考线与当前谱重合，改变温度即可分开。':s.ref+' K 的虚线保留作比较。';
     return {stats:[['峰位',fmt(pmax,3)+' '+unit],['标尺',fmt(u)+' '+unit],['谱出射度',compact(p,2)+' MW/(m²·'+unit+')'],[s.rj?'经典 / 普朗克':'峰值',s.rj?compact(classic/p,2):compact(spectrum(s.temp,pmax,s.axis),2)+' MW/(m²·'+unit+')']],
        status:msg+(s.rj?'经典近似用蓝色虚线，普朗克谱用金色实线。':'当前只显示普朗克谱。')+ref,
        note:'横纵皆对数刻度。标尺在图面内可拖动。参考线和当前谱使用同一坐标。'}
  },
  snapshot(s){let u=q(s),v=spectrum(s.temp,u,s.axis);return {'绝对温度 (K)':s.temp,'参考温度 (K)':s.ref??'','横轴单位':s.axis?'THz':'μm','标尺位置':u,'峰位':peak(s.temp,s.axis),'谱单位':s.axis?'MW/(m²·THz)':'MW/(m²·μm)','普朗克谱':v,'经典谱':spectrum(s.temp,u,s.axis,true),'经典比普朗克':spectrum(s.temp,u,s.axis,true)/v}}
 };bindLab(lab)
}

// 20-photo.js
{
 const {range,choice,button,preset,refs,bindLab,fmt,sign,compact,photo,scan,fit,histData}=T;
 const onBench=s=>s.mode===0;
 const benchOrFit=s=>s.mode===0||s.mode===1;
 const isOne=s=>s.mode===3,oneFree=s=>isOne(s)&&!T.beforeContact(s);
 const simulation=s=>s.mode===1&&s.demo?s.demo:s.sim;
 const readCurrent=s=>photo(s.nm,s.W,s.power,s.polarity*s.v);
 const activeRows=s=>s.mode===2?s.hand:simulation(s).map(o=>[o.nm,o.hi]);
 const showAmp=p=>p.current>0&&p.current<.005?'低于 0.01 nA':fmt(p.current)+' nA';
 const hasPair=s=>s.lo!==null&&s.hi!==null&&Math.abs(s.hi-s.lo-.01)<1e-8;
 function clearPair(s){s.lo=null;s.hi=null}
 function observe(s){
    if(!onBench(s))return;
    const p=readCurrent(s);
    if(!p.emits||s.polarity>0)return;
    const v=+s.v.toFixed(2);
    if(p.current>0)s.lo=s.lo===null?v:Math.max(s.lo,v);
    else s.hi=s.hi===null?v:Math.min(s.hi,v)
 }
 function begin(s,nm=s.nm,W=s.W,power=s.power){
   if(s.W!==W)s.sim=[];
   s.demo=null;s.mode=0;s.nm=nm;s.W=W;s.power=power;s.polarity=1;s.v=.2;s.time=0;
   clearPair(s);s.tip='';
 }
 function near(s){
    const q=scan(s.nm,s.W,s.power);clearPair(s);
    if(!q){
      s.polarity=1;s.v=.2;
      s.tip=s.power?'正向仍无出射。换成更短的波长再测。':'请先打开光源。';return
    }
    s.polarity=-1;s.v=q.lo;observe(s);
    s.tip='已扫至最后有流的一格。反压再加 0.01 V，观察光电流。'
 }
 function advance(s){
    s.polarity=-1;s.v=Math.min(2.5,+(s.v+.01).toFixed(2));observe(s);
    s.tip=hasPair(s)?'已夹住截止点。可以收下这一行，再换波长。':'反向扫描中。保留最接近截止的有流、无流两次读数。'
 }
 function capture(s){
   if(!hasPair(s)||!readCurrent(s).emits){s.tip='还没有相邻的有流、无流两格，暂不记点。';return}
   let j=s.sim.findIndex(o=>o.nm===s.nm);
   let obj={nm:s.nm,lo:s.lo,hi:s.hi,W:s.W,power:s.power};
   if(j>=0)s.sim[j]=obj;else if(s.sim.length<12)s.sim.push(obj);
   else{s.tip='本组已有 12 个波长。请先导出，再清空本组。';return}
   const need=3-s.sim.length;s.tip='已记 '+s.nm+' nm，取上界 '+fmt(s.hi)+' V。'+(need>0?'再测 '+need+' 个不同波长。':'切到“模拟拟合”查看斜率。')
 }
 function three(s){
   const wl=s.W<=2.2?[500,450,400]:s.W===2.75?[430,400,350]:[380,350,320];
   let p=s.power>0?s.power:1;
   s.demo=wl.map(nm=>({...scan(nm,s.W,p),W:s.W,power:p}));
   s.mode=1;s.tip='三波长演示独立于自测组。每行记录首次真零的反压大小。';s.running=false
 }
 function bracket(s){
    if(hasPair(s))return '('+fmt(s.lo)+', '+fmt(s.hi)+'] V';
    if(s.lo===null&&s.hi===null)return '尚未扫描';
    if(s.hi===null)return '大于 '+fmt(s.lo)+' V';
    if(s.lo===null)return '至多 '+fmt(s.hi)+' V';
    return '('+fmt(s.lo)+', '+fmt(s.hi)+'] V';
 }
 function manual(s,rows){
    if(!Array.isArray(rows)||rows.length<3||rows.length>24)return '请录入 3 到 24 行，每行一组观测。';
    let data=[];
    for(let i=0;i<rows.length;i++){
       let r=rows[i],head='第 '+(i+1)+' 行';
       if(!Array.isArray(r)||r.length!==2||!r.every(Number.isFinite))return head+'需要两个有效数字，依次是波长和遏止电压大小。';
       if(r[0]<100||r[0]>2500)return head+'的波长请以 nm 输入，支持 100 至 2500 nm。';
       if(r[1]<=0||r[1]>15)return head+'只收大于 0 且不超过 15 V 的有效电压大小。无出射请删去该行。';
       data.push([r[0],r[1]])
    }
    if(new Set(data.map(r=>r[0])).size<3)return '至少需要三个不同波长。重复测量可以保留，拟合时逐行等权。';
    const p=fit(data);if(!p)return '有效频率跨度不足，无法拟合斜率。';
    s.hand=data;s.demo=null;s.mode=2;s.running=false;s.tip='已录入 '+data.length+' 行，按波长换算频率。手录点与模拟点分开计算。';return ''
 }
 function rowsView(s,rows,showFit){
   if(s.mode===2){
      let model=showFit?fit(rows):null;
      return [['波长 / nm','频率 / THz','电压 / V','残差 / mV'],...rows.map(([x,y],i)=>[String(x),fmt(T.fTHz(x),3),String(y),model?fmt(1e3*model.residuals[i],2):'—'])]
   }
   return [['波长 / nm','频率 / THz','有流 / V','真零 / V'],...simulation(s).map(d=>[String(d.nm),fmt(T.fTHz(d.nm),2),fmt(d.lo),fmt(d.hi)])]
 }
 function pstats(s){
    if(isOne(s))return T.oneRead(s);
    const rows=activeRows(s),m=rows.length<3?null:fit(rows),p=readCurrent(s),extra=rowsView(s,rows,!!m);
    if(!onBench(s)){
       let quality=!m?'至少需要三个不同波长。':m.planck<=0?'斜率非正。请检查极性、波长单位和读数。':m.b>=0?'截距非负。请检查电势零点，勿直接把截距解释成逸出功。':'用拟合斜率乘元电荷得到 h。';
       let status=(!rows.length?(s.mode===1?'切回光电管测量，或使用三波长快扫。':'请在录入表中填写有效的实测或练习数据。'):(s.tip||'')+' '+quality).trim();
       return {stats:[['当前来源',s.mode===2?'手录表':s.demo?'快扫演示':'模拟上界'],['有效组数',rows.length+' 组'],['拟合斜率',m?T.fitNumber(m.m*1000,3)+' mV/THz':'待拟合'],['h 估计值',m&&m.planck>0?compact(m.planck,3)+' J·s':'—']],
          status,extra,note:m?'带截距等权拟合，截距 '+T.fitNumber(m.b,4)+' V。残差均方根 '+fmt(1e3*m.rms,2)+' mV。'+(s.mode===1?'量程步长会使各点略偏高。':'使用者提供的数据，未核对仪器校准。'):'不把无出射当成 0 V。'}
    }
    const warning=!s.power?'光源关闭，不能测截止。':!p.emits?'光子能量低于逸出功，正向收集也没有出射。此行不进拟合。':
      hasPair(s)?'已获得相邻的两格读数。可记入拟合表。':s.polarity>0?'当前正向收集。换成反压或点“快扫到最后有流”，观察电流。':
      p.current>0?'仍有电子到达。继续增加反压，找到相邻的首次真零。':'已无电流。减小反压，找到相邻的最后有流。';
    return {stats:[['板间电压',sign(p.voltage)+' V'],['光电流',showAmp(p)],['截止区间',p.emits?bracket(s):'无有效点'],['已记录',s.sim.length+' 个波长']],
      status:s.tip||warning,extra:rows.length?extra:undefined,note:'电子由左向右发射。板间电压为收集极减去阴极的电势，截止区间按反压大小记录。'}
 }
 function psnap(s){
   if(isOne(s))return T.oneSnapshot(s);
   const p=readCurrent(s),rows=activeRows(s),model=rows.length<3?null:fit(rows),bench=onBench(s);
   const desc=rows.map(([nm,y])=>nm+' nm / '+y+' V').join(' | ');
   return {'来源':s.mode===2?'手录':s.demo?'理想模拟快扫':'理想模拟自测','视图':['光电管','拟合上界','拟合手录'][s.mode],
    '波长 (nm)':bench?s.nm:'','功率 (μW)':bench?s.power:'','逸出功 (eV)':s.mode===2?'':s.W,
    '收集极电压 (V)':bench?p.voltage:'','光子能量 (eV)':bench?p.photon:'','出射状态':bench?(p.emits?'有出射':s.power?'未出射':'关光'):'',
    '电流 (nA)':bench?p.current:'','最后有流 (V)':bench?s.lo??'':'','首次真零 (V)':bench?s.hi??'':'',
    '拟合点数':rows.length,'拟合数据':desc,'扫描区间 (V)':s.mode===2?'':simulation(s).map(r=>r.nm+' nm ('+fmt(r.lo)+', '+fmt(r.hi)+']').join(' | '),'斜率 (V·s)':model?model.q:'','纵截距 (V)':model?model.b:'',
    'h估计值 (J·s)':model&&model.planck>0?model.planck:'','均方根残差 (V)':model?model.rms:''};
 }
 const lab={
   code:'P1',sec:'4.2',anchor:'4.2.4',targets:['4.2.1','4.2.2','4.2.3','4.2.4','4.2.5','4.2.6','4.2.7','4.2.8'],
   title:'用光电管估测普朗克常数',short:'光电管读数',kind:'读数实验',
   intro:'照亮光阴极，切换收集极极性。找到电流消失前后的两格电压，再从三个波长的读数估算普朗克常数。',
   question:'如果正向收集时已经没有光电流，能记下一个零伏的截止点吗？',
   steps:['在 450 nm 下改变入射光功率，比较饱和电流。','快扫到最后有流，再加一格反压，收下这次读数。','换 500 和 400 nm 重测，切到模拟拟合查看斜率。'],
   transfer:'若每次记录的反压都偏高 0.10 V，拟合得到的普朗克常数会变吗？',
   answer:'给所有纵坐标加相同常数，两点之间的电压差不变。保留截距时斜率不变，h 的估计也不变。若偏差随测量次序改变，还需检查漂移。',
   theory:[['方向','光电子带负电。右板电势较高时，电场指向左，电子受力向右。单电子模式中，板间距 L = 10 mm，a = eU/(mL)。反接时速度连续，先变的是加速度。'],
     ['截止条件','单光子条件下，最大动能 K = hc/λ − W。若 K > 0，遏止电压的大小 Uₛ = K/e。低于阈频或没有光时，跳过该行。'],
     ['表头','设量子效率为 10%，饱和电流 I₀ = 0.10 eP/(hν)。取法向动能在 0 到 K 之间均匀分布，板间电压为 U 时，收集比例为 1 + eU/K，截在 0 至 1 之间。'],
     ['拟合','以 0.01 V 步长找最后有流与首次真零，区间右端作为上界估计。拟合 Uₛ = mν + b，h = em。横轴从 THz 换成 Hz 后再计算。'],
     ['手录','同一阴极的有效读数另作一组。示例行只为试填。以电压大小输入，有接触电势时截距还需校正。']],
   limit:'教学模拟。假定理想单色光、恒定光斑和量子效率，忽略暗电流、接触电势、空间电荷和噪声。稳态真零由模型判断，实物仪表的零读数只表明未分辨出电流。稳态粒子群为示意。单电子模式忽略电路切换瞬态，按匀强场计算，触板时显示接触前速度。',
   refs:refs('E','Q','N','M'),bg:'#0b2031',ink:'#e8f6ff',accent:'#ffcf7b',
   initial:{mode:0,nm:450,power:1,W:2.2,polarity:1,v:.20,sim:[],hand:[],lo:null,hi:null,tip:'',running:false,time:0,demo:null,...T.oneState()},
   controls:[
     choice('mode','查看',[[0,'光电管'],[1,'模拟拟合'],[2,'手录拟合'],[3,'单电子']]),
     range('nm','波长',300,700,1,0,'nm',onBench),
     choice('polarity','收集极',[[1,'正向收集'],[-1,'反向减速']],onBench),
     range('v','电压大小',0,2.50,.01,2,'V',onBench),
     button('快扫到最后有流',near,onBench),
     button('反压再加一格',advance,onBench,s=>!readCurrent(s).emits||s.v>=2.5),
     button('收下这次读数',capture,onBench,s=>!hasPair(s)),
     range('power','入射光功率',0,2.50,.05,2,'μW',onBench),
     choice('W','逸出功 · 换样会清空模拟组',[[2.2,'2.20 eV'],[2.75,'2.75 eV'],[3.2,'3.20 eV'],[1.9,'1.90 eV']],onBench),
     button(s=>s.demo?'回到自测组':'三波长快扫并拟合',s=>{if(s.demo){s.demo=null;s.tip='已回到原有的自测组。'}else three(s)},benchOrFit),
     button('清空模拟组',s=>{s.sim=[];s.tip='模拟组已清空。'},benchOrFit,s=>!s.sim.length||!!s.demo),
     button('清空手录组',s=>{s.hand=[];s.tip='手录组已清空。'},s=>s.mode===2,s=>!s.hand.length),
     choice('onePolarity','收集极电势',[[1,'右板较高'],[-1,'右板较低']],oneFree),
     range('oneV','电压大小',0,1.50,.01,2,'V',oneFree),
     button('立即反接两板',s=>{s.onePolarity=-s.onePolarity;T.switchOne(s)},oneFree,s=>!s.oneV),
     button('前进 1 ns',s=>{s.running=false;T.stepOne(s,1)},oneFree),
     button('再发一颗电子',s=>T.startOne(s),isOne)
   ],
   presets:[
     preset('450 nm',s=>begin(s,450,s.W,s.power||1)),preset('500 nm',s=>begin(s,500,s.W,s.power||1)),
     preset('400 nm',s=>begin(s,400,s.W,s.power||1)),preset('650 nm 红光',s=>begin(s,650,s.W,s.power||1)),
     preset('双倍光功率',s=>begin(s,450,2.2,2)),
     preset('换向前一刻',s=>Object.assign(s,T.oneState(),{mode:3,demo:null,running:false})),
     preset('500 nm · 1.90 eV',s=>begin(s,500,1.90,1))
   ],
   change(s,k){
     if(k!=='button')s.tip='';
     if(k==='oneV'||k==='onePolarity')T.switchOne(s);
     if(s.mode!==1)s.demo=null;
     if(k==='W'){s.sim=[];s.tip='已换光阴极，重新测量本组波长。'}
     if(k==='nm'||k==='power'||k==='W')clearPair(s);
     if(k==='mode'&&!onBench(s))s.running=false;
     observe(s)
   },
   tick(s,dt){if(isOne(s)){if(T.beforeContact(s)){T.startOne(s);s.running=true}T.stepOne(s,dt*6);return}if(!onBench(s)){s.running=false;return}s.time+=dt},
   table:{label:'用手录数据独立拟合',headers:['真空波长 (nm)','遏止电压大小 (V)'],hint:'同一阴极，至少三个不同波长。每行两个正数。无出射的行不要填写。下方为试填数据。',example:'500,0.28\n450,0.56\n400,0.90\n350,1.34',apply:manual},
   draw(a,s,r){if(isOne(s))T.oneDraw(a,s,r);else if(onBench(s))T.photocircuit(a,r,s);else T.fitBoard(a,lab,s,r,activeRows(s),false)},
   read:pstats,snapshot:psnap
 };
 bindLab(lab);

 const hist={
   code:'P2',sec:'4.2',anchor:'4.2.6',targets:['4.2.4','4.2.6','4.2.7'],
   title:'重读密立根图中的六个点',short:'密立根读图',kind:'历史数据',
   intro:'在重绘的六个圆心上拟合一条直线。把所有点同时平移，再只微调一个圆心，观察斜率。',
   question:'图中的零电势线若整体错开了一小格，斜率会跟着变吗？',
   steps:['先比较六点拟合与前五点拟合，记下斜率差。','让全部电势同时增加 0.30 V，比较斜率和截距。','只给一个圆心增加读图偏差，再换成靠近中央的点。'],
   transfer:'同样把一个点读高 0.02 V，为什么最右侧的点往往比横坐标接近平均值的点影响大？',
   answer:'带截距最小二乘拟合时，一个纵坐标误差引起的斜率变化正比于该点频率与平均频率之差。靠近均值时贡献小，两端的点更容易改变斜率。',
   theory:[
    ['读图','按 1916 年论文第 372 页表 I 的波长换算频率，再从第 373 页图 6 的六个圆心读取纵坐标。保留图中正负号，未把表 I 中单次偏转读数直接当成截止电压。'],
    ['独立估计','按六个点等权拟合电势与频率，带截距。圆心取读约有 0.02 V 量级的不确定性，这里用它构造偏移对照。'],
    ['原文对照','论文第 374 页给这组斜率约 4.124 mV/THz，并重点考虑前五点。用当时的电荷值得 h 约 6.56×10⁻³⁴ J·s，改用今天的元电荷则约为 6.607×10⁻³⁴ J·s。'],
    ['单位','1 mV/THz = 10⁻¹⁵ V·s。图中拟合都按现代元电荷换算。斜率与截距要分开比较。']],
   limit:'论文图 6 的人工读图与课堂重算，保留图中的带符号电势。波长按近似真空值换算，忽略空气折射率。读图偏差量级不代表统计置信区间。平移和微调均为另加的教学对照。',
   refs:refs('M','N'),bg:'#f4efe3',ink:'#233443',accent:'#a8471c',
   initial:{n:6,k:5,offset:0,err:0},
   controls:[choice('n','参与拟合',[[6,'全部六点'],[5,'前五点']]),range('offset','整体电势偏移',-.30,.30,.01,2,'V'),
      {...range('k','选中圆心',0,s=>s.n-1,1),format:v=>fmt(T.historical[Math.round(v)][0],1)+' nm'},
      range('err','仅选中点的读图偏差',-.02,.02,.005,3,'V')],
   presets:[preset('原图六点',{n:6,k:5,offset:0,err:0}),preset('原图前五点',{n:5,k:4,offset:0,err:0}),
      preset('整体上移',{n:6,k:5,offset:.3,err:0}),preset('只动最右点',{n:6,k:5,offset:0,err:.02})],
   change(s){s.k=Math.min(s.k,s.n-1)},
   draw(a,s,r){T.fitBoard(a,hist,s,r,histData(s),true)},
   read(s){
      const d=histData(s),m=fit(d),base=fit(T.historical.slice(0,s.n));
      return {stats:[['当前斜率',fmt(m.m*1000,4)+' mV/THz'],['纵截距',fmt(m.b,4)+' V'],['由斜率估计 h',compact(m.planck,3)+' J·s'],['相对原图斜率差',sign((m.m-base.m)*1e3,4)+' mV/THz']],
       status:'第 '+(s.k+1)+' 个圆心，'+fmt(d[s.k][0],1)+' nm。'+((s.offset||s.err)?'虚线是原读数拟合，实线为偏移后重算。':'未加偏移。比较最左和最右的圆心，留意电势的正负号。'),
       extra:[['波长 / nm','频率 / THz','原图 / V','当前 / V','残差 / mV'],...d.map(([n,v],i)=>[fmt(n,1),fmt(T.fTHz(n)),fmt(T.historical[i][1]),fmt(v,3),fmt(m.residuals[i]*1e3,1)])],
       note:'出处为密立根 1916 年论文图 6，原文这一组斜率为 4.124 mV/THz。此处用圆心读数独立拟合。'}
   },
   snapshot(s){let d=histData(s),f=fit(d);return {'来源':'1916 图6独立读图','选用点数':s.n,'选中波长 (nm)':d[s.k][0],
      '整体偏移 (V)':s.offset,'单点偏移 (V)':s.err,'斜率 (V·s)':f.q,'截距 (V)':f.b,'估计 h (J·s)':f.planck,'拟合点 (nm 配 V)':d.map(v=>v.join('/')).join(' | ')}}
 };
 bindLab(hist)
}

// 30-atom.js

// R1. The incidence line and the true turning distance can be measured separately.
{
 const {range,choice,button,preset,refs,bindLab,fmt,clip,PI,scattered,orbitFrame,orbit}=T;
 function solve(s){
   if(!s.inverse)return scattered(s.E,s.b);
   let a=scattered(s.E,0).a;
   return scattered(s.E,s.theta>=180?0:a/Math.tan(s.theta*PI/360));
 }
 function box(n){return n?{x:15,y:97,w:530,h:384}:{x:24,y:79,w:912,h:359}}
 function setRatio(k){return s=>{s.inverse=0;s.E=5;s.b=scattered(5,k,true).b;s.running=false;s.t=.5}}
 const lab={
   code:'R1',sec:'4.3',anchor:'4.3.3',targets:['4.3.3'],
   title:'量一量粒子被金核偏转多少',short:'金核散射',kind:'轨迹测量',
   intro:'拖动入射虚线，观察同一颗金核的散射轨迹。给定偏转角也可以反查瞄准距离。',
   question:'让入射方向与出射方向恰好垂直，入射虚线应离金核多远？',
   steps:['依次试两格、一格和半格，比较三次的偏转角。','留下轨迹，保持瞄准距离不动，将入射能量调高。','给定偏角 90° 反查，比较蓝线和绿线的长度。'],
   transfer:'两次实验的入射能量分别为 4 MeV 和 8 MeV，都要求偏转 90°。第二次该怎样瞄准？',
   answer:'偏转 90° 时 b = a，a 与入射能量成反比。第二次的瞄准距离取第一次的一半，由约 28.44 fm 减至 14.22 fm。最近距离另有定义。',
   theory:[['度量','α 粒子带电 +2e，金核带电 +79e。入射动能为 E，令 a = 158e²/(8πε₀E)。1 fm 为 10⁻¹⁵ m。'],
     ['偏转角','两条渐近线确定散射前后的方向。瞄准距离 b 从核量到入射渐近线，满足 b = a cot(θ/2)。b = 0 的正碰沿原路折返。'],
     ['最近距离','把无穷远的动能写成最近点的切向动能与势能之和，得到 rₘᵢₙ = a + √(a²+b²)。即使正碰也会在 2a 处返回。']],
   limit:'经典、非相对论、静止点状金核的单次库仑散射。忽略反冲、电子屏蔽与多次散射。轨道横纵同尺度并自动取景，粒子和核的图标放大，播放时间已缩放。',
   refs:refs('RUTH','RUTH0','N'),bg:'#16182a',ink:'#fff6e6',accent:'#ffcb69',
   initial:{E:5,b:scattered(5,2,true).b,inverse:0,theta:90,t:.5,mark:null,running:false},
   controls:[
      choice('inverse','已知条件',[[0,'给瞄准距离'],[1,'给偏转角']]),
      range('b','瞄准距离 b',0,120,.1,1,'fm',s=>!s.inverse),
      range('theta','偏转角 θ',40,180,.1,1,'°',s=>!!s.inverse),
      range('E','入射动能',3,8,.1,1,'MeV'),
      button('留下轨迹',s=>{let p=solve(s);s.mark={E:s.E,b:p.b}}),
      button('撤掉留影',s=>s.mark=null,s=>!!s.mark)],
   presets:[preset('两格',setRatio(2)),preset('一格',setRatio(1)),preset('半格',setRatio(.5)),preset('90° 反查',{inverse:1,theta:90,E:5,t:.5,running:false}),preset('正碰',setRatio(0))],
   change(s,k){if(k==='b'||k==='E'||k==='theta')s.t=.5},
   tick(s,dt){s.t=(s.t+dt/4.8)%1},
   pointer(s,{x,y,narrow:n,phase}){
      if(s.inverse||phase==='up')return;
      const box1=box(n);if(x<box1.x||x>box1.x+box1.w||y<box1.y||y>box1.y+box1.h)return;
      let p=solve(s),fr=orbitFrame(box1,p,s.mark&&scattered(s.mark.E,s.mark.b));
      s.b=+clip((fr.oy-y)/fr.sc,0,120).toFixed(1);s.t=.5;
   },
   draw(a,s,{narrow:n,w}){
      const {text,ti,tr,line,dot,fig}=a;
      let p=solve(s),b=box(n),ref=s.mark&&scattered(s.mark.E,s.mark.b),ink=lab.ink,orange=lab.accent,blue='#8de4eb',gray='#c8c8dd';
      let {u}=orbit(a,b,p,{ref,z:n?21:23,progress:s.t});
      text('α  →  金核',n?23:32,n?34:38,n?23:25,ink,600);
      fig(fmt(s.E,1)+' MeV',n?23:190,n?69:40,n?22:27,orange,'left');
      tr('θ = '+fmt(p.deg,1)+'°',w-(n?23:32),n?49:38,n?36:38,blue,600);
      const yy=n?515:475;
      line(28,yy,64,yy,blue,3,[5,5]);text('瞄准距离',76,yy,21,blue,500);
      fig(fmt(p.b,1)+' fm',n?180:199,yy,n?22:25,ink,'left');
      let x2=n?28:357,y2=n?558:475;
      line(x2,y2,x2+36,y2,'#a8efb2',3,[5,5]);dot(x2+34,y2,5,'#16182a','#a8efb2',2);
      text('最近距离',x2+48,y2,21,'#a8efb2');
      fig(fmt(p.closest,1)+' fm',x2+(n?152:171),y2,n?22:25,ink,'left');
      tr('b / a = '+fmt(p.r,2),w-26,yy,n?23:27,ink,600);
      if(ref){const sx=w-(n?192:203),sy=n?558:522;line(sx,sy,sx+40,sy,'#d6a2ff',2.8,[6,4]);tr('留影 '+fmt(ref.deg,1)+'°',w-26,sy,20,'#e1baff',500)}
      let step=Math.max(1,Math.ceil(14/u)),caption='每格 '+(step===1?'a':'为 '+step+'a')+'   ·   a = '+fmt(p.a,2)+' fm';
      text(caption,n?26:28,n?599:522,n?20:21,gray);
   },
   read(s){
      const p=solve(s);
      let desc=p.b<1e-8?'正碰时沿原路返回。':Math.abs(p.deg-90)<.05?'出射方向与入射方向垂直。':p.deg>90?'出射方向在入射方向的后半空间。':'出射方向仍在前半空间。';
      let ref=s.mark?'紫色虚线保留了 '+fmt(s.mark.E,1)+' MeV、b = '+fmt(s.mark.b,1)+' fm 的轨迹。':'留下轨迹后再调能量，两条曲线可直接比较。';
      return {stats:[['偏转角',fmt(p.deg,1)+'°'],['瞄准距离',fmt(p.b,2)+' fm'],['最近距离',fmt(p.closest,2)+' fm'],['b / a',fmt(p.r,3)]],
        status:desc+ref,note:s.inverse?'当前从偏角反推 b，改变入射动能会改变所需的瞄准距离。':'在图中沿竖直方向拖动入射线。角度看两条虚线，最近点看绿色圆环。'}
   },
   snapshot(s){let p=solve(s);return {'给定量':s.inverse?'偏转角':'瞄准距离','入射动能 (MeV)':s.E,'a (fm)':p.a,'瞄准距离 b (fm)':p.b,'b/a':p.r,'最近距离 (fm)':p.closest,'偏转角 (度)':p.deg,'留影入射动能 (MeV)':s.mark?.E??'','留影 b (fm)':s.mark?.b??''}}
 };bindLab(lab)
}
// R2. The same deflection follows for different masses at fixed acceleration voltage.
{
 const {range,choice,button,preset,refs,bindLab,fmt,clip,sign,beam,crt,crtFrame}=T;
 const box=n=>n?{x:9,y:127,w:536,h:331}:{x:17,y:82,w:926,h:380};
 function calc(s){const p=beam(s.U,s.V),speed=p.speed/Math.sqrt(s.mass);return {...p,speed,tPlate:4e7/speed,accel:-(T.e/(T.me*s.mass))*p.field}}
 const lab={
   code:'R2',sec:'4.3',anchor:'4.3.2',targets:['4.3.2'],
   title:'翻转极板，追踪屏上的亮点',short:'带电束偏转',kind:'电子束管',
   intro:'调节两块极板的电势差，读出荧光屏上亮点的高度。再换一束电荷相同、质量不同的假想粒子。',
   question:'能从偏转方向判断电荷符号，能否只用这一个亮点求出质量？',
   steps:['先把偏转电压调到零，记下屏上的零点。','上板接正，留下轨迹，再交换极板的正负。','回到原极性，只把粒子质量变成四倍，比较屏高和过板时间。'],
   transfer:'已知电荷量的大小等于元电荷，再加一个能测水平速度的装置，怎样求质量？',
   answer:'如果从静止出发，只靠加速电压 V 获得动能，则 m = 2eV/vₓ²。要测的是进入偏转板之前的速度，同时需校准加速电压，并检查非相对论近似。',
   theory:[['方向','上板减下板为 U，向上为正。板间距 d = 20 mm，电场 Eᵧ = −U/d。负电荷的受力方向与电场相反。'],
     ['入射','粒子带电 −e，经电压 V 从静止加速得 vₓ² = 2eV/m。板长 L = 40 mm，出板后至屏 D = 60 mm。'],
     ['屏高','板间 y = Ux²/(4dV)，出板后沿切线飞行。屏上 y = UL(L+2D)/(4dV)，质量在两个效应相消后退出结果。']],
   limit:'理想均匀电场、无边缘场、忽略重力与相对论修正。电子之外的质量只作假设比较。横纵比例分别缩放，管壳和亮斑为示意，播放时间放慢。',
   refs:refs('BEAM','N'),bg:'#071d20',ink:'#edfff6',accent:'#9cedbd',
   initial:{U:40,V:400,mass:1,ref:null,running:false,t:.26},
   controls:[range('U','上板减下板',-60,60,1,0,'V'),button('交换两极',s=>s.U=-s.U,null,s=>!s.U),
      range('V','加速电压',240,1000,10,0,'V'),choice('mass','质量相对电子',[[1,'1 倍'],[2,'2 倍'],[4,'4 倍']]),
      button('留住这条轨迹',s=>s.ref={U:s.U,V:s.V,mass:s.mass}),button('撤掉留影',s=>s.ref=null,s=>!!s.ref)],
   presets:[preset('校零',{U:0,V:400,mass:1}),preset('上板为正',{U:40,V:400,mass:1}),preset('只换质量',{U:40,V:400,mass:4,ref:{U:40,V:400,mass:1}})],
   tick(s,dt){s.t=(s.t+dt*calc(s).speed/3.5e7)%1},
   pointer(s,{x,y,narrow:n}){const b=box(n),{dy,X,Y}=crtFrame(b);if(x<X(87)||y<b.y||y>b.y+b.h)return;s.U=Math.round(clip((Y(0)-y)/dy*s.V/80,-60,60))},
   draw(a,s,{w,narrow:n}){
      const {text,tr,ti,fig,line,dot}=a,ink=lab.ink,mint=lab.accent,muted='#a7ccc7',gold='#ffd1a0';
      const p=calc(s),b=box(n);
      crt(a,b,s.U,s.V,{prev:s.ref,z:n?20:23,stamp:s.t});
      text('上板 − 下板',25,33,n?21:23,muted);
      fig(sign(s.U,0)+' V',n?25:188,n?80:34,n?33:35,ink,'left');
      tr('屏高  /  mm',w-26,33,n?21:23,muted,500);
      fig(sign(p.dy,2),w-26,n?80:74,n?36:31,mint,'right');
      if(!n){ti('粒子电荷  −e',w*.51,34,23,ink,500)}
      if(n){line(23,110,w-23,110,'#26494a',1.2)}
      let Y=n?489:491;
      text(s.U?'虚线箭头为电场方向':'偏转板间无电场',25,Y,n?21:22,'#a3d6f2');
      if(s.ref){
         let same=Math.abs(T.beam(s.ref.U,s.ref.V).dy-p.dy)<1e-8;
         const cap=same?'轨迹与留影重合':'橙色虚线为留影';
         tr(cap,w-26,Y,21,gold,500)
      }
      const end=n?565:529;
      if(n){
         text('过板时间',25,end-19,20,muted);fig(fmt(p.tPlate,2)+' ns',25,end+18,30,ink,'left');
         tr('粒子质量',w-25,end-19,20,muted,500);tr('电子的 '+s.mass+' 倍',w-25,end+18,26,ink,600)
      }else{
         text('质量为电子的 '+s.mass+' 倍',25,end,21,ink);
         tr('过板时间   '+fmt(p.tPlate,2)+' ns',w-26,end,23,ink,600)
      }
   },
   read(s){
     let p=calc(s),pos=s.U>0?'上板电势高，亮点向上偏。':s.U<0?'下板电势高，亮点向下偏。':'两板等势，亮点在零点。';
     let ref=s.ref?'留影过板用时 '+fmt(calc(s.ref).tPlate,2)+' ns。当前质量为电子的 '+s.mass+' 倍。':'留下轨迹后交换两极，或保持两项电压只改粒子质量。';
     return {stats:[['屏上偏移',sign(p.dy,2)+' mm'],['板间场强分量',sign(p.field,0)+' V/m'],['入射速度',fmt(p.speed/1e6,2)+'×10⁶ m/s'],['过板时间',fmt(p.tPlate,2)+' ns']],
       status:pos+ref,note:'在屏旁竖直拖动可反调极板电压，限于 ±60 V。图中水平虚线是零位。'}
   },
   snapshot(s){let p=calc(s);return {'上板减下板 U (V)':s.U,'加速电压 (V)':s.V,'相对电子质量':s.mass,'入射速度 (m/s)':p.speed,'竖直场强 (V/m)':p.field,'竖直加速度 (m/s²)':p.accel,'过板时间 (ns)':p.tPlate,'出板偏移 (mm)':p.exit,'屏上偏移 (mm)':p.dy,'留影屏高 (mm)':s.ref?calc(s.ref).dy:''}}
 };bindLab(lab)
}
// R3. Give the lower level and derive the upper level from a rounded wavelength.
{
 const {choice,button,preset,refs,bindLab,fmt,clip,hydrogen,colwave,comb,hLevel}=T;
 const names=['红线','蓝绿线','蓝紫线','紫线','近紫外端'];
 function row(s){
    const p=hydrogen(s.target),candidate=hydrogen(s.guess);
    const nm=+p.nm.toFixed(1),E=T.hc/nm,upper=p.b+E;
    return {p,candidate,nm,E,upper,n:Math.sqrt(-T.EI/upper),right:s.target===s.guess}
 }
 const box=n=>n?{x:31,y:129,w:494,h:77}:{x:35,y:157,w:454,h:99};
 const lab={
   code:'R3',sec:'4.3',anchor:'4.3.4',targets:['4.3.4','5.1.1'],
   title:'用氢谱线反查跃迁起点',short:'氢谱反查',kind:'光谱推断',
   intro:'从五条氢发射线里选一条，已知终点在第二能级。先选起始能级，再核对真空波长和跃迁箭头。',
   question:'真空波长为 656.5 nm 的这束红光，来自哪两个能级之间的跃迁？',
   steps:['选红线，把它的真空波长换成光子能量。','从第二能级向上量出这段能量，选择起点再核对。','换到短波端，比较相邻谱线和上能级的间隔。'],
   transfer:'把发射变成吸收，同一对能级的光子能量和箭头会发生什么变化？',
   answer:'忽略线宽、反冲等修正，能量差的大小不变，吸收箭头反向，光子能量仍为 hc/λ。是否能观察到这条吸收线，还取决于初态的占据和跃迁是否允许。',
   theory:[['能量刻度','以电离极限为零，氢能级近似 Eₙ = −13.5983 eV/n²。这里取电子和质子的约化质量。'],
     ['从谱到能级','巴耳末系发射终态为 n = 2。已知真空波长 λ，起始能量 E上 = E₂ + hc/λ，hc ≈ 1239.84 eV·nm。'],
     ['验证','把候选 n 代回 λ = hc/(Eₙ−E₂)。用表中保留到 0.1 nm 的读数反推，所得 n 可能与整数略有差别。']],
   limit:'五条谱线由无精细结构的氢原子模型生成。采用真空波长，忽略精细结构、外场、反冲和线宽。颜色、亮度与线宽作示意，非实测谱强。高能级旁文字错开以便辨识。',
   refs:refs('Bo','BAL','N'),bg:'#121729',ink:'#fff6ec',accent:'#ff9987',
   initial:{target:3,guess:4,checked:0},
   controls:[choice('target','选一条发射线',names.map((s,j)=>[3+j,s])),choice('guess','猜起点 n',Array.from({length:5},(_,j)=>[j+3,String(j+3)])),
       button('核对跃迁',s=>s.checked=1,null,s=>!!s.checked),
       button('换下一条',s=>{s.target=3+(s.target-2)%5;s.checked=0})],
   presets:[preset('红线',{target:3,guess:4,checked:0}),preset('蓝绿线',{target:4,guess:3,checked:0}),preset('近紫外端',{target:7,guess:5,checked:0})],
   change(s,k){if(k==='guess'||k==='target')s.checked=0},
   pointer(s,{x,y,narrow:n}){
     let b=box(n);if(y<b.y-15||y>b.y+b.h+15||x<b.x-16||x>b.x+b.w+16)return;
     let q=380+310*(x-b.x)/b.w,best=3;
     for(let j=4;j<=7;j++)if(Math.abs(hydrogen(j).nm-q)<Math.abs(hydrogen(best).nm-q))best=j;
     if(s.target!==best){s.target=best;s.checked=0}
   },
   draw(a,s,{narrow:n,w}){
     const {text,ti,tr,fig,line,path}=a,{p,candidate,nm,E,upper,right}=row(s),b=box(n),z=n?21:22;
     const color=colwave(p.nm),ink=lab.ink,gold='#ffd27c',muted='#bac9de';
     text('氢发射谱',n?25:33,n?36:43,n?23:25,ink,600);
     fig(fmt(nm,1)+' nm',n?w-24:35,n?36:98,n?34:39,color,n?'right':'left');
     text('真空波长  /  nm',n?25:35,n?87:320,z,muted);
     comb(a,b,{z,target:s.target,selected:s.checked?s.guess:null,labels:true,opacity:j=>j===s.target?1:.54});
     let y0=n?276:378;
     line(n?24:33,y0-(n?13:27),n?w-24:490,y0-(n?13:27),'#414d64',1.5);
     let actual=s.checked?s.target:s.guess,box2=n?{x:70,y:349,w:447,h:228}:{x:596,y:106,w:329,h:390};
     const px=n?33:554;
     text('n',px,box2.y-34,z,muted,600);tr('能量  /  eV',box2.x+box2.w,box2.y-34,z,muted,500);
     hLevel(a,box2,{z,n:actual,energy:true,arrowX:.33,strong:s.checked?color:gold});
     if(n){
        text(s.checked?'推得  '+s.target+' → 2':'试选  '+s.guess+' → 2',n?25:35,284,z,s.checked?color:gold,600);
        tr(s.checked?(right?'与试选吻合':'试选为 '+s.guess+' → 2'):'待核对',w-26,284,z,muted,500)
     }else{
        text(s.checked?'由波长反推':'选一个起点',35,384,22,muted);
        text(s.checked?'n = '+s.target+'  →  2':'n = '+s.guess+'  →  2',35,439,35,s.checked?color:gold,600);
        text(s.checked?(right?'起点吻合':'试选 '+s.guess+' → 2 与谱线不符'):'核对后标出试选对应的谱线',35,507,21,muted);
        if(s.checked)fig(fmt(E,3)+' eV',488,436,29,ink,'right')
     }
   },
   read(s){
     let {candidate,nm,E,upper,n,right}=row(s);
     let caption=s.checked?(right?'这次选对了。':'这条线需要另一个起点。')+'反推 n ≈ '+fmt(n,3)+'，取 '+s.target+'。金色尖标指出试选谱线，能级图显示对应正确答案的向下跃迁。':'先把光子能量加到第二能级的能量上。选定起点后核对，能级图上暂用金色画试选箭头。';
     return {stats:[['真空波长',fmt(nm,1)+' nm'],['光子能量',fmt(E,3)+' eV'],['第二能级',fmt(-T.EI/4,3)+' eV'],['反推起点能量',s.checked?fmt(upper,3)+' eV':'待核对']],
      status:caption,note:'点按光谱条可换线。上端谱线较密，也可直接按颜色选择。',
      ...(s.checked?{extra:[['跃迁','真空波长 (nm)','光子能量 (eV)'],['试选 '+s.guess+' → 2',fmt(candidate.nm,1),fmt(candidate.energy,3)],['反查 '+s.target+' → 2',fmt(nm,1),fmt(E,3)]]}:{})}
   },
   snapshot(s){let p=row(s);return {'真空波长 (nm)':p.nm,'光子能量 (eV)':p.E,'试选起点':s.guess,'终点':2,'核对':s.checked?'是':'否','试选波长 (nm)':s.checked?p.candidate.nm:'','反推上态能量 (eV)':s.checked?p.upper:'','反推 n':s.checked?p.n:'','对应上态 n':s.checked?s.target:''}}
 };bindLab(lab)
}

// 40-questions.js

// X1. Four predictions use distinct measured quantities; the last is an identifiability question.
{
 const {choice,button,preset,refs,bindLab,fmt,clip,peak,hydrogen,paper,notebook,plate}=T;
 const {ink,blue,red,rule,soft}=paper;
 const photo=f=>1e12*f*T.h/T.e-2.2;
 const p42=hydrogen(4,3),p32=hydrogen(3,2);
 const tasks=[
  {title:'加热炉的谱峰',archive:'甲',query:'温度从 3000 K 升到 6000 K，按波长计的谱峰移到哪里？',brief:'6000 K 的峰位',options:['不动','波长减半','波长加倍'],answer:1,
   why:'黑体的波长峰位与温度成反比。两条曲线各自把峰值缩放为 1，只比较横向位置。',u:'λ  /  μm',ylabel:'相对谱出射度',
   a:['3000 K',fmt(peak(3000),3)+' μm'],b:['6000 K',fmt(peak(6000),3)+' μm'],result:'峰位移动',effect:'原波长的一半'},
  {title:'光电管的遏止电压',archive:'乙',query:'频率从 600 THz 增至 700 THz，遏止电压怎样变化？',brief:'700 THz 的读数',options:['刚好加倍','降到零','增加约 0.41 V'],answer:2,
   why:'两种频率都能让电子逸出。电压差由频率差决定，横截距受逸出功影响，电压比不能直接当作频率比。',u:'ν  /  THz',ylabel:'遏止电压  /  V',
   a:['600 THz',fmt(photo(600),3)+' V'],b:['700 THz',fmt(photo(700),3)+' V'],result:'电压增加',effect:fmt(photo(700)-photo(600),3)+' V'},
  {title:'氢原子的相邻跃迁',archive:'丙',query:'4 → 3 与 3 → 2 都只降一级，前者发出的光有何不同？',brief:'4 → 3 的真空波长',options:['更长','相同','更短'],answer:0,
   why:'主量子数相邻不等于能级等距。4 → 3 对应的能量差较小，故光子能量较低、波长较长，落在红外波段。',u:'能量按比例绘制',ylabel:'主量子数  n',
   a:['3 → 2',fmt(p32.nm,1)+' nm'],b:['4 → 3',fmt(p42.nm,1)+' nm'],result:'能量差之比',effect:fmt(p42.energy/p32.energy,3)},
  {title:'一个上态，两条谱线',archive:'丁',query:'同一上态发出的两条线波长已知，再测什么能区分两种分支模型？',brief:'需要补测的量',options:['更多波长位数','分支光子数','炉子温度'],answer:1,
   why:'相同的波长可以配上不同的光子数。固定制备条件，校正探测效率后，分支光子数的比例才能估计两条跃迁的概率比。',u:'真空波长  /  nm',ylabel:'假设计数  /  个',
   a:['第一种假设','20 ∶ 80'],b:['第二种假设','80 ∶ 20'],result:'两谱线位置',effect:'完全相同'}
 ];
 const heading=s=>tasks[s.page],picked=s=>s['pick'+s.page],tested=s=>!!(s.revealed&(1<<s.page));
 const lab={
   code:'X1',sec:'5.1',anchor:'5.1.1',targets:['5.1.1','4.1.3','4.2.4','4.3.4','5.2.3'],
   title:'翻开四份记录做一次预判',short:'四份记录',kind:'证据研讨',
   intro:'依次读谱峰、电压和能级，再看同一上态的两条谱线。每次先作预判，再翻开另一列数据。',
   question:'哪些结论只靠谱线位置就能得出，哪些还需要知道光子数？',
   steps:['选加热炉，先猜升温后的峰位，再翻看图线。','再看光电管和氢原子，找出每幅图用的不同读数。','在最后一份记录里交换两条谱线的光子数，检查位置是否变动。'],
   transfer:'仪器在短波端只能收到实际光子数的一半，在长波端全收。两端计数相同，能说两条跃迁等概率吗？',
   answer:'还不能。先按探测效率还原发射光子数。若原子处于同一上态、两支均完整收集且没有再吸收等过程，校正后的短波与长波光子数之比为 2∶1。',
   theory:[['从不同读数出发','黑体的 λ峰T 为常数。光电管在阈值以上满足 eUₛ = hν − W，此处 W = 2.20 eV。氢谱满足 hc/λ = E上 − E下。'],
     ['同一上态','以氢原子 3p → 1s 和 3p → 2s 为例，位置约为 102.6 nm 与 656.5 nm。两幅假设计数图共用相同的能级差。'],
     ['还缺什么','若只考虑这两条自发辐射通道，分支概率由各通道的跃迁率除以总跃迁率得到。线的位置不能单独给出这些跃迁率。']],
   limit:'教学预测题。前三项是理想模型读数。最后两组光子数为故意对调的假设值，不能当作真实氢原子的分支比。计数顺序均为短波在前、长波在后。',
   refs:refs('B','E','Bo','H','N1','N2'),bg:'#f2edde',ink,accent:red,
   initial:{page:0,pick0:0,pick1:0,pick2:1,pick3:0,revealed:0,swapped:0},
   controls:[choice('page','翻到哪一份',[[0,'炉子'],[1,'光电管'],[2,'能级'],[3,'分支']]),
      ...tasks.map((q,k)=>choice('pick'+k,q.brief,q.options.map((t,j)=>[j,t]),s=>s.page===k)),
      button('翻看第二列',s=>{s.revealed|=1<<s.page;s.swapped=0},s=>!tested(s)),
      button(s=>s.swapped?'恢复 20 ∶ 80':'交换两线光子数',s=>s.swapped=1-s.swapped,s=>s.page===3&&tested(s)),
      button('下一份记录',s=>s.page=(s.page+1)%4,s=>tested(s))],
   presets:[preset('从第一份读起',{page:0,pick0:0,revealed:0,swapped:0}),preset('直接看分支',{page:3,pick3:0,revealed:0,swapped:0})],
   change(s,k){if(k.startsWith('pick'))s.revealed&=~(1<<s.page);if(k==='page')s.swapped=0},
   draw(a,s,{w,h,narrow:n}){
      const {text,tr,ti,line,fig,dot,path}=a,q=heading(s),reveal=tested(s),j=s.page,z=n?20:22;
      const b=n?{x:82,y:171,w:432,h:214}:{x:88,y:169,w:437,h:243};
      text('记录  '+q.archive,28,39,n?22:24,red,600);
      text(q.title,n?158:190,39,n?26:30,ink,600);
      line(27,80,w-27,80,ink,2.2);
      let X=n?30:609,Y=n?473:153;
      const hidden=j===3&&!reveal,known=hidden?'只知波长':q.a[1];
      text(hidden?'波长已知，计数待测':q.ylabel,n?28:47,120,z,soft,500);
      const drawn=plate(a,b,j,j===3?(s.swapped?80:20):j===1?(700-480)/340:1,+reveal,{z});
      if(j===3){
          if(!reveal)ti('只记位置',b.x+b.w*.5,b.y+b.h*.35,z,soft,500);
          else for(let v of drawn.labels)fig(String(v.n),v.x,v.y-z*.84,z+2,v.c)
      }
      if(j===0){line(b.x+b.w*.58,b.y+z*.6,b.x+b.w*.70,b.y+z*.6,blue,3,[7,5]);text('3000 K',b.x+b.w*.75,b.y+z*.6,z,blue)}
      if(j===2){
         let px=b.x+b.w*.30;
         fig(fmt(p32.energy,2)+' eV',px,b.y+b.h*.665,z+2,blue,'left');
         if(reveal)fig(fmt(p42.energy,2)+' eV',b.x+b.w*.61,b.y+b.h*.17,z+2,red,'right')
      }
      tr(q.u,b.x+b.w,n?437:469,z,soft,500);
      if(!n){
        line(565,108,565,516,rule,1.7);
        notebook(a,{x:591,y:112,w:342,h:393},z);
        text(q.a[0],X,Y,22,soft);text(known,X,Y+52,37,blue,600);
        line(X,Y+91,913,Y+91,rule,1.5);
        text(q.b[0],X,Y+129,22,soft);
        text(reveal?q.b[1]:'待翻看',X,Y+178,37,reveal?red:soft,600);
        line(X,Y+222,913,Y+222,rule,1.5);
        text(reveal?q.result:'你的预判',X,Y+254,21,soft);text(reveal?q.effect:q.options[picked(s)],X,Y+302,26,ink,600);
      }else{
        line(26,Y-18,w-26,Y-18,rule,1.8);
        text(q.a[0],X,Y+9,z,soft);tr(q.b[0],w-X,Y+9,z,soft,500);
        text(known,X,Y+49,29,blue,600);tr(reveal?q.b[1]:'待翻看',w-X,Y+49,29,reveal?red:soft,600);
        line(26,Y+85,w-26,Y+85,rule,1.5);
        text(reveal?q.result:'你的预判',X,Y+115,21,soft);tr(reveal?q.effect:q.options[picked(s)],w-X,Y+115,24,ink,600);
      }
      if(j===3&&reveal)ti(s.swapped?'第二种假设':'第一种假设',b.x+b.w*.50,b.y+b.h*.25,z,ink,600)
   },
   read(s){
      let q=heading(s),checked=tested(s);
      return {stats:[['已知',q.a[0]],['待比较',q.b[0]],['预判',q.options[picked(s)]],['已核对',s.revealed.toString(2).split('1').length-1+' / 4']],
       status:checked?(picked(s)===q.answer?'预判吻合。':'再核对一下。')+q.why:q.query,
       note:checked&&s.page===3?'两幅假设图都按 100 个光子计。交换后看两条线的高度和横坐标。':checked?'可返回重选，再翻看新记录。':'先在控件中选择预判，再翻看第二列。'}
   },
   snapshot(s){let q=heading(s),checked=tested(s);return {'记录':q.title,'预判':q.options[picked(s)],'已知或假设':s.page===3&&!checked?'只知波长':q.a.join(' · '),'第二列':checked?q.b.join(' · '):'','核对结果':checked?(picked(s)===q.answer?'吻合':'不符'):'待核对','当前分支图':s.page===3&&checked?(s.swapped?'80:20':'20:80'):''}}
 };bindLab(lab)
}

// 45-operators.js

// X2. Real amplitudes and their squared projections are deliberately shown as different quantities.
{
 const {choice,button,preset,refs,bindLab,range,fmt,sign,clip,PI,paper,operate,ampDial,matrix}=T;
 const {ink,blue,red,rule,soft}=paper;
 const calc=s=>operate(s.pair,s.theta,s.basis),prob=(x)=>fmt(100*x,1)+'%';
 const vec=(v,d=2)=>'('+fmt(v[0],d)+', '+fmt(v[1],d)+')';
 function stage(p,q){
    const {l,r,first,second}=p;
    return [{aa:l,bb:r,id:r+l,c:blue,d:first},{aa:r,bb:l,id:l+r,c:red,d:second}]
 }
 function slots(n){return n?{x:351,ys:[232,421],radius:46}:{x:659,ys:[204,410],radius:65}}
 const lab={
   code:'X2',sec:'5.2',anchor:'5.2.9',targets:['5.2.3','5.2.4','5.2.6','5.2.8','5.2.9'],
   title:'把两个矩阵的先后次序交换',short:'矩阵换序',kind:'算符实验',
   intro:'将同一实振幅列向量送进两条路线。比较中间态、末态，再转动读出轴，观察投影概率。',
   question:'两个矩阵不对易，交换它们的先后次序就一定能从末态的单次读出里分辨吗？',
   steps:['先用 X 与 H，沿水平轴比较两行的概率。','把读出轴转到 45°，保持初态和矩阵不动。','换 X 与 Z，观察末态箭头，再任意转动读出轴。'],
   transfer:'若两个末态箭头严格反向，再接同一个线性变换，能用最后一次孤立系统的测量认出它们吗？',
   answer:'不能。两个向量始终只差整体负号，在线性变换下仍差同一整体相位，所有测量概率相同。如果把两条路线相干叠加作干涉，负号变成相对相位，条件就变了。',
   theory:[['两维实子空间','初态为归一化列向量 (cos θ, sin θ)ᵀ。圆盘内箭头的横纵分量是实振幅。这里只展示实数例子，量子态通常需要复数。'],
     ['作用顺序','矩阵从右向左作用。X 交换两个分量，Z 反转第二分量的符号，H 把两分量的和与差各除以 √2。两步之间不做测量。'],
     ['一次读出','沿 φ 方向的单位向量为 m。输出向量 v 落在该读出通道的概率 P = |mᵀv|²。另一条正交通道概率为 1−P。'],
     ['换序与相位','XZ = −ZX，两个次序一般给出不同向量，却只差一个整体负号。XH 与 HX 的两个实末态正交，可以选择读出轴区分。']],
   limit:'列向量的几何图用来表示两个实振幅，角度是分量参数，不等同于实际空间中的转角。假设理想操作，末端独立投影测量，无相干参考臂。概率指多次同样制备的统计结果。',
   refs:refs('AMP','PHA','TU'),bg:'#f4f0e5',ink,accent:blue,
   initial:{pair:1,theta:0,basis:0,mode:0},
   controls:[choice('pair','矩阵对',[[1,'X 与 H'],[0,'X 与 Z'],[2,'Z 与 H']]),range('theta','入射振幅角 θ',0,180,1,0,'°'),
      range('basis','读出轴 φ',0,180,1,0,'°'),choice('mode','中间步骤',[[0,'看矩阵'],[1,'看第一步结果']]),
      button('沿上排末态读出',s=>{let [u,v]=calc(s).first.out;s.basis=Math.round((Math.atan2(v,u)*180/PI+180)%180)})],
   presets:[preset('水平读出',{pair:1,theta:0,basis:0,mode:0}),preset('改到 45°',{pair:1,theta:0,basis:45,mode:1}),
      preset('整体负号',{pair:0,theta:35,basis:45,mode:0}),
      preset('X 与 Z · 初态 (1, 0)',{pair:0,theta:0,basis:0,mode:0})],
   pointer(s,{x,y,narrow:n}){
      let ar=slots(n);if(Math.abs(x-ar.x)>ar.radius*1.32)return;
      for(let yy of ar.ys){
         let d=Math.hypot(x-ar.x,y-yy);
         if(d>4&&d<ar.radius*1.36){s.basis=Math.round((Math.atan2(yy-y,x-ar.x)*180/PI+180)%180);return}
      }
   },
   draw(a,s,{narrow:n,w}){
      const {line,ti,tr,text,fig,mt,arrow,dot,rect,round}=a,p=calc(s),ar=slots(n),z=n?20:23;
      text('初态',n?23:31,n?38:42,z,soft);
      fig(vec(p.v),n?87:108,n?38:42,n?24:30,ink,'left');
      tr('读出轴  '+s.basis+'°',w-(n?25:32),n?38:42,n?23:27,'#82581c',600);
      line(24,n?76:87,w-24,n?76:87,rule,2);
      let col=n?[53,149,246,351,474]:[94,267,452,659,849];
      let yl=n?114:116;
      const words=n?['次序',s.mode?'中间态':'先','再','末态','概率']:['作用次序',s.mode?'第一步的结果':'先作用','再作用','末态与投影','读出概率'];
      for(let k=0;k<words.length;k++)ti(words[k],col[k],yl,z,soft,500);
      let rows=stage(p);
      for(let j=0;j<2;j++){
         let {aa,bb,id,c,d}=rows[j],y=ar.ys[j],r=ar.radius;
         ti(id,col[0],y-(n?13:9),n?27:34,c,600);
         ti(aa+' → '+bb,col[0],y+(n?18:31),n?19:21,c,500);
         if(!s.mode){
            matrix(a,col[1],y,aa,z,c);matrix(a,col[2],y,bb,z,c)
         }else{
            ampDial(a,col[1],y-(n?4:0),n?35:51,d.w,null,c,z);
            fig(vec(d.w,2),col[1],y+(n?62:87),z,c,'center',n?146:184);
            matrix(a,col[2],y,bb,z,c)
         }
         if(!n){
            arrow(col[1]+72,y,col[2]-72,y,'#999b90',2.2,9);
            arrow(col[2]+73,y,col[3]-84,y,'#999b90',2.2,9)
         }
         ampDial(a,col[3],y,r,d.out,p.axis,c,z);
         fig(vec(d.out,2),col[3],y+(n?75:87),z,c,'center',n?161:190);
         fig(prob(d.p),col[4],y-(n?12:13),n?26:35,c,'center',n?115:165);
         let bw=n?99:133;round(col[4]-bw/2,y+18,bw,11,5.5,'#d4d3c7');
         if(d.p>1e-7)round(col[4]-bw/2,y+18,bw*d.p,11,5.5,c);
      }
      line(24,n?330:315,w-24,n?330:315,rule,1.2);
      if(n){
         line(24,540,w-24,540,rule,1.5);
         ti('金色虚线为读出轴，彩色箭头表示两个实振幅。',w/2,577,21,soft,500,516)
      }else{
         line(24,519,w-24,519,rule,1);
         ti('彩色箭头为末态，金色线段为沿读出轴的投影。',w/2,539,20,soft,500)
      }
   },
   read(s){
      const p=calc(s),rows=stage(p),diff=Math.abs(p.first.p-p.second.p),whole=p.overlap>1-1e-9;
      const state=whole?'末态相差一个整体负号。任意转动读出轴，两项概率仍相同。':diff<1e-9?'两末态不同，但当前这条测量轴分不出。试把轴转向上排末态。':diff>1-1e-9?'沿当前轴，理想的单次读出即可区分这两条路线。':'两路线的统计概率不同。转动末态圆盘中的读出轴，找出能完全区分的方向。';
      return {stats:[[rows[0].id+' 的概率',prob(p.first.p)],[rows[1].id+' 的概率',prob(p.second.p)],['概率差的绝对值',fmt(100*diff,1)+' 个百分点'],['末态内积模',fmt(p.overlap,3)]],
       status:state,note:'次序栏的大写字母按矩阵乘法书写，右边的矩阵先作用。可拖动任一末态圆盘改变两行共用的读出轴。',
       extra:[['作用路线','第一步振幅','末态振幅','读出概率'],...rows.map(r=>[r.aa+' → '+r.bb,vec(r.d.w,3),vec(r.d.out,3),prob(r.d.p)])]}
   },
   snapshot(s){let p=calc(s),r=stage(p);return {'矩阵对':p.l+' 与 '+p.r,'初态角 θ (度)':s.theta,'读出轴 φ (度)':s.basis,'上行作用次序':r[0].aa+' → '+r[0].bb,'上行末态 a':p.first.out[0],'上行末态 b':p.first.out[1],'上行概率':p.first.p,'下行末态 a':p.second.out[0],'下行末态 b':p.second.out[1],'下行概率':p.second.p,'内积模':p.overlap}}
 };bindLab(lab)
}
// X3. Show a function, its two ordered derivatives and their signed difference.
{
 const {choice,button,preset,refs,bindLab,range,fmt,sign,clip,diffAt,derivativePlot}=T;
 function box(n){return n?{x:70,y:196,w:454,h:235}:{x:86,y:148,w:560,h:298}}
 const col=['#78cfe1','#fabc67','#9ce6be'];
 const lab={
   code:'X3',sec:'5.2',anchor:'5.2.6',targets:['5.2.4','5.2.6','5.2.9'],
   title:'交换求导和乘坐标的次序',short:'求导换序',kind:'算符作图',
   intro:'先对曲线求导再乘坐标，或者先乘坐标再求导。沿图拖动竖线，在同一个点核对两种结果。',
   question:'两条计算路线在某一个点相等，能否说明乘坐标和求导这两个运算对易？',
   steps:['先取偶函数，在原点读出两条路线的结果。','改看逐点相减，把竖线移到原点右侧，再与原函数比。','换成奇函数，分别在原点和波峰处比较。'],
   transfer:'把乘 q 换成乘 q²。若仍用后一路减前一路，在逐点可导条件下会留下什么？',
   answer:'按乘积法则 D(q²f) = 2qf + q²Df，减去 q²Df 后留下 2qf。即使在原点为零，也不能断定这两个算符在整个定义域上对易。',
   theory:[['记号','q = x/L 为无量纲坐标，D = d/dq，Q 表示乘 q。取光滑、快速衰减的试验函数 f。'],
     ['两条路线','蓝线是 QDf = q f′。橙线是 DQf = (qf)′ = f + q f′。橙减蓝给出 [D,Q]f = f。'],
     ['动量符号','位置算符 x = LQ，动量算符 p = −iℏD/L。所以 [x,p]f = −iℏ(QD−DQ)f = iℏf。图中画出除以 iℏ 后的实数。'],
     ['试验函数','偶函数为 g(q) = exp(−q²/(2w²))，奇函数为 (q/w)g(q)。这里只考察算符作用，不要求试验函数归一化。']],
   limit:'一维连续坐标，选取在共同定义域上的光滑试验函数。曲线由解析式逐点计算，显示的横向范围为 −3 至 3，有限图窗不等于有限维量子系统。',
   refs:refs('TU','W'),bg:'#101f34',ink:'#f7f3df',accent:'#89dccc',
   initial:{family:0,width:1,q:0,mode:0},
   controls:[choice('family','试验函数',[[0,'高斯偶函数'],[1,'高斯乘 q/w']]),range('q','取样坐标 q',-3,3,.01,2,''),range('width','尺度 w',.6,1.4,.05,2,''),
     choice('mode','看哪一步',[[0,'比较两路'],[1,'橙减蓝'],[2,'换成动量']]),button('回到原点',s=>s.q=0),button('移到 q = w',s=>s.q=s.width)],
   presets:[preset('偶函数原点',{family:0,width:1,q:0,mode:0}),preset('奇函数原点',{family:1,width:1,q:0,mode:0}),preset('在峰上相减',{family:1,width:1,q:1,mode:1})],
   pointer(s,{x,y,narrow:n}){let b=box(n);if(y<b.y-23||y>b.y+b.h+31||x<b.x-26||x>b.x+b.w+26)return;s.q=+(clip((x-b.x)/b.w)*6-3).toFixed(2)},
   draw(a,s,{w,narrow:n}){
     const {text,ti,tr,line,fig,mt}=a,b=box(n),p=diffAt(s.q,s.width,s.family),ink=lab.ink,soft='#c7d8e4';
     let labels=['q f′','(q f)′',s.mode===2?'[x,p]f / (iℏ)':'(q f)′ − q f′'];
     let numbers=[p.dThenX,p.xThenD,p.val];
     text('q = '+fmt(s.q,2),26,n?36:39,n?29:33,ink,600);
     tr(s.family?'奇函数  ·  w = '+fmt(s.width):'偶函数  ·  w = '+fmt(s.width),w-28,n?36:39,n?21:23,soft,500);
     const lines=s.mode===0?[1,1,0]:s.mode===1?[.4,.4,1]:[0,0,1];
     if(s.mode===0){
        let x=n?26:52,x2=n?284:372,yy=n?103:96;
        line(x,yy,x+37,yy,col[0],4);text('先求导，后乘 q',x+50,yy,n?21:22,col[0],600);
        line(x2,yy,x2+37,yy,col[1],4);text('先乘 q，后求导',x2+50,yy,n?21:22,col[1],600)
     }else{
        let eq=s.mode===1?'(q f)′ − q f′ = f':'[x,p] f = iℏ f';
        mt(eq,n?270:350,n?101:94,n?31:34,col[2]);
     }
     if(n)text(s.mode===2?'对易子作用后除以 iℏ':'函数值',26,153,20,soft);
     derivativePlot(a,b,{z:n?20:22,width:s.width,at:s.q,family:s.family,reveal:lines,shades:col,showF:s.mode===2?.68:0});
     if(n){
       tr('q',531,485,20,soft);
       line(24,500,536,500,'#3c5264',1.4);
       let xs=[89,257,446];
       for(let j=0;j<3;j++){
          mt(j===2&&!s.mode?'f':labels[j],xs[j],532,23,j===2&&!s.mode?soft:col[j],'center',j===2?177:143);
          fig(sign(numbers[j],3),xs[j],576,29,j===2&&!s.mode?ink:col[j])
       }
     }else{
       text('无量纲坐标  q',267,522,22,soft);
       line(688,108,688,511,'#3b4d61',1.5);
       for(let j=0;j<3;j++){
          let y=157+j*121;
          mt(j===2&&!s.mode?'f':labels[j],814,y,29,j===2&&!s.mode?soft:col[j]);
          fig(sign(numbers[j],3),814,y+51,36,j===2&&!s.mode?ink:col[j]);
       }
     }
   },
   read(s){
      let p=diffAt(s.q,s.width,s.family),zero=Math.abs(p.val)<1e-11;
      let msg=zero?'这一点的差恰好为零。拖动竖线去别处检查，别用一个点代替整条曲线。':s.mode===2?'动量带负号，同时相减的次序颠倒。这里把 [x,p]f 除以 iℏ，读到的是原来的 f。':s.mode===1?'绿色虚线为逐点相减的结果。比较同一坐标的 f，与两路之差核对。':'读同一坐标的蓝色和橙色数值，再选“橙减蓝”。';
      return {stats:[['先求导 q f′',sign(p.dThenX,4)],['先乘坐标 (q f)′',sign(p.xThenD,4)],['两路之差',sign(p.xThenD-p.dThenX,4)],['原函数 f',sign(p.val,4)]],status:msg,
       note:'横轴 q 为无量纲坐标。可沿图拖动竖线。动量模式中的绿色曲线显示 [x,p]f 除以 iℏ。'}
   },
   snapshot(s){let p=diffAt(s.q,s.width,s.family);return {'试验函数':s.family?'奇函数':'偶函数','w':s.width,'q':s.q,'f':p.val,'导数':p.der,'q f′':p.dThenX,'(q f)′':p.xThenD,'橙减蓝':p.xThenD-p.dThenX,'[x,p]f 除以 iℏ':-(p.dThenX-p.xThenD)}}
 };bindLab(lab)
}

// 50-waves.js

// U2. A single added component is kept visible above the full interference pattern.
{
 const {choice,button,preset,refs,bindLab,range,fmt,sign,clip,components,intensity,stems,realWave}=T;
 const calc=s=>components(s.n,s.dk,s.mode,s.sig),labBox=n=>n?{x:64,y:340,w:454,h:181}:{x:401,y:225,w:525,h:208};
 const names=['等振幅','高斯加权','连续高斯'];
 function reset(n,dk,mode=0){return {n,dk,mode,sig:.65,ref:null,x:0,t:0,running:false}}
 const lab={
   code:'U2',sec:'5.2',anchor:'5.2.7',targets:['5.2.7','5.3.2'],
   title:'把平面波一个个叠成波包',short:'逐个叠波',kind:'波包合成',
   intro:'从第一个平面波开始，每次只加一个波数分量。观察首个暗点和相邻主峰，再改成高斯权重。',
   question:'保持波数间隔不变，从四个分量加到十六个，主峰宽度和相邻主峰间距会一起缩小吗？',
   steps:['选单波，逐次加入第二、第三和第四个波，观察暗点。','留下四波的强度曲线，把分量数调到十六，读两种距离。','选稠密高斯，留下曲线，再切到连续高斯，比较中心和远端。'],
   transfer:'十六个等振幅分量的波数间隔减半。如果仍要保持原来的首个零点距离，应该用几个分量？',
   answer:'由首零点距离 2π/(NΔk) 可知，间隔减半时分量数须加倍到 32。此时峰到峰的周期 2π/Δk 变为原来的两倍。',
   theory:[['逐个加入','取 k = 0，+Δk，−Δk，+2Δk，−2Δk，依次加入。有限和 ψ(x) = Σ aⱼ exp(ikⱼx)。图示 |ψ(x)|²/|ψ(0)|²，所有分量初相位相同。'],
     ['等振幅','N ≥ 2 时强度是 [sin(NΔkx/2)/(N sin(Δkx/2))]²。首零点距中心 2π/(NΔk)，相邻重复主峰间距 2π/Δk。单个分量的强度处处相等。'],
     ['高斯加权','振幅权重 a(k) = exp(−σ²k²)，并非强度权重。离散求和仍有重复峰。连续积分的相对强度为 exp[−x²/(2σ²)]，没有有限的零点。'],
     ['由离散到连续','要逼近孤立高斯波包，应同时缩小波数间隔并让取样覆盖足够宽的波数区间。只增加等振幅分量得不到这种高斯极限。']],
   limit:'这是同一时刻的一维相干叠加，图中强度按各自中央峰归一。有限个平面波在无限长直线上不可归一化，不能将此处峰宽直接代入不确定关系。所画分量为单项实部，图窗为 ±8 nm。',
   refs:refs('Nwave','Fwave','GAUSS','U'),bg:'#0b1b32',ink:'#f4f8ff',accent:'#8fe3d8',
   initial:reset(4,1),
   controls:[choice('mode','振幅取法',[[0,names[0]],[1,names[1]],[2,names[2]]]),
      button('再加一个波',s=>{s.n++;s.running=false;s.t=0},s=>s.mode!==2,s=>s.n>=33),
      button('去掉最后一个',s=>{s.n--;s.running=false;s.t=0},s=>s.mode!==2,s=>s.n<=1),
      range('n','分量数 N',1,33,1,0,'',s=>s.mode!==2),range('dk','波数间隔 Δk',.25,1.5,.05,2,'nm⁻¹',s=>s.mode!==2),
      range('sig','高斯宽度 σ',.4,1.1,.05,2,'nm',s=>s.mode!==0),range('x','读数位置 x',-8,8,.01,2,'nm'),
      button('留下当前强度曲线',s=>s.ref={n:s.n,dk:s.dk,mode:s.mode,sig:s.sig}),
      button('撤掉留影',s=>s.ref=null,s=>!!s.ref)],
   presets:[preset('单波',reset(1,1)),preset('四波',reset(4,1)),
     preset('四波比十六波',{...reset(16,1),ref:{n:4,dk:1,mode:0,sig:.65}}),preset('稠密高斯',reset(33,.25,1))],
   change(s,k){if(['n','dk','sig','mode','x'].includes(k)){s.running=false;s.t=0}},
   tick(s,dt){
     if(s.mode===2){if(s.x>=8)s.x=-8;else s.x=clip(s.x+dt*1.65,-8,8);return}
     s.t+=dt;if(s.t<.82)return;s.t-=.82;
     if(s.n>=33){s.n=1;return}
     s.n+=1;if(s.n>=33){s.running=false;s.t=0}
   },
   pointer(s,{x,y,narrow:n}){let b=labBox(n);if(x<b.x-14||x>b.x+b.w+14||y<b.y-15||y>b.y+b.h+24)return;s.x=+(clip((x-b.x)/b.w)*16-8).toFixed(2);s.running=false},
   draw(a,s,{w,narrow:n}){
      const {text,tr,ti,line,fig,mt,rect,path,dot}=a,p=calc(s),r=s.ref?calc(s.ref):null,b=labBox(n),gold='#ffcb70',mint=lab.accent,ink=lab.ink,soft='#bccfe1';
      const sx=n?{x:44,y:91,w:473,h:77}:{x:42,y:161,w:248,h:125};
      const [k,wt]=p.terms[s.n-1],z=n?20:21;
      if(n){
        text(names[s.mode],24,34,24,ink,600);tr(s.mode===2?'连续积分':'N = '+s.n,w-30,34,27,mint,600);
        text('振幅权重',25,70,z,soft);tr('k  /  nm⁻¹',w-31,70,z,soft,500);
      }else{
        text(names[s.mode],26,38,25,ink,600);text(s.mode===2?'连续积分':'N = '+s.n,26,88,35,mint,600);
        text('振幅权重',26,129,z,soft);
        tr('k  /  nm⁻¹',303,129,z,soft,500);
        line(333,31,333,525,'#33465c',1.8);
        let a1=s.mode===2?'高斯宽度 σ':'波数间隔 Δk',a2=s.mode===2?fmt(s.sig)+' nm':fmt(s.dk)+' nm⁻¹';
        text(a1,26,365,z,soft);fig(a2,26,409,29,ink,'left');
        text(s.mode===0?'中心到首零点':'相邻重复峰间距',26,466,z,soft);
        let value=s.mode===0?(p.zero?fmt(p.zero,3)+' nm':'无首零点'):(p.period?fmt(p.period,3)+' nm':'无重复峰');
        text(value,26,508,27,gold,600)
      }
      stems(a,sx,p,{z,env:s.mode===1?.62:0});
      const cur=s.mode===2?'高斯权重的连续积分':'新分量的实部';
      const xx=n?25:369,yy=n?224:38;
      text(cur,xx,yy,z,s.mode===2?mint:gold,600);
      if(s.mode!==2){
        tr('k = '+fmt(k,2)+' nm⁻¹',w-32,yy,n?21:23,gold,500);
        realWave(a,{x:b.x,y:n?248:77,w:b.w,h:n?43:65},k,wt,{z,color:gold});
        if(s.mode===1&&wt<.1)ti('权重 '+T.compact(wt),b.x+b.w/2,n?250:83,z,soft,500);
      }else{
        mt('I(x) / I(0) = exp[−x²/(2σ²)]',b.x+b.w/2,n?269:108,n?25:31,mint)
      }
      text('相对强度',xx,n?310:185,z,soft);
      if(r){
         let x0=n?188:559,y0=n?310:185;
         line(x0,y0,x0+34,y0,'#8ebeff',3,[6,5]);
         text((s.ref.mode===2?'连续高斯':s.ref.n+' 波')+'留影',x0+47,y0,z,'#aacaef')
      }
      intensity(a,b,p,{z,at:s.x,ref:r,mark:1,highlight:p.period?.55:0});
      let y0=n?584:509;
      text('x = '+fmt(s.x)+' nm',n?24:373,y0,n?22:24,ink,600);
      tr('相对强度 '+fmt(p.profile(s.x),3),w-28,y0,n?22:24,mint,600)
   },
   read(s){
      const p=calc(s),q=p.profile(s.x),zero=p.zero;
      let desc=s.mode===2?'连续高斯没有重复峰。运行时标尺在图面上扫描。':s.n===1?'只有一个波，强度处处为 1。再加一个观察相消。':s.mode===0?'金色短标记指出左右两个首零点。':'离散的高斯加权和仍会重复，等振幅首零点公式不再适用。';
      if(p.zero&&p.zero>8)desc='首个零点在图窗之外。';
      if(p.period&&p.period>8)desc+='相邻重复主峰超出 ±8 nm 的图窗。';
      if(s.ref)desc+='浅蓝虚线是'+(s.ref.mode===2?'连续高斯':s.ref.n+' 波、Δk = '+fmt(s.ref.dk)+' nm⁻¹')+'的留影。';
      return {stats:[['分量',s.mode===2?'连续':String(s.n)],['中心到首零点',zero?fmt(zero,3)+' nm':s.mode===1&&s.n>1?'另须数值判断':'无'],['重复主峰间距',p.period?fmt(p.period,3)+' nm':'无'],['标尺相对强度',fmt(q,5)]],
       status:desc,note:s.mode===2?'谱图和强度图均取峰值为 1，沿强度图拖动可读数。':'运行会逐个加入分量，至 33 个自动暂停。上方波数刻度随范围调整，强度图始终画 ±8 nm。'}
   },
   snapshot(s){let p=calc(s);return {'模式':names[s.mode],'N':s.mode===2?'连续':s.n,'Δk (nm⁻¹)':s.mode===2?'':s.dk,'σ (nm)':s.mode===0?'':s.sig,'x (nm)':s.x,'相对强度':p.profile(s.x),'首零点距离 (nm)':p.zero??'','周期 (nm)':p.period??'','留影模式':s.ref?names[s.ref.mode]:'','留影 N':s.ref&&s.ref.mode!==2?s.ref.n:'','留影 Δk (nm⁻¹)':s.ref&&s.ref.mode!==2?s.ref.dk:'','留影相对强度':s.ref?calc(s.ref).profile(s.x):''}}
 };bindLab(lab)
}
// U1. A quadratic phase leaves the position density unchanged.
{
 const {choice,button,preset,refs,bindLab,range,fmt,sign,clip,gaussian,density,phaseChain,compact}=T;
 const plots=n=>n?[{x:40,y:107,w:477,h:100},{x:40,y:335,w:477,h:119}]:[{x:50,y:139,w:378,h:213},{x:532,y:139,w:378,h:213}];
 const calc=s=>gaussian(s.sx,s.beta),spd=s=>Math.hypot(1,s.beta);
 const lab={
   code:'U1',sec:'5.2',anchor:'5.2.7',targets:['5.2.7','5.3.5'],
   title:'给同一位置分布换一个相位',short:'相位与展宽',kind:'分布比较',
   intro:'两组粒子有相同的位置分布，第二组多一项二次相位。拖动标准差标记，对比位置和动量的分布。',
   question:'只根据位置分布的宽度，就能确定动量分布的宽度吗？',
   steps:['先选零相位，把位置标准差从 1 nm 压到 0.5 nm。','保持 σₓ = 0.50 nm，把二次相位系数调到 0.75。','反转二次相位的符号，比较小指针和两组分布。'],
   transfer:'位置标准差翻倍，同时要求动量标准差保持原值。如果一开始没有二次相位，新的 |β| 应该是多少？',
   answer:'由 σₖ = √(1+β²)/(2σₓ)，分母翻倍后分子也要翻倍。因此 1+β² = 4，|β| = √3，约为 1.73。正负号只改变这组波包相位的弯曲方向。',
   theory:[['制备','一维纯态 ψ(x) 正比于 exp[−(1−iβ)x²/(4σₓ²)]，平均位置与平均动量均取零。|ψ(x)|² 的标准差为 σₓ，与 β 无关。'],
     ['傅里叶变换','位置与角波数互为傅里叶变量。动量 p = ℏk，σₖ = √(1+β²)/(2σₓ)，σₚ = ℏσₖ。图中横坐标用 k 以便和波数叠加实验对照。'],
     ['下界','σₓσₚ = ℏ√(1+β²)/2 ≥ ℏ/2。这里 β = 0 时达到下界。改变相位也能增大动量展宽。'],
     ['读图','两图的密度均按各自峰值缩放到 1。阴影标出均值左右各一个标准差。下方小指针等间隔取样 x/σₓ 从 −2 至 2 的相位。']],
   limit:'自由空间同一时刻的理想高斯纯态。位置和动量统计来自两批同样制备的粒子。横轴均有截断，标准差按全空间分布解析计算。此例不能推知一般态的相位。',
   refs:refs('GAUSS','U','W','N'),bg:'#111a2b',ink:'#f7f5ee',accent:'#ffce76',
   initial:{sx:.5,beta:.75,show:1},
   controls:[range('sx','位置标准差 σₓ',.4,1.6,.01,2,'nm'),range('beta','二次相位 β',-2.4,2.4,.01,2,''),
      button('反转相位符号',s=>s.beta=-s.beta,null,s=>!s.beta),choice('show','零相位参考',[[1,'叠加'],[0,'隐藏']])],
   presets:[preset('零相位',{sx:1,beta:0,show:1}),preset('位置压缩一半',{sx:.5,beta:0,show:1}),
      preset('只改相位',{sx:.5,beta:.75,show:1}),preset('同一动量宽度',{sx:1,beta:1.73,show:1})],
   pointer(s,{x,y,narrow:n}){
      let b=plots(n);
      for(let j=0;j<2;j++){
         let u=b[j];if(y<u.y-12||y>u.y+u.h+18||x<u.x-8||x>u.x+u.w+8)continue;
         let value=Math.abs(2*(x-u.x)/u.w-1)*(j?6:4);
         if(!j)s.sx=+clip(value,.4,1.6).toFixed(2);
         else s.beta=+(clip(Math.sqrt(Math.max(0,(2*s.sx*value)**2-1)),0,2.4)*(s.beta<0?-1:1)).toFixed(2)
      }
   },
   draw(a,s,{w,narrow:n}){
      const {line,ti,tr,text,fig,mt,arrow}=a,p=calc(s),b=plots(n),gold=lab.accent,mint='#8de5db',ink=lab.ink,soft='#c7d4e4',z=n?20:21;
      for(let j=0;j<2;j++){
        let box=b[j],sig=j?p.sk:p.sx,span=j?6:4,cx=box.x+box.w*.5;
        let t=box.y-(n?76:100);
        text(j?'动量分布':'位置分布',box.x,t,n?23:25,ink,600);
        if(!j&&!n&&s.show){
          line(box.x+box.w-173,t,box.x+box.w-128,t,mint,3,[7,5]);
          tr('零相位参考',box.x+box.w,t,z,mint,500);
        }else tr(j?'k = p / ℏ':n?'x  /  nm':'峰值为 1',box.x+box.w,t,z,soft,500);
        const label=j?'σₖ = '+fmt(sig,3)+' nm⁻¹':'σₓ = '+fmt(sig,2)+' nm';
        text(label,box.x,t+(n?42:52),n?25:29,gold,600);
        density(a,box,sig,{z,span,ref:s.show?(j?1/(2*p.sx):p.sx):null,color:gold,previous:mint,normalized:true,peak:1.10});
        if(!n){
           ti(j?'波数  k  /  nm⁻¹':'位置  x  /  nm',cx,416,z,soft,500)
        }else if(j===1)tr('k  /  nm⁻¹',box.x+box.w,302,20,soft,500)
      }
      if(!n)line(480,21,480,438,'#3a4e64',1.7);
      let ly=n?507:450;
      line(23,ly,w-23,ly,'#3c5369',1.3);
      if(n){
         text('β = '+fmt(s.beta),25,541,21,ink,600);
         phaseChain(a,{x:31,y:561,w:233,h:40},p,{count:5,z:20,radius:17,compare:!!s.show});
         tr('σₓ σₚ',530,541,22,soft,500);
         tr(fmt(p.product,3)+' ℏ',530,582,30,gold,600);
      }else{
         text('相位指针',26,480,21,soft);text('β = '+fmt(s.beta),26,521,25,ink,600);
         phaseChain(a,{x:231,y:467,w:506,h:65},p,{count:9,z:21,radius:24,compare:!!s.show});
         tr('σₓ σₚ',930,480,22,soft,500);tr(fmt(p.product,3)+' ℏ',930,521,30,gold,600)
      }
   },
   read(s){
      let p=calc(s),times=spd(s);
      let msg=s.beta===0?'当前这族高斯波包取到不确定关系下界。改变位置展宽后观察另一幅图。':'与相同位置宽度的零相位组相比，动量标准差是它的 '+fmt(times,3)+' 倍。把 β 符号反过来，比较相位指针。';
      return {stats:[['位置 σₓ',fmt(p.sx,2)+' nm'],['波数 σₖ',fmt(p.sk,3)+' nm⁻¹'],['动量 σₚ',compact(p.sp,2)+' kg·m/s'],['标准差乘积',fmt(p.product,4)+' ℏ']],
       status:msg,note:(s.show?'青色虚线为同一位置展宽、β = 0 的参考组。':'')+'两图峰值都缩放为 1。拖动位置图可调 σₓ，拖动动量图可调 |β|。'}
   },
   snapshot(s){let p=calc(s);return {'σx (nm)':s.sx,'β':s.beta,'σk (nm⁻¹)':p.sk,'σp (kg·m/s)':p.sp,'σxσp / ℏ':p.product,'相对零相位的动量展宽倍数':spd(s),'参考 σk (nm⁻¹)':1/(2*s.sx)}}
 };bindLab(lab)
}

// 60-paths.js

{
 const {TAU,choice,button,preset,refs,bindLab,range,fmt,sign,clip,compact,paths,stairBox,stairs,phasors,pathColor,phaseWheel}=T;
 function calc(s){return paths(s.T,s.d,s.n)}
 const refP=s=>s.ref?calc(s.ref):null;
 const plots=n=>n?[{x:91,y:84,w:417,h:151},{x:50,y:351,w:292,h:194}]:[{x:100,y:112,w:348,h:272},{x:526,y:94,w:399,h:311}];
 const phi=r=>(r.phi%TAU);
 function state(n,d=.50,T=5.50){return {n,d,T,index:n,t:0,running:false,ref:null}}
 function setN(s,n){s.n=clip(n,1,17);s.index=s.n;s.t=0;s.running=false}
 const lab={
   code:'A1',sec:'5.4',anchor:'5.4.3',targets:['5.4.2','5.4.3'],
   title:'逐条相加五条路径的振幅',short:'路径与相位',kind:'振幅合成',
   intro:'电子在固定时间内从原点回到原点。给各条试探路径画一支单位箭头，按首尾相接的规则相加。',
   question:'已经加了三条路径，再加两条绕得更远的路径，合成箭头会变长吗？',
   steps:['保留三条路径，记下合成箭头长度，再成对加入两条。','在折线中点选一条路径，核对它的偏移和相位。','固定五条路径的几何形状，只改总时间，寻找相消较强的情形。'],
   transfer:'中途偏移量和总时间同时加倍，同一条试探路径的作用量会乘几？',
   answer:'两段的速度大小 2|xₘ|/T 不变，动能不变，积分的时间加倍，所以作用量加倍。复振幅的方向转过多少还要看相位对 2π 取余的结果。',
   theory:[['试探路径','一维自由电子固定 x(0) = x(T) = 0，在 T/2 经过 xₘ = 0、±d、±2d 等采样点。各段匀速，折点只用来构造路径。'],
      ['作用量','两段速度大小都为 2|xₘ|/T。由 S = ∫mv²/2 dt 得 S = 2mxₘ²/T。中点偏移为零的直线使这里的作用量最小。'],
      ['复振幅','每条试探路径贡献 exp(iS/ℏ)，图上正实轴向右，正虚轴向上。各箭头先相加，再量合成向量的长度。相位按 2π 取余后显示。'],
      ['积分边界','这里只取一个中间时刻和有限个等间隔位置，省略了传播子的公共归一化因子。完整路径积分需要对中间位置积分并考虑时间分片极限。']],
   limit:'有限路径的相位演示。等长箭头为省略公共因子后的无量纲相对振幅。合成长度不等于粒子出现的概率，折线也不是实测轨迹。各图随范围自动取景。',
   refs:refs('FP','PA','PATH','N'),bg:'#0e2330',ink:'#f7f4e8',accent:'#ffca70',
   initial:state(3),
   controls:[button('成对加入两条',s=>setN(s,s.n+2),null,s=>s.n>=16||s.n%2===0),
      button('再加一条',s=>setN(s,s.n+1),null,s=>s.n>=17),
      button('撤掉最后一条',s=>setN(s,s.n-1),null,s=>s.n<=1),
      range('n','路径总数',1,17,1),range('d','中点格距 d',.1,.9,.01,2,'nm'),range('T','总时长 T',2,12,.05,2,'fs'),
      range('index','选中第几条',1,s=>s.n,1,0,'',s=>s.n>1),button('留下合成箭头',s=>s.ref={n:s.n,d:s.d,T:s.T}),button('撤掉留影',s=>s.ref=null,s=>!!s.ref)],
   presets:[preset('只走直线',state(1)),preset('三条',state(3)),preset('三条比五条',{...state(5),ref:{...state(3)}}),preset('时间加倍',state(5,.5,11))],
   change(s,k){if(k==='n')setN(s,s.n);if(k==='index')s.running=false;s.index=clip(s.index,1,s.n)},
   tick(s,dt){s.t+=dt;if(s.t<1.12)return;s.t-=1.12;if(s.n>=17)s.n=1;else s.n++;s.index=s.n;if(s.n===17)s.running=false},
   pointer(s,{x,y,narrow:n}){
      const b=plots(n)[0],p=calc(s);let {X,Y}=stairBox(b,p);
      if(x<b.x+13||x>b.x+b.w-13||y<b.y||y>b.y+b.h)return;
      const factor=1-Math.abs(2*(x-b.x)/b.w-1);
      let best=Infinity,id=0;for(let j=0;j<p.n;j++){
        let d=Math.abs(y-Y(p.rows[j].pos*factor));if(d<best){best=d;id=j}
      }
      s.index=id+1;s.running=false
   },
   draw(a,s,{narrow:n,w}){
      const {text,tr,ti,line,fig,mt,dot}=a,ink=lab.ink,soft='#c0d2df',gold=lab.accent,mint='#a2efd2',p=calc(s),r=refP(s),b=plots(n),sel=s.index-1,row=p.rows[sel],c=pathColor(sel),z=n?20:21;
      text('位置  /  nm',n?25:35,n?36:45,n?22:24,ink,600);
      tr(p.n+' 条路径',n?w-26:450,n?36:45,n?24:25,gold,600);
      stairs(a,b[0],p,{z,selected:sel,faint:.58,mark:1});
      text('时间  /  fs',n?385:183,n?286:448,z,soft);
      if(n){
         line(26,306,w-26,306,'#426071',1.5);
         text('首尾相接',26,328,z,soft);
      }else{
         line(493,31,493,430,'#3c5869',1.7);
         text('复平面上的相加',519,45,24,ink,600)
      }
      const sc=phasors(a,b[1],p,{z,selected:sel,reference:r,faint:.84,mark:1});
      if(!n)tr('合成长度  '+fmt(p.norm,3),925,45,24,mint,600);
      if(n){
         let x2=366;
         text('合成长度',x2,339,z,mint);
         fig(fmt(p.norm,3),x2,376,31,mint,'left');
         text('第 '+s.index+' 条',x2,432,z,c,600);
         fig(sign(row.pos,2)+' nm',x2,465,23,ink,'left');
         fig(fmt(phi(row),3)+' rad',x2,501,23,ink,'left');
         line(25,564,534,564,'#3e5969',1.4);
         text('T = '+fmt(p.Tfs)+' fs',25,593,21,soft);
         tr(r?'留影长 '+fmt(r.norm,3):'d = '+fmt(p.d)+' nm',w-26,593,21,r?'#d1bfff':soft,500)
      }else{
         if(r)tr('紫色留影   '+fmt(r.norm,3),926,442,z,'#d1bfff',500);
         line(27,470,930,470,'#395066',1.5);
         text('第 '+s.index+' 条',27,511,23,c,600);fig(sign(row.pos,2)+' nm',156,511,26,ink,'left');
         phaseWheel(a,399,511,31,row.phi,z,c);
         text('相位  '+fmt(phi(row),3)+' rad',455,511,23,c,600);
         tr('T = '+fmt(p.Tfs)+' fs',929,511,23,ink,600)
      }
   },
   read(s){
      let p=calc(s),r=refP(s),row=p.rows[s.index-1],diff=r?p.norm-r.norm:0,prev=s.n>1?paths(p.Tfs,p.d,p.n-1):null;
      let status='第 '+s.index+' 条在半程偏移 '+sign(row.pos,2)+' nm，作用量为 '+fmt(row.phi,3)+' ℏ。';
      status+=r?'与留影相比，合成长度改变 '+sign(diff,3)+'。':prev?'相对前 '+(s.n-1)+' 条的合成长度，最后一条使它改变 '+sign(p.norm-prev.norm,3)+'。':'再加一对对称路径，观察两支箭头是否同向。';
      return {stats:[['合成长度',fmt(p.norm,4)],['选中路径相位',fmt(phi(row),3)+' rad'],['合成实部',sign(p.x,4)],['合成虚部',sign(p.y,4)]],
        status,note:'在折线上点选路径。复平面中每支短箭头长 1，浅绿色为合成箭头。长度只比较振幅，不代表概率。'+(s.n%2===0?'补上一条负偏移路径即可成对继续。':''),
        extra:[['序号','半程位置 (nm)','S/ℏ','相位 (rad)','实部','虚部'],...p.rows.map((r,i)=>[String(i+1),sign(r.pos,2),fmt(r.phi,4),fmt(phi(r),4),fmt(r.u,4),fmt(r.v,4)])]}
   },
   snapshot(s){let p=calc(s),row=p.rows[s.index-1],r=refP(s);return {'时长 (fs)':s.T,'中点格距 (nm)':s.d,'路径数':s.n,'选中序号':s.index,'中点坐标 (nm)':row.pos,'作用量 (J·s)':row.phi*T.hbar,'相位 (rad)':phi(row),'合成实部':p.x,'合成虚部':p.y,'合成长度':p.norm,'留影时长 (fs)':r?.Tfs??'','留影格距 (nm)':r?.d??'','留影路径数':r?.n??'','留影长度':r?.norm??''}}
 };bindLab(lab)
}

})(globalThis.QM);

;
(function(Q){
'use strict';
// Three small, independent activities for the biographical sections and the equation of motion.
// Q.theory is read only. Each lab has an independent JSON state and no persistent canvas or timer.
const T=Q.theory;
const {choice,button,preset,range,refs,bindLab,clip,fmt,sign,alpha,mix}=T;
const references={
  "H": [
    "Aitchison 等 · 重读海森伯 1925 年论文，式（8）的频率组合",
    "https://arxiv.org/pdf/quant-ph/0404009#page=4"
  ],
  "B": [
    "玻恩 · 1954 年诺贝尔演讲，频率与跃迁、振幅的概率解释",
    "https://www.nobelprize.org/uploads/2018/06/born-lecture.pdf#page=6"
  ],
  "E": [
    "MIT 22.02 · §6.3 海森伯方程与位置、动量的期望值",
    "https://ocw.mit.edu/courses/22-02-introduction-to-applied-nuclear-physics-spring-2012/b5106a499ae03e36b5a2e002355668f9_MIT22_02S12_lec_ch6.pdf#page=6"
  ],
  "N": [
    "NIST 统计手册 · 二项分布的均值与标准差",
    "https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm"
  ],
  "HE": [
    "MIT 5.74 · 式（2.75），海森伯运动方程",
    "https://ocw.mit.edu/courses/5-74-introductory-quantum-mechanics-ii-spring-2009/MIT5_74s09_lec02.pdf#page=20"
  ]
};

// X4. A signed difference table is indexed by the initial and final states, in that order.
{
 const bg='#f5efdd',ink='#233946',one='#116b70',two='#a34226',third='#534983',soft='#52666b',rule='#b8b9a9';
 const letters=['₀','₁','₂','₃'];
 const indices=[[3,'第三级'],[2,'第二级'],[1,'第一级']];
 const sub=(i,j)=>'ν'+letters[i]+letters[j];
 const tag=(i,j)=>i+' → '+j;
 function evaluate(s){
    // E/h in THz, with the lowest level as the energy zero.
    const E=[0,0,s.low,s.low+s.high];
    const first=E[s.a]-E[s.b],second=E[s.c]-E[s.d];
    const same=s.a===s.b||s.c===s.d,linked=s.b===s.c,valid=!same&&linked;
    const merged=valid?E[s.a]-E[s.d]:null;
    return {E,first,second,same,linked,valid,merged}
 }
 function geometry(n){
    return n?{x:110,y:307,w:407,h:164,levels:[78,470,80,203]}:{x:565,y:152,w:348,h:215,levels:[74,335,153,367]}
 }
 function process(v){return v===0?'同一级':v>0?'发射':'吸收'}
 function wave(v){return v===0?'—':fmt(T.c*1e-6/Math.abs(v),2)}
 const lab={
   code:'X4',sec:'5.2',anchor:'5.2.1',targets:['5.2.1','5.2.3'],
   title:'用起止编号接上两段跃迁',short:'双下标频率',kind:'谱线组合',
   intro:'在频率表上点两格，看两段跃迁能否首尾相接。表中以行记起点，以列记终点。',
   question:'两段都能测到的谱线，把频率相加就一定能得到同一系统的另一条谱线吗？',
   steps:['选“两个台阶”，先看两步共用的编号和合并频率。','切到“接不上”，点“接好中间态”，观察哪一个下标变了。','选“发射再吸收”，把带符号的量与光子的正频率分开读。'],
   transfer:'若先从 3 到 2，再由 2 回到 3，能否说系统发出一个频率为零的光子？',
   answer:'不能。两次能量交换方向相反，带符号的频率差相加为零。两段各有非零的光子频率，合并后的起点和终点相同，没有一条额外的零频发射线。',
   theory:[['记两个编号','研究原子光谱时，海森伯把跃迁量和两个状态联系起来。这里专用一张有向频率表练习编号，行 n 是起态，列 m 是末态。'],
     ['频率符号','约定 νₙₘ = (Eₙ−Eₘ)/h。正值表示发射，负值表示吸收。光子频率为 |νₙₘ|，真空波长 λ = c/|νₙₘ|。能级图纵坐标是 E/h。'],
     ['组合规则','中间编号相同才有 νₙₘ + νₘₗ = νₙₗ。例如 ν₃₂ = 5 THz、ν₂₁ = 3 THz，合起来是 8 THz。可以相加的是有向频率差，不能直接相加波长。'],
     ['观测边界','配出能量差只确定候选谱线的位置。能否发生对应的一步跃迁，还取决于选择定则和相应的跃迁矩阵元。']],
   limit:'虚构的三级能谱，只演示频率组合。表格中的数值为能量差除以 h，未给出跃迁振幅。颜色区分两步，不代表可见光色，箭头也不表示同时发生的实际过程。',
   refs:[references.H,...refs('RITZ'),references.B],bg,ink,accent:one,
   initial:{a:3,b:2,c:2,d:1,low:3,high:5,edit:1},
   controls:[
      choice('edit','修改哪一步',[[1,'第一步'],[2,'第二步']]),
      choice('a','第一步起点',indices,s=>s.edit===1),choice('b','第一步终点',indices,s=>s.edit===1),
      choice('c','第二步起点',indices,s=>s.edit===2),choice('d','第二步终点',indices,s=>s.edit===2),
      button('接好中间态',s=>{s.c=s.b;s.edit=2},null,s=>s.b===s.c),
      range('high','上间隔 ν₃₂',2,7,.5,1,'THz'),range('low','下间隔 ν₂₁',2,7,.5,1,'THz')],
   presets:[preset('两个台阶',{a:3,b:2,c:2,d:1,low:3,high:5,edit:1}),preset('接不上',{a:3,b:2,c:3,d:1,low:3,high:5,edit:2}),
     preset('发射再吸收',{a:3,b:1,c:1,d:2,low:3,high:5,edit:2}),preset('回到起点',{a:3,b:2,c:2,d:3,low:3,high:5,edit:2})],
   pointer(s,{x,y,narrow:n,phase}){
     if(phase!=='down')return;
     const b=geometry(n),u=(x-b.x)/b.w,v=(y-b.y)/b.h;
     if(u<0||u>=1||v<0||v>=1)return;
     const i=3-Math.floor(3*v),j=3-Math.floor(3*u);
     if(s.edit===1){s.a=i;s.b=j;s.edit=2}else{s.c=i;s.d=j;s.edit=1}
   },
   draw(a,s,{narrow:n,w}){
     let {text,tr,ti,line,dot,arrow,fig,mt,round,rect,path}=a,z=n?20:22;
     const p=evaluate(s),{x,y,w:W,h:H,levels:[x1,x2,y1,y2]}=geometry(n),dx=W/3,dy=H/3;
     const Y=j=>mix(y2,y1,p.E[j]/p.E[3]);
     text('能级  E/h（THz）',n?24:35,n?31:46,n?22:25,ink,600);
     if(n)tr('编辑第 '+s.edit+' 步',w-23,31,21,s.edit===1?one:two,600);
     else{
       text('有向频率表  /  THz',495,46,25,ink,600);
       tr('编辑第 '+s.edit+' 步',927,46,21,s.edit===1?one:two,600);
       line(453,32,453,378,rule,1.4);
       text('层号',33,105,z,soft,500);tr('读数',416,105,z,soft,500)
     }
     // The same energy scale is used for all three levels; numbers at the right are E/h.
     for(let j=1;j<=3;j++){
       let yy=Y(j);fig(String(j),x1-19,yy,z+2,ink,'right');
       line(x1,yy,x2,yy,'#708083',2.4);
       fig(fmt(p.E[j],1),x2+16,yy,z+1,ink,'left');
     }
     for(let [lo,hi,frac,col] of [[s.a,s.b,.18,one],[s.c,s.d,.48,two],[s.a,s.d,.82,third]]){
       if(col===third&&(!p.valid||p.merged===0))continue;
       let xx=mix(x1,x2,frac),u=Y(lo),v=Y(hi);
       if(lo!==hi)arrow(xx,u,xx,v,col,col===third?3.0:4.7,n?12:16,false,col===third?[6,6]:null);
       if(lo===hi)dot(xx,u,z*.42,null,col,2.7);
       dot(xx,u,col===third?4.4:5.5,col,bg,1.6)
     }
     let cy=n?237:111;
     if(n)text('表内数值为有向频率差  /  THz',25,cy,20,soft);
     const org=n?277:110,mx=x-(n?44:50);
     ti('n / m',mx,org,z,soft,500);
     for(let k=0;k<3;k++){
       fig(String(3-k),x+dx*(k+.5),org,z+1,ink);
       fig(String(3-k),mx,y+dy*(k+.5),z+1,ink)
     }
     for(let j=3;j>=1;j--)for(let k=3;k>=1;k--){
        const px=x+dx*(3-k),py=y+dy*(3-j),A=s.a===j&&s.b===k,B=s.c===j&&s.d===k,F=p.valid&&s.a===j&&s.d===k&&j!==k;
        let color=A&&B?ink:A?one:B?two:F?third:j===k?'#687674':soft;
        if(A||B)rect(px+2,py+2,dx-4,dy-4,A&&B?'#ded5b8':A?'#d1e6dc':'#f5dacf');
        if(A||B)line(px+6,py+6,px+6,py+dy-6,A?one:two,4.4);
        if(A&&B)line(px+dx-6,py+6,px+dx-6,py+dy-6,two,4.4);
        if(F)round(px+5,py+5,dx-10,dy-10,5,null,third,2.5);
        fig(j===k?'0':sign(p.E[j]-p.E[k],1),px+.50*dx,py+.50*dy,z+(A||B||F?6:3),color,'center',dx-20,A||B||F?700:500)
     }
     for(let j=0;j<=3;j++){line(x,y+dy*j,x+W,y+dy*j,rule,1.3);line(x+dx*j,y,x+dx*j,y+H,rule,1.3)}
     const yy=n?497:400,centers=n?[88,263,447]:[156,477,791];
     line(25,yy,w-25,yy,ink,1.7);
     const vv=[p.first,p.second,p.merged];
     const name=(i,j)=>sub(i,j)+'   '+tag(i,j);
     const metric=[name(s.a,s.b),name(s.c,s.d),p.valid?name(s.a,s.d):p.same?'同一级':'编号未接上'];
     for(let j=0;j<3;j++){
       let col=[one,two,third][j];
       const prefix=n?'':j===0?'①  ':j===1?'②  ':'';
       ti(prefix+metric[j],centers[j],yy+(n?31:42),n?21:24,col,600,n?136:247);
       const val=vv[j]===null?'—':(j===1&&vv[j]<0&&p.valid?'('+fmt(vv[j],1)+')':fmt(vv[j],1))+' THz';
       ti(val,centers[j],yy+(n?79:100),n?23:34,col,600,n?143:251)
     }
     if(p.valid){
        ti('+',n?177:316,yy+(n?78:99),n?24:33,soft,600);
        ti('=',n?353:631,yy+(n?78:99),n?24:33,soft,600)
     }
   },
   read(s){
     const q=evaluate(s);
     const result=q.same?'某一步的起点和终点相同。请为这一步选两个不同的能级。':
      !q.linked?'第一步落在 '+s.b+'，第二步却从 '+s.c+' 开始，中间编号没有接上。':
      q.merged===0?'两次交换的能量相反，合并后回到原态。不存在额外的零频发射线。':
      '中间编号 '+s.b+' 消去。若允许直接'+process(q.merged)+'，对应光子的频率为 '+fmt(Math.abs(q.merged),1)+' THz，真空波长为 '+wave(q.merged)+' μm。';
     const row=(i,j,v)=>[tag(i,j),sub(i,j),sign(v,1),process(v),wave(v)];
     return {stats:[[sub(s.a,s.b)+' 第一步',sign(q.first,1)+' THz'],[sub(s.c,s.d)+' 第二步',sign(q.second,1)+' THz'],['合并差值',q.valid?sign(q.merged,1)+' THz':'未成立']],
       status:result,note:'行 n 为起点，列 m 为终点。点表格会修改选中的一步，再自动切到另一步。紫色虚箭头标出合并后的能量差。',
       extra:[['起止','标记','有向值 (THz)','方向','波长 (μm)'],row(s.a,s.b,q.first),row(s.c,s.d,q.second),...(q.valid?[row(s.a,s.d,q.merged)]:[])]}
   },
   snapshot(s){
      const q=evaluate(s);return {'上间隔 (THz)':s.high,'下间隔 (THz)':s.low,'第一步起点':s.a,'第一步终点':s.b,'第二步起点':s.c,'第二步终点':s.d,
        '第一步有向值 (THz)':q.first,'第二步有向值 (THz)':q.second,'可以连接':q.valid?'是':'否','合并有向值 (THz)':q.merged??'',
        '一步跃迁允许时真空波长 (μm)':q.merged?T.c*1e-6/Math.abs(q.merged):''}
   }
 };
 bindLab(lab)
}

// X5. A brief sampling experiment. A counter-based, reproducible pseudo-random stream is used for the simulated detector.
{
 const ink='#f7f5eb',aqua='#74dee1',gold='#ffca73',muted='#c3cee3',bg='#161d33',edge='#445570';
 const values=[[1,0],[0,1],[-1,0],[0,-1]],labels=['4/5','4i/5','−4/5','−4i/5'];
 const axisName=['直接读出','和差读出','相移后读出'];
 const percent=p=>fmt(100*p,1)+'%';
 const compactCount=v=>Math.abs(v-Math.round(v))<1e-10?String(Math.round(v)):fmt(v,1);
 const term=s=>[.8*values[s.phase][0],.8*values[s.phase][1]];
 function amplitude(s){
    const [b,c]=term(s);
    if(!s.analyzer)return [b,c];
    // Detector 2 reads (a−b)/√2 or (a+i b)/√2. Orthogonal channel 1 takes the complementary event.
    return s.analyzer===1?[(.6-b)*Math.SQRT1_2,-c*Math.SQRT1_2]:[(.6-c)*Math.SQRT1_2,b*Math.SQRT1_2]
 }
 function count(s,needDots=false){
    const [u,v]=amplitude(s),p=clip(Number((u*u+v*v).toFixed(12))),expected=s.N*p,sd=Math.sqrt(s.N*p*(1-p)),flags=[];
    let seen2=0;const k=Math.imul(s.seed+741,0x6be3d2d1);
    for(let j=0;j<s.seen;j++){
       const second=T.hash(k+j)<p;if(second)seen2++;
       if(needDots)flags.push(second)
    }
    return {p,u,v,expected,sd,seen2,seen1:s.seen-seen2,ratio:s.seen?seen2/s.seen:null,flags}
 }
 function remember(s){
    if(s.seen!==s.N)return;
    const p=count(s);
    const record={N:s.N,phase:s.phase,analyzer:s.analyzer,seed:s.seed,n2:p.seen2,mean:p.expected};
    if(s.history[0]?.seed!==s.seed)s.history=[record,...s.history].slice(0,4)
 }
 function next(s){remember(s);s.seed++;s.seen=0;s.clock=0;s.running=false}
 function add(s,n){s.seen=clip(s.seen+n,0,s.N);if(s.seen===s.N)s.running=false}
 function reconfigure(s){
    const previous=s.config||{phase:1,analyzer:0,N:250};
    const now={phase:s.phase,analyzer:s.analyzer,N:s.N};
    if(previous.phase===now.phase&&previous.analyzer===now.analyzer&&previous.N===now.N)return;
    Object.assign(s,previous);next(s);Object.assign(s,now);s.config=now
 }
 function ready(phase=1,analyzer=0,N=250,seen=0){return {phase,analyzer,N,seen,seed:1,clock:0,running:false,history:[],config:{phase,analyzer,N}}}
 const lab={
    code:'X5',sec:'5.2',anchor:'5.2.2',targets:['5.2.2','5.2.8','5.3.5'],
    title:'把复振幅变成两出口的计数',short:'玻恩计数',kind:'重复测量',
    intro:'每次重新制备同一状态，记录粒子落在哪个出口。先测完一批，再比较平均预期和每批实际模拟计数。',
    question:'第二个振幅是 4i/5，独立测量 250 次，每一批都会恰好得到 160 次第二出口吗？',
    steps:['用原题的两个振幅，测完 250 次，比较期望次数和模拟计数。','再测一批，检查哪一项保持不变，哪一项可能改变。','把第二振幅换成负实数，先直接读出，再用和差读出比较。'],
    transfer:'两组的第二振幅分别为 4i/5 和 −4i/5。和差读出能分辨吗？可以怎样改？',
    answer:'和差读出只对相对相位的余弦敏感，两组的第二出口概率都是 1/2。先给第二个分量加上 −π/2 的相位再取和差，两组的第二出口概率分别变为 0.02 和 0.98。',
    theory:[['制备','以两个正交出口为基，输入振幅 a = 3/5，b = (4/5) exp(iφ)。图上两支箭头画的是复数，长度分别为 0.6 和 0.8。'],
       ['玻恩规则','直接读出的概率为 |a|² 与 |b|²，复数和自身的共轭相乘得到模平方。每次测量只有一个出口记录一次。'],
       ['频率与计数','在 N 次独立制备中，第二出口次数服从二项分布。若概率为 p，期望次数为 Np，计数标准差为 √(Np(1−p))。单批频率不必等于 p。'],
       ['更换读出','和差读出时，第二出口振幅为 (a−b)/√2。给 b 先乘 −i 再取和差，第二出口振幅变为 (a+ib)/√2。两种读出都保留总概率 1。']],
    limit:'理想两出口、无损测量。模拟按批号生成可重放的伪随机记录，不代表实际探测或量子随机源。初始画面示范前 50 次。改变输入或读出方式会开新批，最多留四批完整记录。预设会重置批号和历史。',
    refs:[references.B,...refs('AMP'),references.N],bg,ink,accent:gold,
    initial:ready(1,0,250,50),
    controls:[choice('phase','第二振幅 b',labels.map((t,j)=>[j,t])),choice('analyzer','读出方式',axisName.map((v,i)=>[i,v])),
        choice('N','本批计划次数',[[50,'50'],[100,'100'],[250,'250'],[500,'500'],[1000,'1000']]),
        button('再测 1 次',s=>{s.running=false;add(s,1)},null,s=>s.seen===s.N),
        button(s=>s.seen===s.N?'再测完整一批':'测完这一批',s=>{if(s.seen===s.N)next(s);s.running=false;add(s,s.N)}),
        button('清零并开新批',s=>next(s))],
    presets:[preset('原题 250 次',ready()),preset('只改相位',ready(2)),preset('和差读出',ready(2,1)),preset('相移后读出',ready(1,2))],
    change(s,k,old){
       if(!['phase','analyzer','N'].includes(k))return;
       // The shell assigns the new value first. To retain the previous complete batch, restore its known configuration briefly.
       reconfigure(s)
    },
    init(s){s.config={phase:s.phase,analyzer:s.analyzer,N:s.N}},
    pointer(s,{x,y,narrow:n,phase}){
       if(phase!=='down')return;
       const dx=x-(n?109:164),dy=(n?151:211)-y,d=Math.hypot(dx,dy);
       if(d<9||d>(n?84:124))return;
       s.phase=(Math.round(Math.atan2(dy,dx)*2/Math.PI)+4)%4;reconfigure(s)
    },
    tick(s,dt){
       if(s.seen>=s.N){next(s);s.running=true}
       s.clock+=dt*s.N/6.3;const skip=Math.floor(s.clock);
       if(skip>0){s.clock-=skip;add(s,skip)}
    },
    draw(a,s,{narrow:n,w}){
       let p=count(s,true),{dot,arc,fig,line,arrow,text,tr,ti,mt,rect,round,path}=a,z=n?20:22;
       const cx=n?109:164,cy=n?151:211,r=n?77:117;
       const X=q=>cx+q*r,Y=q=>cy-q*r;
       text('输入振幅',n?21:28,n?31:38,n?22:24,ink,600);
       if(n)tr(axisName[s.analyzer],533,31,22,muted,500);
       dot(cx,cy,r,'#101a2f','#576987',1.8);
       for(let j=0;j<24;j++){
          let u=j*Math.PI/12;
          line(X(.92*Math.cos(u)),Y(.92*Math.sin(u)),X(.99*Math.cos(u)),Y(.99*Math.sin(u)),'#495f7b',1.25)
       }
       line(X(-1),cy,X(1),cy,'#8191a8',1.7);line(cx,Y(-1),cx,Y(1),'#8191a8',1.7);
       text('Re',X(1)+7,cy,z,muted);ti('Im',cx+23,Y(1)+14,z,muted,500);
       const [u,v]=term(s);
       arrow(cx,cy,X(u),Y(v),gold,n?5.8:7,n?15:19);
       arrow(cx,cy,X(.6),cy,aqua,n?3.1:4.8,n?11:15);dot(cx,cy,4.2,ink);
       if(n){
          text('a = 3/5',259,87,24,aqua,600);text('b = '+labels[s.phase],259,133,24,gold,600);
          text('第 '+s.seed+' 批',259,184,21,ink,600);text('已测 '+s.seen+' / '+s.N,259,218,21,muted);
       }else{
          ti('a = 3/5',174,378,27,aqua,600);ti('b = '+labels[s.phase],174,421,27,gold,600);
          line(337,29,337,437,edge,1.5);
          text(axisName[s.analyzer],376,39,24,ink,600);
          tr('第 '+s.seed+' 批     已测 '+s.seen+' / '+s.N,930,39,22,muted,500)
       }
       const block=n?{x:26,y:293,w:508,h:134}:{x:375,y:112,w:555,h:195};
       const cols=s.N===50?10:s.N===100?20:s.N===250?25:50,rows=s.N/cols,dx=block.w/cols,dy=block.h/rows;
       let radius=.353*Math.min(dx,dy);
       for(let j=0;j<s.N;j++){
         let x=block.x+dx*(j%cols+.5),y=block.y+dy*(Math.floor(j/cols)+.5);
         let filled=j<s.seen,second=!!p.flags[j],c=filled?(second?gold:aqua):'#38465f';
         if(second||!filled)dot(x,y,filled?radius:radius*.59,c);
         else rect(x-radius*.89,y-radius*.89,radius*1.78,radius*1.78,c)
       }
       const ly=n?266:345;
       const ax=n?39:388,bx=n?299:685;
       rect(ax-6,ly-6,12,12,aqua);text('出口 1    '+p.seen1,ax+20,ly,z,aqua,600);
       dot(bx,ly,7,gold);text('出口 2    '+p.seen2,bx+20,ly,z,gold,600);
       const lx=n?34:382,rx=n?526:927,yy=n?487:427,pm=lx+(rx-lx)*p.p;
       line(lx,yy,rx,yy,edge,9);
       if(s.seen>0){let actual=lx+(rx-lx)*p.ratio;line(lx,yy,actual,yy,gold,8);dot(actual,yy,8.5,gold,bg,2)}
       path([[pm-9,yy-18],[pm,yy-9],[pm+9,yy-18]],ink,3.6);
       text('出口 2 频率',lx,yy-37,z,muted);tr(s.seen?percent(p.ratio):'待测',rx,yy-37,z,gold,600);
       if(n){
          text('理论概率',26,537,z,muted);fig(percent(p.p),26,575,26,ink,'left');
          ti('整批期望',279,537,z,muted,500);fig(compactCount(p.expected),279,575,31,gold);
          tr('出口 2 计数',531,537,z,muted,500);fig(String(p.seen2),531,575,31,gold,'right')
       }else{
          line(26,466,929,466,edge,1.2);
          const info=[['出口 2 概率',percent(p.p)],['整批期望',compactCount(p.expected)],['出口 2 计数',String(p.seen2)]];
          info.forEach(([label,v],j)=>{let xx=[26,347,649][j];text(label,xx,514,21,muted);fig(v,xx+132,514,31,j===0?ink:gold,'left')})
       }
    },
    read(s){
       const p=count(s),complete=s.seen===s.N;
       const renderRow=h=>[String(h.seed),labels[h.phase],axisName[h.analyzer],String(h.N),compactCount(h.mean),String(h.n2)];
       const rows=s.history.map(renderRow);
       if(complete)rows.unshift(renderRow({seed:s.seed,phase:s.phase,analyzer:s.analyzer,N:s.N,mean:p.expected,n2:p.seen2}));
       const detail=(s.analyzer===0?'直接读出，概率只取决于 b 的模平方。':s.analyzer===1?'读出前已按和差混合两项振幅。':'先把 b 乘以 −i，再做和差读出。');
       return {stats:[['出口 2 概率',percent(p.p)],['整批期望',compactCount(p.expected)+' 次'],['计数标准差',fmt(p.sd,2)+' 次'],['已测次数',s.seen+' / '+s.N]],
          status:detail+(complete?'本批出口 2 模拟得到 '+p.seen2+' 次，与期望相差 '+sign(p.seen2-p.expected,1)+' 次。可再测一批。':s.seen?'当前只测了 '+s.seen+' 次。测完再与整批期望比较。':'当前还未测量。测完一批后与理论期望比较。'),
          note:'在振幅圆盘上点选四个轴向可以改变 b。每个小标记是一轮独立制备。方形为出口 1，圆形为出口 2，灰点待测。横条表示当前频率，白色尖标表示理论概率。',
          ...(rows.length?{extra:[['批号','振幅 b','读出','总次数','期望 2','模拟 2'],...rows]}:{})}
    },
    snapshot(s){
       let p=count(s);
       return {'振幅 a':'3/5','振幅 b':labels[s.phase],'相对相位 (度)':s.phase*90,'读出方式':axisName[s.analyzer],
         '出口 2 振幅实部':p.u,'出口 2 振幅虚部':p.v,'出口 1 概率':1-p.p,'出口 2 概率':p.p,'整批期望 2':p.expected,'计数标准差':p.sd,
         '批号':s.seed,'计划次数':s.N,'已测次数':s.seen,'模拟次数 1':p.seen1,'模拟次数 2':p.seen2,'当前频率 2':p.ratio??''}
    }
 };
 bindLab(lab)
}

// X6. A constant force permits an exact operator identity. K denotes P/ℏ.
{
 const bg='#ecf4ee',ink='#15364a',soft='#4d6670',sea='#006d69',orange='#a7461c',plum='#74648d',rule='#b3c9c5';
 const x0=-.6,velocityFactor=T.hbar*1e3/T.me,accelerationFactor=T.e*1e-12/T.me;
 function stateAt(s,t=s.time){
    const acc=s.force*accelerationFactor,C=velocityFactor*t,D=.5*acc*t*t;
    const x=x0+C*s.k0+D,raw=velocityFactor*s.k0+acc*t,v=Math.abs(raw)<1e-14?0:raw,k=v/velocityFactor;
    const turn=acc?-(velocityFactor*s.k0)/acc:null;
    return {t,C,D,x,v,k,turn,acc}
 }
 function labelForce(s){return s.force===0?'自由电子':'恒力下的电子'}
 const canTurn=s=>{let q=stateAt(s).turn;return q!==null&&q>=0&&q<=10};
 const chart=n=>n?{x:66,y:244,w:455,h:180}:{x:480,y:117,w:438,h:259};
 function extent(s){
    let vals=[];
    for(let p of [s,s.mark])if(p){
       vals.push(x0,stateAt(p,10).x);if(canTurn(p))vals.push(stateAt(p,stateAt(p).turn).x)
    }
    let lo=Math.min(...vals),hi=Math.max(...vals),span=hi-lo;
    const delta=span<1.6?.5:span<3.5?1:span<7.5?2:4;
    const low=Math.floor((lo-.24*delta)/delta)*delta,high=Math.ceil((hi+.24*delta)/delta)*delta;
    return {low,high,delta}
 }
 function plot(a,b,s,z){
    const {x,y,w,h}=b,{line,fig,clipRect,dot,path,rect,grad,arrow,glow}=a;
    const bounds=extent(s),{low,high,delta}=bounds;
    const X=t=>x+w*t/10,Y=u=>y+h*(high-u)/(high-low);
    for(let t=0;t<=10;t+=2){line(X(t),y,X(t),y+h,'#c9d9d4',1.35);fig(String(t),X(t),y+h+1.10*z,z,soft,'center',0,500)}
    for(let v=low;v<=high+.0001;v+=delta){
       line(x,Y(v),x+w,Y(v),v===0?'#789096':'#c2d4d1',v===0?1.9:1.2);
       fig(fmt(v,delta<1?1:0),x-z*.51,Y(v),z,soft,'right',0,500)
    }
    line(x,y,x,y+h,'#547577',1.8);line(x,y+h,x+w,y+h,'#547577',1.8);
    let p=stateAt(s),curve=(r,end)=>{
       const pts=[];for(let i=0;i<=156;i++){let t=end*i/156;pts.push([X(t),Y(stateAt(r,t).x)])}
       return pts
    };
    clipRect(x-2,y-2,w+4,h+4,()=>{
       if(s.mark)path(curve(s.mark,10),plum,3.6,[z*.17,z*.28]);
       path(curve(s,10),alpha(sea,.56),z*.15);
       if(s.time>0)path(curve(s,s.time),sea,z*.222);
       line(X(p.t),y,X(p.t),y+h,'#405865',1.7,[6,6]);
       const t1=clip(p.t-1.9,0,10),t2=clip(p.t+1.9,0,10);
       let left=p.x+p.v*(t1-p.t),right=p.x+p.v*(t2-p.t);
       line(X(t1),Y(left),X(t2),Y(right),orange,3.4,[z*.32,z*.21]);
       
    });
    dot(X(p.t),Y(p.x),z*.314,orange,bg,z*.090);
 }
 const lab={
    code:'X6',sec:'5.2',anchor:'5.2.5',targets:['5.2.5','5.2.6'],
    title:'让位置算符随时间演化',short:'算符与均值',kind:'时间演化',
    intro:'固定初态，在海森伯绘景里推进时间。读位置算符的系数，再用位置期望曲线的切线核对速度。',
    question:'加入只依赖位置的线性势后，位置算符的变化率还等于动量算符除以质量吗？',
    steps:['选自由电子，拖动时间，比较算符系数与切线斜率。','留下曲线，只改初始平均波数，分清哪些系数与初态无关。','选反向恒力，定位水平切线，读出这时的平均动量。'],
    transfer:'初始平均动量为零，能否肯定位置期望此后一直不变？',
    answer:'自由粒子的动量守恒，初始平均动量为零时位置期望恒定。若有非零恒力，只有初始斜率为零，随后位置期望相对初值改变 Ft²/(2m)。',
    theory:[['动态量','用大写 X、P 表示位置与动量算符。海森伯绘景中，初态固定，算符随时间变。没有显含时间的算符 A 满足 dA/dt = [A,H]/(iℏ)。'],
       ['对易子','H = P²/(2m) − FX，[X,P] = iℏI。因 [X,P²] = 2iℏP 且 [X,X] = 0，故 dX/dt = P/m，dP/dt = FI。F 为恒力，正方向向右。'],
       ['算符解','设 K₀ = P(0)/ℏ，则 X(t) = X₀ + C K₀ + D I，C = ℏt/m，D = Ft²/(2m)。I 为恒等算符。C 和 D 不含初始平均波数。'],
       ['位置期望','给定 ⟨X₀⟩ = −0.60 nm，⟨K₀⟩ = k₀ 后有 ⟨X(t)⟩ = −0.60 nm + C k₀ + D。切线斜率是 ⟨P(t)⟩/m。换成非线性势时，位置期望一般不满足这条抛物线公式。']],
    limit:'一维非相对论电子，质量取自由电子值。恒力与时间无关。1 fs = 10⁻¹⁵ s，1 eV/nm 约为 1.602×10⁻¹⁰ N。曲线表示重复制备得到的位置期望，不能据此认定单个电子走过一条确定的轨迹。',
    refs:[references.HE,references.E,...refs('TU','N')],bg,ink,accent:sea,
    initial:{time:4,k0:3,force:0,mark:null,running:false},
    controls:[
       range('time','时间 t',0,10,.01,2,'fs'),range('k0','初始平均波数',-4,4,.1,1,'nm⁻¹'),
       range('force','恒力 F',-.30,.30,.01,2,'eV/nm'),
       button('定位水平切线',s=>{s.time=stateAt(s).turn;s.running=false},null,s=>!canTurn(s)),
       button('留下均值曲线',s=>s.mark={k0:s.k0,force:s.force}),
       button('撤掉对照',s=>s.mark=null,s=>!!s.mark)],
    presets:[
       preset('自由电子',{time:4,k0:3,force:0,mark:null,running:false}),
       preset('只换初态',{time:4,k0:-2,force:0,mark:{k0:3,force:0},running:false}),
       preset('反向恒力',{time:3.25,k0:2,force:-.25,mark:null,running:false}),
       preset('从静止均值出发',{time:0,k0:0,force:.25,mark:null,running:false})],
    change(s,k){if(k==='time')s.running=false},
    tick(s,dt){if(s.time>=10)s.time=0;else s.time=clip(s.time+dt*1.23,0,10);if(s.time===10)s.running=false},
    pointer(s,{x,y,narrow:n}){
       const b=chart(n);if(x<b.x-18||x>b.x+b.w+18||y<b.y-13||y>b.y+b.h+23)return;
       s.time=+(clip((x-b.x)/b.w)*10).toFixed(2);s.running=false
    },
    draw(a,s,{narrow:n,w}){
       const {text,ti,tr,line,dot,fig,mt}=a,p=stateAt(s),z=n?20:21;
       const b=chart(n);
       text('位置算符',n?25:32,n?34:43,n?23:25,ink,600);
       tr('t = '+fmt(s.time)+' fs',n?533:390,n?34:43,n?25:27,sea,600);
       mt('X(t) = X₀ + C K₀ + D I',n?279:211,n?84:111,n?32:31,ink,'center',n?488:364);
       if(n){
          text('C = '+fmt(p.C,3)+' nm²',25,135,22,sea,600);
          tr('D = '+fmt(p.D,3)+' nm',534,135,22,orange,600);
          line(25,167,535,167,rule,1.4);
          text('位置期望  /  nm',25,201,z,ink,600);
          tr('时间  /  fs',533,201,z,soft,500)
       }else{
          line(32,159,390,159,rule,1.5);
          mt('C = ℏ t / m',34,204,26,soft,'left');fig(fmt(p.C,3)+' nm²',391,204,28,sea,'right');
          mt('D = F t² / (2m)',34,275,26,soft,'left');fig(fmt(p.D,3)+' nm',391,275,27,orange,'right');
          line(32,319,390,319,rule,1.5);
          text(labelForce(s),32,363,23,ink,600);
          text('初始位置期望  −0.60 nm',32,411,z,soft);
          text('位置期望  /  nm',479,48,25,ink,600);
          tr('时间  /  fs',917,48,z,soft,500);
          line(416,28,416,433,rule,1.5)
       }
       plot(a,b,s,z);
       const y=n?490:446;
       let tx=n?23:467;
       line(tx,y,tx+34,y,sea,4);text('位置期望',tx+44,y,z,sea,500);
       let tx2=n?202:630;
       line(tx2,y,tx2+36,y,orange,3.5,[6,5]);text('切线',tx2+46,y,z,orange,500);
       if(s.mark){
           let xx=n?356:758;
           line(xx,y,xx+34,y,plum,3,[4,6]);text('已留曲线',xx+45,y,z,plum,500)
       }
       if(n){
          line(25,520,535,520,rule,1.4);
          text('当前均值',24,546,20,soft);
          tr('切线斜率',533,546,20,soft,500);
          fig(sign(p.x,3)+' nm',24,585,28,sea,'left');
          fig(sign(p.v,3)+' nm/fs',533,585,27,orange,'right')
       }else{
          line(29,474,931,474,rule,1.5);
          text('当前均值',31,516,22,soft);fig(sign(p.x,3)+' nm',164,516,30,sea,'left');
          text('切线斜率',474,516,22,soft);fig(sign(p.v,3)+' nm/fs',611,516,30,orange,'left')
       }
    },
    read(s){
       const q=stateAt(s),upright=Math.abs(q.v)<1e-10,turn=canTurn(s);
       let description=upright?(s.force?'当前切线水平，平均动量为零。继续推进，检查运动方向。':'平均动量一直为零，位置期望保持原值。'):s.force?'有恒力时动量随时间改变。位置期望曲线的斜率仍等于当前平均动量除以质量。':'自由演化时，位置期望的斜率保持不变，位置算符中的 C 随时间增加。';
       if(turn&&!upright)description+='可定位水平切线。';
       if(s.mark)description+=s.mark.force===s.force&&s.mark.k0===s.k0?'留存曲线与当前曲线重合。':'紫色虚线保留原条件。';
       return {stats:[['算符系数 C',fmt(q.C,3)+' nm²'],['位移项 D',sign(q.D,3)+' nm'],['平均动量 / ℏ',sign(q.k,3)+' nm⁻¹'],['平均速度',sign(q.v,3)+' nm/fs']],
         status:description,note:'沿均值图拖动可选时刻。大写字母 X、P 表示算符，K₀ 为初始动量算符除以 ℏ，I 为恒等算符。',
         extra:[['时刻 (fs)','位置期望 (nm)','平均速度 (nm/fs)','平均动量 / ℏ (nm⁻¹)'],
          ...[0,s.time,10].filter((x,i,a)=>a.indexOf(x)===i).map(t=>{const p=stateAt(s,t);return [fmt(t,2),sign(p.x,4),sign(p.v,4),sign(p.k,4)]})]}
    },
    snapshot(s){
       const p=stateAt(s);
       return {'初始位置期望 (nm)':x0,'初始平均波数 (nm⁻¹)':s.k0,'恒力 (eV/nm)':s.force,'时刻 (fs)':s.time,
          '算符系数 C (nm²)':p.C,'位移项 D (nm)':p.D,'位置期望 (nm)':p.x,'平均动量 / ℏ (nm⁻¹)':p.k,'速度期望 (nm/fs)':p.v,
          '图窗内水平切线时刻 (fs)':canTurn(s)?p.turn:'','对照初始波数 (nm⁻¹)':s.mark?.k0??'','对照恒力 (eV/nm)':s.mark?.force??'',
          '对照位置期望 (nm)':s.mark?stateAt(s.mark,s.time).x:''}
    }
 };
 bindLab(lab)
}
})(globalThis.QM);

;
(function(Q){
'use strict';
// Six independent classroom models. All controls and calculations are local to this module.
const T=Q.theory;
const {bindLab,choice,range,button,preset,fmt,sign,clip,alpha,mix,refs,PI,TAU}=T;
const src={
  "resolution": [
    "国际计量学词汇 VIM 第 4.15 条 · 显示装置的分辨力",
    "https://jcgm.bipm.org/vim/en/4.15.html"
  ],
  "instrument": [
    "NIST · 仪器分辨能力与末位数字的区别",
    "https://itl.nist.gov/div898/handbook/mpc/section4/mpc451.htm"
  ],
  "collect": [
    "滨松光子学 · PMT Handbook §4.2.2 收集效率与量子效率",
    "https://www.hamamatsu.com/content/dam/hamamatsu-photonics/sites/documents/99_SALES_LIBRARY/etd/PMT_handbook_v4E.pdf#page=61"
  ],
  "gauss": [
    "OpenStax · 大学物理第 2 卷 §6.3，均匀带电球和高斯面",
    "https://openstax.org/books/university-physics-volume-2/pages/6-3-applying-gausss-law"
  ],
  "hermitian": [
    "MIT 8.04 · 二阶厄米矩阵与复共轭转置",
    "https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/1aa1caad11a0ebe332065e9440fbf410_8NKsBpjXRt0.pdf#page=1"
  ],
  "trace": [
    "MIT 18.700 · 量子力学的数学表述，有限维空间内的对易子与迹",
    "https://ocw.mit.edu/courses/18-700-linear-algebra-fall-2013/cc993d0c7953d1aa7d57997b1e43b7da_MIT18_700F13_qntm_mechnc.pdf#page=13"
  ],
  "sum": [
    "费曼物理学讲义第 3 卷 §3 · 先后过程和不同途径的振幅",
    "https://www.feynmanlectures.caltech.edu/III_03.html"
  ],
  "observe": [
    "费曼物理学讲义第 3 卷 §1 · 记录路径的干涉实验",
    "https://www.feynmanlectures.caltech.edu/III_01.html"
  ]
};
const clean=v=>Math.abs(v)<1e-12?0:v;
const short=(v,n=3)=>fmt(v,n).replace(/(\.\d*?[1-9])0+$|\.0+$/,'$1');
const pct=(p,n=1)=>short(100*p,n)+'%';
function diamond(a,x,y,r,c,stroke,w=2){
 a.path([[x,y-r],[x+r,y],[x,y+r],[x-r,y],[x,y-r]],stroke,w,null,c)
}
function marker(a,x,y,col,dashed=false){
 a.line(x,y,x+36,y,col,3.5,dashed?[7,6]:null);
 if(dashed)diamond(a,x+18,y,6.5,col,col,1.5);else a.dot(x+18,y,5.3,col);
}
function sample(n,from,to,fn){
 return Array.from({length:n+1},(_,i)=>fn(mix(from,to,i/n)));
}


// P3. Two possible monotone tails consistent with the same coarse readings.
// v is a nonnegative reverse bias magnitude in mV. Currents in this module are in nA.
{
 const bg='#102733',ink='#e6f4f3',faint='#a6c1c9',mint='#65e4cf',gold='#ffc86e',grid='#34515f',dark='#061921';
 const titles=['只读表头','真实电流','放大尾部'];
 const config=(v,places,view,tail=6)=>({v,places,view,tail});
 const minV=s=>s.view===2?758:740;
 const dial=v=>fmt(v/1000,3)+' V';
 const step=s=>10**(-s.places);
 function current(s,v=s.v){
   const short=clip((760-v)/20),long=clip((780-v)/40);
   const frac=s.tail/100,q=step(s);
   const values=[short,(1-frac)*short+frac*long];
   const display=values.map(x=>Math.floor(x/q+.5+1e-9)*q);
   return {values,display}
 }
 function chart(n){return n?{x:75,w:444,y:302,h:160}:{x:420,w:486,y:154,h:227}}
 function scan(s){
   const first=[null,null];
   for(let u=740;u<=780;u++)current(s,u).display.forEach((r,j)=>{if(first[j]===null&&r===0)first[j]=u});
   return first
 }
 function drawMeter(a,x,y,w,h,j,s,i){
   const {round,fig,text,tr,line,dot}=a,c=j?gold:mint;
   round(x,y,w,h,14,a.grad(x,y,x,y+h,[[0,'#27404d'],[1,'#193543']]),'#48616d',1.8);
   round(x+10,y+11,w-20,h-23,8,dark,'#526675',1.2);
   text(j?'乙表':'甲表',x+25,y+37,22,c,600);
   tr('nA',x+w-24,y+37,22,faint,500);
   line(x+24,y+56,x+w-24,y+56,grid,1.4);
   dot(x+31,y+h-43,4.2,c);
   fig(fmt(i.display[j],s.places),x+w-24,y+h-48,h<140?42:52,c,'right',w-73,600)
 }
 bindLab({
   code:'P3',sec:'4.2',anchor:'4.2.4',targets:['4.2.4'],
   title:'零读数能锁定遏止电压吗',short:'零读数与截止',kind:'仪表读数',
   intro:'移动反压标线，比较两只表的示值。先记下最早读到零的位置，再换挡看两种可能的电流尾部。',
   question:'两只表都从 1.0 nA 降到 0.0 nA，能断定两组光电子都已被 0.760 V 的反压拦住吗？',
   steps:['选“起点有流”，再选“两表读零”，记下两个电压和两表示值。','反压停在 0.760 V，改用 0.01 nA 的显示步长。哪只表又有了非零读数？','切到“放大尾部”，拖动竖线直到两条曲线都落在零线上。各自第一次真零出现在何处？'],
   transfer:'若把显示步长继续减小十倍，能把一次显示为零的读数直接当成真实零吗？',
   answer:'有限步长的表仍可能漏掉微小正电流。能否限定遏止电压还要说明仪表和电流模型。若独立确认 0.760 V 时电流已经严格为零、0.740 V 时确实有流，才能给出 (0.740, 0.760] V 这个区间。',
   theory:[
     ['表头规则','横轴 U 是反向电压的大小。设真电流 I ≥ 0，把它舍入到最接近的一格，恰在半格时向上取。显示步长为 δ 时，0 ≤ I < δ/2 都读作零。'],
     ['两条候选曲线','只比较 0.740 至 0.780 V。令 a 和 b 分别表示从 1 nA 线性下降到零的两段曲线，起点都是 0.740 V，截止点分别为 0.760、0.780 V，过零后保持零。'],
     ['乙的微弱尾流','甲取 a，乙取 (1−p)a+pb，p 是乙在 0.740 V 时由长尾分量贡献的比例。默认 p=6%。在 0.760 V，a=0、b=0.50 nA，乙仍有 0.030 nA。'],
     ['从读数推断','两条曲线都随反压大小单调不增。两次读数即使完全相同，真实的截止点也可以不同。在真实实验中还需评估暗电流、噪声和零漂。']
   ],
   limit:'自拟的两种单调电流曲线，仅用来检验由示值能作出的推断。每 1 mV 读一次。显示采用理想四舍五入，不含噪声。实际仪表的检测限不能只由末位数字认定。',
   refs:[...refs('E'),src.resolution,src.instrument],bg,ink,accent:mint,
   initial:config(760,1,0),
   controls:[
     {...range('v','反压大小',minV,780,1),format:dial},
     choice('places','显示步长',[[1,'0.1 nA'],[2,'0.01 nA'],[3,'0.001 nA']]),
     choice('view','图中曲线',titles.map((v,i)=>[i,v])),
     range('tail','乙的长尾占比',0,20,1,0,'%',s=>s.view!==0)
   ],
   presets:[preset('起点有流',config(740,1,0)),preset('两表读零',config(760,1,0)),preset('多看一位',config(760,2,0)),
     preset('查看真值',config(760,1,2)),preset('两路截止',config(780,1,2))],
   change(s,k){if(k==='view')s.v=Math.max(s.v,minV(s))},
   pointer(s,{x,y,narrow:n,phase}){
     if(phase==='up')return;let b=chart(n);
     if(x<b.x-20||x>b.x+b.w+20||y<b.y-24||y>b.y+b.h+36)return;
     s.v=Math.round(mix(minV(s),780,clip((x-b.x)/b.w)))
   },
   draw(a,s,{w,narrow:n}){
     const {text,ti,tr,fig,line,rect,round,path,dot,clipRect}=a;
     const z=n?21:22,i=current(s),f=s.view===2,pure=s.view>0;
     const {x,y,w:W,h:H}=chart(n),x0=minV(s),base=y+H,hi=f?.20:1;
     const X=u=>x+W*(u-x0)/(780-x0),Y=r=>base-H*r/hi;
     text('反压大小',n?22:35,n?35:47,z,faint);
     fig(dial(s.v),n?120:153,n?35:47,n?29:34,ink,'left');
     tr('每格 '+fmt(step(s),s.places)+' nA',w-(n?20:38),n?35:47,z,faint);
     line(n?22:35,n?63:84,w-(n?22:35),n?63:84,grid,1.5);
     for(let j=0;j<2;j++)drawMeter(a,n?22+266*j:32,n?79:115+157*j,n?249:289,n?130:144,j,s,i);
     const ky=n?248:117,tx=n?25:x-40;
     text((pure?'模型真值':'表头示值')+'（nA）',tx,ky,n?21:23,ink,600);
     marker(a,w-(n?205:222),ky,mint);text('甲',w-(n?160:176),ky,z,mint,600);
     marker(a,w-(n?108:116),ky,gold,true);text('乙',w-(n?62:70),ky,z,gold,600);
     rect(x,Y(step(s)/2),W,H*step(s)/(2*hi),'#284451');
     for(let j=0;j<=4;j++){
       let r=j*hi/4;
       line(x,Y(r),x+W,Y(r),j?grid:'#92aab7',j?1.2:1.8);
       fig(fmt(r,2),x-12,Y(r),z,faint,'right')
     }
     const ticks=f?[760,765,770,775,780]:[740,750,760,770,780];
     for(let v of ticks){
       line(X(v),base,X(v),base+7,faint,1.5);
       fig(fmt(v/1000,3),X(v),base+24,z,faint)
     }
     clipRect(x-4,y-5,W+8,H+10,()=>{
       for(let j=0;j<2;j++){
         let pts=[];
         for(let u=x0;u<=780;u++){
           let q=current(s,u),r=pure?q.values[j]:q.display[j];
           if(!pure&&pts.length)pts.push([X(u),pts[pts.length-1][1]]);
           pts.push([X(u),Y(r)])
         }
         path(pts,j?gold:mint,j?3.2:5,j?[8,7]:null)
       }
     });
     const cross=X(s.v),v=pure?i.values:i.display;
     line(cross,y-10,cross,base+3,'#e3f5fa',1.8,[4,5]);
     dot(cross,Y(v[0]),7.4,mint,dark,1.7);
     diamond(a,cross,Y(v[1]),6.9,v[0]===v[1]?dark:gold,gold,2.5);
     tr('反压大小  U（V）',x+W+8,base+60,z,faint,500);
     if(!pure)text('每 1 mV 采样',x-3,base+60,z,faint,500);
     else if(f)text('尾部局部放大',x-3,base+60,z,faint,500);
     const top=n?540:475;
     line(n?22:35,top,w-(n?22:35),top,grid,1.6);
     if(!pure){
       ti('低于 '+short(step(s)/2,4)+' nA 时，表头显示零',w/2,top+(n?39:41),n?22:26,ink,600,w-38)
     }else{
       const truth=v=>short(v,5)+' nA';
       text('真值',n?23:37,top+39,z,faint,500);
       ti('甲  '+truth(i.values[0]),w*(n?.356:.34),top+39,n?23:28,mint,600,n?199:290);
       ti('乙  '+truth(i.values[1]),w*(n?.78:.72),top+39,n?23:28,gold,600,n?206:290);
     }
   },
   read(s){
     const r=current(s),[x,y]=r.display,a=x===0,b=y===0,raw=s.view!==0;
     const labels=raw?'模型甲、乙的真值分别为 '+short(r.values[0],5)+' 和 '+short(r.values[1],5)+' nA。':'';
     const state=!a?'两只表仍有读数。继续增大反压，寻找首次显示零的位置。':!b?'甲表显示零，乙表仍有电流读数。把显示步长调回 0.1 nA 作比较。':
       !raw?(s.places===3?'两表都显示零。这是最细的一档，切到真实电流检查是否仍有尾流。':'两表都显示零。保持反压不动，调小显示步长或切到真实电流。'):r.values[1]>0?'乙的微弱电流被显示步长掩盖。拖动标线找到真正的截止位置。':'在这两种给定模型中，两路真实电流均为零。';
     const first=scan(s),digits=s.places;
     return {stats:[['反压大小',dial(s.v)],['甲表示值',fmt(x,digits)+' nA'],['乙表示值',fmt(y,digits)+' nA'],['读零门槛',short(step(s)/2,4)+' nA']],
       status:labels+state,
       note:raw?'低端色带是表头读零区间。放大尾部时从 0.758 V 起显示，纵轴上限为 0.20 nA。':'阶梯表示每 1 mV 采样的示值，底部色带为读零范围。甲为实线，乙为虚线，可拖动竖线。',
       extra:[['组别','首次示零 (V)','前一格 (V)',...(raw?['真截止 (V)']:[])],
         ...first.map((u,j)=>[j?'乙':'甲',fmt(u*.001,3),fmt((u-1)*.001,3),...(raw?[j&&s.tail?'0.780':'0.760']:[])])]}
   },
   snapshot(s){
      const q=current(s),f=scan(s),show=s.view>0;
      return {'反压大小 (V)':s.v*.001,'显示步长 (nA)':step(s),'图形':titles[s.view],'乙长尾占比 (%)':s.tail,
        '甲表示值 (nA)':+q.display[0].toFixed(s.places),'乙表示值 (nA)':+q.display[1].toFixed(s.places),
        '甲首次示零 (V)':f[0]/1000,'乙首次示零 (V)':f[1]/1000,
        '甲真值 (nA)':show?+q.values[0].toFixed(6):'未展开','乙真值 (nA)':show?+q.values[1].toFixed(6):'未展开',
        '甲真截止 (V)':show?.760:'未展开','乙真截止 (V)':show?(s.tail?.780:.760):'未展开'}
   }
 })
}


// P4. Mean counts over 1 ns, with incident photon rate specified in 10^12 /s.
// Ribbon widths are fractions of the incident count, never a photon-to-charge energy balance.
{
 const bg='#f6f2e8',ink='#173743',hint='#4d6568',c1='#95450d',c2='#075881',c3='#006650',shade='#d5dbd7';
 const config=(flux,qe,capture)=>({flux,qe,capture});
 function count(s){
   const incoming=Math.round(s.flux*1000),emitted=incoming*s.qe/100,collected=emitted*s.capture/100;
   return {incoming,emitted,collected,missed:incoming-emitted,lost:emitted-collected,
     total:s.qe*s.capture/1e4,current:T.e*collected*1e18}
 }
 function streams(a,s,n){
   const {g,line,rect,dot,fig,ti,text,round}=a,v=count(s),W=n?114:150;
   const [a0,a1,a2,a3]=n?[92,219,359,485]:[48,286,598,911];
   const pt=(u,t)=>n?[188+t,u]:[u,175+t];
   function ribbon(i,j,lo,hi,b,c){
     if(b<1e-7)return;
     const l=mix(i,j,.46),r=mix(i,j,.54);
     g.beginPath();g.moveTo(...pt(i,lo));g.bezierCurveTo(...pt(l,lo),...pt(r,hi),...pt(j,hi));
     g.lineTo(...pt(j,hi+b));g.bezierCurveTo(...pt(r,hi+b),...pt(l,lo+b),...pt(i,lo+b));g.closePath();
     g.fillStyle=c;g.fill()
   }
   const A=s.flux>0?W:0,B=A*s.qe/100,C=B*s.capture/100;
   for(let j=0;j<3;j++){
     const r=[a0,a1,a2,a3],x=r[j]+4,y=r[j+1]-4;
     line(...pt(x,0),...pt(y,0),shade,1.5,[6,6]);
     line(...pt(x,W),...pt(y,W),shade,1.5,[6,6])
   }
   const target=n?249:197;
   ribbon(a0,a1,0,0,A,'#eaae58');
   ribbon(a1,a2,0,0,B,'#6ab5d9');
   ribbon(a2,a3,0,0,C,'#2b9d83');
   ribbon(a1,a2-(n?62:45),B,target-(A-B)/2,A-B,'#e7d3b4');
   ribbon(a2,a3-(n?20:30),C,target-(B-C)/2,B-C,'#bfd7df');
   if(A>B)line(...pt(a2-(n?62:45),target-(A-B)/2),...pt(a2-(n?62:45),target+(A-B)/2),'#a3682b',2.3);
   if(B>C)line(...pt(a3-(n?20:30),target-(B-C)/2),...pt(a3-(n?20:30),target+(B-C)/2),'#47839a',2.3);
   for(let [u,p,col] of [[a0,A,c1],[a1,B,c2],[a2,C,c3],[a3,C,c3]]){
     line(...pt(u,-5),...pt(u,W+5),shade,3.5);
     if(p>0)line(...pt(u,0),...pt(u,p),col,5);
   }
   // Visual marks identify the carriers. They do not represent discrete photon or electron samples.
   if(A>0){
     const points=sample(68,a0+12,a1-12,u=>pt(u,A/2+11*Math.cos(TAU*(u-a0-12)/(a1-a0-24)*3)));
     a.path(points,'#79400d',2.6);
   }
   for(let [u,vv,p,col] of [[a1,a2,B,c2],[a2,a3,C,c3]]){
      if(p>15)for(let j=1;j<4;j++){
        const [x,y]=pt(mix(u,vv,j/4),p/2);
        dot(x,y,6,col);line(x-3.1,y,x+3.1,y,'#ffffff',1.8)
      }
   }
   const labels=['入射光子','逸出电子','收集电子'],numbers=[v.incoming,v.emitted,v.collected],colors=[c1,c2,c3];
   for(let j=0;j<3;j++){
      if(n){
        const y=[139,279,416][j];
        text(labels[j],20,y-15,21,ink,600);
        fig(short(numbers[j],2),20,y+23,31,colors[j],'left',151)
      }else{
        const x=[162,443,756][j];
        ti(labels[j],x,95,23,ink,600);
        fig(short(numbers[j],2),x,137,36,colors[j])
      }
   }
   for(let j=0;j<2;j++){
      let x=n?437:(j?753:441),y=n?(j?487:320):482,c=j?c2:c1;
      ti((j?'未收集  ':'未转化  ')+short(j?v.lost:v.missed,2),x,y,n?20:22,c,600,n?205:286)
   }
   if(!A)ti('光源关闭',n?245:450,n?289:254,n?21:29,hint,600);
   if(n){
     ti('发射  '+s.qe+'%',434,189,22,c2,600,195);
     ti('收集  '+s.capture+'%',434,366,22,c3,600,195);
   }else{
     ti('发射  '+s.qe+'%',162,373,22,c2,600);
     ti('收集  '+s.capture+'%',162,412,22,c3,600)
   }
 }
 bindLab({
   code:'P4',sec:'4.2',anchor:'4.2.8',targets:['4.2.8','4.2.2'],
   title:'从入射光子数追到表头电流',short:'光电子收集',kind:'光子计数',
   intro:'把时间窗固定为 1 ns。分别改变光阴极的量子效率和收集比例，追踪每一步留下了多少粒子。',
   question:'两只光电管照到的光子数一样，表头读数也一样，它们发出的电子数就一定相同吗？',
   steps:['选“全收集”，用每纳秒收到的电子数估计电流。','选“只收六成”，比较发射和收集两列中哪一列改变。','选“同电流对照”，与第一组比较。回到“只收六成”，点“交换两项比例”，只看电流能否区分？'],
   transfer:'保持光子率和光阴极不变，收集比例只有六成。若把电流除以元电荷，得到的是哪一步的电子率？',
   answer:'电流只反映已被收集的电子。每秒入射 2.0×10¹² 个光子，量子效率 25%，每秒发出 5.0×10¹¹ 个电子。只收六成时，每秒到达 3.0×10¹¹ 个，电流约 48.1 nA。',
   theory:[
    ['量子效率','在固定光谱和照射条件下，设每秒有 F 个光子到达光阴极。每个光子最多释放一个电子，量子效率 η 给出发射率 ηF。'],
    ['收集比例','用 c 表示已发射的电子中抵达收集板的比例。每秒收集 cηF 个电子，平均电流幅值 I=e cηF，e=1.602176634×10⁻¹⁹ C。'],
    ['单位','1 ns=10⁻⁹ s。若平均每纳秒收集一个电子，电流为 0.1602176634 nA。时间窗里的平均数可以有小数。'],
    ['能否反推','若 F 已知且非零，只凭 I 可确定乘积 cη。收集比例未单独测量时，一般无法从这个乘积区分发射效率与收集损失。']
   ],
   limit:'理想单光子转换，忽略暗电流、空间电荷和倍增。图中带宽以同一批入射光子数为基准，只表示数量比例。波线和圆点只区分光子与电子。这里使用元电荷的定义值，按题中近似值计算会有小的舍入差异。',
   refs:[...refs('Q'),src.collect,...refs('N')],bg,ink,accent:c2,
   initial:config(2,25,100),
   controls:[
     range('flux','入射光子率',0,8,.1,1,'×10¹² /s'),
     range('qe','光阴极量子效率 η',0,100,1,0,'%'),
     range('capture','收集比例 c',0,100,1,0,'%'),
     button('交换两项比例',s=>{[s.qe,s.capture]=[s.capture,s.qe]},null,s=>s.qe===s.capture)],
   presets:[preset('全收集',config(2,25,100)),preset('只收六成',config(2,25,60)),
     preset('同电流对照',config(2,50,50)),preset('收集极全挡',config(2,25,0)),preset('关闭光源',config(0,25,100))],
   draw(a,s,{narrow:n,w}){
     const {text,tr,line,fig,ti}=a,v=count(s);
     text('每 1 ns 的平均数',n?21:35,n?34:38,n?23:25,ink,600);
     tr('单位  个',w-(n?20:36),n?34:38,n?20:22,hint);
     line(22,n?53:66,w-22,n?53:66,'#b1c3bc',1.4);
     streams(a,s,n);
     const y=n?514:505;
     line(22,y,w-22,y,'#b1c3bc',1.4);
     text('平均电流',n?23:38,y+(n?32:28),n?22:23,ink,600);
     fig(fmt(v.current,2)+' nA',n?532:920,y+(n?32:28),n?32:31,c3,'right',n?322:288);
     ti(s.flux?'收集数占入射数  '+pct(v.total,2):'没有入射光子，计数比无定义',w/2,n?592:y+28,n?20:22,hint,500,n?515:394)
   },
   read(s){
     const v=count(s),r=short;
     const status=!s.flux?'光源关闭，没有可用于测量效率的入射事件。当前两项比例是模型设置。':
       !s.qe?'有光子入射，光阴极没有发射电子。改变收集比例，表头仍为零。':
       !s.capture?'有电子逸出，但收集板一个也没有收到。此时读零不能证明没有光电子。':
       s.capture===100?'发出的电子全部到达收集板。减小收集比例，观察哪一步的数目保持不变。':
       s.qe===s.capture?'两项比例相同。把发射率与“全收集”作比较，或先只改变其中一项再交换。':
       '每纳秒平均有 '+r(v.emitted,2)+' 个电子逸出，最终收到 '+r(v.collected,2)+' 个。交换两项比例再看表头。';
     return {stats:[['入射光子',r(v.incoming,2)+' 个/ns'],['发射电子',r(v.emitted,2)+' 个/ns'],['收集电子',r(v.collected,2)+' 个/ns'],['平均电流',fmt(v.current,3)+' nA']],
      status,note:'带宽表示该步数量占入射光子数的比例。未转化以光子计，未收集以电子计。',
      extra:[['阶段','每纳秒的平均数','占入射数'],...['入射光子','未转化光子','发射电子','未收集电子','收集电子'].map((label,j)=>{
          const n=[v.incoming,v.missed,v.emitted,v.lost,v.collected][j];
          return [label,r(n,2),s.flux?pct(n/v.incoming,2):'无定义']})]}
   },
   snapshot(s){
     const v=count(s);
     return {'入射光子率 (10¹² /s)':s.flux,'量子效率 (%)':s.qe,'收集比例 (%)':s.capture,
       '入射光子 (个/ns)':v.incoming,'未转化光子 (个/ns)':+v.missed.toFixed(2),'逸出电子 (个/ns)':v.emitted,
       '未收集电子 (个/ns)':+v.lost.toFixed(2),'收集电子 (个/ns)':+v.collected.toFixed(2),
       '收集数与光子数之比':s.flux?v.total:'无定义','平均电流 (nA)':v.current}
   }
 })
}


// R5. Free-space spherical symmetry. E_R is the common surface field.
// u=0 is not divided by a small number: the ideal point-charge value is undefined there.
{
 const bg='#edf3ee',ink='#173d44',muted='#466068',teal='#006759',rust='#ae3f1d',brush='#3b4779',grid='#b9cbc8';
 const val=(x,n=3)=>x===null?'无定义':short(x,n);
 const modes=['电场强度','包围电荷'];
 const state=(u,axis=0)=>({u,axis});
 function model(u){
   const enclosed=Math.min(u**3,1);
   const point=u===0?null:1/(u*u),field=u<1?u:point;
   return {enclosed,point,field,ratio:u===0?null:u>=1?1:1/(u**3)}
 }
 function layout(n){
    return n?{x:82,y:364,W:410,H:148,cx:[137,421],cy:172,R:48}:{x:538,y:140,W:355,H:240,cx:[132,366],cy:242,R:52}
 }
 function diagram(a,b,s,j){
    const {g,dot,line,oval,clipRect,save,text,ti,tr,fig}=a;
    const x=b.cx[j],y=b.cy,R=b.R,r=s.u*R,col=j?rust:teal;
    line(x-2.04*R,y,x+2.04*R,y,grid,1.4);
    line(x,y-1.99*R,x,y+1.99*R,grid,1.4);
    for(let k of [-2,-1,1,2])line(x+k*R,y-5,x+k*R,y+5,'#7a9196',1.5);
    if(!j){
      dot(x,y,R,'#b1ded1',teal,2.6);
      if(r>0)dot(x,y,Math.min(r,R),'#70bca7');
      // Elliptic parallels delimit the sphere; they are not shells of charge.
      for(let k of [.34,.69])oval(x,y,R*k,R,null,'#428a7c',1.25);
      oval(x,y,R,.33*R,null,'#428a7c',1.35);
      for(let k of [-1,1]){
        for(let t of [-1,1]){
          let u=x+k*R*.475,v=y+t*R*.455;
          line(u-4,v,u+4,v,teal,2);line(u,v-4,u,v+4,teal,2)
        }
      }
    }else{
      dot(x,y,R,null,'#94aead',1.8);
      dot(x,y,10,rust);line(x-5,y,x+5,y,bg,2);line(x,y-5,x,y+5,bg,2)
    }
    // The integration surface is indicated on both cross-sections with the same dashed contour.
    if(r>0)save(()=>{
       g.setLineDash([5.4,4.4]);dot(x,y,r,null,brush,2.7);
    });
    if(r>=15)line(x+1,y,x+r-4,y,brush,2.4);
    if(r>0)dot(x+r,y,5.8,brush,bg,1.9);
    if(!r&&!j)dot(x,y,4.5,brush,bg,1.4);
 }
 bindLab({
   code:'R5',sec:'4.3',anchor:'4.3.2',targets:['4.3.2'],
   title:'同样多的正电荷，场强差多少',short:'球内与球外',kind:'高斯面取样',
   intro:'沿曲线拖动竖线，两个剖面会同时改变高斯面的半径。先看里面包住多少电荷，再切回场强。',
   question:'两种模型的总正电荷都是 Q。在 R/2 处，两种场强相差几倍？只在球外测量能区分它们吗？',
   steps:['选“半径一半”，读甲、乙两种电场强度，注意纵轴以球面场强为单位。','切到“包围电荷”，比较同样的虚线球内有多少电荷，解释刚才的倍数。','选“球面”和“球外两倍”，找出两条曲线从何处开始重合。最后考察球心。'],
   transfer:'若取 r=R/4，乙的电场强度是甲的几倍？电荷量的比较与场强的比较为什么给出同一倍数？',
   answer:'甲在该半径内只有总电荷的 1/64，乙已包住全部 Q。对同一非零半径，球对称性让两模型的高斯面面积相同，场强之比等于包围电荷量之比，故为 64。',
   theory:[
      ['两个模型','甲为半径 R、体电荷密度恒定的实心球。乙把总正电荷 Q 集中在球心，细圆只标出同一参照半径 R。虚线球面是为计算通量选取的高斯面。'],
      ['球内取样','设 u=r/R。甲在球内包围的电量为 Q u³，这是两个球的体积比。对乙，只要 r>0，整个点电荷就都在高斯面内。'],
      ['场强刻度','真空中球对称场满足 4πr²E=Q内/ε₀。记 E(R)=Q/(4πε₀R²)，单位 V/m。0<u<1 时甲的 E/E(R)=u，乙的 E/E(R)=1/u²。'],
      ['边界','当 r≥R，两个场强都等于 E(R)/u²。球心处甲的电场由对称性为零，乙的理想点电荷场在该点无定义。']
   ],
   limit:'仅比较两种正电荷分布，忽略电子、屏蔽和其他相互作用。图中为球的剖面，电荷量按三维体积计算，不能数加号或量平面面积求电荷。乙的场强曲线在图顶截断，超出部分见读数。',
   refs:[src.gauss],bg,ink,accent:teal,
   initial:state(.5),
   controls:[range('u','高斯面半径 r/R',0,2,.05,2),choice('axis','曲线纵轴',modes.map((v,i)=>[i,v]))],
   presets:[preset('半径一半',state(.5)),preset('先量电荷',state(.5,1)),preset('球面',state(1)),
     preset('球外两倍',state(2)),preset('球心',state(0))],
   pointer(s,{x,y,narrow:n,phase}){
     if(phase==='up')return;
     const b=layout(n);
     let u;
     if(x>=b.x-15&&x<=b.x+b.W+15&&y>=b.y-12&&y<=b.y+b.H+32) u=2*(x-b.x)/b.W;
     else for(const cx of b.cx){
       let d=Math.hypot(x-cx,y-b.cy);if(d<=2.15*b.R)u=d/b.R
     }
     if(u!==undefined)s.u=Math.round(clip(u,0,2)*20)/20;
   },
   draw(a,s,{narrow:n,w}){
     const {line,path,ti,text,tr,fig,dot,arrow,rect}=a,b=layout(n),p=model(s.u),z=n?21:22;
     const {x,y,W,H,cx}=b,axis=s.axis,hi=axis?1.1:4.4;
     const X=u=>x+W*u/2,Y=r=>y+H-r*H/hi;
     const top=n?32:40;
     text('r/R = '+fmt(s.u,2),n?22:34,top,n?24:29,ink,600);
     line(w-(n?223:253),top,w-(n?183:203),top,brush,2.6,[5.4,4.4]);
     tr('虚线圆为高斯面',w-(n?20:35),top,z,brush,600);
     if(!n){line(475,76,475,452,grid,1.6);line(26,76,930,76,grid,1.5)}
     for(let j=0;j<2;j++){
       const col=j?rust:teal,yy=n?67:110;
       ti(j?'乙  中心点电荷':'甲  均匀实心球',cx[j],yy,n?21:23,col,600);
       diagram(a,b,s,j);
       ti('包围  '+(s.u===0&&j?'无定义':val(j?1:p.enclosed,6)+' Q'),cx[j],n?288:390,21,col,600,n?250:214);
       if(!n)ti('E / E(R)   '+val(j?p.point:p.field),cx[j],427,22,ink,600,210)
     }
     const hy=n?329:109;
     if(n)line(21,309,539,309,grid,1.5);
     text(axis?'包围电荷量 / Q':'场强  E / E(R)',n?22:503,hy,z,ink,600);
     const leg=w-(n?210:199);
     marker(a,leg,hy,teal);text('甲',leg+46,hy,z,teal,600);
     marker(a,leg+94,hy,rust,true);text('乙',leg+140,hy,z,rust,600);
     rect(X(1),y,W/2,H,'#dce8e6');
     for(let i=0;i<=4;i++){
        const t=axis?i*.25:i;
        line(x,Y(t),x+W,Y(t),i?grid:'#6f898d',i?1.1:1.7);
        fig(axis?fmt(t,2):i,x-12,Y(t),21,muted,'right')
     }
     for(let v of [0,.5,1,1.5,2]){
       line(X(v),y+H,X(v),y+H+7,muted,1.4);
       fig(short(v,1),X(v),y+H+23,21,muted)
     }
     if(n)tr('r/R',w-12,y+H+22,21,muted);
     else{ti('球内',X(.5),y+H+59,20,muted,500);ti('球外',X(1.5),y+H+59,20,muted,500);tr('r/R',w-6,y+H+21,21,muted)}
     line(X(1),y,X(1),y+H,muted,1.3,[3,6]);
     for(let j=0;j<2;j++){
       let start=j?(axis?0:1/Math.sqrt(hi)):0;
       const fn=j?(u=>axis?1:1/(u*u)):(u=>axis?model(u).enclosed:model(u).field);
       path(sample(240,start,2,u=>[X(u),Y(fn(u))]),j?rust:teal,j?3.4:5,j?[7,6]:null);
       if(j&&!axis)arrow(X(start+.035),Y(1/(start+.035)**2),X(start),y-2,rust,2.6,9);
       if(j&&axis)dot(x,Y(1),5,bg,rust,2)
     }
     const cross=X(s.u),left=axis?p.enclosed:p.field,right=s.u===0?null:axis?1:p.point;
     line(cross,y-4,cross,y+H,brush,1.8,[3.4,5]);
     dot(cross,Y(left),7,teal,bg,2);
     if(right!==null){
       if(right<=hi)diamond(a,cross,Y(right),6.5,Math.abs(right-left)<1e-8?bg:rust,rust,2.4);
       else arrow(cross,y+24,cross,y,rust,3.1,12)
     }
     const sep=n?560:475;
     line(24,sep,w-24,sep,grid,1.7);
     if(n){
       text('场强之比  乙 / 甲',22,588,z,ink,600);
       tr(val(p.ratio),534,588,29,brush,700)
     }else{
       text('场强之比  乙 / 甲',35,517,23,ink,600);
       fig(val(p.ratio),323,517,35,brush,'center',171,700);
       tr(s.u===0?'球心处须分别取极限':s.u>=1?'球外只看总电荷':'高斯面包围的体积正比于 r³',923,517,23,muted,500)
     }
   },
   read(s){
     const p=model(s.u);
     let status=s.u===0?'甲的中心场强为零。乙在球心无定义，不能把图框上沿当作有限场强。':
       s.u<1?'甲只包住总电荷的 '+val(p.enclosed,6)+' 倍，乙已包住全部电荷。在同一半径处对照两种场强。':
       s.u===1?'高斯面与均匀球的表面重合。两者包围电荷相同，场强均为 E(R)。':
       '球外两模型的场强曲线重合。把高斯面缩到球内再观察。';
     return {stats:[['取样半径',fmt(s.u,2)+' R'],['甲  E / E(R)',val(p.field)],['乙  E / E(R)',val(p.point)],['乙 / 甲',val(p.ratio)]],
       status,note:'可拖动剖面中的虚线或曲线上的竖标。E(R) 表示半径 R 处的场强。甲为实线、乙为虚线，曲线重合处两种线型叠加。',
       extra:[['分布','包围电荷 / Q','场强 / E(R)'],['甲  实心球',val(p.enclosed,6),val(p.field,5)],['乙  点电荷',s.u?'1':'无定义',val(p.point,5)]]}
   },
   snapshot(s){
     const p=model(s.u),valid=x=>x===null?'无定义':+x.toFixed(9);
     return {'r/R':s.u,'纵轴':modes[s.axis],'甲包围量 / Q':valid(p.enclosed),'乙包围量 / Q':s.u?1:'无定义','甲 E/E(R)':valid(p.field),'乙 E/E(R)':valid(p.point),'场强比 乙/甲':valid(p.ratio)}
   }
 })
}


// Two-component complex arithmetic. Re and Im are always real numbers, I is never the identity.
const Z=(x,y=0)=>[clean(x),clean(y)],neg=a=>Z(-a[0],-a[1]),star=a=>Z(a[0],-a[1]);
const add=(a,b)=>Z(a[0]+b[0],a[1]+b[1]);
const mul=(a,b)=>Z(a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]);
const norm2=a=>a[0]*a[0]+a[1]*a[1];
function form(a,n=2){
  const r=clean(a[0]),i=clean(a[1]);
  const sr=short(r,n),si=short(Math.abs(i),n),sg=i<0?'−':r!==0?'+':'';
  if(!i||!+si)return sr;
  return (r===0?'':sr)+sg+(si==='1'?'':si)+'i'
}
function brace(a,x,y,w,h,color,thick=2.8){
  for(let s of [-1,1]){
    let u=x+s*w/2,t=y-h/2;
    a.path([[u-s*14,t],[u,t],[u,t+h],[u-s*14,t+h]],color,thick)
  }
}
function matrix(a,x,y,w,h,entries,colors,ink,fs,focus=-1){
  if(focus>=0)a.round(x+(focus?1:-1)*w*.228-w*.21,y-h*.48,w*.42,h*.96,8,alpha(colors[focus],.10));
  brace(a,x,y,w,h,ink);
  entries.forEach((v,i)=>{
    const u=x+(i%2?1:-1)*w*.228,t=y+(i>1?1:-1)*h*.24;
    a.mt(v,u,t,fs,colors[i]||ink,'center',w*.397,600)
  })
}


// X7. Test Hermiticity on entries, then distinguish the finite-dimensional trace obstruction.
{
 const bg='#fcf6e9',ink='#243441',hint='#4f616b',dark='#193955',aqua='#006e6d',fire='#ae4622',red='#942645',rule='#bec7be';
 const up=[Z(0,1),Z(2,-3),Z(-1),Z(0,.5)];
 const tests=['(1, 0)','(1, 1) / √2','(1, i) / √2','(0, 1)'];
 const init=(pick,re,im,d=0,test=1,mode=0)=>({pick,re,im,d,test,mode});
 const view=s=>s.mode===0;
 const positions=n=>n?{x:229,y:394,k:43}:{x:706,y:240,k:44};
 function calc(s){
   const u=up[s.pick],v=Z(s.re,s.im),a=Z(1,s.d),b=Z(2);
   const H=[a,u,v,b],D=[star(a),star(v),star(u),star(b)];
   const C=[add(u,neg(v)),add(a,neg(b)),add(b,neg(a)),add(v,neg(u))];
   const consistent=norm2(add(v,neg(star(u))))<1e-18,ok=consistent&&s.d===0;
   const pair=[[[1,0],[0,0]],[[1,0],[1,0]],[[1,0],[0,1]],[[0,0],[1,0]]][s.test];
   const [x,y]=pair;
   const product=add(mul(star(x),add(mul(a,x),mul(u,y))),mul(star(y),add(mul(v,x),mul(b,y))));
   const mean=mul(product,Z(1/(norm2(x)+norm2(y))));
   return {H,D,C,u,v,consistent,ok,mean,trace:add(C[0],C[3])}
 }
 function plane(a,s,v,n){
   const {x,y,k}=positions(n),{text,ti,tr,line,fig,arrow,dot}=a;
   const b=k*3,A=x-b,C=x+b,F=y-b,G=y+b,z=20;
   for(let j=-3;j<=3;j++){
      line(x+j*k,F,x+j*k,G,j?rule:hint,j?1.1:1.7);
      line(A,y+j*k,C,y+j*k,j?rule:hint,j?1.1:1.7);
      fig(short(j),x+j*k,G+21,z,hint);
      fig(short(-j),A-16,y+j*k,z,hint,'right')
   }
   arrow(x,y-b+8,x,y-b-14,hint,1.6,10);
   arrow(C-6,y,C+16,y,hint,1.6,10);
   ti('虚部',A-3,F-24,20,hint,500);
   text('实部',C+23,y+1,20,hint,500);
   const X=p=>x+k*p[0],Y=p=>y-k*p[1];
   let px=X(v.u),py=Y(v.u);
   line(px,py,px,y,alpha(fire,.8),2.5,[5,5]);
   if(norm2(v.u))line(x,y,px,py,fire,3,[6,4]);
   if(norm2(v.v))line(x,y,X(v.v),Y(v.v),aqua,2.8);
   diamond(a,px,py,9.5,fire,fire,2);
   const same=norm2(add(v.u,neg(v.v)))<1e-9;
   dot(X(v.v),Y(v.v),same?5:9,aqua,same?bg:ink,2.1);
   if(n){
     marker(a,439,318,fire,true);ti('右上元',460,353,20,fire,600);
     marker(a,439,448,aqua);ti('左下元',460,482,20,aqua,600)
   }else{
     marker(a,539,48,fire,true);text('右上元',588,48,22,fire,600);
     marker(a,753,48,aqua);text('左下元',803,48,22,aqua,600);
     ti('拖动圆点或调节左下元',705,441,21,hint,500)
   }
 }
 bindLab({
   code:'X7',sec:'5.2',anchor:'5.2.4',targets:['5.2.4','5.2.6'],
   title:'在复平面上补齐一个厄米矩阵',short:'复矩阵检验',kind:'矩阵操作',
   intro:'矩阵的右上元用菱形表示，左下元用圆点表示。把圆点移到合适的位置，再试着改变对角元。',
   question:'如果只检查一个态的二次型，结果恰好是实数，能确认整个矩阵都符合可观测量的要求吗？',
   steps:['选“待补一角”，拖动圆点或调两项滑杆，直到两个非对角元互为共轭。','选“对角有虚部”。先读这个试态的二次型，再换试态，检查对角元。','选“二维迹检验”，改变任一矩阵元，观察对易子的两个对角元与迹。'],
   transfer:'若右上元为 2−3i，左下元填成 2+3i，为什么矩阵仍可能不是厄米矩阵？',
   answer:'两个非对角元已经互为复共轭，还要让每个对角元都为实数。检查一个试态的二次型为实，不能替代检查整个矩阵。',
   theory:[
     ['检查规则','采用正交归一基。A† 表示先转置再逐项取复共轭。有限维可观测量的矩阵须满足 A=A†，等价于对角元全为实数、左右下标交换后互为共轭。'],
     ['复平面','横轴是实部，竖轴是虚部。共轭保留实部，虚部变号。若两个数都是实数，它们应落在实轴上的同一点。'],
     ['试态','对归一化列向量 ψ 计算 ψ†Aψ。厄米矩阵给出的值对每个试态都为实数。反过来，某一个试态读到实数并不充分。'],
     ['有限维的限制','令 B 交换两个分量，即 B 的对角元为零，另两项均为 1。对易子 [A,B]=AB−BA。由于 tr(AB)=tr(BA)，其迹总是 0。二维单位矩阵乘 i 的迹为 2i。'],
     ['无量纲约定','比较正则对易关系时把位置除以长度 L、动量除以 ℏ/L，右侧变为 iI。这里 A、B 只是试验矩阵。迹的矛盾对任意一对有限阶方阵成立。']
   ],
   limit:'所有矩阵元均为无量纲的练习值。对不满足厄米条件的矩阵，只计算二次型，不将它当作可观测量的期望值。屏上只画四种给定试态之一。',
   refs:[src.hermitian,src.trace,...refs('TU')],bg,ink,accent:aqua,
   initial:init(0,0,0),
   controls:[
      choice('mode','检验项目',[[0,'厄米条件'],[1,'二维对易子']]),
      choice('pick','右上元',up.map((v,i)=>[i,form(v)])),
      range('re','左下元的实部',-3,3,.5,1),range('im','左下元的虚部',-3,3,.5,1),
      range('d','左上元的虚部',-1,1,.5,1),choice('test','试态 ψ',tests.map((v,i)=>[i,v]),view),
      button('让两角互为共轭',s=>{s.re=up[s.pick][0];s.im=-up[s.pick][1]},view,s=>calc(s).consistent)
   ],
   presets:[preset('待补一角',init(0,0,0)),preset('原样照抄',init(0,0,1)),preset('共轭补齐',init(0,0,-1)),
     preset('对角有虚部',init(1,2,3,1,3)),preset('二维迹检验',init(3,0,-.5,0,1,1))],
   pointer(s,{x,y,narrow:n,phase}){
      if(s.mode||phase==='up')return;const b=positions(n),u=(x-b.x)/b.k,v=(b.y-y)/b.k;
      if(Math.max(Math.abs(u),Math.abs(v))>3.5)return;
      s.re=Math.round(2*clip(u,-3,3))/2;s.im=Math.round(2*clip(v,-3,3))/2;
   },
   draw(a,s,{narrow:n,w}){
      const {line,ti,text,fig,tr,mt,round}=a,v=calc(s),z=n?21:23;
      const x=n?163:232,y=n?122:200,W=n?274:381,H=n?128:197;
      text('矩阵  A',n?24:42,n?31:48,n?23:26,ink,600);
      if(!n)line(463,27,463,456,rule,1.5);
      matrix(a,x,y,W,H,v.H.map(z=>form(z)),[s.d?red:dark,fire,aqua,dark],ink,n?30:40);
      if(!s.mode){
        if(n){
          ti('试态  ψ',427,38,20,hint,500);
          mt(tests[s.test],427,76,26,ink,'center',204);
          ti('二次型  ψ†Aψ',427,122,20,hint,500);
          mt(form(v.mean),427,164,28,v.mean[1]?red:dark,'center',203,600);
          line(21,205,539,205,rule,1.4);
          tr('拖动左下元的圆点',536,239,20,hint,500)
        }else{
          line(40,345,422,345,rule,1.4);
          text('试态  ψ',42,388,z,hint,500);
          mt(tests[s.test],413,387,29,ink,'right',244);
          text('二次型  ψ†Aψ',42,435,z,hint,500);
          mt(form(v.mean),414,434,32,v.mean[1]?red:dark,'right',188,600)
        }
        plane(a,s,v,n);
      }else{
        const dx=n?280:715,dy=n?385:y;
        if(n){
          ti('矩阵  B',426,45,21,hint);
          matrix(a,426,120,155,113,['0','1','1','0'],[hint,hint,hint,hint],ink,27);
          line(22,216,538,216,rule,1.5);
          ti('AB − BA',dx,258,25,ink,600)
        }else{
          text('矩阵  B',43,402,24,hint,600);
          matrix(a,300,398,172,114,['0','1','1','0'],[hint,hint,hint,hint],ink,28);
          text('AB − BA',524,48,26,ink,600)
        }
        matrix(a,dx,dy,n?338:382,n?162:H,v.C.map(z=>form(z)),[fire,hint,hint,aqua],ink,n?32:35);
        ti('两个对角元相加',dx,n?502:373,z,hint,500);
        mt('('+form(v.C[0])+') + ('+form(v.C[3])+') = 0',dx,n?539:421,n?25:30,dark,'center',n?460:406,600)
      }
      const yy=n?575:477;
      line(23,yy,w-23,yy,rule,1.6);
      if(!s.mode){
        text(v.consistent?'两角互为共轭':'两角不互为共轭',n?19:43,yy+(n?22:41),z,v.consistent?aqua:red,600);
        ti(s.d===0?'对角元为实数':'对角元有虚部',n?302:477,yy+(n?22:41),z,s.d?red:aqua,600);
        tr(v.ok?'A = A†':'A ≠ A†',w-(n?21:43),yy+(n?22:41),n?25:31,v.ok?aqua:red,700)
      }else{
        ti('tr(AB − BA) = 0',w*.262,yy+(n?22:41),n?24:30,ink,600);
        ti('tr(iI) = 2i',w*.765,yy+(n?22:41),n?24:30,red,600)
      }
   },
   read(s){
      const v=calc(s),q=z=>form(z),cells=['左上','右上','左下','右下'];
      if(s.mode)return {stats:[['对易子左上元',q(v.C[0])],['对易子右下元',q(v.C[3])],['对易子的迹',q(v.trace)],['目标 iI 的迹','2i']],
        status:'对易子的迹始终为零，二维矩阵 iI 的迹为 2i。即使把左上元调成 i，两个矩阵也不能相等。',
        note:'B 交换两个分量。改变 A 的元素，比较对角元和它们的和。',extra:[['位置','对易子','目标 iI'],...cells.map((name,i)=>[name,q(v.C[i]),i%3===0?'i':'0'])]};
      const status=v.ok?'四个矩阵元都通过共轭转置检验。换一组试态，核对二次型是否保持为实数。':
         v.consistent?'两角虽已互为共轭，左上元仍有虚部。把它的虚部调为零再检查。':
         '在复平面上移动圆点。左下元要与右上元实部相同、虚部相反。';
      return {stats:[['右上元',q(v.u)],['左下元',q(v.v)],['二次型',q(v.mean)],['厄米矩阵',v.ok?'是':'否']],
        status,note:v.ok?'合格时，二次型可以解释为所给归一化试态下的期望值。':v.mean[1]?'这个试态已经给出非实数，足以否定厄米性。':'这个试态恰好给出实数。再换试态，或直接比较 A 与 A†。',
        extra:[['位置','A','A†','相同'],...cells.map((name,j)=>[name,q(v.H[j]),q(v.D[j]),q(v.H[j])===q(v.D[j])?'是':'否'])]}
   },
   snapshot(s){
      const v=calc(s),q=z=>form(z);
      return {'检验':s.mode?'二维对易子':'厄米条件','左上元':q(v.H[0]),'右上元':q(v.u),'左下元':q(v.v),'右下元':q(v.H[3]),
         '非对角元共轭':v.consistent?'是':'否','厄米矩阵':v.ok?'是':'否','试态':s.mode?'':tests[s.test],'二次型':s.mode?'':q(v.mean),
         'AB−BA':s.mode?v.C.map(q).join(' | '):'','对易子的迹':s.mode?q(v.trace):'','iI 的迹':s.mode?'2i':''}
   }
 })
}


// X8. Real two-dimensional coordinates. Each column is an output expressed in the new basis.
// orient = -1 chooses v=(sin θ,-cos θ), the handedness of the specified ordered basis.
{
 const bg='#20243a',ink='#f6f4ed',faint='#b9bdd1',grid='#444961',cU='#6cdfcf',cV='#f5c96b',out='#ff9e93',axis='#a5afc8';
 const mapNames=['(2x, −2y)','(2x, y)','(x, y)'],maps=[[2,-2],[2,1],[1,1]];
 const columns=s=>s.mode===0,measure=s=>s.mode===1;
 const initial=(theta=45,orient=-1,col=0,op=0,mode=0,beta=0)=>({theta,orient,col,op,mode,beta});
 const dot=(u,v)=>clean(u[0]*v[0]+u[1]*v[1]);
 const vec=v=>'('+short(v[0],3)+', '+short(v[1],3)+')';
 const polar=t=>[clean(Math.cos(t*PI/180)),clean(Math.sin(t*PI/180))];
 const geo=n=>n?{x:159,y:177,k:51}:{x:239,y:253,k:79};
 function solve(s){
   const u=polar(s.theta),v=polar(s.theta+90*s.orient),basis=[u,v],rot=x=>[dot(x,u),dot(x,v)];
   const fn=measure(s)?[1,0]:maps[s.op];
   const apply=x=>x.map((val,i)=>clean(val*fn[i]));
   const mat=[...basis.map(x=>dot(u,apply(x))),...basis.map(x=>dot(v,apply(x)))];
   const psi=polar(s.beta),psiNew=rot(psi);
   const vector=measure(s)?psi:basis[s.col],world=measure(s)?psi:apply(vector),novel=rot(world);
   const oldProb=psi[0]**2;
   const changedProb=dot(psiNew,[dot(mat.slice(0,2),psiNew),dot(mat.slice(2),psiNew)]);
   return {u,v,vector,world,novel,mat,psi,psiNew,oldProb,changedProb,wrong:psiNew[0]**2}
 }
 function board(a,s,r,n){
   const {x,y,k}=geo(n),{line,arrow,dot,mt,ti,fig}=a;
   const at=(v,l=1)=>[x+k*l*v[0],y-k*l*v[1]];
   const rad=k*2.1;
   for(let j=-2;j<=2;j++){
     line(x-rad,y+j*k,x+rad,y+j*k,j?grid:axis,j?1:1.6);
     line(x+j*k,y-rad,x+j*k,y+rad,j?grid:axis,j?1:1.6)
   }
   a.oval(x,y,k,k,null,axis,1.2);
   arrow(x+rad-7,y,x+rad+8,y,axis,1.8,8);
   arrow(x,y-rad+8,x,y-rad-8,axis,1.8,8);
   for(const [v,col,lbl] of [[r.u,cU,'u'],[r.v,cV,'v']]){
     line(...at(v,-2.06),...at(v,2.08),alpha(col,.7),1.9,[4,5]);
     let [i,j]=at(v,2.37);
     mt(lbl,i,j,n?22:25,col,'center',0,600);
   }
   let [tx,ty]=at(r.world);
   for(const [i,d] of [[0,r.u],[1,r.v]]){
     const q=at(d,r.novel[i]);
     line(...q,tx,ty,i?cU:cV,2,[5,5]);
     dot(...q,4.3,i?cV:cU,bg,1.4)
   }
   if(columns(s)){
     let c=s.col?cV:cU;
     arrow(x,y,...at(r.vector),c,5.2,13);
   }
   arrow(x,y,tx,ty,out,n?3.4:4.2,n?11:14);
   if(columns(s))dot(...at(r.vector),7.2,bg,s.col?cV:cU,3.6);
   dot(tx,ty,4.1,out);
   dot(x,y,4.3,ink);
 }
 function label(a,n,r){
   if(!n)return;
   const {mt,ti}=a;
   for(let [i,v,col] of [[0,r.u,cU],[1,r.v,cV]]){
      const y=90+88*i;
      ti(i?'第二基矢  v':'第一基矢  u',430,y,20,col,600,210);
      mt(vec(v),430,y+34,22,ink,'center',211,500);
   }
 }
 bindLab({
   code:'X8',sec:'5.2',anchor:'5.2.8',targets:['5.2.8','5.3.1'],
   title:'把算符的一列换到新基里',short:'算符换基',kind:'坐标投影',
   intro:'转动正交基，沿两根新轴读出向量的投影。选第一列或第二列，核对新矩阵。再把同一套换基用于一次概率测量。',
   question:'已知算符把 (x,y) 变成 (2x,−2y)。换到题设基以后，为什么新矩阵的第一列不能直接抄原矩阵的第一列？',
   steps:['在“题设第一列”中，先找 u 的端点，再读出 Au 在原坐标中的两个分量。','切换到第二列。改变第二基矢的方向，观察哪些矩阵元变号，哪些保留。','选“探头也换基”，转动 u，比较同一个探头的概率和只换态得到的数。'],
   transfer:'算符换成恒等映射后，任意转动或翻转新基，矩阵会怎样？只改变测量的写法会改变物理概率吗？',
   answer:'恒等映射把 u、v 各自送回自身，两列永远是 (1,0) 和 (0,1)。同一测量下，态与投影算符按同一套规则换基，得到的概率不变。',
   theory:[
    ['正交基','用灰色横、竖线作原基。u=(cosθ,sinθ)，v 由 u 顺时针或逆时针转 90° 得到。两者均为单位向量，互相垂直。题设 θ=45°，v 由 u 顺时针转动。'],
    ['矩阵列','令 U 的两列依次为 u 和 v。新矩阵为 UᵀAU。第一列是 Au 在新基中的坐标，即 (u·Au, v·Au)，第二列同理。'],
    ['读箭头','空心点是所选单位基矢的端点，红箭头是算符作用后的向量。虚线把端点投到新基上，投影可以是负数。改变基矢顺序或方向都会改变分量的写法。'],
    ['探头也换基','取实归一化态 ψ=(cosβ,sinβ)，同一个探头探测原来的横轴分量，投影算符 P=diag(1,0)。新坐标 ψ′=Uᵀψ、P′=UᵀPU。同步计算 ψ′ᵀP′ψ′ 等于 cos²β。'],
    ['只换态的错例','只换态却把旧投影矩阵原样拿来，会算成沿 u 的投影概率。两个投影不同，即使某个试态恰好读数相同也不能认为写法总是正确。']
   ],
   limit:'二维实向量演示，量取无量纲。红箭头只画向量，不表示粒子运动。复正交归一基中应以共轭转置 U† 代替这里的转置 Uᵀ。探头模式用固定的投影算符 P。',
   refs:[...refs('BASE','AMP'),src.hermitian],bg,ink,accent:cU,
   initial:initial(),
   controls:[
     choice('mode','任务',[[0,'构造矩阵'],[1,'同一探头']]),
     choice('op','算符 A 的作用',mapNames.map((v,i)=>[i,v]),columns),
     choice('col','选中列',[[0,'第一列 Au'],[1,'第二列 Av']],columns),
     range('theta','第一基矢方向 θ',0,90,1,0,'°'),
     choice('orient','由 u 转到 v',[[-1,'顺时针 90°'],[1,'逆时针 90°']]),
     range('beta','原基中的态方向 β',0,90,1,0,'°',measure)
   ],
   presets:[preset('题设第一列',initial()),preset('题设第二列',initial(45,-1,1)),preset('原来的基',initial(0,1)),
      preset('恒等映射',initial(30,-1,0,2)),preset('探头也换基',initial(45,-1,0,0,1))],
   pointer(s,{x,y,narrow:n,phase}){
     if(phase==='up')return;
     const g=geo(n),dx=x-g.x,dy=g.y-y;
     if(dx<-.2*g.k||dy<-.2*g.k||Math.hypot(dx,dy)<.25*g.k||Math.hypot(dx,dy)>2.55*g.k)return;
     s.theta=Math.round(clip(Math.atan2(dy,dx)*180/PI,0,90))
   },
   draw(a,s,{narrow:n,w}){
      const {text,ti,tr,fig,mt,line,dot}=a,r=solve(s),z=n?21:23;
      const col=columns(s),m=col?'A':'P',arrow=col?(s.col?'Av':'Au'):'ψ';
      text(col?'A(x, y) = '+mapNames[s.op]:'探头固定在原横轴',n?20:35,n?29:40,n?23:26,ink,600);
      tr('θ = '+s.theta+'°',n?537:436,n?29:40,n?22:25,cU,600);
      if(!n)line(474,28,474,455,grid,1.5);
      board(a,s,r,n);label(a,n,r);
      if(n){
        dot(348,270,5,out);text('红箭头  '+arrow,364,270,20,out,600);
        line(23,320,537,320,grid,1.7)
      }else{
        text('新基下的 '+m,524,44,25,ink,600);
        tr('Uᵀ'+m+'U',916,44,25,faint,500);
        dot(132,465,5,out);text('红箭头  '+arrow,147,465,21,out,600);
        if(col)text('空心点  '+(s.col?'v':'u'),297,465,21,s.col?cV:cU,600);
        else text('β = '+s.beta+'°',297,465,21,faint,600)
      }
      if(n)ti('新基下的 '+m,149,350,22,ink,600);
      const xx=n?151:716,yy=n?432:173;
      const colors=[cU,cV,cU,cV].map((v,i)=>!col?ink:s.col===i%2?v:faint);
      matrix(a,xx,yy,n?254:385,n?119:166,r.mat.map(z=>short(z,3)),colors,ink,n?25:34,col?s.col:-1);
      const row=(title,value,y,color=ink)=>{
         if(n){ti(title,416,y-17,20,faint,500,213);mt(value,416,y+17,23,color,'center',218,600)}
         else{text(title,523,y,21,faint,500);mt(value,910,y,26,color,'right',236,600)}
      };
      if(col){
         row(arrow+' 的原坐标',vec(r.world),n?383:342,out);
         row(arrow+' 的新坐标',vec(r.novel),n?463:408,s.col?cV:cU)
      }else{
         row('原态坐标  ψ',vec(r.psi),n?383:342,out);
         row('新态坐标  ψ′',vec(r.psiNew),n?463:408,cU)
      }
      const foot=n?528:499;
      line(21,foot,w-21,foot,grid,1.7);
      if(col){
         if(n){
            ti('高亮列依次写入沿 u 和 v 的有向投影',280,552,20,faint,500);
            ti((s.col?'第二列  ':'第一列  ')+vec(r.novel),280,592,26,s.col?cV:cU,600,518)
         }else{
            text('u  =  '+vec(r.u),35,530,z,cU,600,'left',308);
            text('v  =  '+vec(r.v),357,530,z,cV,600,'left',295);
            tr(s.col?'高亮第二列':'高亮第一列',919,530,z,ink,600)
         }
      }else{
         ti('同步换基  '+pct(r.changedProb,2),n?147:239,n?563:528,n?21:24,cU,600,n?245:408);
         ti('只换态  '+pct(r.wrong,2),n?416:708,n?563:528,n?21:24,out,600,n?237:380);
         if(n)ti('两边都用原态角 β = '+s.beta+'°',280,599,20,faint,500)
      }
   },
   read(s){
      const r=solve(s),col=columns(s),j=s.col?'第二列':'第一列',u=s.col?'Av':'Au';
      const table=[['行','第一列','第二列'],['u',short(r.mat[0],5),short(r.mat[1],5)],['v',short(r.mat[2],5),short(r.mat[3],5)]];
      if(col)return {stats:[['选中的输入',s.col?'v':'u'],['沿 u 投影',short(r.novel[0],4)],['沿 v 投影',short(r.novel[1],4)]],
         status:'把 '+u+' 的原坐标 '+vec(r.world)+' 改写成新坐标 '+vec(r.novel)+'，这就是矩阵的'+j+'。',
         note:'在灰色网格的右上区域拖动以改变 u 的方向。v 随之转动，灰色横、竖线代表原来的两个坐标方向。',extra:table};
      return {stats:[['原探头概率',pct(r.oldProb,2)],['同步换基',pct(r.changedProb,2)],['只换态',pct(r.wrong,2)]],
         status:Math.abs(r.wrong-r.oldProb)<1e-9?'这次两种算法恰好相符。再改变基矢方向 θ，保持试态和实际探头不动。':'只换态得到的是沿新基矢 u 的投影概率。对原来的探头，必须同时变换投影算符。',
         note:'表中是新基下的投影矩阵 P′。它和新态一起计算时，原横轴探头的概率不会因换基而改变。',extra:table}
   },
   snapshot(s){
     const r=solve(s),col=columns(s);
     return {'任务':col?'构造矩阵':'同一探头','算符':col?mapNames[s.op]:'原横轴投影','θ (度)':s.theta,'由 u 到 v (度)':90*s.orient,
       'u':vec(r.u),'v':vec(r.v),'列号':col?s.col+1:'','β (度)':col?'':s.beta,'原坐标':vec(r.world),'新坐标':vec(r.novel),
       '新矩阵 11':r.mat[0],'新矩阵 12':r.mat[1],'新矩阵 21':r.mat[2],'新矩阵 22':r.mat[3],
       '原探头概率':col?'':r.oldProb,'同步换基概率':col?'':r.changedProb,'只换态概率':col?'':r.wrong}
   }
 })
}


// X9. A normalized column is fed into a unitary 50/50 analyzer.
// Keeping an orthogonal record removes the cross term from port probabilities.
{
 const bg='#f4f1ed',ink='#1f3449',dim='#536978',blue='#126486',copper='#a34a1f',violet='#59458d',rule='#bbc7cd';
 const init=(delta=180,mark=0,p=50,flip=0,port=0)=>({delta,mark,p,flip,port});
 const colors=[blue,copper];
 function evaluate(s){
   const p=s.p/100,t=s.delta*PI/180,h=Math.SQRT1_2;
   const input=[Z(Math.sqrt(p)),Z(Math.sqrt(1-p))].map(v=>s.flip?neg(v):v);
   const first=Z(h),second=Z(h*Math.cos(t),h*Math.sin(t));
   const rows=[[first,second],[first,neg(second)]];
   const both=rows.map(row=>{
     const z=row.map((q,j)=>mul(q,input[j])),part=z.map(norm2);
     const total=add(...z),sum=part[0]+part[1];
     const raw=s.mark?sum:norm2(total),probability=raw>1-1e-12?1:clip(clean(raw));
     return {z,part,total,probability,interference:s.mark?0:clean(probability-sum)}
   });
   return {input,a:rows[s.port],ports:both.map(p=>p.probability),...both[s.port]}
 }
 const config=n=>n?{cx:152,cy:401,scale:99}:{cx:717,cy:247,scale:142};
 const port=s=>s.port?'出口二':'出口一';
 function network(a,s,r,n){
   const {line,arrow,dot,ti,mt,round,fig}=a;
   const x=n?40:54,X=n?518:426,y=n?151:231,d=n?59:90,m=(x+X)/2;
   const z=n?20:23;
   for(let j=0;j<2;j++){
      const cy=y+(j?d:-d),c=colors[j],size=n?17:20;
      let slope=Math.atan2(cy-y,m-x),u=Math.cos(slope),v=Math.sin(slope);
      const active=norm2(r.input[j])>0;
      const fill=active?c:'#87939a';
      arrow(x+7*u,y+7*v,m-(size+4)*u,cy-(size+4)*v,fill,active?2+4*Math.abs(r.input[j][0]):1.8,12,false,active?null:[5,7]);
      arrow(m+(size+4)*u,cy-(size+4)*v,X-9*u,y+9*v,fill,active?3:1.8,11,false,active?null:[5,7]);
      dot(m,cy,size,fill);fig(j+1,m,cy,n?21:23,'#ffffff');
      if(s.mark){
         const xx=m+6,yy=cy+(j?-35:28);
         round(xx-19,yy-8,38,16,4,'#fffdf8',fill,1.9);
         for(let k=0;k<=j;k++)line(xx-7+k*14,yy-4,xx-7+k*14,yy+4,fill,3)
      }
      const labY=cy+(j?10:-10);
      mt(form(r.input[j],3),n?112:96,labY,n?23:25,c,'center',n?142:128,600);
      mt(form(r.a[j],3),n?440:374,labY,n?23:25,c,'center',n?149:163,600);
   }
   dot(x,y,8,ink);dot(X,y,9,violet);
   ti('入射',x+4,y+(n?32:38),z,ink,500);
   ti(port(s),X-(n?7:2),y+(n?32:38),z,violet,600);
   if(n)ti(s.mark?'留有记录':'不作记录',m,y,20,ink,500);
   else{
     ti(s.mark?'留有记录':'不作记录',m,y,z,ink,600);
     ti('中间态',m,87,20,dim,500)
   }
 }
 function headToTail(a,s,r,n){
   const {cx,cy,scale:k}=config(n),{line,arrow,ti,dot,oval,fig}=a;
   const point=z=>[cx+z[0]*k,cy-z[1]*k],x1=point(r.z[0]),x2=point(r.total);
   oval(cx,cy,k,k,null,'#92a1af',1.4);
   for(const d of [-.5,.5]){
     line(cx+d*k,cy-.866*k,cx+d*k,cy+.866*k,'#d4d8d9',1.2,[3,5]);
     line(cx-.866*k,cy+d*k,cx+.866*k,cy+d*k,'#d4d8d9',1.2,[3,5]);
   }
   arrow(cx-k-10,cy,cx+k+12,cy,'#778997',1.6,8);
   arrow(cx,cy+k+5,cx,cy-k-10,'#778997',1.6,8);
   ti('实',cx+k+26,cy,20,dim,500);
   ti('虚',cx+24,cy-k-7,20,dim,500);
   if(norm2(r.total)>1e-14)line(cx,cy,...x2,alpha(violet,.29),10);
   if(norm2(r.z[0])>1e-14)arrow(cx,cy,...x1,blue,5.8,14);
   if(norm2(r.z[1])>1e-14){
     const dx=x2[0]-x1[0],dy=x2[1]-x1[1],len=Math.hypot(dx,dy);
     line(...x1,...x2,copper,3.7,[7,4]);
     if(len>18){
       const u=len>35?1-12/len:.57;
       arrow(...x1,x1[0]+u*dx,x1[1]+u*dy,copper,3.6,12,false,[7,4]);
     }
   }
   dot(...x1,4.7,blue,bg,1.2);
   dot(cx,cy,4,ink);
   dot(...x2,7.5,bg,violet,3.1);
   if(!n)ti('圆半径为 1，空心点为合成终点',cx,440,20,dim,500);
 }
 function records(a,s,r,n){
   const {text,tr,ti,fig,line,round}=a;
   const top=n?305:145,x=n?25:544,W=n?247:345,span=n?101:122;
   for(let j=0;j<2;j++){
     const yy=top+span*j,v=r.part[j];
     text('记录 '+(j+1),x,yy,n?20:23,colors[j],600);
     tr(pct(v,2),x+W,yy,n?22:25,colors[j],600);
     round(x,yy+22,W,22,6,'#d9deda');
     if(v>0)round(x,yy+22,W*v,22,6,colors[j]);
     fig('0',x,yy+65,20,dim,'left');
     fig('1',x+W,yy+65,20,dim,'right')
   }
   if(!n)ti('记录互斥，两项概率相加',715,406,22,dim,500);
 }
 function products(a,s,r,n){
   const {text,tr,ti,mt,dot,line}=a;
   if(!n){
      text('经 1',44,397,21,blue,600);mt(form(r.z[0],3),206,397,25,blue,'right',119,600);
      text('经 2',245,397,21,copper,600);mt(form(r.z[1],3),455,397,25,copper,'right',148,600);
      ti(s.mark?'两份记录不形成同一振幅':'合成振幅  '+form(r.total,3),247,446,23,violet,600,410)
   }else{
      for(let j=0;j<3;j++){
         const y=309+76*j,c=j===2?violet:colors[j];
         ti(j===2?s.mark?'两项概率之和':'合成振幅':'经 '+(j+1)+' 的振幅',421,y,20,c,600,218);
         mt(j===2?(s.mark?pct(r.probability,2):form(r.total,3)):form(r.z[j],3),421,y+32,26,c,'center',214,600)
      }
   }
 }
 bindLab({
   code:'X9',sec:'5.2',anchor:'5.2.3',targets:['5.2.3','5.2.9','5.4.3'],
   title:'两步运算，中途记录会怎样',short:'两步振幅相加',kind:'相干对照',
   intro:'顺着两条线，分别把第一步和第二步的振幅相乘。用相位差控制第二条路线，再比较保留或不保留路径记录的两种结果。',
   question:'为什么经过两条中间路线都可能到达出口一，但在同一次相干计算中，这个出口的概率却能降到零？',
   steps:['选“正负相消”，核对两条途径各自的乘积和出口一概率。','改选“中途记录”，保持原有的相位和分配不变。两出口读数会怎样？','选“相差 h/3”，先给整个初态乘 −1，再只改第二路的相位。比较两次概率变化。'],
   transfer:'把第一步分配改成 80% 和 20%。两路相差 180°，不作中间记录，此时出口一能否完全变暗？',
   answer:'不能。两项振幅的大小分别为 √0.4 和 √0.1，方向相反却长度不同，合成后概率为 0.10。完全相消还要求两项等幅。',
   theory:[
     ['先后两步','第一步 B 把初态送到两个正交中间态，分量为 b₁=√p、b₂=√(1−p)。两项可同时乘 −1。p 表示若测量中间态，得到第一路的概率。'],
     ['出口系数','第二步 A 的第一行为 (1, exp(iδ))/√2，第二行为 (1, −exp(iδ))/√2。图上右半段标出所选出口的这一行系数，δ 是出口一的相对相位。'],
     ['相干相加','通往出口 j 的第 k 项是 zₖ=Aⱼₖbₖ。没有可区分的路径记录时，两项先相加再取模平方。两出口概率依次为 1/2 ± √[p(1−p)] cosδ。'],
     ['记录中间态','若两路留下相互正交、可完全区分的记录，且不再读取记录来筛选，出口概率为 |z₁|²+|z₂|²。这个对称分析器下两出口各占一半。'],
     ['相位来源','若只考虑作用量差，则 δ=ΔS/ℏ。取 ΔS=h/3 得 δ=120°。整体符号反转会让两项同时反向，不改变同一出口的概率。']
   ],
   limit:'两态理想模型。选择不同出口只是改看 A 的另一行，图中折线表示运算途径。相干图以振幅为单位，留有记录时改画互斥事件的概率。未模拟连续空间中的整条电子轨迹。',
   refs:[src.sum,src.observe,...refs('AMP','PATH')],bg,ink,accent:violet,
   initial:init(),
   controls:[
     choice('mark','中途记录',[[0,'不作记录'],[1,'记录路径']]),
     choice('port','观察出口',[[0,'出口一'],[1,'出口二']]),
     range('delta','第二路相位 δ',0,360,5,0,'°'),
     range('p','第一步分到第一路',0,100,1,0,'%'),
     choice('flip','初态整体因子',[[0,'乘 +1'],[1,'乘 −1']])],
   presets:[preset('正负相消',init()),preset('中途记录',init(180,1)),preset('相差 h/3',init(120)),
     preset('两路不等幅',init(180,0,80)),preset('同相叠加',init(0))],
   pointer(s,{x,y,narrow:n,phase}){
      if(s.mark||s.p===100||phase==='up')return;
      const {cx,cy,scale:k}=config(n),r=evaluate(s),dx=x-cx-r.z[0][0]*k,dy=cy-y;
      if(Math.hypot(x-cx,y-cy)>k*1.25||Math.hypot(dx,dy)<9)return;
      let q=Math.atan2(dy,dx)*180/PI-180*(s.port+s.flip);
      s.delta=Math.round(((q%360+360)%360)/5)*5
   },
   draw(a,s,{w,narrow:n}){
      const {text,ti,tr,line,round}=a,r=evaluate(s);
      text('第一步  B',n?43:37,n?33:44,n?21:23,ink,600);
      ti('第二步  A',n?421:371,n?33:44,n?21:23,ink,600);
      ti('δ = '+s.delta+'°',n?250:216,n?33:44,n?21:23,violet,600);
      if(!n){
         line(481,28,481,458,rule,1.5);
         ti(s.mark?'互斥记录的概率':'复平面上的振幅',710,44,24,ink,600);
      }else line(22,263,538,263,rule,1.6);
      network(a,s,r,n);
      if(s.mark)records(a,s,r,n);else headToTail(a,s,r,n);
      products(a,s,r,n);
      const left=n?20:40,W=w-left*2,Y=n?559:506;
      const j=r.ports[0],h=n?14:19;
      text('出口一  '+pct(j,2),left,Y-14,n?21:23,violet,600);
      tr('出口二  '+pct(r.ports[1],2),w-left,Y-14,n?21:23,ink,600);
      if(j>0)round(left,Y+11,W*j,h,2,violet);
      if(j<1)round(left+W*j,Y+11,W*(1-j),h,2,ink);
      if(j>0&&j<1)line(left+W*j,Y+9,left+W*j,Y+13+h,bg,2);
   },
   read(s){
      const r=evaluate(s),a=r.ports[0];
      const same=s.p===0||s.p===100;
      const status=s.mark?'记录保留了路径信息，两个互斥事件的概率相加。改变第二路的相位，再看两个出口。':
         same?'只有一条路线有非零振幅，不再有相对相位可以干涉。':
         r.probability<1e-10?'两条相干途径的振幅等长反向，所选出口的概率为零。保留路径记录再作对照。':
         r.interference<-.00001?'交叉项为负。两项振幅部分相消，所选出口的概率小于只加概率的结果。':
         r.interference>.00001?'交叉项为正。改变初态整体符号，两支振幅同时反向，所选出口的概率不变。':
         '此相位下交叉项恰为零。改变相位继续比较相干与记录两种设置。';
      const note=s.mark?'两个记录态互相正交。只统计目标出口，不按路径记录再作条件筛选。':
         '先沿每条路径相乘，再把两个乘积首尾相接。拖动复平面可改变第二项的方向。表中数值已舍入，计算保留全精度。';
      return {stats:[['出口一',pct(a,2)],['出口二',pct(r.ports[1],2)],['当前交叉项',sign(r.interference,3)]],
        status,note,
        extra:[['途径','第一步','第二步','两步乘积','乘积模方'],...[0,1].map(j=>['经 '+(j+1),form(r.input[j],3),form(r.a[j],3),form(r.z[j],3),fmt(r.part[j],3)])]}
   },
   snapshot(s){
      const r=evaluate(s),f=x=>+x.toFixed(10);
      return {'第一路比例 (%)':s.p,'相位 δ (度)':s.delta,'中途记录':s.mark?'保留':'不作记录','出口':port(s),'整体因子':s.flip?-1:1,
        '途径 1 实部':f(r.z[0][0]),'途径 1 虚部':f(r.z[0][1]),'途径 2 实部':f(r.z[1][0]),'途径 2 虚部':f(r.z[1][1]),
        '振幅和':s.mark?'分属不同记录态':form(r.total,6),'交叉项':f(r.interference),'出口一概率':f(r.ports[0]),'出口二概率':f(r.ports[1])}
   }
 })
}


})(globalThis.QM);

