// Fixtures sintéticos (mocks): nunca tocan datos reales. Ejecutar: node tests/coaching-dia.test.mjs
import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
const root = new URL('..', import.meta.url).pathname;
let PLAN = {};
const sandbox = { console };
sandbox.globalThis = sandbox; sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(root+'assets/core.js','utf8'), sandbox);
const App = sandbox.App;
App.data = { pref:(k,d)=>d, setPref:()=>{} };
App.plan = { TIPOS:{R:{nom:'Recuperación'},E:{nom:'Fácil'},Q:{nom:'Calidad'},L:{nom:'Largo'},B:{nom:'Bici'},F:{nom:'Fuerza'}}, RUTINAS:{K:{min:25}} };
App.calExport = { dias:()=>Object.entries(PLAN).map(([fecha,v])=>({fecha,...v})) };
App.hoy = { semaforoDe:()=>null };
vm.runInContext(fs.readFileSync(root+'assets/coaching.js','utf8'), sandbox);
const T = App.coaching._test;
const F = { disponible:true, lim:{l1:140,l2:160} };
let id=0;
const A=(o)=>({id:++id,fechaISO:'2026-12-18',grupo:'running',deporte:'Run',nombre:'Run',km:5,min:35,elapsed:35,paceSpk:420,hr:130,hrMax:145,cad:84,elev:20,re:10,hora:8,splits:null,ms:null,maxMs:null,watts:null,...o});
const walk=(o)=>A({grupo:'otros',deporte:'Walk',nombre:'Walk',km:2,min:30,elapsed:30,paceSpk:null,hr:100,cad:null,re:3,ms:1.1,...o});
const bike=(o)=>A({grupo:'ruta',deporte:'Ride',nombre:'Ride',km:30,min:70,elapsed:75,paceSpk:null,hr:135,cad:null,re:30,ms:7,maxMs:12,watts:150,...o});
const fuerza=(o)=>A({grupo:'fuerza',deporte:'WeightTraining',nombre:'Fuerza',km:0,min:25,elapsed:25,paceSpk:null,hr:105,cad:null,re:5,...o});
function run(acts, plan){ PLAN = plan?{'2026-12-18':plan}:{}; vm.runInContext(fs.readFileSync(root+'assets/coaching.js','utf8'), sandbox); const Tx=App.coaching._test; const D={acts}; return acts.map(a=>Tx.analizar(a,D,F)); }
let n=0; const ok=(name,fn)=>{fn();n++;console.log('ok',name);};

