// La historia del caso: un solo escenario a pantalla completa, con cámara, que cambia conforme se lee.
// Unidades del mundo: piso en y = 0, hacia arriba es negativo, una persona mide unas 470. La cámara se encuadra sola.
// Cada caso trae `elenco` (quiénes son) e `historia` (dónde están, qué hacen y qué objetos hay en cada párrafo).
const X = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const p = (d, c = '') => `<path d="${d}" class="${c}"/>`;
const r = (x, y, w, h, c = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
const o = (x, y, q, c = '') => `<circle cx="${x}" cy="${y}" r="${q}" class="${c}"/>`;
const g = (c, s, st = '') => `<g class="${c}"${st ? ` style="${st}"` : ''}>${s}</g>`;
const en = (x, y, s, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})">${s}</g>`;
const rep = (n, f) => [...Array(n).keys()].map(f).join('');
const t = (x, y, s, q, c = '') => `<text x="${x}" y="${y}" style="--q:${q}px" text-anchor="middle" class="${c}">${X(s)}</text>`;

/* ---------- personas: angulares, sin rostro, con un filo de luz ---------- */
const PELO = {
  corto: ['', p('M-25 -424L-27 -455-10 -472 22 -469 34 -457 20 -451-6 -449-13 -436-15 -420z', 'pe')],
  largo: [p('M-31 -452L-14 -476 16 -474 28 -458 8 -440-4 -400-6 -346-40 -340-36 -398z', 'pe'), p('M-24 -430L-27 -455-12 -474 18 -472 31 -456 25 -436 14 -452-6 -449-14 -424z', 'pe')],
  chongo: [p('M-44 -462l14-12 14 8-2 18-16 6-12-8z', 'pe'), p('M-25 -424L-27 -455-10 -472 20 -469 30 -455 14 -453-8 -447-15 -422z', 'pe')],
  calvo: ['', p('M-25 -424L-26 -446-18 -448-14 -422z', 'pe') + p('M-26 -446L-12 -464 14 -465 27 -450-18 -448z', 'ca2')],
  rizo: ['', p('M-26 -424L-31 -440-28 -458-18 -472-4 -478 12 -475 26 -468 32 -454 26 -446 16 -452 4 -447-8 -450-15 -424z', 'pe')],
  gorra: ['', p('M-26 -426L-27 -448-18 -470 4 -476 24 -466 28 -449 52 -444 50 -438-15 -440-16 -424z', 'pe') + p('M-26 -449L28 -449 52 -444 50 -438-26 -441z', 'ro')],
  casco: ['', p('M-28 -442L-26 -462-10 -480 12 -480 27 -462 30 -444 44 -441 44 -436-32 -436z', 'bl')],
  canoso: ['', p('M-25 -424L-27 -455-10 -472 22 -469 34 -457 20 -451-6 -449-13 -436-15 -420z', 'gr')],
};
// Dónde queda cada muñeca. a: izquierda en pantalla, b: derecha; obj: lo que lleva; h: 0 esconde esa mano (bolsillo).
const POSE = {
  firme: { a: [-61, -212], b: [61, -212] },
  bolsillo: { a: [-61, -212], b: [50, -226], hb: 0 },
  bolsillos: { a: [-50, -226], b: [50, -226], ha: 0, hb: 0 },
  cruza: { a: [12, -296], b: [-14, -284] },
  cintura: { a: [-46, -238], b: [46, -238] },
  senala: { a: [-61, -212], b: [172, -366] },
  revisa: { a: [-46, -238], b: [176, -330] },
  explica: { a: [-88, -284], b: [112, -300] },
  telefono: { a: [-61, -212], b: [34, -396], obj: 'tel' },
  papel: { a: [0, -282], b: [30, -276], obj: 'hoja' },
  carpeta: { a: [-61, -212], b: [18, -262], obj: 'carp' },
  gorra: { a: [-14, -232], b: [22, -232], obj: 'gor' },
  venda: { a: [-61, -212], b: [-8, -288], obj: 'vend' },
  carga: { a: [44, -262], b: [96, -262], obj: 'caja' },
  sentado: { a: [-34, -262], b: [58, -262] },
  sentadotel: { a: [-34, -262], b: [34, -396], obj: 'tel' },
};
const OBJ = {
  tel: p('M-9 68h14v34h-14z', 'ob'), hoja: p('M-40 58l44-14 16 54-44 14z', 'bl') + p('M-30 68l26-8M-27 78l26-8M-24 88l18-6', 'rayita'),
  carp: p('M-30 50l54-6 6 70-54 6z', 'cp') + p('M-14 62l24-3', 'rayita'), gor: p('M-34 82l6-20 22-8 20 10 4 14 24 5-2 6z', 'pe') + p('M18 78l24 5-2 6-76-6z', 'ro'),
  vend: p('M-13 26L13 26 14 84-12 86z', 'bl') + p('M-13 26L13 26 14 84-12 86zM-12 38l25 7M-12 52l25 7M-12 66l25 7', 'rayita'), caja: p('M-62 30h78v66h-78z', 'gr') + p('M-23 30v66', 'rayita'),
};
const HO = 72, AN = 74;
function brazo([sx, sy], [hx, hy], lado) { // dos ángulos para llegar de hombro a muñeca
  const dx = hx - sx, dy = hy - sy, d = Math.min(HO + AN - 1, Math.max(12, Math.hypot(dx, dy))), G = 180 / Math.PI;
  const f = Math.atan2(-dx, dy), al = Math.acos(Math.max(-1, Math.min(1, (HO * HO + d * d - AN * AN) / (2 * HO * d)))), a1 = f + lado * al;
  const ex = -Math.sin(a1) * HO, ey = Math.cos(a1) * HO, ux = Math.sin(f) * -d, uy = Math.cos(f) * d;
  let a2 = Math.atan2(-(ux - ex), uy - ey) - a1; a2 = Math.atan2(Math.sin(a2), Math.cos(a2));
  return [a1 * G, a2 * G];
}
const manga = (c, objs, encima = '') => p('M-14 -8L4 -13 14 -6 11 74-10 74z', c) + p('M14 -6L11 74 6 74 8 -8z', 'fi')
  + g('ante', objs + p('M-7 66L7 66 10 82 5 95-4 94-8 81z', 'ca mano') + o(0, 0, 10.4, c) + p('M-10.4 0L10.4 0 8 66-7 66z', c) + p('M10.4 0L8 66 4 66 6 0z', 'fi') + p('M-7 64h15v5h-15z', 'pu') + encima);
