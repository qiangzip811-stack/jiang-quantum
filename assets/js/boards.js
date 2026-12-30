(function(){
'use strict';
const {root,$,all,el,json,param,put,toast,copy,saveFile,focusMode,keys,label}=Classroom;
const d=json('board-config'),zone=$('#deck'),steps=all('.chalk-step'),tabs=all('[data-jump]'),hide=$('#hide-next');
const n=steps.length,act=name=>$('[data-act="'+name+'"]');
const check=$('#last-step'),count=$('#step-count'),next=act('next'),prev=act('prev'),prior=$('#prev-line');
const clamp=i=>Math.max(0,Math.min(n-1,Number.isInteger(i)?i:0));
let i=clamp(Number(param('step'))-1),whole=param('all')==='1',dark=param('ink')==='1',view,priorWhole,tid;
let masked=new Set();
const anchor=()=>/^#step-([1-9][0-9]?)$/.test(location.hash)?clamp(+location.hash.slice(6)-1):-1;
if(anchor()>=0)i=anchor();
hide.checked=param('hide')==='1';
if(hide.checked)for(let j=i;j<n;j++)masked.add(j);
function announce(str){
 if(!view?.isActive()){toast(str);return}
 const status=$('#chalk-notice');clearTimeout(tid);status.textContent=str;status.hidden=false;
 tid=setTimeout(()=>status.hidden=true,2700)
}
let raf=0;
function fitLater(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;fit()})}
function fit(){
 for(let j=0;j<n;j++){
  const step=steps[j];if(step.hidden||masked.has(j))continue;
  const area=$('.math-area',step),formula=$('.katex-display',area);
  if(!area.clientWidth||!formula)continue;
  const avail=area.clientWidth;
  const basis=String(avail)+'/'+zone.classList.contains('on-screen')+'/'+window.innerWidth;
  if(area.dataset.size!==basis){
   area.dataset.size=basis;area.style.removeProperty('--fit')
  }
  for(let attempt=0;attempt<3&&avail>0;attempt++){
   const w=Math.max(formula.getBoundingClientRect().width,formula.scrollWidth,area.scrollWidth);
   if(w<=avail+.1)break;
   const f=parseFloat(getComputedStyle(area).fontSize);
   if(f<=15.8)break;
   area.style.setProperty('--fit',Math.max(15.8,Math.floor(f*(avail-7)/w*10)/10)+'px')
  }
  const wide=area.scrollWidth>area.clientWidth;
  if(area.tabIndex!==(wide?0:-1))area.tabIndex=wide?0:-1;
  const note=$('.slide-note',step);if(note.hidden===wide)note.hidden=!wide
 }
}
function display(write=true){
 const projected=view?.isActive();
 zone.classList.toggle('all-steps',whole);zone.classList.toggle('chalk-dark',dark);
 label(act('ink'),dark?'浅色板书':'深色板书');act('ink').setAttribute('aria-pressed',String(dark));
 label(act('full-read'),whole?'逐步看':'通读全文');act('full-read').setAttribute('aria-pressed',String(whole));
 if(whole){
   check.hidden=true;prior.hidden=true;
 }else{
   prior.hidden=false;
   prior.replaceChildren(el('strong',{text:!i?'已知':'上一步'}),el('span',{text:!i?d.assume:masked.has(i-1)?'上一步仍遮着，可以回去核对。':d.steps[i-1].plain}));
   if(!projected&&i===0)prior.hidden=true;
   check.hidden=!(projected&&i===n-1&&!masked.has(i))
 }
 for(let j=0;j<n;j++){
  const item=steps[j];
  item.hidden=!whole&&i!==j;
  $('.cover-slot',item).hidden=!masked.has(j);$('.step-solution',item).hidden=masked.has(j);
  if(i===j)tabs[j].setAttribute('aria-current','step');else tabs[j].removeAttribute('aria-current')
 }
 count.textContent=whole?'全文 · '+n+' 步':'第 '+(i+1)+' / '+n+' 步';
 prev.disabled=i===0;
 label(next,masked.has(i)?'揭开公式':i===n-1?'从头看':'下一步');
 if(write){
  const u=new URL(location.href);u.hash='';
  for(const [k,v] of [['all',whole],['ink',dark],['hide',hide.checked]]){if(v)u.searchParams.set(k,'1');else u.searchParams.delete(k)}
  u.searchParams.set('step',String(i+1));
  try{history.replaceState(null,'',u.href)}catch{}
 }
 fit();fitLater();
 if(document.fonts)document.fonts.ready.then(fitLater)
}
function point(j,{scroll=true}={}){
 i=clamp(j);display();
 if(!scroll)return;
 if(view?.isActive())zone.scrollTop=0;
 else if(whole)steps[i].scrollIntoView({block:'start'});
 else{
  const pos=zone.getBoundingClientRect();if(pos.top<0||pos.bottom>window.innerHeight&&pos.top>30)zone.scrollIntoView({block:'start'})
 }
}
function flip(){
 if(masked.has(i)){masked.delete(i);display();return}
 if(i===n-1&&hide.checked){masked=new Set(steps.map((s,k)=>k))}
 point((i+1)%n)
}
hide.addEventListener('change',()=>{masked.clear();if(hide.checked)for(let j=whole?0:i;j<n;j++)masked.add(j);display()});
act('ink').addEventListener('click',()=>{dark=!dark;display()});
act('full-read').addEventListener('click',()=>{whole=!whole;display();if(!whole)point(i)});
act('next').addEventListener('click',flip);
act('prev').addEventListener('click',()=>point(i-1));
tabs.forEach((tab,j)=>tab.addEventListener('click',()=>point(j)));
async function clip(text){
 const ok=await copy(text,'已复制 LaTeX 公式','复制 LaTeX');
 if(ok&&view?.isActive())announce('已复制 LaTeX 公式')
}
for(const [j,s] of steps.entries()){
 $('[data-cover]',s).addEventListener('click',()=>{
  i=j;masked.add(j);display();$('[data-reveal]',s).focus({preventScroll:true})
 });
 $('[data-reveal]',s).addEventListener('click',()=>{
  i=j;masked.delete(j);display();(whole?$('[data-copy]',s):next).focus({preventScroll:true})
 });
 $('[data-copy]',s).addEventListener('click',()=>clip(d.steps[j].tex))
}
const lines=()=>d.steps.map((v,j)=>'% '+(j+1)+'  '+v.title+'\n\\begin{equation}\n  '+v.tex+'\n\\end{equation}').join('\n\n');
act('copy-all').addEventListener('click',()=>clip(lines()));
act('save-latex').addEventListener('click',()=>saveFile('QM-'+d.id+'.tex','% '+d.number+'  '+d.title+'\n\\documentclass{article}\n\\usepackage{amsmath,amssymb}\n\\begin{document}\n'+lines()+'\n\\end{document}\n','text/plain;charset=utf-8'));
view=focusMode(zone,act('project'),active=>{
 if(active){priorWhole=whole;whole=false}else whole=priorWhole??false;
 display(false);
});
document.addEventListener('keydown',ev=>{
 if(ev.defaultPrevented||ev.isComposing||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey||$('dialog[open]')||whole)return;
 if(ev.target.closest('input,textarea,select,[contenteditable="true"],.math-area[tabindex="0"]'))return;
 if(!view.isActive()){
  const box=zone.getBoundingClientRect();
  if(box.bottom<80||box.top>window.innerHeight-100)return
 }
 if(ev.key==='ArrowLeft'){ev.preventDefault();point(i-1)}
 else if(ev.key==='ArrowRight'){ev.preventDefault();point(i+1)}
 else if(ev.code==='Space'){
  if(keys(ev)&&ev.target!==act('exit-view')&&ev.target!==next)return;
  ev.preventDefault();flip()
 }
});
if(window.ResizeObserver){let width=0;new ResizeObserver(e=>{const w=e[0].contentRect.width;if(Math.abs(width-w)>1){width=w;fit()}}).observe(zone)}
if(window.ResizeObserver){
 const monitor=new ResizeObserver(fitLater);
 for(const math of all('.math-area .katex-display'))monitor.observe(math)
}
window.addEventListener('resize',fitLater);document.fonts?.ready.then(fitLater);
document.fonts?.addEventListener?.('loadingdone',fitLater);
window.addEventListener('hashchange',()=>{if(anchor()>=0)point(anchor())});
display(false);
if(param('project')==='1')act('project').click();
if(anchor()>=0)requestAnimationFrame(()=>point(anchor()));
})();

