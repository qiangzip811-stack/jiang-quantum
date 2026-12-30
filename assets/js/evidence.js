(function(){
'use strict';
const {$,all,json,saveFile,toast}=Classroom;
const doc=json('ev-data'),a=doc.answer!==null,stack=$('#ev-stack'),items=all('[data-ev]'),act=s=>$('[data-act="'+s+'"]');
const list=()=>all('[data-ev]'),current=$('#ev-order'),output=$('#ev-result');
const reply=i=>$('[name="'+i+'"]:checked')?.value;
let locked=false;
function order(){
 if(!a)return;
 let els=list();
 for(let [j,e]of els.entries()){
  $('[data-move="-1"]',e).disabled=locked||j===0;
  $('[data-move="1"]',e).disabled=locked||j===els.length-1
 }
 current.textContent='当前顺序　'+els.map(e=>e.dataset.key).join(' → ');current.hidden=false
}
function set(v){
 locked=v;order();
 for(let elem of all('input[type="radio"]',$('.ev-grid')))elem.disabled=v;
 for(let e of all('.ev-note'))e.hidden=!v;
 $('#ev-reason').hidden=$('#ev-revisit').hidden=!v;act('echeck').disabled=v
}
stack.addEventListener('click',ev=>{
 const btn=ev.target.closest('[data-move]');if(!btn||locked||btn.disabled)return;
 const e=btn.closest('[data-ev]'),move=+btn.dataset.move;
 if(move===-1)stack.insertBefore(e,e.previousElementSibling);
 else stack.insertBefore(e.nextElementSibling,e);
 order();const f=btn.disabled?$('[data-move]:not(:disabled)',e):btn;f?.focus({preventScroll:true});
 const r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)e.scrollIntoView({block:'nearest'})
});
act('echeck').onclick=()=>{
 if(locked)return;
 if(a&&!reply('select')){output.textContent='请先选择提出能量份额的那张卡。';$('input[name=select]').focus();return}
 const missing=a?null:items.find(e=>!reply('ev'+e.dataset.ev));
 if(missing){output.textContent='还缺记录'+missing.dataset.key+'的类别。';$('input',missing).focus();return}
 let pass=0;
 for(let [j,e]of list().entries()){
  const n=+e.dataset.ev,k=doc.cards[n],right=a?n===j:reply('ev'+n)===k.kind;
  const p=$('.ev-line b',e);
  p.textContent=(right?'相符':'再看')+'　'+(a?'第 '+(n+1)+' 份 · ':'')+k.kind;
  e.classList.toggle('ev-recheck',!right);pass+=+right
 }
 const sorted=doc.cards.map(r=>r.key).join(' → ');
 output.textContent=a?(pass===4?'四份的先后顺序都对。':'按文字记录日期，顺序是 '+sorted+'。')+(+reply('select')===doc.answer?'你也找到了引入能量份额的记录。':'能量份额出现在记录'+doc.cards[doc.answer].key+'。'):pass+' / 4 项相符。翻看各卡下的理由与原文。';
 set(true);toast('每份材料下方已展开出处和理由。')
};
act('eagain').onclick=()=>{
 items.forEach(e=>{stack.append(e);e.classList.remove('ev-recheck')});
 for(let q of all('input[type="radio"]',$('.ev-grid')))q.checked=false;
 output.textContent='判断文字已保留，可继续修改。';set(false);
 stack.scrollIntoView({block:'start'})
};
act('esave').onclick=()=>{
 const out=['江老师量子力学　·　史料辨析 '+doc.topic,doc.ask,$('#ev-idea').value.trim()||'未写下文字',
  a?'我的排序　'+current.textContent+'　我选了记录'+doc.cards[+reply('select')].key:items.map(e=>e.dataset.key+'　'+reply('ev'+e.dataset.ev)).join('，'),
  output.textContent,doc.caution,'',...doc.cards.flatMap(c=>['记录'+c.key+'　'+c.year+'　'+c.who+'　'+c.kind,c.observation,c.why,c.source,c.locator,c.url,''])].join('\n');
 saveFile('史料辨析_'+doc.topic+'.txt','\ufeff'+out,'text/plain;charset=utf-8')
};
order()
})();
