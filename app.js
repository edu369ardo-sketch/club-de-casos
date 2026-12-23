import {listo,db,sesion,entrar,crear,recuperar,salir} from './datos.js';
import {hilos,linea} from './hilo.js?v=5';
import {escena} from './escenas.js?v=5';
import {teatro,actua,encuadra} from './historia.js?v=5';
import {TEMAS,ronda,leeNum,acierta} from './practica.js?v=5';
const $=s=>document.querySelector(s),view=$('#view'),dlgEl=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CRIT=[['diagnostico','Diagnóstico'],['numeros','Uso de números'],['decision','Decisión y viabilidad'],['riesgos','Riesgos y legal'],['personas','Personas y ejecución']];
const RIE={bajo:['Riesgo bajo','Protejo lo que hay y evito compromisos nuevos.'],moderado:['Riesgo moderado','Avanzo por etapas, con límites y salidas claras.'],alto:['Riesgo alto','Apuesto fuerte por crecer y acepto perder más si falla.']};
const NIV=['','Fundamentos','Intermedio','Avanzado','Consejo'];
const EST={pendiente:'Pendiente',publicado:'En curso',evaluado:'Evaluado'};
const S={casos:[],evals:{},miembros:{},perfiles:{},ruta:[],mias:{},drafts:{},uid:null,correo:'',owner:false,dentro:false,codigo:'',ok:{},err:'',quien:null,msgs:{},aux:{},docs:{},doc:{},hoja:{},sol:{},cons:'caso',votos:{},vot:{},foro:{},reloj:null,gim:null,paso:{},dirty:{},saving:false,guard:'',modo:'entrar',creando:false};
let pend=false;
const ro=new ResizeObserver(()=>drawCharts());
const ver=t=>t>=80?{t:'Bien',n:3}:t>=60?{t:'Más o menos',n:2}:{t:'Mal',n:1};
const chip=t=>{const v=ver(+t||0);return `<span class="ver">${[1,2,3].map(i=>`<i${i<=v.n?' class="f"':''}></i>`).join('')}${v.t}</span>`};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const [y,m,d]=String(s||'').split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const hoy=()=>ymd(new Date());
const masDias=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const fecha=s=>s?pd(s).toLocaleDateString('es-MX',{weekday:'short',day:'numeric',month:'short'}):'';
const diasA=s=>{const t=new Date();t.setHours(0,0,0,0);return Math.round((pd(s)-t)/864e5)};
const md=t=>{
 if(window.marked&&window.DOMPurify) return DOMPurify.sanitize(marked.parse(tuyoMd(t||'')),{FORBID_TAGS:['style','form','input','button','textarea','select'],FORBID_ATTR:['style','color','bgcolor']});
 return '<p class="pre">'+esc(t)+'</p>';
};
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const r0=x=>x==null?'—':Math.round(x);
const arr=a=>Array.isArray(a)?a.map(String):[];
const nombre=u=>S.miembros[u]?.apodo||'Participante';
const lvl=n=>'<span class="lvl" aria-label="Nivel '+n+'">'+[1,2,3,4].map(i=>'<i class="'+(i<=n?'f':'')+'"></i>').join('')+'</span>';
const evalsOrd=()=>Object.values(S.evals).sort((a,b)=>a.caso<b.caso?-1:1);
const grupoProm=e=>avg(Object.values(e.resultados||{}).map(r=>+r.total||0));
const stats=u=>evalsOrd().filter(e=>e.resultados?.[u]).map(e=>({n:e.caso,nivel:+e.nivel||1,total:+e.resultados[u].total||0,puntos:e.resultados[u].puntos||{},perfil:e.resultados[u].perfil||"",pron:e.resultados[u].respuesta?.pronostico}));
const critAvg=st=>CRIT.map(([k,l])=>({k,l,v:avg(st.map(x=>+x.puntos[k]||0))??0})).sort((a,b)=>b.v-a.v);
const lista=(t,a)=>Array.isArray(a)&&a.length?`<h4>${t}</h4><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
function msg(id,t){S.msgs[id]=t;const el=document.getElementById(id);if(el)el.textContent=t}
const lineaR=k=>`<canvas data-hilo="riesgo" data-nivel="${k}" data-grueso="4" aria-hidden="true"></canvas>`;
const rotula=()=>view.querySelectorAll('.stack').forEach(t=>{const h=[...t.rows[0].cells].map(x=>x.textContent);[...t.tBodies[0].rows].forEach(r=>[...r.cells].forEach((c,i)=>{c.dataset.l=h[i]||''}))});
function miniHist(st){
 return st.slice(-8).map(x=>`<div class="crow"><span><a href="#caso-${esc(x.n)}">Caso ${esc(x.n)}</a> ${lvl(x.nivel)}</span><div class="bar"><i style="width:${x.total}%"></i></div><b>${x.total}</b></div>`).join('');
}
function ranking(){
 return Object.keys(S.miembros).map(u=>{const st=stats(u);return{u,st,p:avg(st.map(x=>x.total))}}).filter(x=>x.st.length).sort((a,b)=>b.p-a.p);
}
function rankTable(lim){
 const r=ranking().slice(0,lim||999);
 if(!r.length) return '<p class="muted">Sin evaluaciones todavía.</p>';
 return `<div class="scroll"><table class="t"><thead><tr><th>#</th><th>Participante</th><th>Casos</th><th>Promedio</th>${lim?'':'<th>Fuerte en</th><th>Débil en</th><th>Último caso</th>'}</tr></thead><tbody>${r.map((x,i)=>{
  const ca=critAvg(x.st),l=x.st.at(-1);
  return `<tr${x.u===S.uid?' class="yo"':''}><td>${i+1}</td><td><a href="#perfil" data-act="verperfil" data-u="${esc(x.u)}">${esc(nombre(x.u))}</a></td><td>${x.st.length}</td><td><b>${r0(x.p)}</b> ${chip(x.p)}</td>${lim?'':`<td>${ca[0].l}</td><td>${ca.at(-1).l}</td><td>${esc(l.n)}: ${l.total} ${chip(l.total)}</td>`}</tr>`}).join('')}</tbody></table></div>`;
}
const caso=n=>S.casos.find(x=>x.num===n);
const evaluado=c=>c.estado==='evaluado'&&S.evals[c.num];
const claves=c=>{const q=c.preguntas||[],Q=q.length;return[...q.flatMap((_,i)=>[['q'+i+'r',i,`Pregunta ${i+1}: tu respuesta`],['q'+i+'f',i,`Pregunta ${i+1}: tu fundamento`]]),['decision',Q,'Tu decisión'],['porque',Q,'Por qué la prefieres'],['plan1',Q,'Plan: primera semana'],['plan2',Q,'Plan: primer mes'],['plan3',Q,'Plan: a 90 días'],['riesgos',Q,'Qué puede salir mal'],['respaldo',Q,'Qué harías entonces']]};
const faltan=c=>{const d=S.drafts[c.num]||{};return claves(c).filter(([k])=>!String(d[k]||'').trim())};
const chipR=p=>RIE[p]?`<span class="chip">${RIE[p][0]}</span>`:'';
const numCelda=v=>typeof v==='number'?v.toLocaleString('es-MX',{maximumFractionDigits:2}):String(v??'');
const val=x=>x&&typeof x==='object'?x.v:x;
/* avance del caso: cuánto se ha desenredado el hilo y en qué estación va */
function avance(c){
 const n=c.num,ev=evaluado(c),d=S.mias[n],q=(c.preguntas||[]).length,f=faltan(c),tot=claves(c).length;
 const ent=d?.estado==='entregada'||!!ev,leido=!!S.miembros[S.uid]?.lectura?.[n]||ent,preg=ent||(q>0&&!f.some(x=>x[1]<q)),dec=ent||!f.some(x=>x[1]===q);
 const si=[leido,preg,dec,ent];
 return{si,ya:si.indexOf(false),a:ent?1:(leido?.2:0)+.68*(tot-f.length)/tot,sin:f.length,tot};
}
const POS=[47,63,79,95];
const semilla=n=>+n*37+5;
const yoSoy=()=>(S.miembros[S.uid]?.apodo||'').trim()||'Tú';
const tuyo=t=>String(t??'').replaceAll('{nombre}',yoSoy());
const tuyoMd=t=>String(t??'').replaceAll('{nombre}',yoSoy().replace(/[\\`*_[\]<>#|~]/g,''));
const dibujo=(c,op)=>escena(c.escena||S.ruta.find(r=>r.n===c.num)?.escena,op);
const ficha=c=>`<p class="ficha"><span>Caso ${esc(c.num)}</span><span>${lvl(+c.nivel||1)} ${esc(NIV[c.nivel]||'')}</span><span>${esc(c.industria)}</span><span>${esc(c.pais)}</span></p>`;
function vInicio(){
 if(!S.ok.casos) return '<section><div class="w"><p class="muted">Cargando el club…</p></div></section>';
 const c=S.casos.filter(x=>x.estado==='abierto').at(-1)||S.casos.at(-1);
 if(!c) return `<section class="band"><div class="w"><h1>Todavía no hay casos publicados</h1><p class="dilema">En cuanto se publique el primero, aparecerá aquí.</p></div></section>`;
 const ev=evaluado(c),d=diasA(c.entrega),v=avance(c),Q=(c.preguntas||[]).length,n=esc(c.num);
 const ent=Object.values(S.miembros).filter(m=>m.entregas?.[c.num]),algo=v.sin<v.tot;
 const cta=ev?['resultados','Ver resultados']:v.si[3]?['contestar','Revisar mi entrega']:!v.si[0]&&!algo?['leer','Leer el caso']:algo?['contestar','Continuar mi respuesta']:['contestar','Contestar las preguntas'];
 const est=[['leer','Leer',v.si[0]?'Listo':'El caso completo',''],['contestar','Contestar',v.si[1]?'Listo':Q+' preguntas',0],['contestar','Decidir',v.si[2]?'Listo':'Tu postura y tu plan',Q],['contestar','Entregar',v.si[3]?'Entregado':fecha(c.entrega),Q+1]];
 const hechas=v.ya<0?4:v.ya,fin=ev?1.02:hechas?POS[hechas-1]/100:.4;
 let h=`<section class="band portada"><div class="w"><div class="cab"><div>${ficha(c)}<h1>${esc(c.titulo)}</h1><p class="dilema">${esc(tuyo(c.dilema))}</p>
  <div class="row"><a class="btn primary" href="#caso-${n}-${cta[0]}">${cta[1]}</a><a class="btn" href="#caso-${n}-documentos">Ver documentos</a></div></div>
  <div class="lateral">${dibujo(c)}<p class="plazo">${ev?'<span>Caso evaluado<br><small>Ya hay resultados</small></span>':d<0?`<span>Plazo vencido<br><small>Era el ${esc(fecha(c.entrega))}</small></span>`:`<b>${d}</b><span>${d===1?'día':'días'} para entregar<br><small>${esc(fecha(c.entrega))}</small></span>`}</p></div></div>
  <div class="camino"><canvas data-hilo="hero" data-k="p${n}" data-a="${v.a.toFixed(3)}" data-fin="${fin}" data-ancho=".4" data-nivel="${+c.nivel||1}" data-semilla="${semilla(c.num)}" data-grueso="6"${ev?'':' data-resto="1"'} role="img" aria-label="Hilo del caso: ${hechas} de 4 pasos listos"></canvas>
  ${ev?'':est.map(([s,t,x,p],i)=>`<a class="est${v.si[i]?' si':i===v.ya?' ya':''}" style="left:${POS[i]}%" href="#caso-${n}-${s}"${p===''?'':` data-act="salta" data-n="${n}" data-i="${p}"`}><i></i><b>${t}</b><span>${esc(x)}</span></a>`).join('')}</div>
  <p class="muted" style="margin:18px 0 0">${ent.length?`Ya entregaron ${ent.length} de ${Object.keys(S.miembros).length}: ${ent.map(m=>esc(m.apodo)).join(', ')}.`:'Nadie ha entregado todavía.'}</p></div></section>`+cifras(c);
 const mine=stats(S.uid);
 h+=`<section${cifras(c)?' style="padding-top:12px"':''}><div class="w grid2"><div><h2>Tu trayectoria</h2>${mine.length?miniHist(mine)+'<p><a href="#perfil">Ver tu perfil completo</a></p>':'<p class="muted">Cuando se evalúe tu primer caso verás aquí tus calificaciones, caso por caso.</p>'}<p><a class="btn" href="#practica">Práctica de 3 minutos</a></p></div>
  <div><h2>Ranking</h2>${rankTable(5)}${ranking().length?'<p><a href="#ranking">Ranking completo</a></p>':''}</div></div></section>`;
 const last=evalsOrd().at(-1);
 if(last&&!ev) h+=`<section class="band"><div class="w leccion"><p class="muted">La lección del caso ${esc(last.caso)}</p><p class="lt">${esc(last.leccion)}</p><p class="muted">Para estudiar: ${esc(last.concepto)}</p><a class="btn" href="#caso-${esc(last.caso)}-resultados">Ver resultados</a></div></section>`;
 return h;
}
const cifras=c=>arrO(c.cifras).length?`<section><div class="w cifras">${c.cifras.map(x=>`<div><b>${esc(x.v)}</b>${esc(x.l)}</div>`).join('')}</div></section>`:'';

