(function(){
'use strict';
const {$,all,el,json,toast,saveFile,saveCsv,table,copy,openModal,closeModal,param}=Classroom;
const {samples,labs}=json('journal-data'),rows=$('#order'),canvas=$('#trend'),act=k=>$('[data-act="'+k+'"]');
const input=$('#file'),msg=$('#file-feedback'),xBox=$('#field-x'),yBox=$('#field-y'),a=$('#row-a'),b=$('#row-b'),one=$('#one'),fit=$('#fit'),ln=$('#ln'),delta=$('#delta'),memo=$('#memo');
const SERIAL='记录序号',sampleKeys=all('[data-test]');
let active=null,fields=[],numeric=[],records=[],drawId=0,dirty=false,visiblePlot=false;
const {number,nice,check,resultNames}=window.QMRecords;
function printable(v){
 return typeof v==='number'?nice(v,9):String(v??'')||'—'
}
const cmp=(p,q)=>p===q||typeof p==='number'&&typeof q==='number'&&Math.abs(p-q)<=1e-11*Math.max(Math.abs(p),Math.abs(q),1e-100);
const value=(r,k)=>k===SERIAL?r.n:Object.hasOwn(r.values,k)?r.values[k]:'';
function options(box,keys,preferred,titles=keys){
 box.replaceChildren(...keys.map((k,i)=>el('option',{value:String(k),text:titles[i]})));
 if(preferred!==undefined&&keys.map(String).includes(String(preferred)))box.value=String(preferred)
}
async function swap(obj,sampleId=-1){
 if(!obj)return;
 try{check(obj,labs)}catch(err){bad(err.message);return}
 if(dirty&&memo.value.trim()){
  const dlg=$('#replace');dlg.returnValue='';openModal(dlg);await new Promise(r=>dlg.addEventListener('close',r,{once:true}));if(dlg.returnValue!=='ok')return
 }
 active=obj;records=active.entries;dirty=false;
 const [file,name,t,limit,prompt]=labs[obj.code],n=records.length,notes=obj.notes||{};
 fields=[...new Set(records.flatMap(r=>Object.keys(r.values)))];
 numeric=fields.filter(k=>records.some(r=>Number.isFinite(number(value(r,k)))&&Math.abs(number(value(r,k)))<1e100));
 const varies=numeric.filter(k=>new Set(records.map(r=>String(value(r,k)))).size>1);
 const recommend=resultNames[obj.code]||[],xs=[SERIAL,...numeric];
 const x=xs.includes(notes.x)?notes.x:xs.includes(recommend[0])?recommend[0]:varies.length>1?varies[0]:SERIAL;
 const y=numeric.includes(notes.y)?notes.y:numeric.includes(recommend[1])?recommend[1]:varies.filter(k=>k!==x)[0]||numeric.find(k=>k!==x)||numeric[0]||'';
 options(xBox,xs,x);options(yBox,numeric,y);
 const nums=records.map(r=>r.n),titles=nums.map(v=>'第 '+v+' 组');
 options(a,nums,notes.a||1,titles);options(b,nums,notes.b||n,titles);options(one,nums,notes.b||n,titles);
 ln.checked=!!notes.ln;fit.checked=!!notes.fit;delta.checked=notes.diff??true;
 memo.value=notes.body||'';
 $('#empty').hidden=true;$('#loaded').hidden=false;
 $('#where').textContent=obj.code+'　·　'+t+'　·　'+n+' 组记录';$('#lab-name').textContent=name;$('#prediction').textContent=prompt;
 $('#to-lab').href=file;$('#bound').textContent=limit;
 $('#raw-grid').replaceChildren(table(full().map(row=>row.map(printable)),'全部原始读数'));
 sampleKeys.forEach((v,i)=>v.setAttribute('aria-pressed',String(sampleId===i)));
 msg.className='';msg.textContent=(sampleId>=0?'当前是课站生成的示例。':'文件已读取，标签和读数来自所选文件。')+'数据来源　'+[...new Set(records.map(r=>r.source))].join('、');
 $('#plot-panel').hidden=!numeric.length;
 $('#details').hidden=!records.some(r=>r.extra?.length>=2||r.status);
 compare();extra();draw();
}
function bad(s){msg.className='bad-file';msg.textContent=s+(active?' 当前记录已保留。':'');toast('没有切换记录。')}
function full(){return [['组序','来源',...fields],...records.map(r=>[r.n,r.source,...fields.map(k=>value(r,k))])]}
function comparison(){
 const x=records[+a.value-1],y=records[+b.value-1];let rows=[];
 if(!delta.checked||x.source!==y.source)rows.push(['来源',x.source,y.source,'—']);
 for(const k of fields){
  const l=value(x,k),r=value(y,k);
  if(delta.checked&&cmp(l,r))continue;
  const lp=number(l),rp=number(r);
  rows.push([k,printable(l),printable(r),Number.isFinite(lp)&&Number.isFinite(rp)?nice(rp-lp):'—'])
 }
 return [['量','甲 · '+x.n,'乙 · '+y.n,'乙 − 甲'],...rows]
}
function compare(){
 const cmp=comparison();
 $('#compare-table').replaceChildren(cmp.length>1?table(cmp,'对照选定的两组读数'):el('p',{text:+a.value===+b.value?'当前两栏选的是同一组。':'记录字段没有差异。'}));
 $('#diff-hint').textContent='差值只对同一数值字段计算。序号、种子及类别编码的差值没有物理含义。'
}
function extra(){
 const row=records[+one.value-1];$('#raw-status').textContent=row.status;
 $('#extra').replaceChildren(...(row.extra.length>1?[table(row.extra,'随附数据')]:[]))
}
function numbers(){
 return records.map(r=>{
  const x=number(value(r,xBox.value)),raw=number(value(r,yBox.value)),y=ln.checked?(raw>0?Math.log(raw):NaN):raw;
  return {x,y,n:r.n,source:r.source}
 }).filter(t=>[t.x,t.y].every(v=>Number.isFinite(v)&&Math.abs(v)<1e100));
}
function regress(rows){
 const m=rows.length;if(m<2)return null;
 const mx=rows.reduce((s,v)=>s+v.x,0)/m,my=rows.reduce((s,v)=>s+v.y,0)/m;
 let uu=0,uv=0,vv=0;for(const z of rows){uu+=(z.x-mx)**2;uv+=(z.x-mx)*(z.y-my);vv+=(z.y-my)**2}
 if(uu<=0)return null;
 const slope=uv/uu,offset=my-slope*mx,r2=vv===0?null:Math.min(1,(uv/Math.sqrt(uu)/Math.sqrt(vv))**2);
 if(![offset,slope].every(Number.isFinite))return null;
 return {slope,offset,r2}
}
function range(z){
 const lo=Math.min(...z),hi=Math.max(...z),pad=(hi-lo||Math.abs(hi)||1)*.07;return [lo-pad,hi+pad]
}
function draw(){
 if(!active)return;
 const chart=numbers(),holder=$('.paper-graph'),fitMsg=$('#fit-note'),hint=$('#plot-hint');
 visiblePlot=chart.length>0;act('chart-save').disabled=!visiblePlot;
 if(!visiblePlot){
  fitMsg.textContent=ln.checked?'没有可取对数的正纵坐标，取消勾选再试。':'未找到可配对的数值。请查看记录表或换列。';
  holder.hidden=true;hint.textContent='';return
 }
 holder.hidden=false;
 const cw=Math.max(260,Math.floor(holder.clientWidth)),w=cw<500?492:760,h=cw<500?466:445;
 const g=canvas.getContext('2d');canvas.width=w*2;canvas.height=h*2;g.scale(2,2);
 canvas.style.aspectRatio=w+' / '+h;
 const xSpan=range(chart.map(r=>r.x)),ySpan=range(chart.map(r=>r.y));
 const L=w<600?110:121,R=w-27,T=68,B=h-83,ticks=w<600?3:5;
 const X=x=>L+(x-xSpan[0])/(xSpan[1]-xSpan[0])*(R-L),Y=y=>B-(y-ySpan[0])/(ySpan[1]-ySpan[0])*(B-T);
 const grid='#c9d3d2',ink='#13324a',teal='#076f72',hot='#a04c21',font=w<600?19:17;
 const label=(x,y,t,c=ink,align='center',weight=400,sz=font,max=w-26)=>{
   g.save();g.fillStyle=c;g.font=weight+' '+sz+'px "Microsoft YaHei","Segoe UI Symbol",sans-serif';g.textBaseline='middle';g.textAlign=align;g.fillText(String(t),x,y,max);g.restore()
 };
 const line=(x1,y1,x2,y2,c=grid,thick=1.1)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=thick;g.stroke()};
 g.fillStyle='#fffefa';g.fillRect(0,0,w,h);
 const yName=ln.checked?'ln( '+yBox.value+' 的数值 )':yBox.value;
 label(17,28,yName,ink,'left',700,20,w-125);
 label(w-17,28,active.code+' · '+chart.length+' 组',teal,'right',600,17,101);
 const short=(n,f)=>Math.abs(n)<Math.abs(f)*1e-10?'0':nice(n,4);
 function ruler(span,axis,n){
  const [min,max]=span,raw=(max-min)/n;
  if(!(raw>0&&Number.isFinite(raw)))return [];
  const mag=10**Math.floor(Math.log10(raw)),step=([1,2,2.5,5,10].find(t=>t>=raw/mag)||10)*mag;
  if(!(step>0))return [];
  const from=Math.ceil(min/step-1e-10)*step;
  return Array.from({length:n+2},(_,i)=>from+i*step).filter(v=>v>=min-1e-10*step&&v<=max+1e-10*step)
 }
 for(const y of ruler(ySpan,Y,5)){
  const yy=Y(y);line(L,yy,R,yy);label(L-12,yy,short(y,ySpan[1]-ySpan[0]),ink,'right',400,font,L-20)
 }
 for(const x of ruler(xSpan,X,ticks)){
  const xx=X(x);line(xx,T,xx,B);label(Math.min(xx,w-48),B+24,short(x,xSpan[1]-xSpan[0]),ink,'center',400,font,87)
 }
 line(L,T,L,B,ink,1.6);line(L,B,R,B,ink,1.6);
 label((L+R)/2,h-24,xBox.value,ink,'center',650,20,R-L+60);
 const mixed=new Set(chart.map(t=>t.source)).size>1,model=fit.checked&&!mixed?regress(chart):null;
 if(model){
  const lo=xSpan[0],hi=xSpan[1];
  g.save();g.beginPath();g.rect(L,T,R-L,B-T);g.clip();
  const y0=model.slope*lo+model.offset,y1=model.slope*hi+model.offset;
  line(L,Y(y0),R,Y(y1),hot,2.6);g.restore();
 }
 for(const t of chart){
  const cx=X(t.x),cy=Y(t.y);g.beginPath();g.arc(cx,cy,5.3,0,2*Math.PI);g.fillStyle=teal;g.fill();g.strokeStyle='white';g.lineWidth=1.7;g.stroke();
  if([+a.value,+b.value].includes(t.n)){
   g.beginPath();g.arc(cx,cy,9,0,2*Math.PI);g.strokeStyle=t.n===+a.value?ink:hot;g.lineWidth=2;g.stroke();
   label(cx,cy<T+27?cy+24:cy-21,+a.value===+b.value?'甲乙':t.n===+a.value?'甲':'乙',ink,'center',650,16)
  }
 }
 fitMsg.textContent=!fit.checked?'每个点代表一组记录。两组对照中的甲、乙用圆圈标出。':mixed?'含有不同的来源标签，暂不合并拟合。':model?
 '带截距直线拟合　斜率 '+nice(model.slope)+'　截距 '+nice(model.offset)+(model.r2===null?'　纵坐标无变化':chart.length>=3?'　R² = '+nice(model.r2,5):'　两点只确定一条直线'):'需要至少两个不同的有效横坐标。';
 if(ln.checked&&active.code==='T1'&&xBox.value==='Δs (pm)'&&yBox.value==='I/I₀'&&model){
   const same=new Set(records.map(r=>r.values['Φ (eV)'])).size===1;
   if(same&&model.slope<0)fitMsg.textContent+='。若其余条件不变，按间隙单位从 pm 换到 nm，κ ≈ '+nice(-500*model.slope)+' nm⁻¹。'
 }
 const skip=records.length-chart.length;
 hint.textContent=(skip?'已略去 '+skip+' 组缺值、非数值或不适用于本坐标的记录。':'')+(ln.checked?'自然对数作用于按列标单位表示的数值。':'')+'选列时先检查物理量、单位与控制变量。拟合不作因果判断。'
}
function saveNotes(){
 const body={...active,entries:records,notes:{body:memo.value,x:xBox.value,y:yBox.value,ln:ln.checked,fit:fit.checked,a:+a.value,b:+b.value,diff:delta.checked}};
 saveFile('QM-'+active.code+'-观察记录.json',JSON.stringify(body,null,2),'application/json;charset=utf-8');
 dirty=false;toast('已请求保存。可用记录本重新打开。')
}
for(const button of sampleKeys)button.addEventListener('click',()=>swap(samples[+button.dataset.test],+button.dataset.test));
act('example').addEventListener('click',()=>swap(samples[0],0));
input.addEventListener('change',async()=>{
 const f=input.files?.[0];input.value='';if(!f)return;
 if(f.size>8*1024*1024){bad('记录包超过 8 MiB。请核对文件。');return}
 try{const doc=JSON.parse((await f.text()).replace(/^\ufeff/,''));await swap(doc)}catch{bad('未读取到完整的实验记录包。')}
});
for(let c of [xBox,yBox,fit,ln])c.addEventListener('change',()=>draw());
for(let c of [a,b,delta])c.addEventListener('change',()=>{compare();draw()});
one.addEventListener('change',extra);memo.addEventListener('input',()=>{dirty=true});
act('notes').addEventListener('click',saveNotes);
act('csv').addEventListener('click',()=>saveCsv('QM-'+active.code+'-读数.csv',full()));
act('summary').addEventListener('click',()=>{
 const t=[active.code+'　'+labs[active.code][1],...comparison().map(r=>r.join('　')),memo.value.trim()].filter(Boolean).join('\n');
 copy(t,'已复制当前对照与观察文字')
});
act('chart-save').addEventListener('click',()=>{if(visiblePlot)canvas.toBlob(b=>b&&saveFile('QM-'+active.code+'-对照图.png',b),'image/png')});
window.addEventListener('resize',()=>{cancelAnimationFrame(drawId);drawId=requestAnimationFrame(draw)},{passive:true});
window.addEventListener('beforeprint',()=>{$('#print-memo').textContent=memo.value||'尚未填写。';draw()});
window.addEventListener('afterprint',()=>requestAnimationFrame(draw));
if(param('sample')&&samples.some(o=>o.code===param('sample'))){const j=samples.findIndex(o=>o.code===param('sample'));swap(samples[j],j)}
})();

