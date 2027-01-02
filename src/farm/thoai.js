// Lời thoại riêng của phượng hoàng, kỳ lân (có cả tính cách) và rồng (ít câu, giọng trẻ con). Giọng thu sẵn nằm ở src/farm/tieng/<loài>-<mã câu>.mp3; câu nào chưa có bản thu thì dùng giọng đọc của thiết bị.
import { say, stopSay } from '../services/speech.js';

const TIENG = import.meta.glob('./tieng/*.mp3', { eager: true, query: '?url', import: 'default' });
/** tinh: giới thiệu tính cách; câu: [chữ Hán, pinyin, nghĩa]. Nhiều câu trong một tình huống thì nói luân phiên */
export const THOAI = {
  phuong: {
    tinh: 'Kiêu sa, tự tin và nồng nhiệt như lửa. Thích được khen, miệng hơi chảnh nhưng luôn là người cổ vũ bạn to nhất.',
    chao: [['你来了！我等你很久了。', 'Nǐ lái le! Wǒ děng nǐ hěn jiǔ le.', 'Bạn đến rồi! Ta đợi bạn lâu lắm đấy.'], ['抬起头来，你很棒！', 'Tái qǐ tóu lái, nǐ hěn bàng!', 'Ngẩng cao đầu lên, bạn giỏi lắm!'], ['今天我也很漂亮，对吧？', 'Jīntiān wǒ yě hěn piàoliang, duì ba?', 'Hôm nay ta vẫn đẹp, đúng không?']],
    doi: [['我饿了，火都小了。', 'Wǒ è le, huǒ dōu xiǎo le.', 'Ta đói rồi, lửa cũng nhỏ đi đây này.'], ['好吃的在哪儿？快一点儿！', 'Hǎochī de zài nǎr? Kuài yìdiǎnr!', 'Món ngon đâu rồi? Nhanh lên nào!']],
    an: [['嗯，这个味道，我喜欢。', 'Ǹg, zhège wèidào, wǒ xǐhuan.', 'Ừm, vị này ta thích.']],
    chay: [['跟我一起飞吧！', 'Gēn wǒ yìqǐ fēi ba!', 'Bay cùng ta nào!']],
    vo: [['看好了，这是凤凰的火！', 'Kàn hǎo le, zhè shì fènghuáng de huǒ!', 'Nhìn cho kỹ, đây là lửa phượng hoàng!']],
    doc: [['这本书，我三天就看完了。', 'Zhè běn shū, wǒ sān tiān jiù kànwán le.', 'Cuốn này ta đọc ba ngày là xong.']],
    hat: [['听好了，我只唱一次。', 'Tīng hǎo le, wǒ zhǐ chàng yí cì.', 'Nghe cho kỹ, ta chỉ hát một lần thôi.']],
    ngu: [['我要休息了，别吵我。', 'Wǒ yào xiūxi le, bié chǎo wǒ.', 'Ta nghỉ đây, đừng làm ồn nhé.']],
    hoa: [['看，这才是我真正的样子。', 'Kàn, zhè cái shì wǒ zhēnzhèng de yàngzi.', 'Nhìn đi, đây mới là dáng vẻ thật của ta.']],
    nhac: [['今天的课还没上？走，我陪你！', 'Jīntiān de kè hái méi shàng? Zǒu, wǒ péi nǐ!', 'Hôm nay chưa học bài à? Đi, ta học cùng!'], ['不要怕错，火越烧越亮。', 'Búyào pà cuò, huǒ yuè shāo yuè liàng.', 'Đừng sợ sai, lửa càng cháy càng sáng.'], ['再不学习，我就飞走了！', 'Zài bù xuéxí, wǒ jiù fēi zǒu le!', 'Không học nữa là ta bay đi đấy!']],
    sai: [['没关系，再来一次！', 'Méi guānxi, zài lái yí cì!', 'Không sao, làm lại lần nữa!'], ['错了就改，怕什么？', 'Cuò le jiù gǎi, pà shénme?', 'Sai thì sửa, sợ gì chứ?'], ['差一点儿就对了！', 'Chà yìdiǎnr jiù duì le!', 'Suýt nữa là đúng rồi!']],
    khia: [['又错了？我的火都笑灭了。', 'Yòu cuò le? Wǒ de huǒ dōu xiào miè le.', 'Lại sai à? Ta cười tắt cả lửa rồi.'], ['你是不是在看我，没看题？', 'Nǐ shì bu shì zài kàn wǒ, méi kàn tí?', 'Có phải bạn mải ngắm ta, không đọc đề không?'], ['这个字，我小时候就会了。', 'Zhège zì, wǒ xiǎoshíhou jiù huì le.', 'Chữ này hồi bé ta đã biết rồi.']],
    dung: [['不错，有我的样子了！', 'Búcuò, yǒu wǒ de yàngzi le!', 'Khá lắm, giống ta rồi đấy!'], ['连对三个？我要鼓掌了！', 'Lián duì sān ge? Wǒ yào gǔzhǎng le!', 'Đúng liền ba câu? Ta phải vỗ tay thôi!'], ['漂亮！再来一个！', 'Piàoliang! Zài lái yí ge!', 'Đẹp lắm! Thêm câu nữa nào!']],
    xong: [['学完了？我就知道你可以！', 'Xuéwán le? Wǒ jiù zhīdào nǐ kěyǐ!', 'Học xong rồi à? Ta biết ngay là bạn làm được!'], ['你今天像火一样亮！', 'Nǐ jīntiān xiàng huǒ yíyàng liàng!', 'Hôm nay bạn sáng rực như lửa!']],
  },
  kylan: {
    tinh: 'Điềm đạm, hiền hoà, yêu sách và bút mực. Nói chậm, hơi khiêm tốn, thỉnh thoảng đùa nhẹ một câu và không bao giờ giục bạn.',
    chao: [['你好啊，今天过得怎么样？', 'Nǐ hǎo a, jīntiān guò de zěnmeyàng?', 'Chào bạn, hôm nay thế nào rồi?'], ['慢慢来，我在这儿。', 'Mànmàn lái, wǒ zài zhèr.', 'Cứ từ từ, có ta ở đây.'], ['来，我教你写一个字。', 'Lái, wǒ jiāo nǐ xiě yí ge zì.', 'Lại đây, ta dạy bạn viết một chữ.']],
    doi: [['不好意思，我有点儿饿了。', 'Bù hǎoyìsi, wǒ yǒudiǎnr è le.', 'Ngại quá, ta hơi đói rồi.'], ['吃饱了，才能写好字。', 'Chībǎo le, cái néng xiě hǎo zì.', 'Ăn no rồi mới viết chữ đẹp được.']],
    an: [['谢谢你，真好吃。', 'Xièxie nǐ, zhēn hǎochī.', 'Cảm ơn bạn, ngon thật.']],
    chay: [['我们去外面走走吧。', 'Wǒmen qù wàimiàn zǒuzou ba.', 'Mình ra ngoài đi dạo nhé.']],
    vo: [['我不喜欢打架，但是我会。', 'Wǒ bù xǐhuan dǎjià, dànshì wǒ huì.', 'Ta không thích đánh nhau, nhưng ta biết đánh.']],
    doc: [['书里有很多好朋友。', 'Shū lǐ yǒu hěn duō hǎo péngyou.', 'Trong sách có rất nhiều bạn tốt.']],
    hat: [['我唱得不好，你别笑。', 'Wǒ chàng de bù hǎo, nǐ bié xiào.', 'Ta hát không hay, bạn đừng cười nhé.']],
    ngu: [['晚安，明天见。', 'Wǎn’ān, míngtiān jiàn.', 'Ngủ ngon, mai gặp lại.']],
    hoa: [['这样，我们就可以一起喝茶了。', 'Zhèyàng, wǒmen jiù kěyǐ yìqǐ hē chá le.', 'Thế này thì mình có thể cùng uống trà rồi.']],
    nhac: [['今天我们学什么？我准备好笔了。', 'Jīntiān wǒmen xué shénme? Wǒ zhǔnbèi hǎo bǐ le.', 'Hôm nay mình học gì? Ta chuẩn bị bút rồi.'], ['一天学一点儿，就很好。', 'Yì tiān xué yìdiǎnr, jiù hěn hǎo.', 'Mỗi ngày học một chút là tốt lắm rồi.'], ['书打开了，就等你了。', 'Shū dǎkāi le, jiù děng nǐ le.', 'Sách mở sẵn rồi, chỉ chờ bạn thôi.']],
    sai: [['没关系，我也写错过。', 'Méi guānxi, wǒ yě xiěcuò guo.', 'Không sao, ta cũng từng viết sai mà.'], ['错一次，就记住一次。', 'Cuò yí cì, jiù jìzhù yí cì.', 'Sai một lần là nhớ thêm một lần.']],
    khia: [['这个字在哭，你听见了吗？', 'Zhège zì zài kū, nǐ tīngjiàn le ma?', 'Chữ này đang khóc, bạn nghe thấy không?'], ['我的墨很多，你慢慢错。', 'Wǒ de mò hěn duō, nǐ mànmàn cuò.', 'Mực của ta còn nhiều, bạn cứ thong thả mà sai.'], ['这道题说，它想你了。', 'Zhè dào tí shuō, tā xiǎng nǐ le.', 'Câu này bảo là nó nhớ bạn rồi.']],
    dung: [['很好，我写进书里了。', 'Hěn hǎo, wǒ xiě jìn shū lǐ le.', 'Rất tốt, ta ghi vào sách rồi.'], ['连对三个，真厉害！', 'Lián duì sān ge, zhēn lìhai!', 'Đúng liền ba câu, giỏi thật!'], ['你的进步，我都看见了。', 'Nǐ de jìnbù, wǒ dōu kànjiàn le.', 'Bạn tiến bộ thế nào ta đều thấy cả.']],
    xong: [['辛苦了，你学得很认真。', 'Xīnkǔ le, nǐ xué de hěn rènzhēn.', 'Vất vả rồi, bạn học chăm lắm.'], ['这一课，我记在书里了。', 'Zhè yí kè, wǒ jì zài shū lǐ le.', 'Bài này ta ghi vào sách rồi nhé.']],
  },
  rong: {
    chao: [['你来了！我好想你！', 'Nǐ lái le! Wǒ hǎo xiǎng nǐ!', 'Bạn đến rồi! Mình nhớ bạn lắm!']],
    doi: [['我饿了，肚子咕咕叫。', 'Wǒ è le, dùzi gūgū jiào.', 'Mình đói rồi, bụng kêu ùng ục.']],
    an: [['真好吃！我还要！', 'Zhēn hǎochī! Wǒ hái yào!', 'Ngon quá! Mình muốn nữa!']],
    nhac: [['我们一起学习吧！', 'Wǒmen yìqǐ xuéxí ba!', 'Mình cùng học nhé!']],
    sai: [['别难过，再试一次！', 'Bié nánguò, zài shì yí cì!', 'Đừng buồn, thử lại lần nữa nào!']],
    dung: [['哇，你好厉害！', 'Wā, nǐ hǎo lìhai!', 'Oa, bạn giỏi quá!']],
    xong: [['太好了，学完了！', 'Tài hǎo le, xuéwán le!', 'Tuyệt quá, học xong rồi!']],
  },
};
/** Từ bậc này mới nhắc bài, cổ vũ và khịa */
export const BAC_NOI = 3;
export const bietNoi = (loai, bac) => !!THOAI[loai] && bac >= BAC_NOI;
/** Đếm chuỗi đúng, sai để chọn lời: sai lần đầu thì cổ vũ, sai liền thì xen khịa; đúng liền ba câu mới khen. Không có gì để nói thì '' */
export function taoDem() { let sai = 0, dung = 0; return (d) => { if (d) { sai = 0; dung += 1; return dung % 3 === 0 ? 'dung' : ''; } dung = 0; sai += 1; return sai % 2 ? 'sai' : 'khia'; }; }
const TEN = { vui: 'chao', nhay: 'chao' }, luot = {};
/** Câu đang tới lượt của một tình huống: { z, p, v, ma }; loài không có lời riêng thì null */
export function cau(loai, tt) {
  const L = THOAI[loai], k = tt === 'khia' && L && !L.khia ? 'sai' : TEN[tt] || tt, ds = L && L[k]; if (!Array.isArray(ds)) return null;
  const i = (luot[loai + k] || 0) % ds.length, [z, p, v] = ds[i]; return { z, p, v, ma: `${loai}-${k}${i + 1}` };
}
/** Chuyển sang câu kế tiếp rồi trả về câu đó */
export function cauMoi(loai, tt) { const k = loai + (TEN[tt] || tt); luot[k] = (luot[k] ?? -1) + 1; return cau(loai, tt); }

