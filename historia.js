// La historia del caso: un escenario con personajes que cambia conforme se lee.
// Lienzo de 640 x 460, piso en y = 410. Cada caso trae `elenco` (quiénes son) e `historia` (qué pasa en cada párrafo).
import { pieza } from './escenas.js?v=3';
const X = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const p = (d, c = '') => `<path d="${d}" class="${c}"/>`;
const o = (x, y, r, c = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const lim = (d, c = '') => p(d, 'lo') + p(d, 'li ' + c);
const g = (c, s) => `<g class="${c}">${s}</g>`;

const PELO = {
  corto: ['', p('M-23 -194q-3-29 23-29t23 29q-6-14-23-13t-23 13z', 'k')],
  largo: [p('M-27 -196q0-31 27-31t27 31v40q-5 9-12 4h-30q-7 5-12-4z', 'k'), p('M-22 -196q0-24 22-24t22 24q-6-15-26-15-14 2-18 15z', 'k')],
  chongo: [o(0, -224, 10, 'k'), p('M-23 -194q-3-27 23-27t23 27q-8-13-23-13t-23 13z', 'k')],
  calvo: ['', p('M-22 -192q-5-10 0-16 5 6 2 16zM22 -192q5-10 0-16-5 6-2 16z', 'k')],
  rizo: [[-18, -8, 8, 18].map((x, i) => o(x, -212 + (i % 3 ? -6 : 3), 10, 'k')).join(''), p('M-22 -198q6-14 22-14t22 14q2-24-22-24t-22 24z', 'k')],
  gorra: ['', p('M-23 -200q0-25 23-25t23 25z', 'R') + p('M14 -203h22q5 5-2 7h-20z', 'R')],
  canoso: ['', p('M-23 -194q-3-29 23-29t23 29q-6-14-23-13t-23 13z', 's')],
};
// Brazos por pose. c es la clase de la manga.
const izq = c => lim('M-25 -146q-10 26-7 54', c) + o(-32, -90, 6, 'piel'), der = c => lim('M25 -146q10 26 7 54', c) + o(32, -90, 6, 'piel');
const POSE = {
  cae: c => izq(c) + der(c),
  golpea: c => izq(c) + g('golpe', lim('M25 -146q12 16 38 6', c) + o(66, -142, 7, 'piel')) + g('toc', p('M80 -158l9-7M84 -144h12M80 -130l9 7', 'r')),
  cruza: c => lim('M-25 -146q-14 30 6 34l32-6', c) + lim('M25 -146q14 30-6 34l-30 2', c),
  senala: c => izq(c) + g('golpe', lim('M25 -146q16 0 42-16', c) + o(70, -164, 6, 'piel')),
  papel: c => lim('M-25 -146q-14 30 8 38', c) + lim('M25 -146q14 30-8 38', c) + g('fl', `<rect x="-19" y="-150" width="38" height="46" rx="2"/>` + p('M-11 -140h22M-11 -131h22M-11 -122h14', 'n s')),
  telefono: c => izq(c) + lim('M25 -146q24 22 2-34', c) + `<rect x="21" y="-206" width="9" height="22" rx="3" class="k"/>`,
  cintura: c => lim('M-25 -146q-30 22-4 44', c) + lim('M25 -146q30 22 4 44', c),
  abre: c => g('va', lim('M-25 -146q-14 26-36 8', c) + o(-63, -140, 6, 'piel') + lim('M25 -146q14 26 36 8', c) + o(63, -140, 6, 'piel')),
  gorra: c => lim('M-25 -146q-16 36 14 42', c) + lim('M25 -146q16 36-14 42', c) + g('fl', p('M-20 -100q0-20 20-20t20 20z', 'R') + p('M12 -102h20q4 4-2 6h-18z', 'R')),
  venda: c => izq(c) + p('M-20 -164l40 58', 'n r') + lim('M25 -146q10 34-22 36', c) + g('la', `<rect x="-14" y="-120" width="22" height="18" rx="6" class="R"/>` + p('M-8 -120v18M0 -120v18', 'n b')),
  susurra: c => izq(c) + lim('M25 -146q26 10 2-30', c) + o(24, -180, 7, 'piel'),
};
function persona(q, e, poses, nombre) {
  const c = e.ropa || '', [atras, frente] = PELO[e.pelo] || PELO.corto, tu = !!e.tu;
  const cara = tu ? p('M-23 -190q-3-33 23-33t23 33q-4 16-23 16t-23-16z', 'k')
    : g('ojo', o(-8, -195, 2.4, 'k') + o(8, -195, 2.4, 'k')) + (e.barba ? '' : p('M-6 -183q6 5 12 0', 'n bien') + p('M-6 -180q6-4 12 0', 'n mal2')) + p('M-14 -204l9 3M14 -204l-9 3', 'n mal2')
    + (e.barba ? g('pelo', p('M-20 -190q0 20 20 20t20-20q-4 9-12 8-8-4-16 0-8 1-12-8z', 'k') + p('M-6 -181q6 5 12 0', 'n boca bien') + p('M-6 -178q6-4 12 0', 'n boca mal2')) : '') + (e.bigote ? g('pelo', p('M-11 -184q11-9 22 0-11 3-22 0z', 'k')) : '')
    + (e.lentes ? o(-8, -195, 7, 'n') + o(8, -195, 7, 'n') + p('M-1 -195h2', 'n') : '');
  return `<g class="per fuera" data-enojo="${e.enojo ? 1 : ''}" data-q="${X(q)}"><ellipse cx="0" cy="2" rx="40" ry="5" class="sombra"/>`
    + lim('M-12 -88L-14 -8', 'lk') + lim('M12 -88L14 -8', 'lk') + p('M-28 0q0-10 12-10h8V0zM28 0q0-10-12-10H8V0z', 'zap')
    + g('resp', (tu ? '' : g('pelo', atras)) + p('M-6 -178h12v16h-12z', 'piel') + p('M-31 -146q2-18 24-20h14q22 2 24 20l-4 64h-54z', c) + o(0, -196, 21, 'piel') + g(tu ? 'pelo' : 'cara', cara) + (tu ? '' : g('pelo', frente))
      + [...poses].map(k => `<g class="pose${tu ? ' atras' : ''}" data-pose="${X(k)}">${(k[0] === '<' ? '<g transform="scale(-1 1)">' : '<g>') + (POSE[k.replace('<', '')] || POSE.cae)(c)}</g></g>`).join(''))
    + `<text y="24" text-anchor="middle" class="nom">${X(nombre)}</text></g>`;
}
const COSA = {
  puerta: () => `<rect x="86" y="18" width="68" height="120" rx="3"/>` + `<rect x="96" y="28" width="48" height="36" rx="2" class="s"/>` + o(142, 84, 4, 'R'),
  ventana: () => `<rect x="70" y="20" width="100" height="70" rx="3"/>` + p('M120 20v70M70 55h100', 'n s') + g('la', o(146, 42, 9, 'R')),
  grieta: () => g('pa', p('M120 -60l-14 40 22 26-20 34 18 30-16 34 12 34', 'n r')),
  mesa: () => `<rect x="30" y="84" width="180" height="9" rx="3"/>` + p('M46 93v45M194 93v45', 'n') + g('fl', `<rect x="92" y="62" width="36" height="22" rx="2"/>` + p('M99 70h22M99 77h14', 'n s')),
  calendario: () => `<rect x="70" y="40" width="100" height="92" rx="6"/>` + p('M70 64h100', 'n') + p('M92 32v16M148 32v16', 'n') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${82 + i % 4 * 21}" y="${74 + Math.floor(i / 4) * 24}" width="13" height="13" rx="2" class="${i === 6 ? 'R' : 's'}"/>`).join(''),
};
const nube = s => p('M20 96q-26-10-14-36 2-28 34-28 14-30 52-24 26-22 56-2 40-6 48 26 34 6 24 40-6 24-34 24-16 22-46 12-28 18-54 2-34 10-66-14z', 'nb') + `<g transform="translate(46 -6) scale(.62)">${s}</g>`;
function cosa(q) {
  const n = q.replace(/^nube:/, '').replace(/#.*$/, ''), s = COSA[n] ? COSA[n]() : pieza(n);
  return `<g class="cosa fuera" data-c="${X(q)}"><g>${q.startsWith('nube:') ? nube(s) : s}</g></g>`;
}
const ESC = 1.15;
export const hayCosa = (n, hay) => !!COSA[n] || hay(n);
export function teatro(spec, elenco, tuyo) {
  const poses = {}, cosas = new Set();
  spec.pasos.forEach(s => { (s.gente || []).forEach(([q, , k]) => (poses[q] ??= new Set()).add(k || 'cae')); (s.cosas || []).forEach(([c]) => cosas.add(c)); });
  return `<div class="teatro"><b class="rotulo" aria-hidden="true"></b><svg class="esc" viewBox="0 0 640 460" aria-hidden="true">${[...cosas].map(cosa).join('')}<path class="n suelo" d="M-1600 412H1600"/>${Object.entries(poses).map(([q, k]) => persona(q, elenco[q] || {}, k, elenco[q]?.tu ? tuyo : elenco[q]?.nombre || q)).join('')}</svg><div class="globos" aria-hidden="true"></div></div>`;
}
const pon = (n, t) => { const nuevo = n.classList.contains('fuera'); if (nuevo) n.style.transition = 'opacity .6s'; n.style.transform = t; if (nuevo) { n.getBoundingClientRect(); n.classList.remove('fuera'); setTimeout(() => { n.style.transition = ''; }, 650); } };
export function actua(el, spec, i, texto = x => x) {
  const s = spec.pasos[Math.min(i, spec.pasos.length - 1)]; if (!s || el._paso === i) return; el._paso = i;
  const gente = Object.fromEntries((s.gente || []).map(x => [x[0], x])), cosas = Object.fromEntries((s.cosas || []).map(x => [x[0], x]));
  el.querySelectorAll('[data-q]').forEach(n => {
    const x = gente[n.dataset.q]; if (!x) { n.classList.add('fuera'); return; }
    pon(n, `translate(${x[1]}px,410px) scale(${ESC})`); n.classList.toggle('feliz', x[3] ? x[3] === 'feliz' : !n.dataset.enojo); n.classList.toggle('tenue', !!s.luz && s.luz !== x[0]);
    n.querySelectorAll('[data-pose]').forEach(k => k.classList.toggle('ve', k.dataset.pose === (x[2] || 'cae')));
  });
  el.querySelectorAll('[data-c]').forEach(n => { const x = cosas[n.dataset.c]; if (!x) n.classList.add('fuera'); else { const e = x[3] || 1; pon(n, `translate(${x[1] - 120 * e}px,${(x[2] ?? 410) - 138 * e}px) scale(${e})`); } });
  el.querySelector('.rotulo').textContent = texto(s.rotulo || '');
  el.querySelector('.globos').innerHTML = (s.dice || []).filter(d => gente[d[0]]).map(([q, t], j) => `<p class="${t.length < 6 ? 'corto' : ''}" style="left:${Math.max(17, Math.min(83, gente[q][1] / 6.4))}%;--d:${.35 + j * .9}s">${X(texto(t))}</p>`).join('');
}
