/* Luyện shadowing: bấm ▶ là video phát ngay trong khung, ảnh bìa lấy thẳng từ YouTube. Chạy sau p16.js và tệp bìa của nó (build.py tự chép vào public/luyen) */
(function () {
  var X = window.SHX; if (!X) return;
  var S = X[0], dang = '', hen = 0, goc = null, MAU = ['#3b7dd8', '#7a5cc9', '#2f9e6e', '#4c9a2a', '#0f9a9a', '#d9772b', '#d94f3d', '#c2455f', '#b8862b', '#c9632b', '#8a5a44', '#2f5fa8'];
  var $ = function (s, g) { return (g || document).querySelector(s); }, yt = function (v) { return /youtube\.com/.test(v.u) && /^[\w-]{11}$/.test(v.id); };
  function bia() {
    S.forEach(function (c) { c.v.forEach(function (v) {
      var cu = v.im || '', the = (cu.match(/<span class="sh-tg">[^<]*<\/span>/) || [''])[0], m;
      if (yt(v)) v.im = '<img class="sh-im' + (/ np"/.test(cu) ? ' np' : '') + '" src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">' + the;
      else if (/background-image/.test(cu) && (m = /(chủ nhật|thứ \S+), ngày (\d+)\/(\d+)\//.exec(v.vi))) v.im = '<div class="sh-cv sh-dt" style="--c:' + MAU[m[3] - 1] + '"><small>早安</small><b>' + m[2] + '/' + m[3] + '</b><em>' + m[1][0].toUpperCase() + m[1].slice(1) + '</em></div>';
    }); });
  }
  function video() { var m = /^#shadowing-v-(\d+)-(\d+)$/.exec(location.hash), c = m && S[+m[1]]; return c ? c.v[+m[2]] : null; }
  function tat() { clearTimeout(hen); dang = ''; var k = $('#shRoot .sh-big'), p = k && $('.shx-may', k); if (p) p.remove(); if (k) k.classList.remove('dangxem'); }
  function phat(lan) { // lan: 0 youtube.com, 1 youtube-nocookie.com
    var v = video(), k = $('#shRoot .sh-big'); if (!v || !k) return;
    if (!yt(v)) { window.open(v.u, '_blank', 'noopener'); return; } // TikTok không cho phát trong trang khác, mở tab mới
    tat(); dang = location.hash; k.classList.add('dangxem');
    var o = document.createElement('div'), f = document.createElement('iframe'); o.className = 'shx-may';
    f.title = v.zh || v.vi; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = 'https://www.youtube' + (lan ? '-nocookie' : '') + '.com/embed/' + v.id + '?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    o.appendChild(f); k.appendChild(o);
    // trình phát im lặng quá 8 giây thì đổi máy chủ, vẫn im thì báo và đưa link
    var nghe = false; f.onload = function () { try { f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', '*'); } catch (e) { /* */ } };
    var tai = function (e) { if (e.source !== f.contentWindow) return; nghe = true; window.removeEventListener('message', tai); }; window.addEventListener('message', tai);
    hen = setTimeout(function () {
      window.removeEventListener('message', tai); if (nghe || !f.isConnected) return; if (!lan) { phat(1); return; }
      o.innerHTML = '<div class="shx-loi" role="alert"><b>Chưa tải được trình phát YouTube</b><p>Mạng bạn đang dùng có thể chặn YouTube. Thử đổi mạng, hoặc bấm nút “Xem video” bên dưới.</p></div>';
    }, 8000);
  }
  function don() { // gắn vai trò nút cho khung video sau mỗi lần vẽ lại trang
    var k = $('#shRoot .sh-big'); if (!k) return;
    var p = $('.sh-pp', k); if (p) { p.setAttribute('role', 'button'); p.tabIndex = 0; p.setAttribute('aria-label', 'Phát video'); }
    var n = $('#shRoot .sh-note'); var v = video(); if (n && v && yt(v)) n.textContent = 'Bấm ▶ trên khung để xem ngay tại đây. Nếu không xem được thì bấm nút này, video mở ở tab mới.';
  }
  function ve() {
    var r = document.getElementById('shRoot');
    if (r && dang && dang === location.hash && $('.shx-may', r)) { // đang xem mà bấm sao, pinyin…: chỉ thay phần chữ, không đụng khung video
      var t = document.createElement('div'); t.hidden = true; r.id = ''; t.id = 'shRoot'; r.after(t);
      try { goc(); } finally { t.id = ''; r.id = 'shRoot'; }
      ['.sh-tr', '.sh-stars'].forEach(function (s) { var a = $(s, r), b = $(s, t); if (a && b) a.replaceWith(b); }); t.remove(); return;
    }
    tat(); goc(); don();
  }
  function bat() { bia(); goc = window.shRender; window.shRender = ve; if (/^#shadowing/.test(location.hash)) ve(); }
  document.addEventListener('click', function (e) { if (e.target.closest('#v-sh .sh-big .sh-pp')) phat(0); });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#v-sh .sh-big .sh-pp')) { e.preventDefault(); phat(0); } });
  window.addEventListener('hashchange', function () { if (dang && dang !== location.hash) tat(); });
  var c = document.createElement('style');
  c.textContent = '#v-sh img.sh-im{width:calc(100% + 2px);height:calc(100% + 2px);object-fit:cover;display:block}#v-sh .sh-big .sh-pp{cursor:pointer}#v-sh .sh-big .sh-pp:focus-visible{outline:4px solid #ffb300;outline-offset:-6px}#v-sh .sh-big.dangxem>:not(.shx-may){visibility:hidden}.shx-may,.shx-may iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}.shx-loi{height:100%;display:grid;place-content:center;gap:6px;padding:16px;text-align:center;color:#fff}.shx-loi p{margin:0;max-width:44ch;line-height:1.5}';
  document.head.appendChild(c);
  var tep = $('script[src*="1489e6099dd15d64"]'); if (X.ok || !tep) bat(); else { tep.addEventListener('load', bat); tep.addEventListener('error', bat); }
})();