let may = null;
function phat(u, cao, xong) {
  const a = new Audio(u); may = a; a.preservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = cao; if (xong) a.onended = a.onerror = () => xong();
  a.play().catch(() => { if (xong) xong(); /* trình duyệt chưa cho phát tiếng khi chưa bấm gì */ });
}
/** Đọc tên cây, món ăn, câu nói chung của thú: có bản thu sẵn thì phát bản thu để máy nào nghe cũng rõ và giống nhau, không có thì dùng giọng của máy */
export function doc(chu, toc = 0.8, xong) {
  imTieng(); const ma = [...String(chu || '')].filter((c) => /\p{Script=Han}/u.test(c)).map((c) => c.codePointAt(0).toString(16)).join('-'), u = TIENG[`./tieng/tu-${ma}.mp3`];
  if (u) { phat(u, 1, xong); return; }
  // từ vựng trong bài: bản thu cùng một giọng nằm ở public/tieng; từ nào chưa có thì mới dùng giọng của máy
  if (!ma || ma.split('-').length > 6) { say(chu, toc, xong); return; }
  const a = new Audio((window.MOT_TIENG && window.MOT_TIENG(ma)) || `tieng/${ma}.mp3`); may = a; if (xong) a.onended = () => xong();
  a.onerror = () => { if (may === a) { may = null; say(chu, toc, xong); } }; a.play().catch(() => {});
}
export function imTieng() { if (may) { may.pause(); may = null; } stopSay(); }
/** Nói một câu. Còn nhỏ thì giọng trong hơn một chút; chỉ chỉnh rất nhẹ để tiếng không bị méo */
export function noiCau(c, bac = 6) {
  if (!c) return; imTieng(); const u = TIENG[`./tieng/${c.ma}.mp3`]; if (!u) { say(c.z); return; }
  phat(u, 1 + (6 - bac) * 0.015);
}
