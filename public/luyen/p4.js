/* Luyện gõ từ vựng: màn mở đầu và 5 bước chọn trước khi chơi.
   Phần chơi nằm ở go-game.js; index.html gọi GoUI.html(A) mỗi khi vẽ màn chọn. */
(function(){
var A=null,step="home",back=false,seen="",demo=0;
var l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&display=swap";document.head.appendChild(l);

/* bìa giáo trình HSK 1-6, cùng bộ sách với phần Lộ trình */
var BIA=[0,"_blob/7f4a2b4583d5b8d0905251826160c3b3.jpg","_blob/aa26244915914fb17f404dd7342daebb.jpg","_blob/2fb5660bc8e78ed1f9e4943daa4915d9.jpg","hsk/b4.jpg","hsk/b5.jpg","hsk/b6.jpg"];
var SPK='<svg viewBox="0 0 48 40" width="58" height="48" aria-hidden="true"><path d="M4 14h9L25 4v32L13 26H4z" fill="currentColor"/><path d="M31 13q5 7 0 14M37 8q9 12 0 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>';
/* kiểu dịch: màu, nhãn vế hỏi, nội dung hỏi, nhãn vế gõ, nội dung gõ */
var MD={mp:["#d9621c","Bạn thấy nghĩa","xin chào","Bạn gõ pinyin","ni hao"],hp:["#c9352b","Bạn thấy chữ Hán","你好","Bạn gõ pinyin","ni hao"],lp:["#2b74c4","Bạn nghe âm",SPK,"Bạn gõ pinyin","ni hao"],mh:["#2c8544","Bạn thấy nghĩa","xin chào","Bạn gõ chữ Hán","你好"]};
var NAME={lv:"HSK",ls:"Bài",md:"Kiểu dịch",tn:"Cách gõ",ct:"Số từ"};
var TRY=[["你好","ni hao","xin chào"],["谢谢","xiexie","cảm ơn"],["老师","laoshi","giáo viên"],["学生","xuesheng","học sinh"],["苹果","pingguo","quả táo"],["朋友","pengyou","bạn bè"],["中国","Zhongguo","Trung Quốc"],["再见","zaijian","tạm biệt"],["书","shu","sách"]];

function review(){return A.C.src==="due"||A.C.src==="wrong"}
function steps(){return["lv","ls","md","tn","ct"].filter(function(s){return!(s==="ls"&&review()||s==="tn"&&A.C.mode==="mh")})}
function sel(){return Object.keys(A.C.sel).map(Number).sort(function(a,b){return a-b})}
function val(s){var C=A.C,k;
  if(s==="lv")return C.src==="due"?"Cần ôn":C.src==="wrong"?"Hay sai":"HSK "+C.src;
  if(s==="ls"){k=sel();return!k.length||k.length===Object.keys(A.lv(+C.src)).length?"Tất cả":k.length>3?k.length+" bài":"Bài "+k.join(", ")}
  if(s==="md")return A.M[C.mode][1];
  if(s==="tn")return C.tone?"Đúng thanh":"Bỏ dấu";
  return Math.min(A.pool().length,C.cnt||1e9)+" từ"}
function name(v,n){try{return window.ST[v+1].lessons[n-1]||[]}catch(e){return[]}}
function wrongN(){var n=0;for(var i=1;i<=6;i++)A.words(i).forEach(function(x){var p=A.P[x.id];if(p&&p[2]>0&&p[0]<4)n++});return n}

function home(st){
  var h='<button class="sbk" type="button" data-nav="#on-tap">‹ Ôn tập</button><section class="gu gu-home"><div class="gu-tt"><h2>Luyện gõ từ vựng</h2><p>Gõ đúng từ để giúp Mọt vượt ải. Đủ từ vựng HSK 1–6.</p></div>'
  +'<div class="gu-scr"><div class="gu-cv" id="guCv"></div><div class="gu-try"><span id="guQ">xin chào</span><i>→</i><b id="guT"></b><button type="button" class="gu-dm" id="guD" data-u="demo" hidden>▶ Xem chơi thử</button></div></div>'
  +'<ol class="gu-how" aria-label="Cách chơi"><li><em>1</em><div><b>Xem từ</b><span>Màn hình cho nghĩa, chữ Hán hoặc âm đọc.</span></div></li><li><em>2</em><div><b>Gõ đáp án</b><span>Ví dụ 你好 thì gõ <u>ni hao</u> rồi bấm Enter.</span></div></li><li><em>3</em><div><b>Vượt ải</b><span>Đúng thì đi tiếp. Sai thì ngã, mất 1 tim <q>♥</q>, gõ lại.</span></div></li></ol>'
  +'<button type="button" class="gu-go" data-u="play">🎮 Vào chơi Luyện gõ từ vựng</button>'
  +'<p class="gu-st"><span>Đã thuộc <b>'+st.mast+'</b>/'+st.tot.toLocaleString("vi-VN")+' từ</span>'+(st.due?' <button type="button" data-u="due">Ôn '+st.due+' từ đến hạn hôm nay</button>':'')+'</p></section>';
  if(A.H.length)h+='<details class="gu-his"><summary>Các lượt gần đây</summary>'+A.H.map(function(x){var d=new Date(x.t);return'<div><span>'+d.getDate()+"/"+(d.getMonth()+1)+" · "+A.E(x.l)+" · "+A.E(A.M[x.m][1])+"</span><b>"+x.ok+"/"+x.n+" đúng · "+x.s+" điểm</b></div>"}).join("")+"</details>";
  return h}

function tile(on,attr,inner,cls){return'<button type="button" class="gu-tl '+(cls?"u-"+cls.replace(" "," u-"):"")+(on?" on":"")+'" aria-pressed="'+!!on+'" '+attr+">"+inner+"</button>"}
var Q={
lv:["Bạn muốn luyện trình độ HSK mấy?",function(st){var o='<div class="gu-g g6">';for(var i=1;i<=6;i++)o+=tile(A.C.src===""+i,'data-u="lv" data-v="'+i+'"','<img src="'+BIA[i]+'" alt="Bìa giáo trình HSK '+i+'" width="330" height="440"><b>HSK '+i+"</b><small>"+st.lvm[i][0].toLocaleString("vi-VN")+" từ</small>"+(st.lvm[i][1]?'<small class="ok">Thuộc '+st.lvm[i][1]+"</small>":""),"lv");
  var w=wrongN();return o+'</div>'+(st.due||w?'<div class="gu-or"><span>Hoặc ôn từ cũ</span>'+(st.due?tile(A.C.src==="due",'data-u="lv" data-v="due"',"<b>Cần ôn hôm nay</b> <small>"+st.due+" từ</small>","sm"):"")+(w?tile(A.C.src==="wrong",'data-u="lv" data-v="wrong"',"<b>Từ hay sai</b> <small>"+w+" từ</small>","sm"):"")+"</div>":"")}],
ls:["Bạn muốn học bài nào?",function(st){var v=+A.C.src,n=Object.keys(A.lv(v)),k=sel();
  return'<p class="gu-hint">Chạm để chọn, chọn được nhiều bài cùng lúc.</p><div class="gu-g gl">'+tile(!k.length,'data-u="lsall"','<span class="h"><b>Tất cả</b><small>'+st.lvm[v][0].toLocaleString("vi-VN")+' từ</small></span><q>Cả '+n.length+" bài</q><i>Luyện toàn bộ từ của HSK "+v+"</i>","ls all")+n.map(function(i){var m=st.lsm[v+"."+i]||[0,0],t=name(v,+i);return tile(A.C.sel[i],'data-u="ls" data-v="'+i+'"','<span class="h"><b>Bài '+i+"</b><small>"+(m[0]&&m[1]>=m[0]?"Đã thuộc":m[0]+" từ")+"</small></span>"+(t[0]?'<q lang="zh-CN">'+A.E(t[0])+"</q>":"")+(t[1]?"<i>"+A.E(t[1])+"</i>":""),"ls")}).join("")+"</div>"}],
md:["Bạn muốn luyện kiểu dịch nào?",function(){return'<div class="gu-g g2 gm">'+Object.keys(A.M).map(function(k){var e=MD[k],z=function(x){return/[一-鿿]/.test(x)?' lang="zh-CN" class="z"':""};return tile(A.C.mode===k,'data-u="md" data-v="'+k+'" style="--c:'+e[0]+'"',"<b>"+A.M[k][1]+'</b><span class="gu-io"><span class="q"><small>'+e[1]+"</small><i"+z(e[2])+">"+e[2]+'</i></span><u aria-hidden="true">→</u><span class="a"><small>'+e[3]+"</small><i"+z(e[4])+">"+e[4]+"</i></span></span>","mo")}).join("")+'</div><p class="gu-hint">Kiểu Nghĩa → Chữ Hán cần bàn phím tiếng Trung.</p>'}],
tn:["Gõ pinyin có cần đúng dấu thanh không?",function(){return'<div class="gu-g g2">'+tile(!A.C.tone,'data-u="tn" data-v="0"','<span class="gu-ex"><i>你好</i><u>→</u><i class="k">ni hao</i></span><b>Bỏ qua dấu thanh</b><small>Dễ hơn, hợp với người mới</small>',"md")+tile(A.C.tone,'data-u="tn" data-v="1"','<span class="gu-ex"><i>你好</i><u>→</u><i class="k">ni3 hao3</i></span><b>Phải đúng thanh điệu</b><small>Khó hơn. Gõ số thanh ni3 hao3 hoặc có dấu nǐ hǎo</small>',"md")+'</div><p class="gu-hint">Chữ ü gõ là ü, v hoặc u đều được.</p>'}],
ct:["Mỗi lượt bạn muốn chơi bao nhiêu từ?",function(){var n=A.pool().length,o=[10,20,50].filter(function(x){return x<n}),c=o.indexOf(A.C.cnt)<0?0:A.C.cnt;
  return'<div class="gu-g g4" style="--k:'+(o.length+1)+'">'+o.concat(0).map(function(x){return tile(c===x,'data-u="ct" data-v="'+x+'"','<b class="n">'+(x||n)+"</b><small>"+(x?"từ":"từ, tất cả")+"</small>","ct")}).join("")+'</div><div class="gu-or"><span>Thứ tự</span>'+[["rand","Ngẫu nhiên"],["seq","Theo bài"],["weak","Từ yếu trước"]].map(function(x){return tile(A.C.ord===x[0],'data-u="or" data-v="'+x[0]+'"',"<b>"+x[1]+"</b>","sm")}).join("")+"</div>"}]};

function wiz(st){var L=steps(),i=L.indexOf(step),q=Q[step],n=A.pool().length,end=i===L.length-1;
  return'<section class="gu gu-wz"><div class="gu-bar"><button type="button" class="gu-x" data-u="home" aria-label="Thoát về màn mở đầu">✕</button><ol class="gu-pt" style="--n:'+L.length+";--i:"+i+'">'+L.map(function(s,k){return"<li"+(k===i?' class="cur" aria-current="step"':k<i?' class="done"':"")+">"+(k<i?'<button type="button" data-u="to" data-v="'+s+'">':"<div>")+"<em>"+(k<i?"✓":k+1)+"</em><span>"+(k<i?A.E(val(s)):NAME[s])+"</span>"+(k<i?"</button>":"</div>")+"</li>"}).join("")+'</ol></div>'
  +'<div class="gu-ask"><canvas data-pic="'+(end?"hop":"hero")+'"></canvas><h2 id="guH" tabindex="-1">'+q[0]+'</h2></div><div class="gu-op">'+q[1](st)+"</div>"
  +'<div class="gu-ft"><button type="button" class="gu-b" data-u="prev">‹ Quay lại</button>'+(end?'<button type="button" class="gu-go" data-a="start"'+(n?"":" disabled")+">▶ Bắt đầu</button>":'<button type="button" class="gu-go s" data-u="next"'+(n?"":" disabled")+">Tiếp tục ›</button>")+"</div></section>"}

/* màn mở đầu: tự chơi thử để người học thấy luật chơi */
function play(force){var box=document.getElementById("guCv"),my=++demo;if(!box||!window.MotGame)return;
  var D={demo:1,i:0,pts:0,q:TRY.map(function(w){return{w:{h:w[0]}}}),goal:{k:"level",a:"",b:""}},calm=!force&&window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches,bt=document.getElementById("guD");if(bt)bt.hidden=!calm;
  MotGame.mount(box,D);
  function live(){return my===demo&&document.body.contains(box)}
  function word(){if(!live())return;if(!box.offsetParent)return setTimeout(word,800);var w=TRY[D.i],q=document.getElementById("guQ"),T=document.getElementById("guT"),k=0;if(!q||!T)return;q.textContent=w[2];T.className="";T.textContent="";
    if(calm){T.textContent=w[1];T.className="ok";return}
    (function ty(){if(!live())return;T.textContent=w[1].slice(0,++k);if(k<w[1].length)return setTimeout(ty,110);
      setTimeout(function(){if(!live())return;T.className="ok";MotGame.jump(D.i,10,function(){if(!live())return;D.i++;if(D.i>=TRY.length){D.i=0;setTimeout(function(){if(live()){MotGame.back(0);word()}},700)}else setTimeout(word,250)})},260)})()}
  setTimeout(word,700)}
function after(){var r=document.getElementById("goRoot");if(!r)return;if(step==="home"){if(r.querySelector("#guCv"))play()}else demo++;
  if(window.MotGame&&MotGame.pic)r.querySelectorAll("canvas[data-pic]").forEach(function(c){MotGame.pic(c,c.dataset.pic)});
  if(seen!==step){var b=r.querySelector(".gu");if(b&&seen){b.classList.add(back?"in-l":"in-r");var y=b.getBoundingClientRect().top;if(y<0||y>innerHeight*.5)b.scrollIntoView({block:"start"});var h=document.getElementById("guH");if(h)h.focus({preventScroll:true})}seen=step}}
function to(s,bk){back=!!bk;step=s;A.R()}
function move(d){var L=steps(),i=L.indexOf(step)+d;to(i<0?"home":L[Math.min(i,L.length-1)],d<0)}

window.GoUI={html:function(a){A=a;if(step!=="home"&&steps().indexOf(step)<0)step="lv";setTimeout(after,0);var st=A.stats();return step==="home"?home(st):wiz(st)}};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#v-go button");if(!b||!A)return;if(b.dataset.a==="start"){step="home";seen="";demo++;return}
  var u=b.dataset.u,v=b.dataset.v,C=A.C;if(!u)return;
  function pick(){b.parentNode.querySelectorAll(".on").forEach(function(x){x.classList.remove("on")});b.classList.add("on");var s=step;setTimeout(function(){if(step===s)move(1)},200)}
  if(u==="demo")play(1);else if(u==="play")to("lv");else if(u==="home")to("home",1);else if(u==="next")move(1);else if(u==="prev")move(-1);else if(u==="to")to(v,1);
  else if(u==="due"){C.src="due";C.sel={};to("md")}
  else if(u==="lv"){if(C.src!==v){C.src=v;C.sel={}}pick()}
  else if(u==="lsall"){C.sel={};A.R()}
  else if(u==="ls"){if(C.sel[v])delete C.sel[v];else C.sel[v]=1;var on=!!C.sel[v];b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);var a=document.querySelector("#v-go .gu-tl.u-all"),z=!sel().length;a.classList.toggle("on",z);a.setAttribute("aria-pressed",z)}
  else if(u==="md"){C.mode=v;pick()}else if(u==="tn"){C.tone=+v;pick()}
  else if(u==="ct"){C.cnt=+v;A.R()}else if(u==="or"){C.ord=v;A.R()}});