const ROPA = { traje: 'ne', saco: 'gr2', camisa: 'bl2', trabajo: 'tr', playera: 'gr', chaleco: 'tr', blusa: 'ro' };
function persona(q, e, poses) {
  const m = e.cuerpo === 'm', S = m ? 42 : 52, ropa = e.ropa || 'traje', c = ROPA[ropa] || 'ne', [atras, frente] = PELO[e.pelo] || PELO.corto;
  const torso = m ? 'M-13 -388L-46 -366-40 -300-32 -262-42 -204 40 -204 31 -262 38 -300 46 -364 17 -388z' : 'M-14 -388L-62 -364-55 -290-49 -202 46 -202 53 -290 62 -362 18 -388z';
  const filo = m ? 'M46 -364L38 -300 31 -262 40 -204 34 -204 25 -262 32 -300 38 -368z' : 'M62 -362L53 -290 46 -202 39 -202 45 -290 52 -367z';
  const cuello = { traje: p('M-11 -388L27 -388 13 -278z', 'bl') + p('M4 -380h11l2 9 4 64-8 14-8-14-3-64z', 'co') + p('M-11 -388L13 -278 9 -202M27 -388L13 -278', 'lin') + p('M-11 -388l-12 26 12 6-6 8 30 70z', c) + p('M27 -388l8 24-9 6 5 8-18 72z', c) + p('M27 -388l8 24-9 6 5 8-18 72M-11 -388l-12 26 12 6-6 8 30 70', 'lin'),
    saco: p('M-11 -388L25 -388 12 -290z', m ? 'ro' : 'bl') + p('M-11 -388l-9 24 10 6-5 8 27 60 10-62 5-10-6-6 4-20M12 -290L8 -204', 'lin'), camisa: p('M-13 -388L8 -372 26 -388 18 -364 8 -372-6 -362zM8 -372L6 -204', 'lin'),
    trabajo: p('M-13 -388L8 -368 26 -388M8 -368L6 -204M-36 -318h26v24h-26z', 'lin') + p('M-54 -276L52 -276 51 -262-53 -262z', 'refl'), chaleco: p('M-34 -376L-30 -204M34 -376L30 -204M8 -370L6 -204', 'lin') + p('M-54 -290L52 -290 51 -274-53 -274z', 'refl'),
    playera: p('M-13 -388L6 -378 24 -388', 'lin'), blusa: p('M-12 -388L8 -352 25 -388z', 'ca') + p('M-12 -388L8 -352 25 -388M8 -352L6 -204', 'lin') }[ropa] || '';
  const pierna = (l, k) => g('pierna p' + l, k + (l === 'a' ? p('M-44 -14h29l12 8v6h-41z', 'za') : p('M12 -14h27l17 8v6h-44z', 'za')));
  const an = m ? .84 : 1;
  return `<g class="per fuera" data-q="${X(q)}"><ellipse cx="4" cy="2" rx="104" ry="15" class="som"/><g class="cuerpo">`
    + `<g class="piernas" transform="scale(${an} 1)">${pierna('a', p('M-49 -212L0 -212-8 -110-15 -12-43 -12-47 -110z', 'pa') + p('M0 -212L-8 -110-15 -12-21 -12-15 -110-8 -212z', 'fi'))}${pierna('b', p('M-6 -212L46 -212 43 -110 39 -12 12 -12 9 -110z', 'pa') + p('M46 -212L43 -110 39 -12 32 -12 36 -110 38 -212z', 'fi'))}</g>`
    + g('resp', atras + p('M-13 -406L13 -400 16 -380 4 -372-14 -382z', 'ca2') + p(torso, c) + cuello + p(filo, 'fi')
      + g('cabeza', p('M-21 -450L23 -453 29 -422 25 -400 8 -388-13 -397z', 'ca') + p('M-21 -450L0 -452-2 -392-13 -397z', 'ca2') + (e.barba ? p('M-17 -420L-8 -416 4 -410 27 -416 25 -399 8 -386-14 -396z', 'pe') : '') + (e.bigote ? p('M8 -414L28 -417 28 -409 8 -407z', 'pe') : '') + (e.lentes ? p('M4 -436h12v9h-11zM19 -436h9v8h-8zM-14 -434L4 -433', 'lente') : '') + frente)
      + ['a', 'b'].map(l => { const ob = [...new Set([...poses].map(k => POSE[k.replace('<', '')]?.obj).filter(Boolean))]; const pon = f => l === 'b' ? ob.filter(k => (k === 'vend') === f).map(k => `<g class="ob" data-o="${k}">${OBJ[k]}</g>`).join('') : ''; return `<g class="bra" data-b="${l}" data-s="${l === 'a' ? -S + 3 : S - 3}">${manga(c, pon(false), pon(true))}</g>`; }).join(''))
    + '</g></g>';
}

