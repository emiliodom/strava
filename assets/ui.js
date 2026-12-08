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

  function note(titulo, cuerpo, nivel) {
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

  App.ui = { kpi: kpi, kpis: kpis, chip: chip, note: note, coach: coach, acc: acc, tabla: tabla, modhead: modhead, tabs: tabs };
  App.mods = App.mods || [];
})(this);
