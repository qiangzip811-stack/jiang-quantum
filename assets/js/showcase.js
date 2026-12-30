(function(){
 const {all,$}=Classroom,links=all('.tour-switch a'),tours=all('.lesson-tour');
 function render(scroll=false){
   const i=Math.max(0,tours.findIndex(d=>d.id===location.hash.slice(1)));
   tours.forEach((v,j)=>{v.hidden=i!==j;if(i===j)links[j].setAttribute('aria-current','true');else links[j].removeAttribute('aria-current')});
   if(scroll){
    const nav=$('.tour-switch');if(nav.getBoundingClientRect().top<0||innerWidth<800)nav.scrollIntoView({block:'start'});
   }
 }
 links.forEach(link=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();
  if(link.hash!==location.hash)history.pushState({},'',link.hash);render(true)
 }));
 window.addEventListener('hashchange',()=>render(true));
 render();
})();

