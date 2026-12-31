// Vẽ rồng bay bằng WebGL: lưới tam giác bọc theo sống lưng, trong đó bờm, chỏm đuôi phất theo gió và chân đạp nhẹ.
const VS = 'attribute vec4 a;attribute float b;uniform vec2 c;varying vec2 p;varying float w;void main(){p=a.zw;w=b;gl_Position=vec4(a.x/c.x*2.-1.,1.-a.y/c.y*2.,0.,1.);}';
const FS = `precision highp float;varying vec2 p;varying float w;uniform sampler2D s;uniform vec4 z;uniform float t,m;
float cua(float a,float b,float w,float x){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
void main(){vec2 u=p,d=vec2(0.);float r=1.-(1.-u.x)*z.x,l=u.x*z.x,h=(u.x-z.z)*z.x;
float bom=cua(z.y,.79,.05,r)*cua(.06,.64,.07,u.y)*smoothstep(.83,.66,r);
d+=bom*vec2(.011*sin(t*3.6+u.y*13.+r*9.),.034*sin(t*3.1+r*17.)+.014*sin(t*5.3+r*29.+u.y*7.));
float duoi=1.-smoothstep(.06,.26,l);d.y+=duoi*(.03*sin(t*3.2+l*18.)+.012*sin(t*5.+l*30.));
float sau=cua(-.1,.1,.035,h)*smoothstep(z.w,z.w+.2,u.y);d+=sau*vec2(.034*sin(t*2.7+.5),.02*sin(t*2.7+1.7));
float tr=cua(.78,.92,.03,r)*smoothstep(.8,1.,u.y);d+=tr*vec2(.024*sin(t*2.7+3.),.016*sin(t*2.7+4.));
float t2=smoothstep(.85,.98,r)*cua(.74,.9,.04,u.y);d.y+=t2*.03*sin(t*2.7+1.2);
d.x/=z.x;u-=d;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)discard;gl_FragColor=texture2D(s,u)*m*w;}`;
// [chiều dài so với khổ gốc, mép trái của bờm/khăn, tâm chân sau, chân sau bắt đầu từ]
export const DANG = { bay: [1, 0.56, 0.415, 0.78], 'bay-ao': [1, 0.56, 0.415, 0.78], bay3: [1, 0.5, 0.42, 0.78], bay4: [1.37, 0.5, 0.47, 0.74], bay5: [1.9, 0.12, 0.42, 0.68], bay6: [2.64, 0.12, 0.33, 0.68], nbay5: [1.44, 0.42, 0.48, 0.72], nbay6: [1.59, 0.38, 0.51, 0.72] };

for (const t of Object.keys(DANG)) DANG[t + '-ao'] ??= DANG[t];

export function taoGio(cv) {
  const g = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!g) return null;
  const pr = g.createProgram();
  for (const [loai, ma] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(loai); g.shaderSource(o, ma); g.compileShader(o); g.attachShader(pr, o); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  const a = g.getAttribLocation(pr, 'a'), u = {}; const b = g.getAttribLocation(pr, 'b'); g.enableVertexAttribArray(a); g.enableVertexAttribArray(b); g.vertexAttribPointer(a, 4, g.FLOAT, false, 20, 0); g.vertexAttribPointer(b, 1, g.FLOAT, false, 20, 16);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  for (const n of ['c', 'z', 't', 'm']) u[n] = g.getUniformLocation(pr, n);
  const nho = new Map(), o = { hong: false };
  cv.addEventListener('webglcontextlost', () => { o.hong = true; });
  /** dinh: Float32Array [x, y, u, v, độ đậm]… theo dải tam giác; W×H là hệ toạ độ của x, y */
  o.ve = (im, ten, dinh, W, H, t, mo = 1) => {
    let tx = nho.get(im);
    if (!tx) {
      if (nho.size > 12) { nho.forEach((v) => g.deleteTexture(v)); nho.clear(); }
      tx = g.createTexture(); nho.set(im, tx); g.bindTexture(g.TEXTURE_2D, tx); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
      for (const [n, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, n, v);
    }
    g.bindTexture(g.TEXTURE_2D, tx); g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    if (!dinh) return;
    g.bufferData(g.ARRAY_BUFFER, dinh, g.DYNAMIC_DRAW); g.uniform2f(u.c, W, H); g.uniform4f(u.z, ...DANG[ten]); g.uniform1f(u.t, t % 6283.185); g.uniform1f(u.m, mo);
    g.drawArrays(g.TRIANGLE_STRIP, 0, dinh.length / 5);
  };
  return o;
}

let chung = null, cvChung = null;
/** Bay tại chỗ trong khung W×H (nhân k). Trả về canvas, hoặc null nếu máy không có WebGL */
export function uonBay(im, ten, x0, y0, w, h, W, H, k, t) {
  if (!cvChung) { cvChung = document.createElement('canvas'); chung = taoGio(cvChung); }
  if (!chung || chung.hong) return null;
  const cw = Math.round(W * k), cc = Math.round(H * k); if (cvChung.width !== cw || cvChung.height !== cc) { cvChung.width = cw; cvChung.height = cc; }
  const N = 72, d = new Float32Array((N + 1) * 10), L = DANG[ten][0];
  for (let i = 0; i <= N; i++) {
    const x = i / N, q = Math.min(1, x * 1.1), e = 1 - q * q * (3 - 2 * q), y = y0 + (3 + 17 * e) * Math.sin(t * 2.7 + x * 5 * L) + 5 * e * Math.sin(t * 1.6 + x * 8 * L + 1);
    d.set([x0 + x * w, y, x, 0, 1, x0 + x * w, y + h, x, 1, 1], i * 10);
  }
  chung.ve(im, ten, d, W, H, t); return cvChung;
}
