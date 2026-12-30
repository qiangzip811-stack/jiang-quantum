(function(){
'use strict';
const {all,$,el,json,param,toast,saveFile,openModal}=Classroom;
const {SERIAL,number,nice,resultNames,check}=QMRecords;
const {labs,topics,samples,css}=json('au-data');
const key=s=>$('#au-'+s),field=s=>key(s).value,act=s=>$('[data-act="'+s+'"]');
const kinds=all('option',key('kind')).map(n=>n.value),names=['topic','kind','author','source','x','y','question','setup','why','limit','next','table'];
const input=key('file'),choices=key('index'),status=key('result'),error=key('error'),warning=key('warning');
const first=samples[0],BASE={topic:first.topic,kind:'待核来源',author:'',source:'',code:'',x:'',y:'',question:'',setup:'',why:'',limit:'',next:'',table:'',index:0};
const states=all('[data-sample]');
let cleanup=()=>{},records=null,code='',dirty=false,timer=0,pending=false;
const word=v=>typeof v==='string'&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v);
const rowsToText=rows=>rows.map(r=>r.join('\t')).join('\n');
const msg=(message,bad=false)=>{status.textContent=message;status.classList.toggle('au-fail',bad)};
const set=(n,s)=>{key(n).value=s};
const note=(msg='',bad=false)=>{let dst=key('file-log');dst.textContent=msg;dst.classList.toggle('au-fail',bad)};
function chooseTopic(){
 key('origin').href=topics[field('topic')][1];
 key('lab').href=code?labs[code].file:'labs.html';
 key('lab').hidden=!code
}
function validateRow([x,y],row){
 const ok=v=>Number.isFinite(v)&&Math.abs(v)<1e100&&(v===0||Math.abs(v)>1e-80);
 if(!ok(x)||!ok(y))throw Error('第 '+row+' 行有无效数值，请核对数字与单位。')
}
function parse(raw){
 const lines=raw.split(/\r?\n/),rows=[],seen=new Set();
 for(let [i,line]of lines.entries()){
  if(!line.trim())continue;
  let pair=line.trim().split(/[,，]/);
  if(pair.length===1)pair=line.trim().split(/\s+/);
  if(pair.length!==2||pair.some(v=>!v.trim()))throw Error('第 '+(i+1)+' 行需要两个数字。单位放在轴名里。');
  const data=pair.map(number);validateRow(data,i+1);
  if(seen.has(data[0]))throw Error('第 '+(i+1)+' 行横坐标重复。选定一组或改用记录序号。');
  seen.add(data[0]);rows.push(data)
 }
 if(rows.length<3||rows.length>120)throw Error('至少填写 3 组读数，最多 120 组。');
 return rows.sort((a,b)=>a[0]-b[0])
}
function snapshot(){
 return {format:'qml-work-1',...Object.fromEntries(names.map(k=>[k,field(k)])),code,index:+field('index')||0}
}
function project(){
 const s=snapshot();
 const rows=parse(s.table);delete s.table;
 if(!s.x.trim()||!s.y.trim())throw Error('写好横轴和纵轴的名称、单位，就能预览。');
 if(s.x.trim()===s.y.trim())throw Error('两个坐标轴应代表不同的量。');
 return {...s,format:'qml-task-1',index:Math.min(s.index,rows.length-1),rows}
}
function refresh(idx){
 clearTimeout(timer);cleanup();cleanup=()=>{};chooseTopic();
 let ready;
 try{
  const rows=parse(field('table')),i=Number.isInteger(idx)?idx:+choices.value;
  choices.replaceChildren(...rows.map(([x,y],j)=>el('option',{value:j,text:nice(x,9)+'　→　'+nice(y,9)})));
  choices.value=String(i>=0&&i<rows.length?i:Math.floor(rows.length/2));choices.disabled=false;
  ready=project()
 }catch(err){
  if(!field('table').trim()||!field('x').trim()||!field('y').trim())choices.replaceChildren();
  choices.disabled=true;warning.hidden=false;warning.textContent='预览等待中。'+err.message;
  error.textContent=err.message;key('live').replaceChildren();return false
 }
 error.textContent='';warning.hidden=true;
 cleanup=runReading(key('live'),ready,true);return true
}
function label(k){
 states.forEach((e,j)=>e.setAttribute('aria-pressed',''+(j===k)))
}
function restore(d,k=-1,pack=null){
 records=pack;code=d.code||'';
 label(k);key('record').hidden=!pack;
 for(const key of names)set(key,key==='table'&&d.rows?rowsToText(d.rows):d[key]||'');
 dirty=false;msg('');note();refresh(d.index)
}
function storeDraft(){
 const doc=snapshot();
 saveFile('共建草稿_'+doc.topic+'.json',JSON.stringify(doc,null,2),'application/json;charset=utf-8');dirty=false;
 msg('已生成本机草稿。下次从“导入记录或草稿”继续。')
}
function readDraft(d){
 const v={...BASE,format:'qml-work-1'};
 if(!d||d.format!=='qml-work-1'||!Object.hasOwn(topics,d.topic)||!kinds.includes(d.kind)||!word(d.code)||(d.code&&!Object.hasOwn(labs,d.code)))throw Error('请导入本站的记录包或共建草稿。');
 for(let k of names){
  if(!word(d[k])||d[k].length>(key(k).maxLength>0?key(k).maxLength:64))throw Error('草稿里有一栏格式不符。');v[k]=d[k]
 }
 if(!Number.isInteger(d.index)||d.index<0||d.index>=120)throw Error('草稿的遮点位置无效。');
 return {...v,index:d.index,code:d.code}
}
function assignOptions(element,columns,pick){
 element.replaceChildren(...columns.map(x=>el('option',{text:x,value:x})));
 if(columns.includes(pick))element.value=pick
}
const recVal=(r,k)=>k===SERIAL?r.n:Object.hasOwn(r.values,k)?number(r.values[k]):NaN;
function recordPrep(obj){
 check(obj,labs);const lab=labs[obj.code];
 if(obj.entries.length<3)throw Error('至少要有三条记录。请在实验里继续“记读数”后重新保存。');
 const entries=obj.entries,fields=Object.keys(entries[0].values);
 const ys=fields.filter(k=>k.length<=55&&entries.every(r=>{let v=recVal(r,k);return Number.isFinite(v)&&Math.abs(v)<1e100&&(v===0||Math.abs(v)>1e-80)}));
 if(!ys.length)throw Error('没有每组都填满的数值列。请先整理原记录。');
 const unique=ys.filter(k=>new Set(entries.map(r=>recVal(r,k))).size===entries.length);
 const varied=ys.filter(k=>new Set(entries.map(r=>recVal(r,k))).size>1);
 const prefer=resultNames[obj.code]||[];
 const x=[obj.notes?.x,prefer[0],...unique].find(k=>unique.includes(k))||SERIAL;
 const y=[obj.notes?.y,prefer[1],...varied,...ys].find(k=>ys.includes(k)&&k!==x)||ys[0];
 const xs=[SERIAL,...ys];
 const meta=[...new Set(entries.map(r=>r.source))].join('、');
 const data={...BASE,topic:lab.topic,code:obj.code,kind:'待核来源',source:(obj.code+'　'+lab.title+'。记录标注　'+meta).slice(0,400),x:x===y?SERIAL:x,y,
  limit:lab.limit.slice(0,350),why:(obj.notes?.body||'').slice(0,520),index:Math.floor(entries.length/2)};
 data.table=buildRows(obj,data.x,y);
 return {data,xs,ys}
}
function buildRows(r,x,y){
 const raw=rowsToText(r.entries.map(t=>[recVal(t,x),recVal(t,y)]));
 if(raw.length>8000)throw Error('数据过长，请分组导入。');
 return raw
}
function columns(){
 if(!records)return;
 const x=field('fx'),y=field('fy');
 if(x===y){error.textContent='请选择两列不同的数据。';return}
 try{
  const text=buildRows(records,x,y);set('table',text);set('x',x);set('y',y);
  dirty=true;msg('');refresh(Math.floor(records.entries.length/2))
 }catch(e){error.textContent=e.message}
}
async function replace(){
 if(pending)return false;
 if(!dirty)return true;
 pending=true;
 const d=key('replace');d.returnValue='';openModal(d);
 await new Promise(resolve=>d.addEventListener('close',resolve,{once:true}));pending=false;
 if(d.returnValue==='save')storeDraft();
 return ['ok','save'].includes(d.returnValue)
}
async function openFile(){
 const f=input.files[0];input.value='';if(!f)return;
 try{
  if(f.size>6*1024*1024)throw Error('请选择不超过 6 MB 的 JSON 文件。');
  let d;try{d=JSON.parse(await f.text())}catch{throw Error('这个文件不能读作 JSON。')}
  if(d&&d.format==='qml-record-1'){
   const obj=recordPrep(d);
   if(!await replace())return;
   restore(obj.data,-1,d);
   assignOptions(key('fx'),obj.xs,obj.data.x);assignOptions(key('fy'),obj.ys,obj.data.y);
   key('recname').textContent='已选 '+d.code+'　共 '+d.entries.length+' 组。可改选任意两列。';
   note('已取原记录中的两列数值。请核对来源，补齐题目和实验条件。');dirty=true
  }else{
   const doc=readDraft(d);
   if(!await replace())return;
   restore(doc);note('已恢复草稿，可继续编辑。')
  }
 }catch(err){note(err.message+' 当前页面没有更换。',true)}
}
function standalone(d){
 let raw=JSON.stringify(d).replace(/[<>&\u2028\u2029]/g,s=>'\\u'+s.charCodeAt(0).toString(16).padStart(4,'0'));
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>江老师量子力学　同伴预测 ${d.topic}</title><style>${css}</style></head>
<body class="rd-sheet"><main><div id="reading"></div><noscript>请用允许本地 JavaScript 的浏览器打开。</noscript></main>
<script id="task" type="application/json">${raw}</script>
<script>'use strict';(${runReading.toString()})(document.getElementById('reading'),JSON.parse(document.getElementById('task').textContent));</script></body></html>`
}
function publish(){
 if(!refresh()){msg(error.textContent,true);key('table').focus();return}
 const d=project();
 for(let [n,label]of Object.entries({question:'题目',setup:'实验条件',why:'解释',limit:'适用条件',next:'复测方法',source:'数据来源'})){
  if(!d[n].trim()){const s='请先填写'+label+'。';msg(s,true);toast(s);key(n).focus();return}
 }
 if(d.kind==='待核来源'){msg('请先核对这组数据的性质。',true);key('kind').focus();return}
 const doc=standalone(d);
 saveFile('同伴预测_'+d.topic+'.html',doc,'text/html;charset=utf-8');
 msg('互动网页已生成，约 '+Math.ceil(new Blob([doc]).size/1024)+' KB。用浏览器单独打开即可试做。')
}
states.forEach((b,i)=>b.addEventListener('click',async()=>{if(await replace())restore(samples[i],i)}));
act('blank').addEventListener('click',async()=>{if(await replace()){restore({...BASE,topic:field('topic')});key('topic').focus()}});
act('draft').onclick=storeDraft;act('columns').onclick=columns;act('paper').onclick=publish;
input.onchange=openFile;
for(let k of [...names,'index'])key(k).addEventListener('input',()=>{
 dirty=true;label(-1);msg('');clearTimeout(timer);
 if(['topic','index'].includes(k))refresh();else timer=setTimeout(()=>refresh(),210)
});
let chosen=samples.findIndex(s=>s.code===param('sample'));if(chosen<0)chosen=0;
restore(samples[chosen],chosen)
})();
