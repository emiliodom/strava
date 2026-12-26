// Integridad del registro bloqueado v0.63.0. Ejecutar: node tests/calidad-bloqueada.test.mjs
import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
import { cargarPlan, construirFeed } from '../connector/plan-feed.mjs';
const root = new URL('..', import.meta.url).pathname;
const P = cargarPlan(root.replace(/\/$/, ''));
const REG = P.CALIDAD_BLOQUEADA;
const ESPERADAS = ['2026-12-29','2027-01-07','2027-01-26','2027-02-02','2027-02-16','2027-02-23','2027-03-02','2027-03-11'];
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok', name); };

ok('registro exacto: fechas, dosis, techo, uid', () => {
  assert.deepEqual(Object.keys(REG.dias).sort(), ESPERADAS);
  assert.equal(REG.dias['2026-12-29'].dosis, '3×6 min');
  assert.equal(REG.dias['2027-01-07'].dosis, '6×45 s');
  assert.match(REG.dias['2027-02-16'].dosis, /4×6.*repetibles.*3×6.*misma fecha/);
  assert.equal(REG.dias['2027-02-23'].dosis, '10 km de test');
  assert.equal(REG.dias['2027-03-11'].dosis, '4×6 min');
  for (const f of ESPERADAS) {
    const r = REG.dias[f];
    assert.equal(r.bloqueada, true); assert.equal(r.proteccionHoras, 48);
    assert.equal(r.uid, 'calidad-bloqueada-' + r.id + '@strava-analyzer');
    assert.ok(r.techo);
  }
});

ok('los tres volumenes: calidad en ventana == registro, identica', () => {
  const firmas = [];
  for (const id of Object.keys(P.PLANES)) {
    const dias = P.PLANES[id].dias.filter(d => d.fecha >= REG.desde && d.fecha <= REG.hasta);
    const q = dias.filter(d => /^(Q|H|S|T|F|V)$/.test(d.tipo));
    assert.deepEqual(q.map(d => d.fecha), ESPERADAS, id);
    assert.ok(q.every(d => d.bloqueada && d.tipoDia === 'entrenamiento'), id);
    firmas.push(q.map(d => d.fecha + '|' + d.km + '|' + d.sesion.split(' + V-taper')[0].split(' + equilibrio')[0]).join(';'));
    // sin fugas de texto de calidad fuera del registro
    const fugas = dias.filter(d => !d.bloqueada &&
      /(HIIT|\btempo\b|sprints|sub-umbral|Q2|versión [ABC]|semáforo|\bverde\b|\bamarillo\b|3\s*×\s*(8|10) min fuerte)/i.test(d.sesion + ' ' + (d.recordatorio || '')));
    assert.deepEqual(fugas.map(d => d.fecha + ' ' + d.sesion), [], id + ' fugas');
    // fuerza pesada fuera de la proteccion 48h
    const fz = dias.filter(d => /fuerza [ABCGUKO]/i.test(d.sesion) && ESPERADAS.some(qf => {
      const dd = Math.round((new Date(d.fecha) - new Date(qf)) / 864e5); return dd >= -2 && dd <= 1;
    }));
    assert.deepEqual(fz.map(d => d.fecha), [], id + ' fuerza en proteccion');
  }
  assert.equal(new Set(firmas).size, 1, 'selector no cambia la bloqueada');
});

ok('fechas trampa degradadas a facil/aventura', () => {
  const dias = Object.fromEntries(P.PLANES.brutal.dias.map(d => [d.fecha, d]));
  for (const f of ['2026-12-24','2026-12-26','2026-12-31','2027-01-05','2027-01-12','2027-01-19','2027-02-11','2027-02-18','2027-02-25','2027-03-04','2027-03-09'])
    assert.ok(!/^(Q|H|S|T|F|V)$/.test(dias[f].tipo), f + ' ' + dias[f].tipo);
  assert.match(dias['2026-12-27'].sesion, /dos días antes de la firma/);
  assert.ok(!/calidad de ayer/.test(dias['2026-12-22'].recordatorio));
  assert.ok(!/pasó al sábado 2 ene/.test(dias['2027-01-04'].sesion));
});

// replan + hoy en sandbox con el plan real
const sandbox = { console, Intl, Date }; sandbox.globalThis = sandbox; sandbox.window = sandbox;
vm.createContext(sandbox);
for (const f of ['assets/core.js','assets/plan.js','assets/ajuste.js','assets/replan.js']) {
  vm.runInContext(fs.readFileSync(root + f, 'utf8'), sandbox, { filename: f });
}
const App = sandbox.App;
App.data = { pref: (k, d) => d, setPref: () => {} };
App.ui = {}; App.actividad = null; App.notas = {}; App.cuerpo = null; App.vtaper = null;
App.calExport = { dias: id => App.plan.PLANES[id].dias };
vm.runInContext(fs.readFileSync(root + 'assets/modules/hoy.js', 'utf8'), sandbox);