// 1. Dec 18 real (resumen): racha fría + lunch walk + afternoon walk, plan viaje R 1,6 (2-3 km)
ok('dec18 tres actividades',()=>{
  const acts=[A({nombre:'Day 347/365',km:2.33,min:15.2,elapsed:17.3,paceSpk:391,hr:null,hrMax:null,cad:null,re:null,hora:8.9,splits:[[423,null,0],[471,null,0]]}),
    walk({nombre:'Lunch Walk',km:0.57,min:8.4,elapsed:18.8,hr:104,re:1,hora:11.8,ms:1.13}),
    walk({nombre:'Afternoon Walk',km:2.35,min:64.7,elapsed:64.7,hr:97,re:10,hora:17.05,ms:0.61})];
  const r=run(acts,{tipo:'R',km:1.6,minBici:0,sesion:'Viaje · milla mínima o 2–3 km muy suaves'});
  assert.equal(new Set(r.map(x=>x.veredicto)).size,1,'mismo veredicto de día');
  assert.match(r[0].veredicto,/bien compuesto/);
  assert.equal(r[0].ctx.rol,'principal'); assert.equal(r[1].ctx.rol,'desplazamiento'); assert.equal(r[2].ctx.rol,'desplazamiento');
  assert.ok(!r.some(x=>x.mal.join(' ').includes('más volumen del escrito')),'sin exceso falso por rango 2-3');
  assert.match(r[2].bien.join(' '),/desplazamiento/);
  assert.match(r[0].bien.join(' '),/Día completo \(3 actividades\)/);
  const est=App.coaching._test.estricta(acts[2],r[2]); assert.ok(est.km<3,'estricta caminata no es plan de carrera');
});
// 2. una sola actividad: comportamiento clásico
ok('una actividad',()=>{const r=run([A({})],{tipo:'E',km:5,minBici:0,sesion:'Fácil 5 km'});assert.equal(r[0].ctx.resumen,null);assert.match(r[0].veredicto,/escrita|limpia|sólida/);});
// 3. run + walk suave: walk no deuda
ok('run+walk',()=>{const r=run([A({}),walk({hora:18})],{tipo:'E',km:5,minBici:0,sesion:'Fácil'});assert.ok(!r[1].deuda.length);assert.match(r[0].veredicto,/bien compuesto/);});
// 4. bici dura antes de calidad
ok('bici dura antes calidad',()=>{const r=run([bike({hora:6,hr:165,re:80,min:90}),A({hora:17,km:8,min:48,paceSpk:360,hr:150,re:60})],{tipo:'Q',km:8,minBici:0,sesion:'3 × 6 min a 5:15–5:25/km techo 5:20'});assert.equal(r[0].ctx.rol,'carga');assert.match(r[0].mal.join(' ')+r[1].mal.join(' '),/orden|frescas/);assert.ok(r[0].deuda.length||r[1].deuda.length);});
// 5. bici suave apoyo
ok('bici suave',()=>{const r=run([A({}),bike({hora:17,min:40,hr:120,re:12,km:15})],{tipo:'E',km:5,minBici:0,sesion:'Fácil'});assert.equal(r[1].ctx.rol,'apoyo');});
// 6. doble carrera: suma volumen una vez
ok('doble carrera exceso',()=>{const r=run([A({km:5}),A({km:5,hora:18})],{tipo:'E',km:5,minBici:0,sesion:'Fácil 5'});assert.equal(r.filter(x=>x.mal.join(' ').includes('más volumen del escrito')).length,1);assert.ok(['principal','parte'].includes(r[1].ctx.rol));});
// 7. fuerza componente del plan
ok('fuerza componente',()=>{const r=run([A({}),fuerza({hora:18})],{tipo:'E',km:5,minBici:0,sesion:'Fácil + fuerza K'});assert.equal(r[1].ctx.rol,'componente');});
// 8. fuerza antes calidad <6h
ok('fuerza antes calidad',()=>{const r=run([fuerza({hora:12,min:40}),A({hora:17,km:8,min:48,paceSpk:360,hr:150})],{tipo:'Q',km:8,minBici:0,sesion:'3 × 6 min a 5:15–5:25/km'});assert.match(r.flatMap(x=>x.mal).join(' '),/Fuerza a menos de 6 h|orden/);});
// 9. solo caminata cubre racha
ok('walk only racha',()=>{const r=run([walk({km:2})],{tipo:'R',km:1.6,minBici:0,sesion:'Milla'});assert.match(r[0].bien.join(' '),/racha/);});
// 10. solo bici día bici
ok('bike only',()=>{const r=run([bike({})],{tipo:'B',km:1.6,minBici:60,sesion:'Bici Z2'});assert.equal(r[0].ctx.rol,'principal');});
// 11. calidad + caminata descarga
ok('calidad+walk',()=>{const r=run([A({km:8,min:48,paceSpk:360,hr:150}),walk({hora:19})],{tipo:'Q',km:8,minBici:0,sesion:'3 × 6 min a 5:15–5:25/km'});assert.match(r[1].bien.join(' '),/descarga|apoyo/);assert.ok(!r[1].deuda.length);});
// 12. sin FC no inventa
ok('sin FC',()=>{const r=run([A({hr:null,hrMax:null,re:null}),walk({hr:null})],{tipo:'E',km:5,minBici:0,sesion:'Fácil'});assert.match(r[0].mejorar.join(' '),/Sin FC/);assert.ok(!/lpm/.test(r[0].bien.join(' ')));});
// 13. plan no hecho, solo walk en día calidad
ok('sin principal',()=>{const r=run([walk({}),walk({hora:18})],{tipo:'Q',km:8,minBici:0,sesion:'Calidad'});assert.match(r[0].veredicto,/sin la sesión principal/);});
// 14. exceso run con walk no culpa walk
ok('exceso no culpa walk',()=>{const r=run([A({km:10,min:65}),walk({hora:19})],{tipo:'E',km:5,minBici:0,sesion:'Fácil 5'});assert.match(r[0].mal.join(' '),/volumen/);assert.ok(!r[1].mal.join(' ').includes('volumen'));});
console.log(n+' tests OK');
// extra: render + anomalía no contamina
ok('render dia completo',()=>{const acts=[A({}),walk({hora:18})];PLAN={'2026-12-18':{tipo:'E',km:5,minBici:0,sesion:'Fácil'}};vm.runInContext(fs.readFileSync(root+'assets/coaching.js','utf8'),sandbox);const html=App.coaching.seccion(acts[1],{acts},F);assert.match(html,/Historia/);assert.match(html,/Lectura/);assert.match(html,/Precio/);assert.match(html,/Siguiente ruta/);assert.ok(!html.includes('coach-l'),'sin bullets');assert.ok(!/Lo que salió bien/.test(html));});
ok('anomalia excluida del dia',()=>{const r=run([A({}),A({anomalia:'GPS roto',km:99,hora:18})],{tipo:'E',km:5,minBici:0,sesion:'Fácil'});assert.equal(r[0].ctx.acts.length,1);assert.match(r[1].veredicto,/inconsistentes/);});
console.log('extra OK');

