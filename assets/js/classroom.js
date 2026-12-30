(function(){
'use strict';
const {$,el,all,param,put,focusMode,openModal,saveCsv,copy,toast}=Classroom;
const {abc,phaseName,roundName,addBreakdown,request,fill}=QMDiscussion;
const bank=window.QMClassBank,byId=id=>bank.find(t=>t.id===id),a=k=>$('[data-act="'+k+'"]');
const pickSec=$('#choose-section'),pick=$('#choose-topic'),pickLab=$('#choose-lab'),zone=$('#question-stage');
const how=$('#choose-type'),where=$('#choose-start'),places=Classroom.json('share-library');
const byPlace=new Map(places.flatMap(([type,rows])=>rows));
function changePlace(key){
 const index=key?places.findIndex(([kind,entries])=>entries.some(([id])=>id===key)):-1;
 if(index!==-1)how.value=String(index);
 const rows=places[Number(how.value)||0][1];
 where.replaceChildren(...rows.map(([value,text])=>el('option',{value,text})));
 if(key&&index!==-1)where.value=key
}
how.addEventListener('change',()=>changePlace());
changePlace(param('entry'));
const actionBox=$('#actions'),error=$('#host-error'),status=$('#connect-status'),chart=$('#chart'),solution=$('#solution');
const q=byId(param('q'))||byId('4.2.2'),localHost=['127.0.0.1','localhost'].includes(location.hostname)&&location.protocol==='http:';
let online=false,room=blank(q),pending=false,stamp=0,timer=0,changed='',lastQR='',errors=0,shareChoice=false;
function blank(t){return {mode:'poll',item:t,phase:'ready',lab:t.lab,round:1,rounds:[1,2].map(()=>({n:0,counts:t.choices.map(()=>0)}))}}
function setTopics(s,id){
 const choices=bank.filter(t=>t.sec===s);if(!choices.length)return;
 pickSec.value=s;pick.replaceChildren(...choices.map(t=>el('option',{value:t.id,text:t.id+'　'+t.tag})));
 pick.value=choices.some(t=>t.id===id)?id:choices[0].id;
 enable()
}
const hasRound=()=>room.mode==='poll'&&room.phase!=='ready';
function isShared(){return ['lab','site'].includes(room.mode)}
function enable(){
 a('prepare').hidden=room.mode==='closed'||(!online&&room.phase==='ready');
 a('prepare').disabled=pending||room.mode==='poll'&&pick.value===room.item.id;
 pick.disabled=pickSec.disabled=pickLab.disabled=how.disabled=where.disabled=pending;
 for(const b of all('[data-op]'))b.disabled=pending;
 for(const key of ['give-lab','give-all','finish'])a(key).disabled=pending;
}
function hostMessage(msg){error.hidden=!msg;error.textContent=msg||''}
function current(){
 const shared=isShared();return room.item||byId(pick.value)||q
}
function fillStatus(){
 fill(status,online?(room.lan?'局域网 · 主持端':'本机试投 · 主持端'):'举手计数 · 仅本页');
 $('#share-zone').hidden=!online;
 $('#share-zone h2').textContent=room.lan?'同网一起做实验':'预演共享资源';
 fill($('#ballot-label'),online?'不记名 · 仅保留本题汇总与临时选择':'举手数只留在本页，离开前请导出。')
}
function showNow(){
 const r=room.rounds?.[room.round-1];
 fill($('#headcount'),hasRound()?'本轮 '+r.n+' 票':'');
 const key=room.mode==='closed'?'closed':room.phase;
 const tips={ready:online?'出题后先给大家一点独立思考的时间。':'让同学独立作答，再开始记举手数。也可以直接讲解。',closed:'准备连线后，学生可以看到本题。',open:online?'每人独立选择，收卷前可以改选。':'按 A、B、C 依次填入举手人数，或用加减键逐票计数。',locked:room.round===1?'可以先不亮票数。做完本节辩论或交换一句理由后，再独立复投。':'投票已结束。可以先看两轮分布，再看解析。',published:'已公布分布。可以请同学解释依据。',revealed:'换一个实验条件，你刚才的判断还成立吗？',shared:room.mode==='lab'?'学生页只开放本实验。要继续讨论，可在上方换到一道题。':'全站现已开放，含解析。切回题目后，已打开的页面仍可能留在设备里。'};
 fill($('#round-instruction'),tips[key]||'')
}
function counter(i){
 const r=room.rounds[room.round-1],label=abc(i);
 const field=el('input',{type:'number',inputMode:'numeric',min:'0',max:'9999',step:'1',value:r.counts[i],'aria-label':label+' 举手人数'});
 function count(v){
   const n=Math.max(0,Math.min(9999,Math.round(Number(v)||0)));
   r.counts[i]=n;r.n=r.counts.reduce((acc,n)=>acc+n,0);
   if(v!==''&&field.value!==String(n))field.value=n;
   showNow()
 }
 field.addEventListener('input',()=>count(field.value));field.addEventListener('change',()=>count(r.counts[i]));
 field.addEventListener('focus',()=>field.select());
 const adjust=(v,s)=>el('button',{type:'button',text:s,'aria-label':label+(v>0?' 加一票':' 减一票'),onclick:()=>count(r.counts[i]+v)});
 return el('div',{cls:'hand-count'},adjust(-1,'−'),field,adjust(1,'+'))
}
function panel(item){
 const opt=$('#options'),tip=$('#round-instruction'),shared=isShared(),closed=room.mode==='closed';
 fill($('#which'),shared?'资源共享':item.id+'　'+item.tag);
 fill($('#round'),shared?'':closed?'尚未连线':room.phase==='ready'?(online?'已出题':'准备'):(roundName(room)+' · '+phaseName[room.phase]));
 const names=[...pickLab.options];
 const title=shared?(room.mode==='site'?'从这里进入　'+(room.title||'七章首页'):names.find(x=>x.value===room.lab)?.textContent||room.lab):item.prompt;
 fill($('#prompt'),title);opt.replaceChildren();
 if(!shared)item.choices.forEach((c,i)=>{
   const o=el('div',{cls:'vote-opt'+(room.phase==='revealed'&&i===item.answer?' right':'')},el('span',{cls:'ballot-letter',text:abc(i)}),el('span',{cls:'choice-label',text:c}));
   if(!online&&room.phase==='open')o.append(counter(i));opt.append(o)
 });
 opt.classList.toggle('counting',!online&&room.phase==='open');
 addBreakdown(room,chart,solution);
 if(!shared&&room.item){
   put('q',item.id);put('lab',null);if(!shareChoice)pickLab.value=item.lab;
 }
 a('finish').hidden=closed||!online&&room.phase==='ready';
 a('csv').hidden=!hasRound()||room.phase==='open';
 controls(item);showNow();enable()
}
function go(label,key,cls,fn){
 return el('button',{type:'button',cls:'btn '+(cls||'main'),text:label,data:{op:key},onclick:fn||(()=>execute(key))})
}
function controls(t){
 const buttons=[],p=room.phase;
 if(room.mode==='closed'){
  buttons.push(go('准备连线','select','main'),go('直接开始投票','start','border'))
 }
 else if(p==='ready'){
  buttons.push(go(online?'开始投票':'开始记票','start'));
  if(!online)buttons.push(go('直接讲解','reveal','border'));
 }
 else if(p==='open')buttons.push(go('收卷','lock'));
 else if(['locked','published'].includes(p)){
  if(room.round===1)buttons.push(go('讨论后再投一次','revote'));
  if(p==='locked')buttons.push(go('先看分布','publish',room.round===1?'border':'main'));
  buttons.push(go('公布解析','reveal','soft'))
 }
 else if(p==='revealed')buttons.push(go('重做本题','select','border'));
 if(!isShared()&&p!=='open'&&QMTalk.bySec.has(t.sec))buttons.push(go('本节辩论','talk','border',()=>QMTalk.start(t.sec)));const refs=$('#related-refs');
 refs.replaceChildren();
 const bound=window.QMClassStarts?.[t.id],suffix=bound&&room.mode==='poll'&&bound[0]===room.lab?'?p='+bound[1]:'';
 const startAt=String(room.href||'').replace(/^\//,'');
 if((hasRound()&&p!=='open')||isShared())buttons.push(el('a',{cls:'btn border',href:room.mode==='site'?(byPlace.has(startAt)?startAt:'index.html'):'labs/'+room.lab+'.html'+suffix,target:'_blank',rel:'noopener',text:room.mode==='site'?'打开指定页面 ↗':'打开实验 '+room.lab+' ↗'}));
 if(!isShared()){
   for(const [title,href] of [['回到本节 '+t.sec,'sections/'+t.sec+'.html'],['本节备课卡','lessons/'+t.sec+'.html'],['单人作答与资料','topics/'+t.id+'.html'],['复盘已导出的汇总','trial.html']])
    refs.append(el('a',{cls:'textlink',href,target:'_blank',rel:'noopener',text:title+' ↗'}))
 }
 actionBox.replaceChildren(...buttons)
}
function joinControls(){
 const box=$('#join-info'),qr=$('#qr'),link=$('#preview'),copy=a('copy-join');
 box.hidden=!online||!room.joinUrl;
 zone.classList.toggle('connected',!box.hidden);
 if(box.hidden){qr.removeAttribute('src');lastQR='';link.removeAttribute('href');return}
 const url=new URL(room.joinUrl);
 fill($('#how-to-join'),room.lan?'扫码加入本次课堂':'本机预演');
 fill($('#join-note'),room.lan?'请先连接相同网络。切题可留在原页。':'在新标签中扮演一名学生。当前未开放手机接入。');
 copy.hidden=!room.lan;qr.hidden=!room.lan;
 if(room.lan&&room.joinUrl!==lastQR){
  lastQR=room.joinUrl;qr.hidden=false;qr.src=room.qr;
  qr.onerror=()=>{qr.hidden=true;lastQR='';fill($('#join-note'),'临时码未载入。可复制当次入口。')}
 }
 link.hidden=false;
 link.href=room.previewUrl||url.pathname+url.search+url.hash;
}
function render(next,force=false,remember=false){
 const old=room;
 room=next;
 const t=current(),mark=[online,room.mode,room.phase,room.round,room.turn,room.lab,t.id].join('/');
 const rebuild=force||mark!==changed;
 changed=mark;fillStatus();joinControls();showNow();
 if(rebuild){
  if(room.mode==='site'&&old.turn!==room.turn)changePlace(String(room.href||'').replace(/^\//,''));
  if(room.item&&(old.item?.id!==room.item.id||remember)){shareChoice=false;setTopics(t.sec,t.id)}
  const stay=actionBox.contains(document.activeElement);panel(t);
  if(stay)actionBox.querySelector('button,a')?.focus({preventScroll:true})
 }
 enable();
}
async function confirmReset(action,extra={}){
 if(!(hasRound()||isShared())&&action!=='share')return true;
 const box=$('#room-confirm');
 const warning=(action==='close'?'结束后课堂入口将失效。':action==='share'?'学生页会切换到共享资源。':'将切换到新题目。')+(hasRound()?' 本题计数会被清空。':'');
 fill($('#confirm-label'),action==='close'?'结束本题吗？':action==='share'?'开始共享吗？':'重新出题吗？');
 const target=action!=='share'?'':extra.mode==='site'?'将开放全站及解析，学生入口为“'+byPlace.get(extra.entry)+'”。':'仅开放实验 '+extra.lab+'。';
 fill($('#risk'),target+(!online?'操作后本题举手数会清空。':warning)+(hasRound()?' 需要保留汇总时，请先收卷并导出。':''));
 fill($('#go-ahead'),action==='close'?'结束并清空':action==='share'?'确认共享':'重新出题');
 box.returnValue='';openModal(box);
 return await new Promise(resolve=>box.addEventListener('close',()=>resolve(box.returnValue==='ok'),{once:true}))
}
function manual(act,id){
 let next=room;
 switch(act){
  case 'close':case 'select':next=blank(byId(id)||current());break;
  case 'start':next.phase='open';break;
  case 'lock':next.phase='locked';break;
  case 'revote':next.phase='open';next.round=2;break;
  case 'publish':next.phase='published';break;
  case 'reveal':next.phase='revealed';break
 }
 render(next,true,true)
}
async function execute(action,extra={}){
 if(pending)return;
 if(['close','select','share'].includes(action)&&!await confirmReset(action,extra))return;
 hostMessage('');
 const itemId=action==='close'?current().id:pick.value;
 const payload={action,...extra};
 if(action==='select'||action==='start'&&room.mode==='closed')payload.id=itemId;
 if(!online){manual(action,itemId);return}
 if(room.turn)payload.turn=room.turn;
 await fetchRoom(payload)
}
function schedule(){
 clearTimeout(timer);if(!document.hidden&&online&&!pending)timer=setTimeout(()=>fetchRoom(),room.mode==='closed'?5000:errors?4100:1800)
}
async function fetchRoom(payload,initial=false){
 if(!localHost||pending)return;
 const n=++stamp;clearTimeout(timer);
 if(payload||initial){pending=true;enable()}
 try{
  const res=await request('/api/teacher',{'X-QM-Teacher':'1'},payload);
  if(stamp!==n)return;
  pending=false;online=true;errors=0;
  if(payload||initial||error.dataset.wire)hostMessage('');delete error.dataset.wire;
  if(initial&&res.item&&res.item.id!==q.id)hostMessage('已恢复正在进行的课堂。要改题，请在上方另选。');
  render(res,Boolean(payload)||initial,Boolean(payload)||initial);
 }catch(err){
  if(stamp!==n)return;
  pending=false;errors++;
  if(initial){online=false;render(blank(q),true);hostMessage('未发现课堂服务，当前可用举手计数。')}
  else{if(!err.status)error.dataset.wire='1';hostMessage(err.message||'未能完成操作。')}
 }finally{if(stamp===n){enable();schedule()}}
}
function exportCounts(){
 if(!hasRound()||room.phase==='open')return;
 const item=room.item,rows=[['计数方式','题号','题目','轮次','总票数','选项','文字','票数','占比（%）']];
 room.rounds.slice(0,room.round).forEach((r,j)=>r.counts.forEach((n,i)=>{
  rows.push([online?(room.lan?'同网投票':'本机预演'):'举手计数',item.id,item.prompt,j+1,r.n,abc(i),item.choices[i],n,r.n?(n*100/r.n).toFixed(2):''])
 }));
 saveCsv('QM-'+item.id+'-课堂-'+room.round+'轮.csv',rows)
}
pickSec.addEventListener('change',()=>{setTopics(pickSec.value);selectWhenFree()});
pick.addEventListener('change',selectWhenFree);
function selectWhenFree(){
 if(!online&&room.phase==='ready'){shareChoice=false;render(blank(byId(pick.value)),true);return}
 if(online&&room.mode==='closed'){render(room,true);a('prepare').disabled=true;return}
 enable()
}
a('give-lab').addEventListener('click',()=>execute('share',{mode:'lab',lab:pickLab.value}));
a('give-all').addEventListener('click',()=>execute('share',{mode:'site',entry:where.value}));
a('finish').addEventListener('click',()=>execute('close'));
a('prepare').addEventListener('click',()=>execute('select'));
a('csv').addEventListener('click',exportCounts);
a('copy-join').addEventListener('click',()=>{if(online&&room.lan&&room.joinUrl)copy(room.joinUrl,'已复制当次课堂入口，结束后失效')});
pickLab.addEventListener('change',()=>shareChoice=true);
setTopics(q.sec,q.id);render(room,true);
if(param('lab')&&[...pickLab.options].some(o=>o.value===param('lab'))){shareChoice=true;pickLab.value=param('lab')}
focusMode(zone,a('project'));
window.addEventListener('pagehide',()=>{clearTimeout(timer);stamp++;pending=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else if(online)fetchRoom()});
window.addEventListener('pageshow',ev=>{if(ev.persisted&&online)fetchRoom()});
if(param('talk')==='1')QMTalk.start(q.sec);if(localHost)fetchRoom(undefined,true);
})();