ok('replan: bloqueada no hecha/parcial/medica nunca se mueve ni crea calidad', () => {
  const base = App.plan.PLANES.estructurado.dias;
  for (const [salto, marca] of [[1, 'noHecha'], [2, 'noHecha'], [3, 'parcial'], [4, 'canceladaMedica']]) {
    const r = App.replan.reorganizar(base, { '2026-12-29': salto }, '2026-12-28', { kmMax: 5 });
    const q = r.dias.filter(d => d.fecha >= REG.desde && d.fecha <= REG.hasta && /^(Q|H|S|T|F|V)$/.test(d.tipo));
    assert.deepEqual(q.map(d => d.fecha), ESPERADAS, 'salto ' + salto);
    const dia = r.dias.find(d => d.fecha === '2026-12-29');
    assert.equal(dia.tipo, 'Q'); assert.ok(dia[marca], marca); assert.equal(dia.cumplida, false);
    assert.ok(r.cambios.some(c => /no se reprograma|sin recuperación|no como cumplida/.test(c.texto)));
  }
});

ok('replan: largo bloqueado no se mueve; fuerza no entra en 48h; sin truncado 1.25x', () => {
  const base = App.plan.PLANES.estructurado.dias;
  const largo = base.find(d => d.fecha === '2027-01-03');
  assert.equal(largo.tipo, 'L');
  const r = App.replan.reorganizar(base, { '2027-01-03': 1 }, '2027-01-02', { kmMax: 4 });
  assert.equal(r.dias.find(d => d.fecha === '2027-01-03').tipo, 'L');
  // truncado: firma de 8km con kmMax 4 (tope 5) intacta
  const r2 = App.replan.reorganizar(base, {}, '2027-02-10', { kmMax: 4 });
  assert.equal(r2.dias.find(d => d.fecha === '2027-02-16').km, 8);
  // fuerza saltada el 2026-12-26 no aterriza 27/28/29/30 (proteccion firma 29)
  const conFuerza = base.map(d => d.fecha === '2026-12-26' ? { ...d, sesion: d.sesion + ' + fuerza A' } : d);
  const r3 = App.replan.reorganizar(conFuerza, { '2026-12-26': 1 }, '2026-12-25', {});
  const destino = r3.cambios.find(c => /Pasa aquí la fuerza/.test(c.texto));
  assert.ok(!destino || !['2026-12-27','2026-12-28','2026-12-29','2026-12-30'].includes(destino.fecha),
    'fuerza destino ' + (destino && destino.fecha));
});

ok('semaforo informacion: verde/amarillo tal cual, rojo solo medico', () => {
  const dia = App.plan.PLANES.estructurado.dias.find(d => d.fecha === '2026-12-29');
  const manana = App.plan.PLANES.estructurado.dias.find(d => d.fecha === '2026-12-30');
  for (const c of ['verde', 'amarillo']) {
    const g = App.hoy._test.guiaSemaforo(c, dia, manana);
    assert.match(g.titulo, /tal cual/);
    assert.ok(!/versión [BC]|recorta a|moverla 48/.test(g.items.join(' ')));
  }
  const g = App.hoy._test.guiaSemaforo('rojo', dia, manana);
  assert.match(g.items.join(' '), /cancelada médica.*no se mueve/);
});

ok('tarjeta manana siempre: fecha/tipo/sesion/lock/fuerza', () => {
  const m = App.plan.PLANES.estructurado.dias.find(d => d.fecha === '2026-12-29');
  const html = App.hoy._test.mananaHtml({ manana: m });
  assert.match(html, /Mañana/); assert.match(html, /calidad bloqueada/);
  assert.match(html, /fuerza A PM consolidada/); // v0.64.0 regla 48h enmendada: consolidada mismo día sí, intensidad en días separados no assert.match(html, /Obligatoria tal cual/);
});

ok('export feed: bloqueada templada, uid estable, sin negociable, tz', () => {
  const { json, ics } = construirFeed(P);
  const bloq = json.dias.filter(d => d.bloqueada);
  assert.deepEqual(bloq.map(d => d.fecha), ESPERADAS);
  for (const e of bloq) {
    assert.equal(e.uid, 'calidad-bloqueada-' + e.calidadId + '@strava-analyzer');
    assert.ok(!/\b(verde|amarillo|rojo|semáforo)\b|versión\s+[ABC]\b/i.test(e.sesion + ' ' + e.recordatorio), e.fecha);
    assert.ok(ics.includes('UID:' + e.uid), e.fecha);
  }
  assert.equal(bloq[0].timezone, 'America/New_York');
  assert.equal(bloq[2].timezone, 'America/Guatemala');
  assert.match(ics, /X-BLOQUEADA:TRUE/);
});

console.log(n + ' tests OK');
