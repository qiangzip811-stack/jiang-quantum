(function(){
'use strict';
const {all,$,el,openModal}=Classroom;
const articles=all('.folio-sheet'),nav=all('.folio-menu a'),selector=$('#folio-switch'),zoom=$('#folio-zoom');
function show(step){
 let page=articles.find(n=>'#'+n.id===location.hash)||articles[0];
 const hash='#'+page.id;
 articles.forEach(n=>{n.hidden=n!==page});
 nav.forEach(link=>{if(link.hash===hash)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
 selector.value=hash;document.title=$('h2',page).textContent+' · 随书实验';
 if(step){
  page.focus({preventScroll:true});
  const left=$('.folio-grid').getBoundingClientRect();
  if(left.top<-30||page.getBoundingClientRect().top>innerHeight*.58)$('.folio-grid').scrollIntoView({block:'start'})
 }
}
window.addEventListener('hashchange',()=>show(true));
selector.addEventListener('change',()=>{location.hash=selector.value});
show(false);
if(location.hash)window.addEventListener('load',()=>requestAnimationFrame(()=>{const r=$('.folio-grid').getBoundingClientRect();if(scrollY>0&&r.top<0)window.scrollTo(0,Math.max(0,scrollY+r.top-24))}),{once:true});
all('[data-fig]').forEach(b=>b.onclick=()=>{
 const pic=$('img',b);$('.fz-box').replaceChildren(el('img',{src:pic.src,alt:pic.alt}));
 $('#fz-title').textContent='书'+b.dataset.fig+'　'+$('h2',b.closest('article')).textContent;
 $('#fz-caption').textContent=pic.alt;
 openModal(zoom);$('.fz-box').scrollLeft=0
})
})();
