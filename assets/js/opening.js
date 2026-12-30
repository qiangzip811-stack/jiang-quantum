(function(){
'use strict';
const {root,$,el,put,param}=Classroom,d=QM.opening;
const layer=$('#opening'),host=$('[data-opening]'),g=layer.getContext('2d'),nav=$('#opening-control'),out=$('#opening-result'),link=$('#opener-lab');
const n=Number(host.dataset.opening),page=d.settings[n];
const selected=/^[012]$/.test(param('try')||'')?Number(param('try')):page.default;
let active=selected,raf=0,stamp=0,prior=-100;
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const buttons=page.keys.map((a,i)=>el('button',{type:'button',text:a,'aria-pressed':String(i===active),onclick:()=>choose(i)}));
nav.setAttribute('role','group');nav.setAttribute('aria-label',page.name);nav.append(...buttons);
$('#opening-note').textContent=page.note;
function draw(i,j,t){
 g.save();g.setTransform(layer.width/960,0,0,layer.height/432,0,0);
 const value=d.draw(g,n,i,j,t);
 g.restore();
 if(t>=1){
  out.textContent=value.report;
  layer.setAttribute('aria-label',page.name+'，'+page.keys[j]+'。'+value.report.replace(/\s+/g,' ')+'。'+page.note);
 }
}
function toLab(i){
 link.href=root+'labs/'+page.lab+'.html?opening='+i;
 link.setAttribute('aria-label','按当前条件接着做实验 '+page.lab)
}
function choose(i){
 if(raf)cancelAnimationFrame(raf);
 const old=active;active=i;stamp=performance.now();prior=-100;
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
 toLab(i);put('try',i);
 const span=[0,1430,1540,2200,1050,870,1520,750][n];
 if(reduce.matches){draw(i,i,1);return}
 const animate=now=>{
  raf=0;let time=Math.min(1,Math.max(0,(now-stamp)/span));
  if(time===1||now-prior>=31){prior=now;draw(old,i,time)}
  if(time<1&&!document.hidden)raf=requestAnimationFrame(animate);
 };
 raf=requestAnimationFrame(animate);
}
function finish(){
 if(raf){cancelAnimationFrame(raf);raf=0}draw(active,active,1)
}
let before=0;
function resize(){
 const width=host.getBoundingClientRect().width;
 const pw=Math.min(1920,Math.max(960,Math.round(width*Math.min(2,devicePixelRatio||1))));
 if(pw===before)return;
 layer.width=pw;layer.height=Math.round(pw*432/960);before=pw;finish()
}
resize();toLab(active);$('.opening-art').hidden=true;layer.hidden=false;
window.addEventListener('resize',resize,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
window.addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);QM.cache.clear()});
})();
