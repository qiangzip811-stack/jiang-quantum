(function(){
'use strict';
const {$,all,json,saveCsv,toast}=Classroom,db=json('references'),links=all('[data-dataset]'),parts=all('.data-record');
let section;
function current(scroll=false){
 const name=location.hash.slice(1);
 section=parts.find(d=>d.id===name)||parts[0];
 for(let d of parts)d.hidden=d!==section;
 for(let link of links){
  if(link.dataset.dataset===section.id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
 }
 const wrap=$('.data-table',section);
 function update(){
  if(section.hidden)return;
  const cut=wrap.scrollWidth>wrap.clientWidth+1;
  wrap.tabIndex=cut?0:-1;
  wrap.classList.toggle('cut',cut)
 }
 update();requestAnimationFrame(update);
 if(scroll){
  const block=innerWidth<=840?section:$('.data-layout');
  if(block.getBoundingClientRect().top<0||innerWidth<=840)block.scrollIntoView({block:'start'})
 }
}
for(let link of links)link.addEventListener('click',ev=>{
 if(ev.ctrlKey||ev.altKey||ev.shiftKey||ev.metaKey)return;
 ev.preventDefault();if(link.hash!==location.hash)history.pushState({},'',link.hash);current(true)
});
window.addEventListener('hashchange',()=>current(true));window.addEventListener('resize',()=>current(false),{passive:true});
current();
if(document.fonts)document.fonts.ready.then(()=>current(false));
for(let form of all('form[data-q]')){
 const x=db[form.dataset.q],input=$('input',form),response=$('p',form);
 form.addEventListener('submit',ev=>{
   ev.preventDefault();
   const raw=input.value.normalize('NFKC').replaceAll(/−/g,'-').replace(/[%％]$/,(a)=>x.unitLabel==='%'?'':a).trim();
   const value=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d{1,3})?$/i.test(raw)?Number(raw):NaN;
   const ok=Number.isFinite(value)&&Math.abs(value-x.value)<x.tol+1e-11;
   response.classList.toggle('agreed',ok);
   response.textContent=!Number.isFinite(value)?'请只填数值，可带正负号。':ok?'与这组数相符。展开下方的依据，看看计算条件。':'再查一步。'+x.clue;
   if(!ok)input.focus({preventScroll:true});
 });
 input.addEventListener('input',()=>response.textContent='')
}
for(let b of all('[data-export]'))b.addEventListener('click',()=>{
 const x=db[b.dataset.export];
 saveCsv('QM-'+b.dataset.export+'-公开记录.csv',[x.headers,...x.rows,[],['记录',x.name],['类型',x.kind],['来源',x.source],['原始地址',x.url],['定位',x.locator],['条件',x.conditions],['单位与换算',x.unit]]);
});
let printState=[];
window.addEventListener('beforeprint',()=>{
 printState=all('details',section).map(d=>[d,d.open]);printState.forEach(([d])=>d.open=true)
});
window.addEventListener('afterprint',()=>{printState.forEach(([d,v])=>d.open=v);printState=[]});
})();
