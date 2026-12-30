(function(){
'use strict';
const {$,all,json,toast,label}=Classroom;
const toggle=$('[data-act=expand-sections]');
if(toggle){
 const folders=all('.toc');
 const sync=()=>{let v=folders.every(f=>f.open);label(toggle,v?'全部收起':'全部展开');toggle.setAttribute('aria-expanded',String(v))};
 toggle.addEventListener('click',()=>{let to=!folders.every(f=>f.open);folders.forEach(f=>f.open=to);sync()});
 for(let f of folders)f.addEventListener('toggle',sync);
 if(location.hash&&document.getElementById(location.hash.slice(1))?.classList.contains('toc'))document.getElementById(location.hash.slice(1)).open=true;
 sync();
}
const form=$('#quiz-form');
if(form){
 const data=json('grading'),choices=all('input[name=pick]',form),hint=$('#pick-hint'),confirm=$('#commit'),retry=$('[data-act=retry]',form),answer=$('#answer'),result=$('#outcome');
 let finished=false;
 const paper=$('#notepaper'),first=$('#before-reason'),last=$('#after-reason'),open=$('[data-act=consult]'),pointer=$('#quiz-pointers'),after=$('#after-box');
 const narrow=matchMedia('(max-width:780px)');
 const arrange=()=>{const slot=$(narrow.matches?'#writing-on-phone':'#writing-on-desktop');if(paper.parentElement!==slot)slot.append(paper)};
 function materials(v){
  all('[data-consult]').forEach(x=>x.hidden=!v);
  open.setAttribute('aria-expanded',String(v));label(open,v?'先收起材料':'先看材料')
 }
 function reveal(yes){
  first.readOnly=yes;after.hidden=!yes;$('#no-spoiler').hidden=yes;
  materials(yes)
 }
 arrange();paper.hidden=false;reveal(false);narrow.addEventListener?.('change',arrange);
 open.addEventListener('click',()=>{
  const use=pointer.hidden;materials(use);
  if(narrow.matches&&use){pointer.tabIndex=-1;pointer.focus({preventScroll:true});pointer.scrollIntoView({block:'start'})}
 });
 $('[data-act=save-reason]').addEventListener('click',()=>{
  if(!finished)return;
  const mine=choices.findIndex(x=>x.checked),lines=['江老师量子力学　'+data.id+'　'+$('h1').textContent,$('.quiz-text').textContent,'',...all('.option').map((q,j)=>String.fromCharCode(65+j)+'　'+$('span',q).textContent),'','我的选择　'+String.fromCharCode(65+mine),first.value.trim()||'未写理由','','核对　'+String.fromCharCode(65+data.answer),$('#answer>p').textContent,'','核对之后',last.value.trim()||'尚未填写','',$('.next-ask p').textContent];
  Classroom.saveFile('QM-'+data.id+'-判断记录.txt','\ufeff'+lines.join('\r\n'),'text/plain;charset=utf-8')
 });
 for(let input of choices)input.addEventListener('change',()=>{
  if(finished)return;
  hint.textContent='已选 '+String.fromCharCode(65+Number(input.value))+'，可再改选';
 });
 form.addEventListener('submit',ev=>{
  ev.preventDefault();if(finished)return;
  const picked=choices.findIndex(x=>x.checked);
  if(picked<0){choices[0].focus();hint.textContent='先选一个判断，再核对依据。';return}
  finished=true;reveal(true);
  const correct=picked===data.answer;
  const key=String.fromCharCode(65+data.answer),mine=String.fromCharCode(65+picked);
  for(let [i,input]of choices.entries()){
   input.disabled=true;
   if(i===data.answer)input.closest('label').classList.add('correct');
   if(i===picked&&!correct)input.closest('label').classList.add('revisit')
  }
  result.textContent=correct?'判断正确　'+key:'你选了 '+mine+'，再看选项 '+key;
  hint.textContent=correct?'选项 '+key+' 与条件相符':'参考答案为 '+key;
  retry.hidden=false;confirm.hidden=true;answer.hidden=false;answer.focus({preventScroll:true});
  if(answer.getBoundingClientRect().bottom>innerHeight-12)answer.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 });
 retry.addEventListener('click',()=>{
  finished=false;reveal(false);if(first.value||last.value)toast('草稿仍在本页，可继续修改。');for(let input of choices){input.disabled=false;input.checked=false;input.closest('label').classList.remove('correct','revisit')}
  retry.hidden=true;confirm.hidden=false;answer.hidden=true;hint.textContent='选择一项后查看依据';choices[0].focus()
 });
}
})();
