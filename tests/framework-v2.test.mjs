// Framework atleta v2 + coach recalibrado (v0.64.0). Ejecutar: node tests/framework-v2.test.mjs
import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
import { cargarPlan, construirFeed } from '../connector/plan-feed.mjs';
const root = new URL('..', import.meta.url).pathname;
const P = cargarPlan(root.replace(/\/$/, ''));
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok', name); };
const dias = id => Object.fromEntries(P.PLANES[id].dias.map(d => [d.fecha, d]));
const E = dias('estructurado');

// Sandbox con plan real + coaching + hoy + calendario
const sandbox = { console, Intl, Date }; sandbox.globalThis = sandbox; sandbox.window = sandbox;
vm.createContext(sandbox);
for (const f of ['assets/core.js', 'assets/plan.js', 'assets/ajuste.js', 'assets/replan.js'])
  vm.runInContext(fs.readFileSync(root + f, 'utf8'), sandbox, { filename: f });
const App = sandbox.App;
App.data = { pref: (k, d) => d, setPref: () => {}, atleta: () => ({}) };
App.ui = {}; App.chart = {}; App.metrics = {}; App.mods = []; App.actividad = null; App.notas = {}; App.cuerpo = null; App.vtaper = null;
App.calExport = { dias: id => App.plan.PLANES[id].dias };
vm.runInContext(fs.readFileSync(root + 'assets/coaching.js', 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(root + 'assets/modules/hoy.js', 'utf8'), sandbox);
const T = App.coaching._test;
let id = 0;
const A = o => ({ id: ++id, fechaISO: '2026-12-25', grupo: 'running', deporte: 'Run', nombre: 'Run', km: 5, min: 29, elapsed: 29,
  paceSpk: 347, hr: null, hrMax: null, cad: null, elev: 20, re: null, hora: 8, splits: null, ms: null, maxMs: null, watts: null, ...o });
const F = { disponible: true, lim: { l1: 140, l2: 160 } };

// C1: caso 25 dic leve, sin cargo, fuerza K pendiente principal, una mención de precio, sin tabla
ok('C1 25 dic leve + fuerza K principal + precio una vez + sin tabla', () => {
  const acts = [
    A({ fechaISO: '2026-12-14', km: 5, min: 25.5, paceSpk: 306, hr: 140 }),
    A({ fechaISO: '2026-12-17', km: 5, min: 29.6, paceSpk: 355, hr: 138 }),
    A({ km: 5.0, min: 28.98, elapsed: 28.98, paceSpk: 347, hr: null,
        splits: [[325, null, 0], [332, null, 0], [360, null, 0], [355, null, 0], [366, null, 0]] })
  ];
  const an = T.analizar(acts[2], { acts }, F);
  assert.equal(an.precioInfo.nivel, 'leve', JSON.stringify(an.precioInfo));
  assert.equal(an.precioInfo.fichas, 0);
  assert.equal(an.deuda.length, 0, 'sin cargo');
  assert.equal(an.fuerzaFaltante, 'K');
  assert.match(an.veredicto, /leve.*fuerza K/);
  assert.match(an.mejorar[0], /Pendiente principal: la fuerza K/);
  assert.match(an.mal.join(' '), /Daniels/);           // explicación E vs techo, una vez en la lectura
  assert.match(an.mejorar.join(' '), /Patrón aparte/); // patrón separado del episodio
  const r = T.narrar(acts[2], an);
  const todo = Object.values(r).join(' ') + ' ' + an.veredicto;
  assert.equal((todo.match(/Precio:/g) || []).length, 1, 'una sola mención de precio');
  assert.ok(!/deuda|roba piernas|se paga|condena/i.test(todo));
  const html = App.coaching.seccion(acts[2], { acts }, F);
  assert.match(html, /sin tabla contrafactual/);
  assert.ok(!html.includes('coach-deuda'));
});

// C6: fácil 5:06 la víspera de la firma = precio alto
ok('C6 fácil 5:06 víspera de firma = alto', () => {
  const p = T.precioDesviacion({ planKm: 2.5, realKm: 5, realMin: 25.5, paceSpk: 306, splits: [306, 306, 306, 306, 306], horasCalidad: 24 });
  assert.equal(p.nivel, 'alto', JSON.stringify(p));
  const acts = [A({ fechaISO: '2026-12-28', km: 5, min: 25.5, elapsed: 25.5, paceSpk: 306, hr: 150, splits: [[306, 150, 0], [306, 152, 0], [306, 153, 0], [306, 154, 0], [306, 155, 0]] })];
  const an = T.analizar(acts[0], { acts }, F);
  assert.equal(an.precioInfo.nivel, 'alto');
  assert.equal(an.deuda.length, 1, 'precio una sola vez en el análisis');
});

// Sobregasto grande elegido / fuerza faltante / día mínimo racha
ok('sobregasto grande elegido con precio, sin condena', () => {
  const p = T.precioDesviacion({ planKm: 5, realKm: 12, realMin: 84, paceSpk: 420, horasCalidad: 96, intencion: 'elegida' });
  assert.equal(p.nivel, 'alto'); assert.match(p.texto, /elegido/); assert.ok(!/deuda|condena/i.test(p.texto));
  const sinInput = T.precioDesviacion({ planKm: 5, realKm: 12, realMin: 84, paceSpk: 420, horasCalidad: 96 });
  assert.match(sinInput.texto, /si fue elegido.*si fue deriva/); // intención no afirmada
});
ok('día mínimo de la racha: caminata cuenta, sin cargo', () => {
  const acts = [A({ fechaISO: '2027-01-11', grupo: 'otros', deporte: 'Walk', nombre: 'Walk', km: 1.8, min: 24, elapsed: 24, paceSpk: null, hr: 95, ms: 1.25 })];
  const an = T.analizar(acts[0], { acts }, F);
  assert.match(an.bien.join(' '), /racha/);
  assert.equal(an.deuda.length, 0);
});

// K1: bloqueadas idénticas en los 3 selectores
ok('K1 bloqueadas idénticas en 3 selectores', () => {
  const fechas = Object.keys(P.CALIDAD_BLOQUEADA.dias).sort();
  const firmas = Object.keys(P.PLANES).map(pid => fechas.map(f => {
    const d = dias(pid)[f];
    return [f, d.tipo, d.km, d.dosis, d.techoCalidad, d.uid, d.sesion, d.fuerzaPM || ''].join('|');
  }).join(';'));
  assert.equal(new Set(firmas).size, 1);
});

// K2: 5/6 ene sin salida, 365 hito
ok('K2 5/6 ene: hito 365, la racha sigue', () => {
  assert.equal(P.RACHA.hito365, '2027-01-05');
  assert.equal(P.RACHA.sigue, true);
  assert.match(E['2027-01-05'].sesion, /365.*hito, no salida.*racha sigue/);
  assert.ok(E['2027-01-06'].km >= 1.6);
  assert.ok(!/salida suave|soft exit|regla retirada/i.test(E['2027-01-05'].sesion + E['2027-01-06'].sesion));
});

// K14 + calendario ene-may: ningún día en cero, horas, escalera, fuerza 2x, conflictos
ok('K14 ningún día en cero ene-may + escalera/horas/fuerza/conflictos', () => {
  const lista = P.PLANES.estructurado.dias.filter(d => d.fecha >= '2027-01-01' && d.fecha <= '2027-05-31');
  for (const d of lista) {
    assert.ok(d.km >= 1.6 || d.minBici > 0, d.fecha + ' día en cero');
    assert.notEqual(d.tipo, 'D', d.fecha);
    assert.ok(!/Bici Z1–Z2 0 min/.test(d.sesion), d.fecha + ' bici 0 min');
    assert.ok(d.racha === 1, d.fecha + ' racha');
  }
  assert.match(E['2027-05-29'].sesion, /mínimo de la racha/);
  assert.match(E['2027-05-31'].sesion, /mínimo de la racha tras Cobán/);
  // semanas v2: horas objetivo presentes, larga <=35% y <=+10% max 30d, fuerza A+B
  const semanas = P.FRAMEWORK_V2.semanas;
  let largosPrevios = [];
  for (const s of semanas) {
    const lunes = s[0];
    const sem = P.PLANES.estructurado.dias.filter(d => {
      const mon = new Date(d.fecha + 'T12:00'); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
      return mon.toISOString().slice(0, 10) === lunes;
    });
    assert.equal(sem.length, 7, lunes);
    assert.ok(sem.every(d => d.horasSemana === s[1] && d.protagonista === s[2]), lunes + ' horas/protagonista');
    assert.equal(sem.filter(d => d.fuerzaPM === 'A').length, 1, lunes + ' fuerza A');
    assert.equal(sem.filter(d => d.fuerzaB).length, 1, lunes + ' fuerza B');
    const kmSem = sem.reduce((a, d) => a + d.km, 0);
    const largo = Math.max(...sem.filter(d => d.tipo === 'L').map(d => d.km), 0);
    if (largo) {
      assert.ok(largo <= kmSem * 0.35 + 0.01, lunes + ' larga ' + largo + '/' + kmSem.toFixed(1));
      const max30 = Math.max(...largosPrevios.filter(x => (new Date(lunes) - new Date(x[0])) / 864e5 <= 37).map(x => x[1]), 0);
      if (max30) assert.ok(largo <= max30 * 1.1 + 0.01, lunes + ' larga +10%: ' + largo + ' vs ' + max30);
      largosPrevios.push([lunes, largo]);
    }
    // test/carrera cuentan como exposición para el +10%
    sem.filter(d => d.bloqueada && /test/i.test(d.sesion)).forEach(d => largosPrevios.push([lunes, d.km]));
  }
  // conflictos conocidos
  assert.match(E['2027-02-13'].sesion, /century 60 controlado/);
  assert.ok(E['2027-02-14'].km <= 8 && /fácil estricta/.test(E['2027-02-14'].sesion));
  assert.ok(E['2027-02-21'].km <= 9 && /fácil estricta/.test(E['2027-02-21'].sesion), 'sin larga protagonista antes del test');
  assert.equal(E['2027-03-14'].km, 14); assert.match(E['2027-03-14'].sesion, /fácil estricta/);
  assert.ok(!/ficha libre/.test(E['2027-01-16'].sesion) || /sin ficha libre/.test(E['2027-01-16'].sesion), 'viaje sin ficha libre');
  assert.equal(E['2027-03-16'].tipo, 'E', 'absorción tras firma#6+larga');
  assert.equal(E['2027-04-27'].tipo, 'E', 'absorción tras test 25 abr');
  // sin calidad de plantilla en ventana bloqueada
  const q = lista.filter(d => d.fecha <= '2027-03-14' && /^(Q|H|S|T|F|V)$/.test(d.tipo)).map(d => d.fecha);
  assert.deepEqual(q, ['2027-01-07', '2027-01-26', '2027-02-02', '2027-02-16', '2027-02-23', '2027-03-02', '2027-03-11']);
});

// C10/C15: firma fácil y cuestas perfectas en coach + Hoy + calendario
ok('C10 firma fácil no cumplida en 3 superficies; C15 cuestas perfectas cumplidas', () => {
  vm.runInContext(fs.readFileSync(root + 'assets/modules/calendario.js', 'utf8'), sandbox);
  const cal = App.calExport._test;
  const firmaDia = E['2026-12-29'];
  const firmaAct = A({ fechaISO: '2026-12-29', km: 7, min: 49, elapsed: 49, paceSpk: 420, hr: 128, hrMax: 140,
    splits: Array.from({ length: 7 }, () => [420, 128, 0]) });
  const an = T.analizar(firmaAct, { acts: [firmaAct] }, F);
  assert.match(an.veredicto, /Firma no cumplida/);
  assert.equal(App.hoy._test.cumple(firmaDia, { kmRun: 7, minRun: 49, bici: 0, fuerza: 35, run: { hr: 128, re: 20 } }), '≈');
  const Df = { dias: [{ iso: '2026-12-29', acts: [firmaAct] }], acts: [firmaAct], zonas: null };
  cal.setD0(Df);
  assert.equal(cal.analizarSesion(firmaDia).nivel, 'sin');
  const ev = cal.evaluarDia(firmaDia, Df);
  assert.equal(ev.componentes.find(c => c.deporte === 'running').estado, 'parcial');

  const cuestasDia = E['2027-01-07'];
  const cuestasAct = A({ fechaISO: '2027-01-07', km: 7, min: 46.7, elapsed: 48, paceSpk: 400, hr: 142, hrMax: 178, elev: 95,
    splits: Array.from({ length: 7 }, () => [400, 142, 0]) });
  const Dc = { dias: [{ iso: '2027-01-07', acts: [cuestasAct] }], acts: [cuestasAct], zonas: null };
  cal.setD0(Dc);
  assert.equal(cal.analizarSesion(cuestasDia).nivel, 'ok');
  assert.equal(cal.evaluarDia(cuestasDia, Dc).componentes.find(c => c.deporte === 'running').estado, 'ok');
  const anC = T.analizar(cuestasAct, { acts: [cuestasAct] }, F);
  assert.ok(!/no cumplida/.test(anC.veredicto + anC.mal.join(' ')));
  // caminata de racha cuenta en evaluarDia
  const walkDia = { fecha: '2027-01-11', tipo: 'R', km: 2, minBici: 0, sesion: 'Milla de la racha', racha: 1 };
  const walkAct = A({ fechaISO: '2027-01-11', grupo: 'otros', deporte: 'Walk', nombre: 'Walk', km: 1.8, min: 24, paceSpk: null, hr: 95 });
  const evW = cal.evaluarDia(walkDia, { dias: [{ iso: '2027-01-11', acts: [walkAct] }] });
  assert.equal(evW.componentes[0].estado, 'ok');
});

// Barrido de términos prohibidos en superficies generadas
ok('grep términos prohibidos en superficies generadas', () => {
  const { json, ics } = construirFeed(P);
  const superficies = json.dias.map(d => d.sesion + ' ' + (d.recordatorio || '')).join('\n') + ics +
    ['assets/modules/hoy.js', 'assets/modules/resumen.js', 'assets/actividad.js', 'assets/modules/cuerpo.js',
     'assets/modules/sesiones.js', 'assets/modules/guia.js', 'assets/modules/temporada.js', 'docs/framework.md', 'docs/coaching.md']
      .map(f => fs.readFileSync(root + f, 'utf8')).join('\n');
  for (const term of [/soft exit/i, /salida suave/i, /descanso total/i, /roba piernas/i, /\bse paga\b/i, /\bdeuda\b/i, /regla retirada/i, /true rest day/i])
    assert.ok(!term.test(superficies), 'término prohibido: ' + term);
  // feed: horas/fuerza presentes, SEQUENCE, aserción con desde rodante
  const bloq = json.dias.find(d => d.fecha === '2026-12-29');
  assert.equal(bloq.fuerzaPM, 'A'); assert.ok(bloq.horasSemana);
  assert.match(ics, /SEQUENCE:2/);
  const rodante = construirFeed(P, { desde: '2027-02-01' });
  assert.ok(rodante.json.dias.filter(d => d.bloqueada).length >= 4);
});

// Regresión 26 dic 2026: fuga de código JS crudo en Resumen bajo el semáforo
ok('regresión fuga JS semáforo: texto generado sin código crudo', () => {
  const H = { hoyISO: '2026-12-26', hoyDia: E['2026-12-26'], manana: E['2026-12-27'], proxBloqueada: E['2026-12-29'],
    framework: { horasSemana: '6–8', protagonista: 'carrera', desnivelSemana: 120, distribucion: '85–90/8–12/2–5' } };
  const html = App.hoy.semaforoHtml(H);
  assert.match(html, /Semana 6–8 h · protagonista carrera · desnivel objetivo 120 m/);
  for (const fuga of [/H\.framework/, /esc\(/, /' \+ \(/, /\? 'Semana/, /undefined/, /\[object/])
    assert.ok(!fuga.test(html), 'fuga de código en HTML generado: ' + fuga);
});

console.log(n + ' tests OK');

// regresión v0.64.2: hito 365 unificado 5 ene, sin meta/cierre 6 ene
{ const fs=await import('node:fs'); for (const f of ['assets/modules/calendario.js','docs/framework.md']) { const t=fs.readFileSync(f,'utf8'); if (/meta 6 ene|6 ene cierre/.test(t)) throw new Error('racha stale en '+f); } console.log('ok regresión hito 365 5 ene unificado'); }
