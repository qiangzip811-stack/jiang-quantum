(function(scope){
'use strict';
// A deliberately small arithmetic grammar. No JS evaluation, object access,
// assignment, user callbacks, variables other than x, a and numeric constants.
function arithmetic(){
 const functions=Object.freeze({sqrt:Math.sqrt,sin:Math.sin,cos:Math.cos,exp:Math.exp,ln:Math.log,abs:Math.abs});
 const fail=msg=>{throw Error(msg)};
 const acceptable=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e50;
 const check=(v,msg)=>acceptable(v)?v:fail(msg);
 const format=v=>{
  if(v===0||Math.abs(v)<1e-100)return '0';
  const q=Math.abs(v);
  return (q<.0001||q>=1e5)?v.toExponential(4).replace(/\.?0+e/,'e').replace('e+','e'):String(Number(v.toPrecision(5)))
 };
 const fields={
  sec:9,title:36,question:110,formula:120,xName:15,xUnit:12,aName:15,aUnit:12,yName:15,yUnit:12,
  assumption:180,note:200,source:130
 };
 const numeric=['xMin','xMax','x0','aMin','aMax','a0','testX','testA','expect','tolerance'];
 const bounds=(v,lo,hi)=>v>=lo&&v<=hi;
 function parse(formula){
  if(typeof formula!=='string'||!formula.trim()||formula.length>120)fail('公式应为 1 至 120 字符。');
  const code=formula.normalize('NFKC').replace(/[×·⋅]/g,'*').replace(/[−–]/g,'-').replace(/÷/g,'/').replace(/π/g,'pi');
  const tokens=[];let pos=0;
  while(pos<code.length){
   const s=code.slice(pos),m=/^\s+|^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|^[a-zA-Z]+|^[()+\/*^-]/.exec(s);
   if(!m)fail('第 '+(pos+1)+' 个字符无法识别。只输入等号右边的算式，乘法写 *。');
   if(!/^\s+$/.test(m[0]))tokens.push({token:m[0],index:pos});
   pos+=m[0].length;
   if(tokens.length>90)fail('算式太长，请先把常数合并。')
  }
  let p=0,depth=0;
  const curr=()=>tokens[p]?.token,match=k=>curr()===k?(p++,true):false;
  const here=()=>tokens[p]?'第 '+(tokens[p].index+1)+' 个字符':'式末';
  function bracket(){
   if(!match('('))fail(here()+'应有左括号。');
   depth++;if(depth>12)fail('括号嵌套超过 12 层。');
   const a=sum();if(!match(')'))fail(here()+'应有右括号。请检查乘号与括号。');depth--;return a
  }
  function primary(){
   const t=curr();if(t==='(')return bracket();
   if(t===undefined)fail('公式还缺一项。');
   const at=here();p++;
   if(/^[.\d]/.test(t)){
    const v=Number(t);if(!acceptable(v)||v===0&&/[1-9]/.test(t.split(/[eE]/)[0]))fail(at+'的数值超出范围。');
    return {t:'value',v}
   }
   if(t==='x'||t==='a'||t==='pi')return {t};
   if(Object.hasOwn(functions,t))return {t:'function',name:t,left:bracket()};
   fail(at+'的“'+t+'”不在支持的符号中。可用变量 x 和 a。')
  }
  function power(){
   const u=primary();return match('^')?{t:'^',left:u,right:unary()}:u
  }
  function unary(){
   if(match('+'))return unary();
   if(match('-'))return {t:'neg',left:unary()};
   return power()
  }
  function product(){
   let node=unary();
   while(['*','/'].includes(curr())){const t=curr();p++;node={t,left:node,right:unary()}}return node
  }
  function sum(){
   let node=product();
   while(['+','-'].includes(curr())){const t=curr();p++;node={t,left:node,right:product()}}return node
  }
  const tree=sum();
  if(p<tokens.length)fail(here()+'附近多了一项。相乘请写 *，如 2*x。');
  function compute(n,x,a){
   let t=n.t;
   if(t==='x')return x;if(t==='a')return a;if(t==='pi')return Math.PI;if(t==='value')return n.v;
   const l=compute(n.left,x,a);
   if(t==='neg')return -l;
   if(t==='function')return check(functions[n.name](l),'请检查 '+n.name+' 的定义域或数值范围。');
   const r=compute(n.right,x,a);
   if(t==='/'&&r===0)fail('分母为零，请改公式或缩小范围。');
   if(t==='^'&&l===0&&r===0)fail('本练习不约定 0 的零次方。');
   if(t==='^'&&l<0&&!Number.isInteger(r))fail('负数的非整数次方超出本练习的实数范围。');
   return check(t==='+'?l+r:t==='-'?l-r:t==='*'?l*r:t==='/'?l/r:Math.pow(l,r),'中间值超出范围。')
  }
  function python(n){
   const t=n.t;
   if(t==='value'){const s=n.v.toString();return /[.eE]/.test(s)?s:s+'.0'}
   if(t==='pi')return 'math.pi';
   if(t==='x'||t==='a')return t;
   if(t==='function'){
    const name=n.name==='abs'?'abs':n.name==='ln'?'math.log':'math.'+n.name;
    return name+'('+python(n.left)+')'
   }
   if(t==='neg')return '(-'+python(n.left)+')';
   return '('+python(n.left)+' '+(t==='^'?'**':t)+' '+python(n.right)+')'
  }
  return {value:(x,a)=>compute(tree,check(x,'x 超出范围。'),check(a,'a 超出范围。')),python:python(tree)}
 }
 function validate(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.format!=='QM-MiniLab/1')fail('请选择实验编辑页保存的模型 JSON。');
  const allKeys=['format',...Object.keys(fields),...numeric];
  if(Object.keys(raw).length!==allKeys.length||!allKeys.every(k=>Object.hasOwn(raw,k)))fail('模型字段与这一版不匹配。');
  const v={format:raw.format};
  for(const [k,max]of Object.entries(fields)){
   const x=raw[k];
   if(typeof x!=='string'||!x.trim()||x.length>max||/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(x))fail('文字不能为空、包含控制符或超出字数。请检查各项。');
   v[k]=x.trim()
  }
  if(!/^(?:1\.1|2\.1|3\.[12]|4\.[123]|[56]\.[1-4]|7\.[1-6])$/.test(v.sec))fail('请选一个有效教材节号。');
  for(const k of numeric)v[k]=check(raw[k],'数值栏必须是有限实数。');
  for(const [label,p] of [['横轴','x'],['参数','a']]){
   const lo=v[p+'Min'],hi=v[p+'Max'];
   if(!(hi>lo&&hi-lo>1e-10*Math.max(Math.abs(hi),Math.abs(lo))&&Math.abs(hi-lo)>1e-50))fail(label+'范围应从小到大，并留有可读间隔。');
   if(!bounds(v[p+'0'],lo,hi))fail(label+'的起点超出范围。');
   if(!bounds(v['test'+p.toUpperCase()],lo,hi))fail(label+'的核对点超出范围。')
  }
  if(v.tolerance<0)fail('允许的绝对误差应不小于零。');
  const op=parse(v.formula);
  const probe=(x,a)=>{
   try{return op.value(x,a)}
   catch(error){fail('在 x = '+format(x)+'、a = '+format(a)+' 时，'+error.message)}
  };
  let maxY=0;
  for(let j=0;j<=8;j++)for(let i=0;i<=100;i++){
   const x=i===100?v.xMax:v.xMin+(v.xMax-v.xMin)*i/100;
   const a=j===8?v.aMax:v.aMin+(v.aMax-v.aMin)*j/8;
   maxY=Math.max(maxY,Math.abs(probe(x,a)))
  }
  const actual=probe(v.testX,v.testA),delta=Math.abs(actual-v.expect),start=probe(v.x0,v.a0);
  return {v,op,actual,delta,start,ok:delta<=v.tolerance,maxY}
 }
 return {parse,validate,fields,numeric,format}
}
if(typeof module!=='undefined'&&module.exports)module.exports=arithmetic;else scope.QMArithmetic=arithmetic
})(globalThis);

