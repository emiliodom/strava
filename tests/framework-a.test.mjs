// Mocks Framework A + calidad bloqueada v0.63.0. Ejecutar: node tests/framework-a.test.mjs
import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
const root = new URL('..', import.meta.url).pathname;
const sandbox = { console }; sandbox.globalThis = sandbox; sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(root+'assets/core.js','utf8'), sandbox);
const App = sandbox.App;
App.data = { pref:(k,d)=>d, setPref:()=>{} };
App.plan = { TIPOS:{R:{nom:'Recuperación'},E:{nom:'Fácil'},Q:{nom:'Calidad'},B:{nom:'Bici'}}, RUTINAS:{K:{min:25}} };
App.calExport = { dias:()=>[{fecha:'2026-12-20',tipo:'B',km:2.5,minBici:240,sesion:'AVENTURA UTAH tempo reemplazado'}] };
App.hoy = { semaforoDe:()=>null };
vm.runInContext(fs.readFileSync(root+'assets/coaching.js','utf8'), sandbox);
const T = App.coaching._test; let n=0; const ok=(name,fn)=>{fn();n++;console.log('ok',name);};

ok('tipo dia aventura/mantenimiento/entrenamiento',()=>{
  assert.equal(T.tipoDiaMarco({tipo:'B',sesion:'AVENTURA Lodestone'}),'aventura');
  assert.equal(T.tipoDiaMarco({tipo:'R',sesion:'suelo racha'}),'mantenimiento');
  assert.equal(T.tipoDiaMarco({tipo:'Q',sesion:'3x6'}),'entrenamiento');
  assert.equal(T.tipoDiaMarco({tipo:'Q',sesion:'3x6',bloqueada:1,tipoDia:'entrenamiento'},'aventura'),'entrenamiento'); // aventura no reetiqueta bloqueada
});
ok('precios fichas',()=>{
  assert.equal(T.precioReto('firma','verde','atacar').fichas,1);
  assert.equal(T.precioReto('aventuraMedia','verde','explorar').fichas,0.5);
  assert.equal(T.precioReto('fuerzaPesada','verde','ejecutar').fichas,0); // v0.64.0: fuerza programada consolidada no gasta ficha (antes 0,5); la complicación extra sí
  assert.equal(T.precioReto('facil','verde','proteger').fichas,0);
});
ok('amarillo/verde: firma obligatoria tal cual, sin recorte ni extra',()=>{
  for(const c of ['verde','amarillo']){ const p=T.precioReto('firma',c,'atacar');
    assert.equal(p.permitido,true); assert.equal(p.bloqueada,true); assert.equal(p.estado,'obligatoria');
    assert.match(p.motivo,/no la recorta, no la mueve/); }
});
ok('bandera medica estrecha cancela sin reprogramar',()=>{
  for(const b of [['dolor-zancada'],['fiebre'],['mareo'],['dolor-pecho']]){
    const p=T.precioReto('firma','verde','atacar',b);
    assert.equal(p.permitido,false); assert.equal(p.estado,'cancelada-medica');
    assert.match(p.motivo,/no se reprograma/);
  }
  assert.equal(T.precioReto('firma','rojo','atacar').estado,'obligatoria'); // v0.64.0: rojo sin bandera médica no cancela, el semáforo informa
  // fatiga/sueno/agujetas NO cancelan ni recortan la bloqueada
  for(const b of ['calidad-apagada-2x','sueno-roto-2-noches','agujetas-48h','presupuesto-negativo-2-semanas'])
    assert.equal(T.precioReto('firma','amarillo','ejecutar',[b]).estado,'obligatoria');
});
ok('presupuesto semana sobregasto permitido priced',()=>{
  assert.equal(T.presupuestoSemana([1,1,0.5]).saldo,0.5);
  const over=T.presupuestoSemana([1,1,1,1]); assert.equal(over.saldo,-1);
  assert.match(over.veredicto,/Sobregasto flexible.*menos aventura\/extras futuros/);
});
ok('firma repetible vs apagada vs techo',()=>{
  assert.equal(T.firmaRepetible([325,323,322]).estado,'repetible');
  assert.equal(T.firmaRepetible([320,322,328]).estado,'apagada');
  assert.equal(T.firmaRepetible([315,316,317]).estado,'sobregasto');
  assert.equal(T.firmaRepetible([]).estado,'sin-datos');
  assert.match(T.firmaRepetible([325,323]).motivo,/verde no compra rep extra/);
});
ok('versiones A/B/C aventura y mantenimiento',()=>{
  assert.match(T.versionesDia({tipo:'B',sesion:'AVENTURA'}).A,/sin drops/);
  assert.match(T.versionesDia({tipo:'R',sesion:'racha'}).A,/1,6–2,5/);
});
ok('dec20 aventura no deuda en analisis',()=>{
  const acts=[
    {id:1,fechaISO:'2026-12-20',grupo:'running',deporte:'Run',nombre:'Day 349/365',km:2.17,min:14.3,elapsed:15,paceSpk:396,hr:null,hrMax:null,cad:null,elev:18,re:null,hora:9.2,splits:null,ms:null,maxMs:null,watts:null},
    {id:2,fechaISO:'2026-12-20',grupo:'mtb',deporte:'Ride',nombre:'Oval Lodestone Canal',km:51.45,min:280,elapsed:436,paceSpk:null,hr:122,hrMax:153,cad:null,elev:590,re:127,hora:8,ms:3,maxMs:16,watts:88}
  ];
  const r=acts.map(a=>T.analizar(a,{acts},{disponible:true,lim:{l1:140,l2:160}}));
  assert.equal(r[1].marco.tipoDia,'aventura');
  assert.match(r[1].bien.join(' '),/aventura en el plan/); // v0.64.0: la intención no se afirma sin input
  assert.ok(!/deuda de carga/.test(JSON.stringify(r)),'sin vocabulario deuda visible');
});
ok('sin lactato inventado',()=>{
  assert.match(T.firmaRepetible([325]).motivo,/ni lactato/);
});
console.log(n+' tests OK');
ok('metas orden y escalones sin salto imposible',()=>{
  assert.deepEqual(T.METAS.correr,['resistencia','trail Retalhuleu','velocidad']);
  assert.equal(T.escalonCentury(50,'verde').km,60);
  assert.equal(T.escalonCentury(70,'verde').km,85);
  assert.equal(T.escalonCentury(50,'rojo').km,50);
  assert.match(T.escalonTecnico(1).regla,/Sin drops ni saltos/);
});
ok('suelo calidad: aventura no sustituye firma/largo',()=>{
  assert.equal(T.sueloCalidad([{reto:'aventuraGrande'},{reto:'largo'}]).cumple,false);
  assert.equal(T.sueloCalidad([{reto:'firma'},{reto:'largo'},{reto:'aventuraMedia'}]).cumple,true);
  assert.equal(T.precioDesplazarCalidad().permitido,false);
  assert.equal(T.precioDesplazarCalidad().fichas,null);
});
ok('sin version negociable en dia bloqueado',()=>{
  const v=T.versionesDia({tipo:'Q',sesion:'FIRMA',bloqueada:1});
  assert.ok(v.obligatoria && !v.B && !v.C);
  assert.match(v.obligatoria,/sin recorte/);
});
console.log('metas OK');
