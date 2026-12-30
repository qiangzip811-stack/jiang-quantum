(function(scope){
'use strict';
const M=(typeof module!=='undefined'&&module.exports)?require('./atom-model.js'):scope.QMAtom;
const {states,axes,amp,radial,xyz}=M;
const TAU=2*Math.PI,INK='#0c2537',BONE='#ecf8f3',font='"Microsoft YaHei","Noto Sans CJK SC","PingFang SC",Arial,sans-serif';
function stroke(g,pts,ink,w=1,dash=[],close=false,fill=''){
 g.save();g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);
 if(close)g.closePath();if(fill){g.fillStyle=fill;g.fill()}g.setLineDash(dash);g.strokeStyle=ink;g.lineWidth=w;if(w)g.stroke();g.restore()
}
function label(g,x,y,t,size=16,color=BONE,align='left',weight=500,it=false){
 g.save();g.font=(it?'italic ':'')+weight+' '+size+'px '+(it?'Georgia,'+font:font);g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(t,x,y);g.restore()
}
function disc(g,x,y,r,c,line='',w=1){
 g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill();if(line){g.lineWidth=w;g.strokeStyle=line;g.stroke()}
}
const cos=Math.cos,sin=Math.sin;
function camera(angle,tilt){
 const phi=angle*Math.PI/180,a=tilt*Math.PI/180;
 const c=cos(phi),s=sin(phi),u=cos(a),v=sin(a);
 return (x,y,z)=>[x*c+y*s,-x*s*v+y*c*v+z*u,x*s*u-y*c*u+z*v]
}
function orbitGrid(g,p,center,s,model,plane,extent){
 const {at,phase}=model,[cx,cy]=center,r=Math.sqrt(Math.max(0,extent*extent-at*at)),M=(x,y)=>{const [a,b]=p(...xyz(plane,x,y,at));return [cx+s*a,cy-s*b]};
 const ring=Array.from({length:129},(_,j)=>M(r*cos(TAU*j/128),r*sin(TAU*j/128)));
 const col=model.view==='layer'?'#b1f9e4ad':'#a3dbff62';
 stroke(g,ring,col,1.35,[],true,'#93e9ff09');
 const lines=[0,-.5,.5];
 for(let u of lines){
   let span=r*Math.sqrt(Math.max(0,1-u*u));const ink=u===0?'#95d7ef77':'#bddbe72b';
   stroke(g,[M(u*r,-span),M(u*r,span)],ink,1,[4,7]);
   stroke(g,[M(-span,r*u),M(span,r*u)],ink,1,[4,7])
 }
}
function drawGizmo(g,project,x,y,S,sz){
 const pos=[['x',project(S,0,0)],['y',project(0,S,0)],['z',project(0,0,S)]];
 pos.sort((a,b)=>a[1][2]-b[1][2]);
 for(let [t,[a,b,d]] of pos){
  const len=Math.hypot(a,b);if(len<S*.17)continue;
  let c=d<-S*.4?'#85adc0':'#def8ff';
  stroke(g,[[x,y],[x+a,y-b]],c,1.6,d<-S*.4?[3,3]:[]);
  disc(g,x+a,y-b,2.35,c);label(g,x+(a/len)*(len+11),y-(b/len)*(len+11),t,sz,c,'center',500,true)
 }
 disc(g,x,y,3,'#adeced')
}
function backdrop(g,w,h){
 const b=g.createRadialGradient(w*.5,h*.48,h*.06,w*.5,h*.49,h*.9);
 b.addColorStop(0,'#0e2838');b.addColorStop(.59,'#081c2c');b.addColorStop(1,'#061523');
 g.fillStyle=b;g.fillRect(0,0,w,h)
}
// A real orthographic projection of probability samples. Spatial kernels
// soften the distant cloud, and sharp unconnected specks keep single trials visible.
function cloud(g,model,data,stats,buffer){
 const W=g.canvas.width,H=g.canvas.height,{key,plane,phase,at,view,start,span,guide}=model,def=states[key];
 const ext=def.extent,scale=(H*.46)/ext,cx=W*.5,cy=H*.49,sz=Math.max(16,H/32,Math.min(33,12*W/(g.canvas.clientWidth||W)));
 const project=camera(model.yaw,model.tilt);
 backdrop(g,W,H);
 const ix=axes[plane][2],thin=stats.thick;
 const dots=buffer?.dots?.length===data.length?buffer.dots:new Float32Array(data.length);
 if(buffer)buffer.dots=dots;
 const h=154,w=Math.round(W*h/H),grid=w*h;
 let pool;
 if(buffer&&buffer.grid?.length===grid*3)pool=buffer.grid;else{pool=new Float32Array(grid*3);if(buffer)buffer.grid=pool}
 pool.fill(0);
 let k=0;
 for(let i=0;i<data.length;i+=5){
  const d=data[i+ix],r=data[i+3];
  if(r>ext||view==='layer'&&Math.abs(d-at)>=thin/2||view==='half'&&d>at||view==='shell'&&(r<start||r>=start+span))continue;
  const [x,y,z]=project(data[i],data[i+1],data[i+2]),sx=cx+x*scale,sy=cy-y*scale;
  const pos=!phase||data[i+4]>0,depth=.5+z/(ext*2),s=pos?0:grid;
  const a=sx*w/W-.5,b=sy*h/H-.5,X=Math.floor(a),Y=Math.floor(b),f=a-X,l=b-Y;
  if(X<1||Y<1||X>=w-2||Y>=h-2)continue;
  const mag=.68+.58*depth;
  let j=s+Y*w+X;
  pool[j]+=mag*(1-f)*(1-l);pool[j+1]+=mag*f*(1-l);
  pool[j+w]+=mag*(1-f)*l;pool[j+w+1]+=mag*f*l;
  dots[k++]=sx;dots[k++]=sy;dots[k++]=pos?1:0;dots[k++]=depth;dots[k++]=r
 }
 const background=buffer?.surface;
 if(background){
  if(background.width!==w||background.height!==h){background.width=w;background.height=h}
  const bg=background.getContext('2d'),im=bg.createImageData(w,h),pixels=im.data;
  for(const off of [0,grid]){
   for(let y=0;y<h;y++)for(let x=2;x<w-2;x++){
    const i=y*w+x,o=i+off;
    pool[grid*2+i]=(pool[o-2]+4*pool[o-1]+6*pool[o]+4*pool[o+1]+pool[o+2])*.0625
   }
   for(let y=2;y<h-2;y++)for(let x=0;x<w;x++){
    const i=y*w+x,o=grid*2+i;
    pool[off+i]=(pool[o-2*w]+4*pool[o-w]+6*pool[o]+4*pool[o+w]+pool[o+2*w])*.0625
   }
  }
  const exposure=view==='layer'?2.4:view==='shell'?1.6:.92;
  for(let i=0,j=0;i<grid;i++,j+=4){
   const a=pool[i]*exposure,b=pool[i+grid]*exposure,s=a+b;
   if(s<.002)continue;
   const t=a/s,lux=(1-Math.exp(-.42*Math.pow(s,.72))),hot=(1-Math.exp(-.028*s));
   pixels[j]=lux*(190-163*t)+68*hot;
   pixels[j+1]=lux*(97+61*t)+64*hot;
   pixels[j+2]=lux*(20+178*t)+75*hot;
   pixels[j+3]=245
  }
  bg.putImageData(im,0,0);g.save();g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;g.drawImage(background,0,0,W,H);g.restore()
 }
 const dotSize=H/415*(view==='layer'?1+2.6*Math.exp(-k/3400):1),base=view==='layer'?.95:view==='shell'?.73:.42;
 g.save();
 for(let bucket=0;bucket<2;bucket++){
  g.fillStyle=bucket?'#b8f7ff':'#ffceb0';
  for(let j=0;j<k;j+=5){
   if(dots[j+2]!==bucket)continue;
   const v=dots[j+3],z=dotSize*(.56+v*.86),q=z*.5;
   g.globalAlpha=Math.min(1,base*(.57+v));
   g.fillRect(dots[j]-q,dots[j+1]-q,z,z)
  }
 }
 g.restore();
 if(guide&&view!=='shell')orbitGrid(g,project,[cx,cy],scale,model,plane,ext);
 if(view==='shell')for(const r of [start,start+span]){
  if(r<=0||r>ext)continue;
  g.save();g.setLineDash([7,7]);disc(g,cx,cy,r*scale,'transparent','#e6eeae8f',1.6);g.restore()
 }
 if(!model.paper)disc(g,cx,cy,4,'#fbfcf9','#173547bd',1.5);
 if(model.guide&&!model.paper&&view!=='shell'){
  const [x,y]=project(...stats.pt);
  disc(g,cx+scale*x,cy-scale*y,6.7,'transparent','#fffabe',1.8)
 }
 if(model.paper)return k/5;drawGizmo(g,project,H*.115,H*.879,H*.062,sz);
 const samples=key==='1s'?1:key.startsWith('2')?2:5,sx=W-H*.06,sy=H*.911;
 stroke(g,[[sx-samples*scale,sy-5],[sx-samples*scale,sy+1],[sx,sy+1],[sx,sy-5]],'#b0d4e4',1.65);
 const mid=sx-samples*scale*.5;
 label(g,mid-sz*.15,sy-sz*.93,samples+' a',sz,'#c3e2ea','center');
 label(g,mid+sz*.67,sy-sz*.68,'0',sz*.64,'#c3e2ea','center');
 return k/5
}



// Signed phase is a property of the real wavefunction. Slice brightness
// depends on the squared modulus only. Gamma compression is display-only.
function section(g,state,cache={}) {
 const W=g.canvas.width,H=g.canvas.height,{key,plane,phase,at,px,py}=state;
 const def=states[key],ext=def.extent,size=Math.min(W,H),s=size*.488/ext;
 const stamp=[key,plane,phase,at,W,H].join('_');
 if(cache.pixels&&cache.stamp===stamp)g.putImageData(cache.pixels,0,0);
 else {
  const frame=g.createImageData(W,H),array=frame.data;
  for(let j=0,q=0;j<H;j++)for(let i=0;i<W;i++,q+=4){
    const x=(i+.5-W*.5)/s,y=(H*.5-j-.5)/s;
    let v=plane==='xy'?amp(key,x,y,at):plane==='xz'?amp(key,x,at,y):amp(key,at,x,y);
    let r=0,b=0,f=0;
    const m=Math.min(1,(v*v)/def.maxVol);
    const t=Math.pow(m,.305),l=t*t,u=l*l;
    if(phase&&v<0){r=9+317*t-71*l;b=35+8*t+160*u;f=25+100*t+100*l}
    else{r=7+12*t+196*u;f=23+221*t;b=37+321*t-110*l}
    array[q]=r;array[q+1]=f;array[q+2]=b;array[q+3]=255
  }
  g.putImageData(frame,0,0);cache.pixels=frame;cache.stamp=stamp
 }
 const X=W/2+px*s,Y=H/2-py*s,zz=Math.max(size/17.7,Math.min(34,12*W/(g.canvas.clientWidth||W)));
 for(let u of [-.5,0,.5]){
    const cx=W/2+u*ext*s,cy=H/2-u*ext*s,c=u===0?'#d2f8ff66':'#d2f8ff22';
    stroke(g,[[cx,H*.05],[cx,H*.95]],c,1,[6,6]);stroke(g,[[W*.05,cy],[W*.95,cy]],c,1,[6,6])
 }
 const ring=(radius,color,weight,dash=[6,6])=>{
   g.save();g.setLineDash(dash);disc(g,W*.5,H*.5,radius*s,'transparent',color,weight);g.restore()
 };
 if(state.view==='shell'){
   for(let u of [state.start,state.start+state.span])if(u>Math.abs(at))ring(Math.sqrt(u*u-at*at),'#f3ec9add',2.5)
 }
 for(const [a,b,t] of [[W*.92,H*.55,plane[0]],[W*.55,H*.078,plane[1]]]){
  g.save();g.shadowColor='#041225';g.shadowBlur=4;label(g,a,b,t,zz+1,'white','center',600,true);g.restore()
 }
 stroke(g,[[W*.05,Y],[W*.95,Y]],'#eff5a075',1.3,[4,7]);
 stroke(g,[[X,H*.05],[X,H*.95]],'#eff5a075',1.3,[4,7]);
 disc(g,X,Y,zz*.38,'transparent','#082434',5);
 disc(g,X,Y,zz*.38,'transparent','#fffba8',2.8);
 disc(g,X,Y,1.7,'#fffba8');
 return s
}
function chart(g,state,batch=null){
 const W=g.canvas.width,H=g.canvas.height,key=state.key,def=states[key],u=def.extent;
 const size=Math.max(H<235?18:20,Math.min(30,13*W/(g.canvas.clientWidth||W)));
 const pad=Math.max(68,size*2.66),last=W-30,y0=H-Math.max(50,size*2.18),y1=Math.max(25,size*.94);
 const maxHeight=radial(key,def.maxR)*1.13;
 const X=q=>pad+(last-pad)*q/u,Y=y=>y0-(y0-y1)*y/maxHeight;
 g.clearRect(0,0,W,H);
 const fill=g.createLinearGradient(0,y0,0,y1);fill.addColorStop(0,'rgba(33,125,121,.13)');fill.addColorStop(1,'rgba(33,125,121,.43)');
 for(let h=0;h<=2;h++){
  const val=.5*h*(key==='1s'?.6:key==='2s'?.2:key==='2pz'?.2:.12);
  stroke(g,[[pad,Y(val)],[last,Y(val)]],h?'#bacacb':'#556e79',h?1:1.5,h?[5,6]:[]);
  label(g,pad-9,Y(val),h?val.toFixed(2):'0',size,'#465968','right')
 }
 const actual=(a,b)=>{
  const pts=[];
  for(let i=0;i<=300;i++){const val=a+(b-a)*i/300;pts.push([X(val),Y(radial(key,val))])}
  return pts
 };
 const curve=actual(0,u);
 stroke(g,[[pad,y0],...curve,[last,y0]],'transparent',0,[],true,fill);
 if(batch){
  const n=key==='1s'?40:key==='2s'?44:key==='2pz'?45:45,counts=new Array(n).fill(0),s=u/n,bar=(last-pad)/n;
  for(let j=3;j<batch.length;j+=5)if(batch[j]<u)counts[Math.floor(batch[j]/s)]++;
  g.fillStyle='#52898e44';
  for(let j=0;j<n;j++){const y=Y(counts[j]/(batch.length/5)/s);g.fillRect(X(s*j),y,bar-.8,y0-y)}
 }
 const a=state.start,b=a+state.span;
 g.fillStyle='#fa9d2938';g.fillRect(X(a),y1,X(b)-X(a),y0-y1);
 stroke(g,[[X(a),y0],...actual(a,b),[X(b),y0]],'#b85a18',1.5,[],true,'#eba251aa');
 stroke(g,curve,'#006461',3.2);
 for(let k of [a,b])stroke(g,[[X(k),y0],[X(k),y1]],'#9e4717',1.65,[5,4]);
 const dx=key==='1s'?1:key==='2s'?2:key==='2pz'?3:3;
 for(let h=0;h<=u;h+=dx){
  stroke(g,[[X(h),y0],[X(h),y0+7]],'#60737c',1.5);
  label(g,X(h),y0+Math.max(24,size*1.06),''+h,size,'#3b515c','center')
 }
 if(key==='2s')disc(g,X(2),Y(0),4.8,'#fffefa','#163948',2);
 const r=def.maxR;
 disc(g,X(r),Y(radial(key,r)),4.4,'#fffefa','#006461',2.8);
 return {left:pad,right:last,top:y1,bottom:y0,extent:u}
}
const api={camera,cloud,section,chart,disc,label,stroke};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.QMAtomArt=api
})(globalThis);
