'use strict';
// This renderer is also used in the standalone student file. No external helpers, network or HTML parsing.
window.runReading=function runReading(host,d,preview=false){
 const dom=(tag,cl='',txt='')=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt!=='')e.textContent=txt;return e};
 const add=(tag,node,...children)=>{const e=dom(tag,node);e.append(...children);return e};
 const button=(s,fn,cl='')=>{const b=dom('button',cl,s);b.type='button';b.onclick=fn;return b};
 const n=(v,p=6)=>Number.isFinite(v)?String(+v.toPrecision(p)).replace(/^-/,'−'):'—';
 function read(s){
  const t=s.trim().replace(/[−﹣－]/g,'-').replaceAll('．','.');
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d{1,3})?$/.test(t))return NaN;
  const v=Number(t);return Number.isFinite(v)&&Math.abs(v)<1e100?v:NaN
 }
 let guess=null,open=false,transform=null;
 const rows=d.rows,pick=d.index,x0=rows[pick][0],y0=rows[pick][1];
 const strap=dom('div','rd-strap','江老师量子力学　/　'+d.topic+'　·　同学出题');
 const title=dom(preview?'h3':'h1','rd-title',d.question||'写下你的问题');
 const setup=dom('p','rd-setup',d.setup||'向同学交代实验条件');
 const source=dom('span','rd-tag',d.kind);
 const head=add('div','rd-head',strap,source);
 const target=add('div','rd-target',dom('b','',d.x+' = '+n(x0,10)),dom('span','',d.y+' = ?'));
 const graph=dom('canvas','rd-graph');graph.setAttribute('role','img');graph.setAttribute('aria-label',d.y+' 随 '+d.x+' 的读数，数据见下方表格');
 const ytext=dom('p','rd-y',d.y),xtext=dom('p','rd-x',d.x);
 const canvasBox=add('div','rd-fig',ytext,graph,xtext);
 const help=dom('p','rd-help','点图选一个高度，或直接输入预测值。');
 const input=dom('input','rd-number');input.type='text';input.inputMode='text';input.placeholder='填入一个数';input.maxLength=26;input.autocomplete='off';input.setAttribute('aria-label','预测 '+d.y);
 const act=button('核对读数',reveal,'rd-cta'),again=button('重新估计',reset,'rd-reset');
 const msg=dom('p','rd-msg');msg.setAttribute('role','status');
 const guessing=add('div','rd-guess',input,act);
 const topResult=dom('strong','rd-answer');
 const explanation=dom('p','',d.why||'这里放读数解释。');
 const limit=dom('p','',d.limit||'写明适用条件。');
 const check=dom('p','',d.next||'给同学一项复测操作。');
 let review=dom('textarea','rd-review');review.rows=3;review.maxLength=500;
 review.placeholder='我的估计依据是什么？我还想补测哪个点？';review.setAttribute('aria-label','同伴复核意见');
 const report=button('保存我的复核意见',saveReview,'rd-reset');
 const summary=add('div','rd-solution',topResult,explanation,dom('h4','','什么条件下成立'),limit,dom('h4','','再做一次'),check,again,dom('h4','','写给出题人'),review,report,dom('small','','只保存为本地文字，不会自动提交。'));summary.hidden=true;
 const cap=dom('summary','','查看 '+rows.length+' 组数据'),tbl=dom('table');
 const header=add('tr','',dom('th','',d.x),dom('th','',d.y));tbl.append(add('thead','',header));let body=dom('tbody');
 let hiddenCell;
 for(let [j,[x,y]]of rows.entries()){
  const cell=dom('td','',n(y,10));if(j===pick){hiddenCell=cell;cell.textContent='?'}
  body.append(add('tr',j===pick?'rd-row':'',dom('td','',n(x,10)),cell))
 }
 tbl.append(body);
 const data=add('details','rd-data',cap,tbl);
 const credit=dom('p','rd-credit','数据来源　'+(d.source||'待填写')+(d.author?'　·　出题　'+d.author:''));
 const top=add('div','rd-body',head,title,setup,target,canvasBox,help,guessing,msg,summary,data,credit);
 host.replaceChildren(top);
 function bounds(a){
  let lo=Math.min(...a),hi=Math.max(...a),range=hi-lo;
  if(!range||range<1e-200){let width=Math.max(Math.abs(lo)*.125,Math.abs(hi)*.125,lo===0&&hi===0?1:1e-100);return [lo-width,hi+width]}
  return [lo-range*.085,hi+range*.085]
 }
 function paint(){
  const w=Math.max(196,Math.round(graph.getBoundingClientRect().width||440)),h=Math.round(Math.max(163,Math.min(288,w*.47)));
  const dpi=Math.min(window.devicePixelRatio||1,2.6);
  graph.width=Math.ceil(w*dpi);graph.height=Math.ceil(h*dpi);graph.style.height=h+'px';
  const g=graph.getContext('2d');g.scale(dpi,dpi);
  const [x1,x2]=bounds(rows.map(r=>r[0])),[y1,y2]=bounds(rows.flatMap((r,i)=>open||i!==pick?[r[1]]:[]));
  const font=w<360?11:13;
  g.font=font+'px "Segoe UI",Arial,sans-serif';g.textBaseline='middle';
  const nv=(v,p)=>{let z=n(v,p);return z.length<=8?z:v.toExponential(1).replace(/^-/,'−').replace('e+','e')};
  const levels=(a,b,count)=>{let range=b-a,step=10**Math.floor(Math.log10(range/count)),q=range/(step*count);
   step*=(q<1.4?1:q<3?2:q<7?5:10);
   const start=Math.ceil(a/step-1e-10);let ls=[];
   if(Number.isFinite(start)&&step>0)for(let j=0;j<12;j++){let s=(start+j)*step;if(s>b+step*1e-8)break;if(!ls.includes(s))ls.push(s)}
   return ls
  };
  const ys=levels(y1,y2,4),xs=levels(x1,x2,w<380?3:5);
  const left=Math.max(24,Math.ceil(Math.max(...ys.map(v=>g.measureText(nv(v,4)).width)))+11),right=w-17,hi=13,lo=h-30;
  const X=x=>left+(x-x1)/(x2-x1)*(right-left),Y=y=>lo-(y-y1)/(y2-y1)*(lo-hi);
  transform={y1,y2,lo,hi};
  function segment(x,y,u,v,c='#d9dfdf',w=1,dash=[]){g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.setLineDash([])}
  g.fillStyle='#415967';g.textAlign='right';
  for(let y of ys){let py=Y(y);segment(left,py,right,py);g.fillText(nv(y,4),left-8,py)}
  g.textAlign='center';
  let end=-1;
  for(let x of xs){let px=X(x),t=nv(x,4),bound=g.measureText(t).width/2;segment(px,lo,px,lo+4,'#75878c');px=Math.min(right-bound+12,px);if(px-bound>end+4){g.fillText(t,px,lo+17);end=px+bound}}
  segment(left,hi,left,lo,'#75878c');segment(left,lo,right,lo,'#75878c');
  const px=X(x0);
  segment(px,lo,px,hi,'#a34417',1.6,[4,4]);
  for(let [idx,[x,y]]of rows.entries()){
   if(!open&&idx===pick)continue;
   g.fillStyle=idx===pick?'#9f3f10':'#006b6b';g.beginPath();g.arc(X(x),Y(y),idx===pick?6:rows.length<36?4:3,0,Math.PI*2);g.fill()
  }
  if(Number.isFinite(guess)){
   const py=Math.max(hi,Math.min(lo,Y(guess)));
   g.strokeStyle='#a34417';g.lineWidth=2.5;g.strokeRect(px-6,py-6,12,12);
   if(guess<y1||guess>y2){g.fillStyle='#9f3f10';g.textAlign=px>w*.65?'right':'left';g.fillText(guess<y1?'↓ 超出':'↑ 超出',px+(px>w*.65?-10:10),py)}
  }else{g.fillStyle='#9f3f10';g.font='bold 17px Arial';g.fillText('?',px,9)}
 }
 function reveal(){
  guess=read(input.value);
  if(!Number.isFinite(guess)){msg.textContent='请输入一个有效数值，可用科学记数法。';guess=null;input.focus();paint();return}
  open=true;guessing.hidden=help.hidden=true;summary.hidden=false;
  hiddenCell.textContent=n(y0,10);target.lastChild.textContent=d.y+' = '+n(y0,8);
  msg.textContent='你的预测为 '+n(guess,9)+'。预测减去记录值，相差 '+n(guess-y0,5)+'。';
  topResult.textContent='原记录　'+d.y+' = '+n(y0,9);
  target.classList.add('rd-done');graph.classList.add('rd-static');
  paint()
 }
 function reset(){
  open=false;summary.hidden=true;guessing.hidden=help.hidden=false;
  msg.textContent='';hiddenCell.textContent='?';guess=null;input.value='';
  target.classList.remove('rd-done');graph.classList.remove('rd-static');
  target.lastChild.textContent=d.y+' = ?';paint();input.focus()
 }
 function saveReview(){
  const out=['同伴复核　·　江老师量子力学 '+d.topic,d.question,d.setup,d.kind+'　'+d.source,d.x+' = '+n(x0,11),d.y+'　预测 '+n(guess,11)+'，原记录 '+n(y0,11),d.next,'我的意见',review.value.trim()||'待补充'].join('\n');
  let a=dom('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out],{type:'text/plain;charset=utf-8'}));a.download='同伴复核_'+d.topic+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
 }
 input.oninput=()=>{guess=read(input.value);msg.textContent='';paint()};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();reveal()}};
 graph.onclick=e=>{
  if(open||!transform)return;
  const {lo,hi,y1,y2}=transform,v=Math.max(0,Math.min(1,(lo-(e.clientY-graph.getBoundingClientRect().top))/(lo-hi)));
  guess=+(y1+v*(y2-y1)).toPrecision(5);input.value=String(guess);msg.textContent='';paint()
 };
 let last=0,resize=new ResizeObserver(([e])=>{const w=Math.round(e.contentRect.width);if(w&&last!==w){last=w;paint()}});
 resize.observe(canvasBox);paint();
 return ()=>resize.disconnect();
};

