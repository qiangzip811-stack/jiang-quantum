(function(scope){
'use strict';
const node=typeof module!=='undefined'&&module.exports,arithmetic=node?require('./formula.js'):QMArithmetic;
const view=node?require('./mini-view.js'):QMMiniView;
const escape=s=>s.replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
function standalone(doc,css){
 const v=arithmetic().validate(doc).v;
 const raw=JSON.stringify(v).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; connect-src 'none'; object-src 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer"><title>${escape(v.title)} · 学生模型</title><style>${css}</style></head>
<body class="me-single"><main id="demo"></main><noscript>启用 JavaScript 后可以调整模型参数。</noscript>
<script type="application/json" id="project">${raw}</script>
<script>'use strict';(${view.toString()})(document.getElementById('demo'),JSON.parse(document.getElementById('project').textContent),(${arithmetic.toString()}));</script>
</body></html>`
}
function script(doc){
 const {v,op}=arithmetic().validate(doc);
 const comment=s=>s.replace(/\s+/g,' ').replace(/coding\s*[:=]/gi,'说明 ');
 return `# -*- coding: utf-8 -*-
# 江老师量子力学，学生算例。教材 ${v.sec}。
# ${comment(v.title)}
# 条件　${comment(v.assumption)}
# 来源　${comment(v.source)}
import math


def model(x, a):
    # x 为 ${comment(v.xName)} (${comment(v.xUnit)})，a 为 ${comment(v.aName)} (${comment(v.aUnit)})
    # 返回 ${comment(v.yName)} (${comment(v.yUnit)})
    return ${op.python}


if __name__ == "__main__":
    # 先核对已知点，允许误差是绝对量。
    expected, allowed = ${v.expect}, ${v.tolerance}
    calc = model(${v.testX}, ${v.testA})
    print("核对点", calc, "预计", expected, "绝对误差", abs(calc - expected))
    print("吻合" if abs(calc - expected) <= allowed else "请复查参数、式子和单位")
    # 再改其中一个条件，观察输出是否符合预期。
    selected, a = ${v.x0}, ${v.a0}
    print("读数", selected, a, model(selected, a))
    start, stop = ${v.xMin}, ${v.xMax}
    for i in range(11):
        x = start + (stop - start) * i / 10
        print(f"{x:.8g}, {a:.8g}, {model(x, a):.8g}")
`
}
const tools={standalone,script};
if(node)module.exports=tools;else scope.QMMiniExport=tools
})(globalThis);

