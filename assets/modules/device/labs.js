(function(Q){
'use strict';
const D=Q.device,{model:M,palette:P,ref,fmt,sci,clip,mix,sq,seq,signed,range,choice,button,preset,pair}=D;
const fromTilt=s=>s.gap+(s.amp||0)*Math.sin(2*Math.PI*(s.time||0)/3.2);
Q.addLab({
 code:'T1',sec:'7.5',anchor:'7.5.3',targets:['7.5.1','7.5.2','7.5.3'],title:'把针尖抬高十皮米',short:'隧穿电流',kind:'调针实验',
 intro:'针尖没有碰到样品。把间隙从 500 pm 调大，读出每一步之后还剩多少电流。',question:'每次抬高同样的距离，电流减少的数值一样吗？',
 steps:['先记下参考值。连续三次点“后退 10 pm”，逐次记录。','比较相邻读数之差与相邻读数之比。切到对数轴再看曲线。','选“模拟隔振不良”，观察微小振动如何出现在电流读数中。'],
 transfer:'保持偏压、针尖与表面不变，间隙多出 0.10 nm，会剩下原来一半的电流吗？',
 answer:'0.10 nm 等于 100 pm。有效势垒取 4 eV 时，电流比为 exp(−2 × 10.246 × 0.10)，约 12.88%。参考电流为 50 pA 时，读数约 6.44 pA。距离影响按倍数累积。',
 theory:[['用相对变化预测','偏压、针尖和电子态固定。参考间隙 s₀ = 500 pm，约定电流幅值 I₀ = 50 pA。以 nm 代入相对位移 Δs，I/I₀ = exp(−2κΔs)。每一次增加相同间距，电流就乘以相同的因子。'],
 ['衰减常数','κ = √(2mₑΦ) / ℏ。先把有效势垒 Φ 从 eV 换算为 J，再把 κ 的单位从 m⁻¹ 换到 nm⁻¹。Φ = 4 eV 时，κ ≈ 10.246 nm⁻¹。对数坐标中，ln(I/I₀) 对 Δs 的斜率是 −2κ。'],
 ['为什么先标定','改动势垒时，这里在同一个参考间隙重新约定 50 pA，目的是比较衰减率。实际仪器的绝对电流还随偏压、针尖、样品和电子结构变化。'],
 ['去看真实图注','Croshaw 等图 1i 对硅表面使用 −1.8 V、50 pA 的恒流设定。Liu 等图 1a 在石墨上使用 178 mV、2.4 nA。二者的条件不同，不能合并标定本模型。']],
 limit:'有效矩形势垒、弱隧穿和小偏压近似。明暗及针尖位移为放大示意，振动为人为正弦输入。曲线给出的是模型读数。',
 refs:ref('stm','barrier','nist','si','graphite'),...P.probe,
 initial:{gap:0,phi:4,logarithmic:0,amp:0,time:0,running:false},
 controls:[
  range('gap','相对间隙变化',0,160,1,'pm'),button('后退 10 pm',s=>{s.gap=Math.min(160,s.gap+10);s.time=0;s.running=false;s.amp=0},{disabled:s=>s.gap>=160}),
  choice('logarithmic','电流坐标',[[0,'线性'],[1,'对数']]),
  range('phi','有效势垒',2,6,.1,'eV',1),range('amp','振动幅值',0,15,1,'pm')
 ],
 presets:[preset('参考位置',{gap:0,phi:4,amp:0,time:0,running:false,logarithmic:0}),preset('后退 0.10 nm',{gap:100,phi:4,amp:0,time:0,running:false}),preset('模拟隔振不良',{gap:20,phi:4,amp:10,time:0,running:true,logarithmic:0})],
 change(s,k){if(k==='amp'){s.time=0;s.running=s.amp>0}if(k==='running'&&s.running&&!s.amp)s.amp=10},
 tick(s,dt){if(!s.amp)s.amp=10;s.time+=dt},
 draw(g,s,e){const v={...s,delta:fromTilt(s)};pair(g,e,this,(...a)=>D.tipScene(...a,v),(...a)=>D.distanceChart(...a,v),.512)},
 read(s){const d=fromTilt(s),I=M.current(d,s.phi);
  return {stats:[['实际间隙',fmt(500+d,1)+' pm'],['电流幅值',fmt(I,2)+' pA'],['相对参考值',fmt(I*2,2)+'%']],
    status:s.amp?'正弦振动的中线在 '+fmt(500+s.gap,0)+' pm，振幅 '+s.amp+' pm。播放一周期用 3.2 秒，表示变化趋势。':'参考间隙 500 pm，参考电流 50 pA。每次后退 10 pm 再记录，或点播放观察振动。'}
 },
 snapshot(s){let d=fromTilt(s);return {'Δs (pm)':fmt(d,3),'Φ (eV)':s.phi,'振幅 (pm)':s.amp,'κ (1/nm)':fmt(M.kappa(s.phi),5),'I (pA)':fmt(M.current(d,s.phi),5),'I/I₀':fmt(M.current(d,s.phi)/50,6)}}
});
Q.addLab({
 code:'T2',sec:'7.5',anchor:'7.5.4',targets:['7.5.2','7.5.4'],title:'同一个亮点，两种表面',short:'两幅相同的扫描图',kind:'反演挑战',
 intro:'两块样品在同一偏压下扫描。沿中心线移动探针，比较同一位置的电流；切到恒流，看看反馈高度能否区分它们。',question:'只凭一张扫描图，能知道亮处一定是几何凸起吗？',
 steps:['选“同一亮点”，从中心移到边缘。两条曲线有哪里不同？','保持样品条件，改成恒流。先说纵轴表示什么，再看两条线。','揭开样品设置，检查两种成因。改变乙的电子因子再比较。'],
 transfer:'能否通过不断重复同一偏压、同一条件下的扫描，唯一确定几何高度？',
 answer:'重复能降低部分随机误差，但无法分开模型中恰好等效的两项。可以另寻有独立标定的几何信息，或在补充电子因子与偏压关系后做多偏压观测。仅更换恒高和恒流的显示方式仍不足够。',
 theory:[['恒高读电流','令 h 为几何高度，z 为针尖相对平面的位置，s = z − h 为实际间隙。小偏压下用 I = I₀ A exp[−2κ(z − h − s₀)]。这里把同一参考间隙下电子结构的相对贡献归入 A，κ ≈ 10.246 nm⁻¹。'],
 ['构造两个样品','甲取 A = 1，高度是一座钟形凸起 h = f ln 2/(2κ)，其中 f = exp[−(x² + y²)/(2σ²)]，σ = 0.48 nm。乙为平面，A = 2ᶠ。甲的中心高约 33.82 pm，乙中心的电子因子恰为 2。代回后，任意同一位置的恒高电流都相等。'],
 ['恒流读位置','让理想反馈把电流保持为 I₀。由同一关系反解得 Δz = h + ln A/(2κ)。若甲、乙的右端相同，反馈位移也完全相同。改变乙的峰值因子就能破坏这组等效。']],
 limit:'本例是有意构造的两种样品，未使用显微照片。固定偏压、针尖、4 eV 有效势垒和理想反馈，忽略横向卷积与反馈延迟。两图始终共用同一色标。',
 refs:ref('stm','si','graphite','barrier'),...P.probe,
 initial:{mode:0,pos:0,gain:2,reveal:false,running:false},
 controls:[choice('mode','扫描方式',[[0,'恒高 · 读电流'],[1,'恒流 · 读位移']]),
  range('pos','探针沿中心线的位置',-2,2,.01,'nm',2),button(s=>s.reveal?'回到两幅扫描图':'揭开样品设置',s=>{s.reveal=!s.reveal}),
  range('gain','乙中心的电子因子',1,3,.05,'倍',2,{show:s=>s.reveal})],
 presets:[preset('同一亮点',{pos:0,gain:2,reveal:false,mode:0,running:false}),preset('从边缘扫过',{pos:-2,running:true,reveal:false}),preset('打破重合',{gain:1.3,pos:0,reveal:true,running:false})],
 tick(s,dt){if(s.pos>=2)s.pos=-2;s.pos=Math.min(2,s.pos+dt*.52);if(s.pos>=2)s.running=false},
 change(s,k){if(k==='pos')s.running=false},
 draw(g,s,e){pair(g,e,this,(...a)=>(s.reveal?D.cause:D.twin)(...a,s),(...a)=>D.twinPlot(...a,s),.513)},
 read(s){
  const a=M.scan(s.pos,0,'height',2),b=M.scan(s.pos,0,'flat',s.gain),val=o=>fmt(s.mode?o.z:o.I,2)+(s.mode?' pm':' pA');
  return{stats:[['甲 · '+(s.mode?'反馈位移':'电流'),val(a)],['乙 · '+(s.mode?'反馈位移':'电流'),val(b)],['扫描位置',fmt(s.pos,2)+' nm']],
  status:s.reveal?'甲的几何凸起在中心达到 33.82 pm，乙表面平坦。试着调整乙中心的电子因子，让两条曲线重新重合。':(s.mode?'电流固定为 50 pA，亮度表示相对位移，色标 0 至 55 pm。':'针尖保持参考高度，亮度表示电流幅值，色标 50 至 150 pA。')+'圆点标出中心线上的同一位置。'}
 },
 snapshot(s){let a=M.scan(s.pos,0,'height',2),b=M.scan(s.pos,0,'flat',s.gain);return {'方式':s.mode?'恒流':'恒高','位置 (nm)':fmt(s.pos,3),'乙峰值倍数':s.gain,'甲读数':fmt(s.mode?a.z:a.I,4),'乙读数':fmt(s.mode?b.z:b.I,4),'读数单位':s.mode?'pm':'pA'}}
});
Q.addLab({
 code:'T3',sec:'7.5',anchor:'7.5.3',targets:['5.3.4','7.5.3'],title:'势垒里衰减，另一边还有波吗',short:'矩形势垒散射',kind:'波动计算',
 intro:'让一束单能电子从左入射。改变势垒宽度，比较入射区的干涉、势垒内的衰减和右侧透射通量。',question:'电子能量低于势垒高度时，透射率一定是零吗？',
 steps:['选“势垒下方”。缩小宽度，观察右方相对密度及透射率。','把入射能量调到恰好 4 eV，观察透射率是否连续。','选“势垒上方”，扫过几个能量值。检查反射与透射通量之和。'],
 transfer:'如果入射能量略高于势垒高度，所有电子就一定能透过吗？',
 answer:'一般仍有反射。两侧界面让传播的波发生多次干涉，内部波数 q 满足 qL = nπ（正整数 n）时，理想矩形势垒会出现完全透射。',
 theory:[['匹配两端','势垒外势能为零，0 到 L 之间为 V₀ = 4 eV。令 k = √(2mE)/ℏ、κ = √[2m(V₀ − E)]/ℏ。在两端连续匹配定态波函数及其一阶导数，把左侧入射振幅定为 1。'],
 ['低于势垒','E < V₀ 时，T = [1 + V₀² sinh²(κL) / {4E(V₀ − E)}]⁻¹。很厚的势垒中，透射率主要按 exp(−2κL) 衰减。'],
 ['等高与高于势垒','E = V₀ 时取极限 T = [1 + (kL/2)²]⁻¹。E > V₀ 时把上一式中的 sinh(κL) 改成 sin(qL)，分母中的 V₀ − E 改成 E − V₀，q = √[2m(E − V₀)]/ℏ。'],
 ['怎样看左图','入射区有反射干涉。共振附近势垒内的密度还可能更高，纵轴随之扩展。局部密度与透射通量是不同物理量。改变时间，定态的复振幅整体转相，模平方不变。']],
 limit:'一维、等质量、零吸收的定常平面波。实部是相位慢放示意。此处的透射率不直接等于 STM 电流，也不是有限波包的整体透射概率。',
 refs:ref('barrier','nist'),...P.probe,
 initial:{energy:2,width:.24,view:0,time:0,running:false},
 controls:[range('energy','入射能量',.2,8,.05,'eV',2),range('width','势垒宽度',.04,1.2,.01,'nm',2),choice('view','左图',[[0,'相对密度'],[1,'波函数实部']])],
 presets:[preset('势垒下方',{energy:2,width:.24}),preset('能量等高',{energy:4,width:.24}),preset('势垒上方',{energy:5.5,width:.34}),preset('接近透射共振',{energy:4.25,width:1.20,view:0,running:false})],
 change(s,k){if(k==='view'&&!s.view){s.running=false;s.time=0}if(k==='running'&&s.running)s.view=1},tick(s,dt){s.view=1;s.time+=dt},
 draw(g,s,e){pair(g,e,this,(...a)=>D.psiPanel(...a,s),(...a)=>D.transPanel(...a,s),.54)},
 read(s){const b=D.barrier(s.energy,s.width);const pc=v=>v<1e-6?sci(100*v,2)+'%':fmt(100*v,4)+'%';return {stats:[['透射率',pc(b.T)],['反射率',pc(b.R)],['势垒宽度',fmt(s.width,2)+' nm']],status:'左图底色标出势垒，右图竖虚线为 4 eV。'+(s.view?'实部随相位摆动。切回相对密度观察不随时间改变的分布。':'播放可看波函数实部变化。密度以入射波的密度为 1。')}},
 snapshot(s){const b=D.barrier(s.energy,s.width);return{'能量 (eV)':s.energy,'宽度 (nm)':s.width,'透射率':b.T,'反射率':b.R,'和':b.T+b.R}}
});
})(globalThis.QM);


(function(Q){
'use strict';
const D=Q.device,{model:M,palette:P,ref,fmt,sci,clip,mix,sq,seq,signed,range,choice,button,preset,pair}=D;
const onward=(name,rhs,ratio=.5)=>function(g,s,e){pair(g,e,this,(...a)=>D[name](...a,s),(...a)=>D[rhs](...a,s),ratio)};
const tick=(s,dt)=>s.time+=dt;
Q.addLab({
 code:'C1',sec:'7.2',anchor:'7.2.1',targets:['7.2.1','7.2.2'],title:'一根游标，为什么读出两个能量',short:'双能带读图',kind:'能带计算',
 intro:'用两个格点组成一个晶胞，周期性重复。移动波矢游标或点按曲线，切换上下带，再试着让区边界的带隙关闭。',question:'同一个波矢就能确定一个电子的能量吗？',
 steps:['在区中心点选两条能带，记下同一个横坐标的两次读数。','选“区边界”，把胞间跃迁参数调到 1.00 eV，看两条线何时接触。','只把胞间参数减小 0.20 eV，重新量上、下两支之差。'],
 transfer:'把 t₂ 从 0.8 eV 调到 1.2 eV，区边界的带隙会变大吗？',
 answer:'不会。在这里，两种情况的 |t₁ − t₂| 都等于 0.2 eV，带隙都是 0.4 eV。带隙相同不代表两套参数对应的波函数也相同。',
 theory:[['每个波矢对一组能量','令一个晶胞含 A、B 两个位置，各保留一个轨道。只计正的相邻跃迁参数 t₁、t₂，格点在位能相同并取作能量零点。每个波矢的 2 × 2 哈密顿矩阵给出两个本征能量。'],
 ['读出分支','E±(k) = ±√[t₁² + t₂² + 2t₁t₂ cos(ka)]。a 为晶胞周期，横坐标 ka/π 由 −1 到 1。区边界两支相差 2|t₁ − t₂|。'],
 ['从图到器件','这是一维模型。比较导电性还需要考虑能带占据、温度、可用态与散射等。图中的线宽表示跃迁参数大小，不是直接测得的键长。']],
 limit:'一维双格点紧束缚教学模型。图示带隙并非真实硅材料或具体芯片参数。',refs:ref('band'),...P.band,
 initial:{t:.8,x:0,branch:-1},
 controls:[range('x','波矢 ka / π',-1,1,.01,'',2),choice('branch','选择能带',[[-1,'下带'],[1,'上带']]),range('t','胞间跃迁 t₂',.4,1.4,.02,'eV',2)],
 presets:[preset('区中心',{x:0}),preset('区边界',{x:1}),preset('两种键相同',{x:1,t:1}),preset('打开带隙',{x:1,t:.8})],
 pointer(s,e){
  const margin=17, gap=29,L=e.narrow?margin:margin+(e.w-2*margin-gap)*.474+gap,top=e.narrow?e.h/2+gap/2:margin;
  const w=e.w-L-margin, h=e.h-top-margin;
  if(e.x<L+27||e.y<top+36||e.y>top+h-44)return;
  s.x=+clip(2*(e.x-L-42)/(w-69)-1,-1,1).toFixed(2);
  const centre=top+((h>320?70:53)+h-65)/2;s.branch=e.y<centre?1:-1
 },
 draw:onward('chain','bands',.474),
 read(s){const o=M.band(s.t,s.x);return {stats:[['ka / π',signed(s.x)],['所选'+(s.branch===1?'上带':'下带'),signed(o.E*s.branch)+' eV'],['带隙',fmt(o.gap)+' eV']],status:'固定 t₁ = 1.00 eV。该处两支相差 '+fmt(2*o.E)+' eV。带隙取整个区间中两支的最小间隔。'}},
 snapshot(s){const b=M.band(s.t,s.x);return{'ka/π':s.x,'t₁ (eV)':1,'t₂ (eV)':s.t,'能带':s.branch>0?'上':'下','能量 (eV)':fmt(s.branch*b.E,5),'带隙 (eV)':fmt(b.gap,4)}}
});
Q.addLab({
 code:'C2',sec:'7.2',anchor:'7.2.2',targets:['7.2.2','7.2.3','7.3.2'],title:'栅极不接触沟道，电流怎么变',short:'场效应开关',kind:'器件剖面',
 intro:'栅极与半导体之间隔着绝缘层。先固定漏源电压，升高栅源电压。再保持栅压，看看减小漏源电压会怎样。',question:'沟道形成以后，漏极电流就一定不为零吗？',
 steps:['将栅源电压由 0.30 V 调到 1.60 V，找出开始强反型的门槛。','把漏源电压降到零。比较导电通路与实际电流。','恢复漏源电压，点播放观察电子运动，辨别常规电流方向。'],
 transfer:'理想静态栅电流为零，能推出这只器件每次开关都不耗能吗？',
 answer:'不能。给栅电容充电、放电需要转移电荷。实际器件还会有泄漏、寄生电容和通路导通损耗。',
 theory:[['谁在控制','增强型 n 沟道场效应管的栅极通过电场影响 p 型表面。栅源电压超过阈值后，表面聚集电子，形成连接源漏的反型沟道。电子从源向漏，常规漏极电流相反。'],
 ['计算电流','令 u = max(0, VGS − VT)，v = min(u, VDS)。近似 ID = β(uv − v²/2)，取 VT = 0.60 V，β = 2.0 mA/V²。VDS 小于 u 对应线性区，大于或等于 u 时进入饱和区。'],
 ['夹断怎样理解','漏端反型电荷趋近于零时，载流子仍可被强电场带过末端，饱和电流不表示电流归零。']],
 limit:'长沟道、源体同电势、静态平方律，忽略亚阈值、温漂、短沟道和沟道长度调制。剖面与电子运动为示意。',refs:ref('mos','pn'),...P.silicon,
 initial:{vg:1.1,vd:.40,time:0,running:false},
 controls:[range('vg','栅源电压',0,2,.05,'V',2),range('vd','漏源电压',0,1.5,.05,'V',2)],
 presets:[preset('截止',{vg:.3,vd:.4}),preset('刚到阈值',{vg:.6,vd:.4}),preset('打开沟道',{vg:1.6,vd:.4}),preset('有沟道，零压差',{vg:1.6,vd:0})],
 tick,draw:onward('crossMos','gateCurve',.51),
 read(s){let q=M.mos(s.vg,s.vd);return{stats:[['工作区',q.state],['漏极电流',fmt(q.I,3)+' mA'],['阈值电压','0.60 V']],status:s.vd===0&&q.over>0?'有反型沟道，但源漏两端没有电势差，漏极电流为零。':q.I>0?'下方的薄层表示反型沟道。播放观察源端到漏端的电子漂移，速度不作标定。':'当前没有强反型沟道。试着把栅源电压升到阈值以上。'}},
 snapshot(s){let t=M.mos(s.vg,s.vd);return{'VGS (V)':s.vg,'VDS (V)':s.vd,'VT (V)':.6,'区域':t.state,'ID (mA)':fmt(t.I,5)}}
});
Q.addLab({
 code:'C3',sec:'7.2',anchor:'7.2.2',targets:['7.2.2','2.1.2'],title:'输入换向，负载怎么接到直流',short:'桥式整流',kind:'追踪电路',
 intro:'固定负载的上下端，依次点到两个半周期的峰值。沿高亮支路走一圈，看输入电压和负载电压怎样对应。',question:'输入从正变负时，负载中的常规电流也会换向吗？',
 steps:['选“正峰”，找出由 A 端到负载的通路。','选“负峰”，沿亮起的另一对二极管观察电阻上端极性。','切换到实际压降的简化模型，在过零点附近缓慢调节相位。'],
 transfer:'把峰值改成 1.0 V，每只管的正向压降按 0.7 V 估计，电阻还能得到电压吗？',
 answer:'在恒压降近似中，导通通路串联两只管，须超过 1.4 V，峰值 1.0 V 时整个周期都达不到。实际二极管的转折是连续的。',
 theory:[['沿导通支路读图','输入 uAB = Um sin θ。正半周由 A 经上方二极管、负载、下方二极管到 B，负半周由 B 出发返回 A。负载上端极性保持不变。'],
 ['负载端','理想桥 uR = |uAB|。若按每管 VF 的模型估计，则 uR = max(|uAB| − 2VF, 0)。每个输入周期出现两个正向波峰，输出仍有脉动。']],
 limit:'理想或恒压降二极管、纯电阻负载、无滤波。显示常规电流方向，彩色点只标示导通路径，不表示单电子。',refs:ref('bridge','pn'),...P.silicon,
 initial:{angle:90,peak:8,drop:0,time:0,running:false},
 controls:[range('angle','输入相位',0,360,1,'°'),range('peak','正弦峰值',1,10,.5,'V',1),choice('drop','每只管的固定压降',[[0,'理想管'],[.7,'0.7 V']])],
 presets:[preset('正峰',{angle:90,running:false}),preset('负峰',{angle:270,running:false}),preset('过零附近',{angle:5,drop:.7,running:false})],
 tick(s,dt){s.angle=(s.angle+dt*52)%360;s.time+=dt},change(s,k){if(k==='angle')s.running=false},
 draw:onward('bridge','bridgeTrace',.52),
 read(s){const z=M.bridge(s.angle,s.peak,s.drop);return {stats:[['输入电压',signed(z.vi)+' V'],['负载电压',fmt(z.vo)+' V'],['导通管数',z.vo?2:0]],status:z.vo?'高亮显示导通回路。负载电压的正方向始终取上端相对下端。':'当前输入幅值不超过两只二极管的总压降。'}},
 snapshot(s){const z=M.bridge(s.angle,s.peak,s.drop);return {'相位 (°)':fmt(s.angle,2),'峰值 (V)':s.peak,'每管压降 (V)':s.drop,'输入 (V)':fmt(z.vi,4),'负载 (V)':fmt(z.vo,4)}}
});
Q.addLab({
 code:'C4',sec:'7.2',anchor:'7.2.2',targets:['7.2.2','4.2.4'],title:'灯丝与电流表之间发生了什么',short:'热电子管',kind:'器件对照',
 intro:'先加热阴极，再反转阳极的相对电势。把电子逸出和电子被收集分成两步看。',question:'灯丝一直亮着，电流表就一定明显偏转吗？',
 steps:['选“冷阴极”，先看粒子来源。','加热后把阳极接到较高电势，播放电子流向。','保持温度，切为足够负的阳极，观察大部分电子折返。'],
 transfer:'同样是偏压收集电子，金属光电管和真空热电子管的电子分别怎样获得逸出能量？',
 answer:'光电管依靠光子的能量产生光致发射。这里的热阴极由加热提高电子能量，使一部分电子逸出。能否到达另一极还需要看电场和初速度。',
 theory:[['发射与收集','加热使部分电子有足够能量离开阴极。阳极电势较高，电子的受力方向指向阳极；足够低的电势会让许多电子返回。'],
 ['读表边界','在真实真空管中，电流还受到阴极表面、温度、空间电荷和几何限制。表针只比较接近零和明显偏转，不是伏安特性曲线。']],
 limit:'本课的器件引入案例。运动为一维定性示意，只展示热发射与电场收集，非真空管性能测试。',refs:ref('vacuum'),...P.tube,
 initial:{hot:1,polarity:1,time:0,running:false},
 controls:[choice('hot','加热状态',[[0,'未加热'],[1,'热阴极']]),choice('polarity','阳极相对阴极',[[1,'较高电势'],[0,'足够低的电势']])],
 presets:[preset('冷阴极',{hot:0,polarity:1}),preset('发射并收集',{hot:1,polarity:1}),preset('只让电子逸出',{hot:1,polarity:0})],tick,
 draw:onward('tube','tubeRead',.54),
 read(s){return {stats:[['热电子供应',s.hot?'有':'极少'],['阳极作用',s.polarity?'吸引':'排斥'],['电流指示',s.hot&&s.polarity?'明显':'近零']],status:'箭头表示电子运动。热阴极发射与阳极收集分别控制，冷电极的逆向发射忽略。'}},
 snapshot(s){return{'加热':s.hot?'是':'否','阳极相对电势':s.polarity?'高':'负且足够低','指示':s.hot&&s.polarity?'明显偏转':'接近零'}}
});
Q.addLab({
 code:'C5',sec:'7.2',anchor:'7.2.2',targets:['7.2.1','7.2.2'],title:'结里有电场，为什么净电流为零',short:'PN 结的平衡',kind:'方向辨析',
 intro:'观察结区的固定电荷和内建电场。电子的扩散和漂移都在进行，比较外加偏压变化前后的净效应。',question:'不接电源时，半导体两侧的载流子就不运动了吗？',
 steps:['选“热平衡”，看内建场的方向和电子漂移的方向。','正向偏压使势垒降低。观察电子扩散与净电流。','把电压调到同样大小的反向值，比较电流大小。'],
 transfer:'平衡时电子的两种电流抵消了，空穴电流还要不要另算？',
 answer:'需要。热平衡时电子的漂移和扩散电流相互抵消，空穴各自的两项也抵消。没有净电流，微观运动仍存在。',
 theory:[['耗尽层','左侧 P 区以空穴为多数载流子，右侧 N 区以电子为主。载流子互相扩散后，结区留下固定的负受主离子和正施主离子，内建场从 N 区指向 P 区。实心点表示电子，空圈为空穴。'],
 ['方向与总量','电子扩散方向由 N 向 P，电子漂移方向与内建场相反。图中箭头表示电子运动，电子所对应的常规电流方向反过来。'],
 ['理想结读数','外加电压 V 取 P 端减 N 端。取 T = 300 K，热电压 kT/e ≈ 25.85 mV，理想因子为 1。示意总电流 I/Is = exp(eV/kT) − 1，Is 为反向饱和电流。']],
 limit:'简化突变结、无光照、低注入、未击穿。耗尽层宽度和箭长只示趋势，不是定量空间电荷解。',refs:ref('pn','diode','nist'),...P.silicon,
 initial:{bias:0,time:0,running:false},controls:[range('bias','P 端相对 N 端',-.12,.12,.005,'V',3)],
 presets:[preset('热平衡',{bias:0}),preset('正向 0.10 V',{bias:.1}),preset('反向 0.10 V',{bias:-.1})],tick,
 draw:onward('junction','junctionFlows',.51),
 read(s){const q=M.pn(s.bias);return {stats:[['结的状态',s.bias===0?'热平衡':s.bias>0?'正向偏置':'反向偏置'],['总电流 I / Is',fmt(q.ratio,3)],['热电压',fmt(q.thermal*1e3,2)+' mV']],status:s.bias===0?'即使漂移和扩散都在进行，热平衡时没有净电流。':'外电路的常规电流正方向取 P 到 N。图中突出的是电子的运动方向。'}},
 snapshot(s){return {'P-N 外加偏压 (V)':s.bias,'温度 (K)':300,'I/Is':fmt(M.pn(s.bias).ratio,6)}}
});
function shot(s){const mu=M.shot(s.dose,s.w),key=s.dose+'/'+s.w+'/'+s.seed;let a=Q.cache.get('device-stat');if(!a||a.key!==key)Q.cache.set('device-stat',a={key,...mu,...M.field(mu.mu,10,s.seed)});return a}
Q.addLab({
 code:'E1',sec:'7.2',anchor:'7.2.3',targets:['7.2.3','4.2.7','7.6.3'],title:'把曝光取样窗的边长减半',short:'EUV 光子计数',kind:'光刻案例',
 intro:'固定入射剂量，在晶圆面取 100 个等大的正方形区域。用单色极紫外光做计数模拟，比较单格读数、样本均值和理论涨落。',question:'保持每平方厘米的能量不变，小区域分到的光子数会更稳定吗？',
 steps:['记录 10 nm 见方时的期望数与相对标准差。','把边长调到 5 nm，比较均值、起伏和颜色变化。','重复一次模拟或更换采样格，区分单次计数与理论平均。'],
 transfer:'如果边长减半，又希望保持理论相对标准差，入射剂量要怎样调？',
 answer:'波长固定，平均光子数与剂量和取样面积的乘积成正比。把 20 mJ/cm² 提高到 80 mJ/cm²，刚好补上面积变成四分之一造成的变化。这里只比较计数，不给实际曝光工艺建议。',
 theory:[['由剂量到平均数','入射波长 λ = 13.5 nm，Eγ = hc/λ ≈ 91.84 eV。1 mJ/cm² = 10 J/m²。正方形边长 w 换算为 m，将单位面积能量 D 乘以 w²，再除以一个光子的能量得到 μ。'],
 ['两种统计量','若独立入射且服从泊松分布，方差为 μ，理论相对标准差为 1/√μ。右图每根线是一格计数相对 μ 的偏差。样本只含 100 格，与理论存在差异。'],
 ['回到工程','本例省略成像、吸收、二次电子、化学反应与显影。同一种光的入射计数不足以确定孔径、缺陷率或良率。相同参数和种子可复现，重抽则更换种子。']],
 limit:'均匀单色入射的教学模拟，非光刻机器或课题组实测。图面保留固定相对色标，±35% 外的偏差在图边标记。',refs:ref('shot','euv','nist'),...P.wafer,
 initial:{dose:20,w:10,seed:41397,index:54},
 controls:[range('w','取样窗边长',3,20,.5,'nm',1),range('dose','入射剂量',10,80,1,'mJ/cm²'),
 range('index','选中采样格',0,99,1,'',0,{format:v=>'第 '+(Number(v)+1)+' 格'}),button('重新曝光一次',s=>{s.seed=(s.seed+190081)%2147483647})],
 presets:[preset('10 nm 见方',{w:10,dose:20}),preset('边长减半',{w:5,dose:20}),preset('补偿光子数',{w:5,dose:80})],
 pointer(s,e){const pad=17,space=29,W=e.narrow?526:(e.w-2*pad-space)*.48,H=e.narrow?(e.h-34-space)/2:e.h-34,L=Math.min(W-13,H-94);const x=(e.x-pad-(W-L)*.5)/L,y=(e.y-pad-(H-L)*.5)/L;if(x>=0&&x<1&&y>=0&&y<1)s.index=Math.floor(y*10)*10+Math.floor(x*10)},
 draw:onward('shotMap','shotProfile',.48),
 read(s){const b=shot(s);return{stats:[['单格理论均值',fmt(b.mu,1)+' 个'],['理论相对标准差',fmt(b.cv*100,2)+'%'],['第 '+(s.index+1)+' 格',b.z[s.index]+' 个']],
 status:'这 100 格的样本均值为 '+fmt(b.mean,1)+' 个，样本相对标准差为 '+fmt(100*b.sd/b.mean,2)+'%。在图中点一格，或改动格号查看。'}},
 snapshot(s){const b=shot(s);return{'λ (nm)':13.5,'边长 (nm)':s.w,'剂量 (mJ/cm²)':s.dose,'期望 (个)':fmt(b.mu,4),'理论相对标准差 (%)':fmt(b.cv*100,4),'样本均值 (个)':fmt(b.mean),'样本标准差 (个)':fmt(b.sd,3),'格号':s.index+1,'单格计数':b.z[s.index],'模拟种子':s.seed}}
});
Q.addLab({
 code:'E2',sec:'7.2',anchor:'7.2.3',targets:['7.2.3','7.1.5'],title:'只量中心，能判断整片膜厚吗',short:'晶圆膜厚取样',kind:'取样设计',
 intro:'把厚度探头沿同一条直径移动。先读中心，再看两端，最后揭开模拟的整片厚度场。',question:'中心值相同、平均值也相同的两片膜，均匀性一定相同吗？',
 steps:['选“只量中心”，先记下参考片的中心厚度。','沿同一直径向两端移动探头，记录位置和厚度。','揭开全片分布，比较两片的极差与平均值。'],
 transfer:'如果两片在这条直径上的所有读数都相同，能否证明整张厚度图相同？',
 answer:'单条直径以外仍有未采样区域。一种反例是在垂直于这条直径的方向上增加梯度，中心线读数不变。需要多方位、明确边缘排除和不确定度的测量方案。',
 theory:[['两个合成样品','以晶圆半径 R 为单位，u = x/R，v = y/R。盘上 t = 100 + A u [0.76 + 0.24(u² + v²)] nm。A 为差异幅度的数值，默认参考片 1，待测片 8。'],
 ['均值和差异','关于中心左右对称的两个位置相对 100 nm 的偏差相反，整片面积平均因此相同。水平直径两端相差 2A nm。地图固定色标从蓝色 90 nm 到橙色 110 nm。'],
 ['测量对象','旋涂后常通过多点膜厚评估平均值和均匀性。真实数据还要说明测点布置、有效面积、仪器分辨率和统计定义。']],
 limit:'人为构造的光刻胶厚度场，未求解流体方程。边缘缺口仅示方向，不参与圆盘均值计算。',refs:ref('film'),...P.wafer,
 initial:{amp:8,x:0,map:0},controls:[range('x','横向位置 x / R',-1,1,.01,'',2),range('amp','边缘与中心厚度差',0,10,.5,'nm',1),choice('map','查看范围',[[0,'只读一点'],[1,'揭开分布']])],
 presets:[preset('只量中心',{map:0,x:0,amp:8}),preset('量左端',{x:-1}),preset('量右端',{x:1}),preset('与参考片叠图',{map:1,x:0,amp:8})],
 draw:onward('wafer','thickness',.47),
 read(s){let txt=s.map?('待测片的直径极差为 '+fmt(2*s.amp,1)+' nm，参考片为 2.0 nm。'):('先只量一点，再移动探头。灰蓝底色尚未显示厚度。');
 return{stats:[['探头位置',signed(s.x)+' R'],['待测膜厚',fmt(M.film(s.x,0,s.amp))+' nm'],['参考膜厚',fmt(M.film(s.x,0,1))+' nm']],status:txt}},
 snapshot(s){return {'x/R':s.x,'A (nm)':s.amp,'当前 (nm)':fmt(M.film(s.x,0,s.amp),3),'基准 (nm)':fmt(M.film(s.x,0,1),3)}}
});
})(globalThis.QM);


