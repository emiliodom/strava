/* ui.js — piezas de interfaz reutilizables sobre Pico. Devuelven cadenas HTML. */
(function (global) {
  'use strict';
  var App = global.App || (global.App = {}), esc = App.esc;

  function kpi(lbl, val, sub, cls) {
    return "<div class='kpi" + (cls ? ' ' + cls : '') + "'>" +
      "<span class='lbl'>" + esc(lbl) + "</span>" +
      "<span class='val'>" + val + "</span>" +
      (sub ? "<span class='sub'>" + sub + "</span>" : '') + "</div>";
  }
  function kpis(items, cls) {
    return "<div class='kpis" + (cls ? ' ' + cls : '') + "'>" + items.join('') + "</div>";
  }
  function chip(txt, cls) { return "<span class='chip" + (cls ? ' ' + cls : '') + "'>" + esc(txt) + "</span>"; }

  /* Parte un texto corrido en frases para poder escanearlo. Devuelve null si no conviene (HTML de bloque,
     texto corto, menos de 3 frases o etiquetas que se romperían al partir). */
  var ABREV = /^(vs|etc|aprox|núm|pág|ej|Dr|Dra|Sr|Sra)$/i;
  function frases(html) {
    if (typeof html !== 'string' || html.length < 260 || /<(p|ul|ol|li|div|table|br|details|h\d)\b/i.test(html)) return null;
    var partes = html.replace(/([.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡]|<b>)/g, function (m, p, off) {
      var w = /(\w+)$/.exec(html.slice(Math.max(0, off - 6), off));
      return p === '.' && w && ABREV.test(w[1]) ? m : p + '\u0001';
    }).split('\u0001').map(function (s) { return s.trim(); }).filter(Boolean);
    if (partes.length < 3) return null;
    var bien = partes.every(function (s) {
      return (s.match(/<[a-z]+[^>]*>/gi) || []).length === (s.match(/<\/[a-z]+>/gi) || []).length;
    });
    return bien ? partes : null;
  }
  function note(titulo, cuerpo, nivel) {
    var fr = frases(cuerpo);
    if (fr) {
      return "<div class='note est" + (nivel ? ' ' + nivel : '') + "'>" +
        (titulo ? "<p class='note-t'>" + esc(titulo) + "</p>" : '') +
        "<p class='note-lead'>" + fr[0] + "</p><ul class='note-l'>" +
        fr.slice(1).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>';
    }
    return "<div class='note" + (nivel ? ' ' + nivel : '') + "'>" +
      (titulo ? "<p>" + esc(titulo) + "</p>" : '') + "<p>" + cuerpo + "</p></div>";
  }
  function coach(titulo, cuerpo) {
    return "<article class='coach'><header>" + esc(titulo) + "</header>" + cuerpo + "</article>";
  }
  function acc(titulo, cuerpo, abierto) {
    return "<details class='acc'" + (abierto ? ' open' : '') + "><summary>" + esc(titulo) + "</summary>" + cuerpo + "</details>";
  }

  /* Pestañas dentro de un módulo: items = [[clave, etiqueta, html], ...].
     La pestaña elegida se recuerda por id; al imprimir salen todos los paneles con su título. */
  function tabs(id, items) {
    items = items.filter(function (i) { return i && i[2]; });
    if (!items.length) return '';
    var sel = App.data && App.data.pref ? App.data.pref('tab_' + id, items[0][0]) : items[0][0];
    if (!items.some(function (i) { return i[0] === sel; })) sel = items[0][0];
    return "<div class='tabs' data-tabs='" + esc(id) + "'><div class='tabs-bar' role='tablist'>" + items.map(function (i) {
      var on = i[0] === sel;
      return "<button type='button' role='tab' data-tab-k='" + esc(i[0]) + "' aria-selected='" + on + "' tabindex='" + (on ? 0 : -1) + "'>" + esc(i[1]) + '</button>';
    }).join('') + '</div>' + items.map(function (i) {
      return "<div class='tabs-p' role='tabpanel' data-tab-p='" + esc(i[0]) + "'" + (i[0] === sel ? '' : ' hidden') + "><h3 class='tabs-pt'>" + esc(i[1]) + '</h3>' + i[2] + '</div>';
    }).join('') + '</div>';
  }
  function activarTab(btn) {
    var box = btn.closest('.tabs'); if (!box) return;
    var k = btn.getAttribute('data-tab-k');
    Array.prototype.forEach.call(box.querySelectorAll(':scope>.tabs-bar>[data-tab-k]'), function (b) {
      var on = b === btn; b.setAttribute('aria-selected', on); b.setAttribute('tabindex', on ? 0 : -1);
    });
    Array.prototype.forEach.call(box.querySelectorAll(':scope>.tabs-p'), function (p) { p.hidden = p.getAttribute('data-tab-p') !== k; });
    if (App.data && App.data.setPref) App.data.setPref('tab_' + box.getAttribute('data-tabs'), k);
  }
  if (global.document) {
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('.tabs-bar>[data-tab-k]'); if (b) activarTab(b);
    });
    document.addEventListener('keydown', function (ev) {   // flechas entre pestañas (patrón ARIA)
      var b = ev.target.closest && ev.target.closest('.tabs-bar>[data-tab-k]'); if (!b) return;
      var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      var bs = Array.prototype.slice.call(b.parentNode.children), n = bs[(bs.indexOf(b) + d + bs.length) % bs.length];
      n.focus(); activarTab(n); ev.preventDefault();
    });
  }

  // cols: [{t:'Cabecera', n:true}], filas: [[celda,...]] (celdas ya en HTML)
  function tabla(cols, filas, opts) {
    opts = opts || {};
    var th = cols.map(function (c) { return "<th" + (c.n ? " class='n'" : '') + ">" + esc(c.t) + "</th>"; }).join('');
    var tb = filas.map(function (f) {
      return "<tr>" + f.map(function (celda, i) {
        return "<td" + (cols[i] && cols[i].n ? " class='n'" : '') + ">" + celda + "</td>";
      }).join('') + "</tr>";
    }).join('');
    return "<div class='tw'><table><thead><tr>" + th + "</tr></thead><tbody>" + tb + "</tbody></table></div>" +
      (opts.pie ? "<small>" + opts.pie + "</small>" : '');
  }

  function modhead(num, titulo, lede) {
    return "<div class='modhead'>" + (num ? "<span class='num'>" + esc(num) + "</span>" : '') +
      "<h2>" + esc(titulo) + "</h2></div>" + (lede ? "<p class='lede'>" + lede + "</p>" : '');
  }

  /* ---------- textos largos con diseño editorial ----------
     prosa(texto): un análisis escrito de corrido pasa a entradilla (primera frase) + párrafos cortos; las frases que empiezan con
     una etiqueta («Lectura:», «Información general…:», «Lo que sigue:»…) salen como bloque con su rótulo, y las cifras con unidad
     van en seminegrita tabular para que se lean de un vistazo. Sólo cambia la presentación: el texto es el mismo. */
  var ETIQ = /^(Lectura|Información general, no diagnóstico|Información general|Sin excusas|Lo que sigue|Para la próxima|Por kilómetro|Por km|Ojo|Clave|En resumen|Conclusión|Decisión|Lo controlable|Mañana|Hoy)\s*:\s*/;
  var DATO = /(\d{1,2}:\d{2}(?:\/km)?|\d+(?:[.,]\d+)?\s?(?:km\/h|kcal|kJ|km|min|lpm|ppm|°C|%|W|h|m|s)(?![A-Za-zÁ-úñ]))/g;
  function mayus(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function datos(html) { return html.replace(DATO, "<b class='dato'>$1</b>"); }
  function frases(t) {
    return String(t || '').replace(/([.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/g, '$1\u0001').split('\u0001')
      .map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function prosa(texto, opts) {
    opts = opts || {};
    var fs = frases(texto);
    if (fs.length < 3 && String(texto || '').length < 260) return "<p class='prosa-c'>" + datos(esc(texto)) + '</p>';
    var out = '', lede = '', parr = [], largo = 0;
    function cerrar() { if (parr.length) out += '<p>' + datos(parr.map(esc).join(' ')) + '</p>'; parr = []; largo = 0; }
    fs.forEach(function (s, i) {
      if (i === 0 && !opts.sinEntradilla) { lede = "<p class='pr-lede'>" + datos(esc(s)) + '</p>'; return; }
      var m = ETIQ.exec(s);
      if (m) { cerrar(); out += "<p class='pr-k'><span class='pr-l'>" + esc(m[1]) + '</span>' + datos(esc(mayus(s.slice(m[0].length)))) + '</p>'; return; }
      if (largo && largo + s.length > 360) cerrar();
      parr.push(s); largo += s.length;
    });
    cerrar();
    // plegar: entradilla a la vista y el resto tras «Seguir leyendo» (listas de muchos días); en impresión sale todo
    if (opts.plegar && lede && out) return "<div class='prosa'>" + lede + "<details class='pr-mas'><summary>Seguir leyendo</summary>" + out + '</details></div>';
    return "<div class='prosa'>" + lede + out + '</div>';
  }

  /* pasos(sesion): «AM: … · PM: … + fuerza K + prevención lumbar 12 min» → lista de momentos del día con sus piezas.
     Los paréntesis quedan como aclaración en gris. */
  var MOMENTO = /^((?:AM|PM|Mediodía|Tarde|Noche|Mañana|Por la mañana|Por la tarde|Por la noche)(?:\s+[\d:–-]+)?(?:\s*\([^)]*\))?)\s*:\s*/;
  function parentesis(html) { return html.replace(/\(([^()]*)\)/g, "<span class='paren'>($1)</span>"); }
  function partirFuera(s, sep) {          // parte por sep sin cortar dentro de paréntesis
    var out = [], prof = 0, ini = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === '(') prof++; else if (c === ')') prof = Math.max(0, prof - 1);
      else if (!prof && s.substr(i, sep.length) === sep) { out.push(s.slice(ini, i)); ini = i + sep.length; i += sep.length - 1; }
    }
    out.push(s.slice(ini));
    return out.map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function pasos(sesion) {
    var ps = partirFuera(String(sesion || ''), ' · ');
    if (!ps.length) return '';
    return "<ol class='pasos'>" + ps.map(function (p) {
      var m = MOMENTO.exec(p), k = m ? m[1] : '', resto = m ? p.slice(m[0].length) : p;
      var piezas = partirFuera(resto, ' + ');
      var cuerpo = piezas.length > 1
        ? '<p>' + parentesis(datos(esc(piezas[0]))) + "</p><ul class='piezas'>" + piezas.slice(1).map(function (x) { return '<li>' + parentesis(datos(esc(x))) + '</li>'; }).join('') + '</ul>'
        : '<p>' + parentesis(datos(esc(resto))) + '</p>';
      return '<li>' + (k ? "<span class='pk'>" + parentesis(esc(k)) + '</span>' : '') + cuerpo + '</li>';
    }).join('') + '</ol>';
  }

  /* sesionCorta(sesion): versión para la celda del calendario: sin paréntesis ni los complementos que ya salen como icono. */
  function sesionCorta(sesion) {
    var s = String(sesion || '');
    s = s.replace(/\s*\+\s*(prevención lumbar \d+ min|equilibrio \d+ min|V-taper \d+ min(\s*\([^()]*\))?|natación opcional \d+ min)/g, '');
    for (var i = 0; i < 2; i++) s = s.replace(/\s*\([^()]*\)/g, '');
    return s.replace(/\s{2,}/g, ' ').replace(/\s+([,:;])/g, '$1').trim();
  }

  App.ui = { kpi: kpi, kpis: kpis, chip: chip, note: note, coach: coach, acc: acc, tabla: tabla, modhead: modhead, tabs: tabs,
    prosa: prosa, pasos: pasos, sesionCorta: sesionCorta, datos: datos };
  App.mods = App.mods || [];
})(this);