addEventListener("hashchange",function(){if(location.hash!=="#luyen-go"){step="home";seen="";demo++}});

var c=document.createElement("style");c.textContent=`
#v-go{--sky1:#8fd0f3;--sky2:#fdf1cf;--hill:#7fb58f;--hill2:#a9cdb6;--gr:#6fa04f;--br:#e6c48b;--brl:rgba(60,35,10,.22);--pn:#fffaea;--tx:#2b2a22;--sub:#5f5a48;--ed:#2b2a22;--key:#fff;--on:#ffe07a;--ok:#28753a}
@media(max-width:0){:root:not([data-theme="light"]) #v-go{--sky1:#232c5a;--sky2:#6a5f9a;--hill:#2f3a66;--hill2:#4a5590;--gr:#3f5f4c;--br:#575079;--brl:rgba(0,0,0,.3);--pn:#2d2b40;--tx:#f6f0dc;--sub:#c9c2da;--ed:#11121f;--key:#3b3854;--on:#7a5c14;--ok:#8fe39b}}
:root[data-theme="dark"] #v-go{--sky1:#232c5a;--sky2:#6a5f9a;--hill:#2f3a66;--hill2:#4a5590;--gr:#3f5f4c;--br:#575079;--brl:rgba(0,0,0,.3);--pn:#2d2b40;--tx:#f6f0dc;--sub:#c9c2da;--ed:#11121f;--key:#3b3854;--on:#7a5c14;--ok:#8fe39b}
.gu{position:relative;margin:8px 0 16px;padding:20px 22px 24px;border:3px solid var(--ed);border-radius:26px;color:var(--tx);overflow:hidden;font-size:16px;line-height:1.45;scroll-margin-top:10px;box-shadow:0 6px 0 var(--ed),0 16px 28px rgba(0,0,0,.2);
background:linear-gradient(90deg,var(--brl) 2px,transparent 2px) 0 100%/46px 22px repeat-x,linear-gradient(var(--gr),var(--gr)) 0 calc(100% - 44px)/100% 9px no-repeat,linear-gradient(var(--brl),var(--brl)) 0 calc(100% - 22px)/100% 2px no-repeat,linear-gradient(var(--br),var(--br)) 0 100%/100% 44px no-repeat,radial-gradient(ellipse 50% 100% at 50% 100%,var(--hill) 99%,transparent) 40px calc(100% - 50px)/380px 90px repeat-x,radial-gradient(ellipse 50% 100% at 50% 100%,var(--hill2) 99%,transparent) -90px calc(100% - 50px)/460px 150px repeat-x,linear-gradient(var(--sky1),var(--sky2))}
.gu h2,.gu-go,.gu-tl b,.gu-how b,.gu-b,.gu-how em,.gu-pt em{font-family:"Baloo 2","Be Vietnam Pro",system-ui,sans-serif}
.gu button{font:inherit;color:inherit;cursor:pointer}
.gu button:focus-visible{outline:3px solid #d9302a;outline-offset:3px}
.gu-tt{text-align:center;margin-bottom:12px}
.gu-tt h2{margin:0;font-size:clamp(32px,6vw,50px);line-height:1.1;font-weight:800;color:#fff;-webkit-text-stroke:8px #2b2a22;paint-order:stroke fill;text-shadow:0 5px 0 rgba(43,42,34,.55)}
.gu-tt p{margin:6px 0 0;font-weight:600}
.gu-scr{border:3px solid var(--ed);border-radius:18px;overflow:hidden;background:#9fd6f2}
.gu-cv{line-height:0;min-height:186px}.gu-cv canvas{display:block}
.gu-try{display:flex;justify-content:center;align-items:center;gap:12px;padding:8px 12px;background:var(--pn);border-top:3px solid var(--ed);font-size:18px;min-height:56px}
.gu .gu-dm{flex:none;border:2.5px solid var(--ed);border-radius:12px;background:#ffcf3f;color:#2b2a22;font-weight:700;font-size:15px;padding:6px 14px;min-height:44px}.gu-try span{flex:1;text-align:right;font-weight:700}.gu-try i{font-style:normal;color:var(--sub)}
.gu-try b{flex:1;font-weight:700}.gu-try b::after{content:"";display:inline-block;width:2px;height:1.1em;margin-left:2px;vertical-align:-.2em;background:currentColor;animation:guB 1s steps(2) infinite}
.gu-try b.ok{color:var(--ok)}.gu-try b.ok::after{content:" ✓";width:auto;height:auto;background:none;animation:none;vertical-align:0}
@keyframes guB{50%{opacity:0}}
.gu-how{list-style:none;margin:14px 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.gu-how li{display:flex;gap:10px;background:var(--pn);border:2.5px solid var(--ed);border-radius:16px;padding:10px 12px}
.gu-how em,.gu-pt em{font-style:normal;font-weight:800;flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#ffcf3f;color:#2b2a22;border:2.5px solid #2b2a22;line-height:1}
.gu-how b{display:block;font-size:18px;line-height:1.25}.gu-how span{font-size:14px;color:var(--sub)}.gu-how u{text-decoration:none;font-weight:700;color:var(--tx)}.gu-how q{quotes:none;color:#e0382d}
.gu .gu-go{display:block;width:100%;max-width:460px;margin:0 auto;border:3px solid #2b2a22;border-radius:20px;background:linear-gradient(#ff8d4f,#e0382d);color:#fff;font-weight:800;font-size:clamp(18px,2.6vw,22px);padding:13px 20px 12px;min-height:58px;box-shadow:0 6px 0 #8f1a12,inset 0 3px 0 rgba(255,255,255,.35);text-shadow:0 2px 0 rgba(0,0,0,.25);transition:transform .08s,box-shadow .08s}
.gu .gu-go:hover{filter:brightness(1.06)}.gu .gu-go:active{transform:translateY(5px);box-shadow:0 1px 0 #8f1a12}.gu .gu-go:disabled{filter:grayscale(1);opacity:.6}
.gu .gu-go.s{background:linear-gradient(#58c46a,#2f8a3c);box-shadow:0 6px 0 #1b5726,inset 0 3px 0 rgba(255,255,255,.35)}
.gu-st{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:0 18px;position:relative;margin:16px auto 0;width:fit-content;max-width:100%;text-align:center;font-size:14px;font-weight:600;background:var(--pn);border:2px solid var(--ed);border-radius:14px;padding:4px 14px}
.gu-st button{border:0;background:none;padding:6px 0;font-weight:700;color:#b3301f;text-decoration:underline}
:root[data-theme="dark"] .gu-st button{color:#ffb199}@media(max-width:0){:root:not([data-theme="light"]) .gu-st button{color:#ffb199}}
.gu-his{margin:0 4px 14px;font-size:14px}.gu-his summary{cursor:pointer;font-weight:700;padding:10px 0}.gu-his div{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:7px 0;border-top:1px dashed var(--line)}
.gu-wz{padding-top:16px;display:flex;flex-direction:column;min-height:560px}
.gu-bar{display:flex;gap:12px;align-items:flex-start}
.gu-x{flex:none;width:44px;height:44px;border:2.5px solid var(--ed);border-radius:14px;background:var(--pn);font-weight:800;box-shadow:0 3px 0 var(--ed)}
.gu-pt{position:relative;flex:1;list-style:none;margin:0;padding:6px 0 0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.gu-pt::before,.gu-pt::after{content:"";position:absolute;top:18px;left:calc(50%/var(--n));height:7px;border-radius:9px;background:rgba(255,255,255,.65);width:calc(100% - 100%/var(--n))}
.gu-pt::after{background:#ffcf3f;box-shadow:0 0 0 1.5px var(--ed);width:calc(100%/var(--n)*var(--i));max-width:calc(100% - 100%/var(--n))}
.gu-pt li{position:relative;z-index:1;text-align:center;min-width:0}
.gu-pt li>*{display:grid;justify-items:center;gap:2px;width:100%;border:0;background:none;padding:0}
.gu-pt em{background:#fff;margin-bottom:1px}.gu-pt .cur em{background:#ff7a45;color:#fff;transform:scale(1.18)}.gu-pt .done em{background:#58c46a;color:#fff}
.gu-pt span{font-size:13px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 3px}
.gu-ask{display:flex;align-items:center;gap:18px;margin:14px 0 14px}
.gu-ask canvas{flex:none;width:84px;height:100px}
.gu-ask h2{position:relative;margin:0;background:#fff;color:#2b2a22;border:3px solid #2b2a22;border-radius:20px;padding:12px 20px 10px;font-size:clamp(20px,3.2vw,27px);line-height:1.25;font-weight:700;outline:0;text-wrap:balance}
.gu-ask h2::before{content:"";position:absolute;left:-12px;top:50%;width:18px;height:18px;background:#fff;border:solid #2b2a22;border-width:0 0 3px 3px;transform:translateY(-50%) rotate(45deg)}
.gu-op{flex:1}
.gu-g{display:grid;gap:12px}.g6{grid-template-columns:repeat(6,minmax(0,1fr))}.g2{grid-template-columns:repeat(2,minmax(0,1fr))}.g4{grid-template-columns:repeat(var(--k),minmax(0,1fr))}.gl{grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:12px;max-height:min(440px,62vh);overflow:auto;padding:10px 12px 8px 3px;margin-top:-6px;overscroll-behavior:contain}
.gu .gu-tl{position:relative;overflow:visible;margin:0;background:var(--key);border:2.5px solid var(--ed);border-radius:18px;padding:10px 12px;box-shadow:0 5px 0 var(--ed);text-align:center;min-height:52px;transition:transform .08s,box-shadow .08s}
.gu .gu-tl:hover{transform:translateY(-2px);box-shadow:0 7px 0 var(--ed)}.gu .gu-tl:active{transform:translateY(4px);box-shadow:0 1px 0 var(--ed)}
.gu .gu-tl.on{background:var(--on);transform:translateY(3px);box-shadow:0 2px 0 var(--ed)}
.gu-tl.on::after{content:"✓";position:absolute;right:-8px;top:-9px;width:26px;height:26px;border-radius:50%;background:#2f8a3c;color:#fff;border:2.5px solid #2b2a22;font:800 14px/21px system-ui;text-align:center}
.gu-tl b{display:block;font-size:18px;font-weight:700;line-height:1.25}.gu-tl small{display:block;font-size:13px;color:var(--sub);font-weight:600;line-height:1.35}.gu-tl.on small{color:inherit}
.gu-tl.u-lv{padding:0 0 9px;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch}.gu .gu-tl.u-lv img{display:block;width:100%;max-width:none;height:auto;aspect-ratio:3/4;object-fit:cover;border-radius:15px 15px 0 0;border-bottom:2.5px solid var(--ed);margin:0 0 6px}.gu-tl.u-lv b{font-size:21px}.gu-tl small.ok{color:var(--ok)!important}
.gu .gu-tl.u-ls{display:block;text-align:left;padding:9px 12px 10px}
.gu-tl.u-ls .h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;padding-right:12px}
.gu-tl.u-ls b{font-size:16px;line-height:1.2;color:#fff;background:#2b74c4;border:2px solid #2b2a22;border-radius:9px;padding:2px 10px 0}
.gu-tl.u-all b{background:#d3331f}.gu-tl.u-ls.on b{background:#2c8544}
.gu-tl.u-ls q{display:block;quotes:none;font:600 18px/1.35 "Noto Serif SC","Songti SC",serif}.gu-tl.u-all q{font-family:inherit;font-weight:700}
.gu-tl.u-ls i{display:block;font-style:normal;font-size:14.5px;font-weight:600;line-height:1.35;margin-top:1px;color:var(--sub)}.gu-tl.u-ls.on i{color:inherit}
.gu .gu-tl.u-mo{padding:0 0 14px;border-radius:20px;display:block}
.gu-tl.u-mo>b{font-size:23px;font-weight:800;color:#fff;background:var(--c);border-bottom:2.5px solid var(--ed);border-radius:17px 17px 0 0;padding:7px 12px 4px}
.gu-io{display:grid;grid-template-columns:minmax(0,1fr) 26px minmax(0,1fr);align-items:stretch;padding:12px 14px 0}
.gu-io u{align-self:center;text-decoration:none;font-size:24px;font-weight:800;text-align:center;padding-top:20px}
.gu-io>span{display:flex;flex-direction:column;gap:5px}.gu-io small{font-size:14px!important;font-weight:700!important;color:var(--tx)!important}
.gu-io i{flex:1;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:clamp(20px,2.6vw,25px);line-height:1.2;min-height:70px;border-radius:14px;border:2.5px solid var(--ed);padding:6px}
.gu-io i.z{font:700 36px/1.1 "Noto Serif SC","Songti SC",serif}
.gu-io .q i{background:#fff;color:var(--c)}.gu-io .a i{background:#2b2a22;color:#ffe07a}
.gu-hint{margin:14px 0 10px;font-size:14px;font-weight:600;width:fit-content;background:var(--pn);border-radius:10px;padding:4px 12px}
.gu-tl.u-md{padding:12px 14px}.gu-ex{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:8px}.gu-ex i{font-style:normal;font-weight:700;font-size:18px;background:var(--pn);border:2px solid var(--ed);border-radius:10px;padding:4px 12px;line-height:1.4}.gu-ex i.k{background:#2b2a22;color:#ffe07a;border-color:#2b2a22}.gu-ex u{text-decoration:none;font-weight:800}
.gu-tl.u-ct b{font-size:clamp(25px,6vw,40px);font-weight:800;line-height:1.1}.gu-tl.u-ct{padding:14px 8px}
.gu-or{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:20px}.gu-or>span{font-size:14px;font-weight:700;background:var(--pn);border-radius:10px;padding:4px 12px}
.gu-tl.u-sm.on::after{content:none}.gu-tl.u-sm{padding:6px 14px;min-height:44px;border-radius:14px;box-shadow:0 3px 0 var(--ed)!important}.gu-tl.u-sm b,.gu-tl.u-sm small{display:inline;font-size:15px}.gu-tl.u-sm small{font-size:13px}
.gu-ft{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:22px}.gu-ft .gu-go{margin:0;width:auto;min-width:min(260px,55%)}
.gu .gu-b{background:var(--pn);border:3px solid var(--ed);border-radius:18px;padding:10px 18px;min-height:54px;font-weight:700;font-size:17px;box-shadow:0 5px 0 var(--ed)}
.gu.in-r>*:not(.gu-bar){animation:guR .28s ease-out}.gu.in-l>*:not(.gu-bar){animation:guL .28s ease-out}
@keyframes guR{from{opacity:0;transform:translateX(36px)}}@keyframes guL{from{opacity:0;transform:translateX(-36px)}}
@media(max-width:700px){.gm{grid-template-columns:minmax(0,1fr)}.gu-io i{min-height:58px}.gu .gu-tl.u-mo{padding-bottom:10px}.gu-tl.u-mo>b{font-size:20px;padding:5px 12px 2px}.gu-io{padding:9px 12px 0}.gu{padding:16px 12px 18px;border-radius:22px}.gu-how{grid-template-columns:minmax(0,1fr);gap:8px}.gu-how li{padding:8px 10px}.g6{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.gu-ask{gap:14px;margin:12px 0}.gu-ask canvas{width:62px;height:76px}.gu-ask h2{padding:10px 14px 8px}.gu-pt span{font-size:12px;white-space:normal;line-height:1.15;padding:0 1px}.gu-tl.u-md{padding:10px 6px}.gu-ex{gap:5px;flex-wrap:wrap}.gu-ex i{font-size:15px;padding:3px 8px}.gu-tl.u-md b{font-size:16px}.gu .gu-b{padding:10px 12px;font-size:16px}.gu-bar{gap:6px}.gu-wz{min-height:520px}}
@media(prefers-reduced-motion:reduce){.gu *,.gu{animation:none!important;transition:none!important}}
`;document.head.appendChild(c);
})();

