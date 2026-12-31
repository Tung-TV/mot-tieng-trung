
(function(){
var K="goW2",KH="goH2",INT=[0,1,1,3,7,15],PL=[0,0],P={},H=[];
try{P=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
try{H=JSON.parse(localStorage.getItem(KH)||"[]")||[]}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(P));localStorage.setItem(KH,JSON.stringify(H.slice(0,6)))}catch(e){}}
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function day(){return Math.floor((Date.now()+252e5)/864e5)}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var TM={"ā":"a1","á":"a2","ǎ":"a3","à":"a4","ē":"e1","é":"e2","ě":"e3","è":"e4","ī":"i1","í":"i2","ǐ":"i3","ì":"i4","ō":"o1","ó":"o2","ǒ":"o3","ò":"o4","ū":"u1","ú":"u2","ǔ":"u3","ù":"u4","ǖ":"v1","ǘ":"v2","ǚ":"v3","ǜ":"v4","ü":"v0"};
function pyN(s){s=(s||"").normalize("NFC").toLowerCase().replace(/u:/g,"v");var l="",t="";for(var i=0;i<s.length;i++){var c=s.charAt(i),m=TM[c];if(m){l+=m.charAt(0);if(m.charAt(1)!=="0")t+=m.charAt(1)}else if(c>="a"&&c<="z")l+=c;else if(c>="1"&&c<="4")t+=c}return{l:l.replace(/v/g,"u"),t:t}}
function alts(s){var o=[],base=String(s||"").split(/[\/；;、，,]|\s+hoặc\s+/);base.forEach(function(x){x=x.trim();if(!x)return;o.push(x.replace(/[（(][^）)]*[）)]/g,""));if(/[（(]/.test(x))o.push(x.replace(/[（()）]/g,""))});return o}
function pyOk(inp,p,strict){var g=pyN(inp);if(!g.l)return false;return alts(p).some(function(v){var e=pyN(v);return e.l===g.l&&(!strict||e.t===g.t)})}
function hzN(s){return(s||"").replace(/[^\u4e00-\u9fff]/g,"")}
function hzOk(inp,h){var g=hzN(inp);return !!g&&alts(h).some(function(v){return hzN(v)===g})}
var CACHE={};
function words(lv){if(CACHE[lv])return CACHE[lv];var d=[null,VCW1,VCW2,VCW3,VCW4,VCW5,VCW6][lv],o=[];Object.keys(d).forEach(function(n){d[n].forEach(function(w,i){if(w.h&&w.p&&w.m)o.push({id:lv+"."+n+"."+i,lv:lv,n:+n,w:w})})});return CACHE[lv]=o}
function lessonName(lv,n){try{var l=ST[lv+1].lessons[n-1];return l[0]+(l[1]?" · "+l[1]:"")}catch(e){return"Bài "+n}}
var C={src:"1",sel:{},mode:"mp",tone:0,cnt:20,ord:"rand"},S=null;
var MODES={mp:["💬","Nghĩa → Pinyin","Xem nghĩa tiếng Việt, gõ pinyin"],hp:["字","Chữ Hán → Pinyin","Xem chữ Hán, gõ pinyin"],lp:["🎧","Nghe → Pinyin","Nghe phát âm, gõ pinyin"],mh:["⌨️","Nghĩa → Chữ Hán","Xem nghĩa + pinyin, gõ chữ Hán (bàn phím tiếng Trung)"]};
function stats(){var tot=0,seen=0,mast=0,due=0,td=day(),lvm={},lsm={};for(var lv=1;lv<=6;lv++){var ws=words(lv);tot+=ws.length;lvm[lv]=[ws.length,0];ws.forEach(function(x){var k=x.lv+"."+x.n;lsm[k]=lsm[k]||[0,0];lsm[k][0]++;var p=P[x.id];if(p){seen++;if(p[0]>=4){mast++;lvm[lv][1]++;lsm[k][1]++}if(p[1]<=td)due++}})}return{tot:tot,seen:seen,mast:mast,due:due,lvm:lvm,lsm:lsm}}
function pool(){var td=day(),a=[];if(C.src==="due"||C.src==="wrong"){for(var lv=1;lv<=6;lv++)words(lv).forEach(function(x){var p=P[x.id];if(p&&(C.src==="due"?p[1]<=td:(p[2]>0&&p[0]<4)))a.push(x)})}
else{var lv=+C.src,keys=Object.keys(C.sel);a=words(lv).filter(function(x){return !keys.length||C.sel[x.n]})}return a}
function build(a){if(C.ord==="rand")a=shuf(a);else if(C.ord==="weak")a=shuf(a).sort(function(x,y){var p=P[x.id]||[0,0,0,0],q=P[y.id]||[0,0,0,0];return(p[0]-q[0])||(q[2]-p[2])});if(C.cnt>0)a=a.slice(0,C.cnt);return a}
function start(words_,label){S={q:words_,i:0,rec:[],pts:0,t0:Date.now(),state:"ask",hint:0,mode:C.mode,strict:C.tone,label:label||"",goal:goalOf(label||""),hp:3,cp:0,tries:0,last:null};shellOff();R()}
function selLes(){var k=Object.keys(C.sel).sort(function(a,b){return a-b});return/^\d$/.test(C.src)&&k.length&&k.length<Object.keys(VCWlv(+C.src)).length?k:[]}
function lesTx(k){return k.length>3?k.length+" bài":"Bài "+k.join(", ")}
function srcLabel(){var k=selLes();return C.src==="due"?"Từ cần ôn":C.src==="wrong"?"Từ hay sai":"HSK"+C.src+(k.length?" · "+lesTx(k):"")}
function goalOf(l){var k=selLes(),v="HSK"+C.src;if(/từ sai$/.test(l))return{k:"review",p:"ÔN TẬP",a:"Từ sai",b:"",m:"👏 Chúc mừng bạn đã ôn xong các từ sai!"};if(C.src==="due"||C.src==="wrong"){var n=C.src==="due"?"Từ cần ôn":"Từ hay sai";return{k:"review",p:"ÔN TẬP",a:n,b:"",m:"👏 Chúc mừng bạn đã ôn xong "+n.toLowerCase()+"!"}}
if(k.length)return{k:"lesson",a:lesTx(k),b:v,m:"🎉 Chúc mừng bạn đã hoàn thành "+(k.length>3?k.length+" bài":"Bài "+k.join(", "))+" · "+v+"!"};return{k:"level",a:v,b:"",m:"🏅 Chúc mừng bạn lên bục nhận bằng khen "+v+"!"}}
function setupHtml(){if(window.GoUI)return GoUI.html({C:C,P:P,H:H,M:MODES,E:E,R:R,stats:stats,words:words,pool:pool,lv:VCWlv,ls:lessonName});var st=stats(),pl=pool(),n=Math.min(pl.length,C.cnt>0?C.cnt:1e9),pct=st.tot?Math.round(st.mast/st.tot*100):0,o="";
o+='<button class="sbk" type="button" data-nav="#on-tap">‹ Ôn tập</button><header class="go-hero"><span class="ot-badge">LUYỆN GÕ</span><h2>Luyện gõ từ vựng HSK1–6 <small>打字练习</small></h2><p>🎮 <b>Mọt vượt ải:</b> gõ đúng thì cô bé Mọt đá vỏ chuối, giẫm nấm, nhảy qua hàng rào và hố nước, nhặt bút, sách, tẩy, cặp; gõ sai thì ngã xuống và phải gõ lại. Về đích: học theo bài thì qua cổng chào hoàn thành bài, học cả cấp HSK thì lên bục nhận bằng khen từ tay công chúa! Từ sai vẫn được ghi lại và nhắc ôn đúng lúc.</p><div class="go-st"><div><small>TỔNG SỐ TỪ</small><b>'+st.tot.toLocaleString("vi-VN")+'</b></div><div><small>ĐÃ THUỘC</small><b>'+st.mast+'</b></div><div><small>CẦN ÔN HÔM NAY</small><b>'+st.due+'</b></div><div><small>TIẾN ĐỘ</small><b>'+pct+'%</b><div class="go-bar"><i style="width:'+pct+'%"></i></div></div></div></header>';
o+='<section class="go-card"><h3><em>1</em>Chọn nguồn từ</h3><div class="go-row">';
for(var lv=1;lv<=6;lv++)o+='<button type="button" class="go-ch'+(C.src===""+lv?" on":"")+'" data-a="src" data-v="'+lv+'">HSK '+lv+'<small>'+st.lvm[lv][1]+'/'+st.lvm[lv][0]+' từ thuộc</small></button>';
var nw=0;for(var l2=1;l2<=6;l2++)words(l2).forEach(function(x){var p=P[x.id];if(p&&p[2]>0&&p[0]<4)nw++});
o+='<button type="button" class="go-ch'+(C.src==="due"?" on":"")+'" data-a="src" data-v="due">🔁 Cần ôn hôm nay<small>'+st.due+' từ đến hạn</small></button><button type="button" class="go-ch'+(C.src==="wrong"?" on":"")+'" data-a="src" data-v="wrong">❌ Từ hay sai<small>'+nw+' từ</small></button></div>';
if(/^\d$/.test(C.src)){var lv2=+C.src,ns=Object.keys(VCWlv(lv2)),cs=Object.keys(C.sel).length;o+='<div class="go-lab">CHỌN BÀI (không chọn = cả HSK '+lv2+')</div><div class="go-tool"><span>Đã chọn '+cs+'/'+ns.length+' bài</span><button type="button" data-a="all">Chọn tất cả</button><button type="button" data-a="none">Bỏ chọn</button></div><div class="go-ls">';
ns.forEach(function(n){var m=st.lsm[lv2+"."+n]||[0,0];o+='<button type="button" class="go-ch'+(C.sel[n]?" on":"")+'" data-a="les" data-v="'+n+'" title="'+E(lessonName(lv2,+n))+'">Bài '+n+'<small>'+m[0]+' từ · '+m[1]+' thuộc</small></button>'});o+='</div>'}
o+='</section><section class="go-card"><h3><em>2</em>Chọn màn chơi</h3><div class="go-modes">';
Object.keys(MODES).forEach(function(k){var m=MODES[k];o+='<button type="button" class="go-ch'+(C.mode===k?" on":"")+'" data-a="mode" data-v="'+k+'"><b>'+m[0]+' '+m[1]+'</b><small>'+m[2]+'</small></button>'});
o+='</div></section><section class="go-card"><h3><em>3</em>Tuỳ chọn</h3>';
var seg=function(lab,a,cur,opts){var r='<div class="go-lab">'+lab+'</div><div class="go-row">';opts.forEach(function(x){r+='<button type="button" class="go-ch'+(String(cur)===String(x[0])?" on":"")+'" data-a="'+a+'" data-v="'+x[0]+'">'+x[1]+'</button>'});return r+'</div>'};
o+=seg("CHẤM PINYIN","tone",C.tone,[[0,"Bỏ qua dấu thanh"],[1,"Phải đúng thanh điệu"]])+'<div class="go-tool" style="margin-top:6px">Gõ có dấu (nǐ hǎo) hoặc số thanh (ni3 hao3) đều được. Chữ ü gõ là ü, v hoặc u.</div>'+seg("SỐ TỪ MỖI LƯỢT","cnt",C.cnt,[[10,"10 từ"],[20,"20 từ"],[50,"50 từ"],[0,"Tất cả"]])+seg("THỨ TỰ","ord",C.ord,[["rand","Ngẫu nhiên"],["seq","Theo bài"],["weak","Từ yếu trước"]]);
o+='</section><div class="go-go"><span><b>'+n+'</b> từ sẽ luyện'+(pl.length>n?' (trong '+pl.length+')':'')+(pl.length?'':' · chưa có từ nào trong nguồn này')+'</span><button type="button" class="go-b" data-a="start"'+(pl.length?'':' disabled')+'>🎮 Vào chơi</button></div>';
if(H.length){o+='<section class="go-card" style="margin-top:14px"><h3>🕘 Các lượt gần đây</h3><div class="go-hs">'+H.map(function(h){var d=new Date(h.t);return'<div><span>'+d.getDate()+'/'+(d.getMonth()+1)+' · '+E(h.l)+' · '+E(MODES[h.m][1])+'</span><b>'+h.ok+'/'+h.n+' đúng · '+h.s+' điểm</b></div>'}).join("")+'</div></section>'}
return o}
function VCWlv(lv){return[null,VCW1,VCW2,VCW3,VCW4,VCW5,VCW6][lv]}
function nsyl(w){return hzN(w.h).length}
var SHELL=null;function shellOff(){SHELL=null}
function qHtml(){var m=S.mode;return'<div class="gt-nav"><button class="go-b g2" type="button" data-a="quit">‹ Luyện gõ từ vựng HSK1-6</button><span>'+E(MODES[m][0]+" "+MODES[m][1])+'</span><button class="go-sm" type="button" data-a="snd" id="gmSnd" aria-label="Bật tắt âm thanh trò chơi"></button></div><div class="go-q gm-q2"><div class="go-top" id="gmTop"></div><div class="gm-cv" id="gmSlot"></div><div class="go-pr" id="gmPr"></div><input class="go-in" id="goIn" type="text" inputmode="text" enterkeyhint="go" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="'+(m==="mh"?"zh-CN":"en")+'" placeholder="'+(m==="mh"?"Gõ chữ Hán để nhảy…":"Gõ pinyin để nhảy…")+'" aria-label="Câu trả lời"><div class="go-help" id="gmHelp" aria-label="Chèn ký tự">'+(m==="mh"?"":["ü","1","2","3","4"].map(function(c){return'<button type="button" data-a="ins" data-v="'+c+'">'+c+'</button>'}).join(""))+'</div><div class="go-act" id="gmAct"></div><div id="gmFb" aria-live="polite"></div></div>'}
function qFill(){var q=S.q[S.i],w=q.w,m=S.mode,o="",ok=S.rec.filter(function(r){return r.ok}).length,g=function(i){return document.getElementById(i)},over=S.state==="over",l=S.last;
g("gmTop").innerHTML='<span>Ải '+(S.i+1)+'/'+S.q.length+'</span><span class="gm-hp" aria-label="Còn '+S.hp+' tim">'+[1,2,3].map(function(k){return'<i class="'+(k<=S.hp?"":"off")+'">♥</i>'}).join("")+'</span><span>✔ '+ok+' · ✘ '+(S.rec.length-ok)+' · '+S.pts+' đ</span>';
g("gmSnd").textContent=window.MotGame&&MotGame.sound?"🔊 Tiếng":"🔇 Tắt tiếng";
var meta='<span class="tag">'+E(w.t||"Từ vựng")+' · HSK'+q.lv+' · Bài '+q.n+(m==="mp"?' · '+nsyl(w)+' chữ Hán':'')+'</span>';
if(m==="mp")o='<div class="vi">'+E(w.m)+'</div>'+meta;
else if(m==="hp")o='<div class="hz">'+E(w.h)+'</div><div>'+meta+' <button class="go-sm" type="button" data-a="say">🔊 Nghe</button></div>';
else if(m==="lp")o='<button class="go-sp" type="button" data-a="say" aria-label="Nghe lại">🔊</button><span class="tag">Nghe và gõ pinyin · '+nsyl(w)+' chữ</span>';
else o='<div class="vi">'+E(w.m)+'</div><div class="py">'+E(alts(w.p)[0]||w.p)+'</div>'+meta;
if(g("gmPr").dataset.k!==S.i+"|"+S.cp+"|"+over){g("gmPr").dataset.k=S.i+"|"+S.cp+"|"+over;g("gmPr").innerHTML=over?'<div class="vi">Mọt hết tim rồi! 💫</div><span class="tag">'+(S.cp?"Chơi lại từ lá cờ ở ải "+(S.cp+1):"Chơi lại từ đầu nhé")+'</span>':o}
var f="";if(l){var ans='<b class="gm-z">'+E(l.w.h)+'</b> <b>'+E(l.w.p)+'</b> · '+E(l.w.m);f=l.ok?'<div class="go-fb ok gm-fb2"><div>✔ '+ans+'</div></div>':'<div class="go-fb bad gm-fb2"><div>'+(l.skip?"💡 Đáp án: ":"✘ Bạn gõ <b>"+E(l.given)+"</b>. Đáp án: ")+ans+'</div>'+(over?"":'<small>Gõ lại từ này để nhảy qua nhé!</small>')+'</div>'}
g("gmFb").innerHTML=f;var i=g("goIn");i.style.display=g("gmHelp").style.display=over?"none":"";i.classList.toggle("bad",S.state==="anim"&&l&&!l.ok);i.classList.toggle("ok",S.state==="anim"&&!!l&&!!l.ok);
var act=over?'<button class="go-b" type="button" data-a="retry">↻ Chơi lại</button><button class="go-b g2" type="button" data-a="quit">Chọn bài khác</button>':'<button class="go-b g2" type="button" data-a="hint"'+(S.hint||S.tries?' disabled':'')+'>💡 Gợi ý (−5 điểm)</button><button class="go-b g2" type="button" data-a="skip"'+(S.tries?' disabled':'')+'>Xem đáp án</button><button class="go-b" type="button" data-a="check">Nhảy! ↵</button>';if(g("gmAct").dataset.h!==act){g("gmAct").dataset.h=act;g("gmAct").innerHTML=act}
window.MotGame&&MotGame.mount(g("gmSlot"),S)}
function resHtml(){var n=S.q.length,ok=S.rec.filter(function(r){return r.ok}).length,sc=Math.round(S.pts/(n*10)*100),acc=Math.round(ok/n*100),sec=Math.round((Date.now()-S.t0)/1000),bad=S.rec.filter(function(r){return!r.ok}),
msg=sc>=90?"Xuất sắc! 🏆":sc>=75?"Rất tốt! 👏":sc>=50?"Khá ổn, ôn thêm chút nữa nhé 💪":"Cần luyện thêm, đừng nản nhé 🌱";
var o='<div class="gt-nav"><button class="go-b g2" type="button" data-a="quit">‹ Luyện gõ từ vựng HSK1-6</button></div><div class="go-q"><div class="gm-cv" id="gmSlot"></div><div class="go-res"><span class="ot-badge">KẾT QUẢ · '+E(S.label)+'</span><div class="go-sc">'+sc+'<small>/100</small></div><h3 style="margin:8px 0 0">'+S.goal.m+'<br>'+msg+'</h3></div><div class="go-kp"><div><b>'+ok+'/'+n+'</b><small>Số câu đúng</small></div><div><b>'+acc+'%</b><small>Tỷ lệ đúng</small></div><div><b>'+Math.floor(sec/60)+"p "+sec%60+'s</b><small>Thời gian</small></div></div>';
if(bad.length){o+='<h3 style="margin:6px 0">📌 Từ cần ôn ('+bad.length+')</h3><div class="go-wl">'+bad.map(function(r){var w=r.q.w;return'<div class="go-wi"><span class="h">'+E(w.h)+'</span><span><b>'+E(w.p)+'</b><small>'+E(w.m)+'</small>'+(r.given?'<small class="x">Bạn gõ: '+E(r.given)+'</small>':'')+'</span><button class="go-sm" type="button" data-a="say2" data-v="'+E(w.h)+'" aria-label="Nghe">🔊</button></div>'}).join("")+'</div>'}else o+='<p style="text-align:center">Không sai từ nào, quá đỉnh! 🎉</p>';
o+='<div class="go-act">'+(bad.length?'<button class="go-b" type="button" data-a="redo">🔁 Luyện lại từ sai</button>':'')+'<button class="go-b g2" type="button" data-a="again">↻ Làm lại lượt này</button><button class="go-b g2" type="button" data-a="quit">Chọn bài khác</button></div></div>';return o}
function R(){var r=document.getElementById("goRoot");if(!r)return;if(S&&!S.done){if(SHELL!==S||!document.getElementById("gmSlot")){r.innerHTML=qHtml();SHELL=S}qFill();var i=document.getElementById("goIn");if(S.state==="ask"){if(i&&document.activeElement!==i)i.focus({preventScroll:true});if(S.mode==="lp"&&!S.said){S.said=1;var s0=S;setTimeout(function(){if(S===s0&&!S.done)say(S.q[S.i].w.h,.7)},S.i?650:250)}}return}
SHELL=null;r.innerHTML=S?resHtml():setupHtml();if(S&&window.MotGame)MotGame.mount(document.getElementById("gmSlot"),S)}
function later(f,ms,run){var s0=S,d=0,go=function(){if(!d&&S===s0){d=1;f()}};if(window.MotGame)run(go);else setTimeout(go,ms)}
function grade(given,skip){var q=S.q[S.i],w=q.w,ok=!skip&&(S.mode==="mh"?hzOk(given,w.h):pyOk(given,w.p,S.strict)),first=!S.tries,pts=ok&&first?(S.hint?5:10):0,id=q.id,p=P[id]||[0,day(),0,0];
if(first){if(ok){p[3]++;p[0]=S.hint?Math.max(1,p[0]):Math.min(5,Math.max(1,p[0]+1));p[1]=day()+INT[p[0]]}else{p[2]++;p[0]=1;p[1]=day()}
P[id]=p;save();S.pts+=pts;S.rec.push({q:q,ok:ok,pts:pts,given:given,skip:!!skip})}
S.last={ok:ok,w:w,given:given,skip:!!skip};var i=document.getElementById("goIn");
if(ok){S.state="anim";R();if(S.mode!=="lp")say(w.h,.8);later(function(){if(i)i.value="";next()},800,function(cb){MotGame.jump(S.i,pts,cb)});return}
S.tries++;if(i)i.value="";if(skip){R();say(w.h,.8);return}
S.hp--;S.state="anim";R();later(function(){S.state=S.hp>0?"ask":"over";R();if(S.hp>0)say(w.h,.8)},900,function(cb){MotGame.fall(S.i,S.hp<=0,cb)})}
function retry(){S.i=S.cp;S.rec=S.rec.slice(0,S.cp);S.pts=S.rec.reduce(function(a,r){return a+r.pts},0);S.hp=3;S.tries=S.hint=S.said=0;S.last=null;S.state="ask";window.MotGame&&MotGame.back(S.cp);R()}
function check(){if(S.state!=="ask")return;var i=document.getElementById("goIn"),v=(i&&i.value||"").trim();if(!v){i&&i.focus();return}
if(S.mode==="mh"&&!hzN(v)){toast("Hãy gõ chữ Hán (bật bàn phím tiếng Trung).");return}grade(v,false)}
function next(){S.i++;S.tries=0;S.hint=0;S.said=0;if(S.i>=S.q.length){S.i=S.q.length-1;S.state="win";R();var ok=S.rec.filter(function(r){return r.ok}).length;H.unshift({t:Date.now(),l:S.label,m:S.mode,n:S.q.length,ok:ok,s:Math.round(S.pts/(S.q.length*10)*100)});save();later(function(){setTimeout(function(s0){if(S===s0){S.done=1;R()}},1500,S)},300,function(cb){MotGame.win(cb)});return}
S.state="ask";if(S.i%10===0){S.cp=S.i;S.hp=3;window.MotGame&&MotGame.flag()}R()}
function hint(){if(S.state!=="ask")return;var q=S.q[S.i],w=q.w,i=document.getElementById("goIn");if(S.hint||!i)return;S.hint=1;var h=S.mode==="mh"?hzN(w.h).charAt(0):pyN(alts(w.p)[0]).l.slice(0,2);i.value=h;i.focus();var b=document.querySelector('[data-a="hint"]');if(b)b.disabled=true;S.pts=Math.max(0,S.pts);toast("Gợi ý: "+h+"…")}
function ins(c){var i=document.getElementById("goIn");if(!i)return;var s=i.selectionStart==null?i.value.length:i.selectionStart,e=i.selectionEnd==null?s:i.selectionEnd;i.value=i.value.slice(0,s)+c+i.value.slice(e);i.focus();i.setSelectionRange(s+c.length,s+c.length)}
document.addEventListener("click",function(e){var b=e.target.closest("#v-go [data-a]");if(!b)return;var a=b.dataset.a,v=b.dataset.v;
if(a==="src"){C.src=v;C.sel={};R()}else if(a==="les"){if(C.sel[v])delete C.sel[v];else C.sel[v]=1;R()}else if(a==="all"){Object.keys(VCWlv(+C.src)).forEach(function(n){C.sel[n]=1});R()}else if(a==="none"){C.sel={};R()}
else if(a==="mode"){C.mode=v;R()}else if(a==="tone"){C.tone=+v;R()}else if(a==="cnt"){C.cnt=+v;R()}else if(a==="ord"){C.ord=v;R()}
else if(a==="start"){var pl=build(pool());if(pl.length)start(pl,srcLabel())}
else if(a==="check")check();else if(a==="retry")retry();else if(a==="snd"){if(window.MotGame){MotGame.toggle();qFill()}}else if(a==="skip"){if(S.state==="ask"&&!S.tries)grade("",true)}else if(a==="hint")hint();else if(a==="ins")ins(v);else if(a==="next")next();
else if(a==="say")say(S.q[S.i].w.h,.7);else if(a==="say2")say(v,.7);
else if(a==="quit"){S=null;R()}
else if(a==="again"){var l=S.label;start(build(pool()),l)}
else if(a==="redo"){var bad=S.rec.filter(function(r){return!r.ok}).map(function(r){return r.q}),l2=S.label+" · từ sai";start(shuf(bad),l2)}});
document.addEventListener("keydown",function(e){var v=document.getElementById("v-go");if(!v||v.hidden||!S||S.done)return;if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();if(S.state==="ask")check();else if(S.state==="over")retry()}});
document.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest("#v-go .gm-q2 button");if(b&&S&&!S.done&&b.dataset.a!=="retry")e.preventDefault()});document.addEventListener("mousedown",function(e){var b=e.target.closest&&e.target.closest("#v-go .gm-q2 button");if(b)e.preventDefault()});
window.goRender=function(){R()};
if(location.hash==="#luyen-go")R();
})();
