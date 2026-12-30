(function(){
'use strict';
const {$,el,param,put,saveFile,toast,json,openModal}=Classroom;
const api=QMArithmetic(),{templates,css}=json('mk-config'),{standalone,script}=QMMiniExport;
const id=k=>document.getElementById('mk-'+k),act=k=>$('[data-act="mk-'+k+'"]');
const form=id('form'),selector=id('sample'),file=id('file'),confirm=id('guard');
const keys=[...Object.keys(api.fields),...api.numeric];
let applied=null,preview=null,dirty=false,pending=false,queued=null,seq=0,curr='';
const text=(key,s)=>{id(key).textContent=s};
const buttonLock=flag=>{for(let k of ['html','json','py'])act(k).disabled=flag};
function read(){
 const v={format:'QM-MiniLab/1'};
 for(const key of keys){
   const item=id(key);
   if(!item.value.trim()){item.closest('details')?.setAttribute('open','');item.focus();throw Error('请先补全“'+item.parentNode.querySelector('span').textContent+'”。')}
   v[key]=api.numeric.includes(key)?item.valueAsNumber:item.value
 }
 return api.validate(v)
}
function proof(report){
 const {v,op,actual,delta,ok}=report;
 const title=el('strong',{text:ok?'核对点吻合':'核对点有差异'});
 id('proof').classList.toggle('mk-disagree',!ok);
 id('proof').replaceChildren(title,el('p',{text:'x = '+api.format(v.testX)+'，a = '+api.format(v.testA)+' 时算得 '+api.format(actual)+'。预期 '+api.format(v.expect)+'，相差 '+api.format(delta)+'。'}),
  el('small',{text:ok?'检查了一个已知点。换一个条件再试。':'先复算单位、式子和初值。导出页会保留这个提示。'}))
}
function display(report,mode,index=''){
 const v=report.v;
 if(mode!=='apply'){
  for(let n of keys)id(n).value=v[n];
  selector.value=index;curr=index;
  const link=id('original');link.hidden=index==='';
  if(index!==''){
   let code=templates[Number(index)].lab;
   link.href='labs/'+code+'.html';link.textContent=code+' 原实验 ↗'
  }
  put('seed',index===''?null:v.sec);
  dirty=false
 }else dirty=true;
 preview?.destroy();preview=QMMiniView(id('holder'),v,QMArithmetic);
 applied=v;pending=false;buttonLock(false);
 text('python',script(v));text('error','');text('info','x　'+v.xName+'（'+v.xUnit+'）　a　'+v.aName+'（'+v.aUnit+'）　y　'+v.yName+'（'+v.yUnit+'）');
 text('status',mode==='apply'?'已按新式子重画。请核对读数。':'拖动图中游标或输入精确数值。点“留作参照”后再改变 a。');
 text('saved',report.ok?'可以保存当前模型。':'有一处参考读数待核对。');
 proof(report)
}
function replace(report,mode,index){
 const n=preview?.count()||0;
 if(!n&&(mode==='apply'||!dirty)){display(report,mode,index);return}
 queued=[report,mode,index];confirm.returnValue='back';
 text('guard-title',mode==='apply'?'重画会清空试做读数':'换成另一份实验吗？');
 text('guard-msg',(n?'当前有 '+n+' 条试做读数。继续会清空它们，可以先在图下保存 CSV。':'')+(mode!=='apply'&&dirty?'当前改动还没有另存模型 JSON，继续会覆盖编辑区。':''));
 openModal(confirm)
}
confirm.addEventListener('close',()=>{let next=queued;queued=null;if(confirm.returnValue==='replace'&&next)display(...next);else selector.value=curr});
function fromModel(k,force=false){
 if(k===''||!templates[+k]){selector.value=curr;return}
 const next=api.validate(templates[+k].doc);
 selector.value=curr;replace(next,'sample',String(k))
}
function need(){
 pending=true;dirty=true;buttonLock(true);text('error','');
 text('status','这里仍是上一次的图。改好后点“重画并核对”。');
 text('saved','编辑区有改动，重画后才会带入文件。');
 id('proof').replaceChildren(el('strong',{text:'等待核对改动'}))
}
form.noValidate=true;form.addEventListener('input',need);
form.onsubmit=e=>{
 e.preventDefault();try{const report=read();replace(report,'apply',curr)}
 catch(err){text('error',err.message+' 仍保留原图。');id('error').scrollIntoView({block:'nearest'})}
};
selector.addEventListener('change',()=>{seq++;fromModel(selector.value)});
act('reset').onclick=()=>{seq++;fromModel(curr||String(templates.length-1))};
act('load').onclick=()=>file.click();
file.addEventListener('change',async()=>{
 const f=file.files?.[0];if(!f)return;
 const turn=++seq;file.value='';
 try{
  if(f.size>24000)throw Error('请选择单份实验 JSON，大小不超过 24 KB。');
  const raw=await f.text();if(turn!==seq)return;
  if(raw.includes('\uFFFD'))throw Error('请选择 UTF-8 模型文件。');
  let v;try{v=JSON.parse(raw.replace(/^\uFEFF/,''))}catch{throw Error('文件内容不是可读的 JSON。')};
  replace(api.validate(v),'load','')
 }catch(err){if(turn===seq){text('status',err.message+' 原实验保留。');toast(err.message)}}
});
function send(ext){
 if(!applied||pending)return;
 let item=applied;
 if(ext==='html'){
  saveFile('课堂实验_'+item.sec+'.html',standalone(item,css),'text/html;charset=utf-8')
 }else if(ext==='py'){
  saveFile('模型复算_'+item.sec.replace('.','_')+'.py',script(item),'text/plain;charset=utf-8')
 }else{
  saveFile('学生模型_'+item.sec+'.json',JSON.stringify(item,null,2),'application/json;charset=utf-8');dirty=false
 }
 text('saved','已请求保存 '+ext.toUpperCase()+'。'+(ext==='json'?'将它保存在本机，便于以后续改。':'要续改请另存模型 JSON。'))
}
for(const ext of ['html','json','py'])act(ext).onclick=()=>send(ext);
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
const pos=templates.findIndex(t=>t.doc.sec===param('seed'));
const slot=pos<0?templates.length-1:pos;
display(api.validate(templates[slot].doc),'sample',String(slot));
})();

