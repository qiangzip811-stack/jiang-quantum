window.QMClassStarts={"3.1.2":["G1",3],"4.2.4":["P3",0],"4.2.7":["P1",6],"5.2.6":["X7",4],"5.2.9":["X2",3],"5.4.3":["X9",2],"6.3.1":["F4",0],"7.2.1":["C1",3],"7.3.2":["N5",1],"7.4.4":["L4",3],"4.3.3":["R6",1],"5.3.2":["F2",3],"6.1.3":["H3",4],"6.1.4":["H3",3],"6.4.1":["A2",1],"7.3.1":["N1",4],"7.4.5":["L1",3],"7.5.2":["T2",3],"7.5.3":["T1",3],"7.6.3":["V1",3],"7.6.4":["V3",1],"7.6.5":["V2",1]};
(function(){
'use strict';
const $=s=>document.querySelector(s);
function e(tag,cls,text){
 const item=document.createElement(tag);if(cls)item.className=cls;
 if(text!==undefined)item.textContent=String(text);return item
}
const abc=i=>String.fromCharCode(i+65);
function fill(element,txt){if(element.textContent!==txt)element.textContent=txt}
const roundName=s=>s.round===2?'第二轮':'第一轮';
const phaseName={open:'独立选择',locked:'已收卷',published:'分布已公布',revealed:'解析',ready:'准备',closed:'待开始',shared:'资源共享'};
function addBreakdown(state,chart,solution){
 chart.replaceChildren();solution.hidden=true;
 if(!['published','revealed'].includes(state.phase))return;
 const item=state.item;
 for(const [idx,result] of state.rounds.slice(0,state.round).entries()){
   let box=e('section','result-round');box.append(e('h3','',(!idx?'第一轮':'第二轮')+'　'+result.n+' 票'));
   if(!result.n){box.append(e('p','empty-count','这一轮没有收到票。'));chart.append(box);continue}
   result.counts.forEach((n,i)=>{
    const p=100*n/result.n,row=e('div','result-row');
    row.append(e('span','letter',abc(i)));
    const track=e('div','bar-track'),bar=e('div','bar-ink');
    bar.style.width=p+'%';track.append(bar);
    row.append(track,e('span','result-value',n+' 票 · '+Number(p.toFixed(1))+'%'));box.append(row)
   });chart.append(box)
 }
 if(state.round>1)chart.append(e('p','small','各轮占比以本轮总票数为分母。汇总数据无法判断个人是否改选。'));
 if(state.phase==='revealed'){
   solution.hidden=false;solution.replaceChildren(e('strong','',abc(item.answer)+'　'+item.choices[item.answer]),e('p','',item.why));
 }
}
async function request(url,headers,post){
 const ctl=new AbortController(),limit=setTimeout(()=>ctl.abort(),6500);
 try{
  const r=await fetch(url,{method:post?'POST':'GET',headers:post?{...headers,'Content-Type':'application/json'}:headers,cache:'no-store',credentials:'same-origin',mode:'same-origin',redirect:'error',body:post?JSON.stringify(post):undefined,signal:ctl.signal});
  if(!r.headers.get('Content-Type')?.includes('application/json'))throw new Error('当前地址没有开启课堂服务。');
  const obj=await r.json();
  if(!r.ok||!obj.ok)throw Object.assign(new Error(obj.error||'课堂暂时不可用。'),{status:r.status,code:obj.code});
  return obj;
 }catch(err){
  if(err.name==='AbortError'||err instanceof TypeError)throw new Error('暂时连不上主持电脑，请检查网络。');
  throw err;
 }finally{clearTimeout(limit)}
}
const pathFor=(href,mode)=>{
 if(mode==='site')return /^\/(?:(?:chapters|sections|topics|videos|boards|cases|history)\/)?[a-zA-Z0-9_.-]{1,52}\.html(?:#(?:p(?:0[1-9]|1[01])|impact|elastic|red|section|phase|vibration|questions))?$/.test(href)?href:'';
 return /^\/labs\/[A-Z]\d{1,3}\.html$/.test(href)?href+'?guest=1':'';
};
window.QMDiscussion={e,abc,fill,phaseName,roundName,addBreakdown,request,pathFor};
if(document.documentElement.dataset.kind!=='join')return;
const status=$('#connect-status'),task=$('#guest-task'),choice=$('#your-choice'),error=$('#join-error'),opts=$('#options'),link=$('#take-action'),retry=$('#retry');
let key=new URLSearchParams(location.hash.slice(1)).get('k')||'',last=null,active=false,voting=false,stopped=false,timer=0,generation=0,failures=0;
function showError(msg,hard=false){
 error.textContent=msg;error.hidden=!msg;retry.hidden=!msg||hard;
 if(hard)task.hidden=true;
}
function render(s){
 const poll=s.mode==='poll',open=s.phase==='open',item=s.item;
 const rebuild=!last||last.turn!==s.turn||last.phase!==s.phase||last.item?.id!==item?.id;
 if(s.mode==='closed'){expired();return}
 active=true;last=s;task.hidden=false;showError('');
 fill(status,poll?roundName(s)+' · '+phaseName[s.phase]:'已连接 · '+(s.mode==='lab'?'实验共享':'全站共享'));
 fill($('#round'),poll?item.id+'　'+item.tag:s.mode==='site'?'老师选的起点 · 全站已开放':'现在可以打开');
 fill($('#prompt'),poll?item.prompt:s.mode==='lab'?'一起做实验 '+s.lab:(s.title||'江老师量子力学 · 七章课程'));
 if(rebuild){
  opts.replaceChildren();
  if(poll)for(const [i,text] of item.choices.entries()){
    const b=e('button','vote-opt');b.type='button';
    b.append(e('span','ballot-letter',abc(i)),e('span','choice-label',text));
    b.addEventListener('click',()=>vote(i));opts.append(b)
  }
  addBreakdown(s,$('#chart'),$('#solution'))
 }
 for(let i=0;i<opts.children.length;i++){
  const b=opts.children[i];
  b.disabled=!open||voting;
  b.setAttribute('aria-pressed',String(s.mine===i));
  b.classList.toggle('right',s.phase==='revealed'&&i===item.answer)
 }
 const picked=Number.isInteger(s.mine);
 fill(choice,!poll?'资源会在新标签中打开。保留本页以继续讨论。':
 s.phase==='ready'?'请先读题，等老师开始。':
 open?picked?'已选 '+abc(s.mine)+'，收卷前可以改选。':'点一项即可提交。':
 (picked?'你选了 '+abc(s.mine)+'。':'本轮未选。')+(s.phase==='locked'?'先说说判断根据，等待下一步。':''));
 let href=pathFor(s.href,s.mode);
 const start=window.QMClassStarts?.[item?.id];
 if(href&&poll&&start&&start[0]===s.lab)href+='&p='+start[1];
 link.hidden=!href;
 if(href){link.href=href;fill(link,s.mode==='site'?(href==='/index.html'?'打开全站':'打开指定页面'):'打开实验 '+s.lab)}
}
function expired(){
 clearTimeout(timer);stopped=true;active=false;last=null;
 fill(status,'本次入口已关闭');showError('请等待老师展示新的课堂码。',true)
}
function schedule(ms=2000){
 clearTimeout(timer);
 if(!document.hidden&&!stopped&&!voting)timer=setTimeout(sync,ms)
}
async function sync(payload){
 const stamp=++generation;
 if(stopped)return;
 try{
  const state=await request(payload?'/api/vote':'/api/room',{'X-QM-Room':key},payload);
  if(stamp!==generation)return;
  failures=0;voting=false;render(state);schedule();
 }catch(err){
  if(stamp!==generation)return;
  if(err.status===410){expired();return}
  if(payload&&err.status===409){voting=false;showError('轮次有变化，正在更新。');return sync()}
  voting=false;active=false;failures++;
  fill(status,'正在重新确认课堂状态…');
  for(const b of opts.children)b.disabled=true;
  showError((payload?'还没有确认这一票。':'')+err.message);
  schedule(Math.min(12000,2100*failures));
 }
}
function vote(i){
 if(!active||voting||last?.phase!=='open'||last.mine===i)return;
 voting=true;clearTimeout(timer);for(const b of opts.children)b.disabled=true;
 fill(choice,'正在提交 '+abc(i)+'…');sync({choice:i,turn:last.turn})
}
retry.addEventListener('click',()=>{clearTimeout(timer);if(!voting&&!stopped)sync()});
document.addEventListener('visibilitychange',()=>{
 clearTimeout(timer);if(!document.hidden&&!stopped&&!voting)sync()
});
window.addEventListener('pagehide',()=>{clearTimeout(timer);generation++;voting=false});
window.addEventListener('pageshow',ev=>{if(ev.persisted&&!stopped)sync()});
window.addEventListener('hashchange',()=>location.reload());
if(!/^https?:$/.test(location.protocol)||!key||key.length>200||!/^[a-zA-Z0-9_\-=]+$/.test(key)){
 stopped=true;fill(status,'请扫描老师展示的课堂码');showError('这张页面要从当次课堂的二维码或临时链接打开。',true)
}else sync();
})();

