/* Nút quay lại dùng chung toàn trang. Bỏ thẻ script này là về kiểu cũ. */
(function(){
if(window.MotBack)return;window.MotBack=1;
var e=document.createElement("style");
e.textContent=[
".mb-back.mb-back.mb-back.mb-back{--b:#fffdf8;--l:#ddd2b8;--t:#2b2a22;--m:#6d6655;--i:#c4201d;--ib:#fbe9e7;all:unset;box-sizing:border-box;position:relative;display:inline-flex;align-items:center;gap:10px;width:auto;max-width:100%;min-height:44px;margin:2px 0 14px;padding:5px 16px 5px 6px;border:1px solid var(--l);border-radius:12px;background:var(--b);color:var(--t);box-shadow:0 1px 2px rgba(60,45,10,.08),0 3px 10px rgba(60,45,10,.07);cursor:pointer;font-family:\"Be Vietnam Pro\",system-ui,sans-serif;text-align:left;line-height:1.2;-webkit-tap-highlight-color:transparent;transition:border-color .16s,box-shadow .16s,background .16s;flex:none}",
".mb-back.mb-back.mb-back.mb-back::before,.mb-back.mb-back.mb-back.mb-back::after{content:none}",
".mb-back.mb-back.mb-back.mb-back:hover{border-color:var(--i);box-shadow:0 2px 4px rgba(60,45,10,.1),0 6px 16px rgba(60,45,10,.12)}",
".mb-back.mb-back.mb-back.mb-back:active{background:var(--ib);box-shadow:none}",
".mb-back.mb-back.mb-back.mb-back:focus-visible{outline:3px solid #2f6fd0;outline-offset:2px}",
".mb-back>*{pointer-events:none}","#v-kho>.mb-back.mb-back.mb-back.mb-back{margin-top:18px}",
".mb-back .mb-i{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:8px;background:var(--ib);color:var(--i);transition:background .16s,color .16s}",
".mb-back:hover .mb-i{background:var(--i);color:#fff}",
".mb-back .mb-i svg{width:18px;height:18px;display:block;transition:transform .18s}.mb-back:hover .mb-i svg{transform:translateX(-2px)}",
".mb-back .mb-t{display:flex;align-items:baseline;gap:5px;min-width:0;white-space:nowrap}",
".mb-back .mb-t small{font:500 14px/1.2 \"Be Vietnam Pro\",system-ui,sans-serif;color:var(--m);margin:0;flex:none}",
".mb-back .mb-t b{display:block;font-size:15px;font-weight:700;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--t)}",
"@media(max-width:0){:root:not([data-theme=light]) .mb-back.mb-back.mb-back.mb-back{--b:#2a2820;--l:#4c4736;--t:#f5efdc;--m:#b9b096;--i:#ff8d80;--ib:#43302b}:root:not([data-theme=light]) .mb-back:hover .mb-i{color:#2a1512}}",
":root[data-theme=dark] .mb-back.mb-back.mb-back.mb-back{--b:#2a2820;--l:#4c4736;--t:#f5efdc;--m:#b9b096;--i:#ff8d80;--ib:#43302b}:root[data-theme=dark] .mb-back:hover .mb-i{color:#2a1512}",
"@media(prefers-reduced-motion:reduce){.mb-back .mb-i svg{transition:none}}"
].join("");
document.head.appendChild(e);
var AR='<span class="mb-i" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></span>';
/* nút "mục trước" (chữ trước, video trước, bộ trước…) không phải nút quay lại nên giữ nguyên */
var SKIP=".bt-b,.sh-b,.n7-nv,.lsn-nv *,.exnv *,.wr-nv *,.pager *,.kh-fbn *,[data-fb],[disabled]";
function up(b){
  if(b.querySelector(".mb-i"))return;
  var t=(b.textContent||"").replace(/\s+/g," ").trim(),m=/^(?:‹|←|⬅️?|«|❮)\s*(.+)$/.exec(t);
  var ok=m&&!/trước$/i.test(m[1])&&!b.matches(SKIP)&&!b.querySelector("img,svg,canvas");
  if(!ok){b.classList.remove("mb-back");return}
  var L=m[1].replace(/^(Về|Quay về|Quay lại|Trở về)\s+(?=\S)/i,""),one=/^(quay lại|trở lại|trở về|thoát|menu)/i.test(L);
  L=L.charAt(0).toUpperCase()+L.slice(1);
  var s=document.createElement("span"),w=document.createElement("b");s.className="mb-t";w.textContent=L;
  if(!one){var k=document.createElement("small");k.textContent="Quay lại";s.appendChild(k)}
  s.appendChild(w);b.innerHTML=AR;b.appendChild(s);b.classList.add("mb-back");
  if(!b.getAttribute("aria-label"))b.setAttribute("aria-label",one?L:"Quay lại "+L);
}
function scan(n){if(n.nodeType!==1)return;if(n.matches("button,a"))up(n);else{var p=n.closest("button,a");if(p){up(p);return}}
  var q=n.querySelectorAll("button,a");for(var i=0;i<q.length;i++)up(q[i])}
/* trang chưa có nút quay lại thì thêm vào đầu trang */
var NEED=[["v-pinyin","Ôn tập","#on-tap"],["v-cong-dong","Trang chủ","HOME"]];
function need(){NEED.forEach(function(a){var v=document.getElementById(a[0]);if(!v||v.querySelector(".mb-add,.sbk"))return;
  var h=document.querySelector("#v-khoa-hoc [data-nav],#v-on-tap .sbk[data-nav]"),b=document.createElement("button");b.type="button";b.className="mb-add";b.textContent="‹ "+a[1];
  b.dataset.nav=a[2]==="HOME"?(h?h.dataset.nav:"#kho"):a[2];v.insertBefore(b,v.firstChild);up(b)})}
need();
scan(document.body);
new MutationObserver(function(r){need();r.forEach(function(x){
  if(x.target.nodeType===1){var p=x.target.closest("button,a");if(p)up(p)}
  for(var i=0;i<x.addedNodes.length;i++)scan(x.addedNodes[i])})}).observe(document.body,{childList:true,subtree:true});
})();

