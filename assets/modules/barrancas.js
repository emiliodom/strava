/* barrancas.js — Pestaña «Barrancas» de la Guía de resistencia (módulo 31): preparación específica para el Reto Las Barrancas
   (San Juan Ostuncalco, 16 ene 2027 · 55 km gravel de montaña + asfalto · 2.250 m D+, subida principal de 1.440 m y segmento
   Las Barrancas de 10,56 km al 12,8 % de media). */
(function (global) {
  'use strict';
  var App = global.App, U = App.ui, F = App.fmt, DT = App.date, esc = App.esc;

  function cards(arr, fn) { return "<div class='gcards'>" + arr.map(fn).join('') + '</div>'; }

  function render() {
    var hoy = DT.iso(new Date());
    var dias = Math.max(0, DT.diffDays(DT.d(hoy), DT.d('2027-01-16')));
    var cita = App.guiaRefs ? App.guiaRefs.cita : function () { return ''; };

    return U.modhead('31', 'Reto Las Barrancas · 16 de enero', 'Objetivo principal: San Juan Ostuncalco (55 km · 2.250 m D+, salida 6:00 a.m.). Perfil en V con una subida brutal de 1.440 m (10,56 km al 12,8 % de media).') +

      U.coach('El perfil real: por qué engaña esta carrera',
        '<p><b>No son subidas repartidas: es un perfil en V con clima extremo en dos sentidos.</b> Sales a las <b>6:00 a.m.</b> en San Juan Ostuncalco (<b>2.500 msnm</b> en cabecera; territorio de <b>1.800 a 3.200 msnm</b>) con <b>2–3 °C</b> de mínima promedio. Los primeros ~26 km son bajada al fondo del cañón con viento frío de madrugada (sensación bajo cero): el kit térmico que estás probando en Charlotte es justo el de esta salida.</p>' +
        '<p>Desde el km 27 empieza la vuelta arriba: <b>1.440 m de subida continua</b>, cuyo corazón es el segmento <b>Las Barrancas (10,56 km al 12,8 % de media)</b> —más de 2 horas a ~5 km/h— mientras la temperatura sube hacia <b>16–17 °C</b> y regresas a 2.500+ msnm, donde la altura recorta ~10–12 % la potencia aeróbica. Referencia real 2026: 54,95 km en <b>5 h 08 en movimiento (7 h 15 en total)</b>.</p>') +

      U.kpis([
        U.kpi('Faltan', dias === 0 ? 'Hoy' : dias + ' días', 'sábado 16 ene · 6:00 a.m.'),
        U.kpi('Altura y clima', '2.500 m · 2–17 °C', 'rango 1.800–3.200 msnm'),
        U.kpi('Distancia / D+', '55 km · 2.250 m', 'subida mayor: 1.440 m'),
        U.kpi('El muro', '10,6 km · 12,8 %', '≈2 h+ a 5 km/h · 5–7 h total')
      ]) +

      U.acc('1. Cómo entrenar 2.250 m D+ desde Charlotte (7 semanas con frío)', cards([
        ['Torque duro en bici (mediodía)', 'En las salidas de sábado al mediodía (3 × 8 min), haz 4 min a cadencia baja sentado (50–60 rpm, desarrollo duro) + 4 min a 85 rpm. En un muro del 12,8 % vas a pasar más de 2 horas empujando con fuerza baja-cadencia.', 'Fuerza de muro'],
        ['Trail de subida en Crowders', 'En los sábados de montaña, sube las pendientes más empinadas caminando rápido con zancada corta (sin forzar el lumbar) y baja con pasos cortos. Si una rampa de Las Barrancas supera el 15–18 % suelto, caminar rápido empujando la bici es más eficiente que quemarte.', 'Hike-a-bike'],
        ['Fuerza de pierna (Rutina K)', '1–2 veces por semana: sentadilla búlgara, puente a una pierna y elevación de talones. Construyen la fuerza unilateral para rampas del 12–18 % sin necesitar gimnasio' + cita('bickel') + '.', 'Pierna sin pesas'],
        ['Blindaje lumbar (Rutina P)', '12 min lun/mié/vie (gato-camello, bird-dog, dead bug, plancha lateral). Más de 2 horas seguidas sentado al 12,8 % rompen la espalda antes que las piernas si el core cede (como pasó en Colomba).', 'Cero dolor lumbar']
      ], function (x) { return "<article class='gcard'><h5>" + esc(x[0]) + "</h5><span class='ver'>" + esc(x[2]) + '</span><p>' + x[1] + '</p></article>'; }), true) +

      U.acc('2. Táctica de carrera: bajada fría + muro de 10,6 km al 12,8 %', U.coach('Cómo sobrevivir y rendir en las dos mitades',
        '<ul>' +
        '<li><b>Primera mitad (km 0–27, bajada desde las 6:00 a.m.):</b> sal con cortavientos/chaleco y guantes largos; quítatelos al llegar al fondo del cañón (lleva bolsa o bolsillo). <b>Come y bebe en la bajada</b> aunque no tengas sed: si llegas al km 27 con déficit, el muro te vacía a mitad.</li>' +
        '<li><b>El muro (Las Barrancas, 10,56 km al 12,8 %):</b> entra en <b>Z2 alta</b>, nunca en Z3–Z4 en los primeros 20 min. A 2.000–2.500 m el aire tiene menos oxígeno: guía el esfuerzo por sensación y pulso, no por velocidad.</li>' +
        '<li><b>Cadencia y cuándo bajarte a empujar:</b> busca la relación más suave posible (piñón 50–52 en MTB o 36–42+ con plato pequeño). Si la rueda patina en grava suelta o el pulso pasa del 90 %, bájate y empuja a paso firme: ahorras piernas y espalda.</li>' +
        '<li><b>Nutrición para 5–7 h:</b> <b>60–90 g de carbohidrato por hora</b> + <b>500–750 ml/h con sodio</b> desde el minuto 20' + cita('jeukendrup') + ' (≈350–450 g totales). Lleva comida real además de geles para no saturar el estómago tras la hora 3.</li>' +
        '</ul>')) +

      U.acc('3. Bajada inicial y tramos de grava/asfalto', cards([
        ['Frenos y manos al 100 %', 'La bajada larga de madrugada (km 0–27) y las rampas de regreso castigan las pastillas. Un dedo en la leva, talones abajo y codos sueltos para no cargar antebrazos antes de la subida.', 'Control'],
        ['Gravel ↔ asfalto', 'Frena SIEMPRE antes de entrar a la curva sobre asfalto o terreno firme; nunca inclinado sobre grava suelta. Presión media de cubierta para no rebotar en piedra ni flanear en asfalto.', 'Cero caídas'],
        ['Relación de cambios', 'Revisa que el cambio suba limpio al piñón más grande sin rozar. Un cambio desajustado en un 12,8 % sostenido te obliga a atrancarte o pararte.', 'Mecánica'],
        ['Capas desmontables (2→17 °C)', '6:00 a.m. a 2.500 msnm son 2–3 °C y en la bajada la sensación cae bajo cero: usa la ropa térmica de Charlotte (guantes largos, cortavientos, manguitos, cuello). Al mediodía subiendo el cañón llegas a 16–17 °C: todo debe caber en el maillot o bolsa de sillín.', 'Termorregulación']
      ], function (x) { return "<article class='gcard'><h5>" + esc(x[0]) + "</h5><span class='ver'>" + esc(x[2]) + '</span><p>' + x[1] + '</p></article>'; }), true) +

      U.acc('4. Puente Charlotte → San Juan Ostuncalco (13–16 ene)', U.coach('Del frío al calor y la altura en 72 horas',
        '<ul>' +
        '<li><b>Martes 13 ene (llegada 22:00):</b> vuelo + milla de la racha; hidratación con electrolitos y dormir.</li>' +
        '<li><b>Miércoles 14 ene:</b> 4 km suaves + 45 min bici Z1–Z2 para soltar el viaje y empezar a reaclimatar al calor (sin forzar).</li>' +
        '<li><b>Viernes 15 ene (víspera):</b> 35 min bici suave con 3 × 1 min alegre + 2 km + 4 rectas. <b>Checklist:</b> pastillas de freno, piñón grande ajustado, cubiertas/sellador, cortavientos/manguitos y 350–450 g de carbohidrato empacados.</li>' +
        '<li><b>Sábado 16 ene (Reto Las Barrancas):</b> 5–10 min de movilidad antes de las 6:00 a.m., comida constante desde la bajada inicial y milla de la racha + prevención lumbar 12 min al terminar.</li>' +
        '</ul>'));
  }

  App.mods.push({ id: 'barrancas', nom: 'Reto Las Barrancas', tab: 'Barrancas', icono: 'M3 20l7-12 4 6 3-4 4 10H3z', render: render });
})(this);
