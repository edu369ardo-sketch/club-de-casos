// El hilo del club: un nudo que se desenreda conforme avanza el participante.
// a = avance (0 enredado, 1 resuelto); fin = hasta dónde llega el hilo (fracción del ancho).
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const mezcla = (a, b, t) => a + (b - a) * t;
function azar(s) { let x = (s * 2654435761) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const previo = new Map();

function puntos(o, W, H) {
  const r = azar(+o.semilla || 7), f = [r(), r(), r(), r()].map(x => x * 6.283), p = [];
  const y0 = H / 2;
  if (o.modo === 'riesgo') {
    const amp = { bajo: .07, moderado: .2, alto: .4 }[o.nivel] || .1, sube = { bajo: .1, moderado: .22, alto: .36 }[o.nivel] || .1;
    for (let i = 0; i <= 160; i++) { const s = i / 160; p.push([6 + s * (W - 12), H * (.5 + sube * .7) - H * sube * 1.4 * s + Math.sin(s * 15) * H * amp * .5 * Math.sin(Math.PI * s)]); }
    return p;
  }
  if (o.modo === 'linea') {
    const M = o.partes.length, w = W / M;
    o.partes.forEach((a, j) => { const f = [r(), r()].map(x => x * 6.283), z = Math.pow(1 - a, .8), k = 2.6 + (+o.nivel || 1) * .5, x0 = j ? (j - .5) * w : -8, x1 = (j + .5) * w;
      for (let i = 0; i <= 150; i++) { const s = i / 150, e = suave(s / .3) * suave((1 - s) / .3) * z, t = 6.283 * s * k;
        p.push([mezcla(x0, x1, s) + e * Math.min(w * .22, H * .5) * Math.cos(t + f[0]), y0 + e * H * .36 * (.75 * Math.sin(t * .83 + f[1]) + .25 * Math.sin(t * 1.9 + f[0]))]); } });
    p.push([W + 8, y0]); return p;
  }
  const mini = o.modo === 'mini', nudo = mini ? 1 : (o.ancho || .4), N = mini ? 320 : 760;
  const x0 = mini ? 4 : -12, x1 = W * nudo - (mini ? 4 : 0), cx = mini ? W / 2 : W * nudo * .52;
  const RY = H * .43, RX = Math.min(mini ? W * .34 : W * nudo * .44, RY * 1.5), k = 3.6 + (+o.nivel || 1) * 1.5;
  const flojo = Math.pow(1 - o.a, .85);
  for (let i = 0; i <= N; i++) {
    const s = i / N, env = suave(s / .14) * suave((1 - s) / .14), t = 6.283 * s;
    const bola = s < .5 ? mezcla(x0, cx, 1 - (1 - Math.min(1, s / .16)) ** 2) : mezcla(cx, x1, Math.max(0, (s - .84) / .16) ** 2);
    const ox = .68 * Math.cos(t * k + f[0]) + .32 * Math.cos(t * k * 1.618 + f[1]);
    const oy = .68 * Math.sin(t * k * .79 + f[2]) + .32 * Math.sin(t * k * 1.37 + f[3]);
    p.push([mezcla(mezcla(x0, x1, s), bola, flojo) + env * flojo * RX * ox, y0 + env * flojo * RY * oy]);
  }
  if (!mini && o.fin > nudo) p.push([W * o.fin, y0]);
  return p;
}
function dibuja(cv, o) {
  const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  const d = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d'), css = getComputedStyle(cv);
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
  const col = css.color, borde = css.getPropertyValue('--borde').trim() || col, g = +o.grueso || 5, p = puntos(o, W, H);
  c.lineJoin = 'round';
  const traza = (i, j) => { c.beginPath(); c.moveTo(p[i][0], p[i][1]); for (let k = i + 1; k <= j; k++) c.lineTo(p[k][0], p[k][1]); };
  if (o.modo === 'hero' && o.resto) { c.strokeStyle = css.getPropertyValue('--acero'); c.lineWidth = 2; c.beginPath(); c.moveTo(W * Math.max(o.fin, o.ancho || .4), H / 2); c.lineTo(W * .97, H / 2); c.stroke(); }
  if (g >= 4) { c.save(); c.shadowColor = 'rgba(15,28,48,.34)'; c.shadowBlur = 13 * d; c.shadowOffsetY = 15 * d; c.shadowOffsetX = 5 * d; c.strokeStyle = col; c.lineWidth = g; c.lineCap = 'round'; traza(0, p.length - 1); c.stroke(); c.restore(); }
  for (let i = 0; i < p.length - 1; i += 5) {
    const j = Math.min(p.length - 1, i + 5);
    traza(i, j); c.lineCap = 'butt'; c.strokeStyle = borde; c.lineWidth = g + Math.max(1.5, g * .5); c.stroke();
    traza(Math.max(0, i - 1), j); c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = g; c.stroke();
    if (g >= 4) { c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = g * .26; c.stroke(); }
  }
}
const lee = cv => { const x = cv.dataset; return { modo: x.hilo, a: +x.a || 0, fin: +x.fin || 0, ancho: +x.ancho || 0, semilla: x.semilla, nivel: x.nivel, grueso: x.grueso, resto: x.resto, partes: x.partes?.split(',').map(Number) }; };
const ro = new ResizeObserver(es => es.forEach(e => { if (!e.target._anima) dibuja(e.target, lee(e.target)); }));

export function linea(cv, partes) {
  const nuevo = partes.map(x => x.toFixed(2)).join(); if (cv.dataset.partes === nuevo) return;
  const de = cv._va || lee(cv).partes, t0 = performance.now(), o = lee(cv), turno = cv._turno = (cv._turno || 0) + 1; cv.dataset.partes = nuevo;
  if (quieto.matches) return dibuja(cv, { ...o, partes });
  const paso = t => { if (!cv.isConnected || cv._turno !== turno) return; const q = Math.max(0, Math.min(1, (t - t0) / 900)), e = 1 - Math.pow(1 - q, 3);
    cv._va = partes.map((x, i) => mezcla(de[i] ?? 0, x, e)); dibuja(cv, { ...o, partes: cv._va }); if (q < 1) requestAnimationFrame(paso); else cv._va = null; };
  requestAnimationFrame(paso);
}
export function hilos(raiz) {
  ro.disconnect();
  raiz.querySelectorAll('canvas[data-hilo]').forEach(cv => {
    const o = lee(cv), k = cv.dataset.k, de = k ? previo.get(k) ?? { a: 0, fin: o.ancho } : null;
    if (k) previo.set(k, { a: o.a, fin: o.fin });
    if (de && o.modo !== 'linea' && !quieto.matches && !document.hidden && (Math.abs(de.a - o.a) > .004 || Math.abs(de.fin - o.fin) > .004)) {
      const t0 = performance.now(); cv._anima = true;
      const paso = t => { const q = Math.max(0, Math.min(1, (t - t0) / 1300)), e = 1 - Math.pow(1 - q, 3); if (!cv.isConnected) return;
        dibuja(cv, { ...o, a: mezcla(de.a, o.a, e), fin: mezcla(de.fin, o.fin, e) }); if (q < 1) requestAnimationFrame(paso); else cv._anima = false; };
      requestAnimationFrame(paso);
    }
    ro.observe(cv);
  });
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => document.querySelectorAll('canvas[data-hilo]').forEach(cv => dibuja(cv, lee(cv))));
