#!/usr/bin/env python3
"""Tách bộ trang luyện tập từ bản HTML mới → public/luyen (chạy trong khung riêng của trang, xem src/pages/LegacyView.jsx).
Dùng: python3 scripts/luyen/build.py <site: bản HTML đã bung thành nhiều file> <public/luyen>

- Bỏ khỏi file công khai: ngữ pháp, chữ luyện viết, bài đọc, link video của khoá học (đều nằm trong database, chỉ Học viên xem).
- Bỏ các trang đã làm bằng React: trang chủ, kho, lộ trình, khoá học, cộng đồng, bài học, bảng đăng ký.
- Đề thi tách theo cấp (ex2…ex6.js), chỉ tải khi mở đề cấp đó. File nghe đề thi dùng lại public/legacy/audio*.
"""
import json, os, re, shutil, sys
SITE, OUT = sys.argv[1], sys.argv[2]
page = open(f'{SITE}/index.html', encoding='utf8').read()
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
W = lambda f, s: open(f'{OUT}/{f}', 'w', encoding='utf8').write(s.replace('(prefers-color-scheme:dark)', '(max-width:0)') if f.endswith('.js') else s)  # giao diện luôn sáng

# ---------- công cụ đọc JS: vị trí cuối của một giá trị / câu lệnh ----------
def end_of(s, i, stops=',;'):
    """đi từ i tới dấu trong stops ở mức ngoặc 0 (bỏ qua chuỗi, chú thích)"""
    d = 0
    while i < len(s):
        c = s[i]
        if c in '"\'`':
            q = c; i += 1
            while s[i] != q: i += 2 if s[i] == '\\' else 1
        elif s.startswith('/*', i): i = s.index('*/', i) + 1
        elif c in '([{': d += 1
        elif c in ')]}':
            d -= 1
            if d < 0: return i
        elif d == 0 and c in stops: return i
        i += 1
    return i
def blank_var(s, name, val):
    m = re.search(r'(?:(?<=var )|(?<=,))' + name + r'\s*=\s*(?=[\[{])', s)
    assert m, name
    return s[:m.end()] + val + s[end_of(s, m.end()):]
def strip_dark(css):
    while True:
        m = re.search(r'@media[^{]*prefers-color-scheme:\s*dark[^{]*\{', css)
        if not m: return css
        i, d = m.end(), 1
        while d: d += {'{': 1, '}': -1}.get(css[i], 0); i += 1
        css = css[:m.start()] + css[i:]

scripts = [(m.start(), m.end(), m.group(1), m.group(2)) for m in re.finditer(r'<script\b([^>]*)>([\s\S]*?)</script>', page)]
def pick(mark):
    r = [i for i, s in enumerate(scripts) if mark in s[3][:4000] or (len(s[3]) > 1e6 and mark in s[3])]
    assert len(r) == 1, (mark, r); return r[0]
drop = {pick(k) for k in ['Nguồn tc/home2.py', 'Trạm chuẩn bị trước khi học', 'Link bài giảng HSK1-HSK6', 'getElementById("dn2Img")', 'tab "Bài đọc" cho 144 bài',
                          'thứ tự nét cho các chữ HSK1', 'Trang Khóa học: 6 cấp HSK', 'Ảnh động thứ tự nét', 'Bảng đăng ký khóa học 3 màn hình', 'Test trình độ thay', 'Giới thiệu lần đầu']}
drop.add(next(i for i, s in enumerate(scripts) if 'id="exAud"' in s[2]))
drop.add(next(i for i, s in enumerate(scripts) if '"Bảng 214 bộ thủ"' in s[3]))      # trang Buổi 1–6 (có link bài giảng)
am, fix = pick('MotAm.doc(khóa'), pick('Bản sửa nội dung 30/12/2026')
main = next(i for i, s in enumerate(scripts) if len(s[3]) > 1e6 and i not in drop)

# ---------- mã chính ----------
s = scripts[main][3]
for v in ['GMD', 'GMD2', 'GMD3', 'G4D', 'G5D', 'G6D', 'WCH', 'WCH2', 'WCH3', 'WCH4', 'WCH5', 'WCH6'] + [f'WLS{k}' for k in ('', 2, 3, 4, 5, 6)] + [f'LSK{k}' for k in ('', 2, 3, 4, 5, 6)]:
    s = blank_var(s, v, '{}')
