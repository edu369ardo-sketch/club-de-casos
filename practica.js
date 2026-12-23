// Práctica corta: cuentas de servilleta. Cada una se arma con números nuevos.
const al = (a, b, s = 1) => a + s * Math.floor(Math.random() * ((b - a) / s + 1));
const uno = a => a[al(0, a.length - 1)];
const n = (x, d = 0) => x.toLocaleString('es-MX', { maximumFractionDigits: d });
const $ = x => '$' + n(x);

// k: tema, nv: nivel desde el que aparece, f: arma {q: pregunta, r: resultado, u: unidad, p: explicación}
export const TEMAS = [
  { k: 'margen', t: 'Margen', nv: 1, f() {
    const p = al(40, 400, 20), c = p * al(40, 80, 5) / 100, r = (p - c) / p * 100;
    return { q: `Vendes ${uno(['una caja', 'un servicio', 'una pieza'])} en ${$(p)} y te cuesta ${$(c)}. ¿Qué porcentaje del precio te queda de margen?`, r, u: '%', p: `(${$(p)} − ${$(c)}) ÷ ${$(p)} = ${n(r, 1)}%. El margen se mide sobre el precio, no sobre el costo.` };
  } },
  { k: 'equilibrio', t: 'Punto de equilibrio', nv: 1, f() {
    const m = al(10, 60, 5), v = al(20, 90, 5), q = al(400, 3000, 100), F = m * q;
    return { q: `Tus gastos fijos son de ${$(F)} al mes. Cobras ${$(v + m)} por unidad y cada una te cuesta ${$(v)}. ¿Cuántas unidades debes vender al mes para no perder?`, r: q, u: 'unidades', p: `Cada unidad deja ${$(m)}. ${$(F)} ÷ ${$(m)} = ${n(q)} unidades.` };
  } },
  { k: 'pista', t: 'Meses de efectivo', nv: 1, f() {
    const e = al(60, 200, 10) * 1000, s = e + al(30, 120, 10) * 1000, m = al(2, 12), c = m * (s - e);
    return { q: `Hay ${$(c)} en el banco. Cada mes entran ${$(e)} y salen ${$(s)}. ¿Para cuántos meses alcanza?`, r: m, u: 'meses', p: `Cada mes faltan ${$(s - e)}. ${$(c)} ÷ ${$(s - e)} = ${m} meses.` };
  } },
  { k: 'recupera', t: 'Recuperación', nv: 1, f() {
    const g = al(15, 80, 5) * 1000, o = al(5, 10) * 1000, m = al(8, 40, 2), I = m * (g - o);
    return { q: `Un equipo de ${$(I)} te daría ${$(g)} más de margen al mes, pero cuesta ${$(o)} mensuales operarlo. ¿En cuántos meses se paga?`, r: m, u: 'meses', p: `Deja ${$(g - o)} limpios al mes. ${$(I)} ÷ ${$(g - o)} = ${m} meses, sin contar intereses.` };
  } },
  { k: 'interes', t: 'Intereses', nv: 1, f() {
    const s = al(200, 3000, 100) * 1000, t = al(12, 30, 2), r = s * t / 1200;
    return { q: `Debes ${$(s)} a una tasa anual de ${t}%. ¿Cuánto pagas de intereses este mes?`, r, u: 'pesos', p: `${$(s)} × ${t}% ÷ 12 = ${$(r)}.` };
  } },
  { k: 'cobranza', t: 'Dinero en la calle', nv: 1, f() {
    const d = al(5, 60, 5) * 1000, a = uno([15, 30]), b = a + uno([15, 30, 45]), r = d * (b - a);
    return { q: `Vendes ${$(d)} diarios, todo a crédito. Tus clientes pasan de pagarte a ${a} días a pagarte a ${b}. ¿Cuánto dinero más tienes atorado con ellos?`, r, u: 'pesos', p: `${b - a} días más × ${$(d)} = ${$(r)}. La venta es la misma, pero ese dinero lo tienes que poner tú.` };
  } },
  { k: 'inventario', t: 'Inventario', nv: 1, f() {
    const c = al(10, 80, 5) * 1000, d = al(20, 120, 10), I = c * d;
    return { q: `Tienes ${$(I)} en inventario y cada día sale mercancía que te costó ${$(c)}. ¿Para cuántos días te alcanza?`, r: d, u: 'días', p: `${$(I)} ÷ ${$(c)} = ${d} días.` };
  } },
  { k: 'pedido', t: 'Pedido especial', nv: 2, f() {
    const v = al(20, 80, 5), m = al(4, 14, 2), q = al(1000, 6000, 500), x = al(2, 9) * 500, r = m * q - x;
    return { q: `Te piden ${n(q)} piezas a ${$(v + m)}. Producir cada una cuesta ${$(v)}, y el flete de todo el pedido son ${$(x)}. Tienes capacidad libre. ¿Cuánto ganas con el pedido?`, r, u: 'pesos', p: `${n(q)} × ${$(m)} − ${$(x)} = ${$(r)}. Los gastos fijos no cambian, por eso no entran.` };
  } },
  { k: 'descuento', t: 'Costo de un descuento', nv: 2, f() {
    const [m, d] = uno([[30, 10], [40, 10], [50, 10], [25, 5], [30, 5], [40, 20], [60, 20], [35, 10]]), r = d / (m - d) * 100;
    return { q: `Tu margen es de ${m}% del precio y das ${d}% de descuento. ¿Qué porcentaje más de unidades debes vender para ganar lo mismo?`, r, u: '%', p: `Antes ganabas ${m} de cada 100; ahora, ${m - d}. ${m} ÷ ${m - d} − 1 = ${n(r, 1)}% más.` };
  } },
  { k: 'cambio', t: 'Tipo de cambio', nv: 2, f() {
    const d = al(20, 200, 10) * 1000, a = al(170, 195, 5) / 10, s = al(5, 25, 5) / 10, r = d * s;
    return { q: `Debes ${n(d)} dólares. El dólar pasa de ${$(0).replace('0', n(a, 1))} a ${$(0).replace('0', n(a + s, 1))} pesos. ¿Cuántos pesos más te cuesta la deuda?`, r, u: 'pesos', p: `${n(d)} × ${n(s, 1)} = ${$(r)} más, sin haber pedido un peso extra.` };
  } },
  { k: 'parte', t: 'Valor de una parte', nv: 2, f() {
    const u = al(5, 40, 5) * 1e5, m = al(3, 6), D = u * al(1, 2), z = al(10, 40, 5), r = (u * m - D) * z / 100;
    return { q: `Una empresa gana ${$(u)} de operación al año y se valúa en ${m} veces eso. Debe ${$(D)} al banco. ¿Cuánto vale el ${z}% de las acciones?`, r, u: 'pesos', p: `Vale ${$(u * m)}; menos la deuda, ${$(u * m - D)}. El ${z}% son ${$(r)}. Una minoría suele venderse por menos.` };
  } },
  { k: 'esperado', t: 'Valor esperado', nv: 2, f() {
    const p = al(30, 70, 10), a = al(10, 18) * 1e5, b = al(1, 4) * 1e5, r = (p * a - (100 - p) * b) / 100;
    return { q: `Un proyecto tiene ${p}% de probabilidad de ganar ${$(a)}. Si no sale, pierdes ${$(b)}. ¿Cuál es su valor esperado?`, r, u: 'pesos', p: `${p}% × ${$(a)} − ${100 - p}% × ${$(b)} = ${$(r)}. Aparte, revisa si aguantarías la pérdida.` };
  } },
  { k: 'presente', t: 'Valor presente', nv: 3, f() {
    const F = al(5, 50, 5) * 1e5, t = al(10, 20, 5), y = al(2, 4), r = F / (1 + t / 100) ** y;
    return { q: `Te pagarán ${$(F)} dentro de ${y} años. Si tu dinero rinde ${t}% anual, ¿cuánto vale hoy ese pago?`, r, u: 'pesos', p: `${$(F)} ÷ ${n(1 + t / 100, 2)} elevado a ${y} = ${$(r)}.` };
  } },
  { k: 'palanca', t: 'Apalancamiento', nv: 3, f() {
    const A = al(20, 80, 10) * 1e6, w = al(12, 24, 2), i = 10, r = (A * w / 100 - A / 2 * i / 100) / (A / 2) * 100;
    return { q: `Compras un negocio de ${$(A)}: mitad tuya, mitad del banco al ${i}% anual. El negocio gana ${w}% al año sobre su precio, antes de intereses. ¿Qué rendimiento anual da tu dinero, antes de impuestos?`, r, u: '%', p: `Gana ${$(A * w / 100)}, pagas ${$(A / 20)} de intereses y pusiste ${$(A / 2)}: ${n(r, 1)}%. La deuda también agranda las pérdidas.` };
  } }
];

/* cinco cuentas distintas; las que más fallas tienen más probabilidad de salir */
export function ronda(nivel, temas = {}) {
  const b = TEMAS.filter(x => x.nv <= nivel + 1).map(x => { const h = temas[x.k]; return { x, o: Math.random() ** (1 / (h?.t ? 1 + 3 * (1 - h.b / h.t) : 1.6)) }; });
  return b.sort((a, c) => c.o - a.o).slice(0, 5).map(({ x }) => ({ k: x.k, t: x.t, ...x.f() }));
}
export const leeNum = t => { const s = String(t).replace(/[$%\s,]|pesos|meses|días|unidades/gi, ''); return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s) ? +s : null; };
export const acierta = (e, x) => Math.abs(x - e.r) <= Math.max(Math.abs(e.r) * .01, e.u === '%' ? .6 : .05);
