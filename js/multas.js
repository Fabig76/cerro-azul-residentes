// ============================================================
// Multas y sanciones (multas.html) — solo propietarios.
// Ingreso con N° de formulario + apartamento + cédula del propietario
// (misma verificación y bloqueo por intentos del estado de cuenta).
// Muestra, por mes, los apartamentos MULTADOS por el Consejo de
// Administración (con la reunión que los multó) y los que tienen
// comparendos (1, 2 o 3). Los datos vienen de la pestaña
// "Multas y sanciones" del Sheet (acción msPublico): solo las filas
// marcadas para publicar y nunca las notas internas.
// Todo se pinta con textContent (sin HTML a partir de datos).
// ============================================================
(function () {
  'use strict';

  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  let casos = [];
  let miApto = '';
  let filtro = 'todos';

  const $ = (s) => document.querySelector(s);

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }

  function alerta(id, msg) {
    const a = $(id);
    if (!msg) { a.className = 'alert hidden'; a.textContent = ''; return; }
    a.className = 'alert alert-error';
    a.textContent = msg;
  }

  function nombreMes(ym) {
    const m = /^(\d{4})-(\d{2})$/.exec(String(ym || ''));
    if (!m) return 'Sin fecha';
    const t = MESES[parseInt(m[2], 10) - 1] + ' de ' + m[1];
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function fechaLarga(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? parseInt(m[3], 10) + ' de ' + MESES[parseInt(m[2], 10) - 1] + ' de ' + m[1] : '';
  }

  function esMultado(c) { return c.estado === 'Multado'; }
  function esLevantada(c) { return c.estado === 'Multa levantada'; }

  // ---------- Tarjeta de un caso ----------
  function puntos(c) {
    const box = el('span', 'ms-puntos');
    box.setAttribute('aria-hidden', 'true');
    const n = Math.min(c.n, 3);
    for (let i = 1; i <= 3; i++) box.appendChild(el('i', i <= n ? 'on' : ''));
    const m = el('i', 'ms-mazo' + (esMultado(c) ? ' on' : ''), '⚖');
    box.appendChild(m);
    return box;
  }

  function tarjeta(c) {
    const art = el('article', 'ms-caso ' + (esMultado(c) ? 'multado' : esLevantada(c) ? 'levantada' : 'n' + Math.min(c.n, 3)));
    if (c.apto === miApto) art.classList.add('propio');

    const cab = el('header', 'ms-caso-cab');
    const ap = el('div', 'ms-apto');
    ap.appendChild(el('small', '', 'Apto.'));
    ap.appendChild(el('b', '', c.apto));
    cab.appendChild(ap);
    const est = el('div', 'ms-estado');
    let etiqueta;
    if (esMultado(c)) etiqueta = 'Multado';
    else if (esLevantada(c)) etiqueta = 'Multa levantada';
    else etiqueta = (c.n >= 3 ? '3 comparendos · pasa al Consejo' : c.n === 2 ? '2 comparendos' : '1 comparendo');
    est.appendChild(el('span', 'ms-sello', etiqueta));
    est.appendChild(puntos(c));
    cab.appendChild(est);
    art.appendChild(cab);

    art.appendChild(el('p', 'ms-infraccion', c.infraccion));

    if (esMultado(c) || esLevantada(c)) {
      const r = el('p', 'ms-reunion');
      r.appendChild(el('span', '', esMultado(c) ? 'Multado por: ' : 'Decisión de: '));
      r.appendChild(el('strong', '', c.reunion || 'Consejo de Administración'));
      art.appendChild(r);
      if (c.sancion) art.appendChild(el('p', 'ms-sancion', 'Sanción: ' + c.sancion));
    }

    const det = el('details', 'ms-detalle');
    det.appendChild(el('summary', '', 'Ver novedades (' + c.n + (c.n === 1 ? ' comparendo' : ' comparendos') + ') y norma'));
    const ul = el('ul', 'ms-historial');
    (c.historial || []).forEach(function (linea) {
      const li = el('li');
      const m = /^(\d{4}-\d{2}-\d{2})\s*·\s*(.*)$/.exec(linea);
      if (m) {
        li.appendChild(el('time', '', m[1].slice(8, 10) + '/' + m[1].slice(5, 7) + '/' + m[1].slice(0, 4)));
        li.appendChild(el('span', '', m[2]));
      } else {
        li.appendChild(el('span', '', linea));
      }
      ul.appendChild(li);
    });
    det.appendChild(ul);
    if (c.norma) {
      const n = el('p', 'ms-norma');
      n.appendChild(el('strong', '', 'Norma: '));
      n.appendChild(document.createTextNode(c.norma));
      det.appendChild(n);
    }
    art.appendChild(det);
    return art;
  }

  // ---------- Lista agrupada por mes ----------
  function visibles() {
    const q = ($('#msBuscar').value || '').replace(/\D/g, '');
    return casos.filter(function (c) {
      if (filtro === 'multados' && !esMultado(c)) return false;
      if (filtro === 'seguimiento' && (esMultado(c) || esLevantada(c))) return false;
      if (q && c.apto.indexOf(q) !== 0) return false;
      return true;
    });
  }

  function pintar() {
    const cont = $('#msMeses');
    cont.textContent = '';
    const lista = visibles();
    if (!lista.length) {
      cont.appendChild(el('p', 'ig-vacio', casos.length ? 'Ningún apartamento coincide con el filtro.' : 'No hay comparendos ni multas publicados.'));
      return;
    }
    const meses = [];
    lista.forEach(function (c) { if (meses.indexOf(c.mes) < 0) meses.push(c.mes); });
    meses.sort(function (a, b) { return String(b).localeCompare(String(a)); });

    meses.forEach(function (mes) {
      const delMes = lista.filter(function (c) { return c.mes === mes; });
      const sec = el('section', 'ms-mes');
      const h = el('h3', 'ms-mes-titulo');
      h.appendChild(el('span', '', nombreMes(mes)));
      h.appendChild(el('small', '', delMes.length + (delMes.length === 1 ? ' apartamento' : ' apartamentos')));
      sec.appendChild(h);

      // Multados, agrupados por la reunión del Consejo que los multó.
      const multados = delMes.filter(function (c) { return esMultado(c) || esLevantada(c); });
      const reuniones = [];
      multados.forEach(function (c) { const k = c.reunion + '|' + c.fechaReunion; if (reuniones.indexOf(k) < 0) reuniones.push(k); });
      reuniones.forEach(function (k) {
        const grupo = multados.filter(function (c) { return c.reunion + '|' + c.fechaReunion === k; });
        const g = el('div', 'ms-grupo ms-grupo-multa');
        const gh = el('h4', '');
        gh.appendChild(el('span', 'ms-grupo-ico', '⚖'));
        const t = el('span', '');
        t.appendChild(el('strong', '', 'Multados por el Consejo de Administración'));
        t.appendChild(el('small', '', (grupo[0].fechaReunion ? 'Reunión del ' + fechaLarga(grupo[0].fechaReunion) : grupo[0].reunion) + ' · ' + grupo.length + (grupo.length === 1 ? ' multa' : ' multas')));
        gh.appendChild(t);
        g.appendChild(gh);
        const rej = el('div', 'ms-rejilla');
        grupo.forEach(function (c) { rej.appendChild(tarjeta(c)); });
        g.appendChild(rej);
        sec.appendChild(g);
      });

      const seg = delMes.filter(function (c) { return !esMultado(c) && !esLevantada(c); });
      if (seg.length) {
        seg.sort(function (a, b) { return b.n - a.n || parseInt(a.apto, 10) - parseInt(b.apto, 10); });
        const g = el('div', 'ms-grupo ms-grupo-seg');
        const gh = el('h4', '');
        gh.appendChild(el('span', 'ms-grupo-ico', '!'));
        const t = el('span', '');
        t.appendChild(el('strong', '', 'Con comparendos, aún sin multa'));
        t.appendChild(el('small', '', 'Al tercer comparendo el caso pasa al Consejo de Administración'));
        gh.appendChild(t);
        g.appendChild(gh);
        const rej = el('div', 'ms-rejilla');
        seg.forEach(function (c) { rej.appendChild(tarjeta(c)); });
        g.appendChild(rej);
        sec.appendChild(g);
      }
      cont.appendChild(sec);
    });
  }

  function resumen() {
    const r = $('#msResumen');
    r.textContent = '';
    const nMult = casos.filter(esMultado).length;
    const nSeg = casos.filter(function (c) { return !esMultado(c) && !esLevantada(c); }).length;
    const n3 = casos.filter(function (c) { return !esMultado(c) && !esLevantada(c) && c.n >= 3; }).length;
    [[nMult, 'multas impuestas por el Consejo'], [nSeg, 'apartamentos con comparendos sin multa'], [n3, 'casos que pasan al Consejo']].forEach(function (x) {
      const d = el('div', 'ms-cifra');
      d.appendChild(el('b', '', String(x[0])));
      d.appendChild(el('span', '', x[1]));
      r.appendChild(d);
    });
  }

  function propio() {
    const box = $('#msPropio');
    box.textContent = '';
    const mios = casos.filter(function (c) { return c.apto === miApto; });
    const abiertos = mios.filter(function (c) { return !esMultado(c) && !esLevantada(c); });
    const multas = mios.filter(esMultado);
    box.className = 'ms-propio ' + (multas.length ? 'mal' : abiertos.length ? 'aviso' : 'bien');
    const t = el('p', '');
    if (!mios.length) {
      t.appendChild(el('strong', '', 'Su apartamento ' + miApto + ' no tiene comparendos ni multas publicados. '));
      t.appendChild(document.createTextNode('¡Gracias por contribuir a la convivencia!'));
    } else {
      t.appendChild(el('strong', '', 'Su apartamento ' + miApto + ': '));
      const partes = [];
      if (multas.length) partes.push(multas.length === 1 ? '1 multa impuesta por el Consejo' : multas.length + ' multas impuestas por el Consejo');
      abiertos.forEach(function (c) { partes.push(c.n === 1 ? '1 comparendo vigente' : c.n + ' comparendos vigentes'); });
      t.appendChild(document.createTextNode(partes.join(' y ') + '. Puede presentar descargos o recurso de reposición ante el Consejo de Administración dentro de los plazos del Reglamento (arts. 140 y 142).'));
    }
    box.appendChild(t);
  }

  // ---------- Backend ----------
  async function ingresar() {
    const numForm = $('#msNumForm').value.trim().toUpperCase();
    const apto = $('#msApto').value.trim();
    const ccProp = $('#msCc').value.replace(/\D/g, '');
    if (!numForm || !apto || !ccProp) { alerta('#ms-alert', 'Complete los tres datos.'); return; }
    const btn = $('#btnMsIngresar');
    btn.disabled = true; btn.textContent = 'Verificando...';
    alerta('#ms-alert', '');
    try {
      const r = await CA.api({ action: 'msPublico', numForm: numForm, apto: apto, ccProp: ccProp });
      if (!r || !r.ok) { alerta('#ms-alert', (r && r.error) || 'No se pudo verificar.'); return; }
      mostrar(r, apto);
    } catch (e) {
      alerta('#ms-alert', e.message || String(e));
    } finally {
      btn.disabled = false; btn.textContent = 'Ingresar';
    }
  }

  function mostrar(r, aptoEscrito) {
    casos = Array.isArray(r.casos) ? r.casos : [];
    miApto = String(r.apto || aptoEscrito || '').replace(/[.,\s]/g, '');
    $('#msUsuario').textContent = 'Apto ' + miApto + (r.nombreProp ? ' · ' + r.nombreProp : '');
    $('#ms-login').classList.add('hidden');
    $('#ms-app').classList.remove('hidden');
    propio();
    resumen();
    pintar();
  }

  function salir() {
    casos = []; miApto = '';
    $('#msCc').value = '';
    $('#ms-app').classList.add('hidden');
    $('#ms-login').classList.remove('hidden');
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('#ms-login')) return;
    $('#btnMsIngresar').addEventListener('click', ingresar);
    ['#msNumForm', '#msApto', '#msCc'].forEach(function (s) {
      $(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') ingresar(); });
    });
    $('#btnMsSalir').addEventListener('click', salir);
    document.querySelectorAll('[data-ms-filtro]').forEach(function (b) {
      b.addEventListener('click', function () {
        filtro = b.getAttribute('data-ms-filtro');
        document.querySelectorAll('[data-ms-filtro]').forEach(function (x) { x.classList.toggle('activo', x === b); });
        pintar();
      });
    });
    $('#msBuscar').addEventListener('input', pintar);
  });

  // Para pruebas automáticas.
  window.MS = { mostrar: mostrar, nombreMes: nombreMes };
})();