/* ---------- objetos: centrados en x = 0, apoyados en el piso ---------- */
const rueda = (x, q = 34) => g('rue', o(x, -q, q, 'ne') + o(x, -q, q * .5, 'k1') + p(`M${x - q * .5} ${-q}h${q}M${x} ${-q * 1.5}v${q}`, 'lin'));
const COSA = {
  maquina: () => r(-130, -340, 240, 326, 'k3') + r(98, -340, 12, 326, 'fi') + r(-118, -14, 34, 14, 'ne') + r(64, -14, 34, 14, 'ne') + r(-108, -316, 116, 116, 'k4') + g('giro', o(-50, -258, 46, 'k2') + p('M-50 -258L-50 -302-30 -290zM-50 -258L-6 -258-18 -238zM-50 -258L-50 -214-70 -226zM-50 -258L-94 -258-82 -278z', 'k4')) + p('M-108 -290h116M-108 -258h116M-108 -226h116', 'lin') + r(28, -316, 56, 70, 'ne') + g('luz1', o(42, -300, 5, 'ro')) + r(36, -286, 40, 7, 'k1') + r(36, -272, 26, 7, 'k2') + r(-108, -176, 192, 16, 'k4') + r(-86, -140, 150, 112, 'ne') + rep(9, i => en(-66 + i % 5 * 27, -44 - (i > 4 ? 26 : 0), r(0, 0, 22, 20, 'hie')))+ g('vapor', rep(4, i => g('vp', o(-60 + i * 34, -150, 20, 'nb'), `--d:${-i * 1.1}s`))),
  compresor: () => r(-150, -22, 300, 14, 'ne') + r(-138, -8, 26, 8, 'ne') + r(112, -8, 26, 8, 'ne') + `<rect x="-140" y="-128" width="270" height="104" rx="50" class="k3"/>` + p('M-96 -120v88M84 -120v88', 'lin') + r(-70, -190, 90, 64, 'k4') + rep(5, i => r(-64 + i * 17, -184, 8, 52, 'k2')) + g('giro', o(74, -170, 38, 'ne') + o(74, -170, 26, 'k2') + p('M74 -196v52M48 -170h52', 'lin')) + p('M74 -208L-20 -196M74 -132L-20 -140', 'lin') + p('M-70 -168h-40v-60h-60', 'tubo') + o(-104, -206, 13, 'bl') + p('M-104 -206l7-7', 'rayr'),
  tarima: () => r(-120, -20, 240, 7, 'k4') + rep(4, i => r(-116 + i * 72, -13, 18, 13, 'k4')) + rep(11, i => { const f = i < 4 ? 0 : i < 8 ? 1 : 2, k = i < 4 ? i : i < 8 ? i - 4 : i - 8, x = -116 + k * 58 + (f === 2 ? 28 : 0), y = -64 - f * 44; return `<rect x="${x}" y="${y}" width="56" height="42" rx="7" class="hie"/>` + p(`M${x + 12} ${y + 14}h30M${x + 12} ${y + 24}h18`, 'lin'); }),
  cajas: () => rep(6, i => { const f = i < 3 ? 0 : i < 5 ? 1 : 2, k = i < 3 ? i : i < 5 ? i - 3 : 0, x = -120 + k * 80 + f * 40; return r(x, -72 - f * 74, 78, 72, i % 2 ? 'k2' : 'k3') + p(`M${x + 39} ${-72 - f * 74}v24`, 'lin'); }),
  camion: () => r(-250, -250, 330, 200, 'bl') + r(-250, -250, 330, 10, 'k2') + r(-250, -120, 330, 8, 'ro') + r(68, -250, 12, 200, 'k1') + p('M86 -50V-196H164L212 -128V-50z', 'ne') + p('M104 -180H156L190 -128H104z', 'k1') + r(-260, -56, 476, 14, 'ne') + rueda(-176) + rueda(-96) + rueda(148) + g('luz1', r(206, -96, 9, 16, 'bl')),
  escritorio: () => r(-210, -158, 420, 14, 'ne') + r(-196, -144, 392, 144, 'k4') + p('M-60 -144v144M60 -144v144', 'lin') + r(48, -172, 60, 14, 'ne') + p('M20 -272h116v84H20z', 'ne') + p('M28 -264h100v68H28z', 'pant') + r(-190, -170, 84, 5, 'bl') + r(-186, -176, 84, 5, 'gr') + r(-188, -182, 78, 5, 'bl') + p('M166 -158l6-20h18l6 20z', 'ne'),
  mesa: () => p('M-430 -150H430L470 -128H-470z', 'k4') + r(-470, -128, 940, 14, 'ne') + r(-330, -114, 60, 114, 'ne') + r(270, -114, 60, 114, 'ne') + rep(4, i => p(`M${-340 + i * 200} -134l12-12h64l-6 12z`, 'bl')) + p('M-20 -138h96l8-52h-92z', 'ne') + r(196, -168, 13, 28, 'vid') + r(-210, -168, 13, 28, 'vid'),
  silla: () => p('M-44 -250h78l6 128h-90z', 'ne') + r(-52, -132, 104, 16, 'k4') + r(-6, -116, 12, 84, 'ne') + p('M-44 -8L0 -34 44 -8', 'grue'),
  hielera: () => r(-150, -220, 300, 206, 'bl') + r(-150, -232, 300, 18, 'k2') + r(138, -214, 12, 200, 'k1') + t(-4, -128, 'HIELO', 58, 'ltr') + r(-134, -14, 30, 14, 'ne') + r(104, -14, 30, 14, 'ne') + r(-150, -86, 300, 12, 'ro'),
  archivero: () => rep(2, j => r(-94 + j * 96, -300, 90, 300, 'k3') + rep(4, i => r(-88 + j * 96, -292 + i * 73, 78, 65, 'k4') + r(-62 + j * 96, -268 + i * 73, 26, 6, 'k1'))) + rep(6, i => r(-80 + i * 22, -340, 18, 40, i % 3 ? 'k2' : 'ro')),
  montacargas: () => r(-96, -118, 170, 76, 'ro') + p('M-80 -118V-250H30L52 -118', 'grue') + r(80, -290, 13, 280, 'ne') + r(93, -30, 100, 9, 'ne') + rueda(-52, 30) + rueda(44, 30) + en(144, -30, r(-46, -74, 92, 74, 'k2')),
  banca: () => rep(3, i => r(-150 + i * 104, -118, 92, 12, 'k4') + r(-150 + i * 104, -210, 92, 74, 'k3')) + r(-140, -106, 10, 106, 'ne') + r(134, -106, 10, 106, 'ne') + r(-150, -106, 304, 8, 'ne'),
  estante: () => r(-150, -420, 10, 420, 'ne') + r(140, -420, 10, 420, 'ne') + rep(4, i => r(-150, -398 + i * 104, 300, 9, 'ne') + rep(4, k => r(-132 + k * 68, -398 + i * 104 + (i < 3 ? 48 : 40), 54, i < 3 ? 56 : 46, (i + k) % 3 ? 'k2' : 'k4'))),
  contenedor: () => r(-240, -200, 480, 200, 'k3') + rep(15, i => r(-228 + i * 31, -190, 12, 180, 'k4')) + r(230, -200, 10, 200, 'fi'),
};

