(function(Q){
'use strict';
const {cos,sin,PI,sqrt,exp,min,max,hypot,asin,acos,atan2,round,floor,abs}=Math;
const tau=2*PI,w=960,h=432,clamp=(x,l=0,r=1)=>Math.max(l,Math.min(r,x));
const mix=(a,b,k)=>a+(b-a)*k,steps=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const palette=['','#122c48','#0b313d','#f1f1ea','#1c1930','#f1edf4','#081d30','#091b2d'];
const rng=v=>()=>{v=(Math.imul(v|0,1664525)+1013904223)>>>0;return (v+.5)/4294967296};
const gradient=(g,x,y,a,b,c)=>{const d=g.createLinearGradient(x,y,a,b);c.forEach((color,i)=>d.addColorStop(i/(c.length-1),color));return d};
function rect(g,x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
function circle(g,x,y,r,c,edge=null,width=2){
 if(!(r>0))return;g.beginPath();g.arc(x,y,r,0,tau);
 if(c){g.fillStyle=c;g.fill()}if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke()}
}
function poly(g,pts,c,z=2,fill=null,dash=null){
 if(!pts.length)return;g.save();if(dash)g.setLineDash(dash);
 g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(z&&c){g.strokeStyle=c;g.lineWidth=z;g.stroke()}g.restore();
}
const line=(g,x,y,X,Y,c,z=2,dash=null)=>poly(g,[[x,y],[X,Y]],c,z,null,dash);
function type(g,x,y,str,z,c,align='left',bold=500,cap=0){
 bold=Math.round(bold/100)*100;
 g.save();g.font=bold+' '+z+'px "Microsoft YaHei","Segoe UI Symbol","PingFang SC",sans-serif';g.textAlign=align;g.textBaseline='middle';
 if(cap&&g.measureText(str).width>cap)g.font=bold+' '+(z*cap/g.measureText(str).width)+'px "Microsoft YaHei","Segoe UI Symbol","PingFang SC",sans-serif';
 g.fillStyle=c;g.fillText(String(str),x,y);g.restore()
}
function glow(g,x,y,r,c,opacity=1){
 const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(.35,c+'60');d.addColorStop(1,c+'00');
 g.save();g.globalAlpha*=opacity;rect(g,x-r,y-r,r*2,r*2,d);g.restore();
}
function arrow(g,x,y,X,Y,c,z=3,h=14){
 const length=hypot(X-x,Y-y);if(length<.8)return;
 const q=min(h,length*.6),a=(X-x)/length,b=(Y-y)/length,L=X-q*a,D=Y-q*b;
 line(g,x,y,X-.75*q*a,Y-.75*q*b,c,z);
 poly(g,[[X,Y],[L-.48*q*b,D+.48*q*a],[L+.48*q*b,D-.48*q*a]],null,0,c)
}
function alpha(g,x,f){g.save();g.globalAlpha*=clamp(x);f();g.restore()}
function seedStars(g,count,seed=120){
 let random=rng(seed);
 for(let i=0;i<count;i++){const x=w*random(),y=h*random(),z=random();circle(g,x,y,.3+z*1.3,z>.97?'#e1f7ffcb':'#b5d2ff58');if(z>.985)glow(g,x,y,11,'#94d5ff',.43)}
}
function sphere(g,x,y,r,colors){
 const d=g.createRadialGradient(x-.32*r,y-.44*r,0,x,y,r);
 colors.forEach((col,i)=>d.addColorStop(i/(colors.length-1),col));circle(g,x,y,r,d);
}
function arrowTag(g,x,y,ww,value,unit,c,ink){
 type(g,x,y,value,39,c,'left',700,ww);
 type(g,x,y+41,unit,26,ink,'left',500,ww)
}
const settings=[null,
 {keys:['圆轨道','偏心率 1/3','偏心率 0.6'],default:1,lab:'K1',ranges:[0,1/3,.6],name:'比较两段等时轨迹',note:'近、远端各取 0.10 个周期，示意孤立二体。'},
 {keys:['基准波','场幅加倍','频率加倍'],default:0,lab:'W1',ranges:[[1,1],[2,1],[1,2]],name:'改变行波的参数',note:'真空平面波，电场与磁场分开缩放。'},
 {keys:['同质量','乙质量 ×4','乙质量 ×9'],default:1,lab:'G2',ranges:[1,4,9],name:'改变分子质量',note:'两箱温度与数密度均相同，粒子轨迹为慢放示意。'},
 {keys:['650 nm','450 nm','400 nm'],default:1,lab:'P1',ranges:[650,450,400],name:'照射同一光阴极',note:'单光子模型。逸出功固定为 2.20 eV，颜色仅作识别。'},
 {keys:['1 列波','4 列波','9 列波'],default:1,lab:'U2',ranges:[1,4,9],name:'让平面波逐列叠加',note:'等振幅、等波数间隔。峰值归一为 1，只截取一个重复区间。'},
 {keys:['7 个','209 个','6235 个'],default:0,lab:'F1',ranges:[7,209,6235],name:'在同一块屏幕上累计落点',note:'600 eV 双缝模拟，和 F1 初始批次一致，纵向只分开显示。'},
 {keys:['原位','退 10 pm','退 100 pm'],default:0,lab:'T1',ranges:[0,10,100],name:'调整针尖离表面的高度',note:'固定偏压，取 4 eV 有效势垒。距离与亮度为放大示意。'}
];
function eccentric(M,e){
 let E=M;for(let i=0;i<12;i++)E-=(E-e*sin(E)-M)/(1-e*cos(E));return E
}
function orbitData(e,i,start=0,end=1){
 const a=sqrt(1-e*e);
 const pts=steps(201,t=>{let E=eccentric(PI*i+(mix(start,end,t)-.5)*.2*PI,e);return [cos(E)-e,a*sin(E)]});
 const arc=pts.reduce((s,z,i)=>i?s+hypot(z[0]-pts[i-1][0],z[1]-pts[i-1][1]):s,0);
 return {pts,arc,area:.10*PI*a}
}
function data(n,x){
 switch(n){
 case 1:{const A=orbitData(x,0),B=orbitData(x,1);return {ratio:A.arc/B.arc,p:.10,report:'弧长比 '+(A.arc/B.arc).toFixed(2)+'\n面积相等'}}
 case 2:{return {amp:x[0],nu:x[1],I:x[0]*x[0],report:'平均能流 ×'+(x[0]*x[0]).toFixed(0)}}
 case 3:{const r=sqrt(x);return {momentum:r,events:1/r,p:1,report:'两箱平均压强相等'}}
 case 4:{const hv=1239.8419843320026/x,w=2.2;return {hv,k:max(0,hv-w),emitted:hv>w,report:hv>w?'最大动能\n'+(hv-w).toFixed(2)+' eV':'未能逸出'}}
 case 5:{const n=round(x);return {count:n,w:n===1?null:2*PI/n,report:n===1?'没有包络零点':'首个零点\nΔk·x = '+(2*PI/n).toFixed(2)}}
 case 6:{const t=round(x),f=Q.measure.histogram(Q.measure.population(1,12),t);return{counts:f,total:t,report:'中央格 '+f[32]+' 点'}}
 case 7:{const I=Q.device.model.current(x,4);return {I,report:'隧穿电流\n'+I.toFixed(2)+' pA'}}
 }
}
function orbit(g,e,a,time){
 let cx=292,cy=216,A=184,st=sin(-.27),ct=cos(-.27),b=sqrt(1-e*e);
 rect(g,0,0,w,h,gradient(g,0,0,w,h,['#0b192c','#172f47','#102035']));seedStars(g,620);
 const P=(x,y)=>[cx+A*(x*ct-y*st),cy+A*(y*ct+x*st)],focus=P(e,0),p=t=>P(cos(t),b*sin(t));
 glow(g,...focus,176,'#eabc78',.3);
 for(let k of [.55,.80,1.21,1.43])poly(g,steps(220,t=>P(e+(cos(t*tau)-e)*k,k*b*sin(t*tau))),'#88a9bd45',1.3,null,[3,8]);
 poly(g,steps(232,t=>p(t*tau)),'#a4b9ce',2);
 for(let j of [0,1]){
   const arc=orbitData(e,j),pts=arc.pts.map(z=>P(z[0]+e,z[1])),c=j?'#7cd2f0':'#ffd395';
   poly(g,[focus,...pts,focus],c,1.6,c+'40');
   poly(g,pts,c,5);
   let X=pts[round(200*(time||.5))];
   glow(g,...X,23,c,.75);
   sphere(g,...X,10,j?['#fff','#89e3ff','#1d627e']:['#fffcef','#f6cd85','#af692e']);
 }
 glow(g,...focus,63,'#ffbc61',.87);sphere(g,...focus,20,['#fffdea','#ffe264','#e57c18']);
 type(g,40,44,'等时间隔',27,'#d5e7f1','left',600);type(g,w-42,44,'每段 0.10 T',29,'#f6f8f7','right',600);
 const r=[orbitData(e,0).arc,orbitData(e,1).arc];
 for(let i=0;i<2;i++){
   let y=145+i*124,col=i?'#7cd2f0':'#ffd395';
   type(g,571,y-19,i?'远端':'近端',29,col,'left',600);
   type(g,914,y-19,r[i].toFixed(3)+' a',33,'#f0f7ff','right',600);
   rect(g,571,y+12,343,10,'#4c6680');rect(g,571,y+12,343*r[i]/1.17,10,col)
 }
 type(g,571,367,'阴影表示扫过的面积',28,'#c4dce9');
}
function wave(g,x,a,time){
 const E='#91eaff',B='#ffbd7d',base='#78a0ab',ink='#ecfdff';
 rect(g,0,0,w,h,gradient(g,0,0,550,500,['#082432','#0b2730','#0e3a40']));
 const transform=(t,y,z)=>[59+838*t+z*.61,239-60*t-y-z*.45];
 const y=t=>x[0]*61*sin(PI*4*x[1]*t-PI*2*time+.07);
 for(let j=-5;j<=5;j++){
   let z=j*26;line(g,...transform(0,0,z),...transform(1,0,z),'#4f8a8d56',1.2)
 }
 for(let j=0;j<=20;j++){
   let t=j/20;line(g,...transform(t,0,-130),...transform(t,0,130),'#4f8a8d65',1.4)
 }
 for(let [c,shape]of [[B,t=>transform(t,0,y(t))],[E,t=>transform(t,y(t),0)]]){
  const pts=steps(245,shape);
  for(let j=0;j<240;j++){
   let t=j/244,u=(j+1)/244;
   poly(g,[transform(t,0,0),pts[j],pts[j+1],transform(u,0,0)],null,0,c+'17');
  }
  for(let j=0;j<=66;j++){let t=j/66;
   if(j%3)line(g,...transform(t,0,0),...shape(t),c+'77',1.1);else arrow(g,...transform(t,0,0),...shape(t),c+'e6',2.3,10)
  }
  g.save();g.shadowColor=c;g.shadowBlur=9;poly(g,pts,c,3.4);g.restore();
 }
 arrow(g,...transform(-.015,0,0),...transform(1.042,0,0),'#ebffff',2.3,15);
 type(g,40,42,'电场 E',29,E,'left',600);
 type(g,194,42,'磁场 B',29,B,'left',600);
 type(g,916,43,(400*x[1]).toFixed(0)+' THz  ·  '+(10*x[0]).toFixed(0)+' V/m',28,ink,'right',600);
 type(g,39,388,'传播方向',26,ink);
 arrow(g,177,388,300,388,ink,2.6,14);
 type(g,917,388,'波长 '+(749.481145/x[1]).toFixed(1)+' nm',28,'#bedee0','right',500)
}
function gas(g,x,a,time){
 const bg='#f1f1e9',cold='#126772',warm='#9e421f',ink='#133945',L=365,H=202,Y=89,r=sqrt(x);
 rect(g,0,0,w,h,gradient(g,0,0,w,h,['#eaf2ef','#f6efe3']));
 type(g,44,44,'同温度  ·  同数密度',29,ink,'left',600);type(g,916,44,'单原子理想气体',27,'#475f64','right');
 for(let i=0;i<2;i++){
   const X=48+488*i,k=i?r:1,col=i?warm:cold,rand=rng(120+i);
   rect(g,X,Y,L,H,i?'#fffdf7':'#f6fcfa');
   for(let n=0;n<4;n++)line(g,X+n*L/4,Y,X+n*L/4,Y+H,'#bdceca45',1);
   poly(g,[[X,Y],[X,Y+H],[X+L,Y+H],[X+L,Y],[X,Y]],'#63858a',3.1);
   const speed=232/k,t=time*2.5;
   const bounce=v=>1-abs(1-(v-2*floor(v/2)));
   for(let n=0;n<25;n++){
    const u=rand(),v=rand(),θ=rand()*tau,speed1=speed*(.43+rand()*.75);
    const q=dt=>[X+11+(L-22)*bounce(u+(dt+t)*cos(θ)*speed1/(L-22)),Y+11+(H-22)*bounce(v+(dt+t)*sin(θ)*speed1/(H-22))];
    const z=q(0);poly(g,steps(9,a=>q((a-1)*.145)),col+'94',2.5);
    if(z[0]>X+L-19)line(g,X+L+4,z[1]-8,X+L+4,z[1]+8,col,4);
    sphere(g,...z,6.6,i?['#ffe9c9','#d57948','#853612']:['#c4f6f2','#41969c','#075865'])
   }
   const xx=X+L+26;
   rect(g,xx-6,Y,12,H,'#d2d9cf');rect(g,xx-6,Y+H*.25,12,H*.75,col);
   for(let z=0;z<9;z++)line(g,xx+9,Y+H*z/8,xx+16,Y+H*z/8,'#365965',1.9);
   type(g,X,Y+H+43,(i?'乙':'甲')+'  ·  质量 ×'+(k*k).toFixed(0),29,col,'left',650);
   type(g,X,Y+H+90,'平均冲量 ×'+k.toFixed(1),26,ink);type(g,X+L+24,Y+H+90,'撞壁率 ×'+(1/k).toFixed(2),26,ink,'right');
 }
}

function tube(g,x,a,u){
 const bg='#1c1930',cold='#afc4eb',ink='#fbfafe';
 const light=x<415?'#ce99ff':x<520?'#97dfff':'#ff9580';
 rect(g,0,0,w,h,gradient(g,0,0,w,h,['#24182e','#101829','#211934']));
 glow(g,338,287,248,'#b95934',.3);
 const X=297;
 g.save();g.beginPath();g.rect(0,0,602,h);g.clip();
 const point=(j,k)=>[X+j*39+k*14,322+k*26-j*4];
 for(let k=-1;k<=5;k++)for(let j=7;j>=-8;j--){
    const [xx,yy]=point(j,k);
    const hot=k<=1&&abs(xx-X)<117;
    sphere(g,xx,yy,23,hot?['#fff8d7','#d58159','#542726']:['#f2dcca','#975c42','#371b1d']);
    if(yy<425)line(g,xx-5,yy-2,xx+5,yy-2,'#ffd6b356',1.7)
 }
 g.restore();
 const sl=330/x;
 const xn=t=>85+209*t,yn=t=>54+219*t;
 for(let k=-2;k<=2;k++){
   const pts=steps(159,t=>[xn(t)+k*10,yn(t)+12*sin(tau*(6.2*sl*t-u*1.5)+k*.4)]);
   poly(g,pts,light+(k?'7c':'fe'),k===0?4:1.7)
 }
 arrow(g,200,133,228,162,light,3.1,13);
 type(g,32,30,round(x)+' nm',29,light,'left',700);
 for(let j=0;j<4;j++){
   if(!a.emitted)break;
   let t=(j*.21+u*.66+.16)%1;
   const f=35+175*sqrt(a.k),ang=(.21+j*.102)*PI;
   const p=t=>[X+54+f*t*cos(ang),255-f*t*sin(ang)];
   poly(g,[p(0),p(t)],cold+'4c',2,[5,7]);glow(g,...p(t),18,'#93dcff',.8);circle(g,...p(t),6.8,'#edfaff',cold,1.7)
 }
 if(!a.emitted)glow(g,X+26,273,63,light,.94);
 line(g,609,31,609,402,'#515173',1.7);
 type(g,647,46,'单光子能量',29,ink,'left',600);
 type(g,644,112,a.hv.toFixed(2)+' eV',47,light,'left',700);
 const Y=z=>355-48*z;
 rect(g,669,Y(a.hv),71,355-Y(a.hv),gradient(g,669,355,740,Y(a.hv),[light+'40',light]));
 line(g,634,355,928,355,cold,1.9);
 line(g,636,Y(2.2),936,Y(2.2),'#ffd693',2.8,[8,6]);
 type(g,764,Y(2.2)-26,'逸出功',25,'#ffd693','left',600);
 type(g,764,Y(2.2)+28,'2.20 eV',26,'#ffd693','left',600);
 type(g,644,395,a.emitted?'可有光电子逸出':'低于光电阈值',27,ink,'left',550)
}
function envelope(n,q){const a=q*.5;return abs(a)<1e-10?1:sin(n*a)/(n*sin(a))}
function packet(g,x,a,u){
 const c1='#434fb0',c2='#9c4671',ink='#292d53',N=round(x);
 rect(g,0,0,w,h,gradient(g,0,0,w,h,['#eceafd','#f3eff5','#e2e5f7']));
 const axis=t=>[69+816*t,234-39*t],Q=t=>(2*t-1)*PI,phase=t=>7*Q(t)-.9*u;
 const path2=t=>{let p=axis(t),r=119*envelope(N,Q(t));return [p[0]+.37*r*sin(phase(t)),p[1]-r*cos(phase(t))-.27*r*sin(phase(t))]};
 const env=(t,j)=>{let p=axis(t);return [p[0],p[1]+j*119*abs(envelope(N,Q(t)))]};
 for(let i=-3;i<=3;i++){let x=480+i*133;line(g,x-42,336,x+42,103,'#9ea4bd3d',1.45)}
 line(g,...axis(0),...axis(1),'#69799b',1.7,[6,7]);
 for(let k of [-1,1])poly(g,steps(333,t=>env(t,k)),c2+'ab',2.4,null,[5,5]);
 for(let i=0;i<=245;i++){
   let t=i/245;
   line(g,...axis(t),...path2(t),sin(phase(t))>0?'#4745af4c':'#9c46714c',1.4)
 }
 const pts=steps(500,path2);
 for(let i=1;i<pts.length;i++)line(g,...pts[i-1],...pts[i],sin(phase(i/499))>0?c1:c2,4.1);
 type(g,42,41,'复振幅',31,ink,'left',700);
 type(g,917,41,N+' 列波  ·  等振幅',27,c1,'right',600);
 type(g,42,390,'虚线为包络',26,ink);
 type(g,914,390,'峰值归一',26,ink,'right')
}
function events(g,x,a,u){
 const count=a.total,p=Q.measure.population(1,12),X=54,Y=86,L=852,H=177,ink='#e0f1f7';
 rect(g,0,0,w,h,gradient(g,0,0,0,h,['#112d3d','#0d2031','#051421']));
 type(g,49,42,'双缝同时开放',30,ink,'left',600);
 type(g,915,42,'累计 '+count+' 个电子',30,'#ffcf78','right',600);
 rect(g,X,Y,L,H,'#04101d');
 line(g,X,Y,X+L,Y,'#55778e',1.5);line(g,X,Y+H,X+L,Y+H,'#55778e',1.5);
 const r=count<=25?5.3:count<340?3.7:count<1400?2.3:1.55;
 for(let j=0;j<count;j++){
   const x=X+p.x[j]*L,y=Y+5+p.y[j]*(H-10);
   if(count<321)glow(g,x,y,r*4.6,'#6fcafa',.65);
   circle(g,x,y,r,count<400?'#d7fcff':'#9be5f5d0')
 }
 const M=Math.max(...a.counts),dx=L/65,top=280;
 for(let j=0;j<65;j++){
  const x=X+dx*j,y=(a.counts[j]/M)*81;rect(g,x+1,top+81-y,dx-1.7,y,j===32?'#ffcc7b':'#5db6cd')
 }
 line(g,X,top+81,X+L,top+81,'#87adbd',2);
 for(let [u,v]of [[0,'−0.46'],[.5,'0'],[1,'+0.46']])type(g,X+L*u,391,v,25,ink,u===0?'left':u===1?'right':'center');
 type(g,X+L*.71,391,'偏转角 / mrad',25,'#bbd3e5','center')
}
function probe(g,x,a,t){
 const D=Q.device,ink='#eef8ff',gold='#ffcc86';
 rect(g,0,0,w,h,'#081b2e');
 D.tipScene(g,543,h,D.palette.probe,{phi:4,delta:x,running:false});
 type(g,589,47,'隧穿电流',32,ink,'left',600);
 type(g,586,125,a.I.toFixed(2)+' pA',48,gold,'left',700,345);
 const v=a.I/50;
 for(let i=0;i<30;i++){
  rect(g,592+i*11,185,7,52,'#30465e');
  const progress=clamp(v*30-i);
  rect(g,592+i*11,185,7*progress,52,gold)
 }
 for(let i=0;i<=3;i++)line(g,592+i*109,246,592+i*109,258,'#87b3d2',2);
 type(g,587,291,'0',27,ink);type(g,922,291,'50 pA',27,ink,'right');
 line(g,589,331,922,331,'#385a79',1.4);
 type(g,588,380,'保留比例',26,'#bcd2e6');type(g,922,380,(a.I*2).toFixed(1)+'%',35,ink,'right',700)
}
const renderers=[null,orbit,wave,gas,tube,packet,events,probe];
function tween(n,i,j,u){
 const {ranges}=settings[n],a=ranges[i],b=ranges[j],k=ease(u);
 if(Array.isArray(a))return a.map((q,r)=>mix(q,b[r],k));
 if(n===6)return round(exp(mix(Math.log(a),Math.log(b),k)));
 return mix(a,b,k);
}
function draw(g,n,i,j,u){
 const t=clamp(u),v=tween(n,i,j,t),a=data(n,v);
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
 renderers[n](g,v,a,t);
 g.restore();return a;
}
Q.opening={settings,draw,data,orbitData,eccentric,envelope}
})(globalThis.QM);
