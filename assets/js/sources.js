(function(){
'use strict';
const {$,el,param,json,put}=Classroom;
const data=json('source-data'),q=$('#ref-query'),ch=$('#ref-ch'),type=$('#ref-type'),list=$('#ref-docs'),more=$('[data-act=ref-next]'),clear=$('[data-act=ref-clear]'),message=$('#ref-state');
const clean=s=>s.toString().normalize('NFKC').toLowerCase().replace(/[。．]/g,'.').replace(/\s/g,'');
let filtered=[],offset=0;
function make(item,k){
 const {r,uses}=item;
 const title=el('a',{text:r.name,href:r.url,cls:'ref-origin',target:'_blank',rel:'noopener noreferrer'});
 const labels=el('div',{cls:'ref-host'},el('span',{text:String(k+1).padStart(3,'0')}),el('span',{text:r.domain}));
 const region=el('div',{cls:'ref-near'});
 const screen=xs=>xs.map(d=>el('a',{href:d.local,title:d.title,text:(d.code===d.kind||d.code.startsWith(d.kind)?'':d.kind+' ')+d.code,'aria-label':'返回'+d.kind+' '+d.code+' '+d.title}));
 region.append(...screen(uses.slice(0,7)));
 if(uses.length>7){
  let b=el('button',{text:'另有 '+(uses.length-7)+' 处',type:'button'});b.onclick=()=>{b.replaceWith(...screen(uses.slice(7)))};region.append(b)
 }
 const core=el('div',{cls:'ref-core'},title,region);
 if(r.aliases.length>1)core.append(el('details',{},el('summary',{text:'不同页面的引文说明'}),el('ul',{},r.aliases.slice(1).map(s=>el('li',{text:s})))));
 return el('li',{},labels,core)
}
function paint(){
 const end=Math.min(offset+24,filtered.length);
 list.append(...filtered.slice(offset,end).map((item,j)=>make(item,offset+j)));
 const fragment=filtered.length===0?'没有相符的资料。可换一个实验码或缩短关键词。':'找到 '+filtered.length+' 个入口，显示 '+end+' 个。';
 message.textContent=fragment;offset=end;more.hidden=offset>=filtered.length
}
function lookup(){
 const terms=q.value.split(/\s+/).map(clean).filter(Boolean);
 filtered=[];
 for(let r of data){
  let candidates=r.from.filter(x=>(!ch.value||String(x.chap)===ch.value)&&(!type.value||x.kind===type.value));
  if(!candidates.length)continue;
  let common=clean(r.aliases.join(' ')+r.url),rank=0;
  candidates=candidates.filter(x=>terms.every(t=>{
   const code=clean(x.code);
   if(code===t){rank=Math.max(rank,99);return true}
   if(/^[a-z]{1,2}\d{1,2}$/.test(t)||/^\d+\.\d+\.\d+$/.test(t))return false;
   if(code.startsWith(t+'.')){rank=Math.max(rank,60);return true}
   return common.includes(t)||clean(x.code+' '+x.title+' '+x.kind).includes(t)
  }));
  if(candidates.length)filtered.push({r,uses:candidates,rank})
 }
 filtered.sort((a,b)=>b.rank-a.rank);
 list.replaceChildren();offset=0;paint()
}
let timer=0;
q.oninput=()=>{clearTimeout(timer);timer=setTimeout(lookup,125)};
ch.onchange=type.onchange=lookup;
clear.onclick=()=>{q.value='';ch.value='';type.value='';lookup();q.focus()};
q.value=(param('q')||'').slice(0,100);more.onclick=paint;lookup()
})();
