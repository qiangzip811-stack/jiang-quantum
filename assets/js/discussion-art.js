(function(scope){
'use strict';
// All of these panels are original teaching constructions, not photographs.
// Values are compared at common scales inside each pair unless the axis is labeled.
const C='#15354b',A='#006761',B='#a74718',Q='#526878',E='#d1dddf',T='#cce5df',O='#fae1cf',W='#fffefa';
const π=Math.PI,τ=2*π,cos=Math.cos,sin=Math.sin,exp=Math.exp;
const fmt=n=>Math.round(n*100)/100,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function fold(x){const k=x-2*Math.floor(x/2);return k>1?2-k:k}
function ball(t){
 const a=.25+.098*t,b=.25+.102*t,x=fold(a),y=fold(b);
 const ticks=Array.from({length:Math.max(0,Math.floor(b)-Math.ceil(a)+1)},(_,i)=>fold(Math.ceil(a)+i));
 return [Math.min(x,y,...ticks),Math.max(x,y,...ticks)]
}
function impacts(n){
 let seed=17741;
 function rand(){seed=(1664525*seed+1013904223)>>>0;return (seed+.5)/4294967296}
 let list=[];
 while(list.length<n){
  const u=2*rand()-1;
  if(rand()>Math.cos(π*3*u)**2*exp(-1.1*u*u))continue;
  list.push([u,rand()])
 }
 return list
}
function visual(sec,which=0,time){
 const v=which===1,z=which<0;
 const ink=v?B:A;
 let rows='',desc='',values=[];
 function line(x,y,u,w,c=Q,b=2,d=''){
  rows+=`<line x1="${fmt(x)}" x2="${fmt(u)}" y1="${fmt(y)}" y2="${fmt(w)}" stroke="${c}" stroke-width="${b}"${d?' stroke-dasharray="'+d+'"':''}/>`
 }
 function arrow(x,y,u,w,c=C,b=3){
  const a=Math.atan2(w-y,u-x);
  line(x,y,u,w,c,b);
  for(let i of [-1,1])line(u,w,u-10*cos(a+i*.54),w-10*sin(a+i*.54),c,b)
 }
 function dot(x,y,r=5,c=C,stroke='none',b=2){rows+=`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="${c}" stroke="${stroke}" stroke-width="${b}"/>`}
 function rect(x,y,w,h,c,border='none',r=0){rows+=`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" rx="${r}" fill="${c}" stroke="${border}" stroke-width="2"/>`}
 function label(x,y,t,c=C,size=19,anchor='middle',bold=0){
  rows+=`<text x="${fmt(x)}" y="${fmt(y)}" fill="${c}" font-size="${size}" text-anchor="${anchor}" font-weight="${bold?700:500}">${esc(t)}</text>`
 }
 function path(d,c,b=3,fill='none',attrs=''){rows+=`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${b}" ${attrs}/>`}
 function curve(n,fn,c,b=3,close='',f='none',attrs=''){path(seq(n+1,i=>(i?'L':'M')+fn(i/n).map(fmt).join(' '))+close,c,b,f,attrs)}
 function baseline(y=213){line(44,y,478,y,C,2)}
 const foot=(s,c=Q)=>label(260,247,s,c,18);
 switch(sec){
 case '1.1':{
  // F/F0 at the same r/r0. A small displacement keeps the two curves legible near r0.
  const xx=r=>73+(r-.65)*262,yy=F=>215-74*F;
  const r=v?2:1;values=[r,1/r**2,r];
  arrow(52,215,485,215);arrow(52,215,52,18);
  for(const n of [1,2]){line(xx(n),215,xx(n),yy(2.4),E,1.5,'5 5');line(52,yy(n),474,yy(n),E,1.5,'5 5');label(xx(n),240,n+'');label(35,yy(n)+6,n+'')}
  label(82,25,'F / F₀',C,18,'start');label(478,244,'r / r₀',C,18,'end');
  if(z){dot(xx(1),yy(1),7,C);label(278,yy(1)-13,'两式都通过这里',Q,20);desc='两种力律在标定点完全相同';break}
  for(const j of [0,1]){
   const f=d=>j?d:1/d**2;
   curve(120,t=>[xx(.65+t*1.5),yy(f(.65+t*1.5))],j?B:A,3.3,'','none',j?'stroke-dasharray="9 5"':'');
   dot(xx(r),yy(f(r)),7,j?B:A,W)
  }
  label(339,46,'∝ r',B,20);label(298,160,'∝ 1/r²',A,20);
  desc=v?'在两倍半径处，两种力显著分开':'比较同一标定半径处的两条力律';break
 }
 case '2.1':{
  const p=v?2:1;values=[12*2/p,v?0:1];
  for(const j of [0,1,2]){line(55+205*j,58,55+205*j,205,E,1.5,'4 4');label(55+j*205,224,j*6+' cm')}
  line(54,185,466,185,C);label(50,32,'电场振幅',Q,18,'start');
  if(!z){
   curve(200,t=>[55+410*t,185-116*Math.abs(sin(p*π*t))],ink,3.5,'L465 185L55 185Z',v?O:T);
   dot(260,v?185:69,7,B,W);label(260,v?74:49,v?'波节':'波腹',B,19);if(v)arrow(260,84,260,156,B,1.7)
  }else label(260,126,'中点还没量',Q,23);
  for(let x of [55,465])dot(x,185,6,C);
  desc='相隔十二厘米的两个已知波节，中点'+(z?'待测':v?'是波节':'是波腹');break
 }
 case '3.1':{
  const n=v?3:1;values=[1,n/2,n/(n+2)];
  const pack=(x,height,color)=>{rect(x,204-height,62,height,color);line(x,204,x+62,204,C)};
  label(128,37,'低能级');label(359,37,'高能级');pack(97,118,A);
  label(128,151,'1',W,24);
  for(let j=0;j<n;j++){
   const x=328+(j-(n-1)/2)*76;pack(x,59,B);label(x+31,181,'½',W,25)
  }
  if(z)label(359,95,'还能多几个态吗？',Q,19);
  line(238,52,238,208,E,1.5,'5 5');
  label(128,238,'1 个态');label(359,238,n+' 个态');
  desc='柱高表示单态权重。低能级一个态，高能级'+n+'个态。';break
 }
 case '3.2':{
  const m=v?4:1,u=1/Math.sqrt(m);
  values=[m,u,m*u,u,m*u*u];
  line(62,59,62,169,C,7);line(458,59,458,169,C,7);line(69,104,451,104,E,2,'6 5');
  label(262,34,'同一温度 · 同一数密度',Q);
  dot(215,103,v?25:16,ink);
  label(215,151,v?'4m':'m',ink,21);
  arrow(248,103,248+155*u,103,ink,4);
  label(253+77*u,82,z?'u':v?'u / 2':'u',ink,20);
  line(64,189,456,189,Q);line(64,182,64,196,Q);line(456,182,456,196,Q);
  label(260,211,'L',Q);
  foot(z?'墙面上哪两个量要相乘？':v?'每次冲量 × 2　　撞击频率 × ½':'每次冲量 × 1　　撞击频率 × 1',ink);
  desc='两面墙之间长为 L，同温比较垂直方向的典型速率。';break
 }
 case '4.1':{
  const x=u=>62+191*u,y=u=>207-39*u*u;
  arrow(62,207,480,207);arrow(62,207,62,26);
  const part=(from,to,c,f)=>curve(72,t=>[x(from+(to-from)*t),y(from+(to-from)*t)],c,2.7,'L'+x(to)+' 207L'+x(from)+' 207Z',f);
  part(0,1,A,T);
  if(v)part(1,2,B,O);else curve(72,t=>[x(t+1),y(t+1)],Q,2.4,'','none','stroke-dasharray="6 5"');
  label(253,237,'ν₀');label(444,237,'2ν₀');label(80,37,'单位频率能量密度',Q,18,'start');
  label(183,151,z?'选定频带':'1 份',A);if(v)label(379,175,'7 份',B,22);
  values=[v?2:1,v?4:1,v?8:1];desc='经典谱按频率的平方上升。下方面积表示积分值。';break
 }
 case '4.2':{
  const y=q=>206-151*q,x=u=>72+(u-.74)*9500;
  const b=v?.03:0;values=[b,b<.05?0:b];
  line(72,28,72,206,C);line(72,206,475,206,C);rect(73,198.45,399,7.55,O);
  label(62,61,'1.0',C,19,'end');label(86,27,'电流 / nA',Q,18,'start');dot(x(.74),y(1),6,C);
  if(!z){
   path(`M72 55 L262 ${fmt(y(b))}L452 206`,ink,3.5);
   dot(262,y(b),5,ink);
   line(262,191,262,144,ink,1.5,'4 4');
   label(270,132,v?'仍有 0.03 nA':'真实电流为零',ink);
   rect(309,30,185,64,W,ink,6);
   label(401,69,'显示 0.0 nA',ink,21);
  }else label(290,103,'示值为零，电流呢？',Q,21);
  for(let u of [.74,.76,.78])label(x(u),238,u.toFixed(2)+' V');
  desc='纵轴底部的浅色区域是显示为零的范围。两种可能的曲线按读数构造。';break
 }
 case '4.3':{
  const k=v?.25:1;values=[4*k,1];
  label(252,31,'同一时长 · 相同探测效率',Q);
  const a=60,b=90,origin=[128,200];dot(...origin,7,C);
  arrow(36,200,108,200,C);line(128,200,292,200,E,2,'6 4');
  for(let d of [b,a]){
   let rad=π*d/180,x=128+115*cos(rad),y=200-115*sin(rad),h=d===a&&v?7:14;
   line(128,200,x,y,d===a?B:A,2.5);
   line(x+h*sin(rad),y+h*cos(rad),x-h*sin(rad),y-h*cos(rad),d===a?B:A,6);
   label(x+(d===a?34:-37),y+4,d+'°',d===a?B:A,18)
  }
  line(261,65,261,192,E);
  for(let j=0;j<2;j++){
   label(282,99+73*j,j?'90°':'60°',j?A:B,18,'start');
   if(!z)rect(326,76+j*73,38*values[j],29,j?A:B);else label(376,99+73*j,'？',Q)
  }
  foot('左为探头示意　　右为相对期望计数');
  desc='两只探头指向同一散射中心，比较小立体角下的计数。';break
 }
 case '5.1':{
  values=v?[200,200]:[300,100];baseline(205);
  for(let j=0;j<2;j++){
   const x=142+j*228,y=205-values[j]*.47;line(x,59,x,205,E,1.5,'5 5');
   if(!z){rect(x-8,y,16,205-y,j?B:A);label(x,y-12,values[j]+' 次',j?B:A,21)}
   else dot(x,205,6,j?B:A);
   label(x,239,j?'支路乙':'支路甲')
  }
  if(z)label(260,110,'两模型峰位相同，分支计数呢？',Q,21);
  desc='两个模型的对应谱线位置相同，柱高表示同一上能级的两支光子计数期望。';break
 }
 case '5.2':{
  const t=z?0:time??(v?500:1),[lo,hi]=ball(t),x=u=>52+416*u;
  values=[t,lo,hi];
  label(260,34,'两墙之间　·　经典小球',C,20);
  rect(42,68,10,110,C);rect(468,68,10,110,C);
  line(52,124,468,124,E,2,'7 6');
  if(t!==0){
   rect(x(lo),72,Math.max(.8,x(hi)-x(lo)),100,T);
   for(let i=0;i<=64;i++){const u=.098+.004*i/64;dot(x(fold(.25+t*u)),124,2.9,A)}
  }else{dot(x(.25),124,12,ink);arrow(x(.25)+22,124,x(.25)+92,124,ink)}
  for(let k=0;k<=4;k++){line(x(k/4),179,x(k/4),186,Q,1.4);label(x(k/4),207,k/4+'',Q,17)}
  foot(z?'位置 / m　　向右出发':'位置范围 '+lo.toFixed(3)+' 至 '+hi.toFixed(3)+' m',A);
  desc='在两墙间弹性反射，浅色带标出初速不确定造成的位置范围。演示点沿速度等距取样，不是量子概率。';break
 }
 case '5.3':{
  const e=v?100:0,q=Math.sqrt((100+e)/(400+e));values=[100+e,400+e,q];
  for(let j=0;j<2;j++){
   const y=73+j*112,u=3*Math.sqrt(((j?400:100)+e)/100);
   line(110,y,482,y,E);label(96,y+7,j?'400 V':'100 V',j?B:A,19,'end');
   if(z&&j)label(272,y+6,'?',Q,34);
   else curve(280,t=>[110+372*t,y-30*sin(τ*u*t)],j?B:A,3)
  }
  foot('横向比例固定　·　只比较波长');
  desc='相同初动能下，比较两种加速电压的波长，振幅只作示意。';break
 }
 case '5.4':{
  const angle=v?τ/3:0,x=238+144*cos(angle),y=177-144*sin(angle);
  values=[angle,(1+cos(angle))/2];
  if(!z){arrow(94,v?177:116,x,v?y:116,B,4.2);if(v)arrow(238,177,x,y,A,3.4);else arrow(238,177,x,177,A,2.8);
   label(v?301:301,v?115:155,'½',A,23);
   label(v?364:258,v?67:70,v?'合振幅模 ½':'合振幅模 1',B,20);
  }else{line(238,177,310,52,E,3,'6 4');label(315,94,'?',C,22)}
  arrow(94,177,238,177,C,3.2);dot(94,177,5,C);dot(238,177,4,C);
  label(165,205,'½',C,23);foot(z?'第二支箭头指向哪里？':v?'相对相位 120°':'两支箭头同向');
  desc='两支振幅箭头首尾相接，起点到终点的连线代表合振幅。';break
 }

 case '6.1':{
  const r=45;values=[1,.25,v?4:1,v?1:.25];
  for(let j=0;j<2;j++){
   const x=j?374:141,y=122,s=r*(j+1),c=j?B:A;
   dot(x,y,s,'none',c,v?9:1.8);
   line(x,y,x+s,y,c,2);dot(x,y,4.5,C);
   label(x+s/2,y-10,j?'2r':'r',c);
   if(!v)rect(x+s-8,y-8,16,16,j?O:T,c);
   label(x,242,j?'密度 ρ/4':'密度 ρ',c)
  }
  desc=v?'画的是等厚薄球壳的截面。球壳面积随半径平方增加。':'小方框表示体积相同的两个局部探测区。';break
 }
 case '6.2':{
  values=[400,200,100,v?.5:.25];
  const us=['+z 制备','保留 +x','再取 −z'];
  for(let j=0;j<3;j++){
   const x=90+j*170,c=j===2?B:A;
   if(!z&&j===(v?1:0))rect(x-70,50,140,157,T,'none',8);
   label(x,31,us[j],C,19);
   const n=z&&j?0:16/2**j;
   for(let k=0;k<n;k++)dot(x-37.5+k%4*25,81+(Math.floor(k/4)+(4-n/4)/2)*23,8,c);
   if(!n)label(x,125,'？',Q,24);
   label(x,190,z&&j?'待求':n*25+' 个',c,20);
   if(j<2)arrow(x+60,119,x+110,119,Q,2)
  }
  foot(z?'分母取在哪一步？':'浅色框表示分母　·　图中按期望值分组');desc='先制备自旋，再按两个方向接连筛选，浅框指出所用分母。';break
 }
 case '6.3':{
  const n=z?2:v?6235:7;
  rect(29,29,462,171,'#112b40','none',5);
  const list=impacts(n);values=[list.length];
  if(n<50)for(let [u,w]of list)dot(260+212*u,39+151*w,4.4,'#ffdda2');
  else path(list.map(([u,w])=>'M'+(260+212*u).toFixed(1)+' '+(39+151*w).toFixed(1)+'h.01').join(''),'#ffe3b0',2.9,'none','stroke-linecap="round" opacity=".87"');
  label(260,236,n.toLocaleString('en-US')+' 个事件　·　模拟抽样',Q,19);
  desc='程序模拟的局域探测点，累积后显出条纹，不是论文的原始落点。';break
 }
 case '6.4':{
  const d=v?1:.5;values=[d*τ,d];
  for(let j=0;j<2;j++){
   const y=48+j*92;
   label(80,y+33,j?'改变后':'原条纹',C,18,'end');
   if(z&&j){rect(98,y,392,55,W,E);label(304,y+35,'？',Q,21);continue}
   for(let k=0;k<245;k++){
    const i=Math.round(36+102*(1+cos(τ*(k/49-d*j))));rect(98+k*1.6,y,1.75,55,'rgb('+i+','+Math.min(245,i+12)+','+Math.min(250,i+25)+')')
   }
  }
  line(254.8,28,254.8,214,'#ca521e',3,'6 4');
  foot('虚线始终对着同一个像素');
  desc=z?'初态为均匀周期条纹。':'两幅等间距条纹的相位差为'+(v?'一个':'半个')+'周期。';break
 }
 case '7.1':{
  const nu=.30,Y=100,eff=Y*(1-nu)/((1+nu)*(1-2*nu));
  values=[v?eff:Y,nu];
  rect(78,57,113,144,'none',Q);
  rect(v?78:81.296,43,v?113:106.408,172,v?O:T,ink);
  if(v){rect(64,42,12,174,C);rect(193,42,12,174,C)}
  for(let p of [115,154]){
   arrow(p,57,p,14,ink);arrow(p,201,p,244,ink)
  }
  label(134,135,z?'？':v?'锁定':'自由',ink,22);
  if(v)label(220,139,'⊗',C,20);
  arrow(278,207,478,207);arrow(278,207,278,39);
  label(259,41,'σ',Q,19);label(485,225,'ε',Q,19);
  if(!z){
   if(v)line(278,207,460,87,A,2.4,'7 5');
   line(278,207,460,207-1.2*values[0],ink,4);
   label(375,32,values[0].toFixed(2)+' GPa',ink,20);
  }else label(380,123,'斜率？',Q,21);
  label(375,241,v?'面外也锁定':'两个横向同条件',Q,17);
  desc='试样变形放大示意，纵横向按同一比例放大。两横向边界相同，右图是轴向应力与应变关系。';break
 }
 case '7.2':{
  values=[0,v?1:0];
  rect(80,119,360,76,'#dbe6ee',C);
  for(const x of [80,354])rect(x,119,86,49,T,A);
  rect(166,123,188,12,A);
  rect(162,99,196,17,W,C);rect(162,82,196,14,ink);
  line(260,81,260,43,C);
  line(117,119,117,84,C);line(403,119,403,84,C);
  label(260,31,'栅压高于阈值',C);
  label(117,68,'源 0 V');label(403,68,z?'漏端？':v?'漏 +δV':'漏 0 V',C);
  if(v)arrow(343,129,178,129,W,3.6);
  label(260,185,z?'沟道已出现':v?'常规电流方向':'漏源净电流为零',C,17);
  foot('理想增强型 n 沟道　·　稳态');
  desc='栅极由绝缘层隔开，漏极电位决定已形成的沟道内是否有净电流。';break
 }
 case '7.3':{
  const b=v?20:0,m=v?132:7.2;
  values=[20-b,21-b,1];
  line(71,204,71,31,Q);line(71,204,481,204,Q);
  label(56,39,'mV',Q,17,'end');label(55,210,'0',Q,17,'end');
  const y=204-(20-b)*m;
  if(!z){
   path('M83 '+y+'H272V'+(y-m)+'H464',ink,4);
   for(let j=0;j<2;j++)label(172+195*j,y-m*j-18,values[j]+' mV',ink,20)
  }else label(285,122,'台阶有多高？',Q,24);
  label(172,235,'平行');label(368,235,'反平行');
  desc=v?'已扣除平行态电压，纵轴放大。':'纵轴从零开始，显示绝对电压。';break
 }
 case '7.4':{
  const g=v?1:.95,x=t=>56+51*t,y=p=>215-p*153;
  values=[g,g**8];
  line(56,37,56,215,Q);line(56,215,468,215,Q);line(56,y(1),464,y(1),E,2,'4 4');
  label(35,y(1)+5,'1');label(65,31,'同一参考面的功率比',C,18,'start');
  for(let t=0;t<=8;t++){
   if(t>0&&!z)line(x(t-1),y(g**(t-1)),x(t),y(g**t),ink,3);
   if(!t||!z)dot(x(t),y(g**t),5,ink);
   if(t%2===0)label(x(t),241,t+'',Q,17)
  }
  if(z)label(275,126,'8 圈后？',Q,22);else label(453,168,(100*g**8).toFixed(1)+'%',ink,23,'end');
  label(495,242,'圈',Q,17);desc='以开始时的功率为一，每经过一次完整往返记录一次功率。';break
 }
 case '7.5':{
  const f=t=>exp(-.5*((t-.5)/.16)**2),k=10.246334;
  values=[v?0:1000*Math.log(2)/(2*k),v?2:1,1000*Math.log(2)/(2*k)];
  label(34,35,'恒流针尖位置',C,18,'start');
  curve(120,t=>[44+432*t,112-60*f(t)],A,3.4);
  if(!z){
   curve(120,t=>[44+432*t,215-(v?0:60)*f(t)],B,3,'L476 231L44 231Z',O);
   if(v)for(let j=0;j<26;j++){const t=j/25;dot(49+422*t,207,2.6+3.8*f(t),B)}
   label(260,v?171:136,v?'中心 A = 2':'A = 1',B,18);
   label(475,32,'Δz = 33.82 pm',A,18,'end')
  }else{
   line(44,211,476,211,Q,2,'6 5');label(260,179,'表面形状？',Q,21)
  }
  label(260,253,z?'纵向放大示意':v?'中心电子贡献加倍，表面平坦':'几何轮廓抬高，电子因子不变',B,17);
  desc='上面是恒流下的针尖位置，下方是构造的表面轮廓，位移放大。';break
 }
 case '7.6':{
  values=[v?16:8,v?0:8,8];
  label(260,32,'相等质量　·　每半 0.125 kg',C,19);
  for(let j=0;j<2;j++){
    const x=57+j*203,w=values[j],c=w>8?O:w?T:W;rect(x,60,203,123,z?W:c,C);
    if(!z)for(let i=0;i<w;i++)dot(x+35+(i%4)*44,83+Math.floor(i/4)*25,6,w>8?B:A);
    else label(x+101,130,'？',Q,22);
    label(x+101,212,z?'待分配':w+' mGy',w>8?B:A,20)
  }
  foot('每个圆点表示沉积能量 0.125 mJ');
  desc='相同质量的两个区域，用圆点表示沉积能量，数目总和不变。';break
 }
 default:throw Error('unmapped section '+sec)
 }
 return {values,desc,svg:`<svg viewBox="0 0 520 268" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(desc)}" stroke-linecap="round" stroke-linejoin="round"><title>${esc(desc)}</title>${rows}</svg>`}
}
const lib={visual,ball,fold,impacts};
if(typeof module!=='undefined'&&module.exports)module.exports=lib;else scope.QMDiscussionArt=lib
})(globalThis);

