(function(){
'use strict';
const labs=Object.create(null);
globalThis.QM={labs,cache:new Map(),addLab(l){if(labs[l.code])throw Error(l.code);labs[l.code]=l},
 canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
};
})();
