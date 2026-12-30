(function(){
'use strict';
const {$,all,el,param,put,focusMode,saveFile,toast,label}=Classroom;
const M=QMAtom,A=QMAtomArt;
const id=k=>document.getElementById('at-'+k),act=k=>$('[data-act="at-'+k+'"]');
const zone=$('#atom');
if(!zone||zone.closest('[hidden]'))return;
const okOrb=k=>Object.hasOwn(M.states,k);
const first=okOrb(param('orb'))?param('orb'):'2pz';
let state=M.initial(first),batch,stats,dirty=0,frameId=0,printed=0,turning=false,lastFrame=0,angle=0,step=0,curveBox=null;
const projection=focusMode(zone,act('expand'),()=>request(7));
const none=window.matchMedia('(prefers-reduced-motion: reduce)');
const cvs=id('cloud'),slice=id('section'),curve=id('curve');
const g=cvs.getContext('2d',{alpha:false}),h=slice.getContext('2d',{alpha:false}),j=curve.getContext('2d');
const cache={surface:document.createElement('canvas')},cutCache={};
const fields={all:'完整投影',half:'剖开观察',layer:'薄层抽样',shell:'球壳抽样'};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const fmt=(v,d=2)=>Number(v.toFixed(d)).toString().replace('-','−');
const pct=v=>(v*100).toFixed(2)+'%';
const count=n=>n.toLocaleString('zh-CN').replaceAll(',',' ');
const short=v=>Math.abs(v)<=1e-28?'0':v>=.001?Number(v.toPrecision(4)).toString():v.toExponential(2).replace('e-',' × 10⁻').replace(/⁻(\d+)/,(_,a)=>'⁻'+[...a].map(n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]).join(''));
const text=(target,value)=>{const a=id(target);if(a&&a.textContent!==value)a.textContent=value};
const kbdStep=()=>M.states[state.key].step/5;
const showNotice=msg=>{
 text('message',msg);id('message').hidden=!msg;id('ask').hidden=!!msg;
 if(!msg&&step){step=0;label(act('tour'),'试一次对照')}
};
const nLabel=()=>['x','y','z'][M.axes[state.plane][2]];
function prepare(){
 batch=M.clouds(state.key,state.seed);
 stats=M.measure(state,batch);
 changed(7)
}
function setSpin(flag){
 turning=flag;act('spin').setAttribute('aria-pressed',String(flag));label(act('spin'),flag?'停转':'转动');
 lastFrame=0;if(flag)request(1)
}
function request(mask){
 dirty|=mask;if(!frameId)frameId=requestAnimationFrame(paint)
}
function paint(t){
 frameId=0;
 if(turning){
  if(!lastFrame)lastFrame=t;
  if(t-lastFrame>=1000/25){state.yaw=(state.yaw+(none.matches?8:21)*Math.min(t-lastFrame,100)/1000+540)%360-180;lastFrame=t;dirty|=1}
 }
 if(dirty&1){
  printed=A.cloud(g,state,batch,stats,cache);
  text('count','图内 '+count(printed)+' 点');
 }
 if(dirty&2)A.section(h,state,cutCache);
 if(dirty&4)curveBox=A.chart(j,state,batch);
 dirty=0;
  if(turning&&!document.hidden)request(0)
}
function press(group,choice){
 for(const a of all('[data-'+group+']',zone))a.setAttribute('aria-pressed',String(a.dataset[group]===choice))
}
function changed(mask=7){
 const s=state,o=M.states[s.key],den=stats.volume;
 for(let [name,current]of [['orb',s.key],['plane',s.plane],['view',s.view]])press(name,current);
 id('phase').checked=s.phase;id('guide').checked=s.guide;
 id('guide').disabled=s.view==='shell';
 text('ask',o.ask);text('view-label',fields[s.view]);
 const cut=nLabel()+' ≤ '+fmt(s.at)+' a₀';
 text('card',s.view==='half'?cut:'n = '+o.n+'　ℓ = '+o.l);
 text('plus',s.phase?'ψ 正':'密度');id('minus').hidden=!s.phase||s.key==='1s';text('minus','ψ 负');
 const x=M.axes[s.plane],names='xyz';
 text('point',names[x[0]]+' = '+fmt(s.px)+' a₀　'+names[x[1]]+' = '+fmt(s.py)+' a₀');
 text('density',short(den)+' a₀⁻³');
 text('distance',fmt(stats.radius,2)+' a₀ · '+fmt(stats.radius*M.A0,1)+' pm');
 const slider=id('offset');slider.min=-o.extent;slider.max=o.extent;slider.step=.1;slider.value=s.at;
 const here=nLabel()+' = '+fmt(s.at,1)+' a₀';text('displace',here);slider.setAttribute('aria-valuetext',here);
 const range=id('radius');range.max=String(o.extent-s.span);range.step='.025';range.value=s.start;
 text('range',fmt(s.start,3)+' a₀');range.setAttribute('aria-valuetext',fmt(s.start,3)+' 个玻尔半径');
 const shell=fmt(s.start,3)+' – '+fmt(s.start+s.span,3)+' a₀';text('band',shell);
 text('theory',pct(stats.theory));text('sample',pct(stats.around/stats.len));text('trials',count(stats.around)+' / '+count(stats.len));
 const whole='球壳积分与统计使用全部 '+count(stats.len)+' 次。';
 text('tail','主图只画 r ≤ '+o.extent+' a₀ 的点。超出图示范围 '+count(stats.edge)+' 点。'+whole);
 text('explain-title',o.name+' 的节点在哪里？');
 text('nodal',o.nodal);
 text('scale','径向节点 '+o.nodes[0]+' 个，角向节点 '+o.nodes[1]+' 个。主峰在 r ≈ '+fmt(o.maxR,3)+' a₀。图随轨道缩放，需对照标尺。');
 text('width','切片取数学平面，薄层保留离平面不足 '+fmt(stats.thick/2,3)+' a₀ 的点。本批有 '+count(stats.layer)+' 个点落入这层。平面上密度为零，不等于相邻区域没有概率。');
 text('lite-formula','Φ = '+o.psi+'。径向概率密度 p(u) = '+o.radial+'。');
 for(let a of all('.at-rule [data-line]'))a.classList.toggle('at-highlight',a.dataset.line===s.key);
 slice.setAttribute('aria-label',s.plane+' 切面，'+here+'。'+id('point').textContent+'，体密度 '+id('density').textContent+'。点击或按方向键移动。');
 curve.setAttribute('aria-label','球壳范围 '+shell+'，理论概率 '+pct(stats.theory)+'，抽样占比 '+pct(stats.around/stats.len)+'。左右键平移。');
 request(mask)
}
function adjust(patch,mask=7,preserve=false){
 Object.assign(state,patch);
 if(!preserve)showNotice('');
 stats=M.measure(state,batch);changed(mask)
}
function selectState(key){
 setSpin(false);step=0;label(act('tour'),'试一次对照');showNotice('');
 const seed=state.seed;state=M.initial(key);state.seed=seed;prepare();put('orb',key)
}
function setPlane(key){
 if(!Object.hasOwn(M.axes,key))return;
 setSpin(false);step=0;label(act('tour'),'试一次对照');adjust({plane:key,at:0,px:0,py:0,view:state.view==='shell'?'all':state.view,guide:true})
}
function shiftRadius(u){
 u=clamp(Math.round(u*40)/40,0,M.states[state.key].extent-state.span);adjust({start:u,view:'shell'},7)
}
function shiftSlice(off){
 const o=M.states[state.key];adjust({at:clamp(Math.round(off*10)/10,-o.extent,o.extent),guide:true,view:state.view==='shell'?'all':state.view},3)
}
function readPoint(x,y,doRound=true){
 const R=M.states[state.key].extent;
 const clean=u=>clamp(doRound?Math.round(u*20)/20:u,-R,R);
 adjust({px:clean(x),py:clean(y),guide:true},3)
}
function revolve(yaw,tilt){
 setSpin(false);state.yaw=(yaw+540)%360-180;state.tilt=clamp(tilt,-90,90);request(1)
}
for(let a of all('[data-orb]',zone))a.onclick=()=>selectState(a.dataset.orb);
for(let a of all('[data-plane]',zone))a.onclick=()=>setPlane(a.dataset.plane);
for(let a of all('[data-view]',zone))a.onclick=()=>adjust({view:a.dataset.view},3);
act('spin').onclick=()=>setSpin(!turning);
act('front').onclick=()=>revolve(0,0);
act('top').onclick=()=>revolve(0,90);
act('reset').onclick=()=>{state.seed=13519;selectState(state.key)};
act('origin').onclick=()=>{adjust({px:0,py:0,at:0,view:state.view==='shell'?'all':state.view,guide:true},3)};
id('offset').oninput=e=>shiftSlice(+e.target.value);
id('radius').oninput=e=>shiftRadius(+e.target.value);
id('phase').onchange=e=>adjust({phase:e.target.checked},3);
id('guide').onchange=e=>adjust({guide:e.target.checked},1);
act('take').onclick=()=>{state.seed=(state.seed+104729)%4294967296;prepare();showNotice('已换一批位置样本。理论概率不变，再比较薄层与球壳的计数。')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)setSpin(false)});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0]?.isIntersecting&&turning)setSpin(false)},{threshold:0}).observe(cvs);
if('ResizeObserver' in window)new ResizeObserver(()=>request(7)).observe(zone);
window.addEventListener('pagehide',()=>setSpin(false));
function track(el,start,move){
 let active=-1,s;
 el.addEventListener('pointerdown',e=>{
  if(active!==-1||e.button!==0)return;
  active=e.pointerId;el.setPointerCapture(active);el.focus({preventScroll:true});s=start(e)
 });
 el.addEventListener('pointermove',e=>{if(e.pointerId===active)move(e,s)});
 const end=e=>{if(e.pointerId===active)active=-1};
 for(let k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,end)
}
track(cvs,e=>{
 setSpin(false);return [e.clientX,e.clientY,state.yaw,state.tilt,cvs.getBoundingClientRect().width]
},(e,[x,y,a,b,w])=>revolve(a+(e.clientX-x)*210/w,b+(e.clientY-y)*180/w));
function pinpoint(e){
 const {width,height,left,top}=slice.getBoundingClientRect(),o=M.states[state.key],s=Math.min(width,height)*.488/o.extent;
 readPoint((e.clientX-left-width/2)/s,(top+height/2-e.clientY)/s)
}
track(slice,pinpoint,pinpoint);
function onCurve(e){
 if(!curveBox)return;
 const {left,width}=curve.getBoundingClientRect(),p=(e.clientX-left)*curve.width/width;
 shiftRadius(curveBox.extent*(p-curveBox.left)/(curveBox.right-curveBox.left)-state.span/2)
}
track(curve,onCurve,onCurve);
function nudge(target,func,reset){
 target.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Home'){reset();e.preventDefault();return}
  let d=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]})[e.key];
  if(!d)return;
  e.preventDefault();func(d[0],d[1],e.shiftKey?5:1)
 })
}
nudge(cvs,(x,y,k)=>revolve(state.yaw+x*5*k,state.tilt+y*5*k),()=>{let o=M.states[state.key];revolve(o.yaw,o.tilt)});
nudge(slice,(x,y,k)=>readPoint(state.px+x*k*kbdStep(),state.py+y*k*kbdStep()),()=>readPoint(0,0));
nudge(curve,(x,y,k)=>shiftRadius(state.start+(x+y)*k*.025),()=>shiftRadius(0));



