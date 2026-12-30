(function(){
'use strict';
const {el,$,all,openModal,closeModal,put,json}=Classroom;
const box=$('#dt'),q=id=>$('#dt-'+id,box),lib=QMDiscussionArt,bySec=new Map(json('dt-bank').map(t=>[t.sec,t]));
const putIn=(id,value)=>{q(id).textContent=value},steps=all('button[data-step]',box);
const plot=q('plate'),words=q('words'),clock=q('timer'),next=q('go'),travel=q('travel');
const printed=el('div',{id:'dt-sheets','aria-hidden':true});
document.body.append(printed);
let item=null,step=0,test=0,total=30,timer=0,stop=0,seconds=30,address='';
const stages=[['先写一句',30,'交换理由'],['换位说一遍',60,'看证据'],['再加一条证据',60,'再判断'],['重写你的判断',30,'回到课堂']];
const time=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function pause(){
 if(timer)clearInterval(timer);timer=0;
 putIn('switch',!seconds?'重计':seconds===total?'计时':'继续');
 clock.classList.toggle('done',seconds===0);clock.setAttribute('aria-pressed','false')
}
function update(){
 seconds=Math.max(0,Math.ceil((stop-Date.now())/1000));
 putIn('secs',time(seconds));if(!seconds)pause()
}
clock.addEventListener('click',()=>{
 if(timer){update();pause();return}
 if(!seconds)seconds=total;
 stop=Date.now()+seconds*1000;putIn('switch','暂停');clock.classList.remove('done');
 clock.setAttribute('aria-pressed','true');timer=setInterval(update,240);update()
});
function stageClock(){
 seconds=total=stages[step][1];pause();putIn('secs',time(total))
}
function paint(mode,standalone=false){
 test=mode;
 const open=step>=2,wall=item.sec==='5.2'&&open;
 if(wall&&!standalone)travel.value=mode?500:1;
 const current=+travel.value;
 const pic=lib.visual(item.sec,open?mode:-1,wall?current:undefined);
 plot.innerHTML=pic.svg;
 q('alternatives').hidden=!open;q('clock').hidden=!wall;
 for(const k of [0,1]){
   putIn('case'+k,item.tests[k][0]);
   q('case'+k).setAttribute('aria-pressed',String(wall?current===(k?500:1):mode===k))
 }
 putIn('time',current+' s');
 let message=step===0?'先独立写在纸上。想好再和同桌交换。':step===1?'可以把纸交给同桌代读。两人意见一致时，也要替另一种看法给出理由。':item.tests[mode][1];
 if(wall&&![1,500].includes(current))message='初速仍在 0.098 至 0.102 m/s。图中按初速等距抽样，浅色带是全部可能位置，不表示量子概率密度。';
 putIn('caption',message)
}
function para(s,cls=''){return el('p',{cls,text:s})}
function duo(role,value){return el('div',{cls:'dt-role'},el('b',{text:role}),para(value))}
function sourceLink(href,caption){return el('a',{href,text:caption+' ↗',target:'_blank',rel:'noopener noreferrer'})}
function source(){
 const refs=el('div',{cls:'dt-source'});
 const k=item.sec;
 if(k==='5.2'){
  refs.append(para('历史引题。爱因斯坦谈单个系统的描述，玻恩谈初值精度与预报。数字为课堂另设，两种立场由学生自己论证。'),
   sourceLink('https://arxiv.org/pdf/1107.3701#page=5','爱因斯坦 · 1953 年文章英译'),
   sourceLink('https://www.nobelprize.org/uploads/2018/06/born-lecture.pdf#page=9','玻恩 · 1954 年演讲'))
 }
 if(k==='6.3')refs.append(sourceLink('https://doi.org/10.1088/1367-2630/15/3/033018','Bach 等 · 2013 年图 3'));
 return refs
}
function showPage(n){
 const keep=n>=2&&step>=2;step=n;stageClock();putIn('step',(step+1)+' / 4　'+stages[step][0]);
 for(let [j,k] of steps.entries())if(n===j)k.setAttribute('aria-current','step');else k.removeAttribute('aria-current');
 $('span',next).textContent=stages[step][2];words.replaceChildren();
 if(n===0)words.append(para('我现在认为……','dt-sentence'),para('写出你用到的一条条件。还不能判断时，写出你希望补测的量。'));
 if(n===1)words.append(duo('甲',item.a),duo('乙',item.b),para('读完后交换任务。先复述同桌的理由，再补充自己的依据。','dt-quiet'));
 if(n===2)words.append(para('先猜改动后的结果，再切换图下的两个条件。'),para(item.after,'dt-callout'),
  item.sec==='5.2'?para('小球与墙完全弹性碰撞。动一动时刻滑杆，观察初速范围怎样影响位置范围。','dt-quiet'):para('请指出一项随条件改变的量和一项保持不变的量。','dt-quiet'));
 if(n===3){
  words.append(para(item.close),para('把原来的一句话改得更准确，补上一个条件或一项仍无法确定的信息。','dt-callout'));const transition={'3.1':'G1 用 18 meV 与 300 K，得到的高能级占比接近 60%。','5.1':'X10 改用 1,000 次。比较两支的比例，别照搬总数。','7.4':'L1 按腔参数计算。先读完整往返的实际比值，再取八次方。'}[item.sec];if(transition)words.append(para(transition,'dt-quiet'));
  if(item.sec==='5.2'||item.sec==='6.3')words.append(source());
  words.append(el('div',{cls:'dt-open-lab'},sourceLink(item.labEntry,'延伸实验 '+item.lab),sourceLink('topics/'+item.id+'.html','随堂题 '+item.id)))
 }
 paint(keep?test:0,keep);
 q('read').scrollTop=0;box.scrollTop=0;
}
function sheets(){
 printed.replaceChildren();
 for(let i of [0,1]){
  const w=el('section',{cls:'dt-sheet'});
  w.append(el('header',{},el('strong',{text:'江老师量子力学　·　'+item.sec+' '+item.name}),el('b',{text:'同桌讨论　'+(i?'乙':'甲')})),
  el('h1',{text:item.title}),para(item.intro),
  el('h2',{text:'先写一句判断，标明一个条件。'}),el('div',{cls:'dt-line'}),
  el('h2',{text:'你的任务'}),para(i?item.b:item.a),
  el('h2',{text:'听完同桌的理由，再写一条新证据或仍需补测的量。'}),el('div',{cls:'dt-line'}),
  el('footer',{text:'先写 30 秒　／　换位 60 秒　／　看证据 60 秒　／　再判断 30 秒　　　　站内题号 '+item.id}));
  printed.append(w)
 }
}
function start(sec){
 const x=bySec.get(sec);if(!x||box.open)return;
 item=x;test=0;address=location.href;
 putIn('title',item.title);putIn('intro',item.intro);putIn('topic',sec+'　'+item.name);
 box.dataset.sec=sec;showPage(0);sheets();
 openModal(box);document.body.classList.add('dt-open');q('title').focus({preventScroll:true});box.scrollTop=0
}
travel.oninput=()=>paint(+travel.value===500?1:0,true);
for(let k of [0,1])q('case'+k).onclick=()=>paint(k);
steps.forEach((btn,n)=>btn.onclick=()=>{if(n!==step)showPage(n)});
q('exit').onclick=()=>closeModal(box);
q('print').onclick=()=>{if(timer){update();pause()}window.print()};
next.addEventListener('click',()=>step===3?closeModal(box):showPage(step+1));
box.addEventListener('close',()=>{
 pause();document.body.classList.remove('dt-open');printed.replaceChildren();
 if(address&&new URL(address).searchParams.has('talk'))put('talk',null);
 plot.replaceChildren()
});
box.addEventListener('keydown',e=>{
 if(e.target===travel||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  const n=step+(e.key==='ArrowLeft'?-1:1);e.preventDefault();if(n>=0&&n<4)showPage(n)
 }
});
window.addEventListener('pagehide',pause);
window.QMTalk={start,bySec}
})();

