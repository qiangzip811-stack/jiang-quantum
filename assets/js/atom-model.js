(function(scope){
'use strict';
// Unit of length a0, u=r/a0, amplitude in a0^(-3/2). Fixed proton.
const A0=52.9,N=30000,TAU=2*Math.PI,rootPi=Math.sqrt(Math.PI);
const states={
 '1s':{n:1,l:0,html:'1s',name:'1s',extent:4,step:.25,maxR:1,dR:.25,start:.875,tilt:18,yaw:-31,plane:'xz',nodes:[0,0],point:[.0,.0],maxVol:1/Math.PI,
   psi:'e^(−u) / √π',radial:'4u² e^(−2u)',nodal:'处处为正。体密度在原点最高，径向分布的峰却在 u = 1。',ask:'原点的体密度最大，为什么等厚球壳计数的峰不在原点？'},
 '2s':{n:2,l:0,html:'2s',name:'2s',extent:11,step:.5,maxR:3+Math.sqrt(5),dR:.5,start:1.75,tilt:18,yaw:-31,plane:'xz',nodes:[1,0],point:[2,0],maxVol:1/(8*Math.PI),
   psi:'(2−u)e^(−u/2) / (4√(2π))',radial:'u²(2−u)² e^(−u) / 8',nodal:'u = 2 处有球形节点。穿过这张球面时，波函数改变符号。在切面上看到的是它与平面的交线。',ask:'切片上的暗环是一堵圆柱形的墙，还是一个球面？平移切片再看。'},
 '2pz':{n:2,l:1,html:'2p<sub>z</sub>',name:'2p(z)',extent:9,step:.5,maxR:4,dR:.5,start:3.75,tilt:17,yaw:-29,plane:'xz',nodes:[0,1],point:[0,2],maxVol:Math.exp(-2)/(8*Math.PI),
   psi:'Z e^(−u/2) / (4√(2π))',radial:'u⁴ e^(−u) / 24',nodal:'当 Z = 0，整张 xy 平面上波函数为零。沿 z 轴观察时，平面两侧的落点会叠到一起。',ask:'沿 z 轴看，两个叶瓣会重叠。穿过原子核的 xy 截面上也有亮点吗？'},
 '3dz2':{n:3,l:2,html:'3d<sub>z²</sub>',name:'3d(z²)',extent:18,step:1,maxR:9,dR:1,start:8.5,tilt:23,yaw:-34,plane:'xz',nodes:[0,2],point:[5,0],maxVol:(72*Math.exp(-2)/(81*Math.sqrt(6*Math.PI)))**2,
   psi:'(3Z²−u²)e^(−u/3) / (81√(6π))',radial:'(2/3)(2u/3)⁶ e^(−2u/3) / 720',nodal:'3Z² = u² 给出上下两个圆锥面。赤道附近的环形部分和两端符号相反，环本身并非节点。',ask:'腰部亮环与上下两瓣之间，哪些方向的体密度为零？'},
 '3dxy':{n:3,l:2,html:'3d<sub>xy</sub>',name:'3d(xy)',extent:18,step:1,maxR:9,dR:1,start:8.5,tilt:48,yaw:19,plane:'xy',nodes:[0,2],point:[4,4],maxVol:(18*Math.sqrt(2)*Math.exp(-2)/(81*rootPi))**2,
   psi:'√2 X Y e^(−u/3) / (81√π)',radial:'(2/3)(2u/3)⁶ e^(−2u/3) / 720',nodal:'X = 0 或 Y = 0 时体密度为零。两张节点平面把四瓣分开。与 3d(z²) 的角分布不同，径向分布却相同。',ask:'同为 3d，四瓣形和带环的形状差别很大。把所有方向加起来，径向分布会变吗？'}
};
function amp(key,x,y,z){
 const u2=x*x+y*y+z*z,u=Math.sqrt(u2);
 switch(key){
  case'1s':return Math.exp(-u)/rootPi;
  case'2s':return (2-u)*Math.exp(-u/2)/(4*Math.sqrt(2*Math.PI));
  case'2pz':return z*Math.exp(-u/2)/(4*Math.sqrt(2*Math.PI));
  case'3dz2':return (3*z*z-u2)*Math.exp(-u/3)/(81*Math.sqrt(6*Math.PI));
  case'3dxy':return Math.SQRT2*x*y*Math.exp(-u/3)/(81*rootPi)
 }
 throw Error('未定义的定态')
}
function radial(key,u){
 if(u<=0||!Number.isFinite(u))return 0;
 if(key==='1s')return 4*u*u*Math.exp(-2*u);
 if(key==='2s')return u*u*(2-u)**2*Math.exp(-u)/8;
 if(key==='2pz')return u**4*Math.exp(-u)/24;
 if(key==='3dz2'||key==='3dxy'){const a=2*u/3;return (2/3)*a**6*Math.exp(-a)/720}
 throw Error('未定义的径向分布')
}
// Exact complementary distribution. For 2s the cubic terms cancel.
function tail(key,u){
 if(u<=0)return 1;
 if(u===Infinity)return 0;
 if(key==='2s')return Math.exp(-u)*(1+u+u*u/2+u**4/8);
 const k=key==='1s'?2:key==='2pz'?4:6;
 const y=key==='1s'?2*u:key==='2pz'?u:2*u/3;
 let s=1,a=1;for(let i=1;i<=k;i++){a*=y/i;s+=a}return Math.exp(-y)*s
}
function shell(key,a,b){return Math.min(1,Math.max(0,tail(key,a)-tail(key,b)))}
function inverse(key,v){
 if(v<=0)return 0;
 if(v>=1)return Infinity;
 let a=0,b=key==='1s'?24:key.startsWith('2')?50:80;
 for(let j=0;j<29;j++){
  const u=(a+b)*.5;
  if(1-tail(key,u)<v)a=u;else b=u
 }
 return (a+b)*.5
}
function stream(seed){
 let s=seed|0;
 return ()=>{s=(s+0x6D2B79F5)|0;let a=s;a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return ((a^a>>>14)>>>0)/4294967296}
}
function clouds(key,seed=13519,count=N){
 const data=new Float32Array(count*5);
 if(!Object.hasOwn(states,key))throw new Error('定态无效');
 const polar=stream(seed+7919),dist=stream(seed);
 for(let i=0,j=0;i<count;i++,j+=5){
  // Use the same radial random stream for both d examples, so their radius
  // histogram agrees point-for-point, not just in the infinite sample limit.
  const u=inverse(key,dist());let c,s,phi,xx,yy,sign;
  if(key==='3dxy'){
    do{c=polar()*2-1;s=Math.sqrt(1-c*c);phi=TAU*polar();xx=s*Math.cos(phi);yy=s*Math.sin(phi)}while(polar()>=4*xx*xx*yy*yy);
    sign=xx*yy>=0?1:-1
  }else{
    if(key==='3dz2'){
      do{c=polar()*2-1}while(polar()>=.25*(3*c*c-1)**2);
      sign=3*c*c-1>=0?1:-1
    }else if(key==='2pz'){
      c=Math.cbrt(polar()*2-1);sign=c<0?-1:1
    }else{c=polar()*2-1;sign=key==='2s'&&u>2?-1:1}
    phi=TAU*polar();s=Math.sqrt(1-c*c);xx=s*Math.cos(phi);yy=s*Math.sin(phi)
  }
  data[j]=u*xx;data[j+1]=u*yy;data[j+2]=u*c;data[j+3]=u;data[j+4]=sign
 }
 return data
}
const axes={xz:[0,2,1],xy:[0,1,2],yz:[1,2,0]};
function xyz(plane,x,y,h){
 const m=axes[plane],a=[0,0,0];a[m[0]]=x;a[m[1]]=y;a[m[2]]=h;return a
}
function initial(key='2pz'){
 const def=states[key];
 return {key,plane:def.plane,yaw:def.yaw,tilt:def.tilt,start:def.start,span:def.dR,at:0,px:def.point[0],py:def.point[1],seed:13519,phase:true,view:'all',guide:true}
}
function measure(model,data){
 const {key,plane,at,start,span,px,py}=model,{extent}=states[key],offset=axes[plane][2];
 const pt=xyz(plane,px,py,at),radius=Math.hypot(...pt),value=amp(key,...pt),thick=states[key].step;
 const len=data.length/5;
 let around=0,layer=0,front=0,edge=0;
 for(let i=0;i<data.length;i+=5){
  const y=data[i+offset],r=data[i+3];
  if(r>=start&&r<start+span)around++;
  if(r>extent)edge++;
  if(Math.abs(y-at)<thick/2)layer++;
  if(y<=at)front++
 }
 return {around,layer,len,edge,front,theory:shell(key,start,start+span),radius,pt,value,volume:value*value,thick,tail:tail(key,extent)}
}
const api={A0,N,states,axes,amp,radial,tail,shell,inverse,clouds,initial,measure,xyz};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.QMAtom=api;
})(globalThis);