(function(Q){
'use strict';
const D=Q.device,{model:M,palette:P,ref,fmt,sci,clip,mix,sq,seq,signed,range,choice,button,preset,pair}=D;
const dual=(left,right,ratio=.5)=>function(g,s,e){pair(g,e,this,(...args)=>D[left](...args,s),(...args)=>D[right](...args,s),ratio)};
const index=s=>clip(Math.floor(s.pos),0,7), get=s=>M.gmr(D.bits[index(s)],s.i,s.delta,s.base);
Q.addLab({
 code:'N1',sec:'7.3',anchor:'7.3.1',targets:['6.2.4','7.3.1'],title:'让磁读头扫过八个记录区',short:'磁阻读头',kind:'信号判读',
 intro:'保持读电流恒定，观察两层相对磁化方向与电压之间的关系。移动判决门限，看同一段磁记录能被读成几种结果。',question:'所有电压明明都读到了，为什么还可能读错一个比特？',
 steps:['选“从头扫描”，把每次反平行对应的电压记下来。','把门限升到 125 mV，再读同一串记录。','保持两种电阻不变，减小恒流值，重新寻找合适的门限。'],
 transfer:'把恒流从 1.00 mA 改到 0.80 mA，电阻仍为 100 Ω 和 120 Ω，门限放在什么位置能分开？',
 answer:'对应电压为 80 mV 与 96 mV。按本例“大于等于门限判为一”的规则，可取 80 mV 以上且不超过 96 mV，例如中点 88 mV。还未考虑真实读出噪声。',
 theory:[['参考层与自由层','正巨磁阻的简化两态读头，参考层磁化方向保持不动，自由层受局部磁场影响。平行电阻默认 100 Ω，另有 40 Ω 的对照组。反平行时电阻增加 ΔR。'],
 ['从电压到编码','恒流 I 下，U = IR。输入 mA 和 Ω 直接得到 mV。约定电压达到或超过门限记为 1，其余记为 0。红色背景表示与预设位不同。'],
 ['从课堂到工程','这里研究的是巨磁阻读头的历史工作原理。真实记录介质的磁畴、读头磁场响应、编码和信号处理要分别建模。']],
 limit:'八个记录区的磁化映射、两态电阻和判决规则均为教学设定。未模拟实际硬盘噪声或当代产品的编码。',refs:ref('disk'),...P.disk,
 initial:{pos:0,i:1,base:100,delta:20,threshold:110,running:false},
 controls:[range('pos','记录区',0,7,1,'',0,{format:v=>'第 '+(Math.floor(v)+1)+' 区'}),range('threshold','判决门限',10,150,.5,'mV',1),range('i','恒流大小',.5,1.10,.05,'mA',2),choice('base','平行时的电阻',[[100,'100 Ω'],[40,'40 Ω']]),range('delta','反平行增加的电阻',2,30,1,'Ω')],
 presets:[preset('从头扫描',{pos:0,running:true}),preset('正常读出',{i:1,base:100,threshold:110,delta:20,running:false}),preset('门限过高',{i:1,base:100,threshold:125,delta:20,running:false}),preset('减小恒流',{i:.8,base:100,threshold:110,delta:20,running:false}),preset('40 与 42 Ω',{pos:0,i:.50,base:40,threshold:20.5,delta:2,running:false})],
 change(s,k){if(k==='pos')s.running=false;if(k==='running'&&s.running&&s.pos>=7)s.pos=0},
 tick(s,dt){s.pos=Math.min(7,s.pos+dt*1.24);if(s.pos>=7)s.running=false},
 draw:dual('drive','readHead',.503),
 read(s){const v=get(s),seq=D.bits.map(b=>+(M.gmr(b,s.i,s.delta,s.base).V>=s.threshold-1e-9)),wrong=seq.reduce((n,b,i)=>n+(b!==D.bits[i]?1:0),0);
  return {stats:[['读头电阻',fmt(v.R,0)+' Ω'],['读出电压',fmt(v.V,1)+' mV'],['当前判作',String(seq[index(s)])],['误判记录区',wrong+' / 8']],status:'预设记录 '+D.bits.join('')+'，门限判读 '+seq.join('')+'。电压恰好等于门限时按 1 处理。'+(s.base===40?'40 Ω 模式自动调整纵轴，请核对刻度。':'')}},
 snapshot(s){const g=get(s);return {'记录区':index(s)+1,'预设位':D.bits[index(s)],'恒流 (mA)':s.i,'电阻 (Ω)':g.R,'电压 (mV)':fmt(g.V,3),'门限 (mV)':s.threshold,'判定位':+(g.V>=s.threshold-1e-9)}}
});
Q.addLab({
 code:'N2',sec:'7.3',anchor:'7.3.1',targets:['3.1.2','7.3.1'],title:'把磁性颗粒的体积减半',short:'热稳定与写入',kind:'能垒比较',
 intro:'单畴磁性颗粒的磁化方向有两个低能位置。转动磁化箭头跨过峰顶，比较能垒和热运动的能量尺度。',question:'把同样材料的颗粒做得更小，原来的记录还能一样稳定吗？',
 steps:['把角度从 0° 调到 180°，观察哪个位置能量最高。','选“体积减半”，记下能垒与热能的比值。','选择“补回能垒”，观察哪个材料参数要变，讨论写入成本。'],
 transfer:'保持体积和各向异性相同，升温能帮忙写入吗？对保存又有什么影响？',
 answer:'若先把 K 当常数，提高温度会降低 KV/(kT)，热扰动更容易帮助翻转，也更容易破坏原状态。实际材料的 K 随温度变化，写入还受外场和动力学影响。',
 theory:[['一个可转动的磁矩','忽略外场，以相对易轴的角度 θ 表示磁化。单轴各向异性能量取 U = KV sin²θ，K 为能量密度，V 为颗粒体积。θ 为 0°、180° 时是两个能量极小值。'],
 ['比较热扰动','峰顶在 90°，能垒 ΔU = KV。用 kT 作单位，能垒与热能的比为 KV/(kT)。V 缩小一半而 K、T 不变，热稳定因子就减半。'],
 ['读写的取舍','要在小颗粒上保留大能垒，可增加材料的磁各向异性，但需要更强写场或其他辅助方法。这里只比较能量尺度。']],
 limit:'理想单轴单畴、相干转动、无外场。量值均为教学取值，单颗粒不能直接等同于一个文件位，未给出实际保留时间。',refs:ref('mag','hamr','nist'),...P.disk,
 initial:{k:.4,v:600,T:300,theta:52,running:false},
 controls:[range('theta','磁化与易轴夹角',0,180,1,'°'),range('v','颗粒体积',100,900,25,'nm³'),range('k','各向异性能量密度',.1,1,.05,'MJ/m³',2),range('T','温度',200,600,10,'K')],
 presets:[preset('初始材料',{k:.4,v:600,T:300,theta:90,running:false}),preset('体积减半',{k:.4,v:300,T:300,theta:90,running:false}),preset('补回能垒',{k:.8,v:300,T:300,theta:90,running:false})],
 change(s,k){if(k==='theta')s.running=false;if(k==='running'&&s.running&&s.theta>=180)s.theta=0},
 tick(s,dt){s.theta=Math.min(180,s.theta+dt*36);if(s.theta>=180)s.running=false},
 draw:dual('magnet','well',.46),
 read(s){let d=M.stability(s.k,s.v,s.T);return {stats:[['能垒 / kT',fmt(d,2)],['当前能量 / kT',fmt(d*sq(Math.sin(s.theta*Math.PI/180)),2)],['能垒高度',fmt(s.k*s.v*1e-21/D.C.e,3)+' eV']],status:'虚线保留初始样品，实线随设置变化。播放只为扫过角度，不代表实际的翻转时间或轨迹。'}},
 snapshot(s){return{'K (MJ/m³)':s.k,'V (nm³)':s.v,'T (K)':s.T,'夹角 (°)':fmt(s.theta,1),'能垒/kT':fmt(M.stability(s.k,s.v,s.T),5)}}
});
Q.addLab({
 code:'N3',sec:'7.3',anchor:'7.3.2',targets:['7.2.2','7.3.2','7.5.3'],title:'把电荷写进绝缘层包围的浮栅',short:'闪存单元',kind:'存储剖面',
 intro:'先读一个擦除态单元，再把电子写入浮栅、断电、重新读取。比较同一读栅压下沟道是否导通。',question:'撤去供电以后，哪一个物理量保留了刚写入的信息？',
 steps:['先在 1.5 V 读栅压下读擦除态，记下导通情况。','依次选择“写入电子”“断电”“读出”。观察浮栅上的符号与阈值。','把读栅压调到两个阈值以外，讨论能否分出两个状态。'],
 transfer:'如果读栅压升到 2.5 V，看到沟道导通就能判断浮栅里没有额外电子吗？',
 answer:'不能。两个阈值分别为 0.8 和 2.2 V，读栅压 2.5 V 超过两者。如只判通断，则两个状态都会导通。应选择两个阈值之间的读栅压。',
 theory:[['写入与保持','用浮栅型 n 沟道单元作例子。足够强的垂直电场使电子通过薄绝缘层进入浮栅。撤去写入条件后，势垒阻碍电荷迅速泄放。'],
 ['读取','额外负电荷使阈值抬高。教学例取 0.8 V 与 2.2 V，栅压严格大于阈值才算导通。归一曲线只标出开启趋势，实际器件需要感测电流、参考值和噪声裕量。'],
 ['擦除与规模','图示单元展示反向电场下移走电荷的机制。在 NAND 阵列内，擦除以块为单位。电荷俘获型器件的存储结构又有区别。']],
 limit:'单比特浮栅教学结构，箭头代表过程，电子个数、阈值和响应曲线为示意。操作不访问任何物理存储。',refs:ref('gate','floating','flash','page'),...P.silicon,
 initial:{q:0,op:'read',readV:1.5,time:0},
 controls:[button('写入电子',s=>{s.q=1;s.op='program'}),button('断电',s=>{s.op='off'}),button('读出',s=>{s.op='read'}),button('擦除电荷',s=>{s.q=0;s.op='erase'}),range('readV','读栅压',0,3,.1,'V',1)],
 presets:[preset('读取擦除态',{q:0,op:'read',readV:1.5}),preset('读取写入态',{q:1,op:'read',readV:1.5}),preset('两态均导通',{op:'read',readV:2.5})],
 change(s,key){if(key==='readV')s.op='read'},draw:dual('floatingGate','readThreshold',.515),
 read(s){const t=M.storage(s.q,s.readV),able=s.readV>.8&&s.readV<=2.2;return {stats:[['浮栅状态',s.q?'已写入':'已擦除'],['当前阈值',fmt(t.vt,1)+' V'],['读出通路',s.op==='read'?(t.on?'导通':'截止'):'未读出']],status:s.op==='read'?(able?'当前读栅压可区分两态。恰好在阈值电位时按截止处理。':'此处只看通断无法区分两个电荷状态。请把读栅压调到两条阈值之间。'):'浮栅中的电荷状态已经更新或保留。选择“读出”再比较沟道。'}},
 snapshot(s){let t=M.storage(s.q,s.readV);return{'操作':{off:'断电',read:'读取',erase:'擦除',program:'写入'}[s.op],'电荷状态':s.q?'有额外电子':'无额外电子','阈值 (V)':t.vt,'读栅压 (V)':s.op==='read'?s.readV:'未读取','读出导通':s.op==='read'?t.on?'是':'否':'未读取'}}
});
const explain=['逻辑地址 B 当前指向块 1 的第 2 页。','另选一个空白页写入 B′，原页仍保留。','将逻辑 B 指向新页，旧 B 标成失效。','回收前，把 A、C、D 这三页有效数据迁往空位，更新各自映射。','原块已无有效页，可以整块擦除并重新使用。'];
Q.addLab({
 code:'N4',sec:'7.3',anchor:'7.3.2',targets:['7.3.2'],title:'改一页内容，会擦掉相邻数据吗',short:'页与擦除块',kind:'过程推演',
 intro:'一张表追踪逻辑地址与物理页。将内容 B 更新为 B′，再逐步完成一次旧块回收。',question:'更新一个逻辑位置，为什么不必立刻擦除它原来所在的整个块？',
 steps:['找到 B 所在的旧页，在另一个块写新页。','切换映射，比较 B 和 B′ 的物理位置。','看看旧块还有哪些有效页，逐步迁移后再回收整块。'],
 transfer:'如果旧块的其余页也全都失效，回收前还需要迁移这三个页的数据吗？',
 answer:'不需要。示例中专门搬移的是仍然有效的数据。一个块内没有需要保留的页时，控制器可以按策略安排擦除。真实系统还要考虑元数据、可靠性和磨损。',
 theory:[['页、块、逻辑地址','图里每块压缩为四页。A 到 D 为逻辑内容标记，B′ 是 B 的新版本。应用看到的地址可以不变，物理页由控制器重新安排。'],
 ['更新和回收分开','常见 NAND 以页为单位编程，以块为单位擦除。先写空白页、再更新映射，让旧版变成无效页。回收旧块之前需保留仍然有效的其他页。'],
 ['为什么有额外写入','图中一次更新写了一个新页，另一次回收还需搬三页。页数只是这个例子的结果，实际写入放大取决于工作负载、控制器与剩余空间。']],
 limit:'仅推演控制器的一种数据组织过程，图中页面和数字为假设。与本机文件无关，操作不访问硬盘。',refs:ref('page','block'),...P.disk,
 initial:{stage:0},
 controls:[choice('stage','观察步骤',D.labels.map((v,i)=>[i,v])),button('退回一步',s=>{s.stage=Math.max(0,s.stage-1)},{disabled:s=>s.stage===0}),button('推进一步',s=>{s.stage=Math.min(4,s.stage+1)},{disabled:s=>s.stage>=4})],
 presets:[preset('定位旧页',{stage:0}),preset('新地址生效',{stage:2}),preset('回收结束',{stage:4})],
 draw:dual('arrayFace','pages',.513),read(s){let st=s.stage;return {stats:[['步骤',D.labels[st]],['B 对应物理位置',st>=2?'块 2 · 页 1':'块 1 · 页 2'],['块 1 已擦除',st===4?'是':'否']],status:explain[st]}},
 snapshot(s){return{'步骤':D.labels[s.stage],'B 所在块':s.stage<2?1:2,'B 所在页':s.stage<2?2:1,'本次已写页数（含迁移）':[0,1,1,4,4][s.stage],'整块擦除数':s.stage===4?1:0}}
});
})(globalThis.QM);