/* caso: leer, documentos, contestar, resultados */
function vCaso(n,sub){
 const c=caso(n);
 if(!c) return `<section><div class="w"><h1>Caso ${esc(n)}</h1><p class="muted">${S.ok.casos?'Este caso todavía no se publica.':'Cargando…'}</p></div></section>`;
 const ev=evaluado(c);
 if(!sub||(sub==='resultados'&&!ev)||(sub==='contestar'&&ev)) sub=ev?'resultados':'leer';
 const tabs=[['leer','Leer el caso'],['documentos','Documentos'],ev?['resultados','Resultados']:['contestar','Contestar y entregar']];
 return `<section class="band cabeza"><div class="w"><div class="cab"><div>${ficha(c)}<h1>${esc(c.titulo)}</h1></div>${dibujo(c)}</div>
  <nav class="pasos" aria-label="Partes del caso">${tabs.map(([k,l])=>`<a href="#caso-${esc(n)}-${k}"${k===sub?' class="on" aria-current="page"':''}>${l}</a>`).join('')}</nav></div></section>`+
  ({leer:vLeer,documentos:vDocs,contestar:vContestar,resultados:x=>resultados(ev,x)}[sub]||vLeer)(c);
}
/* leer: cada sección con historia es un escenario fijo detrás del texto; los documentos van donde se necesitan */
const partir=(c)=>{const a=String(c.contenido||'').split(/^## (.+)$/m),o=[];if(a[0].trim())o.push(['',a[0]]);for(let i=1;i<a.length;i+=2)o.push([a[i].trim(),a[i+1]]);return o};
const pasosDe=t=>{const x=document.createElement('template');x.innerHTML=md(t);return[...x.content.children].flatMap(e=>/^[UO]L$/.test(e.tagName)?[...e.children].map(l=>`<div>${l.innerHTML}</div>`):[e.outerHTML])};
const adjunto=(c,i)=>{const d=S.docs[c.num]?.[i];return d?`<article class="adjunto" id="doc-${i}" data-doc="${i}" data-n="${esc(c.num)}">${verDoc(d,c.num,i)}</article>`:''};
const guion=(c,ss)=>ss.flatMap(s=>{const {pasos,...h}=c.historia[s];return pasos.map(p=>({...h,...p}))});
function vLeer(c){
 const n=c.num,ev=evaluado(c),sec=partir(c),leido=S.miembros[S.uid]?.lectura?.[n],ds=S.docs[n],an=c.anexos||{},hi=c.historia||{};cargaDocs(n);
 const puestos=new Set(Object.values(an).flat()),resto=arrO(ds).map((_,i)=>i).filter(i=>!puestos.has(i)),papeles=a=>ds?arrO(a).map(i=>adjunto(c,i)).join(''):arrO(a).length?'<p class="muted">Cargando documentos…</p>':'';
 const cap=(s,i)=>s?`<h2 class="cap" id="cap-${i}">${esc(s)}</h2>`:'';
 const bloque=([s,t],i)=>{
  const h=hi[s],doc=papeles(an[s]);
  if(h?.dibujos&&!S.plano) return `<section class="band"><div class="w">${cap(s,i)}<div class="saber">${pasosDe(t).map((x,k)=>`<div class="md">${escena(h.dibujos[k])}${x}</div>`).join('')}</div>${doc?`<div class="papeles">${doc}</div>`:''}</div></section>`;
  return `<section><div class="w"><div class="md">${cap(s,i)}${md(t)}</div>${doc?`<div class="papeles">${doc}</div>`:''}</div></section>`};
 /* la historia va de corrido en un solo escenario; al terminar se abre el expediente */
 const esH=s=>hi[s]?.pasos&&!S.plano,alto=s=>ev?'':(c.sondeo?.seccion===s?extra('sondeo',n):'')+arrO(c.sorpresas).map((y,k)=>y.seccion===s?extra('sorpresa',n,k):'').join('');
 const fin=sec.findLastIndex(([s])=>esH(s)),sigue=sec.map(([s],i)=>[s,i]).filter(([s,i])=>s&&i>fin&&!esH(s));
 let cuerpo='',grupo=[];
 const cierra=ultimo=>{
  if(!grupo.length)return;let k=0;const ss=grupo.map(x=>sec[x][0]);
  cuerpo+=`<section class="cuadro" data-secs="${esc(JSON.stringify(ss))}"><div class="escenario">${teatro(guion(c,ss),c.elenco||{},yoSoy())}</div><div class="relato md">${grupo.map(x=>cap(sec[x][0],x)+pasosDe(sec[x][1]).map(h=>`<div class="paso" data-i="${k++}">${h}</div>`).join('')).join('')}</div></section>`;
  if(ultimo)cuerpo+=`<section class="corte"><div class="w"><h2>Hasta aquí la historia</h2><p class="dilema">Ya conoces a las personas y lo que pide cada una. Ahora revisa el expediente antes de tomar una postura.</p><div class="row">${sigue.map(([s,i])=>`<button data-act="ir" data-i="${i}">${esc(s)}</button>`).join('')}</div></div></section>`;
  cuerpo+=ss.map(s=>alto(s)+(arrO(an[s]).length?`<section><div class="w papeles">${papeles(an[s])}</div></section>`:'')).join('');grupo=[]};
 sec.forEach((x,i)=>{if(esH(x[0])){grupo.push(i);if(i===fin)cierra(true)}else{cierra(false);cuerpo+=bloque(x,i)+alto(x[0])}});
 return `<section class="papel1"><div class="w">${c.papel?`<div><h2>${esc(yoSoy())}, este es tu papel</h2><p class="dilema">${esc(tuyo(c.papel))}</p></div>`:'<div></div>'}<button data-act="plano">${S.plano?'Leer con animaciones':'Leer solo el texto'}</button></div></section>
 <nav class="riel" aria-label="Partes de la lectura">${sec.map(([s],i)=>s?`<button data-act="ir" data-i="${i}"><i></i><span>${esc(s)}</span></button>`:'').join('')}</nav><div id="texto">${cuerpo}</div>
 ${resto.length&&ds?`<section><div class="w papeles"><h2>Más documentos</h2>${papeles(resto)}</div></section>`:''}
 ${ev?'':`<section class="band"><div class="w"><h2>¿Terminaste de leer?</h2><label class="check"><input type="checkbox" id="leido" data-n="${esc(n)}"${leido?' checked':''}>Ya leí el caso completo</label><p id="lmsg" role="status">${esc(S.msgs.lmsg||'')}</p>
 <div class="row"><a class="btn primary" href="#caso-${esc(n)}-contestar">Contestar las preguntas</a><a class="btn" href="#caso-${esc(n)}-documentos">Ver los documentos por separado</a></div></div></section>`}`;
}
/* extras: se pintan aparte para no volver a dibujar la página mientras alguien lee o escribe */
const extra=(t,n,i='')=>`<section class="alto"><div class="w" data-extra="${t}" data-n="${esc(n)}" data-i="${i}"></div></section>`;
const entregada=n=>S.mias[n]?.estado==='entregada';
const opciones=(n,k)=>{const v=S.drafts[n]?.[k];return `<div class="row votos">${arrO(caso(n)?.sondeo?.opciones).map((o,j)=>`<button data-act="voto" data-n="${esc(n)}" data-k="${k}" data-i="${j}" aria-pressed="${o===v}"${o===v?' class="on"':''}>${esc(o)}</button>`).join('')}</div>`};
const EX={
 sondeo(n){
  if(!S.ok.mias)return '';const s=caso(n).sondeo,v=S.drafts[n]?.voto0;
  return `<h2>${esc(tuyo(s.t))}</h2>`+(v?`<p class="dilema">Tu primer instinto: <b>${esc(v)}</b>. Al entregar te lo preguntamos otra vez, para ver si el análisis te movió.</p>`:`<p class="dilema">Contesta por instinto, antes de ver los números. Tu primer voto ya no se cambia.</p>${opciones(n,'voto0')}`)},
 sorpresa(n,i){
  if(!S.ok.mias)return '';const s=caso(n).sorpresas[i],k='v'+i,v=String(S.drafts[n]?.[k]||'').trim(),abierta=S.reloj?.k===n+k;
  if(abierta)return `<h2>${esc(tuyo(s.t))}</h2><div class="mecha" style="--s:${s.seg||60}s"><i></i></div><p class="cuenta"><b data-reloj>${s.seg||60}</b> segundos</p><textarea id="f-${k}" data-f="${k}" data-n="${esc(n)}" rows="3" maxlength="400" aria-label="Tu respuesta"></textarea><p><button data-act="listo">Listo</button></p>`;
  if(v)return `<h2>${esc(tuyo(s.t))}</h2><p class="dilema">Contestaste: ${esc(v)}</p>`;
  return `<h2>Pregunta sorpresa</h2><p class="dilema">Como en clase, cuando el profesor te señala. Tienes ${s.seg||60} segundos y no da ni quita puntos.</p><p><button data-act="reta" data-n="${esc(n)}" data-i="${i}" data-s="${s.seg||60}">Que me pregunten</button></p>`},
 voto1(n){return `<h3>${esc(tuyo(caso(n).sondeo.t))}</h3><p class="muted">${S.drafts[n]?.voto0?`Por instinto dijiste: ${esc(S.drafts[n].voto0)}. `:''}¿Qué dices ahora que lo analizaste?</p>${opciones(n,'voto1')}`},
 grupo(n){
  const c=caso(n);if(!c.sondeo||!(entregada(n)||evaluado(c)))return '';cargaVotos(n);
  const vs=Object.values(S.votos[n]||{}),mov=vs.filter(v=>v.antes&&v.despues&&v.antes!==v.despues).length;
  if(vs.length<2)return '<h2>Cómo votó el grupo</h2><p class="muted">Aparece cuando haya votado alguien más.</p>';
  const col=(t,k)=>{const a=vs.filter(v=>v[k]);return `<div><h3>${t}</h3>${c.sondeo.opciones.map(o=>{const x=a.filter(v=>v[k]===o).length;return `<div class="crow"><span>${esc(o)}</span><div class="bar"><i style="width:${a.length?Math.round(x/a.length*100):0}%"></i></div><b>${x}</b></div>`}).join('')}</div>`};
  return `<h2>Cómo votó el grupo</h2><p class="dilema">${esc(tuyo(c.sondeo.t))}</p><div class="grid2">${col('Por instinto','antes')}${col('Después de analizar','despues')}</div><p>${mov?`${mov} de ${vs.length} ${mov===1?'cambió':'cambiaron'} de opinión.`:'Nadie cambió de opinión.'}</p>`},
 foro(n){
  cargaForo(n);const f=S.foro[n];if(!f)return '<p class="muted">Cargando la plenaria…</p>';
  const ms=Object.entries(f).flatMap(([u,d])=>arrO(d.m).map(m=>({...m,u}))).sort((a,b)=>a.ts-b.ts);
  return ms.length?ms.map(m=>{const q=Object.values(f).filter(d=>d.si?.[m.id]).length,mio=m.u===S.uid,ya=!!f[S.uid]?.si?.[m.id];
   return `<article class="voz"><p><b>${esc(nombre(m.u))}</b></p><p class="pre">${esc(m.t)}</p><div class="row">${mio?`<span class="muted">${q?`Hizo dudar a ${q}`:''}</span><button class="suave" data-act="borra" data-n="${esc(n)}" data-i="${esc(m.id)}">Borrar</button>`:`<button data-act="duda" data-n="${esc(n)}" data-i="${esc(m.id)}" aria-pressed="${ya}"${ya?' class="on"':''}>Me hizo dudar${q?' '+q:''}</button>`}</div></article>`}).join(''):'<p class="muted">Todavía no habla nadie. Abre tú la discusión.</p>'}
};
function pintaExtras(){view.querySelectorAll('[data-extra]').forEach(e=>{const h=EX[e.dataset.extra](e.dataset.n,e.dataset.i);if(e._h!==h){e._h=h;e.innerHTML=h}})}
function cargaVotos(n){
 if(S.votos[n]!==undefined)return;S.votos[n]=null;
 db.collection(`votos/${n}/u`).onSnapshot(s=>{S.votos[n]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));pintaExtras()},()=>setTimeout(()=>{delete S.votos[n];pintaExtras()},4000));
}
function cargaForo(n){
 if(S.foro[n]!==undefined)return;S.foro[n]=null;
 db.collection(`plenaria/${n}/u`).onSnapshot(s=>{S.foro[n]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));pintaExtras()},()=>setTimeout(()=>{delete S.foro[n];pintaExtras()},8000));
}
async function habla(n,fn){
 const f=S.foro[n];if(!f)return;const d={m:[...arrO(f[S.uid]?.m)],si:{...(f[S.uid]?.si||{})}};if(fn(d)===false)return;
 const antes=f[S.uid];f[S.uid]=d;pintaExtras(); // se anota aquí primero: dos acciones seguidas no se pisan
 try{await db.doc(`plenaria/${n}/u/${S.uid}`).set(d);return true}catch(e){if(S.foro[n]?.[S.uid]===d){if(antes)S.foro[n][S.uid]=antes;else delete S.foro[n][S.uid]}pintaExtras();msg('pzmsg',errTxt(e))}
}
function reta(n,i,s){
 S.reloj={k:n+'v'+i,fin:Date.now()+s*1000};pintaExtras();$('#f-v'+i)?.focus();
 const t=setInterval(()=>{const e=view.querySelector('[data-reloj]'),q=S.reloj?Math.ceil((S.reloj.fin-Date.now())/1000):0;
  if(!e||q<=0){clearInterval(t);if(S.reloj){S.reloj=null;pintaExtras()}return}e.textContent=q},250);
}
/* práctica */
const GIM_DIAS=35;
function vPractica(){
 const p=S.miembros[S.uid]?.practica||{},c=S.casos.at(-1),g=S.gim,te=p.temas||{},di=p.dias||{};
 const hechos=TEMAS.filter(x=>te[x.k]?.t);
 let b;
 if(!g) b=`<button class="primary" data-act="gim">Empezar</button>`;
 else if(g.i>=g.ej.length){const k=g.ok.filter(Boolean).length;b=`<h2 class="preg">${k} de ${g.ej.length}</h2><p class="pista">${k===g.ej.length?'Todas bien. La próxima ronda trae otros números.':'Las que fallaste van a salir más seguido.'}</p><button class="primary" data-act="gim">Otra ronda</button><p id="gmsg" role="status">${esc(S.msgs.gmsg||'')}</p>`}
 else{const e=g.ej[g.i],r=g.ok[g.i];b=`<h2 class="preg gq">${esc(e.q)}</h2>${r==null?`<form class="row gr"><input id="gnum" inputmode="decimal" autocomplete="off" aria-label="Tu resultado"><span>${e.u}</span><button class="primary">Revisar</button></form><p id="gmsg" class="muted" role="status">Usa papel o calculadora. Se acepta 1% de diferencia.</p>`
  :`<p class="dilema"><b>${r?'Correcto.':'No es así. Pusiste '+esc(numCelda(g.dijo))+'.'}</b> ${esc(e.p)}</p><button class="primary" data-act="gsig">${g.i<g.ej.length-1?'Siguiente':'Ver resultado'}</button>`}`}
 const M=5;
 return `<section class="band"><div class="w"><h1>Práctica de 3 minutos</h1><p class="dilema">Cinco cuentas que conviene poder hacer en una servilleta. Los números cambian siempre.</p>
  <div class="linea gl5" style="--m:${M}"><canvas data-hilo="linea" data-k="gim" data-partes="${[...Array(M).keys()].map(i=>g?.ok[i]!=null?1:0).join()}" data-semilla="77" data-nivel="2" data-grueso="4" aria-hidden="true"></canvas>${[...Array(M).keys()].map(i=>`<b style="--i:${i}" class="${g?.ok[i]?'ok':g?.ok[i]===false?'no':g?.i===i?'on':''}">${i+1}</b>`).join('')}</div>${b}</div></section>
  <section><div class="w grid2"><div><h2>Tus temas</h2>${hechos.length?hechos.map(x=>`<div class="crow"><span>${x.t}</span><div class="bar"><i style="width:${Math.round(te[x.k].b/te[x.k].t*100)}%"></i></div><b>${te[x.k].b}/${te[x.k].t}</b></div>`).join(''):'<p class="muted">Al terminar tu primera ronda verás en qué temas aciertas más.</p>'}</div>
  <div><h2>Días que practicaste</h2><div class="dias">${[...Array(GIM_DIAS).keys()].map(i=>{const d=masDias(hoy(),i-GIM_DIAS+1);return `<i class="${di[d]?'f':''}" title="${esc(fecha(d))}${di[d]?', '+di[d]+' cuentas':''}"></i>`}).join('')}</div><p class="muted">Las últimas cinco semanas. Faltar un día no borra nada.</p></div></div></section>`;
}
async function gimFin(){
 const g=S.gim,p=S.miembros[S.uid]?.practica||{},temas={},d=hoy();
 g.ej.forEach((e,i)=>{const a=temas[e.k]||p.temas?.[e.k]||{b:0,t:0};temas[e.k]={b:a.b+(g.ok[i]?1:0),t:a.t+1}});
 try{await db.doc('miembros/'+S.uid).update({practica:{temas,dias:{[d]:(p.dias?.[d]||0)+g.ej.length}}})}catch(e){S.msgs.gmsg=errTxt(e);msg('gmsg',S.msgs.gmsg)}
}
const tino=(p,t)=>{const d=p-t;return Math.abs(d)<=5?'Te conoces bien.':d>0?'Te sobró confianza.':'Lo hiciste mejor de lo que creías.'};
let ojo=null;
const tam=new ResizeObserver(es=>es.forEach(e=>encuadra(e.target)));
function anima(){
 ojo?.disconnect();const cu=view.querySelectorAll('.cuadro');if(!cu.length)return;
 const c=caso((/^#caso-(\d+)/.exec(location.hash)||[])[1]),mov=innerWidth<=900;if(!c)return;
 const activa=x=>{const q=x.closest('.cuadro');q.querySelectorAll('.paso').forEach(y=>y.classList.toggle('on',y===x));
  if(!x._ya){x._ya=true;let k=0;const w=document.createTreeWalker(x,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
   ns.forEach(nt=>{const f=document.createDocumentFragment();nt.data.split(/(\s+)/).forEach(s=>{if(!s.trim()){f.append(s);return}const e=document.createElement('span');e.className='pal';e.style.setProperty('--d',Math.min(k++*14,900)+'ms');e.textContent=s;f.append(e)});nt.replaceWith(f)})}
  actua(q.querySelector('.teatro'),q._g??=guion(c,JSON.parse(q.dataset.secs)),+x.dataset.i,c.elenco||{},tuyo)};
 tam.disconnect();cu.forEach(q=>{activa(q.querySelector('.paso'));const t=q.querySelector('.teatro');tam.observe(t);q.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){t.style.setProperty('--mx',(.5-e.clientX/innerWidth)*34+'px');t.style.setProperty('--my',(.5-e.clientY/innerHeight)*14+'px')}})});
 ojo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)activa(e.target)}),{rootMargin:mov?'-62% 0px -34% 0px':'-50% 0px -46% 0px'});
 view.querySelectorAll('.paso').forEach(x=>ojo.observe(x));
}
async function cargaDocs(n){
 if(!db||S.docs[n]!==undefined) return;
 S.docs[n]=null;
 try{const s=await db.doc('documentos/'+n).get();S.docs[n]=s.exists?arrO(s.data().docs):[]}
 catch{delete S.docs[n];S.docErr=true}
 render();
}
const arrO=a=>Array.isArray(a)?a:[];
function grafica(h){
 const g=h.grafica,f=arrO(h.filas);if(!g||!arrO(g.series).length)return '';
 const hay=f.slice(1).filter(r=>g.series.every(j=>typeof val(r[j])==='number')&&!/^(total|promedio|semana)$/i.test(String(val(r[0]))));
 const mx=Math.max(1,...hay.flatMap(r=>g.series.map(j=>val(r[j])))),cor=v=>mx>=1e4?Math.round(v/1000)+' mil':numCelda(v);
 return `<figure class="graf"><figcaption class="ley">${g.series.map(j=>`<i></i><span>${esc(val(f[0][j]))}</span>`).join('')}</figcaption><div class="cols">${hay.map(r=>`<div class="col"><div class="par">${g.series.map(j=>`<i style="height:${Math.max(0,val(r[j]))/mx*100}%" title="${esc(val(f[0][j]))}: ${esc(numCelda(val(r[j])))}"></i>`).join('')}</div>${g.series.length===1?`<b>${esc(cor(val(r[g.series[0]])))}</b>`:''}${esc(val(r[0]))}</div>`).join('')}</div></figure>`;
}
function verDoc(d,n,i){
 if(d.tipo==='texto') return `<h2>${esc(d.titulo)}</h2><div class="md">${md(d.texto)}</div>`;
 const hs=arrO(d.hojas),k=Math.min(S.hoja[n+'.'+i]||0,Math.max(0,hs.length-1)),f=arrO(hs[k]?.filas);
 return `<h2 style="margin-bottom:6px">${esc(d.titulo)}</h2><p class="muted">${esc(d.desc)}</p>
 ${hs.length>1?`<div class="nums" style="margin-bottom:20px">${hs.map((x,j)=>`<button data-act="hoja" data-k="${esc(n)}.${i}" data-i="${j}"${j===k?' class="on"':''}>${esc(x.nombre)}</button>`).join('')}</div>`:''}
 ${hs[k]?grafica(hs[k]):''}<div class="scroll"><table class="t hoja"><thead><tr>${arrO(f[0]).map(x=>`<th>${esc(val(x))}</th>`).join('')}</tr></thead><tbody>${f.slice(1).map(r=>`<tr${/^total/i.test(String(val(r[0])))?' class="yo"':''}>${arrO(r).map(x=>`<td${typeof val(x)==='number'?' class="n"':''}>${esc(numCelda(val(x)))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <div class="row" style="margin-top:20px"><button class="primary" data-act="bajar" data-n="${esc(n)}" data-i="${i}">Descargar en Excel</button><button data-act="copiar" data-n="${esc(n)}" data-i="${i}">Copiar tabla</button></div><p id="cmsg-${i}" role="status"></p>`;
}
const pedidos=n=>Object.entries(S.sol).flatMap(([u,d])=>arrO(d.c?.[n]).map(p=>({...p,u})));
function vDocs(c){
 const n=c.num,ds=S.docs[n];cargaDocs(n);
 const i=Math.min(S.doc[n]||0,Math.max(0,(ds?.length||1)-1)),ac=arrO(c.aclaraciones),ids=new Set(ac.map(a=>a.id)),pen=pedidos(n).filter(p=>!ids.has(p.id));
 return `<section><div class="w">${ds?ds.length?`<div class="docs"><div class="lista">${ds.map((d,j)=>`<button data-act="doc" data-n="${esc(n)}" data-i="${j}"${j===i?' class="on"':''}>${esc(d.titulo)}</button>`).join('')}</div><div>${verDoc(ds[i],n,i)}</div></div>`:'<p class="muted">Este caso no trae documentos adicionales.</p>':'<p class="muted">Cargando documentos…</p>'}</div></section>
 <section class="band"><div class="w"><h2>¿Te falta un dato?</h2><p>Pídelo aquí. La respuesta del organizador la ven todos.</p>
 ${ac.map(a=>`<div class="qa"><b>${esc(a.pregunta)}</b><p class="pre">${esc(a.respuesta)}</p></div>`).join('')}
 ${pen.map(p=>`<div class="qa"><b>${esc(p.t)}</b><p class="muted">Pendiente de respuesta. Lo pidió ${esc(nombre(p.u))}</p></div>`).join('')}
 ${evaluado(c)?'':S.miembros[S.uid]?`<label for="pide">¿Qué información necesitas y para qué?</label><textarea id="pide" data-aux="pide" rows="3" maxlength="500"></textarea><p><button data-act="pedir" data-n="${esc(n)}">Enviar solicitud</button></p><p id="pmsg" role="status">${esc(S.msgs.pmsg||'')}</p>`:'<p>Primero <a href="#inicio">únete al club</a>.</p>'}</div></section>`;
}
const PLAN=[['plan1','Primera semana','Lo urgente. Quién y qué.'],['plan2','Primer mes','Lo que cambia y cómo lo mides.'],['plan3','A 90 días','Cómo se ve resuelto.']];
const cuenta=t=>(String(t||'').match(/\d[\d.,]*/g)||[]).length;
const partes=c=>{const f=faltan(c),k=claves(c),Q=(c.preguntas||[]).length;return[...Array(Q+1).keys()].map(i=>1-f.filter(x=>x[1]===i).length/k.filter(x=>x[1]===i).length).concat(S.mias[c.num]?.estado==='entregada'?1:0)};
const AVION='<svg class="papel" viewBox="0 0 320 130" aria-hidden="true"><path class="estela" pathLength="1" d="M4 100c40 0 34-60 74-60s34 66 4 66-20-50 24-46 60 44 104 12"/><g class="nave"><path d="M214 74l88-50-40 82-18-22z"/><path d="M302 24l-58 60-2 26 14-14"/></g></svg>';
function vContestar(c){
 const n=c.num,q=c.preguntas||[],Q=q.length;cargaDocs(n);
 const gate=!S.ok.miembros||!S.ok.mias?'Cargando tu respuesta…':!S.miembros[S.uid]?'Cargando tu perfil…':'';
 if(gate) return `<section><div class="w"><p class="dilema">${gate}</p></div></section>`;
 const p=Math.min(S.paso[n]||0,Q+1),M=Q+2,ta=(k,l,ph,r=5,cl='')=>`<div class="papelito ${cl}"><label for="f-${k}">${l}</label><textarea id="f-${k}" data-f="${k}" data-n="${esc(n)}" rows="${r}" placeholder="${esc(ph)}"></textarea></div>`;
 let b;
 if(p<Q) b=`<h2 class="preg">${esc(tuyo(q[p].t))}</h2><p class="pista">${esc(tuyo(q[p].ayuda))}</p>
  <div class="cadena">${ta('q'+p+'r','Lo que pienso','Contesta directo, en pocas líneas.',4,'fuerte')}
  ${ta('q'+p+'f','Lo que lo sostiene','Cifras, cálculos, cláusulas o hechos del caso.',6)}
  <div class="usar"><span>Usar un dato:</span>${arrO(c.cifras).map((x,i)=>`<button data-act="usa" data-n="${esc(n)}" data-k="q${p}f" data-i="${i}" title="${esc(x.l)}">${esc(x.v)}</button>`).join('')}<b data-cuenta="q${p}f" role="status"></b></div></div>`;
 else if(p===Q) b=`<h2 class="preg">Te toca decidir</h2>
  <div class="cadena">${ta('decision','Yo haría esto','Una o dos frases, sin rodeos.',3,'fuerte grande')}${ta('porque','Y lo prefiero a las otras salidas porque','Compáralo con lo que descartaste.',4)}</div>
  <h3>Tu plan de 90 días</h3><div class="plan cadena">${PLAN.map(([k,l,h])=>ta(k,l,h,3)).join('')}</div>
  <h3>Si las cosas se complican</h3><div class="espejo">${ta('riesgos','Qué puede salir mal','Lo legal, el dinero, las personas y los terceros.',5)}${ta('respaldo','Qué harías entonces','Tu salida para cada riesgo.',5)}</div>`;
 else{
  const f=faltan(c),x=S.drafts[n]?.excel,ya=S.mias[n]?.estado==='entregada',leido=S.miembros[S.uid]?.lectura?.[n];
  b=`<div class="envio${ya?' enviado':''}">${AVION}<div><h2 class="preg">${ya?'Respuesta entregada':'Revisa y entrega'}</h2>
  <p>${ya?'Puedes corregirla hasta que se evalúe el caso. Los cambios se guardan solos en tu entrega.':'Fecha límite: <b>'+esc(fecha(c.entrega))+'</b>.'+(hoy()>c.entrega?' Ya pasó, pero todavía puedes entregar; se marcará como tardía.':'')}</p></div></div>
  ${S.drafts[n]?.decision?`<blockquote class="mia">${esc(S.drafts[n].decision)}</blockquote>`:''}
  ${f.length?`<p class="mal">Te falta:</p><div class="falta">${f.map(([,j,t])=>`<a href="#caso-${esc(n)}-contestar" data-act="paso" data-n="${esc(n)}" data-i="${j}">${t}</a>`).join('')}</div>`:'<p><b>Contestaste todo.</b></p>'}
  ${c.sondeo?`<div data-extra="voto1" data-n="${esc(n)}"></div>`:''}
  <h3>¿Cuántos puntos crees que vas a sacar?</h3><p class="muted">No cambia tu calificación. Sirve para que veas qué tan bien mides tu propio trabajo.</p>
  <div class="pron"><input type="range" min="0" max="100" step="5" data-f="pronostico" data-n="${esc(n)}" aria-label="Tu pronóstico, de 0 a 100"><output data-pron></output></div>
  <h3>Tu Excel (opcional)</h3><p class="muted">Si hiciste cálculos, adjunta tu archivo. Se toma en cuenta al evaluar. Máximo 3 hojas de 120 filas.</p>
  ${x?`<p><b>${esc(x.nombre)}</b>, ${arrO(x.hojas).length} hoja(s) <button data-act="quitax" data-n="${esc(n)}">Quitar</button></p>`:`<input type="file" id="xl" data-n="${esc(n)}" accept=".xlsx,.xls,.csv" aria-label="Adjuntar Excel">`}<p id="xmsg" role="status">${esc(S.msgs.xmsg||'')}</p>
  ${ya?'':`<label class="check"><input type="checkbox" data-aux="leyo" ${leido?'data-si="1"':''}>Ya leí el caso completo</label><label class="check"><input type="checkbox" data-aux="final">Esta es mi postura y la fundamenté</label>
  <p><button class="primary" data-act="send" data-n="${esc(n)}">Entregar respuesta</button></p>`}<p id="fmsg" role="status">${esc(S.msgs.fmsg||'')}</p>${ya&&c.sondeo?`<div data-extra="grupo" data-n="${esc(n)}"></div>`:''}`;
 }
 return `<section class="mesa"><div class="w"><div class="linea" style="--m:${M}"><canvas data-hilo="linea" data-k="l${esc(n)}" data-partes="${partes(c).map(x=>x.toFixed(2)).join()}" data-semilla="${semilla(n)}" data-nivel="${+c.nivel||1}" data-grueso="4" aria-hidden="true"></canvas>
  ${q.map((_,i)=>[i+1,'Pregunta '+(i+1)]).concat([['','Decisión'],['','Entregar']]).map(([t,l],i)=>`<button data-act="paso" data-paso="${i}" data-n="${esc(n)}" data-i="${i}" style="--i:${i}"${i===p?' class="on" aria-current="step"':''}><i>${t}</i><span>${l}</span></button>`).join('')}</div>
  <div class="trabajo${S.sola?' sola':''}"><div class="escrito">${b}
  <div class="row pie">${p?`<button data-act="paso" data-n="${esc(n)}" data-i="${p-1}">Anterior</button>`:''}${p<=Q?`<button class="primary" data-act="paso" data-n="${esc(n)}" data-i="${p+1}">Siguiente</button>`:''}<button class="suave" data-act="sola">${S.sola?'Ver el caso al lado':'Escribir a pantalla completa'}</button><span id="guardado" class="muted" role="status"></span></div>
  <p class="muted">Tu respuesta solo la ven tú y el organizador hasta que el caso se evalúe; después la ve todo el club.</p></div>
  ${S.sola?'':`<aside class="lado"><label for="consulta" style="margin-top:0">Consultar mientras contestas</label><select id="consulta" data-n="${esc(n)}"><option value="caso">El caso completo</option>${arrO(S.docs[n]).map((d,i)=>`<option value="${i}">${esc(d.titulo)}</option>`).join('')}</select><div id="cons"></div></aside>`}</div></div></section>`;
}
function respHTML(r,c){
 const q=c?.preguntas||[];
 return q.map((x,i)=>r['q'+i+'r']?`<h4>${i+1}. ${esc(x.t)}</h4><p class="pre">${esc(r['q'+i+'r'])}</p><p class="pre muted">Fundamento: ${esc(r['q'+i+'f'])}</p>`:'').join('')+
 [['decision','Decisión'],['porque','Por qué'],['plan1','Plan: primera semana'],['plan2','Plan: primer mes'],['plan3','Plan: a 90 días'],['riesgos','Qué puede salir mal'],['respaldo','Qué haría entonces']].map(([k,l])=>r[k]?`<h4>${l}</h4><p class="pre">${esc(r[k])}</p>`:'').join('')+arrO(c?.sorpresas).map((x,i)=>r['v'+i]?`<h4>Pregunta sorpresa: ${esc(tuyo(x.t))}</h4><p class="pre">${esc(r['v'+i])}</p>`:'').join('')+(r.excelNombre?`<p class="muted">Adjuntó ${esc(r.excelNombre)}</p>`:'');
}
function card(r,c){
 return `<article class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(r.apodo)}</h3><span>${chip(r.total)} <b>${+r.total||0}</b>/100</span></div>
 <p>${chipR(r.perfil)}</p><p>${esc(r.resumen)}</p>${lista('A favor',r.pros)}${lista('En contra',r.contras)}${lista('Lo que no vio',r.noVio)}
 ${arrO(r.preguntas).length?`<h4>Pregunta por pregunta</h4>${r.preguntas.map((p,i)=>`<p>${i+1}. ${chip({bien:90,mm:70,mal:0}[p.v]??70)} ${esc(p.c)}</p>`).join('')}`:''}
 ${r.riesgo?`<h4>Sobre el riesgo que asumió</h4><p>${esc(r.riesgo)}</p>`:''}
 ${r.comentario?`<p class="com">${esc(r.comentario)}</p>`:''}${r.siguiente?`<p><b>Para el próximo caso:</b> ${esc(r.siguiente)}</p>`:''}
 <details><summary>Ver su respuesta completa</summary>${respHTML(r.respuesta||{},c)}</details></article>`;
}
function resultados(e,c){
 const rows=Object.entries(e.resultados||{}).sort((a,b)=>(+b[1].total||0)-(+a[1].total||0)),g=rows[0],yo=e.resultados?.[S.uid],rt=e.rutas||{};
 return `<section><div class="w"><div class="leccion"><p class="muted" style="margin:0 0 8px">La lección</p><p class="lt">${esc(e.leccion)}</p><p class="muted">Para estudiar: ${esc(e.concepto)}</p></div></div></section><section class="band"><div class="w"><h2>Tres respuestas posibles</h2><p class="dilema">Ninguna es la única correcta. Cada una es lo mejor que se puede hacer según cuánto riesgo aceptes.</p><div class="rutas">${Object.keys(RIE).filter(k=>rt[k]).map(k=>{const r=rt[k],q=rows.filter(([,x])=>x.perfil===k).map(([,x])=>x.apodo);return `<article class="ruta">${lineaR(k)}<p><b>${RIE[k][0]}</b></p><h3>${esc(r.titulo)}</h3>${lista('Qué harías',r.haria)}<h4>En números</h4><p>${esc(r.numeros)}</p><h4>Qué ganas</h4><p>${esc(r.gana)}</p><h4>Qué arriesgas</h4><p>${esc(r.arriesga)}</p><h4>Te conviene si</h4><p>${esc(r.conviene)}</p><p><b>Se acercaron a esta:</b> ${q.length?q.map(esc).join(', '):'nadie'}</p></article>`}).join('')}</div>
 ${e.criterio?`<h3>Cómo elegir entre las tres</h3><p class="dilema">${esc(e.criterio)}</p>`:''}</div></section>
 ${yo?`<section><div class="w"><h2>Tu retroalimentación</h2>${yo.respuesta?.pronostico?`<p class="dilema">Pronosticaste ${esc(yo.respuesta.pronostico)} puntos y sacaste ${+yo.total||0}. ${tino(+yo.respuesta.pronostico,+yo.total||0)}</p>`:''}${card(yo,c)}</div></section>`:''}
 <section><div class="w"><h2>Calificaciones</h2>
 ${g?`<p class="mejor">La mejor respuesta fue la de <b>${esc(g[1].apodo)}</b>, con ${+g[1].total||0} de 100.</p>`:''}
 <div class="scroll"><table class="t"><thead><tr><th>Participante</th><th>Riesgo</th>${CRIT.map(([,l])=>`<th>${l}</th>`).join('')}<th>Total</th><th>Veredicto</th></tr></thead><tbody>
 ${rows.map(([u,r])=>`<tr${u===S.uid?' class="yo"':''}><td>${esc(r.apodo)}</td><td>${RIE[r.perfil]?RIE[r.perfil][0].slice(7):'—'}</td>${CRIT.map(([k])=>`<td>${+(r.puntos?.[k]??0)}</td>`).join('')}<td><b>${+r.total||0}</b></td><td>${chip(r.total)}</td></tr>`).join('')}
 </tbody></table></div>
 ${e.mencion?.idea?`<h3>Mención honorífica: ${esc(e.mencion.apodo)}</h3><p>${esc(e.mencion.idea)}</p>`:''}
 <div class="md">${md(e.resolucion)}</div>
 ${rows.some(([u])=>u!==S.uid)?`<h2 style="margin-top:36px">Las otras posturas</h2><div class="cards">${rows.filter(([u])=>u!==S.uid).map(([,r])=>card(r,c)).join('')}</div>`:''}
 </div></section>${c.sondeo?`<section class="band"><div class="w" data-extra="grupo" data-n="${esc(c.num)}"></div></section>`:''}
 <section${c.sondeo?'':' class="band"'}><div class="w plenaria"><h2>Plenaria</h2><p class="dilema">${esc(tuyo(e.debate||'¿Qué postura de los demás te hizo dudar de la tuya, y qué le contestarías?'))}</p><div data-extra="foro" data-n="${esc(c.num)}"></div>
 <label for="opino">Tu participación</label><textarea id="opino" data-aux="opino" rows="3" maxlength="1200"></textarea><p><button class="primary" data-act="opina" data-n="${esc(c.num)}">Publicar</button></p><p id="pzmsg" role="status"></p></div></section>`;
}
function vOrg(){
 if(!S.owner) return '<section><div class="w"><p>Esta sección es solo para el organizador.</p></div></section>';
 const c=S.casos.filter(x=>!evaluado(x)).at(-1),ms=Object.entries(S.miembros);
 const inv=`<section class="band"><div class="w"><h2>Invitar participantes</h2><p>Mándales este mensaje. Cada quien crea su cuenta con su correo y el código.</p><p class="pre card" style="max-width:640px">${esc(invitacion(c))}</p><button data-act="invita">Copiar mensaje</button> <span id="imsg" role="status"></span></div></section>`;
 if(!c) return `<section><div class="w"><h1>No hay un caso en curso</h1><p class="dilema">Para publicar el siguiente, escribe <b>/nuevo-caso</b> en Claude Code.</p></div></section>`+inv;
 const n=c.num,tot=claves(c).length,ent=ms.filter(([,m])=>m.entregas?.[n]),ids=new Set(arrO(c.aclaraciones).map(a=>a.id)),pen=pedidos(n).filter(p=>!ids.has(p.id));
 return `<section><div class="w"><h1>Entregaron ${ent.length} de ${ms.length}</h1>
 <p class="dilema">Caso ${esc(n)}. ${ent.length>=3?'Ya hay suficientes respuestas para comparar posturas.':'Con 3 respuestas o más la comparación vale más la pena, pero puedes evaluar desde la primera.'} Para calificar, escribe <b>/evaluar-caso ${esc(n)}</b> en Claude Code.</p>
 ${ms.length?`<table class="t stack"><thead><tr><th>Participante</th><th>Leyó el caso</th><th>Avance</th><th>Entrega</th></tr></thead><tbody>${ms.map(([,m])=>{const t=m.entregas?.[n],a=t?tot:Math.min(tot,+m.avance?.[n]||0);return `<tr><td>${esc(m.apodo)}</td><td>${m.lectura?.[n]?'Sí':'No'}</td><td>${a} de ${tot}</td><td>${t?esc(new Date(+t).toLocaleString('es-MX',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))+(ymd(new Date(+t))>c.entrega?' (tarde)':''):'Pendiente'}</td></tr>`}).join('')}</tbody></table>`:''}
 <div class="row" style="margin-top:28px;align-items:end"><div><label for="fent" style="margin-top:0">Fecha límite</label><input type="date" id="fent" data-n="${esc(n)}" value="${esc(c.entrega)}"></div><button data-act="notas" data-n="${esc(n)}">Ver notas del instructor (traen la respuesta)</button></div><p id="omsg" role="status">${esc(S.msgs.omsg||'')}</p></div></section>
 ${pen.length?`<section><div class="w"><h2>Datos que te pidieron</h2>${pen.map(p=>`<div class="qa"><b>${esc(p.t)}</b><p class="muted">${esc(nombre(p.u))}</p><textarea id="r-${esc(p.id)}" data-aux="r-${esc(p.id)}" rows="3" aria-label="Respuesta"></textarea><p><button class="primary" data-act="aclara" data-n="${esc(n)}" data-i="${esc(p.id)}">Responder a todos</button></p></div>`).join('')}</div></section>`:''}`+inv;
}
const invitacion=c=>`Te invito al Club de Casos: cada semana leemos un caso de negocio, damos nuestra postura y recibimos retroalimentación.\n\n1. Entra a ${location.origin+location.pathname}\n2. Elige "Crear cuenta" con tu correo y una contraseña.\n3. Código de invitación: ${S.codigo||'(todavía sin definir)'}\n4. Lee el caso y contesta. Todo se guarda solo y puedes seguir después.${c?`\n\nFecha límite: ${fecha(c.entrega)}.`:''}`;
function chartPts(){return evalsOrd().map(e=>({n:e.caso,nivel:+e.nivel||1,yo:e.resultados?.[S.uid]?(+e.resultados[S.uid].total||0):null,g:grupoProm(e)}))}
function vHist(){
 const mine=S.uid?stats(S.uid):[],evs=evalsOrd();
 let res='Aún no hay casos evaluados. Aquí verás cómo cambian tus calificaciones mientras sube la dificultad.';
 if(mine.length===1) res=`Llevas un caso evaluado: ${mine[0].total}/100 (${ver(mine[0].total).t.toLowerCase()}).`;
 if(mine.length>=2){
  const k=Math.max(1,Math.min(3,Math.floor(mine.length/2))),a=mine.slice(0,k),b=mine.slice(-k),pa=avg(a.map(x=>x.total)),pb=avg(b.map(x=>x.total));
  res=`${pb>pa+2?'Vas mejorando':pb<pa-2?'Vas a la baja':'Te mantienes estable'}: tus primeros ${k} caso${k>1?'s':''} promediaron ${r0(pa)} y los últimos ${k}, ${r0(pb)}, mientras la dificultad pasó del nivel ${a[0].nivel} al ${b.at(-1).nivel}.`;
 }
 return `<section><div class="w"><h1>Historial y progreso</h1><p class="dilema">${res}</p>
 ${evs.length?'<figure class="fig"><svg id="prog" role="img" aria-label="Puntaje por caso: tú contra el promedio del grupo"></svg><figcaption class="muted">Línea sólida: tu puntaje. Punteada: promedio del grupo. Bloques grises abajo: nivel de dificultad de cada caso.</figcaption></figure>':''}
 <h2>Todos los casos</h2><div class="scroll"><table class="t stack"><thead><tr><th>Caso</th><th>Nivel</th><th>Título</th><th>Estado</th><th>Tu puntaje</th><th>Grupo</th></tr></thead><tbody>
 ${S.casos.map(c=>{const e=S.evals[c.num],m=e?.resultados?.[S.uid];return `<tr><td><a href="#caso-${esc(c.num)}">${esc(c.num)}</a></td><td>${lvl(+c.nivel||1)}</td><td>${esc(c.titulo)}</td><td>${EST[c.estado==='abierto'?'publicado':c.estado]||esc(c.estado)}</td><td>${m?`<b>${+m.total||0}</b> ${chip(m.total)}`:S.mias[c.num]?.estado==='entregada'?'Entregada':'Sin entregar'}</td><td>${e?r0(grupoProm(e)):'—'}</td></tr>`}).join('')}
 </tbody></table></div></div></section>`;
}
function vPerfil(){
 const ids=Object.keys(S.miembros);
 const u=S.quien&&S.miembros[S.quien]?S.quien:(S.uid&&S.miembros[S.uid]?S.uid:ids[0]);
 if(!u) return `<section><div class="w"><h1>Perfil</h1><p class="muted">${S.ok.miembros?'Aún no hay participantes.':'Cargando…'}</p></div></section>`;
 const sel=ids.length>1?`<label for="quien">Ver perfil de</label><select id="quien" style="max-width:320px">${ids.map(i=>`<option value="${esc(i)}"${i===u?' selected':''}>${esc(nombre(i))}${i===S.uid?' (tú)':''}</option>`).join('')}</select>`:'';
 const st=stats(u),p=S.perfiles[u];
 if(!st.length) return `<section class="band"><div class="w"><h1>${esc(nombre(u))}</h1><p class="muted">Todavía no tiene casos evaluados.</p>${sel}</div></section>`;
 const pr=avg(st.map(x=>x.total)),ca=critAvg(st),best=ca[0].k;
 const porNivel=[1,2,3,4].map(n=>{const a=st.filter(x=>x.nivel===n);return{n,p:avg(a.map(x=>x.total)),c:a.length}});
 const rg=Object.keys(RIE).map(k=>({k,c:st.filter(x=>x.perfil===k).length}));
 const tit=ca[0].v>ca.at(-1).v?`Fuerte en ${ca[0].l.toLowerCase()}; flojo en ${ca.at(-1).l.toLowerCase()}`:'Parejo en todos los criterios';
 return `<section class="band"><div class="w perf"><div><h1>${esc(nombre(u))}</h1><p class="ficha">${chip(pr)} <span>${st.length} caso${st.length>1?'s':''} evaluado${st.length>1?'s':''}</span></p>${sel}</div><div class="big">${r0(pr)}<small>/100</small></div></div></section>
 <section><div class="w grid2"><div><h2>${tit}</h2>
  ${CRIT.map(([k,l])=>{const v=ca.find(x=>x.k===k).v;return `<div class="crow"><span>${l}</span><div class="bar"><i class="${k===best?'best':''}" style="width:${v/20*100}%"></i></div><b>${v.toFixed(1)}</b></div>`}).join('')}
  <p class="muted">Promedio por criterio, sobre 20.</p>
  <h3>Por nivel de dificultad</h3>${porNivel.map(x=>`<div class="crow"><span>${lvl(x.n)} ${NIV[x.n]}</span><div class="bar"><i style="width:${x.p??0}%"></i></div><b>${r0(x.p)}</b></div>`).join('')}
  <h3>Cuánto riesgo suele asumir</h3>${rg.map(x=>`<div class="crow"><span>${RIE[x.k][0]}</span><div class="bar"><i style="width:${x.c/st.length*100}%"></i></div><b>${x.c}</b></div>`).join('')}
  ${conoce(st)}
 </div><div><h2>Tu lectura como director</h2>${p?`<p class="dilema">${esc(p.resumen)}</p>${lista('Fortalezas',p.fortalezas)}${lista('A mejorar',p.mejorar)}<p class="muted">Actualizado tras el caso ${esc(p.caso)}.</p>`:'<p class="muted">El resumen aparece después de la primera evaluación.</p>'}
  <h3>Caso por caso</h3>${miniHist(st)}</div></div></section>`;
}
const conoce=st=>{const a=st.filter(x=>x.pron);if(!a.length)return '';const d=avg(a.map(x=>+x.pron-x.total)),m=avg(a.map(x=>Math.abs(+x.pron-x.total)));return `<h3>Qué tan bien mide su trabajo</h3><p>Sus pronósticos fallan por ${r0(m)} puntos en promedio${a.length>1&&Math.abs(d)>=5?`, casi siempre ${d>0?'por exceso de confianza':'por confiarse de menos'}`:''}.</p>`};
function vRank(){return `<section><div class="w"><h1>Ranking</h1><p class="muted">Ordenado por promedio, para no castigar a quien faltó una semana.</p>${rankTable()}</div></section>`}
function vRuta(){
 if(!S.ruta.length) return `<section><div class="w"><h1>Ruta</h1><p class="muted">${S.ok.ruta?'La ruta aún no está cargada.':'Cargando…'}</p></div></section>`;
 const DE=['','Un solo negocio, un solo problema.','Dos problemas a la vez y, a veces, dos países.','Empresas grandes, información incompleta.','Corporativos en bolsa y varias legislaciones.'];
 return `<section class="band"><div class="w"><h1>${S.ruta.length} casos, cada vez más enredados</h1><p class="dilema">De una fábrica de hielo a un consejo de administración. Entre más difícil el caso, más vueltas tiene su hilo; cuando se evalúa, el hilo se endereza. Cada caso se abre en su semana.</p></div></section>`+
 [1,2,3,4].map(n=>`<section><div class="w"><div class="nivhead"><h2>${NIV[n]}</h2><span class="muted">${DE[n]}</span></div><div class="malla">${S.ruta.filter(r=>+r.nivel===n).map(r=>{const c=caso(r.n),e=S.evals[r.n],viva=c&&!e,m=e?.resultados?.[S.uid],T=c?'a':'div';return `<${T} class="pieza${viva?' viva':''}"${c?` href="#caso-${esc(r.n)}"`:''}>${escena(r.escena,{piso:false})}<canvas class="${e?'tinta':viva?'':'gris'}" data-hilo="mini" data-a="${e?1:viva?avance(c).a.toFixed(2):0}" data-nivel="${n}" data-semilla="${semilla(r.n)}" data-grueso="${viva?3.5:2.2}" aria-hidden="true"></canvas><b>${esc(r.n)}. ${esc(r.industria)}</b><span>${esc(r.pais)}</span><span>${m?`Tu puntaje: ${+m.total||0}`:e?'Evaluado':viva?'En curso':esc(r.tema)}</span></${T}>`}).join('')}</div></div></section>`).join('');
}
/* ---------- render ---------- */
let ultimo='',punt=false;
function render(ya){
 const h=(location.hash||'#inicio').slice(1),m=/^caso-(\d+)(?:-([a-z]+))?$/.exec(h);
 if(!S.uid||!S.dentro){puerta();return}
 const html=(S.err?`<p class="aviso">${esc(S.err)}</p>`:'')+(m?vCaso(m[1],m[2]):({historial:vHist,perfil:vPerfil,ranking:vRank,ruta:vRuta,practica:vPractica,organizador:vOrg}[h]||vInicio)());
 $('#top').hidden=false;$('#me').textContent=S.miembros[S.uid]?.apodo||'';$('#norg').hidden=!S.owner;
 if(html===ultimo){pend=false;tras();return}
 const a=document.activeElement;
 if(!ya&&(punt||(a&&view.contains(a)&&a.matches('textarea,input,select')))){pend=true;estado();return}
 pend=false;ultimo=html;
 document.querySelectorAll('#nav a').forEach(x=>x.classList.toggle('on',x.getAttribute('href')==='#'+(m||!h?'inicio':h)));
 view.innerHTML=html;rotula();tras(true);
}
function tras(nuevo){
 pintaExtras();const a=document.activeElement;
 view.querySelectorAll('[data-f]').forEach(t=>{const v=S.drafts[t.dataset.n]?.[t.dataset.f]||'';if(t.type==='radio')t.checked=t.value===v;else if(t!==a&&t.value!==v)t.value=v});
 if(nuevo){
  hilos(view);anima();
  view.querySelectorAll('[data-aux]').forEach(t=>{const v=S.aux[t.dataset.aux];if(t.type==='checkbox')t.checked=v??!!t.dataset.si;else t.value=v||''});
  const s=$('#consulta');if(s){s.value=S.cons;if(s.selectedIndex<0){s.value='caso'}pintaCons()}
  ro.disconnect();const svg=document.getElementById('prog');if(svg){ro.observe(svg);drawCharts()}
 }
 estado();
}
function pintaCons(){
 const s=$('#consulta'),b=$('#cons');if(!s||!b)return;
 const n=s.dataset.n,d=S.docs[n]?.[s.value];
 b.innerHTML=d?verDoc(d,n,+s.value):`<div class="md">${md(caso(n)?.contenido)}</div>`;
}
function estado(){
 const g=$('#guardado');if(g)g.textContent=S.guard;
 const pr=view.querySelector('[data-pron]');if(pr){const v=S.drafts[view.querySelector('[data-f=pronostico]').dataset.n]?.pronostico;pr.textContent=v?v+' puntos':'Mueve el control'}
 const ct=view.querySelector('[data-cuenta]');if(ct){const k=cuenta($('#f-'+ct.dataset.cuenta)?.value);ct.textContent=k?`${k} ${k===1?'cifra':'cifras'} en tu fundamento`:'Todavía sin cifras'}
 const b=view.querySelector('[data-paso]');if(!b)return;
 const c=caso(b.dataset.n);if(!c)return;
 const f=new Set(faltan(c).map(x=>x[1])),Q=(c.preguntas||[]).length;
 view.querySelectorAll('[data-paso]').forEach(x=>{const i=+x.dataset.paso;x.classList.toggle('ok',i<=Q?!f.has(i):S.mias[c.num]?.estado==='entregada')});
 const cv=view.querySelector('[data-hilo=linea]');if(cv)linea(cv,partes(c));
}
function drawCharts(){
 const svg=document.getElementById('prog');if(!svg)return;
 const pts=chartPts(),W=svg.clientWidth||600,H=250,L=34,R=58,T=14,B=46,iw=Math.max(40,W-L-R),ih=H-T-B;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('height',H);
 const x=i=>L+(pts.length<2?iw/2:i*iw/(pts.length-1)),y=v=>T+ih-(v/100)*ih;
 let s='';
 [0,60,80,100].forEach(v=>{s+=`<line class="gl" x1="${L}" x2="${L+iw}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}</text>`});
 const bw=Math.max(6,Math.min(26,pts.length<2?26:iw/(pts.length-1)*.55)),step=Math.ceil(pts.length/Math.max(1,Math.floor(iw/40)));
 pts.forEach((p,i)=>{const hh=p.nivel*4;s+=`<rect class="lv" x="${x(i)-bw/2}" y="${H-B+22-hh}" width="${bw}" height="${hh}"/>`;if(i%step===0||i===pts.length-1)s+=`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${esc(p.n)}</text>`});
 const path=k=>{let d='',on=false;pts.forEach((p,i)=>{if(p[k]==null){on=false;return}d+=(on?'L':'M')+x(i)+' '+y(p[k]);on=true});return d};
 s+=`<path class="l-g" d="${path('g')}"/><path class="l-yo" d="${path('yo')}"/>`;
 pts.forEach((p,i)=>{if(p.yo!=null)s+=`<circle class="dot" cx="${x(i)}" cy="${y(p.yo)}" r="4"/>`});
 const li=pts.length-1,yo=[...pts].reverse().find(p=>p.yo!=null),gy=y(pts[li].g??0);
 let yy=yo?y(yo.yo):null;
 if(yy!=null&&Math.abs(yy-gy)<15) yy=yy<=gy?gy-15:gy+15;
 s+=`<text x="${x(li)+8}" y="${gy+4}">Grupo</text>`;
 if(yo) s+=`<text class="lab-yo" x="${x(li)+8}" y="${yy+4}">Tú</text>`;
 svg.innerHTML=s;
}
let tG=null;
const agenda=(ms=1200)=>{clearTimeout(tG);tG=setTimeout(guardaTodo,ms)};
async function guarda(n,entregar){
 const c=caso(n);if(!c||evaluado(c)||!S.ok.mias)return;
 while(S.saving) await new Promise(r=>setTimeout(r,80));
 S.saving=true;S.dirty[n]=false;S.guard='Guardando…';estado();
 try{
  await db.doc(`respuestas/${S.uid}/c/${n}`).set({caso:n,campos:{...S.drafts[n]},estado:entregar||S.mias[n]?.estado==='entregada'?'entregada':'borrador',actualizado:Date.now()});
  const av=claves(c).length-faltan(c).length,m={};
  if(S.miembros[S.uid]?.avance?.[n]!==av) m.avance={[n]:av};
  if(entregar){m.entregas={[n]:Date.now()};m.lectura={[n]:S.miembros[S.uid]?.lectura?.[n]||Date.now()}}
  if(Object.keys(m).length) await db.doc('miembros/'+S.uid).update(m);
  if(c.sondeo&&(entregar||S.mias[n]?.estado==='entregada')){const d=S.drafts[n],v={};if(d.voto0)v.antes=d.voto0;if(d.voto1)v.despues=d.voto1;const j=JSON.stringify(v);if(j!=='{}'&&j!==S.vot[n])try{await db.doc(`votos/${n}/u/${S.uid}`).set(v);S.vot[n]=j}catch{}}
  S.guard='Guardado';
 }catch(e){S.dirty[n]=true;S.guard=errTxt(e);throw e}
 finally{S.saving=false;estado()}
}
async function guardaTodo(){
 for(const n of Object.keys(S.dirty)) if(S.dirty[n]) try{await guarda(n)}catch(e){if(e?.code!=='permission-denied')agenda(8000);return}
}
const cambia=n=>{S.dirty[n]=true;S.guard='Sin guardar todavía…';estado();agenda()};
async function entregar(n){
 const c=caso(n);if(!c)return;
 if(faltan(c).length){msg('fmsg','Todavía te faltan apartados; están en la lista de arriba.');return}
 if(![...view.querySelectorAll('.check input')].every(x=>x.checked)){msg('fmsg','Marca las dos casillas para entregar.');return}
 msg('fmsg','Entregando…');clearTimeout(tG);
 try{await guarda(n,true);S.msgs.fmsg='Respuesta entregada. El organizador ya la puede ver.';render(true)}catch(e){msg('fmsg',errTxt(e))}
}
async function marcaLeido(n,si){
 try{await db.doc('miembros/'+S.uid).update({lectura:{[n]:si?Date.now():0}});S.aux.leyo=si;msg('lmsg',si?'Anotado. Ya puedes contestar.':'')}catch(e){msg('lmsg',errTxt(e))}
}
async function pedir(n){
 const t=String(S.aux.pide||'').trim();if(!t){msg('pmsg','Escribe qué dato necesitas.');return}
 if(!S.ok.sol)return;
 const c={...(S.sol[S.uid]?.c||{})};c[n]=[...arrO(c[n]),{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:t.slice(0,500),ts:Date.now()}];
 try{await db.doc('solicitudes/'+S.uid).set({c});S.aux.pide='';S.msgs.pmsg='Solicitud enviada.';ultimo='';render(true)}catch(e){msg('pmsg',errTxt(e))}
}
async function aclara(n,id){
 const p=pedidos(n).find(x=>x.id===id),r=String(S.aux['r-'+id]||'').trim();
 if(!p||!r){msg('omsg','Escribe la respuesta antes de enviarla.');return}
 try{await db.doc('casos/'+n).update({aclaraciones:[...arrO(caso(n).aclaraciones),{id,pregunta:p.t,respuesta:r,fecha:hoy()}]});msg('omsg','Respuesta enviada a todos.')}catch(e){msg('omsg',errTxt(e))}
}
const tsv=f=>arrO(f).map(r=>arrO(r).map(x=>String(val(x)??'').replace(/[\t\r\n]+/g,' ')).join('\t')).join('\n');
let pX=null;
const libX=()=>window.XLSX?Promise.resolve():pX??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>{pX=null;no(new Error('no cargó la librería de Excel'))};document.head.append(s)});
function libro(d){
 const wb=XLSX.utils.book_new();
 arrO(d.hojas).forEach((h,i)=>{const ws=XLSX.utils.aoa_to_sheet(arrO(h.filas).map(r=>arrO(r).map(x=>x&&typeof x==='object'?{t:'n',f:x.f,v:x.v}:x)));ws['!cols']=arrO(h.filas[0]).map((_,k)=>({wch:k?16:30}));XLSX.utils.book_append_sheet(wb,ws,(String(h.nombre).replace(/[\\\/?*\[\]:]/g,' ').slice(0,28)||'Hoja')+(i?' '+(i+1):''))});
 return XLSX.write(wb,{type:'array',bookType:'xlsx'});
}
async function bajar(n,i){
 const d=S.docs[n]?.[i];if(!d)return;
 try{await libX();const u=URL.createObjectURL(new Blob([libro(d)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=u;a.download=`Caso ${n} - ${d.titulo.replace(/[\\\/:*?"<>|]/g,'')}.xlsx`;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);msg('cmsg-'+i,'Archivo descargado.')}
 catch(e){msg('cmsg-'+i,'No se pudo descargar. Usa "Copiar tabla".')}
}
async function copiar(n,i){
 const d=S.docs[n]?.[i],f=arrO(d?.hojas?.[S.hoja[n+'.'+i]||0]?.filas).map(r=>r.map(x=>x&&typeof x==='object'?'='+x.f:x));
 try{await navigator.clipboard.writeText(tsv(f));msg('cmsg-'+i,'Tabla copiada. Pégala en la celda A1 de Excel.')}catch{msg('cmsg-'+i,'No se pudo copiar. Selecciona la tabla y cópiala a mano.')}
}
async function adjunta(inp){
 const n=inp.dataset.n,a=inp.files[0];if(!a)return;
 if(a.size>5e6){msg('xmsg','El archivo pesa más de 5 MB. Sube una versión más ligera.');return}
 msg('xmsg','Leyendo el archivo…');
 try{
  await libX();const wb=XLSX.read(await a.arrayBuffer(),{type:'array'});
  const hojas=wb.SheetNames.slice(0,3).map(s=>({nombre:s.slice(0,40),filas:XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,raw:false,defval:'',blankrows:false}).slice(0,120).map(r=>r.slice(0,20).map(x=>String(x).slice(0,150)))}));
  if(JSON.stringify(hojas).length>120000) throw new Error('trae demasiados datos; deja solo tu cálculo');
  if(!hojas.some(h=>h.filas.length)) throw new Error('está vacío');
  (S.drafts[n]??={}).excel={nombre:a.name.slice(0,100),hojas};S.msgs.xmsg=wb.SheetNames.length>3?'Adjunto. Solo se guardaron las primeras 3 hojas.':'Archivo adjunto.';cambia(n);render(true);
 }catch(e){msg('xmsg','No se pudo leer el archivo: '+(e.message||e)+'.')}
}
function dlg(html){dlgEl.innerHTML='<div role="dialog" aria-modal="true">'+html+'</div>';dlgEl.hidden=false}
function cerrar(){dlgEl.hidden=true;dlgEl.innerHTML=''}
async function verNotas(n){
 dlg('<p class="muted">Cargando notas…</p>');
 try{const s=await db.doc('privado/'+n).get();dlg(`<h2>Notas del instructor, caso ${esc(n)}</h2><div class="md">${s.exists?md(s.data().notas):'<p>Sin notas.</p>'}</div><div class="row dlgbar"><button data-act="cerrar">Cerrar</button></div>`)}
 catch(e){dlg(`<p>No se pudieron cargar (${esc(e.code)}).</p><button data-act="cerrar">Cerrar</button>`)}
}
const errTxt=e=>e?.code==='permission-denied'?'No se guardó: el caso ya se evaluó o tu cuenta no tiene acceso.':'No se pudo guardar ('+(e?.code||e?.message||'error')+'). Revisa tu internet.';
view.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset.f){(S.drafts[t.dataset.n]??={})[t.dataset.f]=t.value;cambia(t.dataset.n)}
 else if(t.dataset.aux) S.aux[t.dataset.aux]=t.type==='checkbox'?t.checked:t.value;
});
view.addEventListener('change',async e=>{
 const t=e.target;
 if(t.id==='quien'){S.quien=t.value;render(true)}
 else if(t.id==='consulta'){S.cons=t.value;pintaCons()}
 else if(t.id==='leido')marcaLeido(t.dataset.n,t.checked);
 else if(t.id==='xl')adjunta(t);
 else if(t.id==='fent'&&t.value){try{await db.doc('casos/'+t.dataset.n).update({entrega:t.value});msg('omsg','Fecha límite: '+fecha(t.value)+'.')}catch(x){msg('omsg',errTxt(x))}}
});
const suelta=()=>setTimeout(()=>{punt=false;if(pend)render()},60);
addEventListener('pointerdown',()=>{punt=true},true);addEventListener('pointerup',suelta,true);addEventListener('pointercancel',suelta,true);
view.addEventListener('focusout',()=>setTimeout(()=>{if(pend&&!punt)render()},0));
view.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const a=b.dataset.act,n=b.dataset.n,i=b.dataset.i;
 if(a==='salta')S.paso[n]=+i;
 else if(a==='paso'){e.preventDefault();S.paso[n]=+i;S.msgs.fmsg='';render(true);scrollTo(0,0);if(S.dirty[n])agenda(0)}
 else if(a==='send')entregar(n);
 else if(a==='sola'){S.sola=!S.sola;render(true)}
 else if(a==='usa'){const x=caso(n).cifras[+i],t=$('#f-'+b.dataset.k),v=t.value;t.value=v+(v&&!v.endsWith('\n')?'\n':'')+x.v+' ('+x.l+'): ';t.dispatchEvent(new Event('input',{bubbles:true}));t.focus();t.setSelectionRange(t.value.length,t.value.length)}
 else if(a==='doc'){S.doc[n]=+i;render(true)}
 else if(a==='hoja'){S.hoja[b.dataset.k]=+i;const ad=b.closest('.adjunto');if(ad)ad.innerHTML=verDoc(S.docs[ad.dataset.n][ad.dataset.doc],ad.dataset.n,+ad.dataset.doc);else if($('#cons'))pintaCons();else render(true)}
 else if(a==='voto'){const k=b.dataset.k,d=S.drafts[n]??={};if(k==='voto0'&&d.voto0)return;d[k]=caso(n).sondeo.opciones[+i];cambia(n);pintaExtras()}
 else if(a==='reta')reta(n,+i,+b.dataset.s);
 else if(a==='listo'){S.reloj=null;pintaExtras()}
 else if(a==='opina'){const t=String(S.aux.opino||'').trim();if(!t){msg('pzmsg','Escribe tu participación.');return}if(await habla(n,d=>{d.m.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:t.slice(0,1200),ts:Date.now()})})){S.aux.opino='';const o=$('#opino');if(o)o.value='';msg('pzmsg','Publicado.')}}
 else if(a==='duda')habla(n,d=>{if(d.si[i])delete d.si[i];else d.si[i]=Date.now()});
 else if(a==='borra')habla(n,d=>{d.m=d.m.filter(x=>x.id!==i)});
 else if(a==='gim'){S.msgs.gmsg='';S.gim={i:0,ok:[],ej:ronda(+S.casos.at(-1)?.nivel||1,S.miembros[S.uid]?.practica?.temas)};render(true);$('#gnum')?.focus()}
 else if(a==='gsig'){S.gim.i++;const fin=S.gim.i>=S.gim.ej.length;render(true);if(fin)gimFin();else $('#gnum')?.focus()}
 else if(a==='plano'){S.plano=!S.plano;render(true)}
 else if(a==='bajar')bajar(n,+i);
 else if(a==='copiar')copiar(n,+i);
 else if(a==='quitax'){delete S.drafts[n].excel;S.msgs.xmsg='';cambia(n);render(true)}
 else if(a==='pedir')pedir(n);
 else if(a==='aclara')aclara(n,i);
 else if(a==='ir')document.getElementById('cap-'+i)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 else if(a==='invita'){try{await navigator.clipboard.writeText(invitacion(S.casos.filter(x=>!evaluado(x)).at(-1)));msg('imsg','Copiado.')}catch{msg('imsg','Selecciona el mensaje y cópialo a mano.')}}
 else if(a==='notas')verNotas(n);
 else if(a==='verperfil')S.quien=b.dataset.u;
 else if(a==='modo'){S.modo=b.dataset.m;S.msgs.emsg='';ultimo='';puerta()}
 else if(a==='olvide')olvide();
});
view.addEventListener('submit',e=>{e.preventDefault();if(e.target.matches('.gr')){const g=S.gim,x=leeNum($('#gnum').value);if(x==null){msg('gmsg','Escribe solo el número, por ejemplo 12500.');return}g.dijo=x;g.ok[g.i]=acierta(g.ej[g.i],x);document.activeElement?.blur();render(true);view.querySelector('[data-act=gsig]')?.focus();return}acceso(e.target)});
dlgEl.addEventListener('click',e=>{if(e.target===dlgEl||e.target.closest('[data-act=cerrar]'))cerrar()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlgEl.hidden)cerrar()});
$('#salir').onclick=async()=>{clearTimeout(tG);if(Object.values(S.dirty).some(Boolean))await Promise.race([guardaTodo(),new Promise(r=>setTimeout(r,4000))]);salir()};
addEventListener('hashchange',()=>{S.msgs={};S.reloj=null;render(true);scrollTo(0,0);if(Object.values(S.dirty).some(Boolean))agenda(0)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&Object.values(S.dirty).some(Boolean))agenda(0)});
addEventListener('beforeunload',e=>{if(Object.values(S.dirty).some(Boolean)||S.saving)e.preventDefault()});
addEventListener('scroll',()=>{const bs=view.querySelectorAll('.riel button');if(!bs.length)return;let k=-1;view.querySelectorAll('#texto .cap').forEach((h,i)=>{if(h.getBoundingClientRect().top<innerHeight*.45)k=i});bs.forEach((b,i)=>b.classList.toggle('on',i===k))},{passive:true});
/* ---------- entrada ---------- */
const ERR={'auth/invalid-credential':'El correo o la contraseña no coinciden.','auth/wrong-password':'El correo o la contraseña no coinciden.','auth/user-not-found':'El correo o la contraseña no coinciden.','auth/email-already-in-use':'Ese correo ya tiene cuenta. Elige "Entrar".','auth/weak-password':'Usa una contraseña de 8 caracteres o más.','auth/invalid-email':'Revisa el correo: le falta algo.','auth/too-many-requests':'Demasiados intentos. Espera unos minutos.','auth/network-request-failed':'No hay conexión a internet.','permission-denied':'El código de invitación no es correcto. Pídeselo al organizador.'};
const errA=e=>ERR[e?.code]||'No se pudo entrar ('+(e?.code||e?.message||'error')+').';
function puerta(){
 $('#top').hidden=true;
 let f;const campo=(id,l,t,ac,x='')=>`<label for="${id}">${l}</label><input id="${id}" name="${id}" type="${t}" autocomplete="${ac}" required ${x}>`;
 if(!listo) f='<form><h2>Falta conectar la base de datos</h2><p>Completa el archivo config.js con los datos de tu proyecto de Firebase.</p></form>';
 else if(S.uid===null) f='<form><p class="muted">Cargando…</p></form>';
 else if(S.uid) f=`<form><h2>Un paso más</h2><p>Tu cuenta ${esc(S.correo)} ya existe. Falta el código de invitación.</p>${campo('nombre','Tu nombre o apodo','text','nickname','maxlength="40"')}${campo('codigo','Código de invitación','text','off')}<button class="primary">Entrar al club</button><p id="emsg" role="alert"></p></form>`;
 else{const n=S.modo==='crear';f=`<form><div class="dos"><button type="button" data-act="modo" data-m="entrar"${n?'':' class="on"'}>Entrar</button><button type="button" data-act="modo" data-m="crear"${n?' class="on"':''}>Crear cuenta</button></div>
  ${n?campo('nombre','Tu nombre o apodo','text','nickname','maxlength="40"'):''}${campo('correo','Correo','email','email')}${campo('clave','Contraseña','password',n?'new-password':'current-password',n?'minlength="8"':'')}${n?'<p class="muted" style="margin:6px 0 0">8 caracteres o más.</p>'+campo('codigo','Código de invitación','text','off'):''}
  <button class="primary">${n?'Crear cuenta':'Entrar'}</button><p id="emsg" role="alert"></p>${n?'':'<button type="button" class="liga" data-act="olvide">Olvidé mi contraseña</button>'}</form>`}
 const h=`<section class="entrada"><div class="cuadro"><canvas data-hilo="hero" data-k="puerta" data-a=".3" data-fin="1.02" data-ancho=".78" data-nivel="2" data-semilla="42" data-grueso="7" aria-hidden="true"></canvas><h1>Cada semana, un caso por resolver</h1><p>Lee la situación de una empresa, decide qué harías y defiende tu postura. Después compara con el grupo.</p></div>${f}</section>`;
 if(h===ultimo)return;ultimo=h;view.innerHTML=h;hilos(view);
}
async function alta(f){
 if(!(await db.doc('accesos/'+S.uid).get()).exists) await db.doc('accesos/'+S.uid).set({codigo:f.codigo.value.trim()});
 await db.doc('miembros/'+S.uid).set({apodo:f.nombre.value.trim().slice(0,40)||'Participante',desde:Date.now(),entregas:{}});
}
async function acceso(f){
 const b=f.querySelector('.primary');if(!b||b.disabled)return;b.disabled=true;msg('emsg','');
 try{
  if(S.uid){await alta(f);S.dentro=true;abre()}
  else if(S.modo==='crear'){
   S.creando=true;const r=await crear(f.correo.value.trim(),f.clave.value);S.uid=r.user.uid;S.correo=f.correo.value.trim();
   try{await alta(f);S.dentro=true;abre()}catch(e){ultimo='';puerta();msg('emsg',errA(e))}
  }else await entrar(f.correo.value.trim(),f.clave.value);
 }catch(e){msg('emsg',errA(e))}
 S.creando=false;b.disabled=false;
}
async function olvide(){
 const c=$('#correo')?.value.trim();if(!c){msg('emsg','Escribe tu correo arriba y vuelve a pulsar.');return}
 try{await recuperar(c);msg('emsg','Si ese correo tiene cuenta, te llegará un enlace para cambiar la contraseña. Revisa también el correo no deseado.')}catch(e){msg('emsg',errA(e))}
}
/* ---------- datos ---------- */
let abierto=false;
function abre(){
 if(abierto)return;abierto=true;ultimo='';render(true);
 const map=s=>Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));
 const sub=(ref,k,fn)=>ref.onSnapshot(s=>{fn(s);if(!s.metadata.fromCache||s.docs?.length||s.exists)S.ok[k]=true;render()},er=>{S.ok[k]=true;S.err='No se pudieron leer los datos ('+er.code+').';render()});
 sub(db.collection('casos'),'casos',s=>{S.casos=s.docs.map(d=>({...d.data(),num:d.id})).sort((a,b)=>a.num<b.num?-1:1)});
 sub(db.collection('evaluaciones'),'evals',s=>{S.evals=Object.fromEntries(s.docs.map(d=>[d.id,{...d.data(),caso:d.id}]))});
 sub(db.collection('miembros'),'miembros',s=>{S.miembros=map(s)});
 sub(db.collection('perfiles'),'perfiles',s=>{S.perfiles=map(s)});
 sub(db.doc('meta/ruta'),'ruta',s=>{S.ruta=s.exists?arrO(s.data().casos):[]});
 sub(db.collection('solicitudes'),'sol',s=>{S.sol=map(s)});
 sub(db.collection('respuestas/'+S.uid+'/c'),'mias',s=>{S.mias=map(s);for(const[n,r]of Object.entries(S.mias))if(!S.dirty[n]&&!S.saving)S.drafts[n]={...(r.campos||{})};if(!s.metadata.fromCache)S.ok.mias=true});
 if(S.owner)db.doc('privado/acceso').get().then(s=>{S.codigo=s.exists?s.data().codigo:'';render()}).catch(()=>{});
}
puerta();
if(listo)sesion(async u=>{
 if(S.creando)return;
 if(!u){S.uid='';S.dentro=false;puerta();return}
 S.uid=u.uid;S.correo=u.correo;
 const hay=async p=>{try{return(await db.doc(p).get()).exists}catch(e){if(e?.code==='permission-denied')return false;throw e}};
 try{S.owner=await hay('organizadores/'+u.uid);S.dentro=(S.owner||await hay('accesos/'+u.uid))&&await hay('miembros/'+u.uid)}
 catch{view.innerHTML='<section><div class="w"><h1>No hay conexión con el club</h1><p class="dilema">Revisa tu internet y vuelve a cargar la página.</p></div></section>';return}
 if(S.dentro)abre();else{ultimo='';puerta()}
});
