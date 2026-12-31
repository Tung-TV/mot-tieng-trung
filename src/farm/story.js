// Truyện dẫn đường: học xong mỗi bài mở thêm một tập. t: tên, v: lời kể, z/p/n: câu tiếng Trung, pinyin, nghĩa
export const TRUYEN = [
  ['Thức dậy', 'Mình chui ra khỏi vỏ trứng. Người đầu tiên mình nhìn thấy là bạn.', '你好！我是你的朋友。', 'Nǐ hǎo! Wǒ shì nǐ de péngyou.', 'Chào bạn! Mình là bạn của bạn.'],
  ['Cuốn sách trống', 'Trong nhà tranh có một cuốn sách cũ. Mở ra thì chữ đã bay đi đâu hết.', '书里没有字。', 'Shū li méiyǒu zì.', 'Trong sách không có chữ.'],
  ['Chữ đầu tiên', 'Có chữ gì lấp lánh dưới hồ sen. Bạn vừa đọc lên, nó liền bay về trang sách.', '这是水。', 'Zhè shì shuǐ.', 'Đây là nước.'],
  ['Dấu chân', 'Những dấu chân bé xíu dẫn vào rừng thông. Đi theo xem sao!', '我们去看看吧。', 'Wǒmen qù kànkan ba.', 'Mình đi xem thử đi.'],
  ['Nửa cái bánh bao', 'Đi mãi mới thấy đói. Trong túi còn đúng một cái bánh bao, mình bẻ đôi.', '我们一起吃吧。', 'Wǒmen yìqǐ chī ba.', 'Mình cùng ăn nhé.'],
  ['Mưa rừng', 'Trời đổ mưa. Hai đứa trú dưới một chiếc lá thật to, nghe mưa rơi lộp độp.', '下雨了。', 'Xià yǔ le.', 'Mưa rồi.'],
  ['Ngã ba đường', 'Biển chỉ đường chỉ có chữ Hán. May mà có bạn đọc được.', '往左还是往右？', 'Wǎng zuǒ háishi wǎng yòu?', 'Rẽ trái hay rẽ phải?'],
  ['Đêm đom đóm', 'Hàng trăm con đom đóm xếp thành chữ trên trời rồi lại tan ra.', '晚上很漂亮。', 'Wǎnshang hěn piàoliang.', 'Buổi tối đẹp quá.'],
  ['Cây cầu gãy', 'Cầu gỗ kêu cót két. Mình sợ lắm, nhưng bạn đã chìa tay ra.', '别怕，有我呢。', 'Bié pà, yǒu wǒ ne.', 'Đừng sợ, có mình đây.'],
  ['Kẻ lấy chữ', 'Hoá ra là một cơn gió nhỏ. Gió gom chữ về chơi vì chẳng có ai làm bạn.', '风很孤单。', 'Fēng hěn gūdān.', 'Gió cô đơn lắm.'],
  ['Thêm một người bạn', 'Mình dạy gió viết chữ. Gió cười, cả khu rừng rung rinh.', '我们做朋友吧。', 'Wǒmen zuò péngyou ba.', 'Mình làm bạn nhé.'],
  ['Trang cuối', 'Chữ đã về đủ. Trang cuối cùng của cuốn sách có viết tên bạn.', '谢谢你陪我。', 'Xièxie nǐ péi wǒ.', 'Cảm ơn bạn đã ở bên mình.'],
].map(([t, v, z, p, n]) => ({ t, v, z, p, n }));
export const QUA_TAP = 10; // xu nông trại tặng khi mở một tập
