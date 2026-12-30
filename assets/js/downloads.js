(function(){
'use strict';
if(location.protocol!=='file:')return;
const {all,el,toast,loadScript,saveFile,copy,openModal,closeModal}=Classroom;
const relative=a=>decodeURIComponent(a.getAttribute('href').replace(/^(\.\.\/|\.\/)+/,'').split(/[?#]/)[0]);
function locate(a,file){
 const original=el('a',{href:a.href,target:'_blank',rel:'noopener',cls:'btn main',text:'另开原文件'});
 const share=el('button',{type:'button',cls:'btn border',text:'复制包内位置',onclick:()=>copy(file,'已复制相对位置')});
 const close=el('button',{type:'button',cls:'btn plain',text:'关闭',onclick:()=>closeModal(sheet)});
 const sheet=el('dialog',{cls:'local-path','aria-label':'本地文件位置'},
  el('h2',{text:'这份文件已在课程包内'}),
  el('p',{text:'从 index.html 所在的文件夹出发，按下面的相对位置查找。也可以打开原文件，使用浏览器的“另存为”。'}),
  el('code',{text:file}),el('div',{cls:'inline-actions'},original,share,close));
 document.body.append(sheet);
 sheet.addEventListener('close',()=>sheet.remove(),{once:true});
 sheet.addEventListener('click',e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal(sheet)}});
 openModal(sheet)
}
for(let a of all('a[download]')){
 const file=relative(a),video=file.endsWith('.mp4');
 if(video){
  a.title='查看包内位置或另开原片';
  const text=Array.from(a.childNodes).find(x=>x.nodeType===3&&x.nodeValue.includes('MP4'));
  if(text)text.nodeValue=text.nodeValue.replace('MP4','MP4 位置');
  a.removeAttribute('download')
 }
 a.addEventListener('click',async e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  if(video){locate(a,file);return}
  if(a.getAttribute('aria-busy')==='true')return;
  a.setAttribute('aria-busy','true');
  try{
   const group=file.endsWith('.srt')?'subtitles':/^print\/(?:questions\.pdf|ask-[1-3]\.jpg)$/.test(file)?'postcards':'handouts';
   await loadScript('assets/js/cache-'+group+'.js');
   const chunk=window.QMLFiles?.[group]?.[file];
   if(!chunk)throw Error('missing');
   const binary=atob(chunk),bytes=new Uint8Array(binary.length);
   for(let j=0;j<binary.length;j++)bytes[j]=binary.charCodeAt(j);
   const proposed=a.getAttribute('download')||file.split('/').at(-1);
   const stem=proposed.replace(/[\\/:*?"<>|？]/g,'');
   saveFile(stem,bytes,'application/octet-stream');
  }catch{locate(a,file)}
  finally{a.removeAttribute('aria-busy')}
 })
}
})();
