/**
 * js/mobile.js — ajustes compartidos para teléfono y webapp.
 *
 * 1) Envuelve tablas anchas en un contenedor con scroll horizontal para que
 *    la página no se desborde en pantallas pequeñas. Funciona con HTML
 *    estático y con tablas creadas luego por JavaScript (MutationObserver).
 * 2) No toca plantillas de correo ni tablas ya envueltas o marcadas.
 */
(function () {
  'use strict';

  var path = '';
  try { path = String(window.location.pathname || ''); } catch (e) { /* noop */ }
  if (/\/EMAIL(\s|%20|$)/i.test(path) || /\/EMAIL%20/i.test(path)) return;

  var MIN_TABLE_WIDTHS = { 4: 520, 5: 620, 6: 720, 7: 800, 8: 880 };

  function shouldSkip(table) {
    if (!table || !table.parentElement) return true;
    if (table.closest('.pp-table-scroll')) return true;
    if (table.closest('[data-no-mobile-scroll]')) return true;
    if (table.parentElement && table.parentElement.closest('table')) return true;
    if (table.classList.contains('no-mobile-scroll')) return true;
    var docEl = document.documentElement;
    if (docEl && docEl.hasAttribute('data-no-mobile-scroll')) return true;
    return false;
  }

  function wrapTable(table) {
    if (shouldSkip(table)) return;
    var parent = table.parentElement;
    var wrapper = document.createElement('div');
    wrapper.className = 'pp-table-scroll';
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', 'Tabla con desplazamiento horizontal');
    wrapper.setAttribute('tabindex', '0');

    var cols = 0;
    try {
      if (table.rows && table.rows.length) {
        var r = table.rows[0];
        cols = r.cells ? r.cells.length : 0;
      }
    } catch (e) { cols = 0; }

    var minWidth = MIN_TABLE_WIDTHS[Math.min(cols, 8)] || (cols >= 4 ? 520 : 0);
    if (minWidth) {
      table.classList.add('pp-table-wide');
      table.style.minWidth = minWidth + 'px';
    }

    parent.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  }

  function wrapAllTables(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var tables = scope.querySelectorAll('table');
    for (var i = 0; i < tables.length; i++) wrapTable(tables[i]);
  }

  var scheduled = false;
  function scheduleWrap() {
    if (scheduled) return;
    scheduled = true;
    (window.requestAnimationFrame || window.setTimeout)(function () {
      scheduled = false;
      wrapAllTables(document);
    }, 60);
  }

  function init() {
    wrapAllTables(document);

    if (typeof MutationObserver === 'function' && document.body) {
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var added = mutations[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            var node = added[j];
            if (!node || node.nodeType !== 1) continue;
            if (node.tagName === 'TABLE' || (node.querySelector && node.querySelector('table'))) {
              scheduleWrap();
              return;
            }
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    // Si la página cambia de tamaño (rotar teléfono), vuelve a revisar.
    window.addEventListener('orientationchange', scheduleWrap);

    // Webapp instalable: registra el service worker mínimo (solo en HTTPS y
    // fuera del dominio de vista previa de desarrollo).
    registerServiceWorker();
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:') return;
    if (/(^|\.)freebuff\.site$/i.test(window.location.hostname)) return;
    try {
      var script = document.currentScript;
      var src = script ? String(script.getAttribute('src') || '') : '';
      var base = src.replace(/js\/mobile\.js(\?.*)?$/, '');
      navigator.serviceWorker.register(base + 'sw.js', { scope: base || '/' }).catch(function () { /* noop */ });
    } catch (e) { /* noop */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('load', scheduleWrap);
})();
