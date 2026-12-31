/* Chuyển động THEO VÙNG cho từng bộ thủ: ảnh đứng yên, chỉ phần liên quan đến bộ thủ cử động (WebGL biến dạng cục bộ + hạt vẽ chồng) */
(function(){
var TAU=Math.PI*2,S=Math.sin,Co=Math.cos;
function sm(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
function bp(p,a,b){return p<=a||p>=b?0:S((p-a)/(b-a)*Math.PI)}
function fr(x){return x-Math.floor(x)}
function mouth(p){if(p<.14)return sm(p/.14);if(p<.58)return 1;if(p<.7)return 1-sm((p-.58)/.12);return 0}
var CUR={
 sin:function(p){return S(p*TAU)},
 sin01:function(p){return .5-.5*Co(p*TAU)},
 bounce:function(p){return Math.abs(S(p*Math.PI))},
 jaw:function(p){return mouth(fr(p))},
 jawi:function(p){return 1-mouth(fr(p))},
 chop:function(p){p=fr(p);return p<.12?sm(p/.12):p<.2?1:p<.5?1-sm((p-.2)/.3):0},
 blink:function(p){p=fr(p);return Math.min(1,bp(p,.46,.6)+.7*bp(p,.66,.76))},
 beat:function(p){p=fr(p);return bp(p,0,.13)+.7*bp(p,.2,.34)},
 flick:function(p){p=fr(p);return bp(p,0,.3)},
 pulse:function(p){p=fr(p);return bp(p,0,.6)},
 wave:function(p){return 1}
};
function E(o){var e={c:"sin",per:1.6,ph:0,sh:0,f:.35,reg:[.5,.5,.2,.2],pv:null,dx:0,dy:0,ang:0,shr:0,sx:0,sy:0,wx:0,wy:0,wf:3,wg:3};for(var k in o)e[k]=o[k];if(!e.pv)e.pv=[e.reg[0],e.reg[1]];return e}
/* các kiểu vùng chuyển động */
function J(cx,cy,rx,ry,dy,inv,per){return E({c:inv?"jawi":"jaw",per:per||1.4,reg:[cx,cy,rx,ry],sh:1,f:.22,dy:dy})}
function B(cx,cy,rx,ry,dx,dy,per,ph){return E({c:"sin",per:per||1.6,ph:ph||0,reg:[cx,cy,rx,ry],dx:dx,dy:dy})}
function R(cx,cy,rx,ry,deg,px,py,per,ph){return E({c:"sin",per:per||1.4,ph:ph||0,reg:[cx,cy,rx,ry],ang:deg,pv:[px==null?cx:px,py==null?cy:py]})}
function Pu(cx,cy,rx,ry,a,per,px,py){return E({c:"sin01",per:per||1.3,reg:[cx,cy,rx,ry],sx:a,sy:a,pv:[px==null?cx:px,py==null?cy:py]})}
function Sw(cx,cy,rx,ry,amp,per,ph){return E({c:"sin",per:per||1.8,ph:ph||0,reg:[cx,cy,rx,ry],shr:amp,pv:[cx,cy+ry*.85]})}
function W(cx,cy,rx,ry,wx,wy,fx,fy,per){return E({c:"wave",per:per||1.6,reg:[cx,cy,rx,ry],wx:wx,wy:wy,wf:fx||3,wg:fy||3})}
function Ch(cx,cy,rx,ry,dy,deg,px,py,per){return E({c:"chop",per:per||.9,reg:[cx,cy,rx,ry],dy:dy,ang:deg||0,pv:[px==null?cx:px,py==null?cy:py]})}
function Bl(cx,cy,rx,ry){return E({c:"blink",per:1.5,reg:[cx,cy,rx,ry],sy:-.88,f:.3})}
function Be(cx,cy,rx,ry,a,per){return E({c:"beat",per:per||.85,reg:[cx,cy,rx,ry],sx:a,sy:a})}
function Gr(cx,cy,rx,ry,a,per,px,py){return E({c:"sin",per:per||1.5,reg:[cx,cy,rx,ry],sx:a*.8,sy:a,pv:[px==null?cx:px,py==null?cy+ry*.6:py]})}
function Fw(cx,cy,rx,ry,px,py,per,a){return E({c:"sin01",per:per||.5,reg:[cx,cy,rx,ry],sx:-(a||.14),pv:[px,py]})}
function Sl(cx,cy,rx,ry,dx,dy,per){return E({c:"bounce",per:per||1.2,reg:[cx,cy,rx,ry],dx:dx,dy:dy})}
/* hạt vẽ chồng: [loại, x0,y0,x1,y1, số lượng, màu?] */
function P(t,x0,y0,x1,y1,n,o){return {t:t,r:[x0,y0,x1,y1],n:n||6,o:o||{}}}
var SPEC={};
function F(n,idea,fx,pt){SPEC[n]={d:idea,e:fx||[],p:pt||[]}}
/*SPEC_BEGIN*/
F(1,"Bé trên bục vẫy cúp, pháo giấy rơi",[B(.5,.2,.14,.2,0,-.03,.9)],[P("conf",.2,.02,.8,.45,9)]);
F(2,"Lá tre đung đưa, gấu trúc ôm cây",[Sw(.72,.2,.22,.14,.1,1.8),Sw(.72,.5,.2,.1,.09,2,1)],[]);
F(3,"Giọt nước rơi xuống, mặt nước gợn sóng",[Gr(.6,.42,.1,.2,.1,1.4)],[P("ring",.3,.8,.9,.93,3),P("drop",.45,.18,.55,.8,1,{life:1.4})]);
F(4,"Bé trượt xuống cầu trượt",[B(.6,.3,.14,.17,-.06,.12,1.5)],[P("star",.2,.05,.9,.5,2)]);
F(5,"Thiên nga lắc cổ, mặt nước gợn sóng",[R(.3,.22,.2,.16,5,.5,.45,2),W(.5,.88,.5,.1,.008,.012,6,4,2)],[P("ring",.1,.85,.9,.97,2)]);
F(6,"Cá đớp mồi, bong bóng nổi lên, rong lay",[R(.2,.27,.1,.08,14,.3,.27,.9),Sw(.92,.85,.06,.1,.12,2.2)],[P("bub",.12,.1,.4,.35,4)]);
F(7,"Hai mầm cây lớn dần trên hai tầng kệ",[Gr(.55,.28,.06,.07,.3,1.8),Gr(.66,.48,.06,.07,.3,1.8,.66,.52),Sw(.18,.88,.1,.07,.1,1.6)],[]);
F(8,"Cậu bé chớp mắt, chiếc mũ nhấp nhô",[Bl(.5,.62,.18,.04),B(.5,.2,.2,.15,0,-.015,1.2)],[]);
F(9,"Người bước đi, hai chân nhấc lên hạ xuống",[R(.5,.68,.4,.25,4,.5,.45,1.3),B(.5,.14,.1,.1,0,-.03,1.3)],[]);
F(10,"Bé giơ hai tay vẫy, bướm bay lượn",[R(.5,.2,.3,.16,4,.5,.3,1.1),B(.9,.5,.06,.05,.02,-.03,.8)],[]);
F(11,"Mũi tên chỉ lối trượt qua trượt lại, mây trôi",[B(.82,.2,.12,.07,-.04,0,1),B(.18,.18,.1,.05,.02,0,3)],[]);
F(12,"Gà con nhún nhảy trên các gốc cây",[B(.57,.4,.06,.07,0,-.035,.9),B(.9,.38,.05,.06,0,-.035,.9,.4),B(.27,.58,.05,.06,0,-.035,.9,.7)],[P("star",.4,.03,.65,.22,3)]);
F(13,"Cờ trên thành phấp phới, cây lay trong gió",[W(.62,.5,.05,.05,.012,.008,5,5,.9),Sw(.15,.72,.07,.08,.1,2),Sw(.27,.66,.06,.07,.09,1.7,1)],[]);
F(14,"Tấm khăn căng ra gợn sóng, tua rua lay",[W(.5,.6,.26,.18,.012,.012,4,3,1.6),Sw(.5,.83,.3,.05,.07,1.4)],[]);
F(15,"Tuyết rơi trên núi băng, băng lấp lánh",[],[P("snow",.04,.04,.96,.62,16),P("glint",.35,.4,.85,.88,1,{life:2.2})]);
F(16,"Ấm trà nhả hơi, nắp ấm rung",[B(.55,.14,.08,.05,0,-.012,.25)],[P("steam",.6,.02,.82,.2,5)]);
F(17,"Hà mã ngậm miệng rồi há ra",[J(.5,.74,.27,.14,-.12,true,1.5)],[]);
F(18,"Dao thái xuống thớt cắt rau củ",[Ch(.6,.4,.22,.26,.1,4,.5,.2,1)],[P("dust",.12,.7,.45,.85,2,{s:8})]);
F(19,"Cánh tay gồng cơ bắp phồng lên",[Pu(.62,.48,.2,.22,.1,1.1,.62,.6)],[P("star",.72,.05,.95,.3,3)]);
F(20,"Mẹ ru bé, trái tim nhỏ bay lên",[R(.5,.65,.35,.3,3,.5,.95,2)],[P("heart",.42,.42,.7,.62,2)]);
F(21,"Canh nóng bốc hơi, mặt canh gợn sóng",[W(.62,.66,.25,.07,.006,.008,5,6,2)],[P("steam",.4,.3,.8,.6,5)]);
F(22,"Bé vẫy tay, gấu bông nhún nhảy",[R(.78,.52,.1,.12,6,.78,.66,1),B(.4,.66,.07,.08,0,-.012,1.2)],[]);
F(23,"Bé nháy mắt, rương lấp lánh",[Bl(.78,.62,.1,.03)],[P("star",.42,.55,.68,.78,3)]);
F(24,"Mũi tên cắm hồng tâm rung lên",[R(.8,.28,.15,.15,2.5,.62,.45,.18)],[P("shock",.5,.25,.8,.5,6,{life:1.1})]);
F(25,"Khói hương bay lên, tay gieo quẻ",[R(.78,.82,.15,.1,3,.7,.85,1.2)],[P("steam",.78,.2,.94,.5,5)]);
F(26,"Cô gái chớp mắt, cúi chào nhẹ",[Bl(.46,.17,.07,.025),R(.5,.55,.25,.3,2,.5,.9,2.2)],[]);
F(27,"Dê nhảy trên vách đá, sóng vỗ, mặt trời lấp lánh",[B(.7,.1,.07,.05,0,-.02,.9),W(.8,.9,.2,.08,.01,.01,6,5,1.6),Pu(.92,.13,.06,.06,.1,2)],[]);
F(28,"Quai khóa nhấc lên rồi sập xuống",[J(.5,.2,.2,.15,-.05,false,1.6)],[P("star",.1,.1,.9,.5,3)]);
F(29,"Tay vẫy, hai bạn trượt qua trượt lại",[R(.2,.4,.12,.15,7,.2,.6,1),B(.7,.62,.1,.1,-.02,.04,1.3)],[]);
F(30,"Miệng há ra rồi ngậm lại, chữ Khẩu mở – đóng theo",[J(.5,.7,.3,.17,-.12,true,1.4)],[]);
F(31,"Cờ phấp phới, cây lay trong gió",[W(.62,.45,.05,.05,.012,.008,5,5,.9),Sw(.2,.7,.08,.08,.08,1.8)],[]);
F(32,"Mầm cây vươn lên, giun bò, mây trôi",[Gr(.5,.18,.12,.12,.2,1.8),W(.7,.92,.08,.05,.01,.01,8,6,.8),B(.2,.2,.1,.05,.03,0,4)],[]);
F(33,"Học giả chớp mắt, gật gù đọc sách",[Bl(.5,.62,.1,.03),R(.5,.62,.2,.2,2,.5,.85,2)],[]);
F(34,"Bước chân giậm xuống, cậu bé đi trên đường",[Ch(.75,.35,.12,.2,.04,0,.75,.2,1.3),B(.2,.5,.07,.12,.02,-.015,.8)],[P("dust",.6,.62,.9,.75,3,{s:9})]);
F(35,"Rùa thò đầu ra chớp mắt, mai phập phồng",[B(.14,.65,.08,.08,-.03,0,1.6),Bl(.15,.62,.05,.02),Pu(.55,.65,.3,.25,.02,2)],[]);
F(36,"Trăng sáng dần mờ dần, sao nhấp nháy",[Pu(.75,.2,.15,.17,.05,2.5),B(.95,.35,.05,.04,0,-.02,1)],[P("star",.05,.05,.95,.4,5)]);
F(37,"Người dang hai tay vẫy lên xuống",[R(.18,.62,.15,.07,-7,.3,.62,1),R(.82,.62,.15,.07,7,.7,.62,1)],[]);
F(38,"Cô gái thở nhẹ, hoa bên cạnh lay",[Sw(.93,.65,.05,.08,.12,1.5),R(.5,.3,.18,.2,2,.5,.55,2.4)],[]);
F(39,"Em bé chớp mắt, vẫy tay",[Bl(.45,.35,.14,.03),R(.8,.6,.15,.07,8,.65,.6,1)],[]);
F(40,"Khói bốc lên từ ống khói",[],[P("smoke",.6,.04,.8,.26,5)]);
F(41,"Quả dọi đung đưa trong tay",[R(.35,.55,.06,.12,12,.35,.4,1.2)],[]);
F(42,"Gà con chớp mắt, vỗ cánh nhỏ",[Bl(.5,.38,.15,.03),R(.25,.55,.08,.1,10,.3,.45,.5),R(.75,.55,.08,.1,-10,.7,.45,.5)],[]);
F(43,"Gấu chớp mắt, mồ hôi rơi",[Bl(.5,.22,.16,.03)],[P("sweat",.62,.15,.76,.4,2)]);
F(44,"Cương thi nhảy tại chỗ, bùa phấp phới",[B(.5,.5,.2,.45,0,-.03,.9),W(.5,.2,.05,.06,.01,.01,6,5,.7)],[]);
F(45,"Lá non đung đưa, nắng lấp lánh, chậu chớp mắt",[Sw(.5,.25,.3,.2,.08,1.8),Bl(.5,.88,.12,.03),Pu(.9,.12,.07,.07,.1,2)],[]);
F(46,"Thuyền lướt trên hồ, chim bay, nước gợn",[B(.87,.93,.08,.04,-.04,0,3),B(.85,.2,.07,.04,.02,-.02,.9),W(.6,.9,.4,.06,.008,.008,7,6,2)],[]);
F(47,"Dòng sông chảy, thuyền giấy nhấp nhô",[W(.5,.5,.35,.45,.008,.01,2,5,1.4),B(.5,.62,.07,.07,0,-.015,1.4)],[]);
F(48,"Người thợ đào đất, xẻng xúc xuống",[Ch(.6,.7,.2,.25,.05,-6,.6,.55,1.2)],[P("dust",.6,.88,.9,.97,3,{s:8})]);
F(49,"Hai bạn chớp mắt soi gương, gương lấp lánh",[Bl(.22,.37,.12,.03),Bl(.68,.37,.12,.03)],[P("star",.55,.05,.95,.3,2)]);
F(50,"Tấm khăn gợn nhẹ, tua rua lay, khăn chớp mắt",[Bl(.5,.38,.12,.03),Sw(.5,.83,.3,.05,.08,1.4),W(.5,.5,.35,.3,.01,.008,4,3,2)],[]);
F(51,"Áo và tất phơi đung đưa, mặt trời tỏa nắng",[R(.7,.55,.08,.1,6,.7,.38,1.1),R(.2,.55,.05,.08,6,.2,.4,1.3)],[P("ray",.62,.04,.78,.2,8,{life:1.6})]);
F(52,"Cuộn len lăn nhẹ, sợi len bay lượn",[W(.8,.35,.15,.2,.01,.01,3,3,1.8),R(.45,.55,.28,.4,3,.45,.55,2.4)],[]);
F(53,"Đèn lồng đung đưa, lá rung, người ngồi chớp mắt",[R(.58,.3,.04,.06,12,.58,.22,1),Sw(.2,.12,.1,.05,.1,1.6),Bl(.65,.62,.04,.02)],[]);
F(54,"Cậu bé sải chân chạy, bụi bay",[R(.55,.65,.35,.2,5,.5,.45,.5)],[P("dust",.05,.75,.4,.9,3,{s:9})]);
F(55,"Nhà sư chớp mắt, quanh người lấp lánh",[Bl(.5,.18,.1,.025)],[P("star",.05,.1,.95,.4,4,{c:"#ffd23f"})]);
F(56,"Cung thủ kéo cung, mũi tên lao đi",[B(.28,.4,.2,.05,-.12,0,1.4),Bl(.62,.3,.08,.025)],[]);
F(57,"Mũi tên bay vút tới bia, bia rung",[Sl(.5,.38,.22,.05,.1,0,1.3),R(.88,.4,.08,.1,4,.88,.5,.2)],[]);
F(58,"Nhím thở, quả táo trên lưng lắc lư",[B(.81,.08,.05,.05,0,-.015,.9),Pu(.5,.55,.35,.3,.02,2)],[]);
F(59,"Chim công xòe đuôi lay động, chớp mắt",[Sw(.7,.4,.28,.3,.05,2.2),Bl(.15,.36,.04,.03),Sw(.1,.2,.06,.08,.12,1)],[]);
F(60,"Cậu bé bước đi, cây bên đường lay",[B(.15,.76,.07,.12,.05,-.01,2.4),Sw(.1,.2,.07,.1,.08,1.8),Sw(.93,.2,.05,.1,.08,1.6)],[]);
F(61,"Trái tim đập thình thịch",[Be(.5,.55,.38,.4,.1,.85)],[]);
F(62,"Lưỡi qua lóe sáng, cán qua rung",[R(.35,.5,.3,.4,3,.7,.9,1.4)],[P("glint",.1,.3,.55,.65,1,{life:1.8}),P("star",.05,.05,.5,.35,3)]);
F(63,"Cậu bé vẫy tay trong nhà, quả táo lắc",[R(.82,.76,.07,.08,15,.77,.85,.6),B(.57,.1,.04,.04,0,-.012,1.1)],[]);
F(64,"Bàn tay vẫy",[R(.5,.5,.28,.4,6,.5,.9,1.3)],[]);
F(65,"Cành lá đung đưa, quả lắc lư",[Sw(.2,.2,.12,.1,.1,1.8),Sw(.8,.2,.12,.1,.1,1.6,1),B(.35,.55,.05,.05,0,.012,1.2)],[]);
F(66,"Tay vung gậy gõ xuống",[R(.2,.35,.15,.45,6,.15,.78,1)],[P("shock",.15,.02,.35,.2,6,{life:1})]);
F(67,"Học giả chớp mắt, vung bút",[Bl(.52,.22,.12,.03),R(.87,.4,.08,.15,8,.85,.6,1)],[]);
F(68,"Hơi cơm bốc lên, thùng gạo chớp mắt",[Bl(.4,.7,.12,.03)],[P("steam",.3,.28,.75,.48,4)]);
F(69,"Rìu bổ xuống khúc gỗ",[Ch(.35,.38,.22,.22,.06,-5,.35,.7,1.1)],[P("dust",.3,.8,.7,.95,2,{s:8})]);
F(70,"Biển chỉ đường lắc, cây bên đường lay",[R(.5,.18,.35,.1,4,.5,.3,1.5),R(.7,.55,.2,.07,-5,.5,.58,1.3),Sw(.1,.82,.06,.08,.1,1.8)],[]);
F(71,"Hai tay giơ ngăn lại, biển cấm lắc",[R(.15,.42,.1,.15,7,.15,.6,.6),R(.85,.42,.1,.15,-7,.85,.6,.6),R(.1,.12,.07,.07,8,.1,.2,.5)],[]);
F(72,"Mặt trời nhấp nhô to nhỏ, chớp mắt, tia nắng tỏa",[Pu(.5,.5,.4,.4,.04,1.6),Bl(.5,.38,.2,.03)],[]);
F(73,"Cái miệng mở ra khép lại như đang nói, bé chớp mắt",[J(.5,.68,.18,.08,.05,false,1.2),Bl(.47,.35,.2,.03)],[]);
F(74,"Trăng sáng dần mờ dần, sao nhấp nháy",[Pu(.45,.25,.13,.12,.1,2)],[P("star",.05,.05,.95,.5,6)]);
F(75,"Tán cây đung đưa, cây chớp mắt",[Bl(.5,.28,.2,.03),Sw(.5,.2,.4,.2,.03,2)],[]);
F(76,"Người mệt gục đầu, mồ hôi rơi",[R(.5,.15,.15,.13,4,.5,.3,1.8)],[P("sweat",.6,.1,.72,.3,1)]);
F(77,"Cảnh sát giơ biển dừng, chớp mắt",[R(.85,.3,.1,.12,6,.8,.42,.9),Bl(.5,.15,.12,.03)],[]);
F(78,"Phù thủy bay lơ lửng, sao phép lấp lánh",[R(.5,.1,.3,.1,3,.5,.2,2),Sw(.8,.7,.15,.2,.06,2)],[P("star",.05,.05,.95,.4,4)]);
F(79,"Lính vung chày",[R(.85,.15,.1,.18,10,.8,.38,.9),Bl(.45,.36,.1,.03)],[]);
F(80,"Biển cấm nhấp nhô, bàn tay lắc",[R(.5,.3,.2,.2,5,.5,.7,.7),Pu(.5,.5,.45,.45,.03,1.2)],[]);
F(81,"Hai bạn kiễng chân so chiều cao",[B(.25,.55,.1,.2,0,-.025,1,0),B(.65,.4,.1,.2,0,-.02,1,.5)],[]);
F(82,"Chiếc lông nhẹ đung đưa, tuyết lấp lánh",[Sw(.5,.5,.2,.3,.08,2)],[P("star",.05,.05,.95,.95,4)]);
F(83,"Trái tim nảy, bé vẫy tay",[Pu(.6,.1,.04,.04,.25,.8),R(.9,.55,.07,.1,8,.9,.7,.8)],[P("heart",.45,.05,.8,.25,2)]);
F(84,"Bé thổi hơi, gió cuộn xoáy",[W(.7,.4,.28,.3,.015,.02,4,3,1.2),Pu(.45,.5,.05,.05,.15,.8)],[]);
F(85,"Vòi nước nhỏ giọt, mặt nước gợn sóng",[W(.5,.85,.45,.1,.008,.01,5,4,1.6),W(.5,.62,.35,.3,.006,.006,3,3,1.8)],[P("drop",.1,.3,.22,.78,2,{life:1.3})]);
F(86,"Lửa cháy to rồi nhỏ, tia lửa bay lên",[Gr(.5,.6,.2,.3,.1,.8,.5,.85),W(.5,.55,.25,.3,.008,.006,4,3,.6)],[P("spark",.25,.2,.75,.8,8)]);
F(87,"Đại bàng vỗ cánh, chớp mắt",[R(.15,.1,.14,.1,6,.35,.2,.9),R(.88,.1,.14,.1,-6,.65,.2,.9),Bl(.52,.1,.08,.02)],[]);
F(88,"Bố nâng con lên xuống, tim bay",[B(.5,.2,.12,.12,0,-.035,1.1)],[P("heart",.35,.05,.65,.25,2)]);
F(89,"Xe chạy trên đường, cây lay",[B(.45,.15,.05,.05,.02,.02,1.2),Sw(.08,.2,.05,.08,.1,1.6),Sw(.92,.55,.05,.08,.1,1.9)],[]);
F(90,"Tấm gỗ lấp lánh, cánh gỗ hé mở",[R(.88,.5,.08,.4,4,.95,.5,2)],[P("glint",.1,.1,.9,.9,1,{life:2.2})]);
F(91,"Dao cắt lát bánh mì",[Ch(.85,.28,.07,.2,.1,-4,.85,.1,1.1)],[P("dust",.5,.8,.9,.95,2,{s:8})]);
F(92,"Voi vỗ tai, chớp mắt, vòi lay",[R(.85,.3,.1,.15,8,.8,.2,1.2),Bl(.4,.25,.05,.03),Sw(.35,.75,.12,.18,.06,1.5)],[]);
F(93,"Bò vẫy tai",[R(.1,.3,.1,.07,10,.28,.32,.9),R(.9,.3,.1,.07,-10,.72,.32,.9)],[]);
F(94,"Chó vẫy đuôi, vểnh tai",[R(.88,.72,.08,.12,12,.82,.8,.35),R(.62,.1,.06,.08,6,.6,.15,1)],[]);
F(95,"Mắt dưới mũ phù thủy chớp, sao lấp lánh",[Bl(.5,.55,.1,.025)],[P("star",.05,.05,.95,.6,6)]);
F(96,"Ánh sáng lướt qua viên ngọc, tua rua lay",[Sw(.5,.93,.05,.07,.15,1.2)],[P("glint",.2,.15,.8,.85,1,{life:2}),P("star",.3,.2,.75,.7,3)]);
F(97,"Dây dưa lay, ánh sáng lướt trên vỏ quả",[Sw(.75,.08,.12,.07,.12,1.5)],[P("glint",.1,.2,.7,.8,1,{life:2.2})]);
F(98,"Ánh sáng lướt trên mặt ngói",[],[P("glint",.1,.1,.9,.9,1,{life:2}),P("star",.15,.15,.85,.85,3)]);
F(99,"Ong bay quanh hũ mật, nơ lay",[B(.1,.12,.07,.05,.04,.03,1),R(.88,.17,.08,.08,8,.82,.15,1.2)],[]);
F(100,"Nến sinh nhật cháy lung linh, pháo giấy rơi",[Gr(.7,.12,.04,.06,.2,.35)],[P("conf",.05,.03,.95,.45,6),P("spark",.65,.05,.78,.18,3,{s:3})]);
F(101,"Cửa tủ lạnh mở ra rồi đóng lại",[R(.86,.45,.08,.38,8,.8,.45,2.4)],[P("star",.3,.3,.7,.7,2,{c:"#bfe8ff"})]);
F(102,"Trâu và người nông dân đi trên ruộng, lúa lay",[B(.9,.62,.07,.06,.02,0,2),R(.82,.6,.05,.08,5,.82,.7,1),Sw(.28,.35,.18,.1,.06,1.6)],[]);
F(103,"Các ngón chân ngọ nguậy, mây trôi",[Sw(.8,.82,.12,.1,.1,.8),B(.88,.15,.08,.04,.03,0,4)],[]);
F(104,"Bệnh nhân chớp mắt, cốc nước bốc hơi",[Bl(.47,.39,.1,.03)],[P("steam",.77,.45,.87,.6,2),P("sweat",.6,.3,.7,.5,1)]);
F(105,"Cao bồi chớp mắt, bước chân lắc lư, xương rồng lay",[Bl(.5,.18,.12,.03),R(.5,.72,.35,.25,3,.5,.5,1),Sw(.9,.78,.05,.1,.05,2)],[]);
F(106,"Tuyết rơi, người tuyết chớp mắt, cành tay vẫy",[Bl(.5,.2,.1,.03),R(.1,.52,.08,.1,10,.2,.6,1),R(.9,.52,.08,.1,-10,.8,.6,1)],[P("snow",.05,.05,.95,.9,14)]);
F(107,"Lá táo lay, ánh sáng lướt trên vỏ",[Sw(.7,.12,.08,.05,.15,1.4)],[P("glint",.1,.2,.9,.9,1,{life:2.2})]);
F(108,"Canh nóng bốc hơi, đũa khuấy",[R(.9,.1,.12,.1,8,.8,.2,.8)],[P("steam",.3,.12,.75,.3,5)]);
F(109,"Mắt chớp, con ngươi đảo",[Bl(.5,.5,.18,.2),B(.5,.5,.06,.06,.03,0,2)],[]);
F(110,"Tua đỏ trên ngọn giáo bay phấp phới, mũi giáo lóe sáng",[Sw(.15,.82,.1,.1,.1,1)],[P("glint",.2,.05,.7,.35,1,{life:1.6})]);
F(111,"Lông vũ ở đuôi tên rung, mũi tên lóe sáng",[W(.5,.82,.3,.15,.01,.01,4,3,.5)],[P("glint",.35,.05,.65,.25,1,{life:1.8})]);
F(112,"Cỏ trên vách lay, sỏi nhỏ lăn xuống",[Sw(.2,.07,.08,.04,.15,1.5),Sw(.9,.07,.06,.04,.15,1.3,1)],[P("drop",.5,.4,.9,.75,2,{c:"#a0a0ac",s:3})]);
F(113,"Nến trên bàn thờ cháy lung linh",[Gr(.17,.33,.03,.04,.25,.35),Gr(.85,.33,.03,.04,.25,.35),Gr(.62,.12,.04,.04,.2,.4)],[P("spark",.1,.15,.9,.35,5,{s:3})]);
F(114,"Bàn chân gấu ấn xuống đất, bụi bay",[Pu(.5,.5,.4,.35,.03,1.2)],[P("dust",.2,.75,.8,.95,3,{s:9})]);
F(115,"Bông lúa lay trong gió",[Sw(.5,.5,.4,.4,.06,1.8),Sw(.2,.12,.12,.08,.1,1.2)],[]);
F(116,"Thỏ thò lên khỏi hang, chớp mắt, tai vểnh",[B(.5,.82,.12,.14,0,-.04,1.4),R(.45,.7,.04,.1,6,.46,.82,.8)],[]);
F(117,"Cờ đỏ phấp phới, chiến sĩ chớp mắt",[W(.9,.18,.08,.07,.02,.012,5,5,.9),Bl(.5,.26,.12,.025)],[]);
F(118,"Gấu trúc nhai nhai, lá tre đung đưa",[B(.88,.88,.08,.08,0,-.02,1.2),Sw(.2,.15,.15,.1,.08,1.8),Sw(.7,.15,.15,.1,.08,1.6)],[]);
F(119,"Bông lúa mì đung đưa",[Sw(.25,.2,.12,.15,.08,1.6),Sw(.75,.2,.12,.15,.08,1.6,1),Sw(.5,.15,.08,.12,.06,1.8)],[]);
F(120,"Sợi tơ bay phấp phới, ánh sáng lướt qua",[W(.5,.9,.4,.1,.012,.012,4,4,1.4)],[P("glint",.2,.1,.8,.6,1,{life:2.4})]);
F(121,"Nước trong bình dập dềnh, giọt nước rơi",[W(.45,.75,.2,.1,.008,.01,5,4,1.2)],[P("drop",.05,.25,.15,.6,2)]);
F(122,"Cá bơi lội trong lưới",[B(.28,.18,.1,.07,.03,.01,1.6),B(.8,.14,.08,.07,-.03,.02,1.4,.5),B(.52,.4,.1,.07,.03,.02,1.5,.3)],[]);
F(123,"Cừu vẫy tai, há miệng kêu be",[R(.15,.45,.07,.08,10,.25,.45,1),R(.85,.45,.07,.08,-10,.75,.45,1),J(.5,.83,.07,.05,.025,false,1.4)],[]);
F(124,"Bướm vỗ cánh",[Fw(.27,.4,.25,.35,.5,.4,.45,.16),Fw(.73,.4,.25,.35,.5,.4,.45,.16)],[]);
F(125,"Cụ già gật đầu, chống gậy",[R(.2,.2,.12,.12,3,.2,.4,2),R(.3,.75,.1,.2,3,.35,.9,1.5)],[]);
F(126,"Ông già Noel chớp mắt, râu rung, cục bông lắc",[Bl(.5,.35,.2,.03),R(.93,.15,.05,.06,15,.88,.1,.8),Sw(.5,.65,.25,.1,.04,2)],[]);
F(127,"Mặt trời tỏa sáng, cày xới đất bụi bay",[Pu(.88,.12,.06,.06,.1,2),R(.5,.55,.3,.35,2,.5,.9,1.3)],[P("dust",.1,.75,.9,.9,3,{s:9})]);
F(128,"Tai vểnh nghe ngóng, sóng âm lan tỏa",[R(.75,.55,.12,.12,5,.7,.5,.8),Bl(.55,.43,.2,.03)],[P("ring",.82,.15,.98,.45,3,{life:1.5})]);
F(129,"Bút lông viết, bàn tay rung rung",[B(.5,.5,.4,.45,.012,.01,.55)],[]);
F(130,"Thịt nóng hổi bốc khói",[Pu(.5,.5,.3,.35,.02,1)],[P("steam",.3,.05,.8,.3,4)]);
F(131,"Quan chớp mắt, phe phẩy quạt",[Bl(.17,.2,.1,.025),R(.85,.3,.07,.1,6,.85,.4,.9)],[]);
F(132,"Cậu bé trong gương chớp mắt, bạn bên cạnh gật",[Bl(.5,.45,.17,.03),R(.95,.6,.06,.08,5,.95,.75,1)],[]);
F(133,"Bé giơ cờ trên đỉnh núi, mây trôi",[W(.7,.1,.1,.05,.02,.012,5,5,.9),R(.42,.13,.07,.07,10,.42,.2,.5),B(.1,.17,.08,.04,.03,0,4)],[]);
F(134,"Chày giã xuống cối",[Ch(.75,.2,.1,.25,.07,0,.75,.2,1)],[P("dust",.3,.55,.6,.65,2)]);
F(135,"Lưỡi thè ra thụt vào, kem lắc lư",[Pu(.5,.5,.3,.25,.04,1.3),R(.92,.12,.06,.1,6,.92,.2,.9)],[]);
F(136,"Hai bạn nhảy múa, nhấp nhô",[B(.3,.18,.07,.07,.01,-.02,1),B(.65,.18,.07,.07,-.01,-.02,1,.5),R(.5,.75,.3,.2,3,.5,.5,1)],[]);
F(137,"Thuyền nhấp nhô trên sóng",[R(.5,.55,.45,.3,2.5,.5,.9,2),W(.5,.9,.5,.08,.01,.012,7,5,1.4)],[]);
F(138,"Ánh sáng lướt trên mặt khiên",[],[P("glint",.15,.1,.85,.85,1,{life:2}),P("star",.2,.15,.8,.8,3)]);
F(139,"Tắc kè hoa chớp mắt, cuộn đuôi, màu lấp lánh",[Bl(.38,.3,.06,.04),R(.8,.82,.12,.1,8,.75,.7,1.3)],[P("glint",.1,.1,.9,.9,1,{life:2.2})]);
F(140,"Cỏ lay trong gió, ong bay quanh",[Sw(.25,.5,.2,.35,.07,1.6),Sw(.55,.5,.2,.35,.07,1.4,1),Sw(.8,.5,.15,.3,.07,1.8)],[]);
F(141,"Hổ ngậm miệng lại rồi há ra, chữ Hổ cử động theo hàm",[J(.78,.7,.22,.14,-.1,true,1.4)],[]);
F(142,"Sâu bò uốn mình, lắc đầu",[W(.9,.85,.1,.1,.012,.012,5,5,.8),R(.4,.15,.08,.08,8,.4,.25,.6)],[]);
F(143,"Giọt máu rơi xuống bát, gợn sóng",[Gr(.45,.18,.07,.1,.15,.8)],[P("drop",.43,.2,.55,.55,1,{c:"#d6203a",life:1.2}),P("ring",.3,.6,.7,.7,2)]);
F(144,"Xe chạy trên đường, cây lay",[B(.1,.75,.06,.05,.04,-.03,1.5),B(.9,.28,.04,.04,0,.03,1.2),Sw(.65,.8,.06,.08,.08,1.6)],[]);
F(145,"Tà áo bay trong gió",[Sw(.5,.6,.45,.4,.09,1.6),W(.5,.5,.4,.4,.01,.008,3,3,1.2)],[]);
F(146,"Nắp rương nhấc lên rồi đóng lại, vàng lấp lánh",[J(.5,.2,.4,.13,-.08,false,2)],[P("star",.05,.8,.95,.98,3,{c:"#ffe27a"})]);
F(147,"Cậu bé chớp mắt, khăn bay",[Bl(.52,.39,.15,.04),W(.9,.28,.07,.1,.01,.01,5,4,.8)],[]);
F(148,"Tê giác chớp mắt, vẫy tai, mặt trời nhấp nháy",[Bl(.34,.34,.05,.03),R(.88,.1,.06,.08,8,.88,.18,.9),Pu(.12,.15,.05,.05,.1,2)],[]);
F(149,"Miệng mở ra khép lại khi nói, sóng âm lan",[J(.5,.62,.18,.07,.04,false,.9)],[P("ring",.02,.3,.2,.6,2),P("ring",.8,.3,.98,.6,2)]);
F(150,"Đèn lồng đung đưa, tuyết rơi nhẹ",[R(.17,.58,.03,.05,12,.17,.52,1),R(.83,.58,.03,.05,-12,.83,.52,1.1),Sw(.1,.9,.06,.08,.08,2)],[P("snow",.1,.02,.9,.4,6)]);
F(151,"Lá đậu xanh vỗ như cánh quạt, đậu chớp mắt",[R(.18,.15,.14,.07,8,.38,.2,.5),R(.82,.15,.14,.07,-8,.62,.2,.5),Bl(.5,.4,.14,.03)],[]);
F(152,"Heo vẫy tai, đuôi xoắn, mũi hít hít",[R(.6,.12,.07,.08,10,.65,.18,.8),R(.9,.5,.05,.05,15,.88,.52,.6),Pu(.28,.35,.05,.04,.12,.7)],[]);
F(153,"Sư tử rung bờm, chớp mắt, vẫy đuôi",[Sw(.25,.25,.15,.2,.05,1.8),Bl(.27,.33,.08,.03),R(.92,.52,.06,.1,12,.85,.65,.9)],[]);
F(154,"Sóng vỗ, vỏ sò lấp lánh",[W(.5,.9,.5,.08,.01,.012,7,5,1.4),Pu(.5,.5,.35,.4,.02,1.8)],[P("star",.1,.1,.9,.6,4)]);
F(155,"Đèn lồng đỏ đung đưa, tua rua lay, sao lấp lánh",[R(.5,.5,.38,.45,2.5,.5,.08,1.6),Sw(.5,.9,.25,.07,.1,1.2)],[P("star",.05,.05,.95,.3,4)]);
F(156,"Người chạy vung tay vung chân",[R(.5,.7,.4,.25,4,.5,.5,.5),B(.5,.15,.1,.1,0,-.02,.5)],[]);
F(157,"Ngón chân ngọ nguậy, mây trôi",[Sw(.8,.82,.12,.1,.1,.9),B(.9,.15,.08,.04,.03,0,4)],[]);
F(158,"Võ sĩ ra đòn, băng đô bay, chớp mắt",[R(.15,.28,.08,.1,10,.2,.35,.5),Sw(.85,.2,.08,.05,.12,.7),Bl(.5,.28,.1,.03)],[]);
F(159,"Xe nổ máy rung nhẹ, đèn sáng",[B(.5,.5,.2,.4,.004,.004,.08)],[P("star",.35,.08,.65,.18,2,{c:"#fff6b0"})]);
F(160,"Lửa nhỏ trên quả ớt cháy lập lòe",[Gr(.92,.5,.04,.06,.25,.35),Gr(.08,.8,.04,.06,.25,.4)],[P("spark",.85,.4,.99,.58,3,{s:3}),P("spark",.03,.7,.18,.9,3,{s:3})]);
F(161,"Rồng chớp mắt, thở, bờm lay",[Bl(.62,.14,.05,.03),J(.7,.5,.18,.1,.03,false,1.4),Sw(.1,.2,.1,.2,.07,1.5)],[]);
F(162,"Bàn chân nhấc lên hạ xuống, cây lay",[B(.75,.2,.15,.3,0,.012,1.4),Sw(.93,.72,.04,.06,.1,1.6)],[]);
F(163,"Cờ trên lâu đài phấp phới, người chớp mắt",[W(.15,.07,.05,.04,.015,.01,5,5,.8),W(.83,.07,.05,.04,.015,.01,5,5,.8),Bl(.47,.68,.16,.03)],[]);
F(164,"Vò rượu lấp lánh, nắp nhấp nhô",[Pu(.5,.12,.4,.08,.03,1.5)],[P("glint",.1,.2,.9,.9,1,{life:2.2})]);
F(165,"Bánh xe màu xoay nhẹ qua lại",[R(.5,.5,.4,.4,9,.5,.5,3)],[]);
F(166,"Mái cột mốc lấp lánh",[Pu(.5,.2,.25,.15,.03,2)],[P("star",.05,.05,.95,.6,3)]);
F(167,"Thỏi vàng lóe sáng, sao lấp lánh",[],[P("glint",.15,.3,.85,.9,1,{life:2}),P("star",.05,.05,.95,.4,5,{c:"#fff6b0"})]);
F(168,"Hươu cao cổ lắc đầu, lá đung đưa",[R(.1,.25,.1,.2,6,.2,.55,1.6),Sw(.9,.05,.08,.04,.1,1.2)],[]);
F(169,"Cánh cửa rung nhẹ như vừa có người mở, ánh sáng lướt qua",[Sw(.31,.55,.2,.4,.02,1.6),Sw(.69,.55,.2,.4,-.02,1.6,1)],[P("glint",.15,.1,.85,.9,1,{life:2.4})]);
F(170,"Cỏ trên gò lay, mặt trời nhấp nháy",[Pu(.92,.12,.05,.05,.1,2),Sw(.5,.08,.06,.06,.1,1.8)],[]);
F(171,"Chuột chớp mắt, củ cà rốt lắc",[Bl(.47,.76,.12,.03),R(.85,.15,.12,.12,5,.9,.3,1.2)],[]);
F(172,"Gà mổ thóc, vỗ cánh",[R(.12,.22,.12,.18,10,.2,.45,.7),R(.8,.45,.15,.2,-6,.65,.35,.5),Bl(.18,.18,.04,.03)],[]);
F(173,"Mưa rơi từ đám mây",[Pu(.5,.2,.35,.12,.04,2)],[P("rain",.1,.35,.9,.92,14,{life:.7})]);
F(174,"Cây thông đung đưa",[Sw(.5,.2,.3,.2,.04,2)],[P("leaf",.05,.05,.95,.8,3)]);
F(175,"Hai bạn đẩy nhau ra, chớp mắt, dấu X nảy",[R(.12,.55,.12,.1,5,.5,.55,.8),R(.88,.55,.12,.1,-5,.5,.55,.8),Bl(.3,.2,.1,.025),Bl(.7,.2,.1,.025),Pu(.1,.12,.04,.04,.25,.7)],[]);
F(176,"Gương mặt chớp mắt, miệng cười mấp máy",[Bl(.5,.47,.22,.03),J(.5,.72,.08,.04,.03,false,1.3)],[]);
F(177,"Gấu chớp mắt, hai chân tay lắc lư",[Bl(.5,.25,.1,.025),R(.1,.32,.1,.08,6,.25,.35,1.5),R(.9,.32,.1,.08,-6,.75,.35,1.5)],[]);
F(178,"Búa gõ lên tấm da",[R(.2,.82,.12,.14,10,.28,.95,.7)],[P("shock",.05,.7,.35,.95,5,{life:.9})]);
F(179,"Bình tưới nghiêng, nước rơi, rau hẹ lay",[R(.9,.17,.08,.08,8,.85,.2,2),Sw(.5,.25,.35,.2,.04,1.8)],[P("drop",.78,.2,.9,.45,3,{life:.8})]);
F(180,"Cậu bé há miệng hát, nốt nhạc bay",[J(.5,.68,.2,.09,.05,false,.8)],[P("note",.02,.05,.2,.4,2),P("note",.8,.05,.98,.4,2)]);
F(181,"Tờ giấy rung nhẹ, kẹp giấy nảy",[W(.5,.55,.35,.3,.006,.006,3,3,1.8),Pu(.5,.1,.08,.05,.1,1.6)],[]);
F(182,"Cánh quạt xoay vù vù, gió thổi",[R(.5,.5,.3,.3,12,.5,.5,.7)],[P("ring",.05,.05,.95,.95,2,{life:1.2})]);
F(183,"Bồ câu vỗ cánh, cành ô liu lay, mây trôi",[R(.9,.8,.12,.15,8,.7,.5,.5),Sw(.05,.45,.05,.1,.1,1.2),B(.1,.85,.08,.04,.03,0,4)],[]);
F(184,"Nắp nồi rung, hơi nước bốc lên",[B(.5,.2,.3,.15,0,-.015,.3)],[P("steam",.3,.0,.7,.2,4)]);
F(185,"Bò chớp mắt, vẫy tai, mũi phập phồng",[Bl(.5,.5,.12,.03),R(.1,.3,.1,.07,10,.28,.35,.8),R(.9,.3,.1,.07,-10,.72,.35,.8),Pu(.5,.8,.1,.06,.06,.9)],[]);
F(186,"Hoa lay, hương thơm bay lên",[Sw(.5,.1,.3,.15,.05,1.8)],[P("steam",.15,.0,.85,.25,3,{s:8})]);
F(187,"Ngựa vẫy đuôi, gật đầu",[R(.9,.65,.08,.12,10,.8,.55,.8),R(.12,.3,.1,.12,6,.2,.45,1.2)],[]);
F(188,"Bộ xương vẫy tay, hàm lạch cạch",[R(.1,.35,.08,.15,10,.2,.35,.7),R(.9,.4,.08,.15,-10,.8,.4,.7),J(.5,.28,.08,.04,.025,false,.6)],[P("star",.05,.05,.95,.4,5)]);
F(189,"Đèn lồng dưới mái đung đưa, mây trôi",[R(.07,.82,.03,.05,12,.07,.77,1),R(.93,.82,.03,.05,-12,.93,.77,1.1),B(.1,.15,.08,.04,.03,0,4)],[]);
F(190,"Mái tóc dài bay, cô gái chớp mắt",[W(.7,.6,.2,.3,.01,.01,3,3,1.6),Bl(.8,.3,.1,.03)],[]);
F(191,"Hai võ sĩ đối đầu, tia lửa bắn ra",[B(.17,.22,.08,.1,.01,0,.5),B(.83,.22,.08,.1,-.01,0,.5)],[P("shock",.35,.08,.65,.3,6,{c:"#ff9a1f"})]);
F(192,"Cây trong chén lay, chén lấp lánh",[Sw(.5,.22,.25,.15,.06,1.6)],[P("glint",.1,.5,.9,.9,1,{life:2.2})]);
F(193,"Nước sôi bốc hơi, lửa dưới nồi bập bùng",[Gr(.3,.9,.05,.07,.25,.35),Gr(.7,.9,.05,.07,.25,.45)],[P("steam",.2,.0,.8,.2,4)]);
F(194,"Con ma lơ lửng, chớp mắt, cười nhăn nhở",[B(.5,.5,.45,.45,0,-.012,2),Bl(.5,.28,.25,.03)],[]);
F(195,"Cá chép vẫy vây và đuôi, bong bóng nổi lên",[R(.12,.37,.1,.1,10,.25,.42,.8),R(.88,.37,.1,.1,-10,.75,.42,.8),R(.5,.92,.2,.08,8,.5,.8,.6)],[P("bub",.4,.0,.6,.2,3)]);
F(196,"Chim hót líu lo, vẫy đuôi, nốt nhạc bay",[J(.1,.33,.07,.04,.03,false,.9),R(.8,.8,.12,.12,8,.65,.7,.8)],[P("note",.0,.0,.25,.3,2)]);
F(197,"Muối rơi xuống giỏ, mặt trời nhấp nháy",[Pu(.92,.1,.05,.05,.1,2)],[P("snow",.3,.45,.7,.85,5,{s:2.2})]);
F(198,"Hươu vẫy tai, chớp mắt, vẫy đuôi, cây lay",[R(.28,.1,.08,.08,10,.3,.15,.8),Bl(.22,.32,.05,.03),R(.95,.4,.04,.06,12,.92,.4,.7)],[]);
F(199,"Bù nhìn phấp phới, lúa mì đung đưa",[W(.1,.38,.12,.08,.012,.012,4,4,.8),W(.9,.38,.12,.08,.012,.012,4,4,.8),R(.5,.12,.2,.08,3,.5,.2,2)],[]);
F(200,"Cây gai dầu lay, bướm bay, mặt trời nhấp nháy",[Sw(.35,.4,.25,.3,.04,1.8),Sw(.65,.4,.25,.3,.04,1.6,1),B(.93,.28,.05,.04,.02,-.02,.8)],[]);
F(201,"Vua chớp mắt, châu báu trên mũ lấp lánh",[Bl(.5,.43,.18,.03),Sw(.5,.8,.2,.1,.03,2)],[P("star",.1,.05,.9,.35,3,{c:"#fff6b0"})]);
F(202,"Bông kê lay, cá bơi, nước gợn",[Sw(.5,.15,.35,.15,.06,1.8),B(.18,.65,.06,.04,.04,0,2),B(.82,.67,.05,.03,-.04,0,2.4),W(.5,.75,.45,.05,.008,.008,7,5,1.8)],[]);
F(203,"Lửa dưới nồi bập bùng, tia lửa bay",[Gr(.3,.88,.05,.07,.25,.35),Gr(.5,.88,.05,.07,.25,.45),Gr(.7,.88,.05,.07,.25,.4)],[P("spark",.2,.65,.8,.9,6,{s:3})]);
F(204,"Kim thêu lên xuống, mũi chỉ lấp lánh",[R(.92,.65,.07,.12,8,.88,.55,.8)],[P("glint",.2,.2,.8,.8,1,{life:2})]);
F(205,"Ếch phồng họng, chớp mắt, vẫy tay",[Pu(.5,.62,.2,.12,.08,.8),Bl(.3,.15,.07,.04),R(.08,.5,.1,.15,8,.15,.6,.9)],[]);
F(206,"Hơi nghi ngút từ đỉnh đồng, ánh kim lướt qua",[],[P("steam",.3,.1,.7,.3,3),P("glint",.15,.15,.85,.9,1,{life:2.2})]);
F(207,"Dùi đánh trống, mặt trống rung",[R(.85,.2,.1,.1,12,.8,.25,.35),Pu(.15,.45,.14,.18,.04,.35)],[P("shock",.0,.1,.3,.35,4,{life:.7})]);
F(208,"Chuột vẫy tai, vẫy đuôi, mũi hít hít",[R(.15,.2,.1,.1,8,.25,.3,.8),R(.85,.2,.1,.1,-8,.75,.3,.8),R(.92,.7,.07,.12,12,.85,.85,.7),Pu(.5,.4,.04,.03,.2,.6)],[]);
F(209,"Heo hít hít, vẫy tai",[Pu(.5,.65,.12,.08,.08,.7),R(.12,.55,.08,.1,10,.2,.6,.9),R(.9,.5,.08,.1,-10,.8,.6,.9)],[]);
F(210,"Cán cân nghiêng qua nghiêng lại, bé chớp mắt",[R(.5,.45,.45,.15,6,.5,.5,2),Bl(.5,.15,.08,.025)],[]);
F(211,"Hàm răng nhai nhai",[J(.5,.62,.25,.12,-.06,true,.7)],[]);
F(212,"Rồng ngậm miệng rồi há ra, chớp mắt",[J(.78,.6,.18,.1,-.08,true,1.4),Bl(.37,.16,.05,.03)],[]);
F(213,"Rùa ngoái đầu, chớp mắt, đạp chân",[R(.3,.2,.12,.12,8,.38,.3,1.6),Bl(.3,.2,.05,.025),R(.9,.55,.1,.15,8,.8,.5,1.2)],[]);
F(214,"Sáo ngân vang, nốt nhạc bay lên",[Sw(.5,.5,.3,.3,.02,2),R(.9,.62,.04,.08,12,.9,.55,1)],[P("note",.0,.2,.25,.85,3),P("note",.8,.1,1,.7,2)]);
/*SPEC_END*/
/* các bộ đã có ảnh động sẵn (webp động) -> không phủ hiệu ứng */
var GIFN={};for(var _n=1;_n<=214;_n++){GIFN[_n]=1;delete SPEC[_n]}
/* ---------- vẽ hạt ---------- */
function rnd(i,k){var x=S(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)}
function drawP(cx,p,t,m){var W0=400,x0=p.r[0]*W0,y0=p.r[1]*W0,x1=p.r[2]*W0,y1=p.r[3]*W0,w=x1-x0,h=y1-y0,n=p.n,o=p.o,tp=p.t;cx.save();
 for(var i=0;i<n;i++){var life=o.life||(tp==="rain"?.8:tp==="spark"?1.1:1.8),ph=fr(t/life+rnd(i,1)),a,x=x0+rnd(i,2)*w,y;
  if(tp==="conf"){y=y0+ph*h;a=1;cx.globalAlpha=.95;cx.translate(x+S(ph*TAU*2+i)*10,y);cx.rotate(ph*7+i);cx.fillStyle=["#ff4f6e","#ffd23f","#3ec1d3","#7bd36a","#c95fd0"][i%5];cx.fillRect(-4,-2,8,4);cx.setTransform(1,0,0,1,0,0)}
  else if(tp==="rain"||tp==="snow"||tp==="drop"||tp==="leaf"||tp==="sweat"){
   var fall=tp==="rain"?1:tp==="snow"?.45:tp==="leaf"?.4:.8;y=y0+ph*h;x+=S(ph*TAU*(tp==="snow"||tp==="leaf"?2:0)+i)*(tp==="leaf"?14:6)*(tp==="rain"?0:1);a=Math.min(1,ph*8)*Math.min(1,(1-ph)*5);
   cx.globalAlpha=a*.95;
   if(tp==="rain"||tp==="drop"||tp==="sweat"){cx.fillStyle=o.c||"#3d9bff";cx.strokeStyle="rgba(255,255,255,.75)";cx.lineWidth=1.2;var r=(o.s||5)*(.8+rnd(i,3)*.5);cx.beginPath();cx.moveTo(x,y-r*2.6);cx.bezierCurveTo(x+r*1.1,y-r*.8,x+r*1.1,y+r*.9,x,y+r*.9);cx.bezierCurveTo(x-r*1.1,y+r*.9,x-r*1.1,y-r*.8,x,y-r*2.6);cx.fill();cx.stroke();if(tp==="rain"&&ph>.9){cx.globalAlpha=(1-ph)*10*.6;cx.beginPath();cx.ellipse(x,y1,r*2.2*(ph-.9)*10,r*.7*(ph-.9)*10,0,0,TAU);cx.stroke()}}
   else if(tp==="snow"){cx.fillStyle="#fff";cx.beginPath();cx.arc(x,y,(o.s||3.2)*(.7+rnd(i,3)*.6),0,TAU);cx.fill()}
   else{cx.fillStyle=o.c||"#6cc04a";cx.translate(x,y);cx.rotate(ph*5+i);cx.beginPath();cx.ellipse(0,0,8,4,0,0,TAU);cx.fill();cx.setTransform(1,0,0,1,0,0)}
  }else if(tp==="spark"||tp==="steam"||tp==="smoke"||tp==="bub"||tp==="note"||tp==="heart"||tp==="zz"||tp==="dust"){
   y=y1-ph*h;x+=S(ph*TAU*1.5+i*2)*(tp==="spark"?6:10);a=Math.min(1,ph*6)*Math.min(1,(1-ph)*2.2);
   if(tp==="spark"){cx.globalCompositeOperation="lighter";var rr=(o.s||4)*(1-ph*.7)*(.7+rnd(i,3)*.6);var g=cx.createRadialGradient(x,y,0,x,y,rr*2.4);g.addColorStop(0,"rgba(255,240,150,"+a+")");g.addColorStop(.4,"rgba(255,150,40,"+a*.8+")");g.addColorStop(1,"rgba(255,80,0,0)");cx.fillStyle=g;cx.beginPath();cx.arc(x,y,rr*2.4,0,TAU);cx.fill();cx.globalCompositeOperation="source-over"}
   else if(tp==="steam"||tp==="smoke"||tp==="dust"){var r2=(o.s||12)*(.6+ph*1.2);var g2=cx.createRadialGradient(x,y,0,x,y,r2);var col=tp==="smoke"?"90,90,100":tp==="dust"?"190,160,120":"255,255,255";g2.addColorStop(0,"rgba("+col+","+a*.55+")");g2.addColorStop(1,"rgba("+col+",0)");cx.fillStyle=g2;cx.beginPath();cx.arc(x,y,r2,0,TAU);cx.fill()}
   else if(tp==="bub"){var r3=(o.s||6)*(.7+rnd(i,3)*.7);cx.globalAlpha=a*.9;cx.strokeStyle="rgba(255,255,255,.95)";cx.fillStyle="rgba(190,230,255,.35)";cx.lineWidth=1.6;cx.beginPath();cx.arc(x,y,r3,0,TAU);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.beginPath();cx.arc(x-r3*.35,y-r3*.35,r3*.25,0,TAU);cx.fill()}
   else{cx.globalAlpha=a;cx.font="bold "+(o.s||26)+"px serif";cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle=o.c||(tp==="heart"?"#ff4f6e":tp==="zz"?"#6a7dd8":["#e0382d","#2d7be0","#3a9b4a","#c95fd0"][i%4]);cx.strokeStyle="rgba(255,255,255,.9)";cx.lineWidth=3;var ch=tp==="heart"?"♥":tp==="zz"?"Z":(i%2?"♪":"♫");cx.strokeText(ch,x,y);cx.fillText(ch,x,y)}
  }else if(tp==="star"){var tw=bp(fr(t/(o.life||1.2)+rnd(i,1)),0,1);var sz=(o.s||9)*tw;cx.globalAlpha=tw;cx.translate(x,y0+rnd(i,4)*h);cx.rotate(tw*1.2);cx.fillStyle=o.c||"#fff6b0";cx.strokeStyle="rgba(255,190,60,.9)";cx.lineWidth=1.2;cx.beginPath();for(var k=0;k<8;k++){var rd=k%2?sz*.32:sz;cx.lineTo(Math.cos(k*Math.PI/4)*rd,Math.sin(k*Math.PI/4)*rd)}cx.closePath();cx.fill();cx.stroke();cx.setTransform(1,0,0,1,0,0)}
  else if(tp==="ring"){var q=fr(t/(o.life||1.4)+i/n);cx.globalAlpha=(1-q)*.8;cx.strokeStyle=o.c||"rgba(255,255,255,.95)";cx.lineWidth=2.2;cx.beginPath();cx.ellipse((x0+x1)/2,(y0+y1)/2,w*.5*q,h*.5*q,0,0,TAU);cx.stroke()}
  else if(tp==="ray"){var q2=.5+.5*S(t*TAU/(o.life||1.3));var ang=i/n*TAU+t*.3,cxx=(x0+x1)/2,cyy=(y0+y1)/2,r0=Math.min(w,h)*.5,r1=r0*(1.15+.45*q2);cx.strokeStyle=o.c||"#ffc83a";cx.lineWidth=4;cx.lineCap="round";cx.globalAlpha=.9;cx.beginPath();cx.moveTo(cxx+Math.cos(ang)*r0*1.08,cyy+Math.sin(ang)*r0*1.08);cx.lineTo(cxx+Math.cos(ang)*r1,cyy+Math.sin(ang)*r1);cx.stroke()}
  else if(tp==="glint"){var q3=fr(t/(o.life||1.8));var gx=x0+q3*1.4*w-.2*w;cx.save();cx.beginPath();cx.rect(x0,y0,w,h);cx.clip();cx.globalAlpha=.8;var gg=cx.createLinearGradient(gx-30,0,gx+30,0);gg.addColorStop(0,"rgba(255,255,255,0)");gg.addColorStop(.5,"rgba(255,255,255,.85)");gg.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=gg;cx.transform(1,0,-.3,1,0,0);cx.fillRect(gx-40,y0-20,80,h+40);cx.restore();i=n}
  else if(tp==="shock"){var q4=fr(t/(o.life||.9));var ang2=i/n*TAU,cxx2=(x0+x1)/2,cyy2=(y0+y1)/2,rr0=Math.min(w,h)*(.25+.35*q4),rr1=rr0+14;cx.globalAlpha=1-q4;cx.strokeStyle=o.c||"#ffb020";cx.lineWidth=3.2;cx.lineCap="round";cx.beginPath();cx.moveTo(cxx2+Math.cos(ang2)*rr0,cyy2+Math.sin(ang2)*rr0);cx.lineTo(cxx2+Math.cos(ang2)*rr1,cyy2+Math.sin(ang2)*rr1);cx.stroke()}
 }
 cx.restore()}
/* ---------- WebGL dùng chung ---------- */
var gl=null,glc=null,prog=null,U={},TEX={},TQ=[],glOK=null;
var VS="attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
var FS="precision mediump float;varying vec2 v;uniform sampler2D tx;uniform vec4 rg[3];uniform vec4 mk[3];uniform vec4 t1[3];uniform vec4 t2[3];uniform vec4 pv[3];"
+"void main(){vec2 p=v;for(int i=0;i<3;i++){vec4 g=rg[i];if(g.z>0.){vec2 d=(p-g.xy)/g.zw;float ds=mk[i].x<.5?length(d):max(abs(d.x),abs(d.y));float w=1.-smoothstep(1.-mk[i].y,1.,ds);if(w>0.){vec2 q=p-pv[i].xy;q/=t2[i].xy;float a=-t1[i].z;float ca=cos(a),sa=sin(a);q=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y);q.x-=t1[i].w*q.y;q-=t1[i].xy;q+=vec2(t2[i].z*sin(mk[i].z*p.y*6.2831853+pv[i].z),t2[i].w*sin(mk[i].w*p.x*6.2831853+pv[i].w));p=mix(p,pv[i].xy+q,w);}}}gl_FragColor=texture2D(tx,p);}";
function glInit(){if(glOK!==null)return glOK;try{glc=document.createElement("canvas");glc.width=glc.height=400;gl=glc.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});if(!gl){glOK=false;return false}
 function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error("link");gl.useProgram(prog);
 var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);var al=gl.getAttribLocation(prog,"a");gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 ["tx","rg","mk","t1","t2","pv"].forEach(function(k){U[k]=gl.getUniformLocation(prog,k)});gl.viewport(0,0,400,400);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);glOK=true}catch(e){glOK=false}return glOK}
