(function(scope){
'use strict';
function drawExperiment(holder,doc,arithmetic){
 const F=arithmetic(),qc=F.validate(doc),{v,op}=qc;
 const z=F.format;
 const make=(kind,props={},...children)=>{
  const n=document.createElement(kind);
  for(let [k,t] of Object.entries(props)){
   if(k==='text')n.textContent=t;
   else if(k==='cls')n.className=t;
   else if(k.includes('-')||k==='role')n.setAttribute(k,t);
   else n[k]=t
  }
  n.append(...children.flat());return n
 };
 const action=(s,fn,primary=false)=>make('button',{type:'button',text:s,onclick:fn,cls:'me-btn'+(primary?' me-run':'')});
 const text=(s,cls='')=>make('p',{text:s,cls});
 const fmtunit=(v,u)=>z(v)+(u==='1'?'':' '+u);
 const axis=(v,u)=>v+(u==='1'?'':' / '+u);
 const msg=make('p',{role:'status',cls:'me-message','aria-live':'polite'});
 const report=make('div',{cls:'me-check'+(qc.ok?'':' me-alert')},
  make('strong',{text:qc.ok?'核对点吻合':'核对点不吻合'}),
  text('x = '+z(v.testX)+'，a = '+z(v.testA)+'。预期 '+z(v.expect)+'，算得 '+z(qc.actual)+'，允许绝对误差 '+z(v.tolerance)+'。'));
 const lesson=make('details',{cls:'me-info'},make('summary',{text:'看模型、条件和核对点'}),text('y = '+v.formula,'me-formula'),text(v.assumption),report,text(v.note),text('依据　'+v.source,'me-provenance'));
 let x=v.x0,a=v.a0,baseline=null,valid=false,range=null,curve=null,values=[],tableData=[];
 const graph=make('canvas',{width:1000,height:610,tabIndex:0,'aria-label':'自变量横轴，计算结果纵轴。按左右键移动取样位置。'});
 const surface=make('div',{cls:'me-figure'},graph);
 const readout=make('strong'),reference=make('span');
 const slab=make('div',{cls:'me-display'},make('span',{text:v.yName}),readout,reference);
 const intro=make('div',{cls:'me-intro'},make('small',{text:'江老师量子力学　/　'+v.sec+'　·　学生模型'}),make('h2',{text:v.title}),text(v.question));
 const field=(key,name,unit,lo,hi,init)=>{
   const label=axis(name,unit);
   const slider=make('input',{type:'range',min:0,max:1000,step:1,'aria-label':'滑动修改'+name});
   const input=make('input',{type:'number',min:lo,max:hi,step:'any',value:init,'aria-label':'精确输入'+name});
   const el=make('div',{cls:'me-picker'},make('div',{cls:'me-field'},make('label',{},make('b',{text:key}),make('span',{text:label})),input),make('div',{cls:'me-range'},make('small',{text:z(lo)}),slider,make('small',{text:z(hi)})));
   const change=n=>{if(key==='x')x=n;else a=n;msg.textContent='';plot()};
   slider.oninput=()=>change(+slider.value===1000?hi:+(lo+(hi-lo)*+slider.value/1000).toPrecision(13));
   input.onchange=()=>{
    const n=input.valueAsNumber;if(!(Number.isFinite(n)&&n>=lo&&n<=hi)){input.value=key==='x'?x:a;msg.textContent='请输入 '+z(lo)+' 至 '+z(hi)+' 之间的数值。';return}change(n)
   };
   return {el,refresh(n){slider.value=Math.round((n-lo)/(hi-lo)*1000);slider.setAttribute('aria-valuetext',fmtunit(n,unit));if(input!==document.activeElement)input.value=n}}
 };
 const fx=field('x',v.xName,v.xUnit,v.xMin,v.xMax,x),fa=field('a',v.aName,v.aUnit,v.aMin,v.aMax,a);
 const pin=action('留作参照',()=>{baseline=a;plot();msg.textContent='保留了 a = '+fmtunit(a,v.aUnit)+' 的虚线。改变参数来比较。'});
 const unpin=action('清除参照',()=>{baseline=null;plot();msg.textContent='已清除虚线。'});
 const record=action('记一行',()=>{
   if(!valid)return;
   if(tableData.length>=120){msg.textContent='本页已记 120 行。可保存 CSV，另开此页继续。';return}
   tableData.push([x,a,op.value(x,a),baseline===null?'':baseline,baseline===null?'':op.value(x,baseline)]);rows();
   msg.textContent='记下第 '+tableData.length+' 行。'
 },true);
 const reset=action('复位',()=>{x=v.x0;a=v.a0;baseline=null;plot();msg.textContent=tableData.length?'复位后仍保留已记下的读数。':''});
 const undo=action('撤回一行',()=>{if(tableData.length)tableData.pop();rows();msg.textContent='已撤回最后一行。'});
 function download(){
  if(!tableData.length)return;
  const cell=v=>{
   let s=String(v);
   if(typeof v!=='number'&&/^\s*[=+@-]/.test(s))s="'"+s;
   return '"'+s.replaceAll('"','""')+'"'
  };
  const meta=['教材节号','活动',axis(v.xName,v.xUnit),axis(v.aName,v.aUnit),axis(v.yName,v.yUnit),'参照 a','参照 y','数值关系','适用条件','核对点'];
  const all=[meta,...tableData.map(r=>[v.sec,v.title,...r,v.formula,v.assumption,qc.ok?'吻合':'不吻合'])];
  const blob=new Blob(['\ufeff',all.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=make('a',{href:url,download:'学生模型_'+v.sec+'_读数.csv'});
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 const csv=action('保存 CSV',download);
 const last=make('div',{cls:'me-table',role:'region',tabIndex:0,'aria-label':'试做记录。可用左右键查看更多列。'});
 const sliderTip=text('可左右滑动，或聚焦表格后按左右键查看参照值。','me-scroller');
 const tools=make('div',{cls:'me-tools'},record,pin,unpin,reset);
 const history=make('div',{cls:'me-history'},sliderTip,last,make('div',{cls:'me-tools'},csv,undo));
 function updateHint(){sliderTip.hidden=last.scrollWidth<=last.clientWidth+1}
 function rows(){
  history.hidden=!tableData.length;
  const th=make('tr',{},['行','x','a','y','参照 a','参照 y'].map(k=>make('th',{scope:'col',text:k})));
  const lines=tableData.slice(-5).map((r,i)=>make('tr',{},make('th',{scope:'row',text:tableData.length-Math.min(5,tableData.length)+i+1}),r.map(n=>make('td',{text:n===''?'—':z(n)}))));
  last.replaceChildren(make('table',{},make('caption',{text:'共 '+tableData.length+' 行 · 显示最近 5 行'}),make('thead',{},th),make('tbody',{},lines)))
  updateHint()
 }
 const inner=make('article',{cls:'me-frame'},intro,surface,slab,make('div',{cls:'me-sliders'},fx.el,fa.el),tools,msg,history,lesson,text('曲线按 301 个横坐标取样，纵轴随当前曲线与参照自动缩放。一个核对点无法验证整个模型。','me-footer'));
 holder.replaceChildren(inner);rows();
 function safe(f,p){
   const points=[];
   for(let i=0;i<=300;i++)points.push(f(i===300?v.xMax:v.xMin+(v.xMax-v.xMin)*i/300,p));
   return points
 }
 function plot(){
  valid=false;const g=graph.getContext('2d'),w=graph.width,h=graph.height;
  const small=graph.clientWidth>0&&graph.clientWidth<455,sz=small?37:28;
  const primary='#00695f',rust='#a34e1a',ink='#112f42',muted='#405966';
  function line(u,v,X,Y,c,stroke=2,dash=[]){
   g.beginPath();g.moveTo(u,v);g.lineTo(X,Y);g.strokeStyle=c;g.setLineDash(dash);g.lineWidth=stroke;g.stroke()
  }
  function word(s,u,w,align='left',color=ink,size=sz,limit=660){
   g.font='500 '+size+'px "Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';g.fillStyle=color;
   g.textBaseline='middle';g.textAlign=align;g.fillText(s,u,w,limit)
  }
  fx.refresh(x);fa.refresh(a);
  let y,old,prior;
  g.fillStyle='#f2f5f1';g.fillRect(0,0,w,h);
  try{
   y=op.value(x,a);curve=safe(op.value,a);
   prior=baseline===null?[]:safe(op.value,baseline);
   old=baseline===null?null:op.value(x,baseline);
  }catch(e){
   range=null;pin.disabled=record.disabled=true;unpin.hidden=baseline===null;
   readout.textContent='无定义';reference.textContent='';
   msg.textContent=e.message+' 不把无效读数记作零。';
   word('这个条件下无法连续取样。',w/2,268,'center',rust,46,860);
   word('请回到有效范围，或点“复位”。',w/2,354,'center',ink,39,850);
   return
  }
  pin.disabled=record.disabled=false;unpin.hidden=baseline===null;
  const hi=Math.max(y,...curve,...prior),lo=Math.min(y,...curve,...prior);
  const pad=(hi-lo)>.000000001*Math.max(Math.abs(hi),Math.abs(lo))?(hi-lo)*.08:Math.max(Math.abs(hi)*.1,1e-9);
  const bottom=lo-pad,top=hi+pad;
  const L=small?186:150,R=w-74,T=99,B=h-128;
  const X=n=>L+(n-v.xMin)/(v.xMax-v.xMin)*(R-L),Y=n=>B-(n-bottom)/(top-bottom)*(B-T);
  const tick=n=>z(+n.toPrecision(small?3:4));
  range={L,R};valid=true;
  word(axis(v.yName,v.yUnit),32,45,'left',ink,sz+3,small?468:517);
  const group=(xa,k,s,col,pattern)=>{
   line(xa,45,xa+63,45,col,6,pattern);
   word(k+' '+z(s),xa+80,45,'left',col,sz-1,139)
  };
  group(527,'a',a,primary,[]);
  if(baseline!==null)group(752,'a',baseline,rust,[12,9]);
  g.setLineDash([]);
  for(let j=0;j<=4;j++){
   const y0=bottom+(top-bottom)*j/4;
   line(L,Y(y0),R,Y(y0),'#c4cfca',1.7);
   word(tick(y0),L-16,Y(y0),'right',muted,sz-1,L-30)
  }
  const nx=small?2:4;
  for(let j=0;j<=nx;j++){
   const t=v.xMin+(v.xMax-v.xMin)*j/nx,xc=X(t);
   line(xc,T,xc,B,'#d4dbd8',1.2);
   word(tick(t),xc,B+38,'center',muted,sz-1,140)
  }
  line(L,T,L,B,'#67808b');line(L,B,R,B,'#67808b');
  if(bottom<0&&top>0)line(L,Y(0),R,Y(0),'#72898d',2.2);
  word(axis(v.xName,v.xUnit),(L+R)*.5,h-35,'center',ink,sz+1,740);
  const trace=(values,c,width,dash)=>{
   g.beginPath();g.strokeStyle=c;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.setLineDash(dash);
   values.forEach((k,i)=>g[i?'lineTo':'moveTo'](L+(R-L)*i/300,Y(k)));g.stroke()
  };
  trace(curve,primary,6,[]);
  if(prior.length)trace(prior,rust,4.4,[11,12]);
  line(X(x),T,X(x),B,'#445b62',2.8,[7,8]);
  if(old!==null){
   g.fillStyle='white';g.fillRect(X(x)-10,Y(old)-10,20,20);g.strokeStyle=rust;g.setLineDash([]);g.lineWidth=4;g.strokeRect(X(x)-10,Y(old)-10,20,20)
  }
  g.beginPath();g.arc(X(x),Y(y),10,0,2*Math.PI);g.fillStyle=ink;g.fill();g.strokeStyle='white';g.lineWidth=3;g.setLineDash([]);g.stroke();
  readout.textContent=fmtunit(y,v.yUnit);reference.textContent=old===null?'':('参照 '+fmtunit(old,v.yUnit));
  graph.setAttribute('aria-label',v.xName+' '+fmtunit(x,v.xUnit)+'，'+v.aName+' '+fmtunit(a,v.aUnit)+'，'+v.yName+' '+fmtunit(y,v.yUnit)+'。左右键移动所选读数。')
 }
 function move(t){
   x=+(v.xMin+(v.xMax-v.xMin)*Math.max(0,Math.min(1,t))).toPrecision(12);
   x=Math.min(v.xMax,Math.max(v.xMin,x));msg.textContent='';plot()
 }
 const seek=e=>{
  if(!range)return;
  let box=graph.getBoundingClientRect(),px=(e.clientX-box.left)*graph.width/box.width;
  move((px-range.L)/(range.R-range.L))
 };
 let drag=null;
 graph.addEventListener('pointerdown',e=>{if(e.button===0&&drag===null){drag=e.pointerId;graph.setPointerCapture(drag);seek(e)}});
 graph.addEventListener('pointermove',e=>{if(e.pointerId===drag)seek(e)});
 for(const k of ['pointercancel','pointerup','lostpointercapture'])graph.addEventListener(k,e=>{if(e.pointerId===drag)drag=null});
 graph.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();move(e.key==='Home'?0:e.key==='End'?1:(x-v.xMin)/(v.xMax-v.xMin)+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?.1:.01))
  }
 });
 plot();
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{plot();updateHint()}):null;
 observer?.observe(graph);
 return {destroy:()=>observer?.disconnect(),count:()=>tableData.length,save:download}
}
if(typeof module!=='undefined'&&module.exports)module.exports=drawExperiment;else scope.QMMiniView=drawExperiment
})(globalThis);

