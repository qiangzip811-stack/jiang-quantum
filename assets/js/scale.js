(function(){
'use strict';
const {$,all,el,param,put,saveCsv,focusMode,label,toast}=Classroom;
const {config,start,scan,format,superscript:F}=QMScale;
const zone=$('#sk-zone'),id=k=>document.getElementById('sk-'+k),act=k=>$('[data-act="sk-'+k+'"]'),txt=(k,s)=>{if(id(k).textContent!==s)id(k).textContent=s};
const input=id('value'),choice=id('choose'),rule=id('ruler');
let D,state,run,selected=0,picking=false,guess=null,estimator=null,nodes=[],result='';
const target=()=>D.id==='mass'?{proton:1,alpha:2,silver:4}[state.particle]:D.main;
const pos=x=>100*(Math.log10(x)-D.domain[0])/(D.domain[1]-D.domain[0]);
const sign=x=>F(x);
const units=(num,d=4)=>format(num,d)+' '+D.base;
const caption=r=>r.name+' '+units(r.x);
const condition=()=>D.variable.name+' '+format(state[D.variable.id])+' '+D.variable.unit+'，'+D.choice.name+' '+D.choice.options.find(([key])=>key===state[D.choice.id])[1];
function notice(s){
 txt('notice',s);id('notice').hidden=!s
}
function source(){
 const r=run.rows[selected];
 txt('selected',r.name+'　'+units(r.x));
 txt('source',r.note)
}
function makeAxis(){
 const [lo,hi]=D.domain,axis=el('div',{cls:'sk-scale','aria-hidden':'true'});
 rule.style.setProperty('--sk-pitch',(100/(hi-lo))+'%');
 for(let i=lo;i<=hi;i++){
  const u=100*(i-lo)/(hi-lo)+'%';
  const tick=el('span',{cls:'sk-label',text:'10'+sign(i)});
  tick.style.left=u;axis.append(tick)
 }
 return el('div',{cls:'sk-row sk-axis'},el('span',{text:'选一行作基准'}),axis,el('span',{text:'读数 / '+D.base}),el('span',{text:'相对倍数'}))
}
function columns(rows){
 const [lo,hi]=D.domain;
 const grid=el('div',{cls:'sk-guides','aria-hidden':'true'});
 for(let k=lo;k<=hi;k++){
  for(let j=1;j<(k===hi?2:10);j++){
   const tick=el('i',{cls:j===1?'sk-power':'sk-minor'});
   tick.style.left=100*(k-lo+Math.log10(j))/(hi-lo)+'%';grid.append(tick)
  }
 }
 return grid
}
function buildRows(){
 rule.replaceChildren(makeAxis());
 const body=el('div',{cls:'sk-baselines'},columns());
 nodes=run.rows.map((r,i)=>{
  const dot=el('span',{cls:'sk-dot'}),base=el('span',{cls:'sk-rule-line'});
  const track=el('span',{cls:'sk-track','aria-hidden':'true'},base,dot,el('span',{cls:'sk-past'}));
  const val=el('span',{cls:'sk-number'}),ratio=el('span',{cls:'sk-ratio'}),name=el('span',{cls:'sk-topic',text:r.name});
  const row=el('button',{type:'button',cls:'sk-row sk-measure',data:{refIndex:i},onclick:()=>{selected=i;refresh()}},name,track,val,ratio);
  const wrap=el('div',{cls:'sk-single'},row);
  body.append(wrap);
  return {row,track,dot,base,name,val,ratio,wrap,prior:$('.sk-past',row)}
 });
 rule.append(body)
}
function slide(){
 guess=10**(+estimator.value/100);
 estimator.setAttribute('aria-valuetext',units(guess,3));
 nodes[target()].val.textContent=format(guess,3);
 nodes[target()].ratio.textContent='估计';
 notice('估计'+run.rows[target()].name+'为 '+units(guess,3)+'。按“揭开读数”核对。')
}
function createSlider(){
 if(estimator)estimator.remove();
 estimator=null;
 if(!picking)return;
 const [lo,hi]=D.domain;
 const field=el('input',{type:'range',min:100*lo,max:100*hi,value:50*(lo+hi),step:1,'aria-label':'估计'+run.rows[target()].name+'的量级',cls:'sk-estimate'});
 estimator=field;
 field.addEventListener('input',slide);
 field.addEventListener('change',slide);
 field.addEventListener('click',()=>{if(guess===null)slide()});
 nodes[target()].wrap.append(field)
}
function feedback(){
 if(picking){
   if(guess===null)notice('试估“'+run.rows[target()].name+'”。在空行上点一下或用方向键移动，标尺每一大格相差 10 倍。');
   else slide();
   return
 }
 notice(result)
}
function refresh(){
 const selectedLabel=D.choice.options.find(([k])=>state[D.choice.id]===k)[1];
 const currentTitle={
  energy:'同为 '+selectedLabel+'，换成极紫外光，光子会更多吗？',
  mass:'同样的动能下，电子会比'+selectedLabel+'快多少倍？',
  force:'两个 60 kg 质点相距 '+format(state.distance||1)+' m，引力有多大？',
  current:'这么小的电流，'+selectedLabel+' 内能转移多少个元电荷？',
  length:'电子波长和仪器精度，能用同一把尺子直接比较吗？'
 };
 txt('ask',currentTitle[D.id]);
 const point=target();
 if(picking&&selected===point)selected=D.reference===point?(point===0?1:0):D.reference;
 const ref=run.rows[selected];
 nodes.forEach(({row,track,dot,base,name,val,ratio,prior,wrap},i)=>{
  const r=run.rows[i],hidden=picking&&i===point,now=i===selected;
  row.classList.toggle('sk-home',now);row.classList.toggle('sk-focus',i===point);
  wrap.classList.toggle('is-guess',hidden);
  row.setAttribute('aria-pressed',String(now));
  row.disabled=hidden;
  row.setAttribute('aria-label',hidden?r.name+'，尚待估计':caption(r)+(now?'，当前基准':'，为基准的 '+format(r.x/ref.x,3)+' 倍，选为新基准'));
  row.title=hidden?'':r.note;
  dot.style.left=r.p+'%';dot.hidden=hidden;
  base.style.left=ref.p+'%';
  prior.hidden=hidden||i!==point||guess===null;
  if(!prior.hidden)prior.style.left=pos(guess)+'%';
  val.textContent=hidden?'?':format(r.x);
  ratio.textContent=hidden?'待估':now?'1 倍':format(r.x/ref.x,3)+' 倍';
 });
 source();
 const v=D.variable,x=state[v.id];
 txt('shown',format(x)+' '+v.unit);input.value=x;input.setAttribute('aria-valuetext',id('shown').textContent);
 id('minus').disabled=x<=v.min;id('plus').disabled=x>=v.max;
 all('button',choice).forEach((q,i)=>q.setAttribute('aria-pressed',String(D.choice.options[i][0]===state[D.choice.id])));
 id('pair').replaceChildren(...run.output.map(([title,value])=>el('div',{},el('span',{text:title}),el('strong',{text:picking?'?':value}))));
 txt('result',picking?D.challenge:run.result);txt('limit',run.caution);
 label(act('predict'),picking?'揭开读数':result?'再估一次':'先估量级');act('cancel').hidden=!picking;
 act('print').disabled=act('save').disabled=picking;
 zone.classList.toggle('sk-picking',picking);feedback()
}
function recompute(){
 const prev=nodes.findIndex(t=>t.wrap.classList.contains('is-guess'));
 run=scan(D.id,state);guess=null;result='';
 if(picking&&prev!==target())createSlider();
 else if(picking&&estimator){estimator.value=50*(D.domain[0]+D.domain[1]);estimator.removeAttribute('aria-valuetext')}
 refresh()
}
function set(key,push=true){
 D=config.find(g=>g.id===key)||config[0];state=start(D);picking=false;guess=null;result='';selected=D.reference;estimator=null;
 run=scan(D.id,state);const v=D.variable;
 txt('name',D.title+'　/　'+D.base);txt('ask',D.ask);txt('given',D.premise);
 txt('label',v.name);txt('choose-label',D.choice.name);txt('eq',D.equation);txt('sub',D.other);
 document.documentElement.dataset.ch=D.chapter;
 document.title='量级表 · '+D.title+' · 江老师量子力学';
 for(let a of all('[data-unit]',zone))a.setAttribute('aria-pressed',String(a.dataset.unit===D.id));
 for(let road of all('[data-road]'))road.hidden=road.dataset.road!==D.id;
 input.min=v.min;input.max=v.max;input.step=v.step;input.value=state[v.id];
 choice.replaceChildren(...D.choice.options.map(([val,k])=>el('button',{type:'button',text:k,onclick:()=>{if(state[D.choice.id]!==val){state[D.choice.id]=val;recompute()}}})));
 buildRows();refresh();if(push)put('unit',D.id)
}
function reveal(){
 if(picking){
   if(guess===null){
    picking=false;result='已揭开读数。本轮没有移动游标，未记录个人估值。';
    createSlider();refresh();return
   }
   const x=run.rows[target()].x,ratio=guess/x;
   const diff=ratio>1?'估计偏高，约为读数的 '+format(ratio,3)+' 倍。':'估计偏低，读数约为估计的 '+format(1/ratio,3)+' 倍。';
   result='估计 '+units(guess,3)+'，模型或参考值 '+units(x)+'。'+(Math.abs(Math.log10(ratio))<.0051?'两者在游标半个最小步长以内。':diff)+' 空圈保留估计位置。';
   picking=false;createSlider();refresh();return
 }
 picking=true;guess=null;result='';createSlider();refresh();estimator.focus({preventScroll:true})
}
function take(){
 if(picking)return;
 const mark=target();
 const rows=[['物理量','单位','本页条件','对象','读数','基准','相对基准的倍数','个人估计','说明']];
 for(let [i,r]of run.rows.entries())rows.push([D.title,D.base,condition(),r.name,r.x.toPrecision(9),run.rows[selected].name,(r.x/run.rows[selected].x).toPrecision(8),i===mark&&guess!==null?guess.toPrecision(6):'',r.note]);
 saveCsv('量级对照_'+D.title+'.csv',rows);toast('已请求保存本组读数与条件。')
}
act('predict').onclick=reveal;
act('cancel').onclick=()=>{picking=false;guess=null;createSlider();refresh();act('predict').focus()};
act('save').onclick=take;act('print').onclick=()=>window.print();
act('reset').onclick=()=>{set(D.id,false);toast('已恢复本组初始条件')};
for(let a of all('[data-unit]',zone))a.onclick=()=>{if(a.dataset.unit!==D.id)set(a.dataset.unit)};
for(let k of ['plus','minus'])id(k).onclick=()=>{if(k==='plus')input.stepUp();else input.stepDown();state[D.variable.id]=+input.value;recompute()};
input.oninput=()=>{state[D.variable.id]=+input.value;recompute()};
set(param('unit')||'energy',false);
focusMode(zone,act('expand'));
})();

