(function(){
'use strict';
const {$,all,el,json,saveFile,saveCsv,param,copy,openModal}=Classroom;
const bank=json('fb-bank'),F=QMFeedback(bank),ref=k=>document.getElementById('fb-'+k),act=k=>$('[data-act="feedback-'+k+'"]');
const text=(k,t)=>{ref(k).textContent=t};
const form=ref('write'),section=ref('sec'),topic=ref('topic'),byId=k=>bank.sections.find(s=>s.id===k),place=ref('place');
const kinds=all('[name=type]',form);
const inputs=[0,1,2].map(i=>ref('p'+i)),draft=bank.kinds.map(()=>null),saved=bank.kinds.map(()=>null);
const locate=param('q')||param('sec')||'',pre=byId(locate.split('.').slice(0,2).join('.'))||byId('7.1');
section.value=pre.id;
let active=-1,changed=false,log=new Map(),limit=12;
function remember(){
 if(active>=0)draft[active]={sec:section.value,topic:topic.value,place:place.value,items:inputs.map(i=>i.value)}
}
function edited(d,i){
 return d&&[d.place,...d.items].some(t=>t.trim())&&saved[i]!==JSON.stringify(d)
}
function unkept(){remember();return draft.some(edited)}
function openTopic(){
 const s=byId(section.value),item=s.topics.find(t=>t[0]===topic.value);
 const a=ref('link');a.href=item?item[2]:s.file;a.textContent='返回 '+(item?item[0]:s.id)+' 核对 ↗'
}
function refreshSec(initial){
 const s=byId(section.value);
 topic.replaceChildren(el('option',{value:'',text:'本节整体'}),...s.topics.map(([code,name])=>el('option',{text:code+'　'+name,value:code})));
 if(initial&&s.topics.some(k=>k[0]===locate))topic.value=locate;
 openTopic()
}
function showType(index){
 remember();
 const d=draft[index]||{sec:section.value,topic:topic.value,place:'',items:['','','']};
 section.value=d.sec;refreshSec(false);topic.value=d.topic;openTopic();place.value=d.place;
 const current=bank.kinds[index];active=index;kinds[index].checked=true;
 inputs.forEach((box,i)=>{text('l'+i,current.label[i]);box.placeholder=current.hint[i];box.value=d.items[i]});
 const [sample,idea,watch]=bank.examples[index];
 ref('example').replaceChildren(el('strong',{text:sample}),el('p',{text:idea}),el('p',{text:watch,cls:'subtle'}));
 text('form-state',draft.some((d,i)=>i!==active&&edited(d,i))?'每种建议分别保留章节和文字。切换后记得逐条保存。':'')
}
refreshSec(true);showType(param('kind')==='engineering'?1:param('kind')==='lab'?2:0);
section.onchange=()=>refreshSec(false);topic.onchange=openTopic;
kinds.forEach((button,i)=>button.onchange=()=>showType(i));
form.addEventListener('input',()=>{text('form-state','')});
form.onsubmit=e=>e.preventDefault();
function collect(){
 const rec=F.feedback({format:F.one,isbn:bank.edition,sec:section.value,topic:topic.value,kind:active,place:place.value,items:inputs.map(n=>n.value)});
 return rec
}
function deliver(type){
 let v;try{v=collect()}catch(e){text('form-state',e.message);inputs[0].focus();return}
 const name='课程反馈_'+(v.topic||v.sec)+'_'+bank.kinds[v.kind].name;
 if(type==='copy'){copy(F.print(v),'已复制这条建议','复制课程建议');return}
 const binary=type==='one';
 saveFile(name+(binary?'.json':'.txt'),binary?JSON.stringify(v,null,2):'\ufeff'+F.print(v),(binary?'application/json':'text/plain')+';charset=utf-8');
 remember();saved[active]=JSON.stringify(draft[active]);
 const unsaved=unkept();
 text('form-state','已请求保存这一条。'+(unsaved?'其他类型的文字需要各自保存。':'请检查浏览器的下载目录。'))
}
for(const key of ['one','text','copy'])act(key).onclick=()=>deliver(key);
const file=ref('files'),filters=['ch','kind','state'].map(ref);
const guard=ref('guard');
const order=(a,b)=>(a.record.topic||a.record.sec).localeCompare(b.record.topic||b.record.sec,'zh-CN',{numeric:true});
const listAll=()=>[...log.values()].sort(order);
function visible(){
 const [c,k,s]=filters.map(i=>i.value);return listAll().filter(v=>(!c||v.record.sec[0]===c)&&(!k||String(v.record.kind)===k)&&(!s||String(v.state)===s))
}
function paint(){
 const active=log.size>0;ref('view').hidden=!active;act('keep').disabled=act('sheet').disabled=!active;
 const list=visible(),cnt=bank.kinds.map((k,i)=>k.name+' '+list.filter(v=>v.record.kind===i).length);
 text('stats','共 '+log.size+' 条，当前筛选 '+list.length+' 条　'+cnt.join('　'));
 const panel=ref('list');panel.replaceChildren();
 for(const r of list.slice(0,limit)){
   const rec=r.record,k=bank.kinds[rec.kind];
   const head=el('div',{cls:'fb-rec-title'},el('strong',{text:F.title(rec)}),el('span',{text:k.name}));
   const status=el('select',{'aria-label':'处理进度 '+F.title(rec)},bank.tags.map((label,i)=>el('option',{value:''+i,text:label,selected:i===r.state})));
   status.onchange=()=>{
    r.state=Number(status.value);changed=true;
    text('merge','已修改处理进度，请保存整理记录。');
    if(ref('state').value){paint();ref('state').focus({preventScroll:true})}
   };
   const note=el('textarea',{value:r.note,maxLength:400,rows:2,placeholder:'可记复算结果、判断人角色、修改位置或试教日期。勿记录学生姓名。','aria-label':'课程组记录 '+F.title(rec)});
   note.oninput=()=>{changed=true;r.note=note.value;text('merge','整理记录有改动，离开前请保存。')};
   const words=rec.items.flatMap((t,i)=>t?[el('dt',{text:k.label[i]}),el('dd',{text:t})]:[]);
   panel.append(el('article',{cls:'fb-card'},el('div',{},head,rec.place?el('p',{cls:'fb-ref',text:rec.place}):null,el('dl',{},words)),
     el('div',{cls:'fb-log-entry'},el('label',{},'处理进度',status),el('label',{},'课程组记录',note))))
 }
 act('next').hidden=limit>=list.length;
 act('sheet').disabled=!list.length;
 act('sheet').querySelector('span').textContent=list.length===log.size?'导出 CSV':'导出筛选 CSV'
}
filters.forEach(b=>b.onchange=()=>{limit=12;paint()});
act('next').onclick=()=>{limit+=12;paint()};
function allItems(){filters.forEach(f=>f.value='');limit=12;paint()}
act('unfilter').onclick=allItems;
act('open').onclick=()=>file.click();
file.onchange=async()=>{
 const files=Array.from(file.files||[]);file.value='';if(!files.length)return;
 if(files.length>200||files.reduce((n,f)=>n+f.size,0)>3500000){text('merge','文件过多或过大。请选择至多 200 个 JSON，每批合计不超过 3.5 MB。');return}
 act('open').disabled=true;act('empty').disabled=true;
 const before=log.size;let mistakes=0,warnings=0,repeat=0,why='';
 try{
  for(let f of files){
    try{
     const rr=F.merge(log,F.bundle(await f.text()));log=rr.next;repeat+=rr.dup;warnings+=rr.conflicts;
    }catch(err){mistakes++;why=err instanceof SyntaxError?'请核对 JSON 是否完整。':err.message}
  }
  const count=log.size-before;changed=changed||count>0;
  text('merge','加入 '+count+' 条，重复 '+repeat+' 条。'+(warnings?'其中 '+warnings+' 条处理意见不同，仍用本页先前记录。':'')+(mistakes?'跳过 '+mistakes+' 个文件。'+why:''));
  allItems()
 }finally{act('open').disabled=false;act('empty').disabled=false}
};
act('keep').onclick=()=>{
 const rows=listAll();if(!rows.length)return;
 saveFile('教材和课程_整理记录.json',JSON.stringify({format:F.many,rows}),'application/json;charset=utf-8');
 text('merge','已请求保存全部 '+rows.length+' 条和处理意见。下次可直接读入这个 JSON。');changed=false
};
act('sheet').onclick=()=>{
 const rows=visible();if(!rows.length)return;
 saveCsv('教材和课程_处理清单.csv',F.table(rows));text('merge','本次 CSV 含当前筛选的 '+rows.length+' 条。若要续改，请再保存完整 JSON。')
};
act('empty').onclick=()=>{guard.returnValue='back';openModal(guard)};
guard.addEventListener('close',()=>{if(guard.returnValue==='clear'){log=new Map();changed=false;allItems();text('merge','已清空本页整理区。')}})
window.addEventListener('beforeunload',e=>{if(unkept()||changed){e.preventDefault();e.returnValue=true}});
})();
