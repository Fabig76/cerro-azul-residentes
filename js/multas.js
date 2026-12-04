// ============================================================
// Multas y sanciones (multas.html) — CONSULTA PÚBLICA, sin ingreso
// (decisión de la administración, 30-nov-2026; Reglamento PH art. 145).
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

  // Corte mensual: el día 30 de cada mes (o el último día, en febrero).
  // Si hoy aún no llega el corte del mes, se usa el corte del mes anterior.
  function fechaCorte(hoy) {
    hoy = hoy || new Date();
    function corteDe(anio, mes) { const ult = new Date(anio, mes + 1, 0).getDate(); return new Date(anio, mes, Math.min(30, ult)); }
    let c = corteDe(hoy.getFullYear(), hoy.getMonth());
    if (hoy.getDate() < c.getDate()) c = corteDe(hoy.getFullYear(), hoy.getMonth() - 1);
    return c.getDate() + ' de ' + MESES[c.getMonth()] + ' de ' + c.getFullYear();
  }

  // Constancia tipo "paz y salvo de comparendos" cuando buscan un
  // apartamento que no está en la lista. Es informativa (no reemplaza
  // un certificado firmado) e indica la fecha y hora de la consulta.
  function aviso() {
    const box = $('#msAviso');
    const q = ($('#msBuscar').value || '').replace(/\D/g, '');
    box.textContent = '';
    box.classList.add('hidden');
    if (q.length < 3) return;
    if (casos.some(function (c) { return c.apto === q; })) return;

    const cert = el('article', 'ms-cert');
    cert.setAttribute('aria-label', 'Constancia de convivencia del apartamento ' + q);
    const cab = el('header', 'ms-cert-cab');
    const logo = el('img', 'ms-cert-logo'); logo.src = 'assets/logo.jpg'; logo.alt = 'Cerro Azul';
    cab.appendChild(logo);
    const ct = el('div', '');
    ct.appendChild(el('small', '', 'Conjunto Residencial Cerro Azul P.H.'));
    ct.appendChild(el('h3', '', 'Paz y salvo de comparendos'));
    cab.appendChild(ct);
    cert.appendChild(cab);

    const sello = el('div', 'ms-cert-sello');
    sello.setAttribute('aria-hidden', 'true');
    sello.appendChild(el('span', 'ms-cert-sello-ico', '★'));
    sello.appendChild(el('span', 'ms-cert-cinta ms-cert-cinta-i'));
    sello.appendChild(el('span', 'ms-cert-cinta ms-cert-cinta-d'));
    cert.appendChild(sello);

    cert.appendChild(el('p', 'ms-cert-hace', 'La Administración hace constar que el'));
    const ap = el('p', 'ms-cert-apto');
    ap.appendChild(el('small', '', 'Apartamento'));
    ap.appendChild(el('b', '', q));
    cert.appendChild(ap);
    const txt = el('p', 'ms-cert-txt');
    txt.appendChild(document.createTextNode('no registra '));
    txt.appendChild(el('strong', '', 'sanciones ni comparendos'));
    txt.appendChild(document.createTextNode(' hasta el ' + fechaCorte() + '.'));
    cert.appendChild(txt);

    const fel = el('p', 'ms-cert-felicita');
    fel.appendChild(el('strong', '', '¡Felicitaciones!'));
    fel.appendChild(document.createTextNode(' Gracias por cumplir el Manual de Convivencia y aportar a una comunidad más tranquila.'));
    cert.appendChild(fel);

    const ahora = new Date();
    const pie = el('footer', 'ms-cert-pie');
    pie.appendChild(el('span', '', 'Consulta del ' + ahora.getDate() + ' de ' + MESES[ahora.getMonth()] + ' de ' + ahora.getFullYear() +
      ', ' + String(ahora.getHours()).padStart(2, '0') + ':' + String(ahora.getMinutes()).padStart(2, '0') + '. Constancia informativa según la minuta de comparendos.'));
    const imp = el('button', 'btn btn-secondary btn-sm ms-cert-imprimir', 'Imprimir');
    imp.type = 'button';
    imp.addEventListener('click', function () { window.print(); });
    pie.appendChild(imp);
    cert.appendChild(pie);

    box.appendChild(cert);
    box.classList.remove('hidden');
  }

  // conAviso = false mientras la persona escribe: el paz y salvo espera a que
  // termine (si no, al escribir «2503» aparecería un instante el del «250»).
  function pintar(conAviso) {
    if (conAviso !== false) aviso(); else { $('#msAviso').classList.add('hidden'); $('#msAviso').textContent = ''; }
    const cont = $('#msMeses');
    cont.textContent = '';
    const lista = visibles();
    if (!lista.length && !$('#msAviso').classList.contains('hidden')) return;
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
        t.appendChild(el('small', '', 'Al tercer comparendo o llamado de atención, el caso pasa a evaluación del Consejo de Administración'));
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
    [[nMult, 'multas impuestas por el Consejo'], [nSeg, 'apartamentos con comparendos sin multa'], [n3, 'casos en evaluación del Consejo']].forEach(function (x) {
      const d = el('div', 'ms-cifra');
      d.appendChild(el('b', '', String(x[0])));
      d.appendChild(el('span', '', x[1]));
      r.appendChild(d);
    });
  }

  // ---------- Backend ----------
  async function cargar() {
    const cont = $('#msMeses');
    cont.textContent = '';
    cont.appendChild(el('p', 'ms-cargando', 'Cargando la lista...'));
    alerta('#ms-alert-app', '');
    try {
      const r = await CA.api({ action: 'msPublico' }, { timeoutMs: 25000, reintentos: 2, onReintento: function (n, total) { cont.textContent = ''; cont.appendChild(el('p', 'ms-cargando', 'El servidor está lento. Reintentando (' + n + ' de ' + total + ')…')); } });
      if (!r || !r.ok) { cont.textContent = ''; alerta('#ms-alert-app', (r && r.error) || 'No se pudo cargar la lista. Intente de nuevo.'); return; }
      mostrar(r);
    } catch (e) {
      cont.textContent = '';
      alerta('#ms-alert-app', e.message || String(e));
    }
  }

  function mostrar(r) {
    casos = Array.isArray(r.casos) ? r.casos : [];
    resumen();
    pintar();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('#ms-app')) return;
    document.querySelectorAll('[data-ms-filtro]').forEach(function (b) {
      b.addEventListener('click', function () {
        filtro = b.getAttribute('data-ms-filtro');
        document.querySelectorAll('[data-ms-filtro]').forEach(function (x) { x.classList.toggle('activo', x === b); });
        pintar();
      });
    });
    let tAviso = null;
    $('#msBuscar').addEventListener('input', function () {
      pintar(false);
      clearTimeout(tAviso);
      tAviso = setTimeout(function () { pintar(true); }, 700);
    });
    cargar();
  });

  // Para pruebas automáticas.
  window.MS = { mostrar: mostrar, nombreMes: nombreMes, fechaCorte: fechaCorte, pintar: pintar };
})();
