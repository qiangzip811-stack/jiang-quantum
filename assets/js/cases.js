(function(root){
'use strict';
const h=6.62607015e-34,c=299792458,e=1.602176634e-19,m=9.1093837139e-31,k=1.380649e-23;
const kappa=Math.sqrt(2*m*4*e)/(h/(2*Math.PI))*1e-9;
const tools={
 orbit(x){const p=(1+x)/(1-x);return [p,p*p]},
 pressure(x,b){return [b*1e25*k*x/1000,1.5*k*x/e*1000]},
 resonator(x,b){return [100*Math.sqrt(b/x),x/b]},
 elasticity(x,b){const K=2*e*(x*1e9)**2;return [K*.2/b,K]},
 membrane(x){return [340/x,340]},
 radiometer(x){const peak=2897.771955/x;return [peak,c/1e6/peak]},
 photo(x,b){const E=h*c/(x*1e-9),K=E/e-2.2;return [K>0?K:null,K>0?.1*e*b*1e3/E:0]},
 diffraction(x){
  const E=e*x*1e3,lambda=h/Math.sqrt(2*m*E*(1+E/(2*m*c*c)))*1e12;
  const d=g=>270*Math.tan(2*Math.asin(lambda/(2*g)));return [d(123),lambda,d(213)]
 },
 slits(x,b){const term=b*Math.cos(x*Math.PI/180);return [1+term,term]},
 probe(x){return [1000*Math.log(x)/(2*kappa),50*x]},
 laser(x){const r=Math.exp(-.10*e/(k*x));return [r,100*r/(1+r)]},
 chip(x,b){const u=Math.max(0,x-.60),v=Math.min(b,u);return [2*(u*v-.5*v*v),u]},
 lithography(x,b){const count=10*b*(x*1e-9)**2/(h*c/13.5e-9);return [100/Math.sqrt(count),count]},
 memory(x,b){return [x*b,100*x,(100+b)*x]}
};
if(typeof module==='object'&&module.exports)module.exports=tools;else root.QMCaseTools=tools;
})(typeof window==='undefined'?null:window);

