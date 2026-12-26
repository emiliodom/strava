#!/usr/bin/env node
/* plan-feed.mjs — genera plan.json + plan.ics desde assets/plan.js + ajuste.js
   en un sandbox vm (sin DOM, sin red). La calidad bloqueada sale SOLO del registro
   canónico (App.plan.CALIDAD_BLOQUEADA) con texto templado y UID estable; una
   aserción aborta si el texto bloqueado contiene lenguaje negociable.
   No envía correo ni crea eventos: eso es el cron de entrega, aparte. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..');

export function cargarPlan(raiz = RAIZ) {
  const ctx = { console, Intl, Date };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ['assets/core.js', 'assets/plan.js', 'assets/ajuste.js']) {
    vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx, { filename: f });
  }
  return ctx.App.plan;
}

const TZ_POR_FASE = { utah: 'America/Denver', charlotte: 'America/New_York', colegio: 'America/Guatemala', verano: 'America/Guatemala', invierno: 'America/Guatemala' };
const NEGOCIABLE = /\b(verde|amarillo|rojo|semáforo|semaforo)\b|versión\s+[ABC]\b|opcional|a elegir|si te apetece|descanso total|salida suave|soft exit/i;

function pad(n) { return (n < 10 ? '0' : '') + n; }
function horaLocal(d, P) {
  const m = /\bAM\s*(\d{1,2}):(\d{2})/.exec(d.sesion || '');
  if (m && +m[1] >= 4 && +m[1] <= 12) return pad(+m[1]) + ':' + m[2];
  try {
    const H = P.horarioDe(d.fecha, d);
    const b = (H.bloques || []).filter(x => x.t === 'sesion')[0];
    if (b) return pad(Math.floor(b.h0)) + ':' + pad(Math.round((b.h0 % 1) * 60));
  } catch { /* horario opcional */ }
  return P.faseDe(d.fecha) === 'charlotte' ? '06:00' : '05:00';
}
function desfaseMin(tz, fecha) {
  const t = new Date(fecha + 'T18:00:00Z');
  const loc = new Date(t.toLocaleString('en-US', { timeZone: tz }));
  const utc = new Date(t.toLocaleString('en-US', { timeZone: 'UTC' }));
  return Math.round((loc - utc) / 6e4);
}
function aUtc(fecha, hhmm, tz) {
  const [h, m] = hhmm.split(':').map(Number);
  const base = Date.parse(fecha + 'T' + pad(h) + ':' + pad(m) + ':00Z');
  return new Date(base - desfaseMin(tz, fecha) * 6e4);
}
function icsFechaUtc(d) { return d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; }
function escIcs(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function plegar(linea) {
  const out = []; let cur = '', n = 0;
  for (const c of linea) {
    const o = Buffer.byteLength(c, 'utf8');
    if (n + o > 73) { out.push(cur); cur = ''; n = 0; }
    cur += c; n += o;
  }
  out.push(cur);
  return out.join('\r\n ');
}

export function construirFeed(P, { desde = '2026-12-21', hasta = null } = {}) {
  const reg = P.CALIDAD_BLOQUEADA;
  if (!reg) throw new Error('Falta el registro CALIDAD_BLOQUEADA');
  const dias = P.PLANES.estructurado.dias.filter(d => d.fecha >= desde && (!hasta || d.fecha <= hasta));
  const entradas = dias.map(d => {
    const r = d.bloqueada ? reg.dias[d.fecha] : null;
    if (d.bloqueada && !r) throw new Error('Día bloqueado fuera del registro: ' + d.fecha);
    const tz = TZ_POR_FASE[P.faseDe(d.fecha)] || 'America/Guatemala';
    const inicio = horaLocal(d, P);
    const fz = (d.fuerzaPM && [null,'A']) || (d.fuerzaB && [null,'B']) || /fuerza ([ABCGUKO])/i.exec(d.sesion || '');
    const e = {
      fecha: d.fecha,
      tipo: d.tipo,
      tipoDia: d.tipoDia || (r ? 'entrenamiento' : null),
      sesion: r ? r.sesion : d.sesion,
      recordatorio: r ? r.recordatorio : (d.recordatorio || null),
      km: d.km || 0,
      minBici: d.minBici || 0,
      fuerza: fz ? fz[1].toUpperCase() : null,
      fuerzaPM: d.fuerzaPM || null,
      fuerzaB: d.fuerzaB || null,
      horasSemana: d.horasSemana || null,
      protagonista: d.protagonista || null,
      desnivelSemana: d.desnivelSemana || null,
      distribucion: d.distribucion || null,
      bloqueada: !!r,
      calidadId: r ? r.id : null,
      dosis: r ? r.dosis : null,
      techo: r ? r.techo : null,
      proteccionHoras: r ? r.proteccionHoras : null,
      uid: r ? r.uid : 'plan-' + d.fecha + '@strava-analyzer',
      timezone: tz,
      inicioLocal: inicio,
    };
    if (r && NEGOCIABLE.test(e.sesion + ' ' + e.recordatorio)) {
      throw new Error('Texto bloqueado negociable en ' + d.fecha + ': ' + e.sesion);
    }
    return e;
  });
  // En la ventana, la calidad generada debe ser exactamente el registro.
  const qVentana = entradas.filter(e => e.fecha >= reg.desde && e.fecha <= reg.hasta && /^(Q|H|S|T|F|V)$/.test(e.tipo)).map(e => e.fecha);
  const qRegistro = Object.keys(reg.dias).filter(f => f >= desde && f <= reg.hasta).sort();   // robusto con --desde rodante
  if (JSON.stringify(qVentana) !== JSON.stringify(qRegistro)) {
    throw new Error('Calidad en ventana != registro: ' + qVentana.join(',') + ' vs ' + qRegistro.join(','));
  }
  const json = {
    version: 1,
    fuente: 'assets/plan.js + assets/ajuste.js (registro CALIDAD_BLOQUEADA)',
    plan: 'estructurado',   // feed canónico: el selector sólo cambia volumen flexible; saltos/médica no viajan en el feed (pendientes)
    ventanaBloqueada: { desde: reg.desde, hasta: reg.hasta },
    dias: entradas,
  };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//strava-analyzer//plan-feed//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Plan Emilio'];
  for (const e of entradas) {
    const ini = aUtc(e.fecha, e.inicioLocal, e.timezone);
    const durMin = Math.max(30, Math.round((e.km || 0) * 7 + (e.minBici || 0) + 20));
    const fin = new Date(ini.getTime() + durMin * 6e4);
    const titulo = e.bloqueada ? e.sesion.split(' · ').slice(0, 2).join(' · ') : e.sesion;
    L.push('BEGIN:VEVENT',
      'UID:' + e.uid,
      'DTSTAMP:20261225T000000Z',   // subir con cada release junto a SEQUENCE
      'SEQUENCE:2',
      'DTSTART:' + icsFechaUtc(ini),
      'DTEND:' + icsFechaUtc(fin),
      'SUMMARY:' + escIcs(titulo),
      'DESCRIPTION:' + escIcs([e.sesion, e.fuerzaPM ? 'PM fuerza A consolidada tras la sesión.' : e.fuerzaB ? 'Fuerza B corta.' : null, e.horasSemana ? 'Semana ' + e.horasSemana + ' h · protagonista ' + e.protagonista + '.' : null, e.recordatorio].filter(Boolean).join(' ')),
      'CATEGORIES:' + escIcs(e.bloqueada ? 'Calidad bloqueada' : (e.tipoDia || e.tipo)),
      'X-TIMEZONE:' + e.timezone,
      'X-BLOQUEADA:' + (e.bloqueada ? 'TRUE' : 'FALSE'),
      'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return { json, ics: L.map(plegar).join('\r\n') + '\r\n' };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k, def) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : def; };
  const outDir = path.resolve(opt('--out-dir', RAIZ));
  const { json, ics } = construirFeed(cargarPlan(), { desde: opt('--desde', '2026-12-21'), hasta: opt('--hasta', null) });
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'plan.json'), JSON.stringify(json, null, 1) + '\n');
  fs.writeFileSync(path.join(outDir, 'plan.ics'), ics);
  const bloq = json.dias.filter(d => d.bloqueada).length;
  console.log('plan-feed: ' + json.dias.length + ' días, ' + bloq + ' bloqueadas -> ' + outDir);
}
