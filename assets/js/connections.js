(function(){
'use strict';
const {$,all,el,param,put,openModal,json,root}=Classroom;
const modal=$('#mp'),out=$('#mp-read'),picker=$('#mp-pick'),open=$('#open-map'),back=$('#mp-back'),forward=$('#mp-next'),overview=$('#mp-over');
const m=json('mp-data'),nodes=m.nodes,edges=m.edges;
let selected='all',last=-1;
const title=(n)=>n.id+'　'+n.caption;
function links(n){
 const link=(url,label,addon)=>{
  const a=el('a',{href:root+url},el('div',{},el('b',{text:label}),el('span',{text:addon})),el('i',{'aria-hidden':'true',text:'→'}));
  return a
 };
 return el('div',{cls:'mp-links'},link(n.labEntry,'实验 '+n.lab,n.labTitle),
 link(n.clipEntry,(n.dedicated?'短片 ':'同节片 ')+n.clip.toUpperCase()+'　'+n.stamp+' 停问',n.clipTitle),
 link(n.question,'随堂题 '+n.id,n.tag))
}
function button(s,code){
 return el('button',{type:'button',text:s,cls:'mp-mini',onclick:()=>show(code,true)})
}
function related(node){
 const block=el('div',{cls:'mp-relations'});
 for(let [idx,r]of edges.entries()){
  if(r.i!==node&&r.j!==node)continue;
  const incoming=r.j===node,n=nodes[incoming?r.i:r.j];
  block.append(button((incoming?'从 ':'到 ')+n.id+'　'+r.reason,'e'+idx))
 }
 return block
}
function focus(code){
 for(let z of all('[data-node]',modal)){
  const i=+z.dataset.node,e=edges[+code.slice(1)];
  z.setAttribute('aria-pressed',String(code==='p'+i));
  z.classList.toggle('mp-near',code[0]==='e'&&!!e&&[e.i,e.j].includes(i));
  z.classList.toggle('mp-to',code[0]==='e'&&!!e&&e.j===i)
 }
 for(let z of all('[data-edge]',modal))z.setAttribute('aria-pressed',String(code==='e'+z.dataset.edge));
 for(let z of all('[data-wire]',modal))z.classList.toggle('mp-shown',code==='e'+z.dataset.wire);
}
function caption(k){return el('h3',{text:k})}
const small=k=>el('div',{cls:'mp-tag',text:k}),body=k=>el('p',{text:k});
function show(code,jump=false){
 const id=+code.slice(1);let page=String(m.id);
 out.replaceChildren();
 if(code[0]==='p'&&nodes[id]){
  const n=nodes[id];page=n.id;
  out.append(small('小目 '+n.id),caption(n.caption),body(n.idea),links(n),related(id));
  last=edges.findIndex(e=>e.i===id);if(last<0)last=edges.findIndex(e=>e.j===id);last--;
 }else if(code[0]==='e'&&edges[id]){
  last=id;const e=edges[id];page=m.id+'-r'+(id+1);
  const before=nodes[e.i],after=nodes[e.j];
  out.append(small(e.kind+'　·　'+e.a+' → '+e.b),caption(e.reason),body(e.how),
   el('div',{cls:'mp-follow'},button('从　'+title(before),'p'+e.i),button('到　'+title(after),'p'+e.j)),
   links(after))
 }else{
  code='all';last=-1;
  out.append(small('从这里出发'),body(m.from),small('学完再回答'),body(m.conclude),
  el('div',{cls:'mp-note',text:'这张图选取本章主线。全部小目和资料请在章节目录中查看。'}))
 }
 focus(code);selected=code;picker.value=code;
 back.disabled=code==='all';overview.disabled=code==='all';
 $('#mp-count').textContent=(code[0]==='e'?id+1:'—')+' / '+edges.length;
 $('span',forward).textContent=code==='all'?'顺着关系看':last===edges.length-1?'回到概览':code[0]==='p'?'看关联':'下一条';
 put('map',page);out.scrollTop=0;
 if(modal.open&&jump){
  if(innerWidth<=760){out.setAttribute('tabindex','-1');out.focus({preventScroll:true});out.scrollIntoView({block:'nearest',behavior:'instant'})}
  else{$('#mp-name').focus({preventScroll:true});$('.mp-scroll',modal).scrollTop=0}
 }
}
function choose(t){
 const control=t.closest('[data-node],[data-edge]');if(!control)return;
 const node=control.dataset.node!==undefined;
 const n=(node?'p':'e')+(node?control.dataset.node:control.dataset.edge);
 show(n,false)
}
for(let b of all('[data-node],[data-edge]',modal)){
 b.addEventListener('click',()=>choose(b));
 if(b.namespaceURI==='http://www.w3.org/2000/svg')b.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(b)}
 })
}
picker.onchange=()=>show(picker.value);
overview.onclick=()=>show('all');
function move(delta){
 const target=last+delta;
 show((target<0||target>=edges.length)?'all':'e'+target);
 if(innerWidth<761&&selected!=='all')out.scrollIntoView({block:'nearest',behavior:'instant'})
}
forward.onclick=()=>move(1);
back.onclick=()=>selected[0]==='p'?show('all'):move(-1);
modal.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target===picker||e.defaultPrevented)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
});
function start(value){
 const index=nodes.findIndex(n=>n.id===value),k=edges.findIndex((_,j)=>m.id+'-r'+(j+1)===value);
 show(index!==-1?'p'+index:k!==-1?'e'+k:'all');
 document.body.classList.add('mp-active');openModal(modal);$('.mp-scroll',modal).scrollTop=0;$('#mp-name').focus({preventScroll:true})
}
open.addEventListener('click',()=>start(m.id+''));
modal.addEventListener('close',()=>{document.body.classList.remove('mp-active');put('map',null);open.focus({preventScroll:true})});
if(param('map'))start(param('map'))
})();
