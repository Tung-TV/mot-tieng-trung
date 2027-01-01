/** Báo một câu vừa làm đúng hay sai: thú cưng nghe rồi phản ứng (PetGuide.jsx). Để riêng cho nhẹ, trang bài học khỏi tải giọng thu sẵn */
export const baoCham = (dung) => dispatchEvent(new CustomEvent('mot-cham', { detail: { dung: !!dung } }));
