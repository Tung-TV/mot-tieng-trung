// Cloudflare Pages Function: AI chấm phát âm câu nói của Học viên (miễn phí trong hạn mức Workers AI 10.000 neuron/ngày).
// POST /api/ai-speak  (multipart: audio = file WAV ≤ 15 giây, target = câu mẫu, pinyin, meaning)  · Authorization: Bearer <phiên Supabase>
// 1) Gọi hàm ai_take trong Supabase bằng phiên của người dùng → kiểm tra đúng là Học viên + trừ lượt trong ngày
// 2) Whisper nghe câu nói → chữ Hán   3) Qwen so với câu mẫu, nhận xét bằng tiếng Việt
import { HALLU, b64, json, pickReview, quotaOut, runAI, similarity, why } from '../_lib/ai.js';

const DAILY_LIMIT = 60;

export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) return json({ error: 'Máy chủ chưa bật Workers AI (binding “AI”).' }, 503);
    const auth = request.headers.get('authorization') || '';
    if (!/^Bearer\s+\S+/.test(auth)) return json({ error: 'Bạn cần đăng nhập tài khoản Học viên.' }, 401);
    const form = await request.formData();
    const audio = form.get('audio'), target = String(form.get('target') || '').slice(0, 200);
    const pinyin = String(form.get('pinyin') || '').slice(0, 300), meaning = String(form.get('meaning') || '').slice(0, 300);
    if (!audio || typeof audio === 'string' || !target) return json({ error: 'Thiếu bản ghi hoặc câu mẫu.' }, 400);
    if (audio.size > 1_000_000) return json({ error: 'Bản ghi quá dài, hãy nói trong 15 giây.' }, 413);
    if (audio.size < 44 + 16000 * 2 * 0.4) return json({ error: 'Bản ghi quá ngắn, bạn đọc hết câu rồi mới bấm “Dừng & chấm” nhé.' }, 400);

    // bản ghi hợp lệ rồi mới kiểm tra quyền + trừ lượt (hạn mức) bằng chính phiên của người dùng (RLS / security definer trong database)
    const q = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/ai_take', { method: 'POST', headers: { apikey: env.SUPABASE_ANON_KEY, authorization: auth, 'content-type': 'application/json' }, body: JSON.stringify({ p_limit: DAILY_LIMIT }) });
    const qj = await q.json().catch(() => ({}));
    if (!q.ok) return json({ error: qj.message || 'Chấm bằng AI dành cho Học viên.' }, 403);
    const left = typeof qj === 'number' ? qj : null;

    let asr;
    try { asr = await runAI(env, '@cf/openai/whisper-large-v3-turbo', { audio: b64(await audio.arrayBuffer()), language: 'zh', initial_prompt: '以下是普通话的句子。' }); }
    catch (e) {
      console.log('ai-speak: Whisper lỗi:', String((e && e.message) || e).slice(0, 300));
      return json({ error: why(e), detail: 'whisper: ' + String((e && e.message) || e).slice(0, 200) }, quotaOut(e) ? 429 : 503);
    }
    let heard = String((asr && asr.text) || '').trim();
    if (HALLU.test(heard) && !HALLU.test(target)) heard = '';
    const score = similarity(heard, target);

    let review = null;
    if (heard) {
      const prompt = `Bạn là giáo viên tiếng Trung cho người Việt. Học viên đọc câu mẫu, máy nhận giọng nói ghi lại được câu bên dưới.
Câu mẫu: ${target}${pinyin ? '\nPinyin: ' + pinyin : ''}${meaning ? '\nNghĩa: ' + meaning : ''}
Máy nghe được: ${heard}
Hãy so sánh từng chữ. Chữ bị nghe khác thường do phát âm sai thanh mẫu, vận mẫu hoặc thanh điệu. Trả lời DUY NHẤT một JSON (không thêm chữ nào khác) dạng:
{"score": số 0-100, "mistakes": [{"want": "chữ đúng (pinyin)", "got": "chữ máy nghe được (pinyin)", "note": "lỗi phát âm có thể gặp, tiếng Việt, ngắn"}], "comment": "nhận xét chung 1-2 câu tiếng Việt, thân thiện", "tip": "1 mẹo luyện cụ thể bằng tiếng Việt"}
Nếu đọc đúng hết thì mistakes là mảng rỗng.`;
      // bước nhận xét lỗi thì vẫn trả kết quả nghe + điểm độ giống, không bỏ cả lượt chấm
      try {
        const r = await runAI(env, '@cf/qwen/qwen3-30b-a3b-fp8', { messages: [{ role: 'system', content: 'Chỉ trả lời bằng JSON hợp lệ. /no_think' }, { role: 'user', content: prompt }], max_tokens: 600, temperature: 0.2 });
        review = pickReview(r);
        if (!review) console.log('ai-speak: không đọc được nhận xét', JSON.stringify(r).slice(0, 300));
      } catch (e) { console.log('ai-speak: Qwen lỗi:', String((e && e.message) || e).slice(0, 300)); }
    }
    return json({
      heard, score: review && Number.isFinite(+review.score) ? Math.round((+review.score + score) / 2) : score,
      mistakes: (review && Array.isArray(review.mistakes) ? review.mistakes : []).slice(0, 8),
      comment: (review && review.comment) || (heard ? '' : 'Mọt chưa nghe rõ, bạn nói to và gần micro hơn nhé.'),
      tip: (review && review.tip) || '', left,
    });
  } catch (e) {
    console.log('ai-speak: lỗi:', String((e && e.message) || e).slice(0, 300));
    return json({ error: why(e), detail: String((e && e.message) || e).slice(0, 200) }, 500);
  }
}