const demos={
 '1s':[
  [{view:'shell',start:0,px:0,py:0},'先取贴着核的第一层。体密度在核处最大，球壳能容纳的位置却很少。'],
  [{view:'shell',start:.875,px:1,py:0},'厚度不变，移到一个玻尔半径附近。比较体密度和整层球壳的计数，哪一个变大？']
 ],
 '2s':[
  [{view:'layer',plane:'xz',at:0,px:2,py:0,tilt:0,yaw:0},'切面过核时，半径 2 a₀ 的圆上振幅为零。留意暗环的半径。'],
  [{view:'layer',plane:'xz',at:1.6,px:1.2,py:0,tilt:0,yaw:0},'沿 y 轴移开 1.6 a₀，环半径缩成 1.2 a₀。黄圈离核的距离仍是 2 a₀。'],
  [{view:'all',plane:'xz',at:2.3,px:0,py:0,tilt:19,yaw:-42},'移动到 y = 2.3 a₀，暗环消失。试想球面和圆柱面随切片位置变化有何不同。']
 ],
 '2pz':[
  [{view:'all',plane:'xy',at:0,px:0,py:0,tilt:90,yaw:0},'沿 z 轴俯视，两个叶瓣在投影中重叠。切片取 z = 0 的平面，整张图的体密度却为零。'],
  [{view:'layer',plane:'xy',at:0,px:0,py:0,tilt:34,yaw:-30},'只保留紧贴中面的薄层。切片厚度为零，抽样层有厚度，所以仍可能见到少量点。'],
  [{view:'layer',plane:'xy',at:2,px:0,py:0,tilt:34,yaw:-30},'薄层移到 z = 2 a₀，不改厚度，点数明显增多。现在关闭“显示正负”，核对读数是否改变。']
 ],
 '3dz2':[
  [{view:'all',plane:'xz',at:0,px:3*Math.SQRT2,py:3,tilt:0,yaw:0},'黄圈在 3Z² = u² 的方向上。过核的直线往外延伸，体密度一直为零。'],
  [{view:'half',plane:'xy',at:3,px:3*Math.SQRT2,py:0,tilt:36,yaw:-22},'改成 z = 3 a₀ 的平面。暗线围成一圈，正好截出上部的圆锥面。'],
  [{view:'layer',plane:'xy',at:0,px:6,py:0,tilt:52,yaw:0},'平移到赤道。除中心外，这一带有明确的体密度；腰部的亮环本身并非节点。']
 ],
 '3dxy':[
  [{view:'all',plane:'xy',at:0,px:4,py:4,tilt:90,yaw:0},'俯视 xy 面。相邻两瓣符号相反，沿 x 轴或 y 轴，读数一直为零。'],
  [{view:'layer',plane:'yz',at:0,px:4,py:4,tilt:22,yaw:60},'切到 x = 0 的 yz 面，整张图都暗了。薄层里的点与精确平面上的密度要分开看。'],
  [{view:'shell',start:8.5,plane:'xy',at:0,px:4,py:4,tilt:33,yaw:25},'记下 8.5 到 9.5 个玻尔半径之间的概率。直接切到 3d(z²)，核对所选球壳与计数。']
 ]
};
act('tour').onclick=()=>{
 setSpin(false);
 const q=demos[state.key];let i=step%q.length;
 const [changes,note]=q[i];
 const def=M.initial(state.key);
 adjust({...def,seed:state.seed,...changes},7,true);
 showNotice((i+1)+' / '+q.length+'　'+note);step=i+1;
 label(act('tour'),step===q.length?'从头对照':'看下一步')
};
function exportData(){
 const chunks=['\ufeff定态,批次,序号,x (a0),y (a0),z (a0),r (a0),实振幅符号,切面,偏移 (a0),层厚 (a0),落入薄层,内半径 (a0),壳厚 (a0),落入球壳,主图截断半径 (a0)\r\n'];
 let part='',s=state,m=M.axes[s.plane][2],k=s.key;
 for(let j=0;j<batch.length;j+=5){
  const [a,b,c,r,sign]=batch.subarray(j,j+5);
  part+=[k,s.seed,j/5+1,a,b,c,r,sign,s.plane,s.at,stats.thick,+(Math.abs(batch[j+m]-s.at)<stats.thick/2),s.start,s.span,+(r>=s.start&&r<s.start+s.span),M.states[k].extent].join(',')+'\r\n';
  if((j+5)%5000===0){chunks.push(part);part=''}
 }
 chunks.push(part);
 saveFile('氢原子_'+k+'_位置抽样_'+s.seed+'.csv',new Blob(chunks,{type:'text/csv;charset=utf-8'}));
 toast('已请求保存整批 30 000 条位置抽样。坐标单位为玻尔半径。')
}
act('data').onclick=exportData;
function plate(){
 setSpin(false);
 if(frameId){cancelAnimationFrame(frameId);frameId=0}
 if(dirty)paint(performance.now());
 const a=document.createElement('canvas');a.width=1680;a.height=1120;
 const ctx=a.getContext('2d'),low='#415b6b',fg='#0c3043',ink='#006860',s=state,o=M.states[s.key];
 ctx.fillStyle='#fffefa';ctx.fillRect(0,0,a.width,a.height);
 const L=(x,y,t,sz,col=fg,align='left',weight=500)=>A.label(ctx,x,y,t,sz,col,align,weight);
 L(55,56,'氢原子　/　'+o.name+'　电子云剖面',39,fg,'left',700);
 L(1625,55,'江老师量子力学　　6.1　　模型抽样',25,ink,'right',650);
 ctx.drawImage(cvs,55,117,880,660);
 L(84,156,fields[s.view]+'　·　图内 '+count(printed)+' 点',23,'#ebfcff','left',600);
 L(900,158,s.phase?(s.key==='1s'?'蓝绿为正':'蓝绿为正　橙色为负'):'单色密度',22,'#ebfcff','right',500);
 ctx.drawImage(slice,984,117,290,290);
 L(1300,148,s.plane+' 切片　'+id('displace').textContent,23,fg,'left',700);
 L(1300,205,id('point').textContent,23,low);
 L(1300,266,'距核 '+id('distance').textContent,22,low);
 L(1300,329,'体密度 |ψ|²',22,ink);
 L(1300,373,id('density').textContent,30,fg,'left',700);
 L(982,468,'球壳概率　　'+id('band').textContent,27,fg,'left',650);
 ctx.drawImage(curve,968,506,656,208);
 L(1620,715,'r / a₀',20,low,'right');L(986,719,'曲线为 p(r / a₀)，直方图来自模拟位置。',20,low);
 L(984,763,'理论 '+id('theory').textContent+'　　 抽样 '+id('sample').textContent+'　　'+id('trials').textContent,23,ink,'left',600);
 L(55,840,o.ask,30,fg,'left',650);
 L(55,900,o.nodal,23,fg);
 A.stroke(ctx,[[55,955],[1625,955]],'#92b1bb',1.4);
 L(55,996,'定核、非相对论氢原子。a₀ ≈ 52.9 pm。每点代表一次独立制备后的位置抽样。主图只画半径不超过 '+o.extent+' a₀ 的点。',22,low);
 L(55,1046,'主图为正交投影，切片亮度按体密度非线性映射。图中的颜色不表示电荷。统计使用全部 30 000 个样本。',22,low);
 L(1622,1046,'批次 '+s.seed,21,low,'right');
 a.toBlob(blob=>{if(blob)saveFile('电子云_'+s.key+'_'+s.plane+'_剖面.png',blob);else toast('当前浏览器未能导出画面。');a.width=a.height=1},'image/png')
}
act('snap').onclick=plate;
prepare()
})();

