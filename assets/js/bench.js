(function(){
'use strict';
const {root,$,all,el,json,param,put,toast,label,saveFile,saveCsv,table,focusMode}=Classroom;
const meta=json('lab-meta'),Q=globalThis.QM,d=Q?.labs?.[meta.code];
if(!d){$('#failure').hidden=false;return}
const act=(id,parent=document)=>$('[data-act="'+id+'"]',parent);
const zone=$('#bench'),frame=$('#canvas-pane'),canvas=$('#simulation'),ctx=canvas.getContext('2d',{alpha:false});
const play=act('play'),btnProject=act('project'),btnRecord=act('record'),panel=$('#controls'),rows=$('#rec-rows'),notify=$('#view-feedback');
const exercise=$('#guide'),opt=all('#presets button'),status=$('#status'),note=$('#note'),statBox=$('#stats'),extra=$('#extra');
const from=param('from'),clip=Object.hasOwn(meta.clips,from||'')?meta.clips[from]:null;
const chosen=param('p'),startIndex=/^\d{1,2}$/.test(chosen||'')&&+chosen<d.presets.length?+chosen:-1;
const openingStates={
 K1:[{ecc:0},{ecc:20},{ecc:36}],W1:[{amp:10,freq:400},{amp:20,freq:400,compare:1},{amp:10,freq:800,compare:1}],
 G2:[{ratio:1},{ratio:4},{ratio:9}],P1:[{nm:650},{nm:450},{nm:400}],U2:[{n:1},{n:4},{n:9}],
 F1:[{total:7},{total:209},{total:6235}],T1:[{gap:0},{gap:10},{gap:100}]
};
const fromOpen=document.documentElement.dataset.pocket?'':param('opening'),openingState=/^[012]$/.test(fromOpen||'')?openingStates[d.code]?.[+fromOpen]:null;
function engineeringInput(info){
 if(!info||param('case')!==info.id||openingState||startIndex>=0||clip)return null;
 const state={...info.fixed},url=new URLSearchParams(),names=['x','b'];
 for(let i=0;i<info.axes.length;i++){
  const name=names[i],input=param(name),[min,max,step]=info.axes[i];
  if(input==null||input.length>25||!/^\d+(\.\d+)?$/.test(input))return null;
  const value=Number(input),pos=Math.round((value-min)/step);
  if(!Number.isFinite(value)||value<min-1e-10||value>max+1e-10||Math.abs(min+pos*step-value)>1e-9)return null;
  state[info.keys[i]]=+(Number((min+pos*step)*(info.scale?.[i]||1)).toPrecision(12));
  url.set(name,input)
 }
 if(info.expr==='resonator')state.drive=+(100*Math.sqrt(state.stiff/state.mass)).toFixed(1);
 if(info.expr==='radiometer'){state.lambda=+(2897.771955/state.temp).toFixed(2);state.nu=299.792458/state.lambda}
 return {state,params:url,name:info.name,id:info.id,href:root+info.file+'?'+url.toString()}
}
const handoff=engineeringInput(meta.caseSpec);
const paper=meta.reference&&param('paper')===meta.reference.id&&startIndex<0&&!clip&&!openingState&&!handoff?meta.reference:null;
function writeCase(on){
 if(!handoff)return;
 put('case',on?handoff.id:null);
 for(const [k,value] of handoff.params)put(k,on?value:null)
}
const fresh=v=>typeof structuredClone==='function'?structuredClone(v):JSON.parse(JSON.stringify(v));
const text=(node,v)=>{if(node&&node.textContent!==String(v))node.textContent=String(v)};
const value=(obj,s)=>typeof obj==='function'?obj(s):obj;
const show=(node,v)=>{if(node.hidden===!!v)node.hidden=!v};
const setAttr=(node,k,v)=>{if(node.getAttribute(k)!==String(v))node.setAttribute(k,String(v))};
const ready=v=>!(typeof v==='number'&&!Number.isFinite(v));
const safe=v=>ready(v)?v:'—';
const decimals=num=>{
 const [left,exp]=String(num).split('e-');return Math.min(12,(left.split('.')[1]?.length||0)+Number(exp||0))
};
let s,t=0,selected=-1,runId=0,lastTick=0,view=null,e=null,pendingDraw=0;
let controls=[],statNodes=[],tableKey='',painted='',latest=null,oldStatus='',noteTimer=0,recorded=[],pointerId=-1;
let lastUI=-Infinity,mode='',applied='',handUsed=false,previousData='',appliedExample=false;
const shorthand=v=>Number(v).toLocaleString('zh-CN',{useGrouping:false,maximumFractionDigits:7});
function tips(msg){
 if(view?.isActive()){
   clearTimeout(noteTimer);notify.textContent=msg;notify.hidden=false;noteTimer=setTimeout(()=>notify.hidden=true,2600)
 }else toast(msg)
}
function mark(i){selected=i;opt.forEach((b,j)=>setAttr(b,'aria-pressed',j===i))}
function stopClock(){
 if(runId)cancelAnimationFrame(runId);
 lastTick=0;runId=0;lastUI=-Infinity;
}
function draw(){
 if(!s||!e)return;
 ctx.save();
 ctx.setTransform(canvas.width/e.w,0,0,canvas.height/e.h,0,0);
 ctx.fillStyle=d.bg;ctx.fillRect(0,0,e.w,e.h);
 ctx.beginPath();ctx.rect(0,0,e.w,e.h);ctx.clip();
 try{d.draw(ctx,s,{...e,t})}finally{ctx.restore()}
}
function resize(){
 const portable=window.matchMedia('(max-width: 820px)').matches;
 label(btnProject,portable?'同屏':'投影');
 setAttr(btnProject,'title',portable?'将画面和参数固定在同一屏':'放大实验画面和控件');
 label(act('exit-view'),portable?'退出':'退出投影');
 const w=frame.getBoundingClientRect().width;
 if(w<60)return;
 const isFocus=zone.classList.contains('on-screen');
 const compact=(w<570&&!(isFocus&&w>440&&innerHeight<550));
 const logical=compact?[560,620]:[960,560];
 const res=Math.min(2,Math.max(1,devicePixelRatio||1));
 e={w:logical[0],h:logical[1],narrow:compact};
 const pw=Math.max(logical[0],Math.min(1920,Math.round(w*res))),ph=Math.round(pw*e.h/e.w);
 if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
 setAttr(canvas,'data-layout',compact?'narrow':'wide');
 canvas.style.aspectRatio=e.w+' / '+e.h;
 draw()
}
function resized(){if(pendingDraw)cancelAnimationFrame(pendingDraw);pendingDraw=requestAnimationFrame(()=>{pendingDraw=0;resize()})}
function format(c,v){
 if(c.format)return String(c.format(v,s));
 return (Number.isFinite(Number(v))?Number(v).toFixed(c.digits??0):'—')+(c.unit?' '+c.unit:'')
}
function source(){
 if(!d.table)return d.code==='P2'?'文献图示读数及其调整':'教学模型';
 if(d.code==='M6'){
  if(s.mode!==1)return '教学模型';
  if(!s.rows?.length)return '手录区尚未录入';
  return appliedExample?'手录区 · 试算示例':'手录区 · 自填数据'
 }
 if(d.code==='P1'){
  if(s.mode!==2)return '教学模型';
  if(!s.hand?.length)return '手录区尚未录入';
  return appliedExample?'手录区 · 试算示例':'手录区 · 自填数据'
 }
 if(s.rows?.length&&meta.reference?.table&&JSON.stringify(s.rows)===JSON.stringify([meta.reference.table.split(',').map(Number)]))return '模拟屏 · LD 表 1 直径按等效平屏重算';
 return s.rows?.length?(appliedExample?'模拟屏与试算示例表':'模拟屏与自填数据表'):'教学模型'
}
function read(){
 const r=d.read(s);
 if(d.code==='P1'&&appliedExample&&s.mode===2&&s.hand.length){
  r.stats=r.stats.map(([k,v])=>[k,v==='手录表'?'示例表':v]);
  if(r.note)r.note=r.note.replace('使用者提供的数据，未核对仪器校准。','课程试算示例，不是实测记录。')
 }
 if(d.code==='D1'&&appliedExample&&s.rows?.length&&r.note)r.note=r.note.replace('手录表','试算示例表');
 if(d.code==='D1'&&source().includes('LD 表 1')&&r.note)r.note=r.note.replace('手录表','公开直径重算表');
 return r
}
function syncTable(r){
 const bed=$('#table-display');
 let key=JSON.stringify(r.extra||null);
 if(tableKey!==key){
  tableKey=key;
  if(r.extra?.length>=2){
   const old=$('.table-wrap',extra),grid=old?.querySelector('table');
   if(grid&&grid.rows.length===r.extra.length&&r.extra.every((row,i)=>row.length===grid.rows[i].cells.length)){
    r.extra.forEach((row,i)=>row.forEach((v,j)=>text(grid.rows[i].cells[j],v)));
   }else{
    const live=table(r.extra,'当前实验数据表');extra.replaceChildren(live);
    $('.table-wrap',live).scrollLeft=old?.scrollLeft||0;
   }
   show(bed,true)
  }else{extra.replaceChildren();show(bed,false)}
 }
 const tag=$('#source-tag');show(tag,!!d.table);
 if(d.table)text(tag,source())
}
function syncStats(r){
 if(statNodes.length!==r.stats.length){
   statNodes=r.stats.map(([a,b])=>{
    let name=el('span'),val=el('strong'),box=el('div',{cls:'stat'},name,val);return {name,val,box}
   });
   statBox.replaceChildren(...statNodes.map(n=>n.box));setAttr(statBox,'data-count',statNodes.length);
 }
 r.stats.forEach(([title,v],i)=>{
   const {name,val,box}=statNodes[i];text(name,title);text(val,safe(v));
   box.classList.toggle('dense',String(v).length>15);
   box.classList.toggle('long',String(v).length>25);
 });
 text(status,r.status||'');show(status,!!r.status);
 text(note,r.note||'');show(note,!!r.note)
}
function syncControls(){
 for(let group of controls){
  const {c,pane}=group,isOn=c.show===undefined||!!value(c.show,s);
  show(pane,isOn);if(!isOn)continue;
  const txt=String(value(c.label,s)),off=!!value(c.disabled,s);
  if(c.type==='range'){
   const {range,minus,plus,out,legend}=group,v=Number(s[c.key]),min=+value(c.min,s),max=+value(c.max,s),step=+value(c.step,s);
   text(legend,txt);
   if(Number(range.min)!==min||range.min==='')range.min=String(min);
   if(Number(range.max)!==max||range.max==='')range.max=String(max);
   if(Number(range.step)!==step||range.step==='')range.step=String(step);
   if(Number(range.value)!==v)range.value=String(v);
   const q=format(c,v);text(out,q);setAttr(range,'aria-valuetext',q);
   range.disabled=off||max<=min;minus.disabled=off||v<=min+1e-10;plus.disabled=off||v>=max-1e-10;
   setAttr(minus,'aria-label',txt+'，减小一步');setAttr(plus,'aria-label',txt+'，增大一步')
  }else if(c.type==='choice'){
   text(group.legend,txt);
   group.options.forEach(({btn,val})=>{setAttr(btn,'aria-pressed',s[c.key]===val);btn.disabled=off})
  }else if(c.type==='button'){
   text(group.btn,txt);group.btn.disabled=off;
  }
 }
 if(play){
  if(s.running!==play.classList.contains('active')){
   play.classList.toggle('active',!!s.running);
   const icon=$('svg',play);icon.innerHTML=s.running?'<path d="M8 5v14M16 5v14" stroke-width="4"/>':'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke-width="1"/>';
   label(play,s.running?'暂停':'运行')
  }
  setAttr(play,'aria-pressed',!!s.running)
 }
}
const promptNode=$('.before-lab p');
function questionNow(){
 if(d.code==='H3'){
  if(s.atom===21)return '只数第三层。钪原子的基态组态能否推翻“这一层最多容纳八个电子”的说法？';
  if(s.atom)return '钾的基态中，电子先填满整个第三层才进入 4s 吗？';
  if(s.n===3&&s.orb>=2&&s.orb<=4&&s.cells?.[1]===1&&s.cells?.[2]===1&&!s.cells?.[3])return '只看 3p 的三个空间轨道。已有两个向上自旋，还能放入几个向上自旋？';
  return s.n===2?'只看第二壳层，哪些空间轨道还能放入向上自旋的电子？':'只看选中的亚层。逐个比较空间轨道，哪些格子还能放入向上自旋的电子？'
 }
 if(d.code==='F2')return s.ev===100||s.ev===400?'把电子动能从 100 eV 改到 400 eV。游标位置不变，跨过的间隔数和读出的波长怎样变？':'从一个亮纹中心量到另一个亮纹中心，应把游标跨度除以几？';
 if(d.code==='N1'&&s.base===40)return '保持恒流，读头从平行区移到反平行区。总电压和电压增量各是多少？';
 if(d.code==='P1'&&s.mode===0&&s.W===1.9)return '换成逸出功 1.90 eV 的光阴极。先确认有光电子出射，怎样找到遏止电压的大小？';
 if(d.code==='P1'&&s.mode===3)return '运动中的电子遇到电极反接，最先改变的是速度还是加速度？';
 if(d.code==='P1'&&s.mode!==0)return '哪几行有可用的截止点？拟合后怎样从斜率得到普朗克常数？';
 if(d.code==='G1'&&s.model===1)return '高能级包含三个态，低能级只有一个。怎样把单个态的权重换算成整级占比？';
 if(d.code==='T2'&&s.mode===1)return '反馈把电流维持在同一设定值。扫描剖面的纵坐标记录什么？';
 if(d.code==='T1'&&s.amp>0)return '间隙在中线两侧对称振动，周期平均电流与中线处静态电流相同吗？';if(d.code==='T1'&&selected===3)return '针尖后退 50 pm，把间隙增量和衰减系数的长度单位统一后，电流约剩多少？';
 if(d.code==='L4'&&s.event)return '观察同一个光学模式。一次指定跃迁会让其中的光子数怎样变化？';
 if(d.code==='X9'&&selected===2)return '作用量相差 h/3，两条路径的振幅合起来后，出口一的概率有多大？';
 if(d.code==='X7'&&selected===4)return '两个有限维矩阵的对易子可以等于非零常数乘单位矩阵吗？比较两边的迹。';
 if(d.code==='V3'&&selected===1)return '波长不同、辐照量相同的两束光，怎样比较接收器的响应？';
 if(d.code==='L1'&&selected===3)return '把一圈的增益与各项保留率相乘。下一圈的光强比这一圈大还是小？';
 return d.question
}
function refresh(drawNow=true){
 text(promptNode,questionNow());
 if(drawNow)draw();
 latest=read();syncControls();syncStats(latest);syncTable(latest);
 if(!s.running)stopClock();else if(!runId&&!document.hidden)runId=requestAnimationFrame(tick)
}
function tick(now){
 runId=0;
 if(!s.running||document.hidden){stopClock();return}
 const dt=lastTick?Math.max(0,Math.min(.08,(now-lastTick)/1000)):0;
 if(!lastTick||dt>=.031){
  lastTick=now;
  if(dt){t+=dt;d.tick?.(s,dt,t)}
  draw();
  if(now-lastUI>=75||!s.running){latest=read();syncControls();syncStats(latest);if(now-lastUI>150||!s.running||now%200<76)syncTable(latest);lastUI=now}
 }
 if(s.running)runId=requestAnimationFrame(tick);else{stopClock();refresh()}
}
function change(c,v){
 if(value(c.disabled,s)||c.show!==undefined&&!value(c.show,s))return;
 const old=s[c.key];s[c.key]=v;d.change?.(s,c.key,old);mark(-1);refresh()
}
function makeControls(){
 controls=d.controls.map((c,k)=>{
   const pane=el('div',{cls:'parameter control-'+c.type,data:{index:k,key:c.key||'action'}}),group={c,pane};
   const labelId='param-title-'+k,legend=el('span',{id:labelId,cls:'param-title'});
   group.legend=legend;
   if(c.type==='range'){
    const range=el('input',{type:'range',id:'parameter-'+k,'aria-labelledby':labelId}),
       out=el('output',{'for':range.id,'aria-live':'off'}),minus=el('button',{type:'button',text:'−'}),plus=el('button',{type:'button',text:'+'});
    const step=sign=>{
     const lo=Number(value(c.min,s)),hi=Number(value(c.max,s)),dx=Number(value(c.step,s));
     const now=(Number(s[c.key])-lo)/dx;
     const n=sign>0?Math.floor(now+1e-9)+1:Math.ceil(now-1e-9)-1;
     const nv=+(lo+n*dx).toFixed(Math.min(12,Math.max(decimals(dx),decimals(lo))+2));
     change(c,Math.min(hi,Math.max(lo,nv)))
    };
    range.addEventListener('input',()=>change(c,range.valueAsNumber));
    minus.addEventListener('click',()=>step(-1));plus.addEventListener('click',()=>step(1));
    pane.append(el('div',{cls:'range-name'},legend,out),el('div',{cls:'range-input'},minus,range,plus));Object.assign(group,{range,minus,plus,out})
   }else if(c.type==='choice'){
    group.options=c.options.map(([val,title])=>({val,btn:el('button',{type:'button',text:title,onclick:()=>change(c,val)})}));
    pane.append(legend,el('div',{cls:'choice-row',role:'group','aria-labelledby':labelId},group.options.map(o=>o.btn)))
   }else{
    const btn=el('button',{type:'button',cls:'param-action',onclick:()=>{
     if(value(c.disabled,s))return;
     c.run(s);d.change?.(s,'button');mark(-1);refresh()
    }});
    group.btn=btn;pane.append(btn)
   }
   panel.append(pane);return group;
 });
 if(d.table)$('#controls-tail').append(el('button',{type:'button',text:'录入一组数据',cls:'btn plain compact',onclick:()=>{
   $('#hand').open=true;$('#hand-text').focus({preventScroll:true});$('#hand').scrollIntoView({block:'center'})
 }}))
}
function applyPreset(i,write=true){
 const p=d.presets[i];if(!p)return;
 if(p.values)Object.assign(s,fresh(p.values));if(p.run)p.run(s);d.change?.(s,'preset');mark(i);
 if(write){
  put('p',i);put('opening',null);put('paper',null);writeCase(false);
  if(clip&&clip.after.p===i)put('from',from);else put('from',null);
  show($('#from-clip'),!!clip&&clip.after.p===i&&!document.body.classList.contains('guest-lab'))
 }
 refresh()
}
function reset(announce=false){
 stopClock();t=0;Q.cache.clear();s=fresh(d.initial);d.init?.(s);lastTick=0;mark(-1);
 appliedExample=false;applied='';if(d.table)text($('#hand-report'),'');
 if(startIndex>=0)applyPreset(startIndex,false);
 else if(openingState){Object.assign(s,openingState);d.change?.(s,'preset');refresh()}
 else if(handoff){Object.assign(s,handoff.state);d.change?.(s,'preset');refresh()}
 else if(paper){
  Object.assign(s,paper.state);d.change?.(s,'preset');
  if(paper.table&&d.table){
   const textarea=$('#hand-text');
   if(!textarea.value.trim())textarea.value=paper.table;
   const err=d.table.apply(s,[paper.table.split(',').map(Number)]);if(err)throw Error(err);
   applied=paper.table;
   text($('#hand-report'),textarea.value===paper.table?'已重算 LD 表 1 的公开直径。上方仍是模型屏。':'下方已载入公开直径，填写区保留你的草稿。')
  }
  refresh()
 }
 else refresh();
 if(announce){
  put('p',startIndex<0?null:startIndex);
  put('opening',openingState?fromOpen:null);put('from',clip?from:null);
  writeCase(true);
  put('paper',paper?.id||null);
  show($('#from-clip'),!!(clip||openingState||handoff||paper)&&!document.body.classList.contains('guest-lab'));
  tips('已恢复进入时的设置，记录仍在')
 }
}
function pointer(ev,phase){
 if(!d.pointer||!e)return;
 const b=canvas.getBoundingClientRect();
 const x=Math.max(0,Math.min(e.w,(ev.clientX-b.left)*e.w/b.width));
 const y=Math.max(0,Math.min(e.h,(ev.clientY-b.top)*e.h/b.height));
 d.pointer(s,{...e,x,y,phase});
 mark(-1);refresh()
}
function interact(){
 if(!d.pointer)return;
 canvas.classList.add('touch');
 canvas.addEventListener('pointerdown',ev=>{
  if(ev.button!==0||pointerId!==-1)return;
  pointerId=ev.pointerId;try{canvas.setPointerCapture(pointerId)}catch{}
  pointer(ev,'down')
 });
 canvas.addEventListener('pointermove',ev=>{if(ev.pointerId===pointerId)pointer(ev,'move')});
 function end(ev){
  if(ev.pointerId!==pointerId)return;
  pointerId=-1;pointer(ev,'up');
  if(canvas.hasPointerCapture(ev.pointerId))canvas.releasePointerCapture(ev.pointerId);
 }
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('lostpointercapture',()=>{pointerId=-1})
}
function pause(){
 if(!s?.running)return;
 s.running=false;d.change?.(s,'running',true);stopClock();refresh()
}
function run(){
 if(!play)return;
 let old=s.running;s.running=!old;d.change?.(s,'running',old);lastTick=0;refresh();
}

function configureHand(){
 if(!d.table)return;
 const area=$('#hand-text'),msg=$('#hand-report'),arity=d.table.headers.length;
 const split=txt=>{
  const lines=txt.replace(/^\uFEFF/,'').replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean);
  if(!lines.length)throw Error('请填入数据，或先放入试算数据。');
  return lines.map((line,i)=>{
   if(/^[,，;；]|[,，;；]$|[,，;；]\s*[,，;；]/.test(line))throw Error('第 '+(i+1)+' 行有空白单元。');
   const group=line.replace(/[−－]/g,'-').split(/[\s,，;；]+/);
   if(group.length!==arity)throw Error('第 '+(i+1)+' 行应当有 '+arity+' 个数。');
   const values=group.map(v=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d{1,3})?$/.test(v)?Number(v):NaN);
   if(!values.every(Number.isFinite))throw Error('请核对第 '+(i+1)+' 行，只写数字，单位见列名。');
   return values
  })
 };
 const example=JSON.stringify(split(d.table.example));
 area.addEventListener('input',()=>{
  msg.classList.remove('error');
  text(msg,area.value===applied?'':'表格已改动，点“计算这组数据”后更新。')
 });
 act('sample').addEventListener('click',()=>{
  if(area.value.trim()&&area.value.trim()!==d.table.example.trim()&&area.value!==previousData){
    previousData=area.value;label(act('sample'),'再点一次替换草稿');text(msg,'当前填写区有内容。再点一次将其替换为试算示例。');return
  }
  previousData='';label(act('sample'),'放入试算数据');
  area.value=d.table.example;msg.classList.remove('error');text(msg,'已放入试算示例。点击“计算这组数据”查看结果。');area.focus({preventScroll:true})
 });
 act('apply').addEventListener('click',()=>{
  previousData='';label(act('sample'),'放入试算数据');
  try{
   const values=split(area.value),copy=fresh(s),err=d.table.apply(copy,values);
   if(err)throw Error(err);
   s=copy;appliedExample=JSON.stringify(values)===example;applied=area.value;
   msg.classList.remove('error');
   text(msg,(appliedExample?'试算示例':'自填数据')+'已计算，共 '+values.length+' 行。'+(['P1','M6'].includes(d.code)?'图中已切换到拟合结果。':'结果列在下方，图中游标仍读模拟屏。'));
   mark(-1);refresh();tips('计算完成，可导出下方数据表。')
  }catch(ex){
   msg.classList.add('error');text(msg,ex.message+' 先前结果保留。');tips('本次未计算，请核对输入。')
  }
 });
}
const downloaded=new WeakSet();
const pendingReadings=()=>recorded.filter(r=>!downloaded.has(r)).length;
let leaving=false;
function guardReadings(){
 const name=el('h2',{id:'leave-name',text:'要留一份读数吗？'});
 const note=el('p',{id:'leave-text',role:'status'});
 const keep=el('button',{type:'button',cls:'btn main',text:'保存记录包'});
 const stay=el('button',{type:'button',cls:'btn border',text:'留在实验'});
 const next=el('button',{type:'button',cls:'btn plain',text:'不保存，继续'});
 const box=el('dialog',{cls:'save-readings','aria-labelledby':'leave-name','aria-describedby':'leave-text'},name,note,
     el('div',{cls:'inline-actions'},keep,stay,next));
 zone.append(box);
 function guard(proceed){
  const cnt=pendingReadings();
  if(!cnt)return false;
  if(box.open)return true;
  // The browser delivers "close" in a later task. A just-reopened dialog
  // keeps its own destination even if the previous close event arrives now.
  next.onclick=()=>{
    leaving=true;Classroom.closeModal(box);
    try{proceed()}finally{setTimeout(()=>{leaving=false},1500)}
  };
  keep.disabled=false;keep.className='btn main';next.className='btn plain';next.textContent='不保存，继续';
  name.textContent='要留一份读数吗？';
  note.textContent='还有 '+cnt+' 组读数未导出。换页后不会保留本页读数。';
  Classroom.openModal(box);keep.focus({preventScroll:true});return true
 }
 keep.onclick=()=>{
  exportJSON();
  note.textContent='已请求下载全部 '+recorded.length+' 组。请检查下载目录，再继续。完整课站的“实验记录本”可以打开这个 JSON。';
  name.textContent='留好记录再切换';keep.className='btn border';next.className='btn main';next.textContent='继续前往';next.focus({preventScroll:true})
 };
 stay.onclick=()=>Classroom.closeModal(box);
 window.addEventListener('pageshow',()=>{leaving=false});
 window.addEventListener('beforeunload',ev=>{
  if(!leaving&&pendingReadings()){ev.preventDefault();ev.returnValue=true}
 });
 document.addEventListener('click',ev=>{
  if(ev.defaultPrevented||ev.button!==0||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||leaving||!pendingReadings())return;
  const a=ev.target.closest?.('a[href]');
  if(!a||a.hasAttribute('download')||a.target&&a.target!=='_self'||a.getAttribute('href').startsWith('#'))return;
  const dest=new URL(a.href,location.href);
  if(dest.protocol!==location.protocol||dest.host!==location.host||dest.pathname===location.pathname&&dest.search===location.search)return;
  if(!dest.pathname.toLowerCase().endsWith('.html'))return;
  ev.preventDefault();guard(()=>location.assign(dest.href))
 },true);
 Classroom.leaveExperiment=guard
}
const pack=()=>({
 format:'qml-record-1',code:d.code,anchor:d.anchor,title:d.title,question:questionNow(),
 limit:d.limit,entries:recorded.map(({stats,values,source,extra,status},i)=>({n:i+1,source,values,stats,status,extra}))
});
function syncBook(){
 const n=recorded.length;all('[data-saved]').forEach(b=>text(b,n));
 text($('#rec-num'),n);text($('.record-count'),n);show($('.record-count'),n>0);
 act('csv').disabled=act('journal').disabled=!n;show($('.rec-tools'),n>0);
 text($('#rec-hint'),!n?'先记一组读数，只改一个条件，再记第二组。记录暂存在本页，离开前可导出。':'点“回看”可还原当时画面。导出 CSV 留下全部参数，记录包可用本地记录本重新打开。');
 const entries=recorded.map((entry,i)=>{
  let line=el('li',{cls:'rec-row'},el('span',{cls:'rec-no',text:String(i+1).padStart(2,'0')}),
   el('div',{cls:'rec-summary'},el('span',{cls:'rec-category',text:entry.source}),entry.stats.map(([a,b])=>el('span',{},el('small',{text:a}),el('b',{text:b})))),
   el('button',{type:'button',cls:'btn border compact',text:'回看','aria-label':'回看记录 '+(i+1),onclick:()=>recall(i)}));
  return line
 });
 rows.replaceChildren(el('ol',{cls:'rec-list'},entries))
}
function record(){
 if(recorded.length>=120){tips('本页已保留 120 组。先导出，再开启下一轮。');return}
 const r=fresh(read()),state=fresh(s);
 if(typeof state.running==='boolean')state.running=false;
 const obj={state,clock:t,selected,values:fresh(d.snapshot(s)),stats:r.stats,source:source(),status:r.status||'',extra:r.extra||[],appliedExample,applied};
 recorded.push(obj);syncBook();
 tips('已记录第 '+recorded.length+' 组'+(s.running?'，演示继续。':'。'))
}
function recall(i){
 const original=recorded[i];if(!original)return;
 stopClock();s=fresh(original.state);t=original.clock;mark(original.selected);Q.cache.clear();
 appliedExample=original.appliedExample;applied=original.applied;
 if(d.table){
  const area=$('#hand-text'),notice=$('#hand-report');
  if(!area.value||area.value===applied)area.value=applied;
  text(notice,area.value===applied?'回看第 '+(i+1)+' 组数据。':'图表已回到第 '+(i+1)+' 组，填写区保留原来的草稿。');
 }
 refresh();zone.scrollIntoView({block:'start'});tips('已回到第 '+(i+1)+' 组')
}
function exportCSV(){
 if(!recorded.length)return;
 const names=[...new Set(recorded.flatMap(e=>Object.keys(e.values)))];
 const body=[['实验号','教材定位','组序','来源',...names]];
 recorded.forEach((row,i)=>body.push([d.code,d.anchor,i+1,row.source,...names.map(k=>row.values[k]??'')]));
 saveCsv('QM-'+d.code+'-记录.csv',body);recorded.forEach(r=>downloaded.add(r))
}
function exportJSON(){
 if(recorded.length){saveFile('QM-'+d.code+'-记录.json',JSON.stringify(pack(),null,2),'application/json;charset=utf-8');recorded.forEach(r=>downloaded.add(r))}
}
function plot(){
 const wide={w:960,h:560,t,narrow:false},a=document.createElement('canvas'),z=a.getContext('2d'),b=read(),stats=b.stats;
 a.width=1920;a.height=1504;
 z.scale(2,2);z.fillStyle='#fff';z.fillRect(0,0,960,752);z.fillStyle='#102939';z.font='700 25px "Microsoft YaHei",sans-serif';z.textBaseline='middle';
 z.fillText(d.code+'   '+d.title,20,32,680);
 z.font='16px "Microsoft YaHei",sans-serif';z.textAlign='right';z.fillText('江老师量子力学   ·   '+d.anchor,936,32);
 z.save();z.translate(0,62);z.beginPath();z.rect(0,0,960,560);z.clip();z.fillStyle=d.bg;z.fillRect(0,0,960,560);z.textAlign='left';z.textBaseline='alphabetic';
 d.draw(z,s,wide);z.restore();z.textAlign='left';
 const dx=924/stats.length;
 stats.forEach(([k,v],i)=>{
   z.fillStyle='#465c69';z.font='16px "Microsoft YaHei",sans-serif';z.fillText(k,20+i*dx,648,dx-15);
   z.fillStyle='#112b3e';z.font='700 21px "Microsoft YaHei","Segoe UI Symbol",sans-serif';z.fillText(v,20+i*dx,678,dx-10)
 });
 z.fillStyle='#45616a';z.font='16px "Microsoft YaHei",sans-serif';
 z.fillText(source()+'  ·  学生试作  ·  适用条件见实验 '+d.code+' 的模型说明',20,725,920);
 a.toBlob(blob=>{if(blob)saveFile('QM-'+d.code+'-图.png',blob);else tips('未能导出，仍可复制表格读数。');a.width=a.height=1},'image/png')
}
function init(){
 if(param('guest')==='1'||document.documentElement.dataset.roomView==='lab'){
  document.body.classList.add('guest-lab');
  $('.bench-page').prepend(el('p',{cls:'guest-tip',text:'课堂实验 · 做完请返回原来的讨论页。'}))
 }
 act('guide').addEventListener('click',()=>{
   show(exercise,exercise.hidden);setAttr(act('guide'),'aria-expanded',!exercise.hidden)
 });
 if(clip){
  const item=$('#from-clip');item.replaceChildren(
    el('a',{href:root+clip.file+'?pause=1',text:'← '+from.toUpperCase()+' 片后操作'}),
    el('span',{text:clip.after.do}));show(item,true)
 }
 else if(openingState){
  const item=$('#from-clip');item.replaceChildren(
   el('a',{href:root+'chapters/0'+d.sec[0]+'.html?try='+fromOpen,text:'← 回到章首观察'}),
   el('span',{text:'已带入章首选定的参数。'}));show(item,true)
 }
 else if(handoff){
  const item=$('#from-clip');item.replaceChildren(
   el('a',{href:handoff.href,text:'← '+handoff.name}),
   el('span',{text:'已用工程算例设定起始条件，复位可回到这组参数。'}));show(item,true)
 }
 else if(paper){
  const item=$('#from-clip');
  item.replaceChildren(el('a',{href:root+paper.href,text:'← '+paper.label}),
   el('span',{text:paper.table?'下方表格已用 LD 的公开直径重算。游标读的是模拟屏。':'已载入对照条件。此处显示按课堂模型计算的读数。'}));show(item,true)
 }
 if(startIndex>=0&&param('p')!==String(startIndex))put('p',startIndex);
 view=focusMode(zone,btnProject,resized);
 makeControls();resize();reset();interact();configureHand();syncBook();guardReadings();
 opt.forEach((b,i)=>b.addEventListener('click',()=>applyPreset(i)));
 play?.addEventListener('click',run);act('reset').addEventListener('click',()=>reset(true));
 btnRecord.addEventListener('click',record);act('undo').addEventListener('click',()=>{recorded.pop();syncBook()});
 act('csv').addEventListener('click',exportCSV);act('journal').addEventListener('click',exportJSON);
 act('export-read').addEventListener('click',()=>{const r=read();if(r.extra?.length>1)saveCsv('QM-'+d.code+'-'+source()+'.csv',r.extra)});
 act('saveplot').addEventListener('click',plot);
 act('to-records').addEventListener('click',e=>{
  if(view.isActive()){e.preventDefault();view.leave();requestAnimationFrame(()=>$('#records').scrollIntoView({block:'start'}))}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.isComposing||Classroom.keys(e)||$('dialog[open]'))return;
  if(play&&e.code==='Space'){e.preventDefault();run()}
  if(e.code==='KeyR'&&view.isActive()){e.preventDefault();record()}
 });
 window.addEventListener('pagehide',()=>{pause();Q.cache.clear()});
 window.addEventListener('pageshow',resized);
 window.addEventListener('resize',resized,{passive:true});
 if(typeof ResizeObserver!=='undefined'){
  let prevWidth=-1;
  new ResizeObserver(entries=>{
   const w=entries[0].contentRect.width;
   if(Math.abs(w-prevWidth)>.2){prevWidth=w;resized()}
  }).observe(frame)
 }
 if(typeof IntersectionObserver!=='undefined'){new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&!view.isActive())pause()},{rootMargin:'240px'}).observe(frame)}
 if(document.fonts?.ready)document.fonts.ready.then(resized);
 if(param('project')==='1'&&!view.isActive())btnProject.click();
}
try{init()}catch(err){stopClock();show($('#failure'),true);throw err}
})();