(function(Q){
'use strict';
const D=Q.device,{model:M,palette:P,ref,fmt,sci,clip,mix,sq,seq,signed,range,choice,button,preset,pair}=D;
const dual=(left,right,ratio=.5)=>function(g,s,e){pair(g,e,this,(...a)=>D[left](...a,s),(...a)=>D[right](...a,s),ratio)};
Q.addLab({
 code:'L1',sec:'7.4',anchor:'7.4.5',targets:['7.4.3','7.4.4','7.4.5'],title:'光在腔里走一圈，会变亮吗',short:'激光阈值',kind:'往返观察',
 intro:'给一束很弱的光设定初始强度。每按一次，光就在两面镜子之间往返一次，记录回到同一位置时的强度。',question:'介质的增益刚好补偿沿途损耗，就足以维持这束光吗？',
 steps:['选择“只抵消传播损耗”，让光往返三次。','将增益调到 2 m⁻¹，保持镜面不变，比较八次往返后的读数。','选择“恰好持平”，稍微降低镜面反射率，试着找到新的阈值。'],
 transfer:'提高输出镜的透过率，若内部参数不变，需要更大还是更小的增益才能起振？',
 answer:'若其余镜面损耗不变，透过率升高会降低镜面反射率，光每圈损失更多。阈值增益随反射率乘积的下降而升高。',
 theory:[['为什么要走两遍','设强度增益系数为 g，分布损耗系数为 α，有效介质长度 L = 0.10 m。每次往返经过 2L，再分别由两面腔镜反射一次。'],
 ['每圈放大倍数','G = R₁R₂ exp[2(g − α)L]，R₁、R₂ 为强度反射率。起点处光强经过 n 圈变为 I₀Gⁿ。这里取 α = 1 m⁻¹。'],
 ['增益阈值','G = 1 给出 gₜₕ = α − ln(R₁R₂)/(2L)。当 R₁R₂ = 0.90，gₜₕ ≈ 1.527 m⁻¹。阈值预设使用未舍入的值。超过阈值后的增长只适用于早期弱光。']],
 limit:'假设已有满足相位条件的腔模，反射率和小信号增益固定，只看前八圈。未模拟饱和、稳态输出和实际飞行时间。',refs:ref('gain','laser'),...P.laser,
 initial:{gain:1,R:.9,lap:0,running:false},
 controls:[range('gain','强度增益系数',.4,2.5,.01,'m⁻¹',3),range('R','两镜强度反射率乘积',.79,.99,.01,'',2),button(s=>s.lap>=8?'回到起点':'再走一圈',s=>{s.running=false;s.lap=s.lap>=8?0:Math.floor(s.lap)+1})],
 presets:[preset('只抵消传播损耗',{gain:1,R:.9,lap:0,running:false}),preset('补过镜面损失',{gain:2,R:.9,lap:0,running:false}),preset('恰好持平',s=>{s.gain=M.cavity(1,s.R).threshold;s.lap=0;s.running=false})],
 change(s,k){if(k==='running'&&s.running&&s.lap>=8)s.lap=0;if(k==='gain'||k==='R')s.lap=0},
 tick(s,dt){s.lap=Math.min(8,s.lap+dt*.9);if(s.lap>=8)s.running=false},draw:dual('resonator','gain',.512),
 read(s){const a=M.cavity(s.gain,s.R),n=Math.floor(s.lap);return{stats:[['往返倍数',fmt(a.gain,4)],['完成圈数',n+' / 8'],['相对起始光强',fmt(a.gain**n,4)]],
 status:'当前阈值 '+fmt(a.threshold,4)+' m⁻¹。'+(Math.abs(a.gain-1)<1e-8?'每圈收支相等。':a.gain>1?'增益超过损耗，早期光强增长。':'每圈损耗尚未抵消，光强逐次下降。')+'曲线纵轴随设置标定。'}},
 snapshot(s){let a=M.cavity(s.gain,s.R),n=Math.floor(s.lap);return{'g (1/m)':fmt(s.gain,8),'R1R2':s.R,'阈值 (1/m)':fmt(a.threshold,8),'圈数':n,'G':fmt(a.gain,6),'相对光强':fmt(a.gain**n,6)}}
});
Q.addLab({
 code:'L2',sec:'7.4',anchor:'7.4.2',targets:['7.4.1','7.4.2','7.4.4','7.4.5','7.6.3'],title:'绿光在哪个器件中产生',short:'三种波长',kind:'拆解光路',
 intro:'从近红外泵浦出发，每一步只点亮一段光路。用光子能量检查，绿色输出到底在哪一段出现。',question:'仅靠两面镜子反复反射，1064 nm 的光会自行变成 532 nm 吗？',
 steps:['先只打开泵浦源，记下一个光子的能量。','走到掺钕晶体，比较 1064 nm 光子与泵浦光子的能量。','加入非线性倍频晶体，比较基频与倍频光子的能量。'],
 transfer:'若两个 1064 nm 光子合成一个 532 nm 光子，能量是否守恒？总功率就一定全部转换吗？',
 answer:'在二次谐波过程中，单个新光子能量为原来的两倍，对应能量守恒。实际转换受相位匹配、光强、损耗与晶体等条件限制，不会由波长关系自动给出效率。',
 theory:[['先泵浦，再激光','用约 808 nm 的近红外泵浦光激发掺钕钒酸钇晶体。能量通过内部弛豫和受激辐射等过程转移，基频激光为 1064 nm。'],
 ['倍频','另设非线性晶体产生二次谐波。在真空中，频率翻倍对应波长减半。Eγ = hc/λ，1064 nm 对应 1.165 eV，532 nm 对应 2.331 eV。'],
 ['哪些条件不能从图上读出','腔镜提供反馈和选模，倍频来自非线性光学过程。泵浦能量到输出功率还受吸收、量子效率、模式匹配、腔损耗和转换效率等影响。']],
 limit:'特定固体激光方案的功能示意，省略腔镜及具体光学元件。虚线代示不可见光，只供辨认波长，不包含实物操作。',refs:ref('laser','green','nist'),...P.laser,
 initial:{stage:0,time:0,running:false},
 controls:[choice('stage','当前步骤',[[0,'泵浦'],[1,'产生基频'],[2,'加上倍频晶体']]),button(s=>s.stage===2?'重新点亮':'下一段光路',s=>{s.stage=(s.stage+1)%3})],
 presets:[preset('看两段红外',{stage:1}),preset('追踪绿光',{stage:2})],tick(s,dt){s.time+=dt},draw:dual('greenKit','spectrum3',.545),
 read(s){const nm=[808,1064,532][s.stage];return{stats:[['当前波长',nm+' nm'],['光子能量',fmt(M.energy(nm),3)+' eV'],['频率',fmt(D.C.c/1e3/nm,2)+' THz']],status:['近红外泵浦注入能量。','基频光仍在近红外。','晶体产生二次谐波，基频与倍频的光子能量之比为 1 比 2。'][s.stage]}},
 snapshot(s){const nm=[808,1064,532][s.stage];return{'过程':['泵浦','基频激光','倍频'][s.stage],'真空波长 (nm)':nm,'光子能量 (eV)':fmt(M.energy(nm),6)}}
});
Q.addLab({
 code:'L3',sec:'7.4',anchor:'7.4.3',targets:['3.1.2','7.4.1','7.4.3','7.4.4'],title:'升温能让上能级占多数吗',short:'粒子数反转',kind:'条件比较',
 intro:'一边是处于正温热平衡的两能级系统，另一边是外加泵浦的四能级示意。分别比较上、下工作能级的布居。',question:'只要上能级的粒子变多，就一定会有净受激放大吗？',
 steps:['将左侧温度从 300 K 提高到 3000 K。观察比例是否超过 1。','只在右边增加上工作能级的示意布居，直到两工作级一样多。','继续增加上工作级，或降低下工作级布居。比较两种反转途径。'],
 transfer:'若上下工作能级的简并度不相同，只比较两级总粒子数还够吗？',
 answer:'一般不够。子能级均匀布居且满足爱因斯坦系数关系时，需比较每个简并子态的平均布居 N上/g上 与 N下/g下，净放大需要前者更大。',
 theory:[['达到热平衡','取相同简并度、有限正温度和正的能级差 ΔE。上、下布居比为 exp(−ΔE/kT)，升温只会使它从下方接近 1。'],
 ['四能级示意','外部泵浦把粒子送到更高能级，弛豫进入上工作级。下工作级通过快速弛豫排空。用两个可调数表示上、下工作级布居，观察何时出现反转。'],
 ['净放大与激光','在等简并、同光场的示意中，比较上、下工作级对应的受激辐射和吸收。反转可使受激辐射占优，激光起振还要补偿腔内损耗。']],
 limit:'两幅图是两个独立模型。左图为正温热平衡的等简并双能级，右图仅比较假定布居，未模拟泵浦速率或具体晶体。',refs:ref('gain','temp','laser'),...P.laser,
 initial:{T:300,upper:3,lower:5},
 controls:[range('T','左图温度',100,5000,50,'K'),range('upper','右图上工作级粒子数',0,12,1,'个'),range('lower','右图下工作级粒子数',0,12,1,'个')],
 presets:[preset('只加热',{T:3000,upper:3,lower:5}),preset('布居相等',{upper:5,lower:5}),preset('反转',{upper:9,lower:2})],
 draw:dual('populations','four',.49),read(s){let q=M.thermal(.1,s.T);return{stats:[['左 · 上下布居比',q<.001?sci(q):fmt(q,4)],['右 · 上下布居差',signed(s.upper-s.lower,0)],['右 · 是否反转',s.upper>s.lower?'是':'否']],status:'在相同简并度下比较。左侧上能级占比为 '+fmt(q/(1+q)*100,3)+'%。右侧只画两个工作级的示意粒子。'}},
 snapshot(s){return{'温度 (K)':s.T,'热平衡比值':M.thermal(.1,s.T),'上工作级':s.upper,'下工作级':s.lower,'反转':s.upper>s.lower?'是':'否'}}
});
Q.addLab({
 code:'V1',sec:'7.6',anchor:'7.6.3',targets:['7.6.1','7.6.2','7.6.3','7.6.4','7.6.5','7.6.6','4.2.7'],title:'一焦耳的光，能数出多少个光子',short:'光谱与计数',kind:'数量级估算',
 intro:'给不同波段各取一个代表波长。固定总能量，比较光子的能量和对应数目，再分清入射与吸收。',question:'总能量相同的光，波长更短时，包含的光子数更多还是更少？',
 steps:['依次选近红外、可见和紫外，比较波长连续减半时的读数。','选红光和蓝光，保持总能量相同。用两次的光子数相除，再与波长之比核对。','固定波长，调节总能量。指出哪个量保持不变。'],
 transfer:'两束单色光光子数相同，一束波长是另一束的一半。两束所带总能量是否相同？',
 answer:'波长减半时单光子能量加倍。光子数固定，总能量也将加倍。这仍是入射量，吸收多少要看物质与相互作用过程。',
 theory:[['按能量折算','真空中 Eγ = hc/λ。总能量 U 固定，光子数 N ≈ U/Eγ = Uλ/(hc)。光谱和右侧读数使用对数轴，距离相同表示比值相同。'],
 ['为什么只标代表点','谱带的分区服务于命名，颜色只作索引。X 射线和 γ 射线可有重叠能区，本例只给出代表波长，不由能量反推唯一的产生机制。'],
 ['入射、吸收与影响','光子总数和总能量并不能给出人体的实际暴露及影响。吸收剂量还要有吸收介质的质量和沉积能量等条件。请分别做本节的六道题，核对每个问题的测量量。']],
 limit:'理想单色束的数量级换算，未测量剂量或照射条件。本工具不提供个体健康判断。',refs:ref('spectrum','nist','who','uv'),...P.light,
 initial:{sel:2,energy:1},
 controls:[choice('sel','代表点',D.regions.map((r,i)=>[i,r.name])),range('energy','总能量',.1,2,.1,'J',1)],
 presets:[preset('1064 nm',{sel:1,energy:1}),preset('532 nm',{sel:2,energy:1}),preset('266 nm',{sel:3,energy:1}),preset('红光 650 nm',{sel:6,energy:1}),preset('蓝光 450 nm',{sel:7,energy:1})],
 draw:dual('specRail','lightCounts',.5),read(s){let a=D.regions[s.sel],o=M.light(a.nm,s.energy);
 return{stats:[['代表波长',a.tag],['单光子能量',sci(o.e,2)+' eV'],['折算光子数',sci(o.N,2)]],status:'当前总能量 '+fmt(s.energy,1)+' J。代表点对应频率约为 '+sci(o.f,2)+' Hz。色带不表示人眼可见的真实颜色。'}},
 snapshot(s){let a=D.regions[s.sel],o=M.light(a.nm,s.energy);return{'代表波段':a.name,'真空波长 (nm)':a.nm,'总能量 (J)':s.energy,'单光子能量 (eV)':o.e,'光子数':o.N}}
});
})(globalThis.QM);


