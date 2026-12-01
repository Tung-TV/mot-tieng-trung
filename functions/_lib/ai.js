// Dùng chung cho các Pages Function gọi Workers AI (ai-speak, ai-grade). Thư mục bắt đầu bằng _ và không có onRequest → không thành đường dẫn web.
export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export const han = (s) => (s || '').replace(/[^一-鿿]/g, '');
export function similarity(a, b) {
  const x = han(a), y = han(b); if (!x || !y) return 0;
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return Math.max(0, Math.round((1 - d[x.length][y.length] / Math.max(x.length, y.length)) * 100));
}
// Whisper hay “bịa” mấy câu này khi bản ghi im lặng / chỉ có tiếng ồn → coi như không nghe được gì
export const HALLU = /(点赞|订阅|转发|打赏|明镜|字幕|谢谢观看|感谢观看|请不吝|下次再见|中文字幕|以下是普通话)/;
// Workers AI có thể trả response là chuỗi, hoặc đã là object JSON
export function pickReview(r) {
  const raw = r && (r.response !== undefined ? r.response : r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content);
  if (raw && typeof raw === 'object') return raw;
  const txt = String(raw || '').replace(/<think>[\s\S]*?<\/think>/g, '');
  const m = txt.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}
// Gọi Workers AI, thử lại 1 lần khi lỗi tạm thời (quá tải, mạng). Hết hạn mức miễn phí trong ngày thì không thử lại.
export const quotaOut = (e) => /4006|daily free allocation|neurons/i.test(String((e && e.message) || e));
export async function runAI(env, model, input) {
  try { return await env.AI.run(model, input); } catch (e) {
    console.log('ai: ' + model + ' lỗi lần 1:', String((e && e.message) || e).slice(0, 300));
    if (quotaOut(e) || /5028|5007|deprecated|no such model/i.test(String((e && e.message) || e))) throw e;
    await new Promise((r) => setTimeout(r, 700));
    return env.AI.run(model, input);
  }
}
export const why = (e) => (quotaOut(e) ? 'Hôm nay AI chấm của Mọt đã dùng hết lượt miễn phí, bạn quay lại vào ngày mai nhé.' : 'AI đang bận, bạn thử lại sau ít phút nhé.');
export const b64 = (buf) => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };


// Mô hình chat chấm/nhận xét: thử lần lượt, mô hình nào bị Cloudflare ngừng hoặc không có thì chuyển sang mô hình sau.
// (@cf/qwen/qwen3-30b-a3b-fp8 bị ngừng từ 20/11/2026 → lỗi 5028.) Muốn đổi thứ tự: sửa danh sách này.
export const CHAT_MODELS = [
  '@cf/qwen/qwen3.8-27b',
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/mistralai/mistral-small-3.1-24b-instruct',
  '@cf/google/gemma-4-26b-a4b-it',
];
const gone = (e) => /5028|5007|deprecated|no such model|not found|unknown model|invalid model/i.test(String((e && e.message) || e));
let chatIdx = 0; // nhớ mô hình chạy được trong lần gọi trước (trong cùng một worker)
export async function runChat(env, messages, opts = {}) {
  let last;
  for (let k = chatIdx; k < CHAT_MODELS.length; k++) {
    try { const r = await runAI(env, CHAT_MODELS[k], { messages, ...opts }); chatIdx = k; return r; }
    catch (e) { last = e; if (!gone(e)) throw e; console.log('ai: bỏ qua ' + CHAT_MODELS[k] + ': ' + String((e && e.message) || e).slice(0, 160)); }
  }
  chatIdx = 0;
  throw last || new Error('Không có mô hình AI nào dùng được');
}