function texOf(n,img){var t=TEX[n];if(t)return t;t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);TEX[n]=t;TQ.push(n);if(TQ.length>60){var o=TQ.shift();try{gl.deleteTexture(TEX[o])}catch(e){}delete TEX[o]}return t}
var ARR={rg:new Float32Array(12),mk:new Float32Array(12),t1:new Float32Array(12),t2:new Float32Array(12),pv:new Float32Array(12)};
function setFx(list,tt,amp){var a=ARR,i,k;for(k in a)a[k].fill(0);for(i=0;i<3;i++){a.t2[i*4]=1;a.t2[i*4+1]=1;var e=list[i];if(!e)continue;var cv=CUR[e.c]||CUR.sin,v=e.c==="wave"?1:cv(tt/e.per+e.ph)*amp;
  a.rg[i*4]=e.reg[0];a.rg[i*4+1]=e.reg[1];a.rg[i*4+2]=e.reg[2];a.rg[i*4+3]=e.reg[3];a.mk[i*4]=e.sh;a.mk[i*4+1]=e.f;a.mk[i*4+2]=e.wf;a.mk[i*4+3]=e.wg;
  a.t1[i*4]=e.dx*v;a.t1[i*4+1]=e.dy*v;a.t1[i*4+2]=e.ang*v*Math.PI/180;a.t1[i*4+3]=e.shr*v;
  a.t2[i*4]=Math.max(.2,1+e.sx*v);a.t2[i*4+1]=Math.max(.1,1+e.sy*v);if(e.c==="wave"){a.t2[i*4+2]=e.wx*amp;a.t2[i*4+3]=e.wy*amp}
  a.pv[i*4]=e.pv[0];a.pv[i*4+1]=e.pv[1];a.pv[i*4+2]=tt*TAU/e.per;a.pv[i*4+3]=tt*TAU/e.per*.8+1.3}
 gl.uniform4fv(U.rg,a.rg);gl.uniform4fv(U.mk,a.mk);gl.uniform4fv(U.t1,a.t1);gl.uniform4fv(U.t2,a.t2);gl.uniform4fv(U.pv,a.pv)}