;
(function(Q){
'use strict';
const D=Q.device,{C,fmt,palette:P,sci,clip,mix,sq,seq,signed,range,choice,button,preset,pair,axes,dial,head,meters,under,box,dot,mid,end,txt,linear,path,line,arrow,ring,sphere,crop,glow}=D;
const {PI,sin,cos,pow,sqrt,exp,abs,max,min,round,floor}=Math,tau=PI*2;
const sources={
 moore:['Gordon Moore · 1965 年原文，第 2 页的单位元件成本与集成规模','https://download.intel.com/newsroom/2023/manufacturing/moores-law-electronics.pdf#page=2'],
 bits:['铠侠 · 多值存储的阈值电压分布与读出，图 4 与图 5','https://www.kioxia.com/en-jp/rd/technology/multi-level-cell.html'],
 degeneracy:['牛津大学 · 激光讲义 §1，爱因斯坦系数、简并度与反转条件','https://users.physics.ox.ac.uk/~lvovsky/B3/B3_Lasers_Notes2017.pdf#page=6'],
 pump:['新墨西哥大学 · 掺钕钒酸钇激光器，泵浦与输出，图 1','https://msbahae.unm.edu/Courses/Optics%20Lab/DPSS%20Nd-YVO4%20Laser.pdf#page=1'],
 photon:['伊利诺伊大学 · 光功率、光子能量与光子通量','https://light.ece.illinois.edu/ECE460/PDF/Lecture3.pdf#page=5'],
 rf:['ICNIRP · 射频电磁场指南，2020 年，第 5 页表 1 的比吸收率单位','https://www.icnirp.org/cms/upload/publications/ICNIRPrfgdl2020.pdf#page=5'],
 dose:['国际原子能机构 · 吸收剂量和戈瑞，第 11 页','https://nucleus.iaea.org/sites/orpnet/resources/frquentlyaskedquestions/Shared%20Documents/faq-list-en.pdf#page=11'],
 ir:['ICNIRP · 可见光与红外指南，辐照度和辐照量的定义','https://www.icnirp.org/cms/upload/publications/ICNIRPVisible_Infrared2013.pdf#page=5'],
 weight:['ICNIRP · 紫外波段光谱加权求和，公式定义见第 17 页','https://www.icnirp.org/cms/upload/publications/ICNIRPUVWorkers.pdf#page=17'],
 source:['加拿大核安全委员会 · 按核内外过程区分光子来源，第 13 页','https://api.cnsc-ccsn.gc.ca/dms/digital-medias/Introduction-to-Radiation-eng.pdf/object#page=13'],
 overlap:['OpenStax · 大学物理卷二 §16.5，X 射线与 γ 射线的范围','https://openstax.org/books/university-physics-volume-2/pages/16-5-the-electromagnetic-spectrum']
};
const reference=(...keys)=>keys.map(k=>sources[k]);
const coord=(g,e,p,left,right,ratio)=>pair(g,e,p,left,right,ratio);
const showPick=(g,x,y,label,value,ink,dim,w)=>{mid(g,x,y,label,20,dim,500,w);mid(g,x,y+32,value,26,ink,700,w)};
const tag=(g,x,y,v,c,bg,width)=>{box(g,x-width/2,y-17,width,35,bg,5);mid(g,x,y,v,21,c,600,width-8)};
function split(s){return [s.a,s.b,s.c].map((v,j)=>v/(100*2**j))}
function best(s){const u=split(s);return u.map((v,i)=>abs(v-min(...u))<1e-12?'甲乙丙'[i]:'').filter(Boolean).join('、')}
function costCell(g,w,h,p,s){
 head(g,w,'同一年 · 三种集成规模',p);
 let size=min(w*.273,(h-132)*.88),Y=h*.43;
 for(let j=0;j<3;j++){
  const unit=100*2**j,X=w*(j+.5)/3,x=X-size/2,y=Y-size/2,v=[s.a,s.b,s.c][j];
  const selected=s.focus===j,col=selected?p.accent:p.thin;
  box(g,x-6,y-6,size+12,size+12,selected?p.wash:p.bg,8,col,selected?3:1.3);
  box(g,x,y,size,size,p.bg,3);
  const nx=[10,10,20][j],ny=unit/nx;
  for(let r=0;r<ny;r++)for(let b=0;b<nx;b++)box(g,x+(b+.12)*size/nx,y+(r+.12)*size/ny,.76*size/nx,.76*size/ny,selected?col:p.sub,1);
  mid(g,X,Y+size/2+34,'甲乙丙'[j]+' · '+unit+' 个',22,p.ink,600,w*.31);
  mid(g,X,Y+size/2+66,v+' 元 / 片',21,p.sub,500,w*.31);
 }
 if(h>365)under(g,w,h,'方格只编码元件数，不代表版图尺度',p.sub,19)
}
function costCurve(g,w,h,p,s){
 const rates=split(s),col=p.alt;
 head(g,w,s.compare?'单位元件成本':'整片成本',p,s.compare?'分 / 个':'元 / 片');
 const vals=s.compare?rates.map(x=>x*100):[s.a,s.b,s.c],hgt=s.compare?20:60;
 const a=axes(g,w,h,p,{xr:[45,448],yr:[0,hgt],xt:[100,200,400],yt:[0,hgt*.5,hgt],xlabel:'每片元件数',l:52,r:17,t:67,b:64});
 const dots=vals.map((v,i)=>[a.x(100*2**i),a.y(v)]);
 path(g,dots,p.thin,2.4,'',[7,6]);
 dots.forEach(([x,y],i)=>{
  const sel=i===s.focus,win=s.compare&&abs(rates[i]-min(...rates))<1e-11;
  dot(g,x,y,7,sel?p.accent:p.ink,p.bg,2);
  if(win)ring(g,x,y,13,col,3);
  mid(g,x,y-25,Number(vals[i].toFixed(2)),21,win?col:p.ink,650,68)
 })
}
Q.addLab({
 code:'C6',sec:'7.2',anchor:'7.2.3',targets:['7.2.3'],title:'每片便宜，还是每个元件便宜',short:'集成成本选点',kind:'成本读图',
 intro:'把三种同年方案分别按每片和每个元件计价。改变其中一种方案的整片成本，找出单位成本最低的集成规模。',
 question:'同一年里，元件最多的芯片和每片最便宜的芯片，谁的单位元件成本最低？',
 steps:['先保持“每片”，圈出整片成本最低的一项。','切到“每个元件”，按分为单位读纵轴，记下最低点和对应的元件数。','只改丙方案的整片成本，找出乙、丙恰好并列的时刻。'],
 transfer:'把一片芯片的成本提高一倍、元件数增加到原来的四倍，单位元件成本怎样变？',
 answer:'计算 2C/(4N) 得 C/(2N)，即原来的一半。模拟表中甲到丙若把价格从 10 元变为 20 元，也符合这组条件。',
 theory:[['两个分母','整片成本记 C，每片含 N 个元件。平均成本为 C/N。若整片成本用元，图上每元件按分表示，需再乘 100。'],['比较的对象','摩尔 1965 年原文在每个时点关注单位元件成本最低时的复杂程度。先在同一年横向选择，才能比较不同年份的这类点。'],['读图边界','同一年也可能出现并列最优。只有三个离散候选，图中虚线用来引导视线，不据此拟合成本曲线或预测产业发展。']],
 limit:'三组价格和元件数都是教学设定。设计、封装、实际晶圆面积和良率没有单独建模。',refs:reference('moore'),...P.silicon,
 initial:{a:10,b:16,c:36,focus:1,compare:0},
 controls:[choice('compare','比较单位',[[0,'每片'],[1,'每个元件']]),choice('focus','高亮方案',[[0,'甲 · 100 个'],[1,'乙 · 200 个'],[2,'丙 · 400 个']]),
 range('a','甲 · 整片成本',5,20,1,'元'),range('b','乙 · 整片成本',10,40,1,'元'),range('c','丙 · 整片成本',20,60,1,'元')],
 presets:[preset('三种报价',{a:10,b:16,c:36,focus:1,compare:0}),preset('同表换算',{a:10,b:16,c:36,focus:1,compare:1}),preset('只改丙价',{a:10,b:16,c:32,focus:2,compare:1}),preset('两倍成本',{a:10,b:16,c:20,focus:2,compare:1})],
 draw(g,s,e){coord(g,e,this,(...a)=>costCell(...a,s),(...a)=>costCurve(...a,s))},
 read(s){const c=[s.a,s.b,s.c],u=split(s);
  return {stats:[['高亮方案','甲乙丙'[s.focus]],['整片成本',c[s.focus]+' 元'],['每个元件',s.compare?fmt(u[s.focus]*100,2)+' 分':'待换算'],['单位成本最低',s.compare?best(s):'待比较']],
   status:s.compare?'空心圈标记单位元件成本最低的方案。只看同一年的三个点。':'横轴是每片的元件数。先比较整片价格，再换一个分母。',
   extra:[['方案','元件数','元/片',...(s.compare?['分/元件']:[])],...c.map((v,j)=>['甲乙丙'[j],100*2**j,v,...(s.compare?[fmt(u[j]*100,2)]:[])])]}
 },
 snapshot(s){return {'甲 (元/片)':s.a,'乙 (元/片)':s.b,'丙 (元/片)':s.c,'单位成本 (分/个)':s.compare?split(s).map(v=>fmt(v*100,2)).join(' / '):'未换算','最低方案':s.compare?best(s):'未比较'}}
});
// Each voltage interval carries one binary word. True state index is derived from fractional position.
const nand=s=>{
 let count=2**s.bits,step=4/count,index=clip(s.index,0,count-1);
 const center=step*(index+.5),read=center+s.shift*.001,decoded=clip(floor((read+1e-10)/step),0,count-1),binary=i=>i.toString(2).padStart(s.bits,'0');
 return {count,step,index,center,read,decoded,binary,margin:step*.5-abs(s.shift*.001)}
};
function NAND(g,w,h,p,s){
 const a=nand(s),X=v=>35+(w-70)*(v+.25)/4.5;
 head(g,w,'把同一电压范围分成 '+a.count+' 段',p,'0 到 4 V');
 const base=h*.53,top=78,H=base-top;
 box(g,X(0),top,X(4)-X(0),H,p.wash,7);
 const colors=[p.accent,p.alt];
 for(let i=0;i<a.count;i++){
  const ctr=(i+.5)*a.step,x=X(ctr),r=(X(ctr+a.step/2)-x)*.58,z=i===a.index;
  let pts=seq(41,(_,v)=>{const t=2*v-1;return [x+r*t*1.6,base-H*.85*exp(-2.9*sq(t))]});
  path(g,[[pts[0][0],base],...pts,[pts.at(-1)[0],base]],z?p.ink:p.thin,z?2.5:1,z?colors[0]:p.grid);
  const xx=X(i*a.step);line(g,xx,top,xx,base+7,p.thin,1.3,[4,5]);
  if(a.count<=8)mid(g,x,top-18,a.binary(i),20,z?p.accent:p.sub,550,(w-70)/a.count-5)
 }
 line(g,X(4),top,X(4),base+7,p.thin,1.3);
 line(g,X(-.2),base,X(4.2),base,p.ink,2.4);
 for(let j=0;j<=4;j++)mid(g,X(j),base+25,j+' V',20,p.sub);
 const z=X(a.read),c=a.decoded===a.index?p.ink:p.alt;
 line(g,z,top-5,z,base,c,4.3);path(g,[[z-9,top-16],[z+9,top-16],[z,top-5]],'',0,c);
 const yd=base+60;
 mid(g,w*.25,yd,'写入区间',21,p.sub);mid(g,w*.75,yd,'读出区间',21,p.sub);
 mid(g,w*.25,yd+37,a.binary(a.index),33,p.accent,700);
 mid(g,w*.75,yd+37,a.binary(a.decoded),33,c,700);
 arrow(g,w*.425,yd+34,w*.575,yd+34,p.thin,2.5,11);
 if(h>440)under(g,w,h,'竖线为本次读值，峰形为示意',p.sub,19)
}
Q.addLab({
 code:'N5',sec:'7.3',anchor:'7.3.2',targets:['7.3.2'],title:'同一个单元怎样存下四位',short:'多值读出',kind:'门限判读',
 intro:'把同一个 4 V 范围分成越来越多的读出区间。保持电压偏移量不变，看哪一档开始越过判决边界。',
 question:'区间从八个变成十六个，能多存几位？能承受的读数偏移量怎样变？',
 steps:['选“三位”，数区间并读出每段宽度。','选择“四位”，观察同样的电压偏移是否令判决越界。','保持四位，把偏移调到 125 mV 前后，观察首次变码。'],
 theory:[['从状态数到位数','b 位最多编码 2ᵇ 种二进制记录。四位需要 16 个可区分状态，比三位多 8 个状态。'],['判决间隔','以等宽划分为例，ΔV = 4 V / 2ᵇ。从区间中心向上或向下移动半个间隔，就到达判决边界。恰在内部边界上时，本模型归到右侧。两端读数按最近档截断。'],['峰的含义','阈值电压分布图用等宽示意峰标识中心。拖动调整的是同一个单元的一次读数偏移。二进制标签按从小到大排列，实际芯片还会考虑编码、噪声、磨损及纠错。']],
 transfer:'若想在 16 个区间下仍保留 8 个区间时的间隔，电压总范围应有多宽？',
 answer:'同样的每段 0.50 V 需要 16 × 0.50 V = 8 V。这只是等宽划分的比例推算，不能据此指定真实器件电压。',
 limit:'无实体读写。固定阈值范围 0 至 4 V，噪声分布和真实厂商参数均未拟合。',refs:reference('bits'),...P.disk,
 initial:{bits:2,index:1,shift:150},
 controls:[choice('bits','每单元位数',[[1,'一位'],[2,'两位'],[3,'三位'],[4,'四位']]),
 range('index','写入位置',0,s=>2**s.bits-1,1,'',0,{format:(v,s)=>'第 '+(nand(s).index+1)+' 档 / '+nand(s).count}),
 range('shift','本次读数偏移',-250,250,5,'mV')],
 presets:[preset('两位',{bits:2,index:1,shift:150}),preset('三位',{bits:3,index:3,shift:150}),preset('四位',{bits:4,index:6,shift:150}),preset('正好压线',{bits:4,index:6,shift:125})],
 change(s,key,old){if(key==='bits')s.index=clip(Math.floor((s.index+.5)*2**(s.bits-old)),0,2**s.bits-1)},
 draw(g,s,e){NAND(g,e.w,e.h,this,s)},
 read(s){const a=nand(s);return {stats:[['可区分状态',a.count+' 种'],['区间宽度',fmt(a.step*1000,0)+' mV'],['阈值读数',fmt(a.read,3)+' V'],['本次判决',a.index===a.decoded?'区间相符':'落入别档']],
 status:'以 '+fmt(a.center,3)+' V 为中心，至相邻分界的距离为 '+fmt(a.step*500,0)+' mV。电压恰好到达内部分界时，归到右侧区间。'}},
 snapshot(s){let a=nand(s);return {'每单元位数':s.bits,'状态数':a.count,'写入区间':'b'+a.binary(a.index),'中心 (V)':a.center,'偏移 (mV)':s.shift,'读出 (V)':fmt(a.read,3),'判决区间':'b'+a.binary(a.decoded),'区间相符':a.index===a.decoded?'是':'否'}}
});



// Populations count all substates of either level. One event changes the selected mode by one quantum.
function laserOcc(s){
 const a=s.n2/s.g2,b=s.n1/s.g1,t=s.g2*b;
 return {a,b,t,minute:floor(t)+1,tie:s.n2*s.g1===s.n1*s.g2,inverted:s.n2*s.g1>s.n1*s.g2,after:s.light+(s.event===1?1:s.event===2?-1:0)}
}
function sublevel(g,w,h,p,s){
 head(g,w,'能级总数与每态平均数',p);
 const v=laserOcc(s),units=Math.max(v.a,v.b,1),pad=9;
 for(let i=0;i<2;i++){
   const n=i?s.n1:s.n2,k=i?s.g1:s.g2,z=n/k,top=40+i*(h-74)*.5,H=(h-74)*.5-5,accent=i?p.alt:p.accent;
   const label=(i?'下':'上')+'能级　'+n+' 个 / '+k+' 态';
   txt(g,6,top+14,label,21,p.sub,{width:w*.62});
   end(g,w-5,top+14,fmt(z,Number.isInteger(z)?0:2)+' 个/态',23,accent,640,w*.35);
   const base=top+H-7,maxH=H-46,available=w-2*pad,gutter=10,dx=(available+gutter)/k;
   for(let j=0;j<k;j++){
     const x=pad+j*dx,W=dx-gutter;
     box(g,x,base-maxH,W,maxH,p.wash,4);
     const filled=maxH*z/units;
     if(filled>0)box(g,x,base-filled,W,filled,accent,3);
     if(H>130&&W>36){
      for(let a=1;a<6;a++)line(g,x+2,base-a*maxH/6,x+W-2,base-a*maxH/6,p.bg+'85',1.2)
     }
   }
   line(g,pad-3,base+2,w-pad+3,base+2,p.sub,2.3)
 }
 under(g,w,h,'同一纵标，比较每个简并态的平均占据',p.sub,20)
}
function quanta(g,w,h,p,s){
 head(g,w,'只追踪一个光场模式',p,'单次事件');
 const {after}=laserOcc(s),high=s.event===1,low=s.event===2;
 const y1=h*.335,y2=h*.66,sep=y2-y1,midX=w/2,dx=w*.129;
 const rx=midX-dx,x2=midX+dx;
 line(g,rx,y1,x2,y1,p.accent,3.6);line(g,rx,y2,x2,y2,p.alt,3.6);
 if(s.event){const a=high?y1:y2,b=high?y2:y1;
  dot(g,midX,a,9,p.bg,high?p.accent:p.alt,2.5);
  arrow(g,midX,a+(high?12:-12),midX,b+(high?-12:12),p.ink,3,14);dot(g,midX,b,9,high?p.alt:p.accent)
 }
 const counts=(x,n,c)=>{
   const center=(y1+y2)/2;
   for(let j=0;j<n;j++){
    let yy=center+(j-(n-1)/2)*min(29,(y2-y1+20)/Math.max(1,n));
    const pts=seq(72,(_,t)=>[x+(t-.5)*w*.22,yy+4*sin(4*PI*t)]);
    path(g,pts,c,2.6)
   }
 };
 counts(w*.17,s.light,p.accent);counts(w*.83,after,p.alt);
 const name=high?'受激辐射':low?'吸收':'尚未发生跃迁';
 mid(g,w/2,54,name,23,p.ink,650);
 mid(g,w*.17,h-56,'入射 '+s.light+' 个',23,p.accent,650,w*.31);
 mid(g,w*.83,h-56,'随后 '+after+' 个',23,p.alt,650,w*.31);
 under(g,w,h,'短波线按光子数计，不表示场强',p.sub,20)
}
Q.addLab({
 code:'L4',sec:'7.4',anchor:'7.4.3',targets:['7.4.3','7.4.4'],title:'总数多的一层就能净放大吗',short:'每态占据与跃迁',kind:'单次事件',
 intro:'先对简并子能级均分粒子，比较每态的占据数。再单看同一个光场模式，分别选择一次吸收和一次受激辐射。',
 question:'上能级粒子总数更多，就能保证受激辐射比吸收更强吗？',
 steps:['把上能级设为 150 个和 3 态，下能级设为 120 个和 2 态。比较每态占据。','只加上能级粒子数，找到刚好相等和第一次超过的位置。','保持初始光子数 3，分别选一次受激辐射与一次吸收，读模式中最后的光子数。'],
 theory:[['比较每一个态','两能级的简并度分别是 g₂ 和 g₁。各能级内部均匀分布，总数为 N₂ 和 N₁。同一光场下，吸收速率正比于 N₁B₁₂，受激辐射速率正比于 N₂B₂₁。'],
 ['增益的符号','由 g₁B₁₂ = g₂B₂₁，净受激项的符号与 N₂/g₂ − N₁/g₁ 相同。比较的是每个简并态的平均占据。反转时仍需克服损耗才会起振。'],
 ['一次事件','选定同一光场模式。一次受激辐射增加一个光子，原有的光子保留。一次吸收减少一个光子。单次事件可能发生与长期平均净增益为正是不同的问题。']],
 transfer:'下能级有 120 个粒子、2 个态，上能级有 3 个态。若粒子数只可取整，上能级最少有多少个粒子才能反转？',
 answer:'下能级平均每态 60 个，条件为 N₂/3 > 60。180 个时恰相等，181 个才严格超过。',
 limit:'两边分别比较固定总体的跃迁倾向，以及给定一次跃迁后的计数。两幅图互相独立，不模拟激光器随时间演化。忽略自发辐射及其他模式的损耗。',refs:reference('degeneracy','photon'),...P.laser,
 initial:{n1:120,n2:150,g1:2,g2:3,light:3,event:0},
 controls:[choice('event','一个模式发生的事件',[[0,'未跃迁'],[1,'受激辐射一次'],[2,'吸收一次']]),range('light','模式初始光子数',1,6,1,'个'),
 range('n2','上能级总数',25,360,1,'个'),range('g2','上能级简并度',1,4,1,'态'),range('n1','下能级总数',25,240,1,'个'),range('g1','下能级简并度',1,4,1,'态')],
 presets:[preset('按题设分配',{n1:120,n2:150,g1:2,g2:3,light:3,event:0}),preset('每态相等',{n1:120,n2:180,g1:2,g2:3}),preset('再加一个',{n1:120,n2:181,g1:2,g2:3}),preset('一次辐射',{event:1,light:3})],
 draw(g,s,e){coord(g,e,this,(...a)=>sublevel(...a,s),(...a)=>quanta(...a,s))},
 read(s){const v=laserOcc(s);
  return {stats:[['上能级每态',fmt(v.a,2)],['下能级每态',fmt(v.b,2)],['平均占据',v.tie?'相等':v.inverted?'有反转':'未反转'],['模式光子数',v.after+' 个']],
  status:'总体反转要求上能级粒子数大于 '+Number(v.t.toFixed(3))+'。单独指定一次光子事件，不会改写左侧总体。'}}
 ,snapshot(s){const v=laserOcc(s);return {'N₂':s.n2,'g₂':s.g2,'N₁':s.n1,'g₁':s.g1,'每态差':fmt(v.a-v.b,5),'初态光子':s.light,'指定事件':['无','受激辐射','吸收'][s.event],'终态光子':v.after}}
});
// Matched blank and sample.  Absorbance is an explicit example, not a fit or a material database.
function pump(s,wl=s.nm){
 const p=exp(-.5*((wl-808)/2.7)**2),a=.035+s.rel/100*.69*p;
 const after=10**(-a),loss=1-after,eta=s.eff/100*wl/1064;
 return {a,p,after,loss,eta,out:eta*loss,other:(1-eta)*loss}
}
function absorption(g,w,h,p,s){
 const z=axes(g,w,h,p,{xr:[795,821],yr:[0,1.5],xt:[796,802,808,814,820],yt:[0,.5,1,1.5],xlabel:'真空波长 (nm)',ylabel:'吸光度　·　教学谱',l:54,r:26,t:59,b:63});
 z.plot(wl=>.035,p.sub,2.8,[7,6]);z.plot(wl=>pump(s,wl).a,p.accent,4);
 const {a}=pump(s);line(g,z.x(s.nm),z.T,z.x(s.nm),z.B,p.alt,2.5,[4,4]);
 dot(g,z.x(s.nm),z.y(a),6,p.alt,p.bg,1.4);
 end(g,w-4,23,'虚线为未掺杂对照',19,p.sub,550,w*.45);
}
function energy(g,w,h,p,s){
 const m=pump(s),x=14,r=w-28,split=[m.after,m.other,m.out],cs=[p.sub,p.alt,p.accent];
 head(g,w,'归一到入射能量',p,'合计 100%');
 let xx=x;
 split.forEach((f,i)=>{box(g,xx,55,r*f,h<320?29:62,cs[i],0);xx+=r*f});
 let top=h<320?110:169,dy=(h-53-top)/2.65;
 for(let j=0;j<3;j++){
  let y=top+dy*j;dot(g,18,y,7,cs[j]);
  txt(g,42,y,['透过','其余吸收能量','1064 nm 输出'][j],22,p.ink,{width:w*.57});
  end(g,w-8,y,fmt(100*split[j],2)+'%',25,cs[j],650,w*.37)
 }
 under(g,w,h,'按已吸收能量计，输出占 '+fmt(m.eta*100,2)+'%',p.ink,20)
}
Q.addLab({
 code:'L5',sec:'7.4',anchor:'7.4.2',targets:['7.4.1','7.4.2'],title:'对照样品与泵浦光的能量去向',short:'掺杂吸收光谱',kind:'对照测量',
 intro:'保持基质、厚度和晶向相同，把一块未掺杂样品与一块实验样品对照。查看 808 nm 附近的吸收变化，再核对光子数与光能之间的换算。',
 question:'调高吸收峰时，入射能量利用率和按已吸收光能计算的输出比例会一起变化吗？',
 steps:['选“未掺杂”，再换到“等厚掺杂片”。保持其他条件，比较两种吸光度。','固定 808 nm，改变相对掺杂量，读出透过与输出能量。','仍用 808 nm，把每个已吸收光子对应的输出光子数从 1 调成 0.5。'],
 theory:[['要有空白样品','在相同基质、光程、温度、晶向与偏振下，未掺杂和掺杂样品之间的吸收差异才有助于分离杂质贡献。模拟谱的峰位取 808 nm，峰宽和强度只作教学设定。'],
 ['固定一个输入','示例吸光度 A = 0.035 + 0.69c exp[−(λ − 808)²/(2×2.7²)]，c 是相对掺杂量的小数，λ 用 nm。忽略反射与散射，透过比例取 10⁻ᴬ。'],
 ['把光子转为能量','每个真空波长为 λ 的光子能量为 hc/λ。若每吸收一个泵浦光子平均产生 q 个 1064 nm 输出光子，则输出光能除以已吸收光能为 qλ/1064。这里 q 是人为给定的有效比例，与实际器件效率有别。']],
 transfer:'保持 808 nm 泵浦，若只有一半已吸收光子贡献一个 1064 nm 光子，输出光能约占已吸收能量的多少？',
 answer:'取 q = 0.5，有 0.5×808/1064 ≈ 37.97%。若将分母换成入射光能，还要乘上已经吸收的比例。',
 limit:'峰形为示意，不代表晶体的实测光谱。能量收支是单独的理想估算，默认未掺杂时没有激光输出。不计泵浦阈值，未把所有剩余能量等同为热。',refs:reference('pump','photon'),...P.laser,
 initial:{rel:100,eff:100,nm:808},
 controls:[range('nm','泵浦波长',795,821,.5,'nm',1),range('rel','相对掺杂量',0,200,5,'%'),range('eff','每百个吸收光子对应的输出光子数',0,100,1,'个',{disabled:s=>!s.rel})],
 presets:[preset('未掺杂',{rel:0,nm:808,eff:0}),preset('等厚掺杂片',{rel:100,nm:808,eff:100}),preset('偏离峰位',{rel:100,nm:814,eff:100}),preset('一半有效',{rel:100,nm:808,eff:50})],
 change(s,k){if(!s.rel)s.eff=0},draw(g,s,e){coord(g,e,this,(...a)=>absorption(...a,s),(...a)=>energy(...a,s),.532)},
 read(s){const a=pump(s);
  return {stats:[['吸光度',fmt(a.a,4)],['吸收比例',fmt(a.loss*100,2)+'%'],['输出 / 吸收',fmt(a.eta*100,2)+'%'],['输出 / 入射',fmt(a.out*100,2)+'%']],
  status:s.rel?'输出波长固定为 1064 nm。分别检查两个比例式的分母。限制条件见下方。':'未掺杂时保留微弱背景吸收。已将输出光子比例置零。切换到掺杂片后，可重新指定。'}
 },snapshot(s){const a=pump(s);return {'泵浦 (nm)':s.nm,'掺杂 (%)':s.rel,'吸光度':fmt(a.a,6),'光子有效率 (%)':s.eff,'吸收比例':fmt(a.loss,6),'输出/吸收':fmt(a.eta,6),'输出/入射':fmt(a.out,6)}}
});



// Units and source mechanisms only. These are synthetic non-biological samples.
function absorbed(s){
 const mass=s.mode===0?s.g:s.kg*1000,quantity=s.mode===0?s.mw:s.mj;
 return {mass,quantity,value:quantity/mass*(s.mode?1000:1)}
}
function phantom(g,w,h,p,s){
 const {mass}=absorbed(s);head(g,w,'模型样品 · 指定区域',p,'不按比例');
 const light=s.mode>0,mag=light?s.kg/.5:s.g/25,rad=pow(mag,1/3),cx=.51*w,cy=.49*h,L=min(.44*w,.44*h)*rad;
 const dy=L*.22,dx=L*.35,x=cx-L/2-dx*.5,y=cy-L*.4;
 path(g,[[x,y],[x+dx,y-dy],[x+L+dx,y-dy],[x+L,y]],p.thin,1.8,p.wash);
 path(g,[[x+L,y],[x+L+dx,y-dy],[x+L+dx,y+L*.8-dy],[x+L,y+L*.8]],p.thin,1.8,p.grid);
 box(g,x,y,L,.8*L,p.bg,0,p.thin,2);
 const rows=5;
 for(let j=0;j<rows;j++)for(let k=0;k<rows;k++){
  const a=x+(j+.5)*L/rows,b=y+(k+.5)*L*.8/rows;
  dot(g,a,b,min(8,L*.048),light?p.alt:p.accent)
 }
 const dd=light?24:38;
 for(let k=-1;k<=1;k++){
  const py=cy+k*.23*L;
  const from=max(5,x-112);
  if(light)arrow(g,from,py,x-6,py,p.alt,2.8,9);
  else path(g,seq(55,(_,t)=>[mix(from,x-6,t),py+6*sin(t*PI*4)]),p.accent,2.5)
 }
 mid(g,w/2,h-51,(light?'X 射线':'微波 2.4 GHz')+'　·　'+fmt(mass,0)+' g',21,p.ink,600,w-14);
 if(h>345)under(g,w,h,'只看指定区域内的吸收，不使用源功率',p.sub,19)
}
function absorbMeter(g,w,h,p,s){
 const rf=!s.mode,t=absorbed(s);
 const axis=axes(g,w,h,p,{xr:rf?[0,25]:[0,.5],yr:rf?[0,2]:[0,50],xt:rf?[5,10,15,20,25]:[.1,.2,.3,.4,.5],yt:rf?[0,.5,1,1.5,2]:[0,10,20,30,40,50],xlabel:rf?'区域质量 (g)':'区域质量 (kg)',ylabel:rf?'平均比吸收率 (W/kg)':'平均吸收剂量 (mGy)',l:59,r:26,t:61,b:64,f:19});
 const x=rf?s.g:s.kg,first=rf?5:.1;
 axis.plot(x=>t.quantity/x,rf?p.accent:p.alt,3.5,null,147,first,rf?25:.5);
 const ax=axis.x(x),ay=axis.y(t.value);
 line(g,ax,ay,ax,axis.B,p.sub,1.8,[5,5]);line(g,axis.L,ay,ax,ay,p.sub,1.8,[5,5]);dot(g,ax,ay,6,p.ink,p.bg,2);
}
Q.addLab({
 code:'V2',sec:'7.6',anchor:'7.6.1',targets:['7.6.1','7.6.5'],title:'按质量平均的是功率还是能量',short:'吸收量读表',kind:'量纲辨析',
 intro:'两张实验样品记录，一张给平均吸收功率，一张给累计沉积能量。先看单位，再选正确的质量分母。',
 question:'给定相同的沉积能量，把受照区域质量减半，平均吸收剂量会减半吗？',
 steps:['在微波记录下读出 10 g 和 3.0 mW，换算平均比吸收率。','换成 X 射线记录，把 2.0 mJ 除以 0.25 kg。','保持沉积总量，只把区域质量改到 0.125 kg，再读一次。'],
 transfer:'发射源铭牌标出了功率，样品质量也已知。这就够算出样品的平均比吸收率吗？',
 answer:'还缺指定样品区域实际吸收的功率。传播、反射、透射与材料性质影响吸收。计算前还要标明区域和平均时间。',
 theory:[['比吸收率','本示例的平均比吸收率 SAR = P吸收/m，P 取指定区域在记录时段内的平均吸收功率。毫瓦除以克等于瓦每千克。'],['吸收剂量','对 X 射线样品，平均吸收剂量 D = E沉积/m，单位 Gy = J/kg。毫焦除以千克等于毫戈瑞。'],['读单位','一列给功率，另一列给能量。功率乘时间才能成为能量。两个实验目的和物理量不同，不能跨栏比较数值大小。']],
 limit:'对象为教学用非生物样品，假设给定区域均匀吸收。两种模式是独立题设。这里只做定义与单位换算，不由这些量推断人体效应或操作限值。',refs:reference('rf','dose'),...P.light,
 initial:{mode:0,g:10,mw:3,kg:.25,mj:2},
 controls:[choice('mode','选择记录',[[0,'微波 · 吸收功率'],[1,'X 射线 · 沉积能量']]),range('g','区域质量',5,25,1,'g',0,{show:s=>!s.mode}),range('mw','平均吸收功率',.5,10,.1,'mW',1,{show:s=>!s.mode}),range('kg','区域质量',.1,.5,.005,'kg',3,{show:s=>s.mode===1}),range('mj','沉积总能量',.1,5,.1,'mJ',1,{show:s=>s.mode===1})],
 presets:[preset('微波样品',{mode:0,g:10,mw:3}),preset('X 射线样品',{mode:1,kg:.25,mj:2}),preset('质量减半',{mode:1,kg:.125,mj:2})],
 draw(g,s,e){coord(g,e,this,(...a)=>phantom(...a,s),(...a)=>absorbMeter(...a,s),.45)},
 read(s){let m=absorbed(s);return {stats:[['指定质量',m.mass.toFixed(0)+' g'],[s.mode?'沉积能量':'吸收功率',fmt(m.quantity,1)+(s.mode?' mJ':' mW')],[s.mode?'平均吸收剂量':'平均比吸收率',fmt(m.value,3)+(s.mode?' mGy':' W/kg')]],status:s.mode?'本次记录给的是总能量。除以该区域质量得到单位质量的沉积能量。':'本次记录给的是平均功率。除以该区域质量得到单位质量的吸收功率。'}},
 snapshot(s){const m=absorbed(s);return {'记录':s.mode?'X 射线':'微波','质量 (kg)':fmt(m.mass/1000,3),'平均吸收功率 (mW)':s.mode?'':s.mw,'沉积总能量 (mJ)':s.mode?s.mj:'','SAR (W/kg)':s.mode?'':fmt(m.value,5),'平均吸收剂量 (mGy)':s.mode?fmt(m.value,5):''}}
});
function spectra(s){
 const first=s.a*s.ta,second=s.b*s.tb,p=s.mode?(s.weights?s.wa/100:null):1,q=s.mode?(s.weights?s.wb/100:null):1;
 return {first,second,p,q,A:p===null?null:first*p,B:q===null?null:second*q}
}
function irradiance(g,w,h,p,s){
 const z=axes(g,w,h,p,{xr:[0,8],yr:[0,400],xt:[0,2,4,6,8],yt:[0,100,200,300,400],xlabel:'时长 (s)',ylabel:'辐照度  (W/m²)',l:61,r:21,t:61,b:66,f:18});
 for(let a of [[s.ta,s.a,p.accent],[s.tb,s.b,p.alt]]){
  const [u,v,col]=a,x=z.x(u),y=z.y(v);
  box(g,z.L,y,x-z.L,z.B-y,col+'21',0);
  path(g,[[z.L,y],[x,y],[x,z.B]],col,3.2,'',col===p.alt?[8,6]:null);
  dot(g,x,y,5,col,p.bg,1.4);
 }
 end(g,w-3,25,'甲实线　乙虚线',18,p.sub,500,w*.39)
}
function coloredDose(g,w,h,p,s){
 const d=spectra(s),cols=[p.accent,p.alt],bars=[d.first,d.second],outputs=[d.A,d.B],maximum=max(...bars,100),y0=58,delta=(h-98)/2;
 head(g,w,s.mode?'两种窄带的光谱加权':'辐照度乘时间',p,'J / m²');
 for(let i=0;i<2;i++){
   const y=y0+i*delta,name='甲乙'[i]+(s.mode?'　'+[300,365][i]+' nm':'　'+[s.ta,s.tb][i]+' 秒'),v=outputs[i];
   txt(g,6,y,name,21,p.ink);end(g,w-6,y,'辐照量 '+fmt(bars[i],0),21,cols[i],600,w*.5);
   box(g,6,y+23,w-12,18,p.wash,3);
   box(g,6,y+23,(w-12)*bars[i]/maximum,18,cols[i]+'4f',3);
   if(v!==null)box(g,6,y+23,(w-12)*v/maximum,18,cols[i],3);
   if(s.mode)end(g,w-6,y+60,v===null?'权重未知':('× '+fmt([d.p,d.q][i],2)+'　→　'+fmt(v,1)),20,p.ink,600,w-15)
 }
 under(g,w,h,s.mode?'深色部分按假定响应权重计算':'固定波长与参考平面，比较矩形面积',p.sub,19)
}
Q.addLab({
 code:'V3',sec:'7.6',anchor:'7.6.2',targets:['7.6.2','7.6.4'],title:'两个矩形的面积相等，结论能走多远',short:'辐照量与加权',kind:'积分与比较',
 intro:'对两次矩形光脉冲积分，先在同一波长下比能量，再比较两个不同波段。打开假设的响应权重，观察同样的辐照量怎样给出不同的加权结果。',
 question:'辐照度翻倍、照射时间减半，参考平面上单位面积接收的能量也会翻倍吗？',
 steps:['选择“同一红外波长”，比一比两块矩形的面积。','选择“两种紫外波长”，先不提供权重。哪一个量暂时不能比较？','打开假设权重，交换两个权重，观察哪一项判断发生变化。'],
 theory:[['时间积分','在同一参考平面，辐照量 H 是辐照度对时间的积分。矩形脉冲取恒定辐照度乘持续时间，得到 J/m²。'],['波长加权','对于一个指定响应，窄带的加权辐照量近似为入射辐照量乘该波段的无量纲相对权重。不同波段不能默认权重相等。这里用虚拟接收器，不代入生物学作用谱。'],['宽带需要什么','有多个波段时，应按光谱分布对波长积分。只知道总辐照量和中心波长，不能还原各波段的贡献。']],
 transfer:'甲、乙各收 600 J/m²。假定权重分别为 0.25 和 0.75，两个加权结果相差多少？',
 answer:'分别为 150 和 450 J/m²，相差 300 J/m²。交换权重后次序相反。两次的未加权辐照量都不变。',
 limit:'均匀照射，同一参考平面。权重仅展示线性加权，未采用人体作用光谱，不作健康风险或安全判断。',refs:reference('ir','weight'),...P.light,
 initial:{mode:0,a:150,b:300,ta:4,tb:2,weights:0,wa:25,wb:75},
 controls:[choice('mode','波段组合',[[0,'同一红外波长'],[1,'两种紫外波长']]),
 range('a','甲 · 辐照度',50,400,25,'W/m²'),range('ta','甲 · 时长',1,8,1,'s'),range('b','乙 · 辐照度',50,400,25,'W/m²'),range('tb','乙 · 时长',1,8,1,'s'),
 choice('weights','虚拟接收器',[[0,'未知响应'],[1,'给定权重']],{show:s=>s.mode===1}),range('wa','甲 · 假设相对权重',0,100,5,'%',0,{show:s=>s.mode&&s.weights}),range('wb','乙 · 假设相对权重',0,100,5,'%',0,{show:s=>s.mode&&s.weights}),button('交换两项权重',s=>{[s.wa,s.wb]=[s.wb,s.wa]},{show:s=>s.mode&&s.weights})],
 presets:[preset('同一红外波长',{mode:0,a:150,b:300,ta:4,tb:2}),preset('两种紫外波长',{mode:1,a:150,b:300,ta:4,tb:2,weights:0}),preset('假设两项权重',{mode:1,a:150,b:300,ta:4,tb:2,weights:1,wa:25,wb:75})],
 draw(g,s,e){coord(g,e,this,(...a)=>irradiance(...a,s),(...a)=>coloredDose(...a,s))},
 read(s){const v=spectra(s),kv=x=>x===null?'缺权重':Number(x.toFixed(2))+' J/m²';return {stats:[['甲 · 辐照量',kv(v.first)],['乙 · 辐照量',kv(v.second)],...(s.mode?[['甲 · 加权',kv(v.A)],['乙 · 加权',kv(v.B)]]:[])],
 status:s.mode?'波长分别取 300 和 365 nm。所填权重仅是教学假设。':'两条曲线下的面积是单位面积在记录时段收到的能量。'}},
 snapshot(s){let z=spectra(s);return {'条件':s.mode?'双波段':'同波长','甲 (W/m²)':s.a,'甲 (s)':s.ta,'乙 (W/m²)':s.b,'乙 (s)':s.tb,'甲 H (J/m²)':z.first,'乙 H (J/m²)':z.second,'甲 权重':s.mode?z.p??'未知':'','乙 权重':s.mode?z.q??'未知':'','甲加权 (J/m²)':s.mode?z.A??'未知':'','乙加权 (J/m²)':s.mode?z.B??'未知':''}}
});



function photons(g,w,h,p,s){
 const frac=s.mix/100,G=s.show;
 head(g,w,'同一个能量峰',p,s.energy+' keV');
 const z=axes(g,w,h,p,{xr:[0,120],yr:[0,1.1],xt:[0,30,60,90,120],yt:[0,.5,1],t:65,b:69,l:49,r:24,xlabel:'光子能量  (keV)',f:19});
 const bell=x=>exp(-.5*((x-s.energy)/3.65)**2);
 z.plot(bell,p.ink,3.7,null,299);
 if(G){
  z.plot(x=>bell(x)*frac,p.accent,3.2,[6,6],191);
  z.plot(x=>bell(x)*(1-frac),p.alt,2.8,[9,6],191);
  dot(g,z.x(s.energy),z.y(frac),5.4,p.accent);
  if(frac===.5)ring(g,z.x(s.energy),z.y(.5),8,p.alt,2);
 }
 const right=s.energy<60,x=right?w-21:62;
 txt(g,x,80,'归一峰高',19,p.sub,{align:right?'right':'left'});
 if(G){
  txt(g,x,114,'核内 '+s.mix+'%',19,p.accent,{align:right?'right':'left',weight:700});
  txt(g,x,142,'核外 '+(100-s.mix)+'%',19,p.alt,{align:right?'right':'left',weight:700})
 }
}
function origins(g,w,h,p,s){
 head(g,w,s.show?'补上来源记录':'暂时盖住所测信号的来源',p);
 const gap=h*.38;
 for(let j=0;j<2;j++){
  const cy=h*.326+gap*j,col=j?p.alt:p.accent,rad=min(58,gap*.35),cx=w*.18;
  if(s.show){
   if(!j){
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
     if(a*a+b*b>5)continue;
     sphere(g,cx+a*rad*.33,cy+b*rad*.33,rad*.194,(a+b)%2?['#e7f1fb','#657dbc','#313871']:['#fbede4','#c27748','#7d3114'])
    }
   }else{
    dot(g,cx,cy,10,p.thin);ring(g,cx,cy,rad*.58,p.thin,1.6);ring(g,cx,cy,rad,p.thin,1.6);
    dot(g,cx,cy-rad,5,col);ring(g,cx,cy-rad*.58,5,col,1.7);
    arrow(g,cx+4,cy-rad+2,cx+3,cy-rad*.58,col,2,6)
   }
   const xx=cx+rad+6;
   path(g,seq(62,(_,t)=>[mix(xx,w*.456,t),cy+6*sin(6*PI*t)]),col,2.6);
   mid(g,w*.72,cy-17,j?'核外电子填空位':'激发原子核退激',22,p.ink,600,w*.49);
   mid(g,w*.72,cy+17,j?'特征 X 射线':'γ 射线',24,col,700,w*.48);
  }else{
   box(g,8,cy-rad*.88,w-16,1.76*rad,p.wash,10);
   mid(g,w*.16,cy,'?',33,col,650);
   mid(g,w*.585,cy,j?'来源乙　暂缺':'来源甲　暂缺',24,p.sub,600)
  }
 }
 under(g,w,h,s.show?'两种机制可有相同的光子能量':'先试着改变能量或混合比例',p.sub,20)
}
Q.addLab({
 code:'V4',sec:'7.6',anchor:'7.6.6',targets:['7.6.6'],title:'只收到一条能谱，能认出来源吗',short:'同能光子的来源',kind:'盲读与揭示',
 intro:'把两条中心能量相同的理想谱线送到响应相同的探测器。改变两类事件所占比例，先观察总谱，再补上产生机制。',
 question:'若核内和核外产生的光子在探测器上具有相同的能量分布，能靠一个峰分辨两种过程吗？',
 steps:['遮住来源记录。把第一类所占比例从 0% 调到 100%，观察黑色总谱。','点“揭开来源记录”，核对两类光子的产生机制。','将中心能量从 60 调到 90 keV，判据是否随能量一起改变？'],
 theory:[['按产生过程命名','这里一条线来自激发原子核退激，按核内跃迁称 γ 射线。另一条来自核外电子填补内层空位，按电子跃迁称特征 X 射线。'],['为何不可分辨','两类光子的总计数保持不变，能量中心和仪器响应形状完全相同。归一信号 G(E) 与 G(E) 作任意非负加权平均，仍是同一曲线。'],['能补什么信息','改变样品的激发条件，查看伴随谱线及符合记录，或者独立确认发射源的能级结构。这些观测能补充单个能量峰缺少的信息。']],
 transfer:'当探测器能量分辨率变好，两条中心能量严格相同、响应也相同的线一定能拆开吗？',
 answer:'不能。只有加入独立证据，或两类响应确实存在可分辨的差异，才可能估计各自贡献。',
 limit:'假定两类单色源共享峰心，采用相同宽度的高斯仪器响应。能量滑杆用于替换假想例子，不代表已指定核素、元素或连续可调的原子跃迁。',refs:reference('source','overlap'),...P.light,
 initial:{energy:60,mix:30,show:false},
 controls:[range('mix','来源甲占总事件的比例',0,100,5,'%'),range('energy','两条线共同能量',30,90,5,'keV'),button(s=>s.show?'重新盖住来源':'揭开来源记录',s=>s.show=!s.show)],
 presets:[preset('只看总谱',{energy:60,mix:30,show:false}),preset('两类各半',{energy:60,mix:50,show:true}),preset('只留乙',{energy:60,mix:0,show:true})],
 draw(g,s,e){coord(g,e,this,(...a)=>photons(...a,s),(...a)=>origins(...a,s))},
 read(s){const lambda=C.h*C.c/(s.energy*1000*C.e)*1e12;
 return {stats:[['谱峰',s.energy+' keV'],['真空波长',fmt(lambda,3)+' pm'],['归一总峰高','1.00'],['可辨来源',s.show?'另据记录':'能谱不足']],status:s.show?'甲为原子核退激，乙为核外电子填补内层空位。比例相等时两条分量曲线重合。':'纵轴按总峰高度归一。这里只显示等能光子的仪器响应，尚未揭开产生机制。'}},
 snapshot(s){return {'能量 (keV)':s.energy,'甲比例 (%)':s.mix,'乙比例 (%)':100-s.mix,'波长 (pm)':fmt(C.h*C.c/(s.energy*1000*C.e)*1e12,6),'是否补充来源':s.show?'是':'否'}}
});
Q.device.revision={split,best,nand,laserOcc,pump,absorbed,spectra};
})(globalThis.QM);