for v in ['DOCS', 'ARTS', 'DL', 'APPS']: s = blank_var(s, v, '[]')
for m in reversed(list(re.finditer(r'(?<![\w.])GMD\[\d+\]\s*=', s))): s = s[:m.start()] + s[end_of(s, m.end(), ';') + 1:]
s = blank_var(s, 'PR', '{}'); s = blank_var(s, 'AFF', '{}')
ex = {}
def take(m_re):
    global s
    pos = 0
    while True:
        m = m_re.search(s, pos)
        if not m: return
        e = end_of(s, m.end(), ';') + 1
        lv = m.group(1) or '1'
        if lv == '1': pos = e; continue
        ex.setdefault(lv, []).append(s[m.start():e]); s = s[:m.start()] + s[e:]; pos = m.start()
take(re.compile(r'(?<![\w.])EXD([2-6]?)\[\d+\]\s*='))
assert set(ex) == set('23456'), list(ex)
# ảnh dùng chung giữa các đề (_D) khai báo sẵn để tải lẻ từng cấp vẫn đủ
shared = dict(re.findall(r'_D\[(\d+)\]="(img/[^"]+)"', scripts[main][3]))
patch = [
    ('var t=document.getElementById("exAud");if(t)au.src="data:audio/mpeg;base64,"+t.textContent.trim()', 'au.src="../legacy/audio/hsk1-de1.mp3"'),
    ('[EX.id].au;au.dataset.w', '[EX.id].au.replace(/^audio/,"../legacy/audio");au.dataset.w'),
    ('function route(){', 'function route(){motNap(location.hash,route0)}function route0(){'),
]
for a, b in patch: assert s.count(a) == 1, a; s = s.replace(a, b)
for lv, parts in ex.items(): W(f'ex{lv}.js', '\n'.join(parts))

BRIDGE_HEAD = 'var _D=[];' + ''.join(f'_D[{k}]="{v}";' for k, v in shared.items()) + r'''
/* nạp đề thi theo cấp khi cần */
var motCo={};function motNap(h,cb){var m=/^#de-thi-([2-6])-/.exec(h)||/^#thi-hsk-([2-6])$/.exec(h),lv=m?m[1]:h==="#lam-bai"&&typeof EX!=="undefined"&&EX&&EX.lv>1?EX.lv:0;if(!lv||motCo[lv]===1){cb();return}
if(motCo[lv]){motCo[lv].push(cb);return}motCo[lv]=[cb];document.documentElement.classList.add("mot-tai");var s=document.createElement("script");s.src="ex"+lv+".js?v="+MOT_V;s.onload=function(){var w=motCo[lv];motCo[lv]=1;document.documentElement.classList.remove("mot-tai");w.forEach(function(f){f()})};s.onerror=function(){motCo[lv]=0;document.documentElement.classList.remove("mot-tai");toast("Không tải được đề thi, kiểm tra mạng rồi thử lại nhé.")};document.head.appendChild(s)}
'''
BRIDGE = r'''
/* Nối với web Mọt (trang ngoài): tài khoản, ngân hàng, link cộng đồng; bấm sang mục khác thì trang ngoài chuyển */
(function(){var P=null;try{if(parent!==window&&parent.__mot)P=parent.__mot}catch(e){}
var RA={"#trang-chu":"/","#kho":"/kho","#lo-trinh":"/lo-trinh","#khoa-hoc":"/khoa-hoc","#cong-dong":"/cong-dong","#tro-choi-nghe":"/tro-choi-nghe"};
function ra(h){var m;if(RA[h])return RA[h];if(m=/^#bai-hoc-(\d+)-(\d+)$/.exec(h))return"/bai-hoc/"+m[1]+"/"+m[2];if(m=/^#buoi-(\d+)$/.exec(h))return"/bai-hoc/100/"+m[1];return h===""||h==="#"?"/":""}
window.khReg=function(){di("/nang-cap")};
function di(p){if(P)P.go(p);else location.href="../#"+p}
/* chạy trước bộ định tuyến của trang này */
window.addEventListener("hashchange",function(e){var p=ra(location.hash);if(p){e.stopImmediatePropagation();di(p);return}if(P)P.sync(location.hash)},true);
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-nav],a[href^='#']");if(!b)return;var h=b.dataset.nav||b.getAttribute("href"),p=ra(h);if(p&&h!=="#"){e.preventDefault();e.stopImmediatePropagation();di(p)}},true);
if(!P)return;
if(P.bank)for(var k in P.bank)if(P.bank[k])BANK[k]=P.bank[k];
if(window.COMM&&P.comm)for(k in P.comm)if(P.comm[k])COMM[k]=P.comm[k];
var bt=document.getElementById("meBtn"),mn=document.getElementById("meMenu");if(bt&&mn){var n=bt.cloneNode(true);bt.replaceWith(n);
window.motTK=function(){var u=P.user;n.classList.toggle("in",!!u);n.querySelector(".ini").textContent=u?u.ini:""};motTK();
n.addEventListener("click",function(e){e.stopPropagation();var o=mn.hidden;mn.innerHTML="";var t=document.createElement("b");t.textContent=P.user?"Xin chào, "+P.user.name+"!":"Bạn chưa đăng nhập";mn.appendChild(t);P.menu().forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x[0];b.onclick=function(){mn.hidden=true;x[1]()};mn.appendChild(b)});mn.hidden=!o;n.setAttribute("aria-expanded",String(o))});
document.addEventListener("click",function(e){if(!mn.contains(e.target))mn.hidden=true})}
document.documentElement.classList.add("trong-khung")})();
'''

