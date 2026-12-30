(function(){
 const notes=[...document.querySelectorAll('.teach-solution')];
 let open=[];
 window.addEventListener('beforeprint',()=>{open=notes.map(d=>d.open);notes.forEach(d=>d.open=true)});
 window.addEventListener('afterprint',()=>{notes.forEach((d,i)=>d.open=open[i]??d.open);open=[]});
})();

