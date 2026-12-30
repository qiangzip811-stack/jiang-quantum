(function(){
'use strict';
const {$,el,all,json,param,put,toast,openModal,copy,saveFile}=Classroom;
const {entries,plans}=json('library'),pool=$('#pool'),list=$('#order'),sec=$('#pick-sec'),kind=$('#pick-kind'),word=$('#pick-str');
const labels=Object.values(entries),available=labels.filter(x=>!x.id.includes('~'));
const variants=new Map(available.filter(x=>x.type==='实验').map(l=>[l.id,labels.filter(y=>y.code===l.code&&y.type===l.type)]));
const plan=param('lesson'),manual=param('list'),act=k=>$('[data-act="'+k+'"]');
const valid=ids=>Array.isArray(ids)&&ids.length<=32&&ids.every(k=>typeof k==='string'&&Object.hasOwn(entries,k));
const s=Object.hasOwn(plans,plan||'')?plan:'4.2',limit=32;
let order=manual!==null?manual.split(',').filter(Boolean):plans[s].ids.slice(),moved=[];
if(!valid(order)){order=[];toast('有些课程编号无法识别。请载入同一版的清单。')}
sec.value=manual!==null?(entries[order[0]]?.sec||''):s;
function button(text,aria,click,disabled=false,cls=''){
 return el('button',{type:'button',text,cls:cls||'btn border compact','aria-label':aria,title:aria,onclick:click,disabled})
}
function plain(x){return (x||'').normalize('NFKC').replace(/[\s。·]/g,'').toLowerCase()}
function collect(){
 const looking=plain(word.value),sel=sec.value;
 const hit=available.filter(a=>a.sec===sel||!sel).filter(a=>!kind.value||a.type===kind.value).filter(a=>!looking||plain([a.code,a.title,a.type,a.sec,a.extra,a.terms].join(' ')).includes(looking));
 $('#pool-status').textContent=hit.length?hit.length+' 项可选':'没有匹配项，试试清除筛选。';
 $('#load-plan').disabled=!sel;
 const body=document.createDocumentFragment();let count=0;
 const more=()=>{
  for(let end=Math.min(count+20,hit.length);count<end;count++){
   const d=hit[count],variantsOf=variants.get(d.id),k=d.id;
   const link=el('a',{cls:'try-name',href:d.file,target:'_blank',rel:'noopener',title:'在新标签中预览'},el('small',{text:d.type+'　'+d.code+(d.extra?'　·　'+d.extra:'')}),el('strong',{text:d.title+' ↗'}));
   let choice;
   const desc=el('div',{cls:'item-bracket'},link);
   if(variantsOf){
    choice=el('select',{'aria-label':d.code+' 起始条件'},variantsOf.map(v=>el('option',{value:v.id,text:v.extra||'初始状态'})));
    choice.addEventListener('change',()=>link.href=entries[choice.value].file);
    desc.append(choice)
   }
   const add=button('＋ 添加','添加 '+d.code+' '+d.title,()=>{
    if(order.length>=limit){toast('这一份最多安排 32 项。可以分段保存。');return}
    const id=choice?.value||k;order.push(id);paint('已添加 '+d.code+'，排在第 '+order.length+' 项。');
    toast(d.code+' 已加入第 '+order.length+' 项')
   },false,'btn soft compact');
   body.append(el('div',{cls:'source-item'},desc,add));
  }
  if(count<hit.length){
   const b=button('继续查看','继续查看候选材料',()=>{b.remove();more();pool.append(body)});body.append(b)
  }
 };
 more();pool.replaceChildren(body);
}
function replaceAs(ids,verb){
 if(!valid(ids))return;
 const go=()=>{order=ids.slice();paint(verb);if(order.length)toast('清单已更新，共 '+order.length+' 项')};
 if(!order.length||ids.join()===order.join())return go();
 const dialog=$('#replace');dialog.returnValue='';openModal(dialog);dialog.addEventListener('close',()=>{if(dialog.returnValue==='yes')go()},{once:true})
}
function linkFor(idx){
 const [href,hash]=entries[order[idx]].file.split('#');
 return href+(href.includes('?')?'&':'?')+'set='+order.join(',')+'&n='+idx+'&back=custom'+(hash?'#'+hash:'')
}
function edit(idx,offset){
 const [removed]=order.splice(idx,1);
 if(offset)order.splice(idx+offset,0,removed);
 const next=Math.min(order.length-1,Math.max(0,idx+offset));
 paint(offset?'已移到第 '+(next+1)+' 项。':'已移除 '+entries[removed].code+'。');
 if(order.length){
  const row=list.children[next],b=all('button',row)[offset===-1?0:offset===1?1:2];
  if(!b.disabled)b.focus();else $('a',row).focus()
 }else sec.focus()
}
function paint(msg='',write=true){
 list.replaceChildren(...order.map((id,j)=>{
  const r=entries[id],title=r.type+' '+r.code;
  return el('li',{cls:'lesson-item'},
   el('b',{text:String(j+1).padStart(2,'0')}),
   el('a',{href:linkFor(j),cls:'try-name'},el('small',{text:title+(r.extra?'　·　'+r.extra:'')}),el('strong',{text:r.title})),
   el('div',{cls:'order-buttons'},
    button('↑','上移第 '+(j+1)+' 项',()=>edit(j,-1),j===0,'order-edit'),
    button('↓','下移第 '+(j+1)+' 项',()=>edit(j,1),j===order.length-1,'order-edit'),
    button('×','移除第 '+(j+1)+' 项',()=>edit(j,0),false,'order-edit remove-item')))
 }));
 $('#empty').hidden=Boolean(order.length);
 $('#list-count').textContent=order.length+' 项';$('#order-status').textContent=msg;
 for(let name of ['save-plan','copy-plan','clean'])act(name).disabled=!order.length;
 const go=$('#launch');go.hidden=!order.length;
 if(order.length)go.href=linkFor(0);else go.removeAttribute('href');
 if(write){put('lesson',null);put('list',order.length?order.join(','):',')}
}
act('save-plan').addEventListener('click',()=>{
 if(!order.length)return;
 saveFile('QM-清单-'+entries[order[0]].code+'-'+order.length+'项.json',JSON.stringify({format:'qml-route-1',ids:order},null,2),'application/json;charset=utf-8')
});
act('copy-plan').addEventListener('click',()=>{
 const text=order.map((id,j)=>{const t=entries[id];return (j+1)+'. '+t.type+' '+t.code+'　'+t.title+(t.extra?'　·　'+t.extra:'')}).join('\n');
 copy('江老师量子力学 · 本次课堂安排\n\n'+text+'\n\n解压课程包后可按各编号搜索。','已复制本次安排')
});
const input=$('#route-file');
input.addEventListener('change',async()=>{
 const file=input.files?.[0];if(!file)return;input.value='';
 try{
  if(file.size>5000)throw Error();
  const item=JSON.parse((await file.text()).replace(/^\ufeff/,''));
  if(item.format!=='qml-route-1'||!valid(item.ids)||!item.ids.length)throw Error();
  replaceAs(item.ids,'清单已载入。')
 }catch{
  $('#order-status').textContent='没有读到本版清单。请选择用本页保存的 JSON 文件。';
  toast('文件无法识别，原顺序仍保留。')
 }
});
act('clean').addEventListener('click',()=>replaceAs([],'清单已清空。'));
$('#load-plan').addEventListener('click',()=>{if(plans[sec.value])replaceAs(plans[sec.value].ids,'已载入 '+sec.value+' 的备课卡。')});
$('#pool-reset').addEventListener('click',()=>{word.value='';kind.value='';sec.value='';collect();word.focus()});
for(let control of [sec,kind])control.addEventListener('change',collect);
word.addEventListener('input',collect);
paint('',false);collect();
})();

