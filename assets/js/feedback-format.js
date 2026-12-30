(function(scope){
'use strict';
function schema(book){
 const one='QM-CourseFeedback/1',many='QM-RevisionLog/1',max=200;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const verify=(obj,list)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===list.length&&list.every(k=>Object.hasOwn(obj,k));
 const clean=(txt,n)=>{
  if(typeof txt==='string')txt=txt.replace(/\r\n?/g,'\n');
  check(typeof txt==='string'&&txt.length<=n&&!/[\x00-\x08\x0b-\x1f\u202a-\u202e\u2066-\u2069\ufffd]/.test(txt),'有字段过长或包含不支持的字符。');
  return txt.trim()
 };
 function feedback(z){
  check(verify(z,['format','isbn','sec','topic','kind','place','items'])&&z.format===one&&z.isbn===book.edition,'请选择本版的课程建议 JSON。');
  const sec=book.sections.find(s=>s.id===z.sec);
  check(sec&&(!z.topic&&z.topic===''||sec.topics.some(t=>t[0]===z.topic)),'章节与小目不匹配。');
  check(Number.isInteger(z.kind)&&book.kinds[z.kind]&&Array.isArray(z.items)&&z.items.length===3,'类型和内容不完整。');
  const items=z.items.map(t=>clean(t,520));check(items[0],'请先说清楚希望核对或解决的问题。');
  return {format:one,isbn:book.edition,sec:sec.id,topic:z.topic,kind:z.kind,place:clean(z.place,82),items}
 }
 function bundle(source){
  check(typeof source==='string'&&source.length<=3000000,'整理文件超过 3 MB。');
  const value=JSON.parse(source.replace(/^\ufeff/,''));
  if(value?.format===one)return [{record:feedback(value),state:0,note:''}];
  check(verify(value,['format','rows'])&&value.format===many&&Array.isArray(value.rows)&&value.rows.length>0&&value.rows.length<=max,'不是本页的单条建议或整理记录。');
  return value.rows.map(r=>{
   check(verify(r,['record','state','note'])&&Number.isInteger(r.state)&&book.tags[r.state],'记录状态有误。');
   return {record:feedback(r.record),state:r.state,note:clean(r.note,400)}
  })
 }
 function merge(existing,rows){
  let next=new Map(existing),dup=0,conflicts=0;
  for(const row of rows){
   const key=JSON.stringify(row.record);
   const prev=next.get(key);
   if(prev){
    dup++;if((row.state!==prev.state||row.note!==prev.note)&&(row.note||row.state!==0))conflicts++;
   }else next.set(key,row)
  }
  check(next.size<=max,'最多整理 200 条。本次文件尚未合入，建议另开页面分组处理。');
  return {next,dup,conflicts}
 }
 function title(rec){const s=book.sections.find(t=>t.id===rec.sec);return rec.topic?rec.topic+'　'+s.topics.find(t=>t[0]===rec.topic)[1]:s.id+'　'+s.name}
 function print(v){
  const k=book.kinds[v.kind];
  return ['江老师量子力学　'+k.name,title(v),'教材 ISBN '+v.isbn,v.place||'',...v.items.map((txt,i)=>txt?'\n'+k.label[i]+'\n'+txt:'')].join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n'
 }
 function table(arr){
  return [['ISBN','节号','小目编号','教材位置','类型','具体位置','问题或需求','核对依据或已知条件','修订或教学建议','处理进度','课程组记录'],...arr.map(({record:r,state,note})=>[r.isbn,r.sec,r.topic,title(r),book.kinds[r.kind].name,r.place,...r.items,book.tags[state],note])]
 }
 return {one,many,feedback,bundle,merge,title,print,table}
}
if(typeof module!=='undefined'&&module.exports)module.exports=schema;else scope.QMFeedback=schema
})(globalThis);
