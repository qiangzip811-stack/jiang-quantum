(function(scope){
'use strict';
// SI constants from CODATA 2022. Values used by the rulers are expressed
// in eV, m, kg, N and A respectively. Conversion only at the display edge.
const C=Object.freeze({c:299792458,h:6.62607015e-34,e:1.602176634e-19,k:1.380649e-23,G:6.67430e-11,me:9.1093837139e-31,mp:1.67262192595e-27,u:1.66053906892e-27,a0:5.29177210544e-11,Eh:4.3597447222060e-18});
const {c,h,e,k,G,me,mp,u,a0,Eh}=C;
const photon=nm=>h*c/(nm*1e-9),hb=h/(2*Math.PI),ma=4.001506179129*u;
const kappa=Math.sqrt(2*me*4*e)/hb;
const wt={proton:mp,alpha:ma,silver:107.8682*u};
const beam={proton:'质子',alpha:'α 粒子',silver:'银原子模型'};
const superscript=n=>String(n).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
const format=(v,n=4)=>{
 if(!v)return '0';
 const a=Number(v.toPrecision(n)),q=Math.abs(a);
 if(q>=.001&&q<10000)return String(a).replace('-','−');
 const [p,d]=a.toExponential(n-1).split('e');
 return Number(p).toString().replace('-','−')+' × 10'+superscript(Number(d))
};
const multiple=(a,b)=>format(a/b,4)+' 倍';
const keyValues=(id,keys)=>Object.fromEntries(keys.map(k=>[k.id,k.init]));
const config=[
 {
  id:'energy',title:'能量',tag:'光子',chapter:2,base:'eV',domain:[-2,2],reference:4,main:2,
  ask:'同样一焦耳，换成极紫外光，光子会更多吗？',
  variable:{id:'nm',name:'可见光波长',min:400,max:700,step:5,init:500,unit:'nm'},
  choice:{id:'budget',name:'总能量',options:[[1,'1 J'],[1e-6,'1 μJ'],[1e-12,'1 pJ']],init:1},
  equation:'E = hc / λ',other:'N = Q / E',
  premise:'把真空中的单色光束按总能量 Q 比较。每个光子的能量由波长决定。表中的 kBT 仅作为能量标度。',
  challenge:'先估计极紫外光与可见光的单光子能量比。比较两束等能量的光时，为什么要把这个比值倒过来？',
  prompt:'若只把光束总能量减半，哪一行会变？',
  transfer:'单个光子的能量不随光束总能量变化，光子数的能量等效值减半。实际通过镜面或被材料吸收的数目，还取决于反射率与吸收率。',
  routes:[
   ['W1~0','先分开振幅与频率','调振幅，观察平均能流。把振幅和单个光子的能量区分开。'],
   ['P1~6','再用金属检验','固定逸出功，试着只提高功率。遏止电压会和电流一起变吗？'],
   ['E1~0','最后缩小曝光区','保持单位面积能量，缩小正方形。看看光子数的相对波动。']
  ],
  model(s){
   const v=photon(s.nm),x=photon(13.5),Q=s.budget;
   return {
    rows:[
     ['室温热能标度',k*300/e,'300 K 时的 kBT，不等同于粒子的总能量。'],
     ['近红外光子',photon(1064)/e,'取 1064 nm，作为固体激光的波长示例。'],
     ['所选可见光子',v/e,'当前真空波长 '+s.nm+' nm。滑块只改变波长。'],
     ['氢原子电离能',13.6,'定核、非相对论基态模型，按 13.6 eV 取近似。'],
     ['极紫外光子',x/e,'真空波长 13.5 nm。仅比较能量，不计算光刻分辨率。']
    ],
    output:[['可见光子数',format(Q/v)],['极紫外光子数',format(Q/x)]],
    result:'每个极紫外光子的能量约为可见光子的 '+multiple(x,v)+'。要凑成同样的总能量，可见光的光子数反而约为极紫外光的 '+multiple(x,v)+'。',
    caution:'光子数按能量换算，未考虑光源统计、传输损耗和计数效率。'
   }
  }
 },
 {
  id:'length',title:'长度',tag:'衍射',chapter:5,base:'m',domain:[-12,-7],reference:1,main:2,
  ask:'电子的波长接近针尖的一步，测量精度就相同吗？',
  variable:{id:'V',name:'电子加速电压',min:100,max:5000,step:100,init:3000,unit:'V'},
  choice:{id:'rel',name:'动量模型',options:[[0,'非相对论'],[1,'相对论修正']],init:0},
  equation:'λ = h / p',other:'K = eU',
  premise:'忽略初动能。非相对论下 p = √(2mₑK)。修正时用 pc = √[K(K + 2mₑc²)]。只改变电子加速电压。',
  challenge:'假如电压提高到原来的四倍，非相对论电子的波长会缩到原来的几分之几？',
  prompt:'波长和探针位移都约为十几皮米，能直接拿来比较分辨率吗？',
  transfer:'波长描述相位的空间周期，探针位移是仪器操作量。实际衍射还要看角分辨与标定，隧穿测量还要看振动、电子态和噪声。',
  routes:[
   ['D1~0','读屏上的直径','由衍射环和几何标定反算波长，核对内环与外环给出的值。'],
   ['atom~1s','看原子中的尺度','沿球壳半径统计同样制备的电子，定位最概然半径。'],
   ['T1~0','移动针尖','让针尖连续退两步。相同位移是否对应相同的电流差？']
  ],
  model(s){
   const K=e*s.V,classic=h/Math.sqrt(2*me*K),exact=h*c/Math.sqrt(K*(K+2*me*c*c)),val=s.rel?exact:classic;
   const pack=[['针尖的一步',1e-11,'选取 T1 的 10 pm 步长。这是位移，不能直接当成仪器分辨率。'],
    ['玻尔半径',a0,'定核的氢原子 1s 态，径向分布峰位在一个玻尔半径。'],
    ['电子波长',val,'电子经 '+s.V+' V 加速，按当前动量模型计算。'],
    ['石墨晶面间距',.123e-9,'D1 外环使用的晶面间距 0.123 nm。'],
    ['针尖参考间隙',.5e-9,'T1 教学模型选择的起始位置 500 pm。'],
    ['极紫外波长',13.5e-9,'取 E1 的真空波长 13.5 nm。']];
   return {rows:pack,output:[['电子波长',format(val*1e12)+' pm'],['相对论修正幅度',format(100*(classic-exact)/classic,3)+'%']],
    result:'在 '+s.V+' V 下，电子波长约是玻尔半径的 '+multiple(val,a0)+'。用相对论关系修正后，波长略短于非相对论估算。',
    caution:'修正幅度以非相对论波长为分母。两种模型共用电子质量和加速电压。'}
  }
 },
 {
  id:'mass',title:'质量',tag:'粒子束',chapter:3,base:'kg',domain:[-31,-24],reference:0,main:1,
  ask:'质量差了一千多倍，等动能时速度也差一千多倍吗？',
  variable:{id:'K',name:'每个粒子的动能',min:25,max:400,step:25,init:100,unit:'eV'},
  choice:{id:'particle',name:'和电子对照',options:[['proton','质子'],['alpha','α 粒子'],['silver','银原子']],init:'proton'},
  equation:'v = √(2K / m)',other:'p = √(2mK)',
  premise:'给两种自由粒子相同的平动动能。非相对论近似下，质量越大，速度越小，动量却越大。',
  challenge:'质量比翻到四倍，等动能速度比和波长比分别怎样变？先想清楚谁在分子、谁在分母。',
  prompt:'若直接让不同电荷量的粒子通过同一电势差，还能沿用等动能比较吗？',
  transfer:'当初动能可忽略，电场做功的大小是 |q|U。质子和 α 粒子的电荷量大小不同。中性银原子的平动也不能靠同样的静电加速获得。',
  routes:[
   ['G2~1','先看同温气体','单个粒子的质量变为四倍，比较均方根速率与压强。'],
   ['F2~3','再看电子的波长','把质量固定，改变动能。核对波长与动量的关系。'],
   ['S2~0','换成银原子束','比较屏上斑点的位置。质量还会通过飞行时间进入偏转模型。']
  ],
  model(s){
    const mass=wt[s.particle],name=beam[s.particle],v=Math.sqrt(2*s.K*e/me),u1=Math.sqrt(2*s.K*e/mass);
    return {rows:[
     ['电子',me,'自由电子静质量。'],['质子',mp,'质子静质量，不能把它与中性氢原子混用。'],
     ['α 粒子',ma,'氦-4 原子核，质量取 4.001506179129 u。'],['碳-12 原子',12*u,'静止、基态的自由中性碳-12 原子，质量为 12 u。'],
     ['银原子近似',107.8682*u,'与 S2 一致，按银的平均原子量取 107.8682 u，不分辨同位素。']],
     output:[['电子速度',format(v)+' m/s'],[name+'速度',format(u1)+' m/s']],
     result:name+'质量为电子的 '+multiple(mass,me)+'，等动能电子的速度约为它的 '+multiple(v,u1)+'。此时电子的波长也约是它的 '+multiple(v,u1)+'。',
     caution:'平动动能相同。各束的电荷量、加速电压和束流功率有各自的条件。'}
  }
 },
 {
  id:'force',title:'力',tag:'引力与原子键',chapter:1,base:'N',domain:[-11,-5],reference:0,main:2,
  ask:'两个 60 kg 质点相距一米，引力有多大？',
  variable:{id:'distance',name:'两个 60 kg 质点的间距',min:.5,max:3,step:.05,init:1,unit:'m'},
  choice:{id:'extension',name:'键的微小伸长',options:[[1,'1 pm'],[5,'5 pm'],[10,'10 pm']],init:5},
  equation:'F = Gm₁m₂ / r²',other:'|Fₖ| = k |Δr|',
  premise:'两质点只计牛顿引力。作为对照，M9 中的一条键在平衡位置附近按谐近似处理，局部刚度取 80 N/m。',
  challenge:'间距加倍而键的伸长保持不变时，引力和恢复力的比值怎样变？',
  prompt:'知道了 80 N/m，可以把它直接写入有限元的弹性模量一栏吗？',
  transfer:'刚度的单位是 N/m，模量的单位是 N/m²。要得到模量，还需给出几何、体积归一、受力方向与横向边界。',
  routes:[
   ['K3~0','从合力读出运动','先看到向左的合力，再检查速度是否立刻向左。'],
   ['M9~0','从能量曲线读出力','固定一个微小伸长，找势能曲线在这一点的斜率。'],
   ['M6~0','把条件带回材料','由单位初始体积的应变能读曲率，再改横向约束。']
  ],
  model(s){
   const F=G*60**2/s.distance**2,H=80*s.extension*1e-12;
   return {rows:[
    ['键的恢复力',H,'谐近似取 k = 80 N/m。这里比较绝对值，恢复力方向与伸长方向相反。'],
    ['原子尺度的库仑力',Eh/a0,'相距 a₀ 的点电荷 +e 与 −e 的经典力值，等于 Eₕ/a₀。'],
    ['质点间引力',F,'两个 60 kg 质点，相距 '+format(s.distance)+' m。'],
    ['1 mg 的重力',9.81e-6,'取当地重力加速度的示例值 9.81 m/s²。']],
    output:[['引力',format(F*1e9)+' nN'],['键的恢复力大小',format(H*1e9)+' nN']],
    result:'在给定条件下，引力约为单键恢复力大小的 '+multiple(F,H)+'。比较的是两个不同系统里的力值。',
    caution:'原子尺度的库仑力只作量级参照。它不表示 1s 态中的电子正在沿固定半径绕核运动。'}
  }
 },
 {
  id:'current',title:'电流',tag:'显微测量',chapter:7,base:'A',domain:[-12,-7],reference:2,main:0,
  ask:'电流很弱，意味着每毫秒只转移几个电子吗？',
  variable:{id:'dr',name:'针尖后退',min:0,max:150,step:5,init:10,unit:'pm'},
  choice:{id:'time',name:'计数时间窗',options:[[1e-6,'1 μs'],[1e-3,'1 ms'],[1,'1 s']],init:1e-3},
  equation:'Q = I Δt',other:'N = |Q| / e',
  premise:'用相同时间窗比较稳态电流的大小。T1 的教学模型取 I₀ = 50 pA、Φ = 4 eV，固定偏压与针尖，改变间隙。文献读数另列。',
  challenge:'先估算 2.4 nA 在 1 ms 内相当于几个元电荷。若把时间窗缩到 1 μs，电流和计数分别怎样变？',
  prompt:'相同时间窗内，电流翻倍能否单独证明样品表面升高了？',
  transfer:'电流还能受局域电子态和势垒影响。单独积分电流只是换算净转移电荷量，并未增加一种独立测量。',
  routes:[
   ['P1~0','先读电流表','固定入射光功率，比较发射与收集，辨别电流的来源。'],
   ['F1~1','再看单个计数','观察七个落点，再积累一批。有限计数与稳定分布要分开。'],
   ['T2~0','回到扫描图','让两个样品给出同样的电流，追问还有哪一个参量没有测。']
  ],
  model(s){
   const I=50e-12*Math.exp(-2*kappa*s.dr*1e-12),It=2.4e-9;
   return {rows:[
    ['移动后的隧穿电流',I,'I = I₀ exp(−2κΔs)，κ = √(2mₑΦ) / ℏ。当前只改间隙。'],
    ['针尖参考电流',50e-12,'T1 人为指定的起始电流，参考间隙 500 pm。'],
    ['石墨扫描设定',It,'Liu 等，1991，图 1a。图注给出 178 mV、2.4 nA。这是另一台仪器与样品的设定。'],
    ['光电管读数',36.29e-9,'P1 在 450 nm、1 μW、逸出功 2.20 eV、正向 0.20 V 时的模型显示值。']],
    output:[['模拟针尖 · 折算个数',format(I*s.time/e)],['文献设定 · 折算个数',format(It*s.time/e)]],
    result:'间隙增加 '+s.dr+' pm，模型电流为 '+format(I*1e12)+' pA。固定电流下，时间窗缩短一千倍，净转移电荷量也缩小一千倍。',
    caution:'这里算的是净转移电荷量折合的元电荷个数，允许有小数。没有模拟每一次探测，也不能把两个实验的设置拼成一条标定曲线。'}
  }
 }
];
function start(D){return keyValues(D.id,[D.variable,D.choice])}
function scan(id,s){
 const D=config.find(v=>v.id===id);
 if(!D)throw Error('单位组不存在');
 const {variable:v,choice:c}=D,a=s[v.id],b=s[c.id];
 if(!Number.isFinite(a)||a<v.min||a>v.max||!c.options.some(([x])=>b===x))throw Error('读数条件越界');
 const out=D.model(s);out.rows=out.rows.map(([name,x,note])=>({name,x,note,p:100*(Math.log10(x)-D.domain[0])/(D.domain[1]-D.domain[0])}));
 return out
}
const api={config,C,start,scan,format,superscript};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.QMScale=api
})(globalThis);

