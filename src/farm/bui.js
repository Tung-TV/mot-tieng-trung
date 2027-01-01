// Bụi vàng lấp lánh và quầng sáng dịu theo sau rồng lúc bay. Vẽ trên một canvas riêng nằm dưới hình rồng.
let hat = null, sao = null;
function khuon(ve) { const e = document.createElement('canvas'); e.width = e.height = 64; const c = e.getContext('2d'); c.translate(32, 32); ve(c); return e; }
function nap() {
  hat = khuon((c) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 32); g.addColorStop(0, 'rgba(255,214,92,1)'); g.addColorStop(0.3, 'rgba(250,182,50,.55)'); g.addColorStop(1, 'rgba(246,160,30,0)'); c.fillStyle = g; c.fillRect(-32, -32, 64, 64); });
  sao = khuon((c) => { c.fillStyle = '#f4b02c'; for (const r of [30, 12]) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.2 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.fillStyle = '#fff3c4'; } });
}
export function taoBui() {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), ds = []; let du = 0; cv.className = 'rong-bay'; cv.setAttribute('aria-hidden', 'true');
  /** Q = các điểm [x, y, cỡ] từ đầu tới đuôi, cao = bề cao hình rồng, day = số hạt mỗi giây, mo = độ đậm */
  const ve = (Q, cao, day, dt, mo) => {
    if (!hat) nap(); const W = innerWidth, H = innerHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } c.clearRect(0, 0, W, H);
    if (Q && mo > 0.02) {
      c.globalAlpha = 0.075 * mo; for (let i = 0; i < Q.length; i += 4) { const r = cao * 0.62 * Q[i][2]; c.drawImage(hat, Q[i][0] - r, Q[i][1] - r, r * 2, r * 2); }
      for (du += day * dt * mo; du >= 1; du--) { const q = Q[Math.floor(Math.random() ** 0.7 * (Q.length - 1))], g = Math.random() * 6.283, r = cao * 0.3 * q[2] * Math.random(); if (ds.length < 220) ds.push({ x: q[0] + Math.cos(g) * r, y: q[1] + Math.sin(g) * r, vx: (Math.random() - 0.5) * 34, vy: (Math.random() - 0.6) * 30, t: 0, lau: 0.9 + Math.random() * 1.3, co: (2.5 + Math.random() * 6) * (0.5 + q[2] * 0.6), s: Math.random() < 0.3, p: Math.random() * 6 }); }
    }
    for (let i = ds.length - 1; i >= 0; i--) { const h = ds[i]; h.t += dt; if (h.t > h.lau) { ds.splice(i, 1); continue; } h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 16 * dt; const q = h.t / h.lau, r = h.co * (h.s ? 1.5 : 1) * (1 - q * 0.5); c.globalAlpha = Math.min(1, q * 8) * (1 - q) * (0.65 + 0.35 * Math.sin(h.t * 11 + h.p)); c.drawImage(h.s ? sao : hat, h.x - r, h.y - r, r * 2, r * 2); }
    c.globalAlpha = 1; return ds.length;
  };
  return { cv, ve };
}