/* ---------- lugares: [atrás, en medio, al frente] ---------- */
const ciudad = (y, c, n = 16, s = 1) => rep(n, i => { const h = (120 + (i * 97 % 190)) * s, x = -900 + i * 170; return r(x, y - h, 140, h, c) + rep(6, k => r(x + 18 + k % 3 * 40, y - h + 24 + Math.floor(k / 3) * 46, 20, 24, 'vent')); });
const piso = c => r(-2600, 0, 6200, 900, c) + r(-2600, 0, 6200, 6, 'k2');
const polvo = () => g('polvo', rep(16, i => g('mota', o(-500 + i * 113, -120 - (i * 167 % 520), 2.5 + i % 3, 'bl'), `--d:${-i * 1.7}s`)));
const lampara = x => r(x - 2, -1100, 4, 380, 'k4') + p(`M${x - 58} -690L${x - 24} -726H${x + 24}L${x + 58} -690z`, 'ne') + g('foco', p(`M${x - 54} -690H${x + 54}L${x + 260} 0H${x - 260}z`, 'haz'));
const LUGAR = {
  nave: () => [r(-2600, -1500, 6200, 1500, 'k0') + rep(70, i => r(-1800 + i * 64, -900, 3, 900, 'k1')) + rep(9, i => { const x = -1300 + i * 420; return r(x, -800, 280, 170, 'cielo') + p(`M${x + 93} -800v170M${x + 186} -800v170M${x} -715h280`, 'marco'); }) + g('rayos', rep(4, i => p(`M${-880 + i * 840} -800h280l-330 800h-420z`, 'haz'))),
    piso('ps') + r(-2600, -960, 6200, 26, 'k3') + r(-2600, -860, 6200, 14, 'k3') + p('M-1800 -860' + rep(34, i => `l60 -${i % 2 ? -78 : 78}l60 0`.replace('--', '')), 'viga') + rep(6, i => r(-1100 + i * 640, -940, 46, 940, 'k2') + r(-1100 + i * 640, -940, 9, 940, 'k1') + r(-1112 + i * 640, -26, 70, 26, 'k3')) + p('M-1800 -560H-420V-420M-420 -560H1000V-660H2600', 'tubo') + p('M-1800 -534H2600', 'tubo2') + r(1010, -430, 250, 430, 'k4') + rep(7, i => g('tira', r(1016 + i * 35, -424, 31, 420, 'vid'), `--d:${-i * .6}s`)) + rep(4, i => lampara(-700 + i * 560)),
    r(-1010, -1300, 120, 2000, 'fr') + r(1560, -1300, 150, 2000, 'fr') + polvo()],
  oficina: () => [r(-2600, -1500, 6200, 1500, 'k0') + r(-2600, -110, 6200, 110, 'k1') + r(150, -700, 640, 420, 'cielo') + `<svg x="150" y="-700" width="640" height="420" viewBox="150 -700 640 420">${ciudad(-280, 'k1', 14, .9)}</svg>` + g('persiana', rep(13, i => r(150, -700 + i * 32, 640, 7, 'bl'))) + r(138, -712, 664, 14, 'k3') + r(138, -282, 664, 16, 'k3') + r(464, -700, 10, 420, 'k3') + g('rayos', p('M190 -280H760L460 0H-160z', 'haz')),
    piso('ps') + o(-60, -610, 52, 'ne') + o(-60, -610, 44, 'bl') + p('M-60 -610v-26', 'manh') + g('manecilla', p('M-60 -610v-36', 'rayr')) + r(-560, -560, 330, 12, 'k4') + r(-560, -440, 330, 12, 'k4') + rep(9, i => r(-548 + i * 34, -636, 26, 76, i % 4 ? 'k2' : 'k4')) + rep(8, i => r(-540 + i * 36, -512, 28, 72, i % 3 ? 'k3' : 'ro')) + r(900, -620, 130, 170, 'k3') + r(912, -608, 106, 146, 'bl') + p('M930 -580h70M930 -556h70M930 -532h44', 'lin') + en(1000, 0, COSA.archivero()) + lampara(420),
    p('M1240 700V-190Q1240 -250 1300 -250H1470Q1530 -250 1530 -190V700z', 'fr') + polvo()],
  patio: () => [r(-2600, -1700, 6200, 1700, 'cielo') + g('sol', o(980, -560, 74, 'sl')) + p('M-2600 -150L-900 -330-420 -230 200 -390 760 -250 1300 -360 3600 -170V0H-2600z', 'k0') + rep(5, i => { const x = -900 + i * 620; return r(x, -760, 14, 760, 'k2') + r(x - 62, -724, 138, 9, 'k2'); }) + rep(2, j => p('M-900 ' + (-722 + j * 26) + rep(5, () => 'q310 90 620 0'), 'cable')),
    piso('ps') + r(-1100, -600, 1480, 600, 'k1') + r(-1120, -626, 1520, 30, 'k3') + rep(23, i => r(-1090 + i * 64, -596, 3, 596, 'k0')) + rep(3, i => { const x = -960 + i * 440; return r(x, -350, 300, 350, 'k4') + rep(7, k => r(x, -350 + k * 50, 300, 4, 'k3')) + r(x - 14, -368, 328, 18, 'ne') + g('luz1', o(x + 150, -400, 9, 'ro')); }) + rep(7, i => p(`M${-1000 + i * 420} 40l-90 200h26l84-200z`, 'k1')),
    rep(3, i => r(-960 + i * 1260, -70, 58, 700, 'fr')) + polvo()],
  calle: () => [r(-2600, -1700, 6200, 1700, 'cielo') + g('sol', o(820, -690, 100, 'sl')) + ciudad(0, 'k0', 18, 2.1) + g('nubes', p('M-300 -800h260l-40-26h-90l-30-20h-70z', 'bl') + p('M900 -900h240l-30-24h-80l-30-18h-60z', 'bl')),
    piso('ps') + r(-520, -520, 980, 520, 'k1') + r(-540, -548, 1020, 34, 'k3') + r(-460, -500, 600, 92, 'ne') + t(-160, -434, 'ABARROTES', 62, 'letrero') + p('M-480 -396H440L480 -326H-520z', 'ro') + rep(8, i => p(`M${-440 + i * 116} -396h58l6 70h-68z`, 'bl')) + r(-440, -310, 380, 200, 'k4') + rep(8, i => r(-424 + i * 46, -200, 34, 76, i % 3 ? 'k2' : 'k1')) + r(-440, -120, 380, 10, 'k3') + r(40, -320, 180, 320, 'ne') + r(54, -306, 152, 306, 'k4') + r(700, -720, 16, 720, 'k3') + r(640, -720, 80, 12, 'k3') + r(-2600, 60, 6200, 14, 'k1') + g('carro', en(0, 70, p('M-170 -20V-70L-110 -78-70 -124H50L104 -78 160 -66V-20z', 'k4') + p('M-60 -114H-12V-80H-92zM0 -114H46L84 -80H0z', 'k0') + rueda(-100, 26) + rueda(98, 26))),
    r(-920, -1300, 30, 2000, 'fr') + g('calor', polvo())],
  sala: () => [r(-2600, -1500, 6200, 1500, 'k0') + r(-760, -820, 1840, 640, 'cielo') + ciudad(-180, 'k1', 18, 1.5) + r(-2600, -1500, 1840, 1500, 'k0') + r(1080, -1500, 2000, 1500, 'k0') + rep(6, i => r(-770 + i * 368, -820, 14, 640, 'k3')) + r(-780, -834, 1880, 16, 'k3') + r(-780, -186, 1880, 18, 'k3') + g('rayos', rep(4, i => p(`M${-660 + i * 368} -180h300l-160 180h-360z`, 'haz'))),
    piso('ps') + r(-1160, -720, 330, 210, 'ne') + r(-1146, -706, 302, 182, 'pant') + g('grafica', rep(5, i => r(-1120 + i * 54, -550 - i * 22, 34, 16 + i * 22, i === 4 ? 'ro' : 'k1'))) + rep(3, i => r(-262 + i * 420, -1500, 4, 700, 'k4') + p(`M${-330 + i * 420} -760L${-296 + i * 420} -800H${-224 + i * 420}L${-190 + i * 420} -760z`, 'ne')),
    p('M1260 700V-120Q1260 -190 1330 -190H1520Q1590 -190 1590 -120V700z', 'fr') + polvo()],
  pasillo: () => [r(-2600, -1500, 6200, 1500, 'k0') + r(-2600, -760, 6200, 18, 'k2') + g('foco', rep(7, i => r(-1100 + i * 440, -742, 250, 13, 'bl') + p(`M${-1100 + i * 440} -729h250l90 729h-430z`, 'haz'))),
    piso('ps') + rep(5, i => { const x = -900 + i * 480; return r(x - 12, -466, 224, 466, 'k3') + r(x, -454, 200, 454, 'k4') + r(x + 46, -420, 108, 170, 'vid') + o(x + 178, -220, 8, 'bl'); }) + r(-2600, -60, 6200, 60, 'k2'),
    r(300, -1300, 74, 2000, 'fr') + polvo()],
  clinica: () => [r(-2600, -1500, 6200, 1500, 'k0') + r(-2600, -330, 6200, 26, 'k1') + r(-420, -720, 480, 320, 'cielo') + g('persiana', rep(10, i => r(-420, -720 + i * 32, 480, 7, 'bl'))) + r(-432, -732, 504, 14, 'k3') + r(-432, -402, 504, 14, 'k3') + g('rayos', p('M-400 -400H40L-160 0H-700z', 'haz')),
    piso('ps') + r(620, -500, 300, 500, 'k2') + r(634, -486, 132, 486, 'vid') + r(774, -486, 132, 486, 'vid') + r(690, -620, 160, 84, 'bl') + p('M758 -606h24v16h16v24h-16v16h-24v-16h-16v-24h16z', 'ro') + r(180, -640, 260, 170, 'k3') + r(192, -628, 236, 146, 'bl') + p('M212 -600h180M212 -574h180M212 -548h120', 'lin') + en(-340, 0, COSA.banca()) + en(20, 0, COSA.banca()),
    r(1240, -1300, 120, 2000, 'fr') + polvo()],
  puerto: () => [r(-2600, -1700, 6200, 1700, 'cielo') + g('sol', o(-300, -640, 70, 'sl')) + r(-2600, -120, 6200, 120, 'k1') + g('barco', p('M300 -120L240 -260H1500L1440 -120z', 'k3') + rep(12, i => r(300 + i % 6 * 170, -330 - Math.floor(i / 6) * 74, 160, 70, i % 3 ? 'k2' : 'k4')) + r(1330, -470, 110, 210, 'bl')),
    piso('ps') + g('grua', r(-560, -1000, 34, 1000, 'k4') + r(-260, -1000, 34, 1000, 'k4') + r(-900, -1020, 1500, 40, 'k4') + p('M-543 -1020L-420 -1240-243 -1020M-420 -1240L560 -1020', 'viga') + g('gancho', r(236, -980, 5, 420, 'ne') + r(130, -560, 220, 96, 'ro'))) + rep(9, i => en(820 + i % 3 * 500, -Math.floor(i / 3) * 202, COSA.contenedor())),
    rep(2, i => r(-900 + i * 2300, -110, 90, 800, 'fr')) + polvo()],
  campo: () => [r(-2600, -1700, 6200, 1700, 'cielo') + g('sol', o(760, -520, 84, 'sl')) + p('M-2600 -160L-1000 -400-300 -210 420 -440 1100 -220 3600 -330V0H-2600z', 'k0') + p('M-2600 -80Q-600 -210 500 -90T3600 -110V0H-2600z', 'k1'),
    piso('ps') + rep(18, i => p(`M${-1500 + i * 180} 8L${-2300 + i * 270} 420h34L${-1484 + i * 180} 8z`, 'k2')) + rep(3, i => r(640 + i * 190, -470, 160, 470, 'k2') + p(`M${640 + i * 190} -470L${720 + i * 190} -550 ${800 + i * 190} -470z`, 'k4') + r(786 + i * 190, -470, 14, 470, 'k1')) + rep(12, i => g('mata', p(`M${-1100 + i * 120} 0l-26 -88 26 40 6 -72 12 74 26 -40 -24 86z`, 'k3'), `--d:${-i * .5}s`)),
    rep(5, i => r(-1200 + i * 700, -190, 34, 900, 'fr')) + p('M-1600 -130H2400M-1600 -30H2400', 'cerca')],
};

