(function(){
'use strict';
const {$,all,keys}=Classroom;
const rail=$('#yearline'),links=all('[data-chrono]',rail),items=all('[data-event]');
let selected=0;
function paint(i,mode){
 selected=Math.max(0,Math.min(i,links.length-1));
 const active=links[selected];
 links.forEach((a,index)=>{if(index===selected)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
 items.forEach((a,index)=>a.hidden=selected!==index);
 const left=active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2;
 rail.scrollTo({left,behavior:mode==='rail'&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'});
 if(mode==='key')active.focus({preventScroll:true});
 if(mode==='move'||mode==='key'&&(rail.getBoundingClientRect().bottom<0||rail.getBoundingClientRect().top>innerHeight))rail.parentElement.scrollIntoView({block:'start'});
}
function sync(){paint(Math.max(0,items.findIndex(t=>t.id===location.hash.slice(1))))}
function visit(i,mode){
 if(i<0||i>=items.length)return;
 const id=items[i].id;
 if(location.hash!=='#'+id){
  try{history.pushState(null,'','#'+id)}catch{location.hash=id}
 }
 paint(i,mode)
}
for(let a of all('.story a[href^="#"]')){
 const i=items.findIndex(t=>'#'+t.id===a.getAttribute('href'));
 if(i<0)continue;
 a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();visit(i,a.hasAttribute('data-chrono')?'rail':'move')
 })
}
document.addEventListener('keydown',ev=>{
 if(!['ArrowLeft','ArrowRight'].includes(ev.key)||ev.altKey||ev.ctrlKey||ev.metaKey||ev.isComposing||$('dialog[open]'))return;
 if(keys(ev)&&!ev.target.closest('#yearline'))return;
 ev.preventDefault();visit((selected+(ev.key==='ArrowRight'?1:-1)+items.length)%items.length,'key')
});
window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);
sync();window.addEventListener('resize',()=>paint(selected),{passive:true});
})();