# ---------- bản sửa nội dung: chỉ giữ phần của từ vựng / pinyin / đề thi ----------
f = scripts[fix][3]; i = f.index('var D=') + 6; D, n = json.JSONDecoder().raw_decode(f[i:])
D = [x for x in D if re.match(r'VCW|HZ$|TH$|EXD|ST$', x[0][0])]
fixjs = '(function(){var D=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';' + f[i + n:].lstrip(' ;')

# ---------- giọng đọc thu sẵn (Nhại câu + Bài đọc trong trang bài học) ----------
a = scripts[am][3]
assert '"/_blob/"+U[g]' in a
a = a.replace('"/_blob/"+U[g]:"am/"+g+".zip"', 'motG+"_blob/"+U[g]+".zip":"am/"+g+".zip"').replace('(function(){', '(function(){var motG=(document.currentScript&&document.currentScript.src||"").replace(/[^\\/]*$/,"");', 1)
W('am.js', a)

# ---------- ghép trang ----------
used_js = []
out, last = [], 0
for k, (b, e, attr, code) in enumerate(scripts):
    out.append(page[last:b]); last = e
    if k in drop: continue
    if k == main: code = BRIDGE_HEAD + s + BRIDGE; name = 'main.js'
    elif k == fix: name, code = 'sua.js', fixjs
    elif k == am: name = 'am.js'; code = None
    elif 'src=' in attr or 'text/plain' in attr: out.append(page[b:e]); continue
    elif code.strip() == 'var _D=[];': continue
    else: name = f'p{k}.js'; code = code.replace('"/_blob/"+U[g]', '"_blob/"+U[g]+".zip"')
    if code is not None: W(name, code); used_js.append(code)
    out.append(f'<script src="{name}?v=@V@"></script>')
out.append(page[last:]); html = ''.join(out)
# bỏ nội dung các trang đã có bản React (giữ khung rỗng để mã không lỗi)
html = re.sub(r'(<section id="v-home"[^>]*>)[\s\S]*?(?=</section>)', r'\1', html, count=1)
# ô ủng hộ cuối trang Ôn tập: bỏ (web có mục ủng hộ riêng ở Kho)
html, k = re.subn(r'<section class="ot-dn"[\s\S]*?</section>', '', html); assert k == 1
# thẻ “Mọt chạy đường nghe”: trò chơi của web (src/pages/GameRun.jsx), không có trong bản HTML gốc
GAME = """<article class="ot-card ot-game">
<div class="ot-ch c5" style="background:linear-gradient(135deg,#f0a23a,#b8321f)"><h3 class="ot-gt">MỌT CHẠY ĐƯỜNG NGHE</h3><div class="ot-gs" aria-hidden="true"><span>苹果</span><span>几岁</span><span>多少钱</span><span>去哪儿</span></div><span class="ot-ic" aria-hidden="true" style="font-size:28px">🏃</span></div>
<div class="ot-cb">
<ul class="ot-li"><li>Nghe câu tiếng Trung rồi rẽ vào làn có biển đúng</li><li>3 mạng, combo điểm, kỷ lục cá nhân</li><li>Sai câu nào có thẻ giải thích và nghe lại câu đó</li></ul>
<div class="ot-btns"><button type="button" class="solid" data-nav="#tro-choi-nghe">Chơi ngay ›</button></div>
</div>
</article>
"""
i = html.index('id="v-on-tap"'); j = html.rindex('</article>', i, html.index('</section>', i)) + len('</article>')
html = html[:j] + '\n' + GAME + html[j:]
html = html.replace('<html lang="vi">', '<html lang="vi" data-theme="light">').replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">\n<meta name="color-scheme" content="only light">\n<script>if(parent===window)location.replace("../"+(location.hash||"#/"));var MOT_V="@V@"</script>', 1)
html = re.sub(r'(<style[^>]*>)([\s\S]*?)(</style>)', lambda m: m[1] + strip_dark(m[2]) + m[3], html)
html = re.sub(r'\n{3,}', '\n', html)
html = html.replace('</head>', '<style>html,body{overflow-x:clip}#v-on-tap .ot-game{order:9}.ot-game .ot-gt{margin:0;color:#fff;font-size:22px;text-shadow:0 2px 0 rgba(0,0,0,.2)}.ot-game .ot-gs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:22px;padding:16px;border-radius:14px;background:#fffdf6;border:2px solid #2b2a22}.ot-game .ot-gs span{padding:14px 8px;border-radius:10px;text-align:center;font-size:24px;font-weight:700;background:#ffe3b0;color:#2b2a22}#v-home,#v-kho,#v-lo-trinh,#v-khoa-hoc,#v-cong-dong,#v-lesson,.hb,.bell{display:none!important}.mot-tai body{cursor:progress}.mot-tai body::after{content:"Đang tải đề thi…";position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#2b2a22;color:#fff;border-radius:999px;padding:9px 18px;font-weight:700;z-index:200}</style>\n</head>', 1)
import hashlib
V = hashlib.sha1((html + ''.join(used_js)).encode()).hexdigest()[:8]
W('index.html', html.replace('@V@', V))

