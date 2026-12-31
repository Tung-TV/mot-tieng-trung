/* Âm thanh riêng cho từng bộ thủ — tổng hợp bằng Web Audio, không cần tệp âm thanh */
(function(){
var MAP="1:fanfare 2:knock:.8 3:drip 4:slide 5:honk 6:reel 7:knock:1.3 8:pop:.8 9:voice 10:step:1.3 11:whoosh 12:swish 13:creak 14:cloth 15:ice 16:knock:.7 17:growl:.6 18:blade 19:stomp 20:cloth:.8 21:clink 22:thud:1.2 23:thud:.9 24:stamp:1.2 25:rattle 26:stamp 27:waves 28:clink:.7 29:slide:1.2 30:pop 31:bell:.7 32:thud 33:page 34:step 35:turtle 36:chime 37:boing 38:sparkle 39:baby 40:knock:.9 41:twang 42:chick 43:bear 44:ghost 45:sprout 46:mountain 47:water 48:hammer 49:sparkle:.9 50:cloth:1.1 51:cloth:.9 52:silk 53:rain 54:step:.8 55:bell 56:arrow:1.1 57:bow 58:mouse:.7 59:sparkle:1.2 60:step:1.1 61:heart 62:blade:.8 63:creak:1.2 64:clap 65:crack 66:knock:1.1 67:pen 68:pour 69:chop 70:chime:1.4 71:buzzer 72:sun 73:voice:1.2 74:chime:.9 75:rustle 76:sigh 77:whistle 78:cackle 79:stomp:.9 80:buzzer:1.2 81:beep:1.2 82:flap:.7 83:hum:1.5 84:blow 85:water:1.1 86:fire 87:eagle 88:laugh 89:car 90:sawwood 91:chop:1.2 92:elephant 93:cow 94:dog 95:magic 96:jade 97:knock:.55 98:clink:1.1 99:bee 100:party 101:hum 102:tractor 103:step:.9 104:cough 105:spur 106:crunch:.7 107:bite 108:clink:.9 109:eye 110:blade:1.2 111:arrow 112:stone 113:bell:.5 114:step:.6 115:rustle:.8 116:cave 117:march 118:bamboo 119:pour:.8 120:silk:1.2 121:glug 122:splash 123:sheep 124:flap 125:cane 126:jingle 127:dig 128:ping 129:pen:1.2 130:sizzle 131:gong:1.4 132:sparkle:1.1 133:fanfare:.8 134:pound 135:tongue 136:step:1.2 137:ship 138:shield 139:gecko 140:rustle:1.2 141:tiger 142:hiss 143:drip:.6 144:car:1.2 145:cloth:.7 146:creak:.7 147:eye:.8 148:rhino 149:voice:.9 150:mountain:1.3 151:rattle:.8 152:pig 153:lion 154:coins 155:cracker 156:run 157:step:.7 158:hiya 159:car:.9 160:sizzle:1.2 161:dragon 162:step:1.4 163:fanfare:1.1 164:glug:.8 165:wheel 166:bell:1.3 167:metal 168:munch 169:creak:.9 170:thud:.8 171:cat 172:hen 173:rain:1.2 174:rustle:.9 175:buzzer:.8 176:boing:1.3 177:drum:1.3 178:drum:1.7 179:rustle:1.1 180:sing 181:knock:.5 182:fan 183:dove 184:boil 185:cow:1.35 186:sparkle:.8 187:horse 188:rattle:1.2 189:bell:1.6 190:comb 191:fight 192:glug:1.2 193:boil:.8 194:ghost:.8 195:bubbles 196:bird 197:pour:1.2 198:deer 199:rustle:.7 200:rustle:1.3 201:fanfare:.9 202:rustle:1.5 203:fire:.7 204:pen:.8 205:frog 206:gong 207:drum 208:mouse 209:pig:1.2 210:beep:.8 211:chomp 212:dragon 213:turtle:.8 214:flute";
var ANIM={shake:"tiger lion dragon growl bear rhino elephant thud stomp car tractor hammer stamp buzzer fight pound shield gong metal",
hop:"dog cow sheep pig mouse hen chick frog cat baby bird boing pop laugh gecko bee dove squeak knock cough cane voice hiya bonk beep cackle fanfare party",
sway:"wind rustle cloth silk fan blow sigh mountain sing flute hum sprout page bamboo pen comb whoosh creak",
swim:"water waves splash ship turtle bubbles hiss glug pour boil plop cave slide",
flap:"flap eagle",
pulse:"heart bell chime sparkle jade sun magic ping eye coins jingle cracker ice clink drip fire sizzle ghost bite crunch chomp munch tongue",
spin:"reel wheel",
drop:"rain snow",
slash:"blade arrow bow twang swish chop crack sawwood dig",
step:"step run march spur"};
var AN={};Object.keys(ANIM).forEach(function(a){ANIM[a].split(" ").forEach(function(k){AN[k]=a})});
var PE={fire:"🔥",rain:"💧",water:"💧",drip:"💧",waves:"🌊",splash:"💦",heart:"❤️",blade:"⚡",arrow:"💨",bow:"💨",tiger:"💢",lion:"💢",dragon:"🔥",growl:"💢",bear:"💢",rhino:"💢",elephant:"💢",wind:"🍃",rustle:"🍃",cloth:"🍃",sun:"☀️",chime:"🌙",jade:"✨",sparkle:"✨",magic:"✨",bell:"🔔",jingle:"🔔",gong:"🔔",coins:"🪙",cracker:"🎉",party:"🎉",fanfare:"🎉",step:"👣",run:"👣",march:"👣",bee:"🍯",bird:"🎵",dove:"🪶",flap:"🪶",eagle:"🪶",ghost:"👻",cackle:"✨",bubbles:"🫧",ice:"❄️",snow:"❄️",crunch:"❄️",drum:"🥁",flute:"🎶",sing:"🎶",pig:"🐽",fan:"🌀",wheel:"⚙️",reel:"🎣"};
var M={};MAP.split(" ").forEach(function(s){var a=s.split(":");M[+a[0]]={k:a[1],p:a[2]?+a[2]:1}});
function kind(n){var m=M[n]||{k:"pluck",p:1};return {k:m.k,p:m.p,a:AN[m.k]||"jelly",e:PE[m.k]||"♪"}}
var PENT=[0,2,4,7,9];
function nt(i,b){return (b||261.63)*Math.pow(2,(PENT[i%5]+12*Math.floor(i/5))/12)}
function mk(ac,out){
var sr=ac.sampleRate,nb=ac.createBuffer(1,sr*2,sr),dd=nb.getChannelData(0),seed=7;
function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
for(var i=0;i<dd.length;i++)dd[i]=rnd()*2-1;
function O(t,ty,f0,f1,d,v,x){x=x||{};var o=ac.createOscillator(),g=ac.createGain(),p=g.gain,a=x.a||.01,s=x.s||0,last=o;
o.type=ty;o.frequency.setValueAtTime(f0,t);if(f1&&f1!=f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);
if(x.vr){var l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=x.vr;lg.gain.value=x.vd||f0*.03;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.1)}
if(x.f){var f=ac.createBiquadFilter();f.type=x.ft||"lowpass";f.frequency.setValueAtTime(x.f,t);if(x.f2)f.frequency.exponentialRampToValueAtTime(x.f2,t+d);f.Q.value=x.q||1;last.connect(f);last=f}
if(x.am){var m=ac.createGain(),lf=ac.createOscillator(),lg2=ac.createGain();m.gain.value=1-x.ad;lf.frequency.value=x.am;lg2.gain.value=x.ad;lf.connect(lg2);lg2.connect(m.gain);lf.start(t);lf.stop(t+d+.1);last.connect(m);last=m}
p.setValueAtTime(1e-4,t);p.linearRampToValueAtTime(v,t+a);if(s)p.setValueAtTime(v,t+d*s);p.exponentialRampToValueAtTime(1e-4,t+d);
last.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)}
function N(t,d,v,ft,f0,f1,q,x){x=x||{};var s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=g.gain,a=x.a||.005,last=f;
s.buffer=nb;s.loop=true;f.type=ft;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+d);f.Q.value=q||1;s.connect(f);
if(x.am){var m=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();m.gain.value=1-x.ad;lf.frequency.value=x.am;lg.gain.value=x.ad;lf.connect(lg);lg.connect(m.gain);lf.start(t);lf.stop(t+d+.1);f.connect(m);last=m}
p.setValueAtTime(1e-4,t);p.linearRampToValueAtTime(v,t+a);if(x.s)p.setValueAtTime(v,t+d*x.s);p.exponentialRampToValueAtTime(1e-4,t+d);
last.connect(g);g.connect(out);s.start(t,rnd()*1.5);s.stop(t+d+.05)}
function V(t,f,d,v,f1,f2,x){x=x||{};var o=ac.createOscillator(),g=ac.createGain(),p=g.gain,a=x.a||.04,l=ac.createOscillator(),lg=ac.createGain();
o.type="sawtooth";o.frequency.setValueAtTime(f,t);if(x.f1)o.frequency.exponentialRampToValueAtTime(x.f1,t+d);
l.frequency.value=x.vr||5.5;lg.gain.value=f*(x.vd||.015);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.1);
[[f1,7],[f2,9]].forEach(function(z){var b=ac.createBiquadFilter();b.type="bandpass";b.frequency.value=z[0];b.Q.value=z[1];o.connect(b);b.connect(g)});
p.setValueAtTime(1e-4,t);p.linearRampToValueAtTime(v*3,t+a);p.setValueAtTime(v*3,t+d*.7);p.exponentialRampToValueAtTime(1e-4,t+d);g.connect(out);o.start(t);o.stop(t+d+.05)}
function B(t,f,d,v){[1,2.76,5.4].forEach(function(m,i){O(t,"sine",f*m,0,d/(1+i),v/(1+i*1.5),{a:.002})})}
function mt(t,f,d,v){[1,1.58,2.33,3.8].forEach(function(m,i){O(t,"triangle",f*m,0,d/(1+i*.6),v/(1+i*.8),{a:.002})})}
function th(t,p,v){O(t,"sine",120*p,45*p,.35,.7*(v||1),{a:.003});N(t,.12,.3*(v||1),"lowpass",600,200,1,{a:.002})}
function st(t,n,g,p,v){for(var i=0;i<n;i++){var tt=t+i*g;N(tt,.06,(v||.35),"lowpass",600*p,250,1,{a:.004});O(tt,"sine",(90+(i%2)*15)*p,60,.1,.3*(v||.35)/.35)}}
function tg(t,p){O(t,"sawtooth",85*p,55*p,1.3,.5,{a:.08,s:.55,f:700,f2:250,q:2,am:28,ad:.5,vr:3,vd:3});O(t,"sawtooth",170*p,100*p,1.2,.25,{a:.08,s:.5,f:1800,f2:500,q:1,am:30,ad:.6});N(t,1.3,.35,"bandpass",900,300,1.2,{a:.1,s:.5,am:28,ad:.6})}
var R={
beep:function(t,p){O(t,"triangle",523*p,0,.35,.3);O(t+.18,"triangle",659*p,0,.4,.3);O(t+.01,"sine",1046*p,0,.25,.08)},
pluck:function(t,p){O(t,"triangle",p,0,.5,.3)},
fanfare:function(t,p){[523,659,784,1046].forEach(function(f,i){O(t+i*.12,"square",f*p,0,i>2?.6:.16,.18,{a:.01,f:3000})});B(t+.4,2093*p,.9,.12);N(t+.4,.4,.12,"highpass",6000,0,.7,{a:.05})},
party:function(t,p){R.fanfare(t,p*1.2);N(t+.5,.5,.3,"bandpass",1500,4500,2,{a:.05,s:.5})},
knock:function(t,p){[0,.16].forEach(function(d,i){O(t+d,"sine",(i?320:260)*p,(i?250:200)*p,.13,.5);N(t+d,.03,.25,"bandpass",2200,0,1.5)})},
bamboo:function(t,p){[0,.17,.34].forEach(function(d,i){O(t+d,"sine",(520-i*40)*p,(420-i*30)*p,.2,.45,{a:.002});O(t+d,"sine",1040*p,0,.08,.1);N(t+d,.03,.2,"bandpass",3000,0,2)});R.rustle(t+.45,1.2)},
cane:function(t,p){[0,.45,.9].forEach(function(d){O(t+d,"sine",300*p,220*p,.12,.5);N(t+d,.03,.25,"bandpass",1800,0,1.5)})},
drip:function(t,p){O(t,"sine",1400*p,500*p,.18,.35,{a:.003});O(t+.01,"sine",2800*p,1000*p,.08,.08);O(t+.38,"sine",1100*p,420*p,.2,.25,{a:.003});N(t+.38,.03,.1,"bandpass",3000,0,2)},
slide:function(t,p){O(t,"sine",1500*p,200*p,.9,.3,{a:.02,vr:6,vd:20});O(t,"triangle",3000*p,400*p,.9,.08)},
honk:function(t,p){[0,.32].forEach(function(d){O(t+d,"sawtooth",400*p,320*p,.28,.28,{f:1400,f2:700,q:3,a:.03,vr:20,vd:8})})},
reel:function(t,p){var tt=0,g=.04;for(var i=0;i<9;i++){N(t+tt,.02,.3,"highpass",3000,0,1);O(t+tt,"square",1800*p,0,.012,.1);tt+=g;g*=1.18}O(t+tt+.05,"sine",900*p,300*p,.2,.35,{a:.004})},
wheel:function(t,p){var tt=0,g=.025;for(var i=0;i<16;i++){N(t+tt,.015,.25,"highpass",2500,0,1);O(t+tt,"square",1400*p,0,.01,.08);tt+=g;g*=1.13}B(t+tt+.05,1568,.5,.15)},
voice:function(t,p){V(t,220*p,.45,.3,800,1250,{f1:260*p,a:.05});V(t+.5,260*p,.4,.3,500,2300,{f1:200*p,a:.04})},
sing:function(t,p){[0,2,4,7,4].forEach(function(s,i){V(t+i*.26,nt(s,261.63)*p*1,.3,.28,800,1250,{a:.04,vr:5.5,vd:.02})})},
laugh:function(t,p){for(var i=0;i<3;i++)V(t+i*.22,170*p,.15,.4,600,1100,{f1:140*p,a:.01})},
baby:function(t,p){for(var i=0;i<5;i++)V(t+i*.12,(560+i*15)*p,.09,.4,800,2400,{f1:480*p,a:.005})},
cackle:function(t,p){for(var i=0;i<5;i++)V(t+i*.12,520*p,.1,.4,700,1800,{f1:380*p,a:.01});B(t+.7,2000*p,.6,.15)},
hiya:function(t,p){V(t,260*p,.25,.5,900,1300,{f1:180*p,a:.005});R.swish(t+.18,1)},
step:function(t,p){st(t,4,.2,p)},run:function(t,p){st(t,8,.1,p,.3)},
march:function(t,p){st(t,4,.24,p,.5);for(var i=0;i<8;i++)N(t+1+i*.03,.03,.1,"highpass",3000,0,1)},
spur:function(t,p){st(t,5,.2,p,.25);for(var i=0;i<5;i++)O(t+i*.2,"sine",3200+i*100,0,.2,.12,{a:.001})},
whoosh:function(t,p){N(t,.7,.4,"bandpass",300,3000,1,{a:.25,s:.3});O(t,"sine",300*p,900*p,.7,.1,{a:.2})},
swish:function(t,p){N(t,.28,.4,"bandpass",1500,6000,1.5,{a:.04});N(t+.3,.22,.3,"bandpass",5000,1500,1.5,{a:.03})},
blade:function(t,p){R.swish(t,p);B(t+.25,2400*p,.7,.16)},
arrow:function(t,p){N(t,.25,.35,"bandpass",800,5000,2,{a:.02});O(t+.28,"sine",140*p,60*p,.2,.5);O(t+.28,"triangle",480*p,470*p,.5,.12,{vr:30,vd:10})},
bow:function(t,p){O(t,"sawtooth",196*p,185*p,.6,.3,{a:.002,f:2500,f2:300,q:1});N(t+.05,.15,.3,"bandpass",2000,6000,2)},
twang:function(t,p){O(t,"triangle",300*p,300*p,.9,.35,{a:.002,vr:22,vd:12,f:2500,f2:400})},
creak:function(t,p){O(t,"sawtooth",180*p,260*p,.8,.25,{a:.05,s:.5,f:900,q:8,vr:35,vd:30});O(t+.2,"sawtooth",230*p,170*p,.5,.2,{a:.05,f:800,q:8,vr:30,vd:20});N(t,.8,.08,"bandpass",800,500,3,{a:.1})},
cloth:function(t,p){N(t,.18,.4,"lowpass",2500,300,.8,{a:.02});N(t+.2,.14,.3,"lowpass",2000,300,.8,{a:.02})},
silk:function(t,p){N(t,.5,.25,"bandpass",6000,2500,1,{a:.12,s:.3});B(t+.2,1760*p,.5,.08)},
flap:function(t,p){for(var i=0;i<6;i++)N(t+i*.07,.06,.25*(1-i*.1),"bandpass",700-i*30,400,1,{a:.01})},
eagle:function(t,p){O(t,"sawtooth",2200*p,1500*p,.9,.2,{a:.05,s:.5,f:4000,q:2,vr:12,vd:100});N(t,.9,.1,"highpass",4000,0,.7,{a:.1,s:.5})},
dove:function(t,p){[0,.4,.8].forEach(function(d){V(t+d,330*p,.35,.3,500,900,{f1:260*p,a:.1})});R.flap(t+1.2,1)},
bird:function(t,p){var f=[2400,2900,2600,3100];for(var i=0;i<4;i++)O(t+i*.11,"sine",f[i]*p,(f[i]+900)*p,.08,.22,{a:.005})},
hen:function(t,p){[0,.12,.24].forEach(function(d,i){O(t+d,"square",900*p,600*p,.05,.15,{f:2500,q:2})});V(t+.4,420*p,.25,.3,900,2000,{f1:360*p})},
chick:function(t,p){for(var i=0;i<4;i++)O(t+i*.1,"sine",3000*p,4200*p,.07,.2,{a:.004})},
mouse:function(t,p){[0,.14,.3].forEach(function(d,i){O(t+d,"sine",(2400+i*300)*p,3600*p,.09,.22,{a:.005})})},
frog:function(t,p){[0,.22].forEach(function(d){O(t+d,"square",130*p,110*p,.18,.25,{f:600,q:4,am:60,ad:.7})});O(t+.5,"sine",400*p,700*p,.08,.2)},
dog:function(t,p){[0,.28].forEach(function(d){V(t+d,300*p,.16,.4,700,1400,{f1:150*p,a:.005,vr:.1});N(t+d,.08,.25,"bandpass",1200,500,2)})},
cat:function(t,p){V(t,450*p,.18,.4,800,2000,{f1:700*p,a:.02});V(t+.18,700*p,.4,.4,700,1800,{f1:380*p,a:.01})},
cow:function(t,p){V(t,105*p,.35,.4,450,950,{f1:135*p});V(t+.3,135*p,1,.45,420,900,{f1:88*p,a:.02,vr:4})},
sheep:function(t,p){V(t,350*p,.9,.4,850,1600,{vr:26,vd:.07,f1:310*p})},
pig:function(t,p){V(t,190*p,.14,.4,450,900);V(t+.15,300*p,.22,.4,500,2200,{f1:150*p});N(t+.42,.2,.3,"bandpass",700,350,2)},
horse:function(t,p){V(t,620*p,.35,.35,1200,2500,{f1:1100*p,a:.03,vr:8});V(t+.33,1100*p,.7,.35,1100,2400,{f1:480*p,a:.02,vr:10});N(t,.9,.08,"bandpass",2000,1000,1);for(var i=0;i<4;i++){O(t+1.1+i*.13,"sine",(i%2?200:260),150,.08,.4);N(t+1.1+i*.13,.02,.2,"bandpass",2000,0,1.5)}},
deer:function(t,p){[0,.14,.4,.54].forEach(function(d,i){O(t+d,"sine",(i%2?220:280),180,.08,.4);N(t+d,.02,.2,"bandpass",2200,0,1.5)});B(t+.7,1320*p,.9,.15)},
elephant:function(t,p){O(t,"sawtooth",400*p,750*p,.9,.3,{a:.05,s:.6,f:2500,q:3,vr:14,vd:20});N(t,.9,.15,"bandpass",1500,2500,2,{a:.1,s:.5})},
tiger:function(t,p){tg(t,p)},
lion:function(t,p){tg(t,p*1.3);R.growl(t+.9,1)},
dragon:function(t,p){tg(t,p*.6);N(t,1.5,.3,"bandpass",300,2500,.8,{a:.3,s:.4});for(var i=0;i<12;i++)N(t+.2+i*.1,.02,.25,"highpass",4000,0,1)},
growl:function(t,p){O(t,"sawtooth",70*p,50*p,.9,.45,{a:.05,s:.5,f:500,f2:200,am:22,ad:.5});N(t,.9,.15,"lowpass",500,200,1,{am:22,ad:.5})},
bear:function(t,p){R.growl(t,p*1.2);V(t+.8,150*p,.5,.3,400,800,{f1:110*p})},
rhino:function(t,p){R.growl(t,.8);N(t+.8,.15,.3,"bandpass",500,300,2);N(t+1,.15,.3,"bandpass",500,300,2)},
turtle:function(t,p){O(t,"sine",220*p,120*p,.5,.4,{a:.04});O(t+.55,"sine",260*p,140*p,.5,.35,{a:.04});O(t+1.1,"sine",200*p,110*p,.45,.3,{a:.04})},
hiss:function(t,p){N(t,.9,.35,"highpass",5500,7000,.7,{a:.08,s:.5});N(t,.9,.25,"bandpass",7000,6000,2,{a:.08,s:.5})},
bubbles:function(t,p){for(var i=0;i<7;i++)O(t+i*.09+(i%3)*.02,"sine",(500+i%4*180)*p,(1000+i%4*300)*p,.07,.25,{a:.003})},
bee:function(t,p){O(t,"sawtooth",230*p,235*p,.9,.2,{a:.05,s:.7,f:1400,q:2,vr:8,vd:15})},
gecko:function(t,p){[0,.7].forEach(function(d){O(t+d,"square",900,500,.05,.25,{f:2500});O(t+d+.2,"square",700,380,.07,.25,{f:2000});O(t+d+.3,"square",130,100,.2,.15,{f:500,am:50,ad:.7})})},
bell:function(t,p){B(t,660*p,1.4,.35)},
chime:function(t,p){B(t,880*p,1,.25);B(t+.18,1175*p,1,.25);B(t+.36,1568*p,1.2,.25)},
jade:function(t,p){B(t,1320*p,1.2,.3);B(t+.12,1760*p,1.2,.25)},
sun:function(t,p){[523,659,784,1046,1319].forEach(function(f,i){B(t+i*.1,f*p,1.2,.2)});N(t+.2,.9,.12,"highpass",6000,9000,.7,{a:.3,s:.4})},
ping:function(t,p){B(t,1760*p,.6,.3);B(t+.3,1760*p,.6,.12);B(t+.6,1760*p,.6,.05)},
eye:function(t,p){B(t,1568*p,.5,.2);N(t+.3,.04,.15,"bandpass",3000,0,2)},
sparkle:function(t,p){for(var i=0;i<7;i++)B(t+i*.07,nt(i+5,523)*p,.5,.16)},
magic:function(t,p){for(var i=0;i<8;i++)B(t+i*.07,nt(i+3,392)*p,.6,.12);O(t,"sine",300*p,2000*p,.6,.1,{a:.1});N(t+.2,.7,.1,"highpass",6000,9000,.7,{a:.3,s:.3})},
ice:function(t,p){for(var i=0;i<8;i++){O(t+i*.07,"sine",3000+rnd()*2000,0,.12,.12);N(t+i*.07,.01,.2,"highpass",6000,0,1)}},
coins:function(t,p){for(var i=0;i<3;i++){O(t+i*.08,"sine",(2800+i*250)*p,0,.3,.2);O(t+i*.08,"sine",(4200+i*300)*p,0,.2,.1)}},
jingle:function(t,p){for(var i=0;i<8;i++){O(t+i*.06,"sine",2400+rnd()*1200,0,.35,.14,{a:.002});O(t+i*.06,"sine",5000+rnd()*800,0,.2,.06)}},
clink:function(t,p){[0,.12].forEach(function(d,i){O(t+d,"sine",2400*p*(1+i*.12),0,.25,.2,{a:.001});O(t+d,"sine",3600*p,0,.15,.1);O(t+d,"sine",1600*p,0,.2,.08)})},
metal:function(t,p){mt(t,380*p,.9,.3);N(t,.03,.3,"highpass",3000,0,1)},
shield:function(t,p){mt(t,260*p,.9,.3);th(t,.8,.6)},
gong:function(t,p){[1,1.5,2,2.76].forEach(function(m,i){O(t,"sine",110*p*m,0,2.2/(1+i*.5),.3/(1+i*.4),{a:.01,vr:.8,vd:1})});N(t,.3,.2,"lowpass",800,200,1)},
hammer:function(t,p){[0,.3,.6].forEach(function(d){N(t+d,.03,.3,"bandpass",2000,0,1.5);O(t+d,"triangle",1800*p,0,.5,.12);O(t+d,"sine",300,200,.1,.4)})},
stone:function(t,p){[0,.2].forEach(function(d){N(t+d,.03,.35,"bandpass",2500,0,1.5);O(t+d,"sine",900*p,600*p,.05,.4)})},
stamp:function(t,p){O(t,"sine",90*p,50*p,.25,.6);N(t,.03,.4,"bandpass",1800,0,1.5);B(t+.12,1568*p,.5,.18)},
thud:function(t,p){th(t,p)},
stomp:function(t,p){th(t,p*.8,1);th(t+.22,p*.7,1)},
bonk:function(t,p){O(t,"sine",300*p,200*p,.12,.5)},
pop:function(t,p){O(t,"sine",700*p,180*p,.08,.5,{a:.002});N(t,.01,.3,"bandpass",2500,0,2);O(t+.2,"sine",600*p,170*p,.08,.5,{a:.002})},
boing:function(t,p){O(t,"sine",300*p,500*p,.5,.4,{vr:14,vd:60})},
rattle:function(t,p){for(var i=0;i<10;i++){O(t+i*.045+rnd()*.02,"triangle",(1500+rnd()*1500)*p,0,.04,.18,{a:.002});N(t+i*.045,.01,.12,"bandpass",4000,0,1)}},
rustle:function(t,p){for(var i=0;i<14;i++)N(t+i*.06+rnd()*.03,.07,.18,"bandpass",(4000+rnd()*3000)*Math.min(p,1.4),0,1.2,{a:.015})},
page:function(t,p){N(t,.2,.3,"bandpass",3000,6000,1,{a:.02});N(t+.3,.2,.25,"bandpass",3500,6500,1,{a:.02})},
pen:function(t,p){for(var i=0;i<3;i++)N(t+i*.18,.15,.2,"bandpass",3500*p,5000*p,2.5,{a:.03})},
comb:function(t,p){N(t,.35,.2,"highpass",3000,6000,.8,{a:.05,s:.5});for(var i=0;i<12;i++)N(t+i*.025,.01,.15,"highpass",5000,0,1)},
crunch:function(t,p){for(var i=0;i<5;i++){N(t+i*.07,.05,.4,"bandpass",(1800+rnd()*1500)*p,800,1,{a:.002});O(t+i*.07,"sine",200*p,100,.04,.2)}},
bite:function(t,p){R.crunch(t,1);th(t+.45,1.5,.5)},
munch:function(t,p){R.crunch(t,.8);R.crunch(t+.5,.9)},
chomp:function(t,p){[0,.3].forEach(function(d){th(t+d,2,.5);R.crunch(t+d,1.2)})},
crack:function(t,p){N(t,.02,.5,"highpass",2000,0,1);O(t,"square",1200,400,.03,.2);N(t+.06,.02,.3,"highpass",2500,0,1)},
chop:function(t,p){O(t,"sine",160*p,60*p,.2,.6);N(t,.06,.5,"bandpass",1500,500,1);O(t+.01,"square",700,300,.05,.15)},
sawwood:function(t,p){for(var i=0;i<5;i++)N(t+i*.16,.14,.3,"bandpass",900+i*50,1800,3,{a:.02,am:70,ad:.7})},
dig:function(t,p){N(t,.25,.4,"bandpass",500,1500,1,{a:.03});th(t+.25,1,.6);N(t+.5,.25,.35,"bandpass",500,1500,1,{a:.03});th(t+.75,.9,.5)},
pound:function(t,p){for(var i=0;i<3;i++){th(t+i*.3,.9,.8);N(t+i*.3+.05,.2,.2,"bandpass",600,400,2)}},
pour:function(t,p){N(t,1,.25,"highpass",3500,5500,.8,{a:.05,s:.7});R.rustle(t,.7)},
glug:function(t,p){for(var i=0;i<5;i++)O(t+i*.17,"sine",(420-i*30)*p,260*p,.14,.35,{a:.005})},
boil:function(t,p){for(var i=0;i<14;i++)O(t+i*.1+rnd()*.05,"sine",(250+rnd()*300)*p,(500+rnd()*500)*p,.06,.2,{a:.003});N(t,1.5,.12,"lowpass",800,500,.8,{a:.2,s:.6})},
water:function(t,p){for(var i=0;i<28;i++){var t0=t+i*.055;N(t0,.09,.12,"bandpass",(500+rnd()*900)*p,0,3,{a:.01});if(i%3==0)O(t0,"sine",(300+rnd()*600)*p,(700+rnd()*500)*p,.05,.08)}N(t,1.6,.1,"bandpass",900,0,.5,{a:.2,s:.7})},
waves:function(t,p){N(t,1.8,.4,"bandpass",400,1500,.6,{a:.7,s:.3});N(t+.8,1,.2,"highpass",3000,1500,.7,{a:.1,s:.3})},
splash:function(t,p){N(t,.5,.4,"bandpass",1800,600,.8,{a:.005});R.bubbles(t+.1,1)},
rain:function(t,p){for(var i=0;i<60;i++)N(t+i*.022+(i%5)*.004,.03,.1+(i%3)*.04,"highpass",(3500+(i%7)*300)*Math.min(p,1.3),0,.7);N(t,1.5,.1,"highpass",4000,0,.7,{a:.2,s:.7})},
fire:function(t,p){for(var i=0;i<18;i++)N(t+rnd()*1.4,.015+rnd()*.02,.3,"highpass",2500+rnd()*3000,0,1);N(t,1.5,.18,"lowpass",400*p,200,.5,{a:.1,s:.6});O(t,"sine",60,40,.3,.4)},
wind:function(t,p){N(t,1.6,.4,"bandpass",300,900,2.5,{a:.5,s:.3});N(t+.6,1.2,.3,"bandpass",900,350,2.5,{a:.3})},
blow:function(t,p){N(t,.8,.4,"bandpass",900,2500,1.2,{a:.15,s:.3})},
fan:function(t,p){O(t,"sawtooth",90,110,1,.1,{am:35,ad:.8,f:800});N(t,1.1,.3,"bandpass",900,1400,.7,{a:.15,s:.5,am:35,ad:.5})},
snow:function(t,p){R.crunch(t,.7)},
mountain:function(t,p){[0,.45,.9].forEach(function(d,i){O(t+d,"sawtooth",146*p,138*p,.7,.22/(1+i*.7),{a:.1,s:.4,f:500/(1+i*.3),q:1})})},
cave:function(t,p){[0,.5,1].forEach(function(d,i){O(t+d,"sine",900-i*100,400,.15,.3/(1+i)); B(t+d,1100,.6,.08/(1+i))});N(t,1.8,.1,"lowpass",300,200,1,{a:.5,s:.5})},
sprout:function(t,p){O(t,"sine",350*p,900*p,.22,.4,{a:.01});R.rustle(t,1);B(t+.2,1400*p,.5,.12)},
ghost:function(t,p){V(t,300*p,1.4,.3,400,800,{f1:450*p,a:.3,vr:5,vd:.04});O(t,"sine",210*p,300*p,1.2,.1,{a:.2,vr:5,vd:10})},
hum:function(t,p){O(t,"sine",110*p,0,1.2,.35,{a:.1,s:.6,am:3,ad:.1});O(t,"sine",220*p,0,1.2,.15,{a:.1,s:.6});O(t,"sine",330*p,0,1.2,.08,{a:.1,s:.6})},
buzzer:function(t,p){O(t,"sawtooth",120*p,110*p,.45,.35,{a:.01,s:.9,f:900,q:1});O(t,"square",125*p,0,.45,.1,{a:.01,s:.9,f:700})},
whistle:function(t,p){O(t,"sine",2900,3100,.6,.25,{a:.03,s:.7,vr:35,vd:60})},
sigh:function(t,p){N(t,1,.3,"bandpass",700,350,.8,{a:.3,s:.2});V(t+.1,180*p,.8,.15,500,1000,{f1:140,a:.2})},
cough:function(t,p){[0,.25,.5].forEach(function(d){N(t+d,.1,.35,"bandpass",600,400,1,{a:.01});V(t+d,150,.1,.3,500,900,{a:.005})})},
tongue:function(t,p){N(t,.25,.4,"bandpass",500,2000,3,{a:.02,am:25,ad:.8});O(t+.05,"sine",300,500,.15,.2,{vr:30,vd:40})},
heart:function(t,p){[0,.8].forEach(function(d){O(t+d,"sine",70,45,.15,.8,{a:.005});O(t+d+.18,"sine",60,40,.13,.6,{a:.005})})},
clap:function(t,p){for(var i=0;i<3;i++){N(t+i*.28,.07,.5,"bandpass",1400,1100,.8,{a:.002});N(t+i*.28+.012,.05,.35,"highpass",2500,0,1)}},
sizzle:function(t,p){N(t,1.4,.3,"highpass",4500*Math.min(p,1.2),0,.7,{a:.1,s:.6,am:40,ad:.8});for(var i=0;i<8;i++)N(t+rnd()*1.2,.01,.3,"highpass",3000,0,1)},
cracker:function(t,p){for(var i=0;i<8;i++){N(t+i*.1+rnd()*.05,.03,.55,"bandpass",1800+rnd()*800,500,1,{a:.001});O(t+i*.1,"sine",150,60,.05,.3)}},
car:function(t,p){O(t,"sawtooth",70*p,150*p,.7,.3,{a:.05,s:.7,f:500,f2:1400,q:1.5,am:30,ad:.4});N(t,.7,.15,"lowpass",500,900);O(t+.8,"square",440*p,0,.13,.15,{f:1500});O(t+.98,"square",440*p,0,.13,.15,{f:1500})},
tractor:function(t,p){O(t,"sawtooth",55,60,1,.35,{a:.05,s:.8,f:350,q:1,am:14,ad:.6});N(t,1,.15,"lowpass",400,300,1,{am:14,ad:.6})},
ship:function(t,p){O(t,"sawtooth",98,96,1.1,.3,{a:.06,s:.6,f:420,q:1});O(t,"sawtooth",147,144,1.1,.2,{a:.06,s:.6,f:420,q:1});N(t+.8,1.2,.12,"bandpass",500,900,.6,{a:.3})},
drum:function(t,p){[0,.3,.45].forEach(function(d,i){O(t+d,"sine",150*p,60*p,.25,.7,{a:.002});N(t+d,.03,.25,"bandpass",1500,0,1)})},
flute:function(t,p){[0,.35,.7].forEach(function(d,i){var f=[880,988,1175][i]*p;O(t+d,"sine",f,0,.4,.3,{a:.06,s:.6,vr:5.5,vd:f*.01});N(t+d,.4,.06,"bandpass",f,0,4,{a:.06,s:.6})})},
fight:function(t,p){R.blade(t,1);th(t+.35,1.2,.6);R.blade(t+.55,1.1)},
beepx:function(){}
};
var g=function(k,t,p){(R[k]||R.pluck)(t,p||1)};g.has=function(k){return !!R[k]};return g
}
var TR={sawwood:3,flap:2.6,pen:2.2,water:2.2,rustle:1.9,fan:1.6,whoosh:1.7,swish:1.6,page:1.6,cloth:1.6,silk:1.6,mountain:1.3,tongue:1.6,boil:1.7,mouse:1.3,chick:1.4,frog:1.4,bubbles:1.3,bird:1.3,sigh:1.4,gecko:1.2,blow:1.5,crunch:1.4,munch:1.5,rain:1.4,jingle:1.4,coins:1.2,rattle:1.5};
var AC=null,master=null,bus=null,vol=.8,on=true;
function ctx(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();var c=AC.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=6;master=AC.createGain();master.gain.value=vol;master.connect(c);c.connect(AC.destination)}
if(AC.state==="suspended")AC.resume();return AC}
function play(n){if(!on)return null;var ac=ctx();if(!ac)return null;stop();var m=M[n]||{k:"pluck",p:1};bus=ac.createGain();bus.gain.value=TR[m.k]||1;bus.connect(master);var g=mk(ac,bus),t=ac.currentTime+.03;
if(m.k==="pluck"){var f=nt(n%15,261.63*(1+Math.floor(n/60)*.25));g("pluck",t,f);g("pluck",t+.18,f*1.5)}else g(m.k,t,m.p);return kind(n)}
function stop(){if(bus&&AC){try{var b=bus;b.gain.setTargetAtTime(0,AC.currentTime,.03);setTimeout(function(){try{b.disconnect()}catch(e){}},400)}catch(e){}bus=null}}
window.BTS={play:play,stop:stop,kind:kind,mk:mk,M:M,nt:nt,setOn:function(v){on=!!v;if(!on)stop()},isOn:function(){return on}};
})();