// relato humano v0.61: aventura Dec20-like, ciencia sin etiquetas falsas
ok('relato aventura sin robot',()=>{
  const acts=[bike({grupo:'mtb',nombre:'Oval Lodestone canal',km:51.4,min:281,elapsed:437,hr:122,elev:590,watts:88,re:127,hora:7,maxMs:16}),
    A({nombre:'Day 349/365',km:2.2,min:14,elapsed:15,paceSpk:382,hr:null,hrMax:null,re:null,hora:9.2})];
  PLAN={'2026-12-18':{tipo:'B',km:2.5,minBici:240,sesion:'AVENTURA UTAH tempo reemplazado Lodestone XC'}};
  vm.runInContext(fs.readFileSync(root+'assets/coaching.js','utf8'),sandbox);
  const an=App.coaching._test.analizar(acts[0],{acts},F);
  const r=App.coaching._test.narrar(acts[0],an);
  const todo=Object.values(r).join(' ');
  // aventura genérica: sin narrativa dura del 20 dic (canal/firma 29) fuera de esa fecha
  assert.match(todo,/aventura en el plan/); // v0.64.0 intención no afirmada
  assert.ok(!/firma del 29|canal o el regreso|pared mental/.test(todo),'sin narrativa Dec20 fuera de Dec20');
  assert.ok(!/prefieres la versión B/.test(todo),'sin negociacion B');
  assert.ok(!/Z1|Dosis de bici cumplida|estímulo también|60 g\/h de carbohidrato desde/.test(todo),'sin afirmaciones robóticas');
  const html=App.coaching.seccion(acts[0],{acts},F);
  assert.ok(!html.includes('coach-l')); assert.match(html,/data-coach-sec="historia"/);
});
ok('relato sin FC no inventa',()=>{
  const acts=[A({hr:null,hrMax:null,re:null})]; const r0=run(acts,{tipo:'E',km:5,minBici:0,sesion:'Fácil'});
  const r=App.coaching._test.narrar(acts[0],r0[0]); assert.match(Object.values(r).join(' '),/Sin FC|no se inventa pulso/);
});
console.log('relato OK');

ok('audio contenedores Dec20',()=>{
  const acts=[bike({grupo:'mtb',fechaISO:'2026-12-20',km:51.4,min:281,elapsed:437,hr:122,elev:590})];
  PLAN={'2026-12-20':{tipo:'B',km:2.5,minBici:240,sesion:'AVENTURA UTAH Lodestone'}};
  vm.runInContext(fs.readFileSync(root+'assets/coaching.js','utf8'),sandbox);
  const an=App.coaching._test.analizar(acts[0],{acts},F);
  assert.equal(App.coaching._test.audioPara(acts[0],an,'historia').martin,'martin-historia');
  const html=App.coaching.seccion(acts[0],{acts},F);
  assert.match(html,/data-coach-sec-play="historia"/); assert.match(html,/data-coach-sec-play="siguiente"/);
});
console.log('audio OK');
