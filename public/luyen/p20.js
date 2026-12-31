(function(){
var SRC={"1": "_blob/62ef31e82b8571b28315b71f9b0323df.js", "2": "_blob/84637fe8e05d52cc8eaaf65a1f62a4da.js", "3": "_blob/93390cec1aa80eebb5d9f8d75a4b1de1.js", "4": "_blob/ccb842c779783e3a5e9b7ab04455bcda.js", "5": "_blob/a8837426038e78fdc603e606137c383e.js", "6": "_blob/a59be9fdad4f3ab5ed87574815ab2651.js"},D={},st={},P={};
window.GTD=function(o){for(var k in o)D[k]=o[k]};
function load(lv,cb){if(!SRC[lv]){return}if(st[lv]===2){cb&&cb();return}(P[lv]=P[lv]||[]).push(cb);if(st[lv])return;st[lv]=1;
var s=document.createElement("script");s.src=SRC[lv];s.onload=function(){st[lv]=2;P[lv].forEach(function(f){f&&f()});P[lv]=[]};s.onerror=function(){st[lv]=0;s.remove()};document.head.appendChild(s)}
function esc(x){return String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function zh(x){return esc(x).replace(/[\u4e00-\u9fff][\u4e00-\u9fff，、。？！“”《》…]*/g,function(m){return'<span lang="zh">'+m+"</span>"})}
function patch(d,lv,id){var g=D[lv+"-"+id];if(!g||!d||!d.T||d._gt)return;d._gt=1;if(!Object.keys(d.T).length)for(var n in g.t)d.T[n]=[esc(g.t[n][0]),esc(g.t[n][1])]}
var FX={"6-7":{o:{15:[2,"大部分志愿者是学生"],17:[3,"一部分人有创业经历"]}},"6-9":{k:{39:"C"}}};
function fix(d,lv,id){if(!d||!d.P||d._fx||+lv!==6)return;d._fx=1;var f=FX[lv+"-"+id]||{};
d.P.forEach(function(p){if(p.s!=="L")return;p.q.forEach(function(q){if(!q.o)return;q.o.forEach(function(o,i){if(Array.isArray(o)&&typeof o[1]==="string"){o[1]=o[1].replace(/([\u4e00-\u9fff])\s+\d$/,"$1");var r=f.o&&f.o[q.n];if(r&&r[0]===i)o[1]=r[1]}})})});
for(var n in f.k||{})if(d.K)d.K[n]=f.k[n]}
var oSel=window.exSel;window.exSel=function(lv,id){fixAll(lv,id);var d=oSel(lv,id);patch(d,lv,id);return d};
function fixAll(lv,id){try{var d=(lv===6?EXD6:null);if(d)fix(d[id],lv,id)}catch(e){}}
function auto(p,q,n){var t=window.EXT&&EXT[n],key=EXK[n],v=t&&t[1]?String(t[1]).replace(/<[^>]+>/g,"").trim():"",e=D[EX.lv+"-"+EX.id];
var w=e&&e.e[n];
if(w&&w.charAt(0)==="="&&q.w){return"<b lang=\"zh\">"+q.w[1]+"</b> nghĩa là “"+esc(w.slice(1))+"”, "+(key==="√"?"khớp với tranh nên chọn √.":"không khớp với tranh nên chọn ×.")}
if(w)return zh(w);
if(!t)return"";
if(p.k==="tf"&&q.img)return key==="√"?"Nội dung câu nghe khớp với tranh nên chọn √.":"Nội dung câu nghe không khớp với tranh nên chọn ×.";
if(p.k==="abc"||p.k==="six")return v?"Bám vào ý câu nghe: “"+esc(v)+"” → chọn tranh "+key+".":"Nội dung câu nghe khớp với tranh "+key+".";
return""}
var oB=window.exBody;window.exBody=function(){oB.apply(this,arguments);
if(!window.EX||!EX.done)return;if(!D[EX.lv+"-"+EX.id])return;
var p=EXP[EX.pi];p.q.forEach(function(q){var e=document.getElementById("q"+q.n);if(!e||e.querySelector(".gtx"))return;var h=auto(p,q,q.n);if(!h)return;
var x=document.createElement("div");x.className="gtx";x.innerHTML="<b class=\"gth\">💡 Giải thích</b><p>"+h+"</p>";e.appendChild(x)})};
var oI=window.exInfo;window.exInfo=function(lv,id){var ok=D[lv+"-"+id];oI(lv,id);
if(!ok&&st[lv]!==2)load(lv,function(){if(D[lv+"-"+id]&&/^#de-thi-/.test(location.hash)&&window.EX_LV===lv&&window.EX_ID===id)window.exInfo(lv,id)});
if(ok){var d=document.querySelector("#v-ex-info .exi-d");if(d&&!document.querySelector("#v-ex-info .gti")){var i=document.createElement("p");i.className="gti";i.innerHTML="💡 Đề này có <b>giải thích từng câu</b>. Nộp bài xong, bấm “Xem đáp án &amp; giải thích” để xem.";d.parentNode.insertBefore(i,d.nextSibling)}}};
var oU=window.exBuild;window.exBuild=function(){var lv=EX.lv,id=EX.id;oU.apply(this,arguments);if(!D[lv+"-"+id]&&st[lv]!==2)load(lv,function(){if(window.EX&&EX.lv===lv&&EX.id===id&&D[lv+"-"+id]){exSel(lv,id);if(document.getElementById("exA")&&EX.view==="q"){exBar();exBody()}}})};
var c=document.createElement("style");c.textContent=".gtx{margin-top:10px;padding:10px 13px;border-radius:12px;background:#fff8e3;border:1px solid #f1dda0;color:#4a3a12;line-height:1.6;font-size:15px}.gtx .gth{display:block;font-size:13.5px;color:#a06a00;margin-bottom:2px}.gtx p{margin:0}.gtx [lang=zh]{font-size:1.1em}.gti{margin:8px 0 4px;padding:9px 13px;border-radius:12px;background:#fff8e3;border:1px solid #f1dda0;color:#4a3a12}";document.head.appendChild(c);
})();

