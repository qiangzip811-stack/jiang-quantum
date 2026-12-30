(function(){
'use strict';
const {$,el,saveFile,openModal,json}=Classroom;
const fmt=QMTrialFormat,bank=QMClassBank,more=json('rv-access');
const $id=name=>document.getElementById('rv-'+name),act=name=>$('[data-act="'+name+'"]');
const text=(name,value)=>{$id(name).textContent=value},entry=$('#review-file'),dialog=$id('confirm');
let record,report,dirty=false,source='',pending=null,readCount=0;
const blank='未记录';
function printFields(){
 text('level-text',fmt.levels[record.notes.level]);
 for(const key of fmt.fields)text(key+'-text',record.notes[key].trim()||blank)
}
function writeNotes(){
 if(!record)return;
 record.notes.level=Number($id('level').value);
 for(let key of fmt.fields)record.notes[key]=$id(key).value;
 printFields();
 dirty=true;text('save-status','手记有修改，离开前请先保存。')
}
function graph(d){
 const display=$id('graph');display.replaceChildren();
 const head=el('div',{cls:'rv-chart-top'},el('h3',{text:'各项占本轮票数的比例'}),el('span',{text:'0 — 100%'}));
 display.append(head);
 for(const row of d.lines){
   const title=el('span',{cls:'rv-answer',text:row.title});
   const label=el('div',{cls:'rv-opt-line'},el('strong',{text:row.label}),title);
   if(row.answer)label.append(el('span',{cls:'rv-key',text:'参考'}));
   if(d.paired)label.append(el('span',{cls:'rv-pp',text:fmt.pp(row.delta)+' 个百分点'}));
   const item=el('section',{cls:'rv-option'+(row.answer?' rv-correct':'')},label);
   for(let [j,n] of row.counts.entries()){
    const rate=row.rates[j],line=el('span',{cls:'rv-bar'});
    line.style.width=(rate??0)+'%';
    const track=el('span',{cls:'rv-track'+(rate===null?' rv-empty':''),'aria-hidden':'true'},line);
    item.append(el('div',{cls:'rv-compare row-'+j},
      el('span',{cls:'rv-rnd',text:'第 '+(j+1)+' 轮'}),track,
      el('span',{cls:'rv-total',text:n+' / '+d.totals[j]+' 票'}),
      el('b',{text:fmt.pretty(rate)})))
   }
   display.append(item)
 }
}
function show(v,which=''){
 record=v;report=fmt.digest(v);source=which;dirty=false;
 const {item:t,mode,notes}=v,m=more[t.id],d=report;
 document.documentElement.dataset.ch=t.id.charAt(0);
 const sample=mode==='示例数据',counts=d.totals.map((n,i)=>'第 '+(i+1)+' 轮 '+n+' 票').join('　·　');
 const sourceText=sample?'练习用的虚构票数，未采自课堂。':d.practice?'本机预演，只用于检查流程。':'汇总取自所选文件，无个人答题轨迹。';
 text('source',mode+'　/　'+counts);text('origin',sourceText);
 $id('example').classList.toggle('rv-actual',!d.practice);
 for(const key of ['norm','diff']){
   const btn=act('rv-'+key);
   btn.setAttribute('aria-pressed',String(which===key));
   btn.querySelector('span').textContent=sample?(key==='norm'?'两轮等票':'总票数变少'):(key==='norm'?'看等票示例':'看减票示例')
 }
 text('id','随堂判断　'+t.id);text('title',t.title);text('prompt',t.prompt);
 text('summary',d.headline);text('probe',d.probe);text('ask',m.ask);
 $id('limit').replaceChildren(...d.notes.map(p=>el('p',{text:p})));
 const lab=$id('lab');lab.href=m.source||m.url;
 lab.textContent=m.source?'读原始史料 ↗':t.lab+'　'+m.lab+' ↗';
 $id('qpage').href='topics/'+t.id+'.html';
 $id('plan').href='lessons/'+t.sec+'.html';$id('start').href='classroom.html?q='+t.id;
 graph(d);$id('level').value=''+notes.level;
 for(let key of fmt.fields)$id(key).value=notes[key];
 printFields();
 text('save-status','离开前请保存。手记含票数和本页文字。');
 text('upload','');
 document.title=t.id+'　'+mode+' · 课后复盘 · 江老师量子力学'
}
function propose(v,which=''){
 if(!dirty){show(v,which);return}
 pending=[v,which];dialog.returnValue='cancel';openModal(dialog)
}
dialog.addEventListener('close',()=>{
 const next=pending;pending=null;
 if(!next||!['save','replace'].includes(dialog.returnValue))return;
 if(dialog.returnValue==='save')save();
 show(...next)
});
function save(){
 saveFile('复盘_'+record.item.id+'_'+record.mode+'.json',fmt.serialize(record),'application/json;charset=utf-8');
 dirty=false;text('save-status','已请求下载手记。请在下载目录核对文件，下次可用它继续写。')
}
function reportText(){
 const {item:t,mode,notes}=record,d=report;
 const out=['江老师量子力学　试教手记',t.id+'　'+t.title,$id('source').textContent,$id('origin').textContent,'',t.prompt,''];
 for(const l of d.lines){
  out.push(l.label+'　'+l.title+(l.answer?'　[参考]':''));
  for(let i=0;i<l.counts.length;i++)out.push('第 '+(i+1)+' 轮　'+l.counts[i]+' / '+d.totals[i]+' 票　'+fmt.pretty(l.rates[i]));
  if(d.paired)out.push('相差 '+fmt.pp(l.delta)+' 个百分点');
  out.push('')
 }
 out.push(d.headline,...d.notes,'',d.probe,more[t.id].ask,'','现场解释　'+fmt.levels[notes.level]);
 for(let key of fmt.fields)out.push($('label[for="rv-'+key+'"]').textContent,notes[key]||blank,'');
 return '\uFEFF'+out.join('\r\n')
}
for(let [i,k] of fmt.levels.entries())$id('level').append(el('option',{value:''+i,text:k}));
$id('level').addEventListener('change',writeNotes);
for(let key of fmt.fields)$id(key).addEventListener('input',writeNotes);
act('rv-norm').onclick=()=>{readCount++;if(source!=='norm')propose(fmt.example(bank),'norm')};
act('rv-diff').onclick=()=>{readCount++;if(source!=='diff')propose(fmt.example(bank,'unequal'),'diff')};
act('review-read').onclick=()=>entry.click();
entry.addEventListener('change',async()=>{
 const f=entry.files?.[0];if(!f)return;
 const token=++readCount;entry.value='';
 try{
   if(f.size>=65536)throw new Error('文件过大。请选择原始单题汇总或复盘手记。');
   const value=fmt.parseFile(await f.text(),bank);if(token!==readCount)return;
   propose(value)
 }catch(e){if(token===readCount)text('upload','没有更换当前记录。'+e.message)}
});
act('review-save').onclick=save;
act('review-txt').onclick=()=>saveFile('复盘_'+record.item.id+'_'+record.mode+'.txt',reportText(),'text/plain;charset=utf-8');
act('review-print').onclick=()=>window.print();
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
show(fmt.example(bank),'norm');
})();

