(function(){
'use strict';
const videos=Array.from(document.querySelectorAll('.promo video'));
for(let v of videos)v.addEventListener('play',()=>{for(const other of videos)if(other!==v&&!other.paused)other.pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(let v of videos)v.pause()})
})();

(function(){
 const {all,$,saveFile,copy}=Classroom;
 for(let block of all('.promo-forum')){
  const parent=block.closest('.reel'),title=$('h3',parent).textContent;
  const prompt=()=>[title,...all('.prompt-text p',block).map(p=>p.textContent)].join('\r\n\r\n');
  $('[data-act="prompt-copy"]',block).onclick=()=>copy(prompt(),'已复制问题与追问','复制讨论题');
  $('[data-act="prompt-save"]',block).onclick=()=>saveFile('讨论题_'+parent.id+'.txt','\ufeff'+prompt()+'\r\n','text/plain;charset=utf-8')
 }
})();