/* ---------- rig ---------- */
var DUR=2.6,AMB=[],io=null,araf=0,play=null,lastF=0;
function mk(host,n){var sp=SPEC[n];if(!sp)return null;var box=host.classList&&host.classList.contains("bt-pic")?host:host.querySelector(".bt-pic")||host;var img=box.querySelector("img:not(.bt-i1)");if(!img)return null;
 var cv=document.createElement("canvas");cv.width=cv.height=400;cv.className="bt-cv";cv.setAttribute("aria-hidden","true");box.appendChild(cv);
 return {host:host,box:box,img:img,n:n,sp:sp,cv:cv,cx:cv.getContext("2d"),sk:host.querySelector(".bt-sk"),tt:0,last:0,boost:0,vis:true,off:(n*.53)%2.5,gl:false}}
function frame(r,tt,amp){var cx=r.cx,sp=r.sp;if(glInit()&&r.img.complete&&r.img.naturalWidth){gl.bindTexture(gl.TEXTURE_2D,texOf(r.n,r.img));gl.uniform1i(U.tx,0);setFx(sp.e,tt,amp);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);cx.clearRect(0,0,400,400);cx.drawImage(glc,0,0);if(!r.gl){r.gl=true;r.box.classList.add("bt-gl")}}
 else{cx.clearRect(0,0,400,400)}
 for(var i=0;i<sp.p.length;i++)drawP(cx,sp.p[i],tt,amp);
 if(r.sk){var e0=sp.e[0],c=e0?(CUR[e0.c]||CUR.sin)(tt/e0.per+e0.ph):S(tt*3),s=1+.09*c*amp;r.sk.style.transform="scale("+s.toFixed(3)+","+(1+(s-1)*(e0&&e0.c.indexOf("jaw")===0?-1:1)).toFixed(3)+")"}}
