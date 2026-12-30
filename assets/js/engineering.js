(function(){
'use strict';
const {$,all,el,json,param,put,label,saveFile,saveCsv,toast,copy}=Classroom;
const d=json('case-meta'),compute=QMCaseTools[d.id];
const graph=$('#chart-case'),main=$('#measures'),start=d.samples[d.initial].slice(1),axes=[d.x,d.b].filter(Boolean);
const act=k=>$('[data-act="'+k+'"]'),letters=['x','b'];
let w=0,h=0,current=start,pin=null,requested=0;
function clean(v){return +v.toPrecision(13)}
function count(spec){return Math.round((spec[3]-spec[2])/spec[4])}
function number(spec,i){return clean(spec[2]+spec[4]*Math.max(0,Math.min(i,count(spec))))}
function index(spec,x){return Math.round((x-spec[2])/spec[4])}
function output(v,u,n,cut=false){
 if(v===null)return '无出射';
 if(Math.abs(v)>0&&Math.abs(v)<.5*10**(-n))return v.toExponential(2)+(u?' '+u:'');
 const t=(Math.abs(v)<1e-13?0:v).toFixed(n);
 return (cut?String(+t):t).replace(/^-/,'−')+(u?' '+u:'')
}
function entered(spec){
 const k=letters[axes.indexOf(spec)],v=param(k);
 if(!v||!/^-?[0-9]+(\.[0-9]+)?$/.test(v))return null;
 const x=+v;
 if(!Number.isFinite(x)||x<spec[2]-1e-11||x>spec[3]+1e-11)return null;
 return number(spec,index(spec,x))
}
function amount(spec,value){
 if(spec===d.x&&d.id==='orbit'&&Math.abs(value-1/3)<1e-8)return '1/3';
 return output(value,spec[1],spec[5])
}
function svg(tag,attrs={},content){
 const item=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))item.setAttribute(k,v);
 if(content!==undefined)item.textContent=content;return item
}
const p=(tag,o,c)=>graph.append(svg(tag,o,c));
function nice(z){
 if(!(z>0))return 1;
 let t=Math.floor(Math.log10(z)),q=z/(10**t);
 let a=[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(a=>a>=q-1e-7);
 return a*(10**t)
}
const tick=n=>Math.abs(n)<1e-12?'0':Number(n.toPrecision(5)).toString();
function chart(){
 requested=0;const width=Math.floor(graph.clientWidth);if(width<50)return;
 w=width;const narrow=w<460;
 h=Math.max(179,Math.min(336,Math.round(w*(narrow?.606:.427))));
 graph.style.height=h+'px';graph.setAttribute('viewBox','0 0 '+w+' '+h);graph.replaceChildren();
 const x0=narrow?45:55,x1=w-17,y0=15,y1=h-29;
 const a=d.x[2],b=d.x[3],sequence=Array.from({length:231},(_,i)=>a+(b-a)*i/230);
 const curve=values=>sequence.map(x=>[x,compute(x,values[1])[0]]).filter(([x,y])=>y!==null&&Number.isFinite(y));
 const data=curve(current),before=pin?curve(pin):[];
 const range=[0,...data.map(r=>r[1]),...before.map(r=>r[1]),...(d.ceiling?[d.ceiling]:[])];
 const ymax=Math.max(...range),ymin=Math.min(...range);
 let lo=0;
 if(d.id==='diffraction'||d.id==='resonator')lo=Math.max(0,Math.floor(Math.min(...range.slice(1))/10-1)*10);
 const top=lo+nice((ymax-lo)/4)*4,X=v=>x0+(v-a)/(b-a)*(x1-x0),Y=v=>y1-(v-lo)/(top-lo)*(y1-y0);
 const cr=(n)=>String(Math.round(n*100)/100);
 const txt=(x,y,v,anchor='middle',cls='axis-mark')=>p('text',{x,y,'text-anchor':anchor,class:cls},String(v));
 const line=(x,y,xx,yy,cls)=>p('line',{x1:x,y1:y,x2:xx,y2:yy,class:cls});
 if(d.cut&&d.cut<b){
   const left=X(d.cut);p('rect',{x:left,y:y0,width:x1-left,height:y1-y0,class:'no-current'});
   line(left,y0,left,y1,'cut-mark');txt((left+x1)/2,y0+27,'无出射','middle','cut-label')
 }
 for(let i=0;i<=4;i++){
  let v=lo+(top-lo)*i/4,py=Y(v);
  line(x0,py,x1,py,i?'assist':'border-line');txt(x0-9,py+4.3,tick(v),'end')
 }
 line(x0,y0,x0,y1,'border-line');
 const divisions=narrow?3:5;
 const step=nice((b-a)/divisions);
 let xs=[a];
 for(let v=Math.ceil(a/step+1e-8)*step;v<b-1e-9;v+=step){
  if(X(v)-X(xs.at(-1))>40&&X(b)-X(v)>42)xs.push(v)
 }
 xs.push(b);
 for(let x of xs){line(X(x),y1,X(x),y1+5,'border-line');txt(X(x),y1+22,tick(x))}
 const trace=(path,css)=>{if(path.length)p('path',{class:css,d:path.map(([x,y],i)=>(i?' L':'M')+cr(X(x))+' '+cr(Y(y))).join('')})};
 const pos=(values,first=false)=>{
  const x=values[0],y=compute(...values)[0],cx=X(x),cy=y!==null?Y(y):y1;
  line(cx,cy,cx,y1,first?'ref-guide':'now-guide');
  if(y===null){line(cx,y0,cx,y1,'cut-mark');return}
  if(first)p('rect',{x:cx-5,y:cy-5,width:10,height:10,class:'ref-mark'});
  else p('circle',{cx,cy,r:5.2,class:'now-dot'});
 };
 trace(data,'now-line');if(pin){trace(before,'ref-line');pos(pin,true)}pos(current);
 const maxAt=data[0]?.[1],endAt=data.at(-1)?.[1],m=d.y[0];
 $('#plot-alt').textContent=d.x[0]+'为 '+amount(d.x,current[0])+' 时，'+m[0]+'为 '+output(compute(...current)[0],m[1],m[2])+'。'+(d.cut?'低于阈频的区域无出射。':'')+'曲线全部取样值可在下方 Python 区导出。';
}
function requestDraw(){if(!requested)requested=requestAnimationFrame(chart)}
function inputs(){
 axes.forEach((spec,i)=>{
  const k=letters[i],v=current[i],input=$('#v-'+k),out=$('#value-'+k);
  input.value=index(spec,v);out.textContent=amount(spec,v);
  input.setAttribute('aria-valuetext',out.textContent);
  for(const n of [-1,1])$('[data-step="'+k+','+n+'"]').disabled=n<0?+input.value<=0:+input.value>=count(spec)
 });
 all('[data-sample]').forEach((b,i)=>b.setAttribute('aria-pressed',String(current.every((v,j)=>Math.abs(d.samples[i][j+1]-v)<1e-9))));
}
function change(point,history=true){
 current=point;inputs();
 const y=compute(...point),reference=pin?compute(...pin):null;
 const frag=document.createDocumentFragment();
 d.y.forEach(([name,u,n],i)=>{
  const z=el('div',{cls:'case-number'},el('span',{text:name}),el('strong',{text:output(y[i],u,n)}));
  if(pin)z.append(el('small',{text:'参照 '+output(reference[i],u,n)}));
  frag.append(z)
 });
 main.replaceChildren(frag);const memo=$('#snapshot');memo.hidden=!pin;
 if(pin)memo.textContent='参照组　'+pin.map((v,i)=>axes[i][0]+' '+amount(axes[i],v)).join('，')+'。';
 label(act('pin'),pin?'取消参照':'留作参照');
 $('#graph-key').textContent=pin?'实线圆点 · 当前　虚线方点 · 参照':'计算曲线';
 let query=point.map((v,i)=>letters[i]+'='+v).join('&');
 if(history){
  const url=new URL(location.href);point.forEach((v,i)=>url.searchParams.set(letters[i],v));
  try{window.history.replaceState(null,'',url.href)}catch{}
 }
 $('#go-lab').href=d.bench+(d.linked?'?case='+d.id+'&'+query:'');
 requestDraw();
}
function setAxis(i,f){
 const spec=axes[i],point=current.slice();point[i]=number(spec,f);change(point)
}
axes.forEach((s,i)=>{
 const k=letters[i];$('#v-'+k).addEventListener('input',ev=>setAxis(i,+ev.target.value));
 for(let sign of [-1,1])$('[data-step="'+k+','+sign+'"]').addEventListener('click',()=>setAxis(i,index(s,current[i])+sign))
});
all('[data-sample]').forEach((b,i)=>b.addEventListener('click',()=>change(d.samples[i].slice(1))));
act('base').addEventListener('click',()=>{pin=null;change(start)});
act('pin').addEventListener('click',()=>{pin=pin?null:current.slice();change(current)});
act('copy-code').addEventListener('click',()=>copy($('#py').textContent,'已复制 Python 程序','复制程序'));
act('get-code').addEventListener('click',()=>saveFile('QM-'+d.id+'.py',$('#py').textContent,'text/plain;charset=utf-8'));
act('get-points').addEventListener('click',()=>{
 const names=axes.concat(d.y).map(([k,u])=>k+(u?' ('+u+')':''));
 const rows=[['江老师量子力学 · '+d.title,...names]];
 for(const [j,values] of (pin?[current,pin]:[current]).entries()){
  for(let i=0;i<=count(d.x);i++){
   const q=values.slice();q[0]=number(d.x,i);
   rows.push([j?'参照':'当前',...q,...compute(...q).map(x=>x===null?'无出射':clean(x))])
  }
 }
 saveCsv('QM-'+d.id+'-曲线.csv',rows)
});
window.addEventListener('resize',requestDraw,{passive:true});
if(window.ResizeObserver)new ResizeObserver(entries=>{if(Math.abs(entries[0].contentRect.width-w)>1)requestDraw()}).observe(graph);
window.addEventListener('beforeprint',chart);window.addEventListener('afterprint',requestDraw);
change(axes.map((s,i)=>entered(s)??start[i]),false);
})();

