(function(){
'use strict';
const SERIAL='记录序号';
const word=(s,max=4096)=>typeof s==='string'&&s.length<=max&&s.indexOf('\x00')<0;
const failure=()=>{throw Error('记录包的内容或版本不匹配。请选用“保存记录包”导出的 JSON 文件。')};
const piece=v=>v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)||word(v);
const vector=r=>Array.isArray(r)&&r.length<=96&&r.every(piece);
function check(doc,labs){
 if(!doc||doc.format!=='qml-record-1'||!word(doc.code,8)||!Object.hasOwn(labs,doc.code)||!Array.isArray(doc.entries)||!doc.entries.length||doc.entries.length>120)failure();
 for(const [idx,t]of doc.entries.entries()){
  if(!t||t.n!==idx+1||!word(t.source,200)||!word(t.status,3000)||!t.values||typeof t.values!=='object'||Array.isArray(t.values))failure();
  if(!Array.isArray(t.stats)||t.stats.length>15||!t.stats.every(z=>vector(z)&&z.length===2))failure();
  if(!Array.isArray(t.extra)||t.extra.length>350||!t.extra.every(vector))failure();
  const entries=Object.entries(t.values);
  if(!entries.length||entries.length>96||!entries.every(([k,v])=>word(k,160)&&k&&k!==SERIAL&&piece(v)))failure()
 }
 const keys=new Set(doc.entries.flatMap(r=>Object.keys(r.values)));if(keys.size>160)failure();
 if(doc.notes&&(!word(doc.notes.body,1600)||!word(doc.notes.x,200)||!word(doc.notes.y,200)||![doc.notes.a,doc.notes.b].every(n=>Number.isInteger(n)&&n>0&&n<=doc.entries.length)))failure();
 return doc
}
function number(v){
 if(typeof v==='number')return v;
 const raw=String(v??'').trim().replaceAll('−','-');
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d{1,3})?$/i.test(raw))return NaN;
 return Number(raw)
}
function nice(v,length=6){
 if(!Number.isFinite(v))return '—';
 if(v===0)return '0';return Number(v.toPrecision(length)).toString().replace(/^-/,'−')
}
const resultNames={T1:['Δs (pm)','I/I₀'],M1:['轴向应变 (%)','名义应力 (GPa)'],F1:['累计数','格内计数'],G2:['共同温度 (K)','甲压强 (Pa)'],M6:['应变 (%)','能量密度 (MJ/m³)'],D1:['电压 (kV)','模型波长 (pm)'],P1:['波长 (nm)','电流 (nA)'],C2:['栅源电压 (V)','漏极电流 (mA)']};
window.QMRecords={SERIAL,number,nice,check,resultNames};
})();
