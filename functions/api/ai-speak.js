// Cloudflare Pages Function: chấm phát âm câu nói của Học viên (phần nghe miễn phí trong hạn mức Workers AI 10.000 neuron/ngày).
// POST /api/ai-speak  (multipart: audio = file WAV ≤ 15 giây, target = câu mẫu, pinyin, meaning)  · Authorization: Bearer <phiên Supabase>
// 1) Gọi hàm ai_take trong Supabase bằng phiên của người dùng → kiểm tra đúng là Học viên + trừ lượt trong ngày
// 2) Whisper nghe câu nói → chữ Hán   3) _lib/phat-am.js so từng âm với câu mẫu và chọn mẹo soạn sẵn (không gọi AI)
import { HALLU, b64, json, quotaOut, runAI } from '../_lib/ai.js';
import { chamCau } from '../_lib/phat-am.js';

const DAILY_LIMIT = 15;
const why = (e) => (quotaOut(e) ? 'Hôm nay Mọt đã hết lượt nghe miễn phí, mai bạn quay lại nhé. Nút 🎙 Nói vẫn luyện được bình thường.' : 'Mọt đang bận, bạn thử lại sau ít phút nhé.');

export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) return json({ error: 'Máy chủ chưa bật Workers AI (binding “AI”).' }, 503);
    const auth = request.headers.get('authorization') || '';
    if (!/^Bearer\s+\S+/.test(auth)) return json({ error: 'Bạn cần đăng nhập tài khoản Học viên.' }, 401);
    const form = await request.formData();
    const audio = form.get('audio'), target = String(form.get('target') || '').slice(0, 200);
    const pinyin = String(form.get('pinyin') || '').slice(0, 300);
    if (!audio || typeof audio === 'string' || !target) return json({ error: 'Thiếu bản ghi hoặc câu mẫu.' }, 400);
    if (audio.size > 1_000_000) return json({ error: 'Bản ghi quá dài, hãy nói trong 15 giây.' }, 413);
    if (audio.size < 44 + 16000 * 2 * 0.4) return json({ error: 'Bản ghi quá ngắn, bạn đọc hết câu rồi mới bấm “Dừng & chấm” nhé.' }, 400);

    // bản ghi hợp lệ rồi mới kiểm tra quyền + trừ lượt (hạn mức) bằng chính phiên của người dùng (RLS / security definer trong database)
    const q = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/ai_take', { method: 'POST', headers: { apikey: env.SUPABASE_ANON_KEY, authorization: auth, 'content-type': 'application/json' }, body: JSON.stringify({ p_limit: DAILY_LIMIT }) });
    const qj = await q.json().catch(() => ({}));
    if (!q.ok) return json({ error: qj.message || 'Mọt chấm phát âm dành cho Học viên.' }, 403);
    const left = typeof qj === 'number' ? qj : null;

    let asr;
    try { asr = await runAI(env, '@cf/openai/whisper-large-v3-turbo', { audio: b64(await audio.arrayBuffer()), language: 'zh', initial_prompt: '以下是普通话的句子。' }); }
    catch (e) {
      console.log('ai-speak: Whisper lỗi:', String((e && e.message) || e).slice(0, 300));
      return json({ error: why(e), detail: 'whisper: ' + String((e && e.message) || e).slice(0, 200) }, quotaOut(e) ? 429 : 503);
    }
    let heard = String((asr && asr.text) || '').trim();
    if (HALLU.test(heard) && !HALLU.test(target)) heard = '';
    const r = chamCau(heard, target, pinyin);
    // tip: thẻ web mở từ trước bản này chỉ biết hiện một mẹo
    return json({ heard, ...r, tip: r.tips[0] || '', left });
  } catch (e) {
    console.log('ai-speak: lỗi:', String((e && e.message) || e).slice(0, 300));
    return json({ error: why(e), detail: String((e && e.message) || e).slice(0, 200) }, 500);
  }
}