;
(function(Q){
'use strict';
// Self-contained short investigations. Shared low-memory renderer, with chapter-specific graphic grammar.
const D=Q.device,{C,fmt,palette:P,sci,clip,mix,sq,seq,signed,range,choice,button,preset,pair,axes,dial,head,meters,under,box,dot,mid,end,txt,linear,path,line,arrow,ring,sphere,crop,glow}=D;
const {PI,sin,cos,pow,sqrt,exp,log,abs,max,min,round,floor}=Math,tau=2*PI;
const palette={
 coin:{bg:'#f5f1e6',ink:'#2b3336',accent:'#915026',alt:'#006264',sub:'#475a61',wash:'#e8e2d2',grid:'#c7c9bf',thin:'#778a88'},
 gas:{bg:'#eef3f4',ink:'#12293b',accent:'#185578',alt:'#ae4518',sub:'#485969',wash:'#dae7ec',grid:'#c0cfd2',thin:'#8295a4'},
 heat:{bg:'#171d2b',ink:'#fff7ee',accent:'#ffbc71',alt:'#7bded8',sub:'#c1cce0',wash:'#233148',grid:'#424d65',thin:'#7d89ab'},
 recoil:{bg:'#152a32',ink:'#edf6ea',accent:'#ffc376',alt:'#81deca',sub:'#bbd3d0',wash:'#284351',grid:'#466070',thin:'#92b0b7'},
 sum:{bg:'#f5f2eb',ink:'#182739',accent:'#3746a2',alt:'#a4431a',sub:'#4b596e',wash:'#e7e5f1',grid:'#bfc6cb',thin:'#778697'}
};
const refs={
 count:['玻耳兹曼 · 1877 年概率与热平衡论文英译，能量份额和不同编号分子间的分配','https://www.mdpi.com/1099-4300/17/4/1971'],
 avg:['内华达大学拉斯维加斯分校 · 统计平均和能量均分，第 1–3 页','https://www.physics.unlv.edu/~qzhu/Teaching/ThermalPhysics/Lec22.pdf#page=3'],
 black:['OpenStax · 大学物理卷三 §6.1，经典谱和普朗克谱','https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation'],
 thermal:['得克萨斯大学奥斯汀分校 · 玻耳兹曼分布与配分函数','https://farside.ph.utexas.edu/teaching/sm1/lectures/node61.html'],
 r:['卢瑟福 · 1911 年论文，第 3 节的单次散射角分布','https://www.lnl.infn.it/wp-content/uploads/Articolo_Rutherford_1911.pdf#page=5'],
 action:['麻省理工学院 · 8.321 第 11 讲，传播振幅的路径求和','https://ocw.mit.edu/courses/8-321-quantum-theory-i-fall-2017/ea27e6d1653b49990d3d9d317d570328_MIT8_321F17_lec11.pdf'],
 feynman:['费曼 · 非相对论量子力学的时空方法，1948 年','https://doi.org/10.1103/RevModPhys.20.367'],
 mo:['OpenStax · 化学第 2 版 §8.4，电子排布与键级','https://openstax.org/books/chemistry-2e/pages/8-4-molecular-orbital-theory']
};
function equalTwo(n){
 const records=[];
 for(let i=0;i<n;i++)for(let j=i;j<n;j++)records.push({i,j,pair:i!==j,vector:seq(n,k=>+(k===i)+(k===j))});
 return records
}
function cardMap(s,w,h){
 const all=equalTwo(s.n),cols=s.n<=3?3:s.n<=5?5:w<600?4:7,rowCount=Math.ceil(all.length/cols);
 const dx=(w-40)/cols,dy=(h-177)/rowCount;
 return {all,cols,rowCount,dx,dy}
}
function tokenCard(g,s,w,h,p){
 const {all,cols,dx,dy}=cardMap(s,w,h),n=s.n;
 const separate=all.filter(x=>x.pair),current=all[s.pick];
 txt(g,20,29,'两份能量 · '+n+' 个有编号的粒子',25,p.ink,{weight:650,width:w-185});
 end(g,w-19,29,'第 '+(s.pick+1)+' / '+all.length+' 种',22,p.sub,600,148);
 all.forEach(({i,j,pair,vector},k)=>{
  const row=floor(k/cols),col=k%cols,X=20+col*dx,Y=55+row*dy,W=dx-8,H=dy-9,on=k===s.pick;
  const fill=on?p.ink:pair&&s.mark?'#e0eeea':s.mark?'#f2e2cf':'#fffdf7',accent=s.mark?pair?p.alt:p.accent:p.ink;
  box(g,X,Y,W,H,fill,8,on?p.ink:s.mark?accent:p.grid,on?3:1.4);
  const lineY=Y+H*.68;
  const compact=W<95,unit=(W-11)/n,r=min(unit*.36,H*.095,10.5);
  line(g,X+5,lineY,X+W-5,lineY,on?p.sub:p.grid,1.8);
  for(let e=0;e<n;e++){
   const x=X+5.5+unit*(e+.5);
   line(g,x,lineY-4,x,lineY+4,on?'#d8dbd9':p.thin,1.5);
   if(!compact&&unit>16)mid(g,x,lineY+min(H*.17,19),e+1,min(17,unit*.85),on?'#fff':p.sub,500);
   for(let b=0;b<vector[e];b++)dot(g,x,lineY-(r+5)-b*r*2.37,r,on?'#ffc568':accent)
  }
  if(H>=78)mid(g,X+W/2,Y+(compact?18:19),String(k+1).padStart(2,'0'),compact?16:18,on?'#fff':p.sub,550)
 });
 const title=s.mark?('两人各得一份 '+separate.length+' 种　·　一人独得 '+n+' 种'):'点一张小图，读出每个编号分到了几份';
 mid(g,w/2,h-77,'当前记录　( '+current.vector.join('，')+' )',23,p.ink,600,w-28);
 mid(g,w/2,h-35,title,22,s.mark?p.alt:p.sub,600,w-25)
}
Q.addLab({
 code:'G3',sec:'3.1',anchor:'3.1.1',targets:['3.1.1','3.1.2'],title:'把两份能量分给四个粒子',short:'分配记录',kind:'枚举与归类',
 intro:'两份能量大小相同，不给能量本身编号。给每个粒子一个固定编号，逐项列出可以区分的分配记录。',
 question:'若所有记录等可能，两份能量由一个粒子独得和由两个粒子平分，哪类更常见？',
 steps:['点一张图，按从左到右的粒子编号读出分配方案。','点“按分法归类”，用两种颜色分别数独得与平分。','只改粒子数，找到两类情况刚好一样多的例子。'],
 theory:[['一条记录','对 n 个有编号的粒子写 n 个非负整数，其总和为 2。交换同样大小的能量份额不会产生新记录，改变粒子的编号归属会。'],['归类计数','一人独得有 n 种。两人各得一份有 n(n−1)/2 种。两类合计 n(n+1)/2 种，平分所占比例为 (n−1)/(n+1)。'],['从计数到统计','当每项记录等可能时，某类记录的数目就给出了它的相对权重。若记录不等可能，须把这一类各项的概率相加。']],
 transfer:'只保留三个粒子，两类记录数还一样吗？增加到六个又怎样？',
 answer:'三个粒子时，各有 3 种。六个粒子时，独得 6 种、平分 15 种，平分占 5/7。',
 limit:'把早期统计计数问题缩成两个等大份额。粒子可按编号区分，各记录等概率是给定假设。未据此规定真实量子粒子的统计规律。',refs:[refs.count,refs.thermal],...palette.coin,
 initial:{n:4,pick:0,mark:false},
 controls:[range('n','有编号的粒子数',2,6,1,'个'),range('pick','逐条检查',0,s=>s.n*(s.n+1)/2-1,1,'',0,{format:(v,s)=>'第 '+(v+1)+' 种'}),button(s=>s.mark?'隐藏分类':'按分法归类',s=>s.mark=!s.mark)],
 presets:[preset('四个粒子',{n:4,pick:1,mark:false}),preset('只留三个',{n:3,pick:0,mark:true}),preset('增至六个',{n:6,pick:5,mark:true})],
 change(s,key){if(key==='n')s.pick=0},
 pointer(s,e){if(e.phase!=='down')return;
  const {dx,dy,all,cols}=cardMap(s,e.w,e.h),i=floor((e.x-20)/dx),j=floor((e.y-55)/dy),index=i+j*cols;
  if(i>=0&&i<cols&&j>=0&&index<all.length)s.pick=index
 },
 draw(g,s,e){tokenCard(g,s,e.w,e.h,this)},
 read(s){let all=equalTwo(s.n),n=all.length,split=n-s.n;
  return {stats:[['总记录',n+' 种'],['独得',s.mark?s.n+' 种':'待归类'],['平分',s.mark?split+' 种':'待归类'],['平分概率',s.mark?fmt(split*100/n,1)+'%':'待计算']],
  status:'记录 '+all[s.pick].vector.join('，')+'。每个位置对应一个有编号的粒子，所有位置的份数之和固定为 2。',
  extra:s.mark?[['序号',...seq(s.n,i=>'粒子 '+(i+1)),'分法'],...all.map((r,i)=>[i+1,...r.vector,r.pair?'平分':'独得'])]:[]}
 },snapshot(s){const a=equalTwo(s.n);return {'粒子数':s.n,'分配':a[s.pick].vector.join(' '),'总数':a.length,'平分方案数':s.mark?a.length-s.n:'','是否显示分类':s.mark?'是':'否'}}
});
function canonical(s){
 const z=b=>s.k*pow(b,-s.dim/2),b=s.b,d=s.diff*b*.01;
 const Z=z(b),E=s.dim/(2*b),p=-(z(b+d)-z(b-d))/(2*d),numerical=p/Z;
 return {Z,E,p,numerical,d,z,exact:Z*E,relative:numerical/E-1}
}
function weightPlot(g,w,h,p,s){
 const r=canonical(s),b=s.b,k=s.k,half=b*.34,maxY=r.z(b-half)*1.17;
 const ticks=[0,.5,1].map(v=>[v*maxY*.9,fmt(v*maxY*.9,2)]);
 const a=axes(g,w,h,p,{xlabel:'无量纲反温度 b',ylabel:'总权重 Z(b)',xr:[b-half,b+half],yr:[0,maxY],xt:[-.3,0,.3].map(a=>[b*(1+a),fmt(b*(1+a),2)]),yt:ticks,l:78,r:33,t:55,b:60,f:18});
 a.plot(r.z,p.accent,3.9);
 a.plot(x=>r.Z-r.exact*(x-b),p.sub,2.6,[7,5]);
 const d=r.d;
 const points=[b-d,b+d].map(x=>[a.x(x),a.y(r.z(x))]);path(g,points,p.alt,3.3);
 for(let t of points)dot(g,...t,5.5,p.alt,p.bg,1.4);
 dot(g,a.x(b),a.y(r.Z),4,p.accent,p.bg,1.5);
 end(g,w-8,23,'虚线切线 · 橙色割线',19,p.sub,550,w*.5)
}
Q.addLab({
 code:'G4',sec:'3.2',anchor:'3.2.2',targets:['3.2.2','3.2.1'],title:'先对总权重求导，再除以什么',short:'配分函数求导',kind:'差分校验',
 intro:'把所有权重同时乘十，观察曲线和斜率怎样变化。缩短差分步长，再比较割线估算与解析平均能量。',
 question:'给总权重乘上一个与温度无关的常数，平均动能也会乘上这个常数吗？',
 steps:['取一个速度分量，将无量纲反温度设为 1。读出总权重和负导数。','保持其余参数不动，把所有权重乘 10。记录负导数和它除以总权重的比值。','改用三个独立速度分量，缩小差分半步，观察估算值靠近解析值。'],
 theory:[['先无量纲化','令 E₀ 为固定的能量单位，b = βE₀ = E₀/(kT)。对 d 个独立的经典二次速度项积分，总权重为 Z = C b⁻ᵈᐟ²。C 不依赖 b，表示任选的固定归一因子。'],['对每一项求导','权重 exp(−bE/E₀) 对 b 求导带出 −E/E₀。把负导数除以总权重，得到 ⟨E⟩/E₀ = −Z′(b)/Z(b) = d/(2b)。因此 ⟨E⟩ = dkT/2。'],['数值检验','用 [Z(b−δ)−Z(b+δ)]/(2δ) 估计负导数。除以 Z(b) 后得到无量纲能量的估计。相邻点的有限差分还有截断误差。']],
 transfer:'三个独立速度分量的总权重与单分量配分函数的三次方成正比。平均平动能是单分量的几倍？',
 answer:'对乘积求对数把乘法变成加法。负对数导数是三倍，平均平动能为 3kT/2。',
 limit:'经典连续速度、热平衡、二次型动能，权重整体乘数与温度无关。图形纵轴自动适配，斜率大小以读数为准。',refs:[refs.avg,refs.thermal],...palette.gas,
 initial:{dim:1,b:1,diff:20,k:1},
 controls:[choice('dim','独立速度分量',[[1,'一个'],[3,'三个']]),choice('k','整体权重因子',[[1,'原值'],[10,'乘 10']]),range('b','反温度 b',.5,3,.05,'',2),range('diff','差分半步 / b',1,30,1,'%')],
 presets:[preset('一个分量',{dim:1,b:1,diff:20,k:1}),preset('权重乘十',{dim:1,b:1,diff:20,k:10}),preset('三个分量',{dim:3,b:1,diff:1,k:1})],
 draw(g,s,e){let r=canonical(s);pair(g,e,this,(...a)=>weightPlot(...a,s),(g,w,h,p)=>meters(g,w,h,p,'比较负导数与平均值',[['总权重 Z',fmt(r.Z,5)],['负导数 −Z′',fmt(r.exact,5)],['−Z′ / Z',fmt(r.E,5),p.accent],['差分估计',fmt(r.numerical,5),p.alt]],'能量以 E₀ 为单位'))},
 read(s){let r=canonical(s);return {stats:[['负导数',fmt(r.exact,4)],['平均能量 / E₀',fmt(r.E,4)],['差分相对误差',fmt(r.relative*100,4)+'%']],
  status:'差分点位于 b = '+fmt(s.b-r.d,4)+' 和 '+fmt(s.b+r.d,4)+'。缩短两点距离，检验数值斜率。',extra:[['b','Z','是否取导点'],...[s.b-r.d,s.b,s.b+r.d].map((v,i)=>[fmt(v,4),fmt(r.z(v),8),i===1?'是':'否'])]}
 },
 snapshot(s){const r=canonical(s);return {'分量数':s.dim,b:s.b,'权重倍数':s.k,'半步':r.d,Z:r.Z,'负导数':r.exact,'均值/E₀':r.E,'数值估计':r.numerical}}
});



// Frequency integration. x=h nu/(kT), common prefactor removed.
const maps=[
 ['经典谱','1','保留低频主项','x²','三次发散'],
 ['因子甲','1/(1+x²)','保留低频主项','常数','线性发散'],
 ['因子乙','x/[exp(x)−1]','保留低频主项','x³ exp(−x)','收敛'],
 ['因子丙','1−exp(−x)','低频主项改变','x²','三次发散'],
 ['追问','1/(1+x³)','保留低频主项','1/x','对数发散']
];
function spectrum(k,x){
 if(x===0)return 0;
 switch(k){case 0:return x*x;case 1:return x*x/(1+x*x);case 2:return x**3/Math.expm1(x);case 3:return -x*x*Math.expm1(-x);case 4:return x*x/(1+x**3)}
}
function integr(k,X){
 if(k===0)return X**3/3;if(k===1)return X-Math.atan(X);if(k===4)return Math.log1p(X**3)/3;
 if(k===3)return X**3/3-2+exp(-X)*(X**2+2*X+2);
 const steps=640,dt=X/steps;
 let z=0;
 for(let j=0;j<=steps;j++)z+=spectrum(2,j*dt)*(j===0||j===steps?1:j%2===0?2:4);
 return dt*z/3
}
const xp=(s)=>{let prev=integr(s.mode,s.cut),next=integr(s.mode,2*s.cut);return {prev,next,more:next-prev,ratio:next/prev}};
function specChart(g,w,h,p,s){
 const k=s.mode,X=s.cut,Y=1.22*max(...seq(241,(_,q)=>spectrum(k,q*X*2)));
 const tick=y=>y<.1?y.toFixed(3):y<1?y.toFixed(2):y<10?y.toFixed(1):String(Math.round(y));
 const a=axes(g,w,h,p,{xlabel:'x = hν/(kT)',ylabel:'相对谱密度',xr:[0,2*X],yr:[0,Y],xt:[0,X,2*X],yt:[0,[.4*Y,tick(.4*Y)],[.8*Y,tick(.8*Y)]],l:69,r:31,t:65,b:61,f:19});
 end(g,w-5,27,maps[k][0],20,p.alt,700,w*.48);
 const shade=(l,r,col)=>{
  const pts=seq(129,(_,u)=>mix(l,r,u)).map(x=>[a.x(x),a.y(spectrum(k,x))]);
  path(g,[[a.x(l),a.B],...pts,[a.x(r),a.B]],null,0,col)
 };
 shade(0,X,p.alt+'55');
 if(s.side)shade(X,2*X,p.accent+'60');
 a.plot(t=>spectrum(k,t),p.ink,3);line(g,a.x(X),a.T,a.x(X),a.B,p.alt,2.2,[5,5]);
 if(s.side)mid(g,a.x(1.5*X),a.T+7,'新增频段',18,p.accent,600,(a.R-a.L)*.49);
}
Q.addLab({
 code:'B2',sec:'4.1',anchor:'4.1.3',targets:['4.1.3','4.1.4','4.1.1'],title:'再算一段高频，面积会收敛吗',short:'频段积分',kind:'面积与极限',
 intro:'拖动频率上限，量出蓝绿色阴影下的积分，再把积分上限加倍。分别试三个候选因子，最后检验只靠谱值趋近零是否足够。',
 question:'把经典频率谱的积分上限加倍，总面积会变成两倍、四倍，还是八倍？',
 steps:['先选经典谱，明确当前上限 X。点“算到两倍上限”，比较前后总量和新增部分。','分别试甲、乙、丙三个修正因子。先看低频端，再把 X 从 2 增至 24。','最后选分母中含 x³ 的因子。读三次新增面积，判断其趋近值。'],
 theory:[['同一无量纲横轴','固定 T，令 x = hν/(kT)。把频率谱 Cν² 与微元 dν 一起换元，得到常数 C(kT/h)³ 乘 x²dx。图中去掉公共常数后，经典累计值为 X³/3。'],
 ['两个要求','写成 x²F(x)。低频保留经典主项要求 F(0) 的极限为 1。高频端要求 x²F(x) 可积。普朗克因子 x/[exp(x)−1] 使高频尾部按 x³exp(−x) 衰减。'],
 ['趋零还不够','若 F = 1/(1+x³)，高频尾是 1/x 量级。积分精确为 ln(1+X³)/3。X 很大时每次加倍仍约新增 ln 2，总量继续增长。']],
 transfer:'若经典谱从 0 到 X 的面积为一份，只增加从 X 到 2X 这一段，新加的是几份？',
 answer:'积分上限加倍使经典总量乘八。原有一份，新加七份。对普朗克谱，高频新增面积随 X 增大而趋近零。',
 limit:'比较固定温度下的无量纲频率谱。纵轴随因子自动调整，只看相同读数或面积比。有限积分取解析值，普朗克谱用 640 等分复合辛普森求积。极限判断还需看渐近行为。',refs:[refs.black],...palette.heat,
 initial:{mode:0,cut:2,side:false},
 controls:[choice('mode','乘到 x² 上的因子',[[0,'1 · 经典'],[1,'甲　1/(1+x²)'],[2,'乙　x/[exp(x)−1]'],[3,'丙　1−exp(−x)'],[4,'1/(1+x³)']]),
 range('cut','起始上限 X',.5,24,.5,'',1),button(s=>s.side?'只看原频段':'算到两倍上限',s=>s.side=!s.side)],
 presets:[preset('经典谱',{mode:0,cut:2,side:false}),preset('上限加倍',{mode:0,cut:2,side:true}),preset('普朗克谱',{mode:2,cut:8,side:true}),preset('谱值趋零',{mode:4,cut:12,side:true})],
 draw(g,s,e){const v=xp(s),f=x=>s.side?Number(x.toPrecision(6)):'待计算';
 pair(g,e,this,(...a)=>specChart(...a,s),(g,w,h,p)=>meters(g,w,h,p,'累计面积　·　公共常数已略',[['0 到 X',Number(v.prev.toPrecision(6)),p.alt],['新增 X 到 2X',f(v.more),p.accent],['0 到 2X',f(v.next)],['新总量 / 原总量',f(v.ratio)]],'当前因子　'+maps[s.mode][1]))},
 read(s){const v=xp(s),m=maps[s.mode];return {stats:[['当前上限',fmt(s.cut*(s.side?2:1),1)],['累计面积',Number((s.side?v.next:v.prev).toPrecision(6))+''],['低频检验',m[2]],['高频极限',s.side?m[4]:'先比较面积']],
 status:'因子 '+m[1]+'。'+(s.side?'高频端的谱密度为 '+m[3]+' 量级。再增大上限，比较新增面积。':'浅色曲线是完整谱形，积分只算染色的频段。'),
 extra:s.side?[['X','原积分','新增积分','总量比'],...[1,2,4,8,12,16,24].map(a=>{const z=xp({mode:s.mode,cut:a});return [a,Number(z.prev.toPrecision(8)),Number(z.more.toPrecision(6)),Number(z.ratio.toPrecision(7))]})]:[]}},
 snapshot(s){const v=xp(s);return {'因子':maps[s.mode][1],X:s.cut,'原面积':v.prev,'总面积':s.side?v.next:v.prev,'扩展后新增':s.side?v.more:'','扩展后总量比':s.side?v.ratio:''}}
});
function oscillator(s){
 const u=Math.log(s.den),x=u*s.freq/s.temp,p0=Math.exp(-x);return {x,p0,p1:1-p0}
}
function oscillDraw(g,s,e,p){
 const {w,h}=e,a=oscillator(s),r=s.freq,base=h-112,scale=(h-219)/max(2,r*2),L=w*.058,R=w*.535,each=w*.4;
 for(let i=0;i<2;i++){
  const x=i?R:L,name=i?'乙':'甲',f=i?r:1,beta=i?a.x:log(s.den),col=i?p.accent:p.alt;
  mid(g,x+each*.48,32,name+'　ν × '+f+'　T × '+(i?s.temp:1),23,p.ink,650,each+13);
  for(let j=0;j<3;j++){
    const y=base-scale*f*j;
    line(g,x,y,x+each,y,p.thin,1.6);
    const weight=exp(-beta*j);box(g,x,y-12,weight*each,12,col,2);
    txt(g,x,y-29,'n = '+j,18,p.sub,{width:each*.4});
    end(g,x+each,y-29,Number(weight.toPrecision(4)),20,p.ink,600,each*.56)
  }
  mid(g,x+each*.49,h-68, 'N₁/N₀ = '+Number(exp(-beta).toPrecision(5)),23,col,640,each+8)
 }
 line(g,w/2,20,w/2,h-56,p.grid,1.4);
 mid(g,w/2,h-23,'竖距是能级差，横条为相对基态的权重',20,p.sub,500,w-20)
}
Q.addLab({
 code:'B3',sec:'4.1',anchor:'4.1.5',targets:['4.1.5','3.1.2'],title:'把振子频率和温度依次加倍',short:'热激发权重',kind:'能级占据',
 intro:'将甲、乙振子的基态权重分别定为 1。能级间距随频率改变。看横条的长度能否只靠升高温度恢复。',
 question:'同温下，频率加倍会让第一激发态和基态的占据比也加倍吗？',
 steps:['先看两组参数相同的能级列。','只把乙的频率加倍，记录横条和能级线分别如何变化。','把乙的温度也加倍。比较恢复的量与没有恢复的量。'],
 theory:[['从能隙算占据','在无简并的量子谐振子中，相邻能级差为 hν。取基态作能量零点，n 级相对权重为 exp(−nhν/kT)。绝对能量中的零点项在比值中约去。'],['先求无量纲参数','若甲的占据比为 1/d，则 hν甲/(kT甲) = ln d。令乙的频率和温度分别为甲的 a 倍和 b 倍，第一激发态相对权重为 d⁻⁽ᵃᐟᵇ⁾。'],['为什么不是概率','相对于基态的比值不要求总和为一。完整振子有无穷多个能级，图中只画最初三个。若记 r = exp(−hν/kT)，几何级数归一化后，第一激发态概率为 (1−r)r。']],
 transfer:'频率加倍后再把温度也加倍，乙的能级差会回到甲的大小吗？',
 answer:'不会。相邻能级差仍为甲的两倍。恢复的是 hν/(kT) 的比值，所以相对权重重新相同。',
 limit:'无简并、独立、正温热平衡的量子谐振子，只以能级差比较能量。基态权重归一与总概率归一需分开。',refs:[refs.black,refs.thermal],...palette.heat,
 initial:{den:4,freq:1,temp:1},
 controls:[choice('den','甲 · 第一激发态 / 基态',[[2,'1/2'],[3,'1/3'],[4,'1/4']]),range('freq','乙 / 甲频率',1,3,.25,'倍',2),range('temp','乙 / 甲温度',1,3,.25,'倍',2)],
 presets:[preset('参数相同',{den:4,freq:1,temp:1}),preset('只加倍频率',{den:4,freq:2,temp:1}),preset('温度也加倍',{den:4,freq:2,temp:2})],
 draw(g,s,e){oscillDraw(g,s,e,this)},
 read(s){const m=oscillator(s);return {stats:[['甲 · 占据比',fmt(1/s.den,4)],['乙 · 占据比',fmt(m.p0,5)],['乙 · 第一激发态概率',fmt(100*m.p0*m.p1,3)+'%']],
 status:'乙振子的 hν/(kT) = '+fmt(m.x,4)+'。每列基态的相对权重都已设为 1，横条之和不代表总概率。'}},
 snapshot(s){const m=oscillator(s);return {'甲 N1/N0':1/s.den,'ν乙/ν甲':s.freq,'T乙/T甲':s.temp,'乙 N1/N0':m.p0,'乙 P1':m.p1*m.p0}}
});



const rutherford=angle=>1/(4*pow(sin(angle*PI/360),4));
function detectors(g,w,h,p,s){
 head(g,w,'相同的小立体角',p,'入射向右');
 const r=min(w*.426,(h-107)*.93),x=w*.49,y=h-53;
 if(h>400){
   const vals=[s.a,s.b].map(v=>25*rutherford(v));
   const top=66;
   for(let j=0;j<2;j++){
    const cy=top+j*72,col=j?p.alt:p.accent;
    txt(g,9,cy,'甲乙'[j]+' · '+fmt(vals[j],2)+' / s',22,col,{weight:600});
    box(g,9,cy+20,w-24,12,p.wash,2);box(g,9,cy+20,(w-24)*vals[j]/max(...vals),12,col,2)
   }
 }
 const arc=seq(121,(_,t)=>[x+r*cos(t*PI),y-r*sin(t*PI)]);
 path(g,arc,p.thin,2);
 for(let j=0;j<=12;j++){
  const t=j*PI/12;line(g,x+r*cos(t),y-r*sin(t),x+(r+10)*cos(t),y-(r+10)*sin(t),p.thin,1.6)
 }
 arrow(g,8,y,x-15,y,p.ink,3.7,13);line(g,x,y,w-12,y,p.thin,1.4,[4,6]);
 sphere(g,x,y,9,['#edbe93','#b45438','#733319']);
 for(const [ang,col,rad] of [[s.a,p.accent,r],[s.b,p.alt,r*.855]]){
  const t=ang*PI/180,dx=cos(t),dy=-sin(t);
  line(g,x+dx*10,y+dy*10,x+dx*rad,y+dy*rad,col,2.6);
  const u=x+rad*dx,v=y+rad*dy;
  g.save();g.translate(u,v);g.rotate(-t);box(g,-7,-13,14,26,col,3,p.bg,1.5);g.restore()
 }
 txt(g,10,h-19,'甲 '+s.a+'°',22,p.accent,{weight:700});
 end(g,w-9,h-19,'乙 '+s.b+'°',22,p.alt,700);
}
function countScatter(g,w,h,p,s){
 const ax=axes(g,w,h,p,{xr:[30,150],yr:[-1,2],xt:[30,60,90,120,150],yt:[[-1,'0.1'],[0,'1'],[1,'10'],[2,'100']],xlabel:'散射角  (°)',ylabel:'相对 90° 的计数率 · 对数轴',t:62,b:64,l:52,r:24,f:18});
 ax.plot(x=>Math.log10(rutherford(x)),p.ink,3.2);
 for(const [theta,col]of [[s.a,p.accent],[s.b,p.alt]]){
  const x=ax.x(theta),y=ax.y(Math.log10(rutherford(theta)));
  line(g,x,y,x,ax.B,col,2,[4,5]);dot(g,x,y,5.5,col,p.bg,1.2)
 }
 if(s.a===s.b)ring(g,ax.x(s.a),ax.y(Math.log10(rutherford(s.a))),10,p.accent,2.6)
}
Q.addLab({
 code:'R6',sec:'4.3',anchor:'4.3.3',targets:['4.3.3'],title:'把两个探测器放在不同方向',short:'散射计数率',kind:'探测器布置',
 intro:'在薄靶旁放置两个效率相同、所张小立体角相同的探测器。先比单位时间的期望计数，再只延长乙的记录时间。',
 question:'同样希望收集 100 个散射事件，60° 与 90° 两个方向谁需要等得更久？',
 steps:['让两个探测器都位于 90°，测量时间相同。','把甲调到 60°，看计数率如何变化。','固定角度。把乙的记录时间延长到甲的四倍，再比较期望计数。'],
 theory:[['只比较方向','在非相对论、薄靶、单次库仑散射近似下，单位立体角的计数率与 1/sin⁴(θ/2) 成正比。取 90° 为基准，除去共同系数。'],['怎样公平比较','要求入射通量、靶面密度、探测效率和两处接受的小立体角相同。扇形图只标方向，两种标志错开半径便于区分，不表示有效面积相同。'],['计数与时间','期望计数等于该方向的平均计数率乘测量时间。让乙的时间为甲的 t 倍，期望计数比为两处计数率之比再除以 t。']],
 transfer:'两处计数相等能否推出散射强度相同？',
 answer:'需要知道有效测量时间、接受立体角与效率。在同一束流下，四分之一的计数率配四倍的时间也能得到同样的期望计数。',
 limit:'假定 90° 的基准计数率为 25 s⁻¹，甲固定 1 s。给出期望值，忽略本底、死时间、有限角宽与多次散射。',refs:[refs.r],...palette.recoil,
 initial:{a:90,b:90,dt:1},
 controls:[range('a','甲 · 散射角',30,150,5,'°'),range('b','乙 · 散射角',30,150,5,'°'),range('dt','乙 · 记录时间',.25,8,.25,'s',2)],
 presets:[preset('同一方向',{a:90,b:90,dt:1}),preset('60° 和 90°',{a:60,b:90,dt:1}),preset('乙等四倍时长',{a:60,b:90,dt:4})],
 draw(g,s,e){pair(g,e,this,(...a)=>detectors(...a,s),(...a)=>countScatter(...a,s))},
 read(s){let u=25*rutherford(s.a),v=25*rutherford(s.b);return {stats:[['甲 / 乙计数率',fmt(u/v,3)],['甲 · 期望计数',fmt(u,2)],['乙 · 期望计数',fmt(v*s.dt,2)]],
 status:'甲固定记 1 秒。若希望乙的期望计数与甲相同，需要记录 '+fmt(u/v,3)+' 秒。'+(s.a===s.b?'此时两种位置标记在同一方向。':'')}},
 snapshot(s){return {'甲角度 (°)':s.a,'乙角度 (°)':s.b,'乙时间 (s)':s.dt,'甲计数率 (1/s)':25*rutherford(s.a),'乙计数率 (1/s)':25*rutherford(s.b),'乙期望数':25*rutherford(s.b)*s.dt}}
});
function trial(s){
 const stop=s.wait*.01,r=1/(1-stop);
 return {stop,r,speed:r,energy:r*r,xa:s.time,xb:max(0,(s.time-stop)*r)}
}
function compareTrial(g,w,h,p,s){
 const m=trial(s),a=axes(g,w,h,p,{xr:[0,1],yr:[0,1],xt:[0,.25,.5,.75,1],yt:[0,.5,1],ylabel:'试探路径  x / L',xlabel:'时间  t / T',t:63,b:63,l:49,r:29,f:17});
 a.plot(t=>t,p.accent,3.1);
 path(g,[[a.L,a.B],[a.x(m.stop),a.B],[a.R,a.T]],p.alt,3.3,'',[9,5]);
 line(g,a.x(s.time),a.T,a.x(s.time),a.B,p.sub,1.4,[5,5]);
 dot(g,a.x(s.time),a.y(m.xa),6.5,p.accent,p.bg,1.4);dot(g,a.x(s.time),a.y(m.xb),5.8,p.alt,p.bg,1.4);
 end(g,w-5,25,'甲实线　乙虚线',19,p.sub,550,w*.44)
}
function energyTrial(g,w,h,p,s){
 const d=trial(s),ymax=1.12*d.energy;
 const a=axes(g,w,h,p,{xr:[0,1],yr:[0,ymax],xt:[0,.25,.5,.75,1],yt:[0,1,...(d.energy>1.52?[[d.energy,Number(d.energy.toFixed(2))]]:[])],ylabel:'动能 / 甲的恒定动能',xlabel:'时间  t / T',t:59,b:63,l:59,r:26,f:17});
 const y=a.y(1),k=a.y(d.energy),x=a.x(d.stop),t=a.x(s.time);
 box(g,a.L,y,t-a.L,a.B-y,p.accent+'39');
 if(t>x)box(g,x,k,t-x,a.B-k,p.alt+'50');
 line(g,a.L,y,a.R,y,p.accent,3.5);
 path(g,[[a.L,a.B],[x,a.B],[x,k],[a.R,k]],p.alt,3,'',[9,5]);
 line(g,t,a.T,t,a.B,p.ink,1.8,[5,4]);
}
Q.addLab({
 code:'A4',sec:'5.4',anchor:'5.4.2',targets:['5.4.2','5.4.3'],title:'晚出发，能用更小的作用量赶到吗',short:'两条试探路径',kind:'面积积分',
 intro:'固定起点、终点和到达时刻。调节一条试探路径在起点的停留时间，让两条路径都赶在 T 时刻到达 L，比较累计动能面积。',
 question:'先停一半时间，再以两倍速度走完，动能的时间积分是原来的多少？',
 steps:['设乙先停 50%，选运行。比较两个位置标记在一半时刻的进度。','让两个标记都到终点。用阴影宽与高估算作用量之比。','把停留比例降到 25%，再计算一次。'],
 theory:[['运动时间不同','取无势能的一维自由粒子，两条曲线都从 0 到 L，历时 T。甲的速率为 L/T。乙先停 aT，再以 L/[(1−a)T] 匀速走完，0 ≤ a < 1。'],['定积分','乙运动阶段的动能是甲的 1/(1−a)² 倍，持续时间是甲的 1−a 倍。故 S乙/S甲 = 1/(1−a)。给定两个端点时，匀速直线使这族路径的作用量最小。'],['量子相位','路径的相因子为 exp(iS/ℏ)。单独比较两条 S 的大小，还不能确定两条路径对某个出口的总贡献。还需知道作用量的绝对尺度和振幅权重。']],
 transfer:'把停留比例从 1/2 降到 1/4，作用量将比匀速路径多百分之几？',
 answer:'S乙/S甲 = 1/(1−1/4) = 4/3。比匀速路径多约 33.3%。',
 limit:'比较的是数学试探路径。含折点的乙路径不满足无外力时的真实运动方程。图中时间与位置通过 T、L 归一化。',refs:[refs.action,refs.feynman],...palette.sum,
 initial:{wait:50,time:.5,running:false},
 controls:[range('wait','乙 · 停留占总时间',0,75,5,'%'),range('time','观察时刻 t/T',0,1,.01,'',2),button('回到起点',s=>{s.time=0;s.running=false})],
 presets:[preset('同时出发',{wait:0,time:0,running:false}),preset('等一半时间',{wait:50,time:0,running:false}),preset('等四分之一',{wait:25,time:1,running:false})],
 change(s,key){if(key==='time')s.running=false;if(key==='running'&&s.running&&s.time>=1)s.time=0},
 tick(s,dt){s.time=min(1,s.time+dt/5);if(s.time>=1)s.running=false},
 draw(g,s,e){pair(g,e,this,(...a)=>compareTrial(...a,s),(...a)=>energyTrial(...a,s))},
 read(s){let m=trial(s);return {stats:[['运动速率比',fmt(m.r,3)],['运动动能比',fmt(m.energy,3)],['全程 S乙 / S甲',fmt(m.r,3)]],
 status:'以甲全程作用量为 1，当前甲已累计 '+fmt(s.time,3)+'，乙已累计 '+fmt(m.energy*max(0,s.time-m.stop),3)+'。用时间滑杆或运行观察面积。'}},
 snapshot(s){let m=trial(s);return {'停留占比':m.stop,'时刻 t/T':s.time,'x甲/L':m.xa,'x乙/L':m.xb,'乙动能/甲动能':m.energy,'全程作用量比':m.r}}
});
// Two-spatial-orbital bookkeeping.
function levelGlyph(g,w,h,p,x,y,n,label,col){
 const width=min(148,w*.33);
 line(g,x-width/2,y,x+width/2,y,col,3.5);
 const l=29;
 if(n>=1)arrow(g,x-13,y+l,x-13,y-l,col,3.6,13);
 if(n===2)arrow(g,x+13,y-l,x+13,y+l,col,3.6,13);
 txt(g,x+width*.58,y,label,22,p.ink,{weight:600,width:w*.263})
}
function molecular(g,w,h,p,s){
 head(g,w,'最简轨道能级表',p,'只保留 1s');
 const x=w*.40,u=h*.317,v=h*.70;
 line(g,16,h*.51,w*.16,h*.51,p.thin,2.1);
 for(let t of [u,v])line(g,w*.16,h*.51,x-w*.16,t,p.thin,1.4,[4,4]);
 arrow(g,w-18,h*.82,w-18,h*.21,p.thin,1.8,10);
 levelGlyph(g,w,h,p,x,u,s.anti,'反键 σ*',p.alt);
 levelGlyph(g,w,h,p,x,v,s.bond,'成键 σ',p.accent);
 under(g,w,h,'箭头表示电子的自旋占据',p.sub,19)
}
function mbo(g,w,h,p,s){
 head(g,w,'两个电子数相减',p);
 const labels=['成键','反键'],values=[s.bond,s.anti];
 for(let j=0;j<2;j++){
  const c=j?p.alt:p.accent,y=h*(.30+j*.242);
  txt(g,12,y,labels[j],23,p.ink);
  for(let i=0;i<2;i++){
   const x=w*(.38+i*.225),r=min(23,h*.068);
   dot(g,x,y,r,i<values[j]?c:p.wash,i<values[j]?c:p.thin,2);
   if(i<values[j])mid(g,x,y,j?'−':'＋',22,p.bg,650)
  }
  end(g,w-13,y,values[j]+' 个',23,c,650)
 }
 line(g,12,h*.69,w-12,h*.69,p.grid,1.5);
 mid(g,w*.5,h*.84,'('+s.bond+' − '+s.anti+') / 2 = '+Number(((s.bond-s.anti)/2).toFixed(1)),31,p.ink,650,w-17)
}
Q.addLab({
 code:'M7',sec:'7.1',anchor:'7.1.2',targets:['7.1.2','6.1.3'],title:'从哪条轨道移走电子',short:'轨道占据与键级',kind:'电子排布',
 intro:'在由两个 1s 轨道形成的成键、反键轨道中安排电子。先移走一个，再把一个成键电子改放到反键轨道，查看两次的键级。',
 question:'从 H₂ 基态移走一个电子，与把一个电子激发到反键轨道，会给出相同的键级吗？',
 steps:['选择 H₂ 基态。读出两种轨道的电子数。','选“移走一个”，记录 H₂⁺ 的电子数和键级。','恢复 H₂ 基态，点“移一个到反键”，比较两种结果。'],
 transfer:'在这个最简模型中，给两个轨道都放满电子，键级会是多少？',
 answer:'成键与反键各有两个电子，键级 (2−2)/2 = 0。只凭键级不能推算适用体系以外的全部相互作用。',
 theory:[['两种占据','取两个原子的 1s 轨道作基。对称组合形成成键空间轨道，反对称组合形成反键轨道。每个空间轨道至多容纳两个自旋相反的电子。'],['读键级','在这个近似中，把成键电子数与反键电子数之差除以二。移去一个成键电子使键级减少 1/2。从成键移到反键同时改动两列，键级减少 1。'],['可比较的范围','这里只比较最简排布规则。不同激发态的总能量、寿命与自旋多重度需要更细的模型。']],
 limit:'两个空间轨道的形式排布。只有指定的 H₂、H₂⁺ 基态例子标注实际物种，其余可选排布不保证是稳定束缚态。',refs:[refs.mo],...P.silicon,
 initial:{bond:2,anti:0},
 controls:[choice('bond','成键电子数',[[0,'0 个'],[1,'1 个'],[2,'2 个']]),choice('anti','反键电子数',[[0,'0 个'],[1,'1 个'],[2,'2 个']]),button('移一个到反键',s=>{s.bond--;s.anti++},{disabled:s=>!s.bond||s.anti>=2})],
 presets:[preset('H₂ 基态',{bond:2,anti:0}),preset('移走一个',{bond:1,anti:0}),preset('各有一个',{bond:1,anti:1}),preset('两个轨道全满',{bond:2,anti:2})],
 draw(g,s,e){pair(g,e,this,(...a)=>molecular(...a,s),(...a)=>mbo(...a,s))},
 read(s){return {stats:[['总电子数',s.bond+s.anti+' 个'],['净成键电子数',''+(s.bond-s.anti)],['形式键级',fmt((s.bond-s.anti)*.5,1)]],
 status:s.anti===0&&s.bond?'当前对应 '+(s.bond===2?'H₂':'H₂⁺')+' 的最简基态占据。':'这是指定占据的记账示例。形式键级只反映轨道占据之差。'}},
 snapshot(s){return {'成键':s.bond,'反键':s.anti,'总电子数':s.bond+s.anti,'形式键级':(s.bond-s.anti)*.5}}
});
Q.device.bridgeTools={equalTwo,canonical,spectrum,integr,xp,oscillator,rutherford,trial};
})(globalThis.QM);