/* ---------- escenario ---------- */
const capa = (d, s, c = '') => `<g class="mov ${c}" style="--p:${d}"><g class="capa" data-d="${d}">${s}</g></g>`;
const objeto = q => `<g class="cosa fuera${q.startsWith('plan:') ? ' plan' : ''}" data-c="${X(q)}"><g>${(COSA[q.replace(/^plan:/, '').replace(/#.*$/, '')] || (() => ''))()}</g></g>`;
export function teatro(pasos, elenco, yo) {
  const poses = {}, atras = new Set(), delante = new Set(), lugares = new Set();
  pasos.forEach(s => { lugares.add(s.lugar); (s.gente || []).forEach(([q, , k]) => { if (!elenco[q]?.tu) (poses[q] ??= new Set()).add(k || 'firme'); }); (s.cosas || []).forEach(([c]) => atras.add(c)); (s.delante || []).forEach(([c]) => delante.add(c)); });
  const L = [...lugares].map(k => [k, (LUGAR[k] || LUGAR.oficina)()]), hay = pasos.some(s => (s.gente || []).some(x => elenco[x[0]]?.tu));
  return `<div class="teatro" data-yo="${X(yo)}"><svg class="mundo" aria-hidden="true">${L.map(([k, l]) => g('lugar', capa(.55, l[0]) + capa(.85, l[1])).replace('<g', `<g data-l="${X(k)}"`)).join('')}${capa(1, `<g>${[...atras].map(objeto).join('')}</g><g>${Object.entries(poses).map(([q, k]) => persona(q, elenco[q] || {}, k)).join('')}</g><g>${[...delante].map(objeto).join('')}</g>`)}${L.map(([k, l]) => g('lugar', capa(1.4, l[2])).replace('<g', `<g data-l="${X(k)}"`)).join('')}</svg>`
    + (hay ? `<svg class="espalda" viewBox="0 0 400 520" aria-hidden="true"><g class="resp">${p('M168 150L144 118 138 66 158 26 204 12 248 28 266 68 258 120 236 152 238 196 330 232 372 300 392 540 8 540 30 300 70 234 166 196z', 'ne')}${p('M248 28L266 68 258 120 236 152 238 196 330 232 372 300 392 540 378 540 358 306 320 244 226 206 224 148 246 116 254 70 240 34z', 'fi')}${p('M166 196L204 214 238 196', 'lin')}</g></svg>` : '')
    + '<i class="vela"></i><p class="rotulo" aria-hidden="true"></p><div class="voces" aria-hidden="true"></div></div>';
}
const nuevo = (n, f) => { const era = n.classList.contains('fuera'); if (era) n.classList.add('ya'); f(); if (era) { n.getBoundingClientRect(); n.classList.remove('ya', 'fuera'); } };
const ALTO = { general: 800, medio: 610, cerca: 350 };
export function encuadra(el) {
  const s = el?._s; if (!s) return; const W = el.clientWidth, H = el.clientHeight, movil = innerWidth <= 900, gente = (s.gente || []).filter(x => !el._e[x[0]]?.tu), yo = (s.gente || []).some(x => el._e[x[0]]?.tu);
  if (!W || !H) return;
  const xs = gente.map(x => x[1]); if (!xs.length) xs.push(s.foco ?? 0);
  const plano = s.plano || 'medio', a = Math.min(...xs), b = Math.max(...xs), x0 = movil ? 0 : Math.min(W * .4, 540), x1 = W * (yo ? .8 : .98), an = b - a + (plano === 'general' ? 420 : 250);
  const z = Math.min(H * .93 / ALTO[plano], (x1 - x0) / an), fx = s.foco ?? (a + b) / 2, cx = (x0 + x1) / 2, y0 = plano === 'cerca' ? Math.max(H * .93, H * .3 + 476 * z) : H * .93;
  el.querySelectorAll('.capa').forEach(k => { k.style.transform = `translate(${cx - z * fx * k.dataset.d}px,${y0}px) scale(${z})`; });
  const orden = [...gente].sort((m, n) => m[1] - n[1]), px = q => cx + z * (q[1] - fx);
  el.querySelectorAll('.voces p').forEach(v => {
    const q = v.dataset.v; if (el._e[q]?.tu) { v.style.cssText = movil ? 'right:8px;bottom:56%;max-width:120px' : 'right:15%;bottom:60%;max-width:200px'; return; }
    const i = orden.findIndex(x => x[0] === q), h = px(orden[i]), izq = i ? h - px(orden[i - 1]) : 2 * (h - x0), der = i < orden.length - 1 ? px(orden[i + 1]) - h : 2 * (W - h), m = Math.max(84, Math.min(movil ? 190 : 270, Math.min(izq, der) - 12));
    v.style.cssText = `left:${Math.max(x0 + m / 2 + 6, Math.min(W - m / 2 - 6, h))}px;bottom:${Math.min(H - (movil ? 74 : 110), H - y0 + 490 * z)}px;max-width:${m}px;transform:translateX(-50%)`;
  });
}
export function actua(el, pasos, i, elenco, texto = x => x) {
  const s = pasos[Math.min(i, pasos.length - 1)]; if (!s || el._paso === i) return; el._paso = i; el._s = s; el._e = elenco;
  el.dataset.luz = s.luz || 'dia'; el.classList.toggle('conmigo', (s.gente || []).some(x => elenco[x[0]]?.tu));
  el.querySelectorAll('.lugar').forEach(n => n.classList.toggle('ve', n.dataset.l === s.lugar));
  const gente = Object.fromEntries((s.gente || []).map(x => [x[0], x]));
  el.querySelectorAll('[data-q]').forEach(n => {
    const x = gente[n.dataset.q]; if (!x) { n.classList.add('fuera'); return; }
    const k = x[2] || 'firme', P = POSE[k.replace('<', '')] || POSE.firme, dir = k[0] === '<' ? -1 : 1, m = elenco[x[0]]?.cuerpo === 'm' ? .86 : 1;
    if (!n.classList.contains('fuera') && Math.abs((n._x ?? x[1]) - x[1]) > 40) { n.classList.add('anda'); setTimeout(() => n.classList.remove('anda'), 1400); } n._x = x[1];
    nuevo(n, () => { n.style.transform = `translate(${x[1]}px,0px) scale(${dir},1)`;
      n.classList.toggle('sienta', k.includes('sentado'));
      n.querySelectorAll('.bra').forEach(b => { const l = b.dataset.b, sx = +b.dataset.s, [h1, h2] = brazo([sx, -352], [P[l][0] * m, P[l][1]], l === 'a' ? 1 : -1); b.style.transform = `translate(${sx}px,-352px) rotate(${h1}deg)`; b.querySelector('.ante').style.transform = `translate(0px,72px) rotate(${h2}deg)`; b.querySelector('.mano').style.opacity = P['h' + l] === 0 ? 0 : 1; });
      n.querySelectorAll('[data-o]').forEach(b => b.classList.toggle('ve', b.dataset.o === P.obj)); });
  });
  const cosas = Object.fromEntries([...(s.cosas || []), ...(s.delante || [])].map(x => [x[0], x]));
  el.querySelectorAll('[data-c]').forEach(n => { const x = cosas[n.dataset.c]; if (!x) n.classList.add('fuera'); else nuevo(n, () => { n.style.transform = `translate(${x[1]}px,0px) scale(${x[2] || 1})`; }); });
  const ro = el.querySelector('.rotulo'), tx = texto(s.rotulo || ''); if (ro.textContent !== tx) { ro.textContent = tx; ro.classList.remove('ve'); ro.getBoundingClientRect(); ro.classList.toggle('ve', !!tx); }
  const dice = Object.fromEntries(s.dice || []);
  el.querySelector('.voces').innerHTML = (s.gente || []).filter(x => !elenco[x[0]]?.extra).map(([q], j) => { const e = elenco[q] || {}, d = dice[q] && texto(dice[q]); return `<p data-v="${X(q)}" style="--d:${.7 + j * .25}s"><b>${X(e.tu ? el.dataset.yo : e.nombre || q)}</b>${s.fichas && e.rol ? `<span>${X(e.rol)}</span>` : ''}${d ? `<em class="${d.length < 6 ? 'cifra' : ''}">${X(d)}</em>` : ''}</p>`; }).join('');
  el.querySelectorAll('.voces p').forEach((v, j) => { v._d = `${.7 + j * .25}s`; });
  encuadra(el); el.querySelectorAll('.voces p').forEach(v => v.style.setProperty('--d', v._d));
}
