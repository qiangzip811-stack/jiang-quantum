(function(){
'use strict';
const {$,all}=Classroom,host=$('.library'),film=host.dataset.gallery==='video',buttons=all('#chapter-filter button'),sections=all('.chapter-library');
const query=$('#library-search'),kind=$('#library-kind'),section=$('#library-section'),count=$('#filter-count'),empty=$('#filter-empty');
let chapter='0';
function canon(v){return String(v||'').normalize('NFKC').trim().toLowerCase().replace(/[\-，。、,（）()－—]/g,'')}
const entries=all('.chapter-library article').map(node=>({node,code:node.dataset.search.split(' ')[0].toLowerCase(),search:canon(node.dataset.search),sec:node.dataset.section,kind:node.dataset.kind,chapter:node.closest('[data-chapter]').dataset.chapter}));
function matching(){
 let words=canon(query.value).split(/\s+/).filter(Boolean);let n=0,show=new Set();
 for(const item of entries){
  let ok=(!kind.value||item.kind===kind.value)&&(chapter==='0'||chapter===item.chapter)&&(!section.value||section.value===item.sec);
  ok=ok&&words.every(w=>/^[a-z]\d+$/.test(w)?w===item.code||item.search.split(' ').includes(w):item.search.includes(w));
  item.node.hidden=!ok;
  if(ok){n++;show.add(item.chapter)}
 }
 for(let row of sections)row.hidden=!show.has(row.dataset.chapter);
 count.textContent='共 '+n+(film?' 条片':' 项实验');empty.hidden=n!==0;
 for(let button of buttons)button.setAttribute('aria-pressed',String(button.dataset.ch===chapter));
 for(let opt of section.options)opt.hidden=!!(opt.value&&chapter!=='0'&&opt.dataset.ch!==chapter)
}
function persist(){
 matching();
 const url=new URL(location.href);
 for(const [key,v]of [['ch',chapter==='0'?'':chapter],['sec',section.value],['kind',kind.value],['q',query.value.trim()]]){
  v?url.searchParams.set(key,v):url.searchParams.delete(key)
 }
 try{history.replaceState(null,'',url)}catch{}
}
function initial(){
 const p=new URLSearchParams(location.search);
 chapter=buttons.some(b=>b.dataset.ch===p.get('ch'))?p.get('ch'):'0';
 section.value=p.get('sec')||'';if(section.selectedIndex<0)section.selectedIndex=0;
 if(section.value&&chapter!=='0'&&!section.value.startsWith(chapter+'.'))section.value='';
 kind.value=p.get('kind')||'';if(kind.selectedIndex<0)kind.selectedIndex=0;
 query.value=(p.get('q')||'').slice(0,70);matching()
}
buttons.forEach(button=>button.addEventListener('click',()=>{chapter=button.dataset.ch;section.value='';persist()}));
query.addEventListener('input',persist);section.addEventListener('change',persist);kind.addEventListener('change',persist);
for(let b of all('[data-act=clear],[data-act=show-all]'))b.addEventListener('click',()=>{
 chapter='0';kind.value='';section.value='';query.value='';persist();query.focus({preventScroll:true})
});
window.addEventListener('popstate',initial);initial()
})();
