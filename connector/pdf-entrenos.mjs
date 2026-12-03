/* pdf-entrenos.mjs — genera un PDF de entrenos por línea de tiempo con Chrome sin interfaz (misma función que el botón de la página).
   Uso: node connector/pdf-entrenos.mjs <alcance> [valor] [--plan=estructurado|intermedio|brutal] [--detalle=resumen|completo] [--futuros] [--salida=ruta.pdf]
     dia      [AAAA-MM-DD]            (por defecto hoy)
     semana   [AAAA-MM-DD]            (cualquier día de la semana; por defecto hoy)
     mes      [AAAA-MM]
     bloque   guatemala|clt1|clt2|clt3|barrancas|colegio
     nivel    estructurado|intermedio|brutal
     objetivo evento:<id> | tema:<id>   (p. ej. evento:barrancas, tema:fondo-pie)
   Sin --salida, escribe en pdf/ (ignorada por git). */
import path from 'node:path';
import fs from 'node:fs';
import { RAIZ } from './strava.mjs';
import { conNavegador } from './navegador.mjs';

const args = process.argv.slice(2);
const pos = args.filter((a) => !a.startsWith('--'));
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
const [alcance, valor] = pos;
if (!['dia', 'semana', 'mes', 'bloque', 'nivel', 'objetivo'].includes(alcance)) {
  console.error('Uso: node connector/pdf-entrenos.mjs <dia|semana|mes|bloque|nivel|objetivo> [valor] [--plan=…] [--detalle=resumen|completo] [--futuros] [--salida=ruta.pdf]');
  process.exit(1);
}
const spec = { alcance, valor, plan: opt.plan, detalle: opt.detalle, soloFuturos: !!opt.futuros };
const nombre = `entrenos-${alcance}${valor ? '-' + String(valor).replace(/[^\w-]+/g, '_') : ''}.pdf`;
const salida = path.resolve(typeof opt.salida === 'string' ? opt.salida : path.join(RAIZ, 'pdf', nombre));
fs.mkdirSync(path.dirname(salida), { recursive: true });

await conNavegador(async (b) => {
  await b.ir('#entrenos', 3500);
  const fallos = await b.evaluar("[...document.querySelectorAll('.err')].map(e => e.innerText).join(' | ')");
  if (fallos) throw new Error('Un módulo no se dibujó: ' + fallos);
  const n = await b.evaluar(`(() => { document.documentElement.setAttribute('data-theme', 'light'); return App.pdfs.preparar(${JSON.stringify(spec)}); })()`);
  if (!n) throw new Error('No hay entrenos para ese alcance y valor.');
  await b.pdf(salida);
  console.log(`✓ ${n} ${n === 1 ? 'día' : 'días'} → ${salida}`);
});
