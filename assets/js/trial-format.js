(function(scope){
'use strict';
const header=['计数方式','题号','题目','轮次','总票数','选项','文字','票数','占比（%）'];
const modes=['举手计数','本机预演','同网投票','示例数据'];
const levels=['未记录','只给出选项','给出读数或推导','还能说清适用条件','给出可区分两种解释的检验'];
const fields=['stuck','heard','next'];
const abc=i=>String.fromCharCode(65+i);
const total=a=>a.reduce((s,v)=>s+v,0);
const share=(n,N)=>N>0?100*n/N:null;
const pretty=v=>v===null?'—':v.toFixed(1)+'%';
const pp=v=>v===null?'—':Math.abs(v)<.05?'约 0':(v>0?'+':'−')+Math.abs(v).toFixed(1);
const guard=(ok,text)=>{if(!ok)throw new Error(text)};
const plain=(value)=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const keys=(item,names)=>plain(item)&&Object.keys(item).length===names.length&&names.every(k=>Object.hasOwn(item,k));
function parseCSV(raw){
 guard(typeof raw==='string'&&raw.length>0&&raw.length<65536,'请选择本页支持的课堂汇总文件，大小不超过 64 KB。');
 const src=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 let rows=[],row=[],buf='',quoted=false,ended=false;
 function put(){guard(row.length<9,'列数不符，请使用原始课堂汇总。');row.push(buf);buf='';ended=false}
 function finish(){put();rows.push(row);row=[];guard(rows.length<12,'只读一题的两轮汇总，请勿合并整班的其他表格。')}
 for(let i=0;i<src.length;i++){
  const c=src[i];
  if(quoted){
   if(c!=='"'){buf+=c;continue}
   if(src[i+1]==='"'){buf+='"';i++;continue}
   quoted=false;ended=true;continue
  }
  if(c===','){put();continue}
  if(c==='\n'){finish();continue}
  guard(!ended,'引号后多出内容。请从课堂讨论重新导出。');
  if(c==='"'){guard(buf==='','引用格式不完整。');quoted=true;continue}
  buf+=c
 }
 guard(!quoted,'文件结尾缺少引号。');
 if(row.length||buf.length||ended)finish();
 return rows
}
function itemFor(bank,id){
 guard(typeof id==='string','未识别题号。');
 const item=bank.find(t=>t.id===id);
 guard(item,'未找到对应的课堂题。请核对课站版本。');return item
}
function blank(){return {level:0,stuck:'',heard:'',next:''}}
function assemble(bank,mode,id,rounds,notes=blank()){
 const item=itemFor(bank,id),cap=mode==='举手计数'?9999:99999;
 guard(modes.includes(mode),'计数方式不在此版的记录范围。');
 guard(Array.isArray(rounds)&&[1,2].includes(rounds.length),'需要一至两轮计数。');
 for(const r of rounds)guard(Array.isArray(r)&&r.length===item.choices.length&&r.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=cap),'逐项票数须为范围内的非负整数。');
 guard(keys(notes,['level',...fields])&&Number.isInteger(notes.level)&&levels[notes.level]&&fields.every(k=>typeof notes[k]==='string'&&notes[k].length<=120&&!/[\x00-\x08\x0B-\x1F]/.test(notes[k])),'观察栏格式有误。请使用未改动的复盘文件。');
 return {item,mode,rounds:rounds.map(a=>a.slice()),notes:{...notes}}
}
function parseFile(source,bank){
 guard(typeof source==='string'&&source.length<65536,'文件过大，需使用单道题的原始汇总。');
 const input=source.replace(/^\uFEFF/,'');
 guard(!input.includes('\uFFFD'),'请使用 UTF-8 编码的原始汇总。');
 if(input.trimStart().startsWith('{')){
  let t;try{t=JSON.parse(input)}catch{throw Error('复盘文件损坏，请检查导出的 JSON。')}
  guard(keys(t,['format','id','mode','rounds','prompt','choices','notes'])&&t.format==='QM-Trial/1','请选择本页另存的复盘 JSON，实验记录包请到“实验记录本”打开。');
  const v=assemble(bank,t.mode,t.id,t.rounds,t.notes);
  guard(v.item.prompt===t.prompt&&JSON.stringify(v.item.choices)===JSON.stringify(t.choices),'题干或选项已经改变。请使用原课站版本。');
  return v
 }
 const [titles,...rows]=parseCSV(input);
 guard(JSON.stringify(titles)===JSON.stringify(header),'这份表不是课堂讨论导出的汇总。请保留原始九列表头。');
 guard(rows.length,'文件没有选项计数。');
 const [mode,id]=rows[0],item=itemFor(bank,id),width=item.choices.length;
 guard(modes.slice(0,3).includes(mode),'计数方式不符。');
 guard(rows.length===width||rows.length===2*width,'需要每一轮的全部选项，不能拼接不同表格。');
 const rounds=[],Ns=[];
 const numeric=v=>{guard(/^(?:0|[1-9]\d{0,5})$/.test(v),'票数和总数必须是非负整数。');return Number(v)};
 const matches=(given,ref)=>ref===given||(/^\s*[=+@-]/.test(ref)&&given==="'"+ref);
 for(const row of rows){
  const [m,q,p,t,n,l,c,num,pct]=row;
  guard(row.length===9&&m===mode&&q===id&&matches(p,item.prompt),'含不同题目、不同计数方式或不完整的行。');
  guard(t==='1'||(t==='2'&&rows.length===2*width),'轮次不全或顺序信息错误。');
  const j=Number(t)-1,i=item.choices.findIndex((v,k)=>abc(k)===l&&matches(c,v));
  guard(i>=0,'某个选项与当前课堂题不一致。请核对课站版本。');
  const R=rounds[j]??=[],N=numeric(n),votes=numeric(num);
  guard(!Object.hasOwn(R,i),'发现重复的轮次与选项。');
  if(Ns[j]===undefined)Ns[j]=N;
  guard(N===Ns[j]&&votes<=N,'本轮总票数不一致。');
  guard(N===0?pct==='':/^\d{1,3}(?:\.\d{1,6})?$/.test(pct)&&Math.abs(+pct-share(votes,N))<=.005001,'原表中的比例与票数不符。请使用从讨论页导出的 CSV。');
  R[i]=votes
 }
 for(let j=0;j<rows.length/width;j++){
  const R=rounds[j];guard(R&&Object.keys(R).length===width&&total(R)===Ns[j],'缺少选项，或选项票数之和不等于本轮总票数。')
 }
 return assemble(bank,mode,id,rounds)
}
function serialize(value){
 const {item,mode,rounds,notes}=value;
 return JSON.stringify({format:'QM-Trial/1',id:item.id,prompt:item.prompt,choices:item.choices,mode,rounds,notes},null,2)
}
function digest(value){
 const {item,mode,rounds}=value,totals=rounds.map(total),two=rounds.length===2;
 const paired=two&&totals.every(n=>n>0),unequal=two&&totals[0]!==totals[1];
 const lines=item.choices.map((title,i)=>{
  const counts=rounds.map(r=>r[i]),rates=counts.map((n,j)=>share(n,totals[j]));
  return {i,label:abc(i),title,answer:item.answer===i,counts,rates,delta:paired?rates[1]-rates[0]:null}
 });
 const ref=lines[item.answer],last=rounds.length-1;
 let headline,notes=[];
 const countLine=(l,k)=>l.counts[k]+' / '+totals[k]+'（'+pretty(l.rates[k])+'）';
 if(paired){
  headline='参考选项 '+ref.label+' 从 '+countLine(ref,0)+' 变为 '+countLine(ref,1)+'。';
  if(unequal)notes.push('两轮总票数不同。请同时看人数和比例，核对是否有人未投。');
  if(Math.sign(ref.counts[1]-ref.counts[0])*Math.sign(ref.delta)<0)notes.push('本题中参考选项的票数与占比变化方向相反。')
 }else if(two){
  headline='有一轮没有投票，无法计算两轮占比差。';
  if(!totals[0]&&!totals[1])headline='两轮均没有投票。'
 }else headline=totals[0]?'只有一轮记录。参考选项 '+ref.label+' 有 '+countLine(ref,0)+'。':'还没有收到投票。';
 if(paired)notes.push('汇总没有配对个人选票。仅凭分布无法判断几人改选，也无法把变化归因于本次讲解。');
 const rest=lines.filter(v=>!v.answer&&v.counts[last]>0);
 const max=Math.max(0,...rest.map(v=>v.counts[last]));
 const picks=rest.filter(v=>v.counts[last]===max).map(v=>v.label);
 let probe=!totals[last]?'最后一轮没有计数。先检查收卷与参与情况，再请同学口头说出依据。':!picks.length?'最后一轮的票都投给了参考选项。换掉一个条件，再让同学独立判断。':'可以请选 '+picks.join(' 或 ')+' 的同学说说依据，再与 '+ref.label+' 的解释比较，找出两种判断在哪一步分开。';
 return {headline,notes,probe,totals,lines,ref,two,paired,unequal,practice:mode==='本机预演'||mode==='示例数据'}
}
function example(bank,kind='same'){
 return assemble(bank,'示例数据','7.5.4',kind==='unequal'?[[8,3,10],[5,1,7]]:[[11,7,10],[6,4,18]])
}
const api={header,abc,levels,fields,assemble,parseFile,serialize,digest,example,pretty,pp};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.QMTrialFormat=api
})(globalThis);