function reset(r){try{r.cv.remove()}catch(e){}r.box.classList.remove("bt-gl");if(r.sk)r.sk.style.transform=""}
function aloop(now){araf=0;if(!AMB.length)return;if(!document.hidden&&now-lastF>30){var dt=lastF?Math.min(.1,(now-lastF)/1000):.033;lastF=now;
  for(var i=0;i<AMB.length;i++){var r=AMB[i];if(!r.vis)continue;var b=r.boost>0;var sp=b?1.5:1,am=b?1.35:1;if(b)r.boost=Math.max(0,r.boost-dt);r.tt+=dt*sp;try{frame(r,r.tt+r.off,am*.95)}catch(e){}}}
 araf=requestAnimationFrame(aloop)}
function ambClear(){AMB.forEach(function(r){try{if(io)io.unobserve(r.host)}catch(e){}reset(r);r.host.__btr=null});AMB=[]}
function ambient(root){ambClear();if(!root)return;if(!io&&window.IntersectionObserver)io=new IntersectionObserver(function(es){es.forEach(function(en){var r=en.target.__btr;if(r)r.vis=en.isIntersecting})},{rootMargin:"120px"});
 [].forEach.call(root.querySelectorAll(".bt-tile,.bt-stage,.bt-pet"),function(h){var n=+h.dataset.n;if(!SPEC[n])return;var r=mk(h,n);if(!r)return;h.__btr=r;AMB.push(r);if(io)io.observe(h)});
 if(AMB.length&&!araf)araf=requestAnimationFrame(aloop)}
function start(host,n){var r=host.__btr;if(r)r.boost=DUR}
function stop(){AMB.forEach(function(r){r.boost=0})}
function still(host,n,t){var r=host.__btr;if(!r){r=mk(host,n);host.__btr=r;AMB.push(r)}r.vis=false;frame(r,t,1)}
window.BTM={gif:function(n){return !!GIFN[n]},ambient:ambient,ambClear:ambClear,start:start,stop:stop,still:still,idea:function(n){return SPEC[n]?SPEC[n].d:""},kind:function(n){return SPEC[n]?"fx":""},M:SPEC,count:function(){return Object.keys(SPEC).length},gl:function(){return glInit()}};
})();