;
(function(Q){
'use strict';
const D=Q.device,{C,fmt,palette:P,sci,clip,mix,sq,seq,signed,range,choice,button,preset,pair,axes,dial,head,meters,under,box,dot,mid,end,txt,linear,path,line,arrow,ring,sphere,crop,glow}=D;
const {PI,sin,cos,pow,sqrt,exp,log,abs,max,min,round,floor}=Math,tau=2*PI;
const data={
 spark:{bg:'#fcf6ea',ink:'#312e29',accent:'#83372a',alt:'#00605d',sub:'#655c51',grid:'#d6cbbc',thin:'#978774',wash:'#eee3cd'},
 light:{bg:'#101b31',ink:'#f0f6f6',accent:'#ffae70',alt:'#88dbea',sub:'#b3c6da',grid:'#3d5872',thin:'#7490aa',wash:'#213856'},
 phase:{bg:'#f2f2e9',ink:'#172a3c',accent:'#1b5b87',alt:'#96461b',sub:'#475c62',grid:'#c2cfcf',thin:'#7b999c',wash:'#d8e8e7'}
};
function spark(s){
 let first=20,second=first+(s.trueUV?12:0)+(s.hot?8:0),visible=s.dark?1:0.6;
 const eye=[Math.round(first*.6),Math.round(second*visible)];
 const values=s.counter?[first,second]:eye;
 return {first,second,visible,eye,values,valid:!s.hot&&(s.counter||!s.dark)}
}
function cover(g,w,h,p,s){
 const t=spark(s);head(g,w,'同一组电极 · 两次观察',p);
 const dy=(h-74)/2;
 for(let i=0;i<2;i++){
   const y=45+(i+.5)*dy,dx=w*.32,col=i?p.accent:p.alt,plate=i&&s.dark,fire=i?t.second:t.first;
   box(g,6,y-dy*.433,w*.62,dy*.865,plate?'#243442':p.wash,9,p.thin,1);
   const zz=i&&s.trueUV?1:0;
   const a=dy*.22,b=w*.09;
   box(g,15,y-8,dx-13-b,16,linear(g,0,y-8,0,y+8,['#6c5844','#cda475','#654831']),3);
   box(g,dx+b,y-8,dx-17-b,16,linear(g,0,y-8,0,y+8,['#6c5844','#cda475','#654831']),3);
   dot(g,dx-b,y,13,'#a97748');dot(g,dx+b,y,13,'#a97748');
   path(g,[[dx-b+8,y],[dx-15,y-9],[dx+2,y+7],[dx+12,y-7],[dx+b-9,y]],plate?'#ffdf87':'#834827',3);
   if(i)for(let j=-1;j<=1;j++)arrow(g,dx+j*19-12,y-a-16,dx+j*19-6,y-14,plate?'#c2adff':'#60419b',2.2,8);
   const x=w*.808;
   mid(g,x,y-18,i?'紫外开':'紫外关',23,col,640,w*.33);
   mid(g,x,y+15,plate?'视野变暗':'视野不变',19,p.sub,500,w*.33)
 }
 under(g,w,h,'火花为装置图标，记录数另见读表',p.sub,19)
}
function sparkData(g,w,h,p,s){
 const row=spark(s);
 head(g,w,s.counter?'电路脉冲记录':'肉眼可见记录',p,'各 50 次');
 const buttons=[p.alt,p.accent];
 for(let j=0;j<2;j++){
  const y=63+j*(h-92)*.5,step=min(15,(h-106)*.5/6);
  txt(g,8,y,(j?'开':'关')+'紫外',21,p.ink);
  end(g,w-7,y,row.values[j]+' / 50',24,buttons[j],700);
  const dy=min((h-114)*.5/6,26),dx=(w-22)/10;
  for(let i=0;i<50;i++)dot(g,14+dx*(i%10+.34),y+23+floor(i/10)*dy,min(7,dy*.34),i<row.values[j]?buttons[j]:p.grid)
 }
 under(g,w,h,s.hot?'同时改变了温度':'电极温度保持相同',s.hot?p.accent:p.sub,20)
}
Q.addLab({
 code:'P5',sec:'4.2',anchor:'4.2.1',targets:['4.2.1'],title:'让两种解释接受同一组对照',short:'火花与判据',kind:'设计对照',
 intro:'用自拟的两列模拟记录比较“放电次数增加”和“观察者更容易看到火花”。选择观察方式，再决定是否保持温度不变。',
 question:'移动暗箱之后，看见的火花多了。要判断放电本身是否改变，还能怎样测？',
 steps:['选择“只改视野”，记下两次目测次数。改用电路记录再比较。','在同一观察条件下，给模型加入紫外影响，再对照两次脉冲数。','启用“同时升温”，判断这次多出的脉冲能否全归给紫外。'],
 theory:[['记录规则','每组 50 次。模型先设关紫外时有 20 次放电。打开紫外时，若有紫外效应另加 12 次，若同时升温再加 8 次。这些数是为辨析因果自拟的计数。'],['观察与事件','电路理想记录每次放电。目测时普通视野只认出 60%，暗视野认出全部，取最接近的整数。改变观察者的检出率也会改变表面计数。'],['保持其他条件','固定电极间距、电压、介质、判据和温度，再切换照向间隙的紫外。额外做温度对照，报告重复试验的波动。']],
 transfer:'若看得见的火花从 12 次变成 20 次，真实放电也一定增加了 8 次吗？',
 answer:'不一定。设真实放电仍为 20 次，观察检出率从 60% 提高到 100%，也能得到这组记录。可用独立的电信号作判据。',
 limit:'自拟的对照推理模型。计数固定用于拆分因素，不代表赫兹的原始数据、放电动力学或实际设备参数。',refs:[['美国国家强磁场实验室 · 赫兹的紫外光实验背景','https://maglabweb.magnet.fsu.edu/magnet-academy/history-of-electricity-magnetism/pioneers/heinrich-hertz/']],...data.spark,
 initial:{dark:1,trueUV:0,counter:0,hot:0},
 controls:[choice('counter','记录判据',[[0,'肉眼观察'],[1,'电路记录']]),choice('dark','打开紫外时的视野',[[0,'不变'],[1,'同时变暗']]),choice('trueUV','设定紫外对放电的影响',[[0,'不产生变化'],[1,'额外 12 次']]),choice('hot','电极温度',[[0,'保持相同'],[1,'同时升温']])],
 presets:[preset('只改视野',{dark:1,trueUV:0,counter:0,hot:0}),preset('改用电路',{dark:1,trueUV:0,counter:1,hot:0}),preset('有紫外影响',{dark:0,trueUV:1,counter:1,hot:0}),preset('同时升温',{dark:0,trueUV:1,counter:1,hot:1})],
 draw(g,s,e){pair(g,e,this,(...a)=>cover(...a,s),(...a)=>sparkData(...a,s))},
 read(s){const v=spark(s);return {stats:[['关紫外',v.values[0]+' 次'],['开紫外',v.values[1]+' 次'],['记录差',v.values[1]-v.values[0]+' 次']],
 status:v.valid?'在设定的记录规则内，检出率固定且没有温度改变。仍可换一种判据核查。':s.hot?'切换紫外时也升了温。这组差值包含温度的作用。':'观察者的检出率变了，试试不依赖视野的记录。'}},
 snapshot(s){const t=spark(s);return {'判据':s.counter?'电路':'肉眼','视野改变':s.dark,'同时升温':s.hot,'设定影响':s.trueUV,'关紫外 (次)':t.values[0],'开紫外 (次)':t.values[1]}}
});
function branch(s){
 const u=s.ratio/100,n=1000,l=[400,600],nu=l.map(w=>C.c/w*1e-3),N=[n*u,n*(1-u)];
 const E=N.map((v,i)=>v*C.h*nu[i]*1e12/C.e);
 const signal=[E[0],E[1]*s.eta/100];
 const z=signal.map((v,i)=>v/(C.h*nu[i]*1e12/C.e)/(i?s.eta/100:1));
 return {l,nu,N,E,signal,z,bare:signal[0]/(signal[0]+signal[1]),inferred:z[0]/(z[0]+z[1])}
}
function pairLevels(g,w,h,p,s){
 const m=branch(s),x=w*.5,top=53,b=h-43;
 head(g,w,'同一个上态 · 两个出口',p);
 const xs=[w*.26,w*.74],cols=[p.alt,p.accent];
 line(g,w*.07,top,w*.93,top,p.ink,3);
 for(let j=0;j<2;j++){
  const aim=top+(b-top)*400/m.l[j],xx=xs[j];
  line(g,xx-w*.19,aim,xx+w*.19,aim,cols[j],3.5);
  arrow(g,xx,top+3,xx,aim-4,cols[j],4,16);
  const y=(top+aim)*.5;
  box(g,xx-65,y-16,130,32,p.bg,3);
  mid(g,xx,y,m.l[j]+' nm',22,cols[j],700);
  const v=s.view===0?'计数待定':Number(m.N[j].toFixed(1))+' 个';
  mid(g,xx,aim+23,v,20,p.sub,600,w*.45)
 }
}
function pairReading(g,w,h,p,s){
 const z=branch(s),top=65,b=h-59;
 let vals=[1,1];if(s.view===1)vals=z.N;if(s.view===2)vals=z.signal;if(s.view===3)vals=z.z;
 head(g,w,['只读波长','光子计数','能量型探测信号','校正后的光子数'][s.view],p,['位置示意','个','eV','个'][s.view]);
 const maxVal=s.view===0?1:s.view===2?3100:1000;
 line(g,16,b,w-16,b,p.thin,1.8);
 for(let j=0;j<2;j++){
  const col=[p.alt,p.accent][j],x=w*(.27+j*.46),y=b-(b-top-12)*vals[j]/maxVal;
  if(!s.view){line(g,x,y,x,b,col,6);glow(g,x,y+26,26,col,.3)}
  else{box(g,x-w*.105,y,w*.21,b-y,col,4);mid(g,x,y-17,fmt(vals[j],s.view===2?1:0),22,p.ink,600,w*.41)}
  mid(g,x,b+26,z.l[j]+' nm',21,col,650,w*.43)
 }
}
Q.addLab({
 code:'X10',sec:'5.1',anchor:'5.1.1',targets:['5.1.1','5.2.1'],title:'能量表和光子数，哪一个给出分支比',short:'谱线与计数',kind:'仪器校正',
 intro:'让 1000 个同样制备的原子各发出一个光子。两条支路共用上态，波长固定。改变分流比例和仪器响应，比较从信号直接读出的比例与校正值。',
 question:'两条线收到的光子数一样，能量型探测器的信号也一定相等吗？',
 steps:['只看波长。改变甲支路分支比，检查两个标记是否移动。','让两路各有 500 个光子，比较能量型信号与计数。','把乙响应降至 50%。先除以响应，再除以各自的单光子能量，检查校正结果。'],
 theory:[['先认分支','若上能级只通过两条通道辐射退激，两条通道的分支比分别为 A₁/(A₁+A₂) 和 A₂/(A₁+A₂)。同样的能级差可以配以不同的跃迁率。'],['不同的纵轴','真空波长 λ 对应光子能量 hc/λ。对第 i 条线，课堂把能量型仪器的信号规定为 Sᵢ = ηᵢNᵢhc/λᵢ。η 是已知的能量响应系数。'],['还原计数','将每路信号除以各自的 ηhc/λ，得到相应光子数。只有在同一上态、覆盖相同辐射条件且无再吸收等假设下，校正计数的比例才给出这里的分支比。']],
 transfer:'400 nm 与 600 nm 支路总光能相等、响应一致。哪一路光子更多？',
 answer:'每个 400 nm 光子的能量是 600 nm 光子的 1.5 倍。要有相等总光能，600 nm 支路的光子数应为另一支的 1.5 倍。',
 limit:'波长和分支比取假设例，发射数用期望计数。只改动跃迁率之比和探测响应，不模拟特定原子的实验数据。',refs:[['NIST · 谱线辐射强度与跃迁率','https://physics.nist.gov/Pubs/AtSpec/node17.html'],['NIST · 寿命和分支比','https://physics.nist.gov/Pubs/AtSpec/node18.html']],...data.light,
 initial:{ratio:50,eta:100,view:0},
 controls:[choice('view','比较什么',[[0,'波长'],[1,'计数'],[2,'能量信号'],[3,'校正计数']]),range('ratio','甲 · 分支比',5,95,5,'%'),range('eta','乙 · 相对响应',20,100,5,'%')],
 presets:[preset('只看线位',{ratio:50,view:0,eta:100}),preset('各有五百个',{ratio:50,view:1,eta:100}),preset('换成能量表',{ratio:50,view:2,eta:100}),preset('乙响应减半',{ratio:50,view:2,eta:50})],
 draw(g,s,e){pair(g,e,this,(...a)=>pairLevels(...a,s),(...a)=>pairReading(...a,s))},
 read(s){let z=branch(s);return {stats:[['甲 / 乙波长','400 / 600 nm'],['甲信号占比',s.view>=2?fmt(z.bare*100,2)+'%':'待测'],['校正甲占比',s.view===3?fmt(z.inferred*100,1)+'%':'待校正']],
 status:['这里的两条等高竖线只标波长，线高没有计数含义。','发光总数固定，按比例分配到两条支路。','短波单个光子能量较大。乙支路的响应还能调小。','校正既要考虑每个光子的能量，也要考虑仪器响应。'][s.view],
 extra:s.view===3?[['波长 (nm)','响应系数','单个光子 (eV)','信号 (eV)','还原计数'],...z.l.map((v,i)=>[v,i?s.eta/100:1,fmt(z.E[i]/z.N[i],4),fmt(z.signal[i],3),fmt(z.z[i],0)])]:[]}},
 snapshot(s){const r=branch(s);return {'甲支路分支比 (%)':s.ratio,'乙响应 (%)':s.eta,'甲计数':r.N[0],'乙计数':r.N[1],'甲能量信号 (eV)':r.signal[0],'乙能量信号 (eV)':r.signal[1],'校正甲分支比':r.inferred}}
});



function confounding(s){
 const amp=s.limit/100,target=s.shift/100,tol=s.err/100;
 return {amp,target,tol,lo:target-tol,hi:target+tol,can:Math.abs(target)<=amp+tol+1e-10}
}
function abPlate(g,w,h,p,s){
 head(g,w,'两条路径绕过磁通区',p,'示意剖面');
 const cx=w*.5,cy=h*.51,rx=(w-57)/2,ry=min(h*.295,w*.31),r=ry*.47;
 const upper=seq(121,(_,t)=>[cx-rx*cos(PI*t),cy-ry*sin(PI*t)]);
 const lower=upper.map(([x,y])=>[x,2*cy-y]);
 path(g,upper,p.accent,3.4);path(g,lower,p.accent,3.4);
 for(let row of [upper,lower])arrow(g,...row[51],...row[64],p.accent,3.5,12);
 dot(g,cx,cy,r,p.wash,p.sub,2);
 ring(g,cx,cy,r+6,p.alt,5);
 for(let n=0;n<6;n++){
  const t=n*PI/3,x=cx+r*.63*cos(t),y=cy+r*.63*sin(t);
  ring(g,x,y,6,p.accent,1.8);dot(g,x,y,2,p.accent)
 }
 mid(g,cx,cy,'Φ',min(31,r*.65),p.ink,650);
 const lineLen=ry*.27*(s.limit/60);
 if(lineLen>1)for(let sign of [-1,1])for(let angle of [1.1,2]){
  let x=cx+rx*cos(angle),y=cy+sign*ry*sin(angle);
  arrow(g,x,y,x,y+sign*lineLen,p.alt,2.4,8)
 }
 under(g,w,h,'小箭头仅指示待排查的局部偏转',p.sub,20)
}
function abBar(g,w,h,p,s){
 let m=confounding(s),W=w-75,X=a=>35+W*(a+.65)/1.3;
 head(g,w,'按条纹间距归一',p,'同一参考');
 let left=.35*h,right=.65*h;
 const bar=(y,l,r,label,c)=>{
   txt(g,10,y-34,label,21,c,{weight:630});line(g,X(-.61),y,X(.61),y,p.grid,2);
   box(g,X(l),y-10,max(2,X(r)-X(l)),20,c+'52',3);line(g,X(l),y-13,X(l),y+13,c,2.6);line(g,X(r),y-13,X(r),y+13,c,2.6)
 };
 bar(left,-m.amp,m.amp,'局部偏转最多可解释的范围',p.alt);
 bar(right,m.lo,m.hi,'观测区间',p.accent);
 line(g,X(m.target),left-14,X(m.target),right+18,p.ink,1.8,[5,6]);dot(g,X(m.target),right,5,p.ink);
 for(let x of [-.5,0,.5]){
   line(g,X(x),right+14,X(x),right+23,p.sub,1.25);
   mid(g,X(x),right+36,signed(x,1),17,p.sub,550,80)
 }
 under(g,w,h,m.can?'区间相交 · 还不能排除':'区间分开 · 仅靠此偏转不足',m.can?p.alt:p.accent,21)
}
Q.addLab({
 code:'A5',sec:'6.4',anchor:'6.4.2',targets:['6.4.2'],title:'观察到半个周期，怎样排除局部偏转',short:'屏蔽与漏场对照',kind:'误差范围',
 intro:'把条纹位移用条纹周期作单位。另给出局部漏场可能造成的最大等效偏移，判断单靠它能否解释读数。',
 question:'观察到半个周期的移动，就足以判断电子沿途没有受到局部磁场的作用吗？',
 steps:['选“约束较弱”，把观测区间与局部偏转能覆盖的范围对齐。','保持条纹读数不变，改用独立标定得到的更小上界。','选择“刚好接触”，缩小或放大读数半宽，看两段范围如何变化。'],
 theory:[['屏蔽针对什么','电子带电。若电子经过的地方有漏磁场，局部洛伦兹力可能影响传播。超导屏蔽的实验设计力图让磁通局限在电子不可达的区域。'],['把竞争解释写成范围','设条纹位移为 d，测量半宽 ε，单位都是条纹间距。独立校准给出，若只考虑局部场造成的表观偏移，其大小不超过 b。若 |d| > b + ε，则该机制本身不足以解释读数。'],['还需独立证据','区间相交只说明仍可能相容。区间分离也只能排除给定上界的局部偏移单独解释全部观测。需另查几何漂移、屏蔽质量、磁通状态和相位标定。']],
 transfer:'读数为 0.50 ± 0.02 个周期。若等效偏移上界是 0.48 个周期，还能排除这个解释吗？',
 answer:'不能。允许的偏转范围与测得区间在 0.48 处相接。要用该标准排除，上界须严格小于 0.48。',
 limit:'位移是相对同一参考亮纹、已跟踪级次的有符号位移。区间数值为辨析用假设。没有用实际漏场数据或模拟超导体屏蔽过程。',refs:[['日立研究组 · 超导屏蔽与电子干涉，图 1','https://www.hitachi.com/rd/research/materials/quantum/aharonov-bohm/index.html'],['密歇根大学 · 两路振幅与磁相位差','https://www.eecs.umich.edu/courses/eecs598/handouts/1006_phase_coherence.pdf']],...data.phase,
 initial:{shift:50,err:2,limit:60},
 controls:[range('limit','偏转可解释的上界',0,60,1,'',0,{format:v=>fmt(v/100,2)+' 周期'}),range('shift','观察到的位移',-50,50,1,'',0,{format:v=>signed(v/100,2)+' 周期'}),range('err','读数半宽',0,10,1,'',0,{format:v=>fmt(v/100,2)+' 周期'})],
 presets:[preset('约束较弱',{shift:50,err:2,limit:60}),preset('更小上界',{shift:50,err:2,limit:3}),preset('刚好接触',{shift:50,err:2,limit:48})],
 draw(g,s,e){pair(g,e,this,(...a)=>abPlate(...a,s),(...a)=>abBar(...a,s))},
 read(s){const z=confounding(s);return {stats:[['观测位移',signed(z.target,2)],['允许的半宽',fmt(z.tol,2)],['偏转上界',fmt(z.amp,2)],['两段范围',z.can?'相交':'分离']],status:'三项读数都以条纹间距为单位。用独立上界作对照，不能由位移本身反推出真实漏场。'}},
 snapshot(s){let z=confounding(s);return {'观测位移 (周期)':z.target,'观测下限':z.lo,'观测上限':z.hi,'偏转上界':z.amp,'单靠局部偏转':z.can?'未排除':'不足以解释'}}
});
Q.device.evidence={spark,branch,confounding};
})(globalThis.QM);


