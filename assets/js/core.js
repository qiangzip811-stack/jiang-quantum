(function(){
'use strict';
const doc=document,root=doc.documentElement.dataset.root||'';
const $=(sel,scope=doc)=>scope.querySelector(sel),all=(sel,scope=doc)=>[...scope.querySelectorAll(sel)];
const el=(tag,props={},...children)=>{
 const a=doc.createElement(tag);
 for(let [k,v] of Object.entries(props)){
  if(v===undefined||v===null)continue;
  if(k==='cls')a.className=v;
  else if(k==='data')Object.assign(a.dataset,v);
  else if(k==='text')a.textContent=v;
  else if(k==='role'||k.includes('-')||k==='for')a.setAttribute(k,v);
  else if(k.startsWith('on')&&typeof v==='function')a.addEventListener(k.slice(2).toLowerCase(),v);
  else a[k]=v;
 }
 a.append(...children.flat().filter(x=>x!==undefined&&x!==null));return a;
};
const json=name=>JSON.parse(doc.getElementById(name).textContent);
const reader=new URL(location.href);
const param=key=>reader.searchParams.get(key);
const put=(name,val,replace=true)=>{
 let url=new URL(location.href);val===null||val===undefined||val===''?url.searchParams.delete(name):url.searchParams.set(name,val);
 try{history[replace?'replaceState':'pushState'](null,'',url.href)}catch{}
 return url.href
};
let to=0;
function toast(msg,ms=3100){const elt=$('#notifier');if(!elt)return;clearTimeout(to);elt.textContent=msg;elt.hidden=false;to=setTimeout(()=>{elt.hidden=true},ms)}
function label(control,value){let k=$('span',control)||control;if(k.textContent!==value)k.textContent=value}
function openModal(m){
 if(!m||m.open)return;
 if(typeof m.showModal==='function')m.showModal();else m.setAttribute('open','');
}
function closeModal(m){if(!m)return;typeof m.close==='function'?m.close():m.removeAttribute('open')}
function fallbackCopy(txt,title){
 const dlg=el('dialog',{className:'copy-sheet'}),x=el('button',{type:'button',className:'btn border',text:'关闭',onclick:()=>closeModal(dlg)});
 const input=el('textarea',{readOnly:true,value:txt,'aria-label':'待复制的内容'});
 const content=el('div',{style:'padding:22px;display:grid;gap:15px'},el('h2',{text:title}),el('p',{text:'浏览器限制了自动复制。选中下面的内容，使用系统的复制命令。'}),input,x);
 dlg.append(content);doc.body.append(dlg);dlg.addEventListener('close',()=>dlg.remove());openModal(dlg);input.focus();input.select()
}
async function copy(txt,success='已复制',fallback='复制内容'){
 let ok=false;
 try{await navigator.clipboard.writeText(txt);ok=true}catch{
  const tmp=el('textarea',{readOnly:true,value:txt,style:'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0'});
  const focus=doc.activeElement;
  try{doc.body.append(tmp);tmp.select();ok=doc.execCommand('copy')}catch{}finally{tmp.remove();focus?.focus?.({preventScroll:true})}
 }
 ok?toast(success):fallbackCopy(txt,fallback);
 return ok;
}
function saveFile(name,content,type){
 const file=content instanceof Blob?content:new Blob([content],{type});
 const link=el('a',{href:URL.createObjectURL(file),download:name,hidden:true});
 doc.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
function cell(value){
 let s=String(value??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
 if(/^\s*[=+@-]/.test(s)&&!/^[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"'
}
const saveCsv=(name,rows)=>saveFile(name,'\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n','text/csv;charset=utf-8');
function table(rows,caption){
 const t=el('table');
 if(caption)t.append(el('caption',{text:caption,cls:'sr'}));
 t.append(el('thead',{},el('tr',{},rows[0].map(v=>el('th',{scope:'col',text:v})))));
 t.append(el('tbody',{},rows.slice(1).map(r=>el('tr',{},r.map(v=>el('td',{text:v,cls:String(v??'').length>32?'long-entry':''}))))));
 const label=caption||'数据表';
 const wrap=el('div',{cls:'table-wrap',tabIndex:0,role:'region','aria-label':label},t);
 const hint=el('div',{cls:'table-scroll-hint',text:'可左右滑动表格，或聚焦表格后用方向键查看其余列。',hidden:true});
 const holder=el('div',{cls:'table-holder'},hint,wrap);
 const update=()=>{
  const cut=wrap.scrollWidth-wrap.clientWidth>2;
  hint.hidden=!cut;
  wrap.tabIndex=cut?0:-1;
  wrap.setAttribute('aria-label',label+(cut?'，可使用左右方向键横向滚动':''))
 };
 if(window.ResizeObserver){const observer=new ResizeObserver(update);observer.observe(wrap);observer.observe(t)}
 requestAnimationFrame(update);return holder
}
const keys=ev=>ev.target.closest?.('input,textarea,select,button,a,summary,video,[contenteditable="true"]');
const dynScripts=new Map();
function loadScript(path){
 if(!dynScripts.has(path))dynScripts.set(path,new Promise((resolve,reject)=>{
   const s=el('script',{src:root+path});s.onload=resolve;s.onerror=()=>{dynScripts.delete(path);reject(Error('缺少 '+path))};doc.head.append(s);
 }));
 return dynScripts.get(path)
}
const dismissBtn='[data-act="dismiss"]';
doc.addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]');if(!btn)return;
 switch(btn.dataset.act){
  case 'dismiss':closeModal(btn.closest('dialog'));break;
  case 'contents':openModal($('#course-drawer'));break;
  case 'search':openSearch();break;
  case 'print':window.print();break;
  case 'share':{
   const code=btn.dataset.code||'';
   const here=location.protocol==='file:';
   const url=new URL(location.href);
   // Private, short-lived class tokens never belong in a saved reference.
   for(let k of ['k','key','room','token','admin','guest','set','n','back'])url.searchParams.delete(k);
   if(/^#(k|token)=/i.test(url.hash))url.hash='';
   const name=doc.title.replace(/ · 江老师量子力学$/,'');
   const relative=url.pathname.split('/').slice(-1-(root.match(/\.\.\//g)||[]).length).join('/')+url.search+url.hash;
   const local=here||location.hostname==='localhost'||/^(\d{1,3}\.){3}\d{1,3}$/.test(location.hostname);
   const detail=doc.documentElement.dataset.kind==='lab'?'\n此入口仅指向实验起点。保留调节后的读数，请另存记录包。':'';
   const text=local?'江老师量子力学 · '+name+'\n课程包内路径  '+relative+(code?'\n站内搜索  '+code:'')+detail:url.href;
   copy(text,local?'已复制课程包内路径和编号 '+code:'已复制入口地址','复制入口');break
  }
 }
});
for(let m of all('dialog')){
 m.addEventListener('click',ev=>{
  if(ev.target!==m)return;
  const r=m.getBoundingClientRect();
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)closeModal(m);
 });
}
const dialog=$('#search-dialog'),field=$('#search-field'),list=$('#find-results'),message=$('#result-message');
const student=doc.documentElement.dataset.roomView==='student';
const instructorLink=url=>/(?:^|\/)(classroom|trial)\.html(?:[?#]|$)/.test(url);
if(student){
 for(const a of all('a[href]'))if(instructorLink(a.getAttribute('href')))a.hidden=true;
 const footer=$('.foot-note');
 if(footer)footer.prepend(el('span',{text:'课堂共享中。跟随老师换页时，请返回原讨论页。'}))
}
let records=null,selected=-1,links=[];
function normalize(s){
 let v=(s||'').normalize('NFKC').toLowerCase().replace(/[。．]/g,'.').replace(/[\s《》、（）(),，?？:：·]/g,'');
 const num=t=>/^\d+$/.test(t)?Number(t):t==='十一'?11:'零一二三四五六七八九十'.indexOf(t);
 const topic=v.match(/^第?([一二三四五六七1-7])章(?:第?([一二三四五六1-6])节)?(?:第?([一二三四五六七八九1-9])(?:题|小目))?$/u);
 if(topic)return topic[2]?[num(topic[1]),num(topic[2]),...(topic[3]?[num(topic[3])]:[])].join('.'):String(num(topic[1])).padStart(2,'0');
 const number=v.match(/^(书码?|插页|章图)(十一|[一二三四五六七八九十]|\d{1,2})$/u);
 if(number)return number[1]==='章图'?'章图'+num(number[2]):'书'+String(num(number[2])).padStart(2,'0');
 const movie=v.match(/^(?:片号|短片|影片)v?(\d{1,2})$/);
 if(movie)return 'v'+movie[1].padStart(2,'0');
 v=v.replace(/^(?:§|实验|题号|题|小目|节号|第)(?=[a-z0-9])/,'').replace(/^([1-7])[—-](\d)[—-](\d)$/,'$1.$2.$3');
 return v.replace(/[—‐‑–﹣-]/g,'').replace(/^([1-7]\.\d(?:\.\d)?)(?:节|题)$/,'$1')
}
function paperCode(query){
 const text=String(query).trim().normalize('NFKC');
 const found=text.match(/^(?:工科量子力学|江老师量子力学)\s*[·•]\s*书\s*(0[1-9]|1[01])/);
 if(!found)return '';
 const second=text.match(/离线包搜\s*书\s*(0[1-9]|1[01])(?=\D|$)/);
 if(second&&found[1]!==second[1])return '';
 // A single-line search field can drop the line break before “650 nm” or “20 mm³”.
 return second||!/^\d/.test(text.slice(found[0].length))?'书'+found[1]:''
}
function tokensFor(query){
 const raw=paperCode(query)||String(query).trim().replace(/^(§|题号|实验|题|书码?|插页|片号|短片|章图|节号)\s+(?=[一二三四五六七八九十a-zA-Z0-9])/u,'$1');
 const direct=normalize(raw);
 if(/^(?:\d{2}|[1-7]\.\d(?:\.\d)?|书\d\d|章图\d|[a-z]\d{1,2})$/.test(direct))return [direct];
 return raw.split(/\s+/).map(normalize).filter(Boolean)
}
function rank(row,query){
 const [kind,code,title,caption,url,tokens]=row,terms=Array.isArray(query)?query:tokensFor(query);
 if(!terms.length)return 0;
 const values=[code,title,caption,tokens,kind].map(normalize),lesson=kind==='题'?normalize(caption.split(' · ')[0]):'';
 let n=0;for(let term of terms){
   if(values[0]===term)n+=120;
   else if(values[1]===term)n+=100;
   else if(lesson===term)n+=92;
   else if(values[0].startsWith(term+'.'))n+=75;
   else if(values[0].startsWith(term))n+=60;
   else if(values[1].includes(term))n+=56;
   else if(values[2].includes(term))n+=43;
   else if(values[4].includes(term))n+=30;
   else if(values[3].includes(term))n+=19;
   else return 0;
 }
 return n;
}
function present(rows){
 selected=-1;links=rows.map(([kind,code,title,caption,url])=>{
  const a=el('a',{href:root+url,cls:'find-result'},el('span',{cls:'find-id'},kind,el('span',{text:code})),
   el('div',{},el('b',{text:title}),el('small',{text:caption})),el('span',{'aria-hidden':'true',text:'↗'}));
  a.addEventListener('click',()=>closeModal(dialog));
  return a
 });
 list.replaceChildren(...links);$('.find-box').scrollTop=0;
}
function lookup(){
 if(!records)return;
 let s=field.value.trim();
 if(!s){
  const ids=['4.2','P1','5.3','V20','7.1','T1','7.5.4','G1'];
  message.textContent='可输入节号、题号、实验码，或粘贴插页二维码里的整段文字';
  present(ids.map(c=>records.find(r=>r[1]===c)).filter(Boolean));return
 }
 const terms=tokensFor(s),fromBook=paperCode(s);
 const hit=records.map((r,i)=>[rank(r,terms),i,r]).filter(r=>r[0]>0).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
 message.textContent=hit.length?'找到 '+hit.length+' 项'+(hit.length>55?'，显示最匹配的 55 项':''):'没有匹配项。试试简短的术语，或输入题号 4.2.4。';
 if(fromBook&&hit.length)message.textContent='已识别 '+fromBook+'，选中结果打开对应'+(doc.documentElement.dataset.pocket?'实验':'插页')+'。';
 present(hit.slice(0,55).map(z=>z[2]))
}
async function openSearch(){
 if(doc.body.classList.contains('guest-lab'))return;
 openModal(dialog);field.value='';field.focus();message.textContent='正在读取本地目录…';
 try{
   if(!records){if(!window.QMIndex)await loadScript('assets/js/find.js');records=window.QMIndex;if(!records)throw Error('index');if(student)records=records.filter(row=>!instructorLink(row[4]))}
  lookup()
 }catch{message.textContent='本地检索表无法读取，仍可在完整目录里按章查找。'}
}
field.addEventListener('input',()=>lookup());
field.addEventListener('keydown',e=>{
 if(e.isComposing||!links.length)return;
 if(e.key==='Enter'){e.preventDefault();links[Math.max(0,selected)].click()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();
  if(selected>=0)links[selected]?.classList.remove('chosen');
  selected=e.key==='ArrowDown'?(selected+1)%links.length:selected<=0?links.length-1:selected-1;
  const a=links[selected];a.classList.add('chosen');a.scrollIntoView({block:'nearest'});
  message.textContent='第 '+(selected+1)+' 项 · '+a.querySelector('b').textContent;
 }
});
doc.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||e.defaultPrevented||$('dialog[open]'))return;
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!keys(e)){e.preventDefault();openSearch()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}
});
function anchor(){
 if(location.hash.length<2)return;
 try{const e=doc.getElementById(decodeURIComponent(location.hash.slice(1)));if(!e)return;
 for(let up=e.parentElement;up;up=up.parentElement)if(up.tagName==='DETAILS')up.open=true;
 }catch{}
}
anchor();window.addEventListener('hashchange',anchor);
function focusMode(zone,btn,onChange){
 let oldScroll=0;
 const close=$('[data-act="exit-view"]',zone),isActive=()=>doc.body.classList.contains('projecting');
 function set(value){
  if(value)oldScroll=scrollY;
  doc.body.classList.toggle('projecting',value);zone.classList.toggle('on-screen',value);
  btn.setAttribute('aria-pressed',String(value));
  if(value){zone.scrollTop=0;close?.focus({preventScroll:true})}
  else {btn.focus({preventScroll:true});scrollTo({top:oldScroll,behavior:'instant'})}
  onChange?.(value);
 }
 function leave(){if(doc.fullscreenElement===zone&&doc.exitFullscreen)doc.exitFullscreen().catch(()=>{});set(false)}
 btn.addEventListener('click',async()=>{
   if(isActive()){leave();return}
   set(true);
   try{if(zone.requestFullscreen)await zone.requestFullscreen()}catch{}
 });
 close?.addEventListener('click',leave);
 doc.addEventListener('fullscreenchange',()=>{if(isActive()&&!doc.fullscreenElement)set(false)});
 doc.addEventListener('keydown',e=>{
   if(!isActive())return;
   if(e.key==='Escape'&&!$('dialog[open]')){leave();return}
   if(e.key==='Tab'&&!$('dialog[open]')){
     let focusables=all('a[href],button:not(:disabled),input:not(:disabled),select,summary,textarea,[tabindex="0"],video',zone).filter(v=>v.offsetWidth||v.offsetHeight);
     if(!focusables.length)return;
     if(e.shiftKey&&doc.activeElement===focusables[0]){e.preventDefault();focusables.at(-1).focus()}
     if(!e.shiftKey&&doc.activeElement===focusables.at(-1)){e.preventDefault();focusables[0].focus()}
   }
 });
 return {isActive,leave}
}
window.Classroom={root,$,all,el,json,param,put,toast,label,copy,saveFile,saveCsv,table,keys,loadScript,openModal,closeModal,focusMode};
if(doc.documentElement.dataset.pocket!=='1'&&param('set')&&param('guest')!=='1')loadScript('assets/js/collection.js').catch(()=>toast('上课清单未载入，仍可单独使用本页。'));
})();
