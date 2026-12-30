(function(){
'use strict';
const {$,all,param,json,toast,copy,focusMode,put,keys}=Classroom;
const config=json('shot'),zone=$('#watch'),v=$('video',zone),go=$('#begin-film'),pos=$('#position'),b=$('#question-board'),
 current=$('#now'),rate=$('#rate'),opts=$('#autostop'),cues=all('.cue-list .cue'),get=name=>$('[data-act="'+name+'"]');
const duration=config.total,stop=config.stop;
let armed=param('pause')==='1',once=false,lastItem=-1,raf=0,waiting=-1,discuss=false;
function clock(t){const k=Math.floor(Math.max(0,t));return [Math.floor(k/60),k%60].map(n=>String(n).padStart(2,'0')).join(':')}
function voice(){
 $('#has-voice').hidden=v.muted;$('#no-voice').hidden=!v.muted;
 $('#voice-text').textContent=v.muted?'开旁白':'关旁白';
 get('voice').setAttribute('aria-pressed',String(!v.muted));
 get('voice').setAttribute('aria-label',v.muted?'开启普通话旁白':'关闭普通话旁白');
}
function status(){
 const playing=!v.paused&&!v.ended;
 $('#mark-play').hidden=playing;$('#mark-pause').hidden=!playing;
 get('play-film').setAttribute('aria-label',playing?'暂停':v.ended?'重播':'播放');
 go.hidden=playing||v.currentTime>.02&&!v.ended||!$('#movie-error').hidden;
 $('span',go).textContent=v.ended?'再放一次':'开始放映';
 if(playing&&!raf)raf=requestAnimationFrame(loop);
 if(!playing){cancelAnimationFrame(raf);raf=0}
}
function timeSync(seconds){
 let at=seconds??v.currentTime;
 at=Math.max(0,Math.min(at,duration));
 pos.value=String(at);
 pos.style.setProperty('--played',(at/duration*100)+'%');
 const time=clock(at);
 if(current.textContent!==time){current.textContent=time;pos.setAttribute('aria-valuetext',time+' / '+clock(duration))}
 const idx=at>.02?Math.max(0,config.cues.filter(x=>x[0]<=at).length-1):-1;
 if(idx!==lastItem){
  if(lastItem>=0)cues[lastItem].removeAttribute('aria-current');
  if(idx>=0)cues[idx].setAttribute('aria-current','step');
  lastItem=idx;
 }
}
function loop(){
 raf=0;
 if(v.paused||v.ended)return;
 if(armed&&!once&&!v.seeking&&v.currentTime>=stop&&v.currentTime<config.resume+.6){jump();return}
 timeSync();raf=requestAnimationFrame(loop)
}
function hide(){
 b.hidden=true;zone.classList.remove('asking');discuss=false;
}
function seek(t){
 waiting=t;
 if(v.readyState>=1){
  waiting=-1;v.currentTime=Math.min(duration-.04,Math.max(0,t));
 }else if(v.networkState===0||v.readyState===0){
   if(!v.dataset.loading){v.dataset.loading='1';v.load()}
   try{v.currentTime=t}catch{}
 }
 timeSync(t)
}
function set(t){
 hide();once=t>=stop;
 seek(t);status()
}
function jump(){
 once=true;discuss=true;v.pause();seek(stop);
 go.hidden=true;
 b.hidden=false;zone.classList.add('asking');status();
 if(innerWidth<800&&!view.isActive()&&zone.getBoundingClientRect().top<0)zone.scrollIntoView({block:'start'})
}
async function start(){
 if(v.ended||v.currentTime>=duration-.08){set(0);once=false}
 hide();$('#movie-error').hidden=true;
 try{await v.play()}catch(e){if(e.name==='AbortError')return;showError()}
}
function toggle(){v.paused||v.ended?start():v.pause()}
function showError(){$('#movie-error').hidden=false;go.hidden=true}
const view=focusMode(zone,get('expand'));
opts.checked=armed;
opts.addEventListener('change',()=>{
 armed=opts.checked;put('pause',armed?'1':null);
 if(armed&&v.currentTime>=stop){jump()}else if(armed){once=false;toast('会在 '+clock(stop)+' 附近停下来提问。')}
 else{hide();toast('已切换为连续放映。')}
});
v.controls=false;v.muted=true;v.defaultMuted=true;
v.addEventListener('volumechange',voice);
v.addEventListener('play',()=>{hide();status()});
v.addEventListener('playing',status);
v.addEventListener('pause',()=>{status();timeSync()});
v.addEventListener('ended',()=>{once=false;hide();status();timeSync(duration)});
v.addEventListener('loadedmetadata',()=>{
 if(waiting>=0){const n=waiting;waiting=-1;v.currentTime=n}
 v.playbackRate=Number(rate.value);timeSync();status();
});
v.addEventListener('timeupdate',()=>{
 if(v.paused){timeSync();return}
 if(armed&&!once&&!v.seeking&&v.currentTime>=stop&&v.currentTime<config.resume+.6)jump()
});
v.addEventListener('seeked',()=>{timeSync();status()});
v.addEventListener('error',showError);
v.addEventListener('click',toggle);
get('play-film').addEventListener('click',toggle);
get('resume').addEventListener('click',start);
go.addEventListener('click',start);
all('[data-act=jump]').forEach(k=>k.addEventListener('click',jump));
get('voice').addEventListener('click',()=>{v.muted=!v.muted;voice()});
rate.addEventListener('change',()=>{v.playbackRate=Number(rate.value)});
pos.addEventListener('input',()=>set(Number(pos.value)));
cues.forEach((btn,i)=>btn.addEventListener('click',()=>{
 set(config.cues[i][0]+.001);start();
 if(zone.getBoundingClientRect().bottom<innerHeight*.4)zone.scrollIntoView({block:'center'});
}));
get('copytext').addEventListener('click',()=>{
 const body=cues.map((a,i)=>clock(config.cues[i][0])+'　'+$('span',a).textContent).join('\n');
 copy('《'+config.title+'》　'+config.id.toUpperCase()+'\n'+body+'\n\n课中停问　'+$('.watch-question').textContent,'已复制逐句文字和停问','逐句文字')
});
document.addEventListener('keydown',ev=>{
 if(keys(ev)||ev.altKey||ev.ctrlKey||ev.metaKey||ev.defaultPrevented||$('dialog[open]'))return;
 if(ev.code==='Space'){ev.preventDefault();toggle()}
 if(ev.code==='KeyM'){v.muted=!v.muted}
 if(ev.code==='ArrowLeft'||ev.code==='ArrowRight'){ev.preventDefault();set(Math.max(0,Math.min(duration-.1,v.currentTime+(ev.code==='ArrowRight'?3:-3))))}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()});
window.addEventListener('pagehide',()=>v.pause());
voice();timeSync(0);status();
})();