# ---------- chép đúng những tệp còn dùng ----------
shutil.copytree(f'{SITE}/pinyin', f'{OUT}/pinyin'); shutil.copytree(f'{SITE}/bt', f'{OUT}/bt'); shutil.copytree(f'{SITE}/b56', f'{OUT}/b56')
text = html + ''.join(used_js) + a + ''.join(sum(ex.values(), []))
seen = set()
def grab(t):
    for r in set(re.findall(r'(?:img|_blob|hskk|hsk|hero|kho|bt)/[\w./-]+\.\w{2,5}', t)):
        if r in seen: continue
        seen.add(r); src = f'{SITE}/{r}'
        if not os.path.exists(src): continue
        os.makedirs(os.path.dirname(f'{OUT}/{r}'), exist_ok=True); shutil.copy(src, f'{OUT}/{r}')
        if r.endswith(('.js', '.css')): grab(open(src, encoding='utf8').read())
    for h in set(re.findall(r'"([0-9a-f]{32})"', t)):   # mã tệp ghép đường dẫn lúc chạy
        for ext in ('zip', 'js', 'webp', 'mp3', 'mp4', 'jpg'):
            r = f'_blob/{h}.{ext}'
            if r not in seen and os.path.exists(f'{SITE}/{r}'):
                seen.add(r); os.makedirs(f'{OUT}/_blob', exist_ok=True); shutil.copy(f'{SITE}/{r}', f'{OUT}/{r}')
grab(text)
print('bản', V, '· html', len(html) // 1024, 'KB · main', os.path.getsize(f'{OUT}/main.js') // 1024, 'KB ·', len(seen), 'tệp ·', {k: sum(map(len, v)) // 1024 for k, v in ex.items()})

# ---------- hai khối dùng trong trang Lộ trình (React): trạm chuẩn bị, test trình độ ----------
import glob
W('prep.js', open(glob.glob(f'{SITE}/_blob/d899145e*.js')[0], encoding='utf8').read())
t = scripts[next(i for i, x in enumerate(scripts) if 'Test trình độ thay' in x[3][:200])][3]
t = t[:t.index('/* Nhận ngay lộ trình')]
o1 = 'var J=document.querySelector("#v-lo-trinh .jr");if(!J||!window.ST)return;\nvar css=document.createElement("style");'
assert t.count(o1) == 1
t = t.replace('(function(){\n' + o1, 'window.MotTestMount=function(J){if(!J||!window.ST)return;var x0=document.getElementById("ttD");if(x0)x0.remove();\nvar css=document.getElementById("ttCss")||document.createElement("style");css.id="ttCss";')
assert t.rstrip().endswith('})();'); t = t.rstrip()[:-5] + '};'
o2 = re.search(r'var r=oKH\(\)\?.*?block:"start"\}\)', t); assert o2
t = t[:o2.start()] + 'window.motVaoBac(luu.l)' + t[o2.end():]
assert 'window.addEventListener("hashchange",function(){if(D&&D.open)D.close()});' in t
W('test.js', t)
print('prep.js + test.js')

# ---------- bài tương tác Buổi 5 (nét cơ bản) và Buổi 6 (214 bộ thủ): trang bài học React gọi thẳng, đường dẫn tính từ gốc web ----------
b = open(f'{SITE}/b56/b56.js', encoding='utf8').read()
b, k = re.subn(r'(?<=["\'(`])(b56|bt|_blob)/', r'luyen/\1/', b)
W('b56/b56.js', b); print('b56:', k, 'đường dẫn')
svg = re.findall(r'luyen/(_blob/[0-9a-f]+\.svg)', b)
for r in svg: shutil.copy(f'{SITE}/{r}', f'{OUT}/{r}')