;
(function(Q){
'use strict';
const D=Q.device,{range,choice,preset,seq,txt,end,mid,box,path,line,dot,ring,crop,clip,fmt,arrow}=D;
const {PI,sqrt,exp,abs,min,max,cos,round,floor,ceil,log}=Math;
const pc=p=>fmt(p*100,1).replace(/\.0$/,'')+'%';
const pa={ink:'#203147',bg:'#faf5e9',accent:'#0c6864',alt:'#aa481b',sub:'#535e66',grid:'#cecabc',thin:'#a5a69f',wash:'#e9e6da'};
function bin(s){
 const a=s.wa*s.ha,b=s.wb*s.hb,sum=a+b,left=Math.abs(1-sum)<1e-12?0:1-sum;
 return {a,b,sum,left,valid:left>=0,out:abs(a-b)<1e-10?'两区相同':a>b?'甲区':'乙区'}
}
function dBounds(w,h,n){
 const x=n?63:73,X=w-(n?35:46),Y=n?361:320;return {x,X,Y,top:n?108:86,axis:t=>x+(X-x)*t/1.95}
}
function diagram(g,s,{w,h,narrow:n}){
 const v=bin(s),{x,X,Y,top,axis}=dBounds(w,h,n),p=pa;
 const span=s.wa+s.wb,maxH=max(s.ha,s.hb)*(s.shape?2:1),limit=max(2.5,ceil(maxH*2+.2)/2),dy=y=>Y-y*(Y-top)/limit;
 txt(g,21,30,'概率密度  /  nm⁻¹',n?23:24,p.ink,{weight:700});
 end(g,w-21,30,s.shape?'一组可能的分布':'按每箱均值绘制',n?21:23,p.sub);
 line(g,21,56,w-21,56,p.grid,1.8);
 for(let k=0;k<=limit;k+=limit>4.5?1:.5){
  const y=dy(k);line(g,x,y,X,y,p.grid,1.2);end(g,x-10,y,fmt(k,1).replace(/\.0$/,''),20,p.sub)
 }
 line(g,x,top,x,Y,p.ink,2);line(g,x,Y,X,Y,p.ink,2);
 for(let k=0;k<=1.8;k+=.1)line(g,axis(k),Y,axis(k),Y+(round(k*10)%5?5:12),p.ink,1.4);
 for(let i=0;i<=3;i++)mid(g,axis(i*.5),Y+27,String(i*.5),20,p.ink);
 end(g,X+14,Y+27,'x / nm',20,p.ink);
 function area(j,start,length,density){
   const col=j?p.alt:p.accent,lo=axis(start),hi=axis(start+length),y=dy(density);
   const curve=s.shape?seq(121,(_,u)=>[axis(start+length*u),dy(density*(1-cos(2*PI*u))) ]):[[lo,y],[hi,y]];
   path(g,[[lo,Y],...curve,[hi,Y]],null,0,col+'2b');
   path(g,[[lo,Y],...curve,[hi,Y]],col,3.4);
   if(s.shape){line(g,lo,y,hi,y,col,2.4,[6,6]);line(g,hi,y,hi,Y,col,1.5,[4,5])}
   if(!s.shape&&j)crop(g,lo,y,hi-lo,Y-y,()=>{for(let px=lo-(Y-y);px<=hi;px+=14)line(g,px,Y,px+(Y-y),y,col+'5f',1.6)});
   const u=(lo+hi)*.5,tag=j?'乙':'甲',ty=dy(density*(s.shape?2:1))-23;
   mid(g,u,Math.max(ty,72),tag,24,col,700);
 }
 area(0,0,s.wa,s.ha);area(1,s.wa,s.wb,s.hb);
 const z=axis(span);
 line(g,z,top,z,Y,pa.ink,1.8,[6,6]);dot(g,z,Y,8,p.bg);ring(g,z,Y,8,p.alt,3);
 const lineY=Y+70;
 for(let [col,title,m,d,v1]of [[p.accent,'甲',s.wa,s.ha,v.a],[p.alt,'乙',s.wb,s.hb,v.b]]){
  let idx=title==='甲'?0:1,xx=w*(n?.255:.26)+idx*w*(n?.49:.48);
  mid(g,xx,lineY,title+'　'+fmt(m,2)+' × '+fmt(d,2),n?23:25,col,650,w*.455);
  if(s.show)mid(g,xx,lineY+35,'= '+pc(v1),n?27:30,col,700);
  else mid(g,xx,lineY+35,'宽度 × 平均密度',n?19:22,p.sub,500,w*.435)
 }
 const by=h-87,l=24,r=w-24,width=r-l;
 if(!s.show){
  box(g,l,by,width,47,p.wash,5);
  mid(g,w*.5,by+23,'哪一块面积更大？',23,p.ink,600);
 }else if(v.valid){
  box(g,l,by,width,31,p.wash,5);
  box(g,l,by,v.a*width,31,p.accent,2);
  box(g,l+width*v.a,by,width*v.b,31,p.alt,2);
  mid(g,w/2,by+56,'甲乙合计 '+pc(v.sum)+'　·　其余区域 '+pc(v.left),n?21:23,p.ink,600,w-35)
 }else{
  box(g,l,by,width,45,'#f3e1d1',4);mid(g,w/2,by+22,'甲乙合计 '+pc(v.sum)+'，超过 100%',n?20:24,p.alt,700,w-38)
 }
}
Q.addLab({
 code:'D4',sec:'5.3',anchor:'5.3.5',targets:['5.3.5'],title:'哪一段能接到更多粒子',short:'区间与面积',kind:'读图推断',
 intro:'面对两段宽度不同的探测区，先比较高度，再把每段的平均密度换成概率。拖动乙区右端的圆点可改变区间宽度。',question:'甲区平均密度高四倍，乙区却宽五倍。相同制备下，哪一区的落点会更多？',
 steps:['先按高度预测。打开“显示面积”，比较两块面积并检查归一。','改变乙区宽度，找出两区概率恰好相等的位置。','切到“区间内起伏”。均值不变时，概率也能跟着峰高改变吗？'],
 theory:[['概率与单位','对一维归一化波函数，概率密度 ρ(x) = |ψ(x)|²。区间概率 P = ∫ρ(x)dx = Δx × 平均密度。nm 与 nm⁻¹ 相乘，概率没有量纲。'],
 ['均值能确定什么','区间均值只确定面积。用 u 表示从左端到右端的相对位置，示例曲线取 ρ̅[1 − cos(2πu)]。振荡部分在一个完整区间的积分为零。'],
 ['归一条件','两区不重叠，甲、乙的概率之和至多为 1。余量留给两区之外。若超过 1，就没有同时符合这些读数的归一化分布。']],
 transfer:'把甲区宽度改为 0.30 nm，其他三个数仍取题设值，这组读数能同时成立吗？',
 answer:'不能。甲区占 60%，乙区仍占 50%。两区互不重叠，合起来就超过了 100%。',
 limit:'矩形画的是区间均值。起伏曲线是满足同一均值的一例，不代表测得的波函数。每次改宽度都假定指定均值仍成立，比较的是不同候选分布。',
 refs:[['OpenStax 大学物理第 3 卷 · §7.1 区间概率与归一化','https://openstax.org/books/university-physics-volume-3/pages/7-1-wave-functions']],...pa,
 initial:{wa:.2,wb:1,ha:2,hb:.5,show:0,shape:0},
 controls:[choice('show','面积核对',[[0,'先做判断'],[1,'显示面积']]),range('wb','乙区宽度',.2,1.2,.05,'nm',2),range('wa','甲区宽度',.1,.6,.05,'nm',2),range('ha','甲区平均密度',.25,2.5,.25,'nm⁻¹',2),range('hb','乙区平均密度',.25,1.5,.25,'nm⁻¹',2),choice('shape','画法',[[0,'区间均值'],[1,'区间内起伏']])],
 presets:[preset('按题设读图',{wa:.2,wb:1,ha:2,hb:.5,show:0,shape:0}),preset('面积相等',{wa:.2,wb:.8,ha:2,hb:.5,show:1,shape:0}),preset('面积不变',{wa:.2,wb:1,ha:2,hb:.5,show:1,shape:1}),preset('检查归一',{wa:.3,wb:1,ha:2,hb:.5,show:1,shape:0})],
 pointer(s,{x,y,w,h,narrow:n}){const b=dBounds(w,h,n);if(y<b.top-45||y>b.Y+48)return;
  s.wb=clip(round(20*((x-b.x)/(b.X-b.x)*1.95-s.wa)),4,24)/20},
 draw:diagram,
 read(s){
  const v=bin(s),show=s.show;
  return {stats:show?[['甲区面积',pc(v.a)],['乙区面积',pc(v.b)],['两区之外',v.valid?pc(v.left):'无法归一']]:[['甲区宽度',fmt(s.wa)+' nm'],['乙区宽度',fmt(s.wb)+' nm'],['区间关系','互不重叠']],
   status:!show?'注意纵坐标的单位。先估计面积，再显示读数。':!v.valid?'面积和超过 1。请重新检查宽度和平均密度。':v.out==='两区相同'?'两块面积相同，概率相同。':'此时'+v.out+'的概率较大。剩余概率分布在两个区间以外。'}
 },
 snapshot(s){const v=bin(s);return {'甲区宽度 (nm)':s.wa,'甲区平均密度 (nm⁻¹)':s.ha,'乙区宽度 (nm)':s.wb,'乙区平均密度 (nm⁻¹)':s.hb,'画法':s.shape?'起伏':'分箱均值','甲区面积':+fmt(v.a,5),'乙区面积':+fmt(v.b,5),'可归一':v.valid?'是':'否','其余概率':v.valid?+fmt(v.left,5):''}}
});



// Electron count from the integral over two complementary half spaces.
// Sum of normalized three-dimensional Gaussians with fixed centres ±37 pm.
const pm={ink:'#eff6f1',bg:'#102637',accent:'#ffbf7a',alt:'#85e2d8',sub:'#afc7d0',grid:'#3a5664',thin:'#688793',wash:'#203b4a'};
function normal(u){
 if(u===0)return .5;
 // Five-term normal tail approximation (max. absolute CDF error under 8e-8, checked separately).
 const a=abs(u),t=1/(1+.2316419*a);
 const q=exp(-.5*a*a)/sqrt(2*PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
 return u<0?q:1-q
}
function profile(z,sigma){return (exp(-.5*((z-37)/sigma)**2)+exp(-.5*((z+37)/sigma)**2))/(sigma*sqrt(2*PI))}
function split(s){
 let a=normal((s.position+37)/s.width)+normal((s.position-37)/s.width),b=2-a;
 return {a,b,x:s.position,den:profile(s.position,s.width)}
}
function margGeom(w,h,n){
 const left=n?44:59,right=w-(n?29:40),top=64,base=n?274:243,mean=(left+right)*.5;
 const X=z=>mean+z*(right-left)/380;
 const bot=h-144;
 return {left,right,top,base,X,bot,mean}
}
function volume(g,s,e){
 const {w,h,narrow:n}=e,{left,right,top,base,mean,X,bot}=margGeom(w,h,n);
 const p=pm,{a,b,x}=split(s),sigma=s.width,cut=X(x),cy=(top+base)*.5;
 const Y=r=>cy-r*(base-top)/230;
 const lam=seq(225,(_,u)=>{let z=380*u-190;return {z,x:X(z),v:profile(z,sigma)}});
 const peak=max(...lam.map(r=>r.v));
 txt(g,22,30,'双中心密度截面',24,p.ink,{weight:700});
 end(g,w-22,30,'分界 z = '+x+' pm',22,p.alt);
 box(g,left,top,right-left,base-top,'#0a1928',3);
 crop(g,left,top,right-left,base-top,()=>{
  for(let i=1;i<=22;i++){
   const lev=peak*(i/23)**2;
   let segment=[];
   function fill(){
    if(segment.length<2){segment=[];return}
    const col='rgb('+[9+round(i*2.0),39+round(i*6.2),68+round(i*4.0)].join(',')+')';
    const poly=segment.map(r=>[r[0],Y(r[1])]).concat(segment.reverse().map(r=>[r[0],Y(-r[1])]));
    path(g,poly,i%5===0?'#92d0dc7d':'',i%5===0?1:0,col);segment=[];
   }
   for(let r of lam){
    if(r.v>lev)segment.push([r.x,sigma*sqrt(2*log(r.v/lev))]);else fill()
   }
   fill()
  }
  box(g,left,top,cut-left,base-top,'#ffb45e28');
  box(g,cut,top,right-cut,base-top,'#7dbddd15');
  for(let j of [-37,37]){dot(g,X(j),cy,6,p.bg);ring(g,X(j),cy,7,'#ffefd9',2)}
 });
 mid(g,left+34,top+28,'甲',25,p.accent,700);mid(g,right-34,top+28,'乙',25,p.alt,700);
 const bottomOfBlock=base+45,py=u=>bot-(bot-bottomOfBlock)*u/peak;
 for(let u of [0,.5,1])line(g,left,py(peak*u),right,py(peak*u),p.grid,1.4);
 const plot=lam.map(r=>[r.x,py(r.v)]);
 crop(g,left,bottomOfBlock-2,cut-left,bot-bottomOfBlock+4,()=>path(g,[[left,bot],...plot,[right,bot]],'',0,p.accent+'55'));
 crop(g,cut,bottomOfBlock-2,right-cut,bot-bottomOfBlock+4,()=>path(g,[[left,bot],...plot,[right,bot]],'',0,p.alt+'44'));
 path(g,plot,p.ink,2.8);line(g,left,bot,right,bot,p.sub,1.5);
 for(let z of [-150,-100,-50,0,50,100,150]){
  line(g,X(z),bot,X(z),bot+8,p.sub);if(!n||z%100===0)mid(g,X(z),bot+25,String(z).replace('-','−'),19,p.sub)
 }
 end(g,right+(n?4:8),bot+25,'z / pm',19,p.ink);
 line(g,cut,top,cut,base,'#ffffff',2.6);
 line(g,cut,bottomOfBlock,cut,bot,p.ink,2.2,[6,5]);
 path(g,[[cut-10,top-10],[cut+10,top-10],[cut,top+5]],null,0,p.ink);
 dot(g,cut,py(profile(x,sigma)),6,p.accent);ring(g,cut,py(profile(x,sigma)),6,p.bg,1.9);
 txt(g,left,base+21,'横向积分后的线密度',20,p.sub);
 end(g,right,base+21,'峰值 '+fmt(peak,4)+' pm⁻¹',n?18:20,p.sub);
 const row=h-67;
 line(g,24,row-28,w-24,row-28,p.grid,1.8);
 const unit=s.per?'':' 个',display=v=>s.per?pc(v*.5):fmt(v,2)+unit;
 mid(g,w*.25,row,'甲区　'+display(a),n?25:28,p.accent,700,w*.455);
 mid(g,w*.75,row,'乙区　'+(s.show?display(b):'？'),n?25:28,p.alt,700,w*.455);
 mid(g,w/2,h-23,s.per?'按电子总数归一　·　两区合计 100%':'平均电子数　·　全空间积分为 2',n?21:23,p.sub,500,w-30);
}
Q.addLab({
 code:'M8',sec:'7.1',anchor:'7.1.3',targets:['7.1.3'],title:'一刀分开，两边各有多少电子',short:'密度分区',kind:'积分与计数',
 intro:'移动白色分界线，比较两侧的平均电子数。上图是三维示意密度的轴向截面，下图已把垂直于横轴的两个方向积掉。',question:'中性双电子体系分成互补两区。甲区的平均电子数是 0.70，另一侧是多少？',
 steps:['先看甲区读数。算一遍乙区的平均电子数，再点“显示乙区”。','拖动竖线经过两个中心，找出平均电子数相等的位置。','保持分界不变，改为“电子占比”，比较纵轴积分和分母的变化。'],
 theory:[['积分对象','计入全部自旋后，电子数密度 n(r) 的全空间积分等于总电子数 N。左侧半空间的积分为 N甲，右侧为 N − N甲。分区平均值可以是小数。'],
 ['先降一维','在固定 z 的平面上积分，得到 λ(z) = ∬n(x,y,z) dx dy。它的单位是 pm⁻¹。沿 z 积分得到电子数。上图颜色只表示中心截面的局部高低，不能直接拿截面面积当电子数。'],
 ['双中心示意','在 z = ±37 pm 各放一个单位积分的球对称高斯分布，三个方向的标准差同为 σ。横向积分后，每个中心的线密度为 exp[−(z − z₀)²/(2σ²)] / (σ√(2π))。用累积分布计算左右数量。'],
 ['归一与计数','选“电子占比”时，分子是分区平均电子数，分母是 2。单次在甲区计到的电子数可以是 0、1 或 2，仅靠平均数不能求出三种结果各自的概率。']],
 transfer:'只知道甲区平均有 0.70 个电子，能推断它有 70% 的机会恰好含 1 个电子吗？',
 answer:'不能。若甲区的两种可能是 0 和 1，后者占 70% 可以得到均值 0.70。若可能是 0 和 2，后者占 35% 也能给出相同均值。',
 limit:'这是满足总电子数条件的双中心示意密度，没有求解氢分子基态。核距、宽度和截面色阶只用于教学比较。两图纵向比例不同。分区积分包含画面外的尾部，读数经四舍五入。',
 refs:[['IUPAC 化学术语金皮书 · 电子密度','https://goldbook.iupac.org/terms/view/E01986'],['Carrascal 等 · 两格点体系的占据与密度，第 6、7 页','https://dft.uci.edu/pubs/CFSB15.pdf#page=6']],...pm,
 initial:{position:-23,width:40,show:0,per:0},
 controls:[choice('show','遮盖读数',[[0,'只看甲区'],[1,'显示乙区']]),range('position','分界位置',-135,135,1,'pm'),range('width','分布宽度 σ',20,55,1,'pm'),choice('per','读数单位',[[0,'平均电子数'],[1,'电子占比']])],
 presets:[preset('读数 0.70',{position:-23,width:40,show:0,per:0}),preset('平分两侧',{position:0,width:40,show:1,per:0}),preset('拉开两峰',{position:23,width:22,show:1,per:0}),preset('归一到 1',{position:-23,width:40,show:1,per:1})],
 pointer(s,{x,y,w,h,narrow:n}){const b=margGeom(w,h,n);if(y<40||y>b.bot+24)return;s.position=clip(round(380*(x-b.mean)/(b.right-b.left)),-135,135)},
 draw:volume,
 read(s){const r=split(s);return {stats:[['甲区',s.per?pc(.5*r.a):fmt(r.a,2)+' 个'],['乙区',s.show?(s.per?pc(.5*r.b):fmt(r.b,2)+' 个'):'待核对'],['全空间',s.per?'100%':'2 个']],
  status:s.show?(s.per?'现在每个分区都除以总电子数 2。':'平均电子数来自体积分。移动分界，只改变两侧的分配。'):'先写出乙区的值。这里的分区读数是平均量。'}},
 snapshot(s){const q=split(s);return {'分界位置 (pm)':s.position,'分布宽度 (pm)':s.width,'甲区平均电子数':+fmt(q.a,6),'乙区平均电子数':+fmt(q.b,6),'甲区占比 (%)':+fmt(q.a*50,6),'乙区占比 (%)':+fmt(q.b*50,6),'分界处线密度 (pm⁻¹)':+fmt(q.den,9),'全空间电子数':2}}
});
D.partition={bin,split,normal,profile}
})(globalThis.QM);


;
(function(Q){
'use strict';
const D=Q.device,{range,choice,preset,seq,txt,end,mid,box,path,line,dot,ring,crop,clip,fmt,arrow,sphere}=D;
const {PI,sqrt,abs,min,max,cos,round}=Math;
const p={bg:'#eef3f1',ink:'#193244',accent:'#006966',alt:'#9c4317',sub:'#4f636c',thin:'#719397',grid:'#bfd0cd',wash:'#d8e6e2'};
function energy(k,x){return .0005*k*x*x}
function readout(s){
 const U=energy(s.k,s.x),tangent=s.k*s.x*.001,force=-tangent;
 return {U,tangent,force,shown:s.pull?tangent:force}
}
const signed=(x,n=2)=>(x>0?'+':x<0?'−':'')+fmt(abs(x),n);
function geo(w,h,n){
 const x=w*.20,eq=w*.604,q=w*.014,r=n?32:36,Y=n?146:136,lo=n?52:62,hi=w-35;
 const X=t=>lo+(hi-lo)*(t+10)/20,base=h-86,top=n?306:265,y=u=>base-u*(base-top)/8.4;
 return {x,eq,q,r,Y,lo,hi,X,base,top,y}
}
function draw(g,s,{w,h,narrow:n}){
 const v=readout(s),{x,eq,q,r,Y,lo,hi,X,base,top,y}=geo(w,h,n);
 const current=eq+s.x*q,col=s.pull?p.alt:p.accent;
 txt(g,22,29,s.pull?'保持静止所需的外力':'右原子所受相互作用力',n?22:24,p.ink,{weight:650});
 end(g,w-22,29,'Δr = '+signed(s.x,1)+' pm',n?21:24,p.ink);
 line(g,20,56,w-20,56,p.grid,1.6);
 const dark=['#cef1ff','#598ead','#193755'],light=['#d9fff9','#539e98','#184551'];
 const rod=g.createLinearGradient(0,Y-7,0,Y+7);rod.addColorStop(0,'#567d89');rod.addColorStop(.4,'#cfdfdf');rod.addColorStop(1,'#67828d');
 box(g,x,Y-7,current-x,14,rod);
 line(g,eq,Y-56,eq,Y+61,p.thin,1.8,[5,5]);
 g.save();g.setLineDash([5,4]);g.strokeStyle=p.thin;g.lineWidth=2;g.beginPath();g.arc(eq,Y,r,0,2*PI);g.stroke();g.restore();
 for(let [a,d]of [[x,dark],[current,light]]){
  g.save();g.scale(1,.24);dot(g,a+2,(Y+r+8)/.24,r*.97,'#123b5220');g.restore();
  sphere(g,a,Y,r,d)
 }
 mid(g,x,Y+67,'固定',20,p.sub);
 mid(g,eq,Y+67,'平衡位置',20,p.sub);
 if(v.shown&&s.show){
  const k=Math.sign(v.shown),start=current+k*(r+6),len=min(.15*w,abs(v.shown)*.083*w+14);
  arrow(g,start,Y,start+k*len,Y,col,5,14)
 }
 mid(g,current,Y-r-24,s.show?signed(v.shown,3)+' nN':'方向？',n?22:23,col,700);
 const sy=n?239:218;line(g,20,sy,w-20,sy,p.grid,1.6);
 txt(g,22,sy+25,'势能增量 / 10⁻²¹ J',n?21:22,p.ink,{weight:600});
 end(g,w-22,sy+25,'k = '+s.k+' N/m',n?21:23,p.ink,650);
 for(let i=0;i<=8;i+=2){line(g,lo,y(i),hi,y(i),p.grid,1.2);end(g,lo-11,y(i),i,20,p.sub)}
 for(let j=-10;j<=10;j+=5){line(g,X(j),top,X(j),base,j?p.grid:p.thin,j?1.2:1.7,j?[4,5]:null);mid(g,X(j),base+20,String(j).replace('-','−'),20,p.ink)}
 line(g,lo,base,hi,base,p.ink,1.7);
 const pixels=k=>seq(241,(_,t)=>[X(-10+20*t),y(energy(k,-10+20*t))]);
 if(s.k!==80)path(g,pixels(80),p.thin,2.4,'',[5,6]);
 path(g,pixels(s.k),p.accent,4);
 const sx=X(s.x),py=y(v.U);
 crop(g,lo,top,hi-lo,base-top+2,()=>{
  const tangent=t=>[X(t),y(v.U+(t-s.x)*v.tangent)];
  path(g,[tangent(s.x-5),tangent(s.x+5)],p.alt,3.4);
  line(g,sx,base,sx,py,p.ink,2,[5,3])
 });
 dot(g,sx,py,8,p.bg);ring(g,sx,py,8,p.alt,3.2);
 txt(g,lo-18,h-23,s.k===80?'橙线为切线':'虚线参考 k = 80 N/m',n?19:22,p.sub);
 end(g,hi+7,h-23,'间距变化 Δr / pm',n?20:22,p.ink);
}
Q.addLab({
 code:'M9',sec:'7.1',anchor:'7.1.4',targets:['7.1.4'],title:'拉开一对原子，力朝哪里',short:'势能斜率与力',kind:'方向判断',
 intro:'固定左原子，拖动右原子或势能曲线上的圆点。先按切线判断力的方向，再切换到维持静止所需的外力。',question:'从平衡位置把间距拉大 5 pm，势能曲线的斜率为正。右原子受到的相互作用力也为正吗？',
 steps:['约定间距增大为正，先预测恢复力方向，点“显示力”。','保持原子间距不变，切换到“平衡外力”。比较两个符号。','压缩同样的距离，再把刚度加倍，分别比较能量和力。'],
 theory:[['坐标和符号','左原子固定，右原子向右为正。令 x = Δr = r − r₀。在平衡位置附近，势能对位移的一阶项为零，保留二阶项 ΔU ≈ kx²/2。'],
 ['相互作用力','右原子沿间距坐标的力 F = −dU/dr ≈ −kx。把它静止保持在当前位置，另需加 F外 = −F。切线代表能量的导数。'],
 ['单位检查','1 pm = 10⁻¹² m。读图时纵轴一格单位是 10⁻²¹ J，它除以 1 pm 正好得到 1 nN。灰色虚线保留 k = 80 N/m 的能量曲线，用同一把尺比较。']],
 transfer:'从平衡点向两边各移动 5 pm，再将刚度增至原来的两倍，哪两次势能相同？',
 answer:'在刚度相同时，等量拉伸与压缩的势能增量相同，恢复力方向相反。位移不变时将刚度加倍，势能增量和力的大小也都加倍。',
 limit:'一维谐近似，仅讨论小位移的局部势能，未模拟断键或热运动。球和间距放大示意。力箭头只指示方向与相对变化，精确大小看读数。大变形可转到 M1 比较莫尔斯势。',
 refs:[['OpenStax 大学物理第 1 卷 · §8.4 势能图、力与平衡','https://openstax.org/books/university-physics-volume-1/pages/8-4-potential-energy-diagrams-and-stability']],...p,
 initial:{k:80,x:5,pull:0,show:0},
 controls:[choice('show','方向核对',[[0,'先预测'],[1,'显示力']]),choice('pull','比较两种力',[[0,'相互作用力'],[1,'平衡外力']]),range('x','间距变化',-10,10,.5,'pm',1),range('k','局部刚度',20,160,5,'N/m')],
 presets:[preset('拉开 5 pm',{k:80,x:5,pull:0,show:0}),preset('压缩 5 pm',{k:80,x:-5,pull:0,show:1}),preset('刚度加倍',{k:160,x:5,pull:0,show:1}),preset('保持静止',{k:80,x:5,pull:1,show:1})],
 draw,
 pointer(s,{x,y,w,h,narrow:n}){let r=geo(w,h,n);if(y<57||y>r.base+40)return;let u=y>r.top-33?20*(x-r.lo)/(r.hi-r.lo)-10:(x-r.eq)/r.q;s.x=clip(round(u*2),-20,20)/2},
 read(s){const v=readout(s);return {stats:[['势能增量',fmt(v.U,3)+' × 10⁻²¹ J'],['势能斜率',signed(v.tangent,3)+' nN'],[s.pull?'平衡外力':'相互作用力',s.show?signed(v.shown,3)+' nN':'待核对']],status:!s.show?'右原子向右为正。先根据切线斜率判断所选力的方向。':!v.shown?'处于平衡位置，斜率与合力都为零。':(s.pull?'平衡外力':'相互作用力')+(v.shown>0?'指向右方。':'指向左方。')+(s.pull?'静止时，它抵消恢复力。':'恢复力指向平衡位置。')}},
 snapshot(s){const v=readout(s);return {'位移 (pm)':s.x,'刚度 (N/m)':s.k,'势能增量 (10⁻²¹ J)':+fmt(v.U,6),'恢复力 (nN)':+fmt(v.force,5),'平衡外力 (nN)':+fmt(v.tangent,5)}}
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
})(globalThis.QM,{"T2":[[3,"恒流剖面",{"mode":1,"pos":0,"gain":2,"reveal":false,"running":false}]],"T1":[[3,"后退 50 pm",{"gap":50,"phi":3.8,"amp":0,"time":0,"running":false,"logarithmic":0}],[4,"振动 10 pm",{"gap":0,"phi":4,"amp":10,"time":0,"running":true,"logarithmic":0}],[5,"振动 5 pm",{"gap":0,"phi":4,"amp":5,"time":0,"running":true,"logarithmic":0}]],"L1":[[3,"每圈保留约 95%",{"gain":1.11,"R":0.93,"lap":0,"running":false}]]});

