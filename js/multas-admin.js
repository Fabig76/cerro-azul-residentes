// ============================================================
// Portal administrativo — pestaña "Multas y sanciones".
// Script ADITIVO: no modifica js/admin.js. Usa A.apiPost (token de la
// sesión admin) y A.showAlert. Escucha los botones de las otras pestañas
// para ocultarse cuando el administrador cambia de pestaña.
// Backend: msListar, msGuardar, msAgregarComparendo, msSembrar.
// ============================================================
/* global A */
(function () {
  'use strict';

  const OTRAS = [['btnNavResidentes', 'tab-residentes-admin'], ['btnNavMudanzas', 'tab-mudanzas-admin'], ['btnNavSalon', 'tab-salon-admin']];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const st = { casos: [], tipos: [], editando: null };
  const $ = (id) => document.getElementById(id);

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }
  function boton(txt, cls, fn) { const b = el('button', 'btn btn-sm ' + cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function hoy() { return (window.CA && CA.hoyLocal) ? CA.hoyLocal() : new Date().toISOString().slice(0, 10); }
  function aviso(msg, tipo) { if (window.A && A.showAlert) A.showAlert(msg, tipo); }
  function mesDe(c) {
    const f = (c.estado === 'Multado' || c.estado === 'Multa levantada') && c.fechaReunion ? c.fechaReunion : c.fechaUltimo;
    return f ? f.slice(0, 7) : '';
  }
  function nombreMes(ym) {
    const m = /^(\d{4})-(\d{2})$/.exec(ym || '');
    return m ? MESES[parseInt(m[2], 10) - 1] + ' de ' + m[1] : 'sin fecha';
  }

  // ---------- Navegación ----------
  function abrirPestana() {
    OTRAS.forEach(function (p) {
      const t = $(p[1]); if (t) t.classList.add('hidden');
      const b = $(p[0]); if (b) { b.classList.remove('btn-primary'); b.classList.add('btn-secondary'); }
    });
    $('tab-multas-admin').classList.remove('hidden');
    $('btnNavMultas').classList.remove('btn-secondary');
    $('btnNavMultas').classList.add('btn-primary');
    cargar();
  }
  function cerrarPestana() {
    $('tab-multas-admin').classList.add('hidden');
    $('btnNavMultas').classList.remove('btn-primary');
    $('btnNavMultas').classList.add('btn-secondary');
  }

  // ---------- Lista ----------
  async function cargar() {
    const cont = $('msAdminLista');
    cont.textContent = 'Cargando...';
    try {
      const r = await A.apiPost({ action: 'msListar' });
      if (!r || !r.ok) { cont.textContent = ''; aviso((r && r.error) || 'No se pudo cargar la lista.', 'err'); return; }
      st.casos = r.casos || [];
      st.tipos = r.tipos || [];
      $('msAdminVacio').classList.toggle('hidden', !r.pendientes);
      $('btnMsSembrar').textContent = 'Cargar ' + (r.pendientes || 0) + ' casos de la carga inicial';
      llenarTipos();
      pintar();
    } catch (e) {
      cont.textContent = '';
      aviso('No se pudo cargar: ' + (e.message || e), 'err');
    }
  }

  function filtrados() {
    const f = $('msFiltroEstado').value;
    const q = ($('msFiltroApto').value || '').replace(/\D/g, '');
    return st.casos.filter(function (c) {
      if (q && String(c.apto).indexOf(q) !== 0) return false;
      if (f === 'todos') return true;
      if (f === 'abiertos') return c.estado !== 'Multado' && c.estado !== 'Multa levantada';
      if (f === '3') return c.estado === '3 comparendos';
      return c.estado === f;
    });
  }

  function pintar() {
    const cont = $('msAdminLista');
    cont.textContent = '';
    const lista = filtrados();
    if (!lista.length) { cont.appendChild(el('p', 'ms-ayuda', st.casos.length ? 'Ningún caso coincide con el filtro.' : '')); return; }
    lista.sort(function (a, b) { return (mesDe(b) + b.id).localeCompare(mesDe(a) + a.id); });
    const t = el('table', 'ms-admin-tabla');
    const th = el('tr');
    ['Apto.', 'Estado', 'Infracción', 'Reunión de Consejo', 'Último', 'Acciones'].forEach(function (x) { th.appendChild(el('th', '', x)); });
    const thead = el('thead'); thead.appendChild(th); t.appendChild(thead);
    const tb = el('tbody');
    let mesActual = null;
    lista.forEach(function (c) {
      const m = mesDe(c);
      if (m !== mesActual) {
        mesActual = m;
        const tr = el('tr', 'ms-admin-mes'); const td = el('td', '', nombreMes(m)); td.colSpan = 6; tr.appendChild(td); tb.appendChild(tr);
      }
      const tr = el('tr', (c.estado === 'Multado' ? 'multado' : '') + (c.publicar ? '' : ' oculto'));
      tr.appendChild(el('td', 'ap', c.apto));
      const tdE = el('td');
      tdE.appendChild(el('span', 'ms-sello', c.estado + (c.estado === 'Multado' ? ' · ' + c.n + ' comp.' : '')));
      if (!c.publicar) tdE.appendChild(el('div', 'ms-ayuda', 'No publicado'));
      tr.appendChild(tdE);
      tr.appendChild(el('td', '', c.infraccion));
      tr.appendChild(el('td', '', c.reunion || '—'));
      tr.appendChild(el('td', '', c.fechaUltimo || '—'));
      const acc = el('td'); const box = el('div', 'ms-admin-acciones');
      const abierto = c.estado !== 'Multado' && c.estado !== 'Multa levantada';
      if (abierto) box.appendChild(boton('➕ Comparendo', 'btn-secondary', function () { abrirComparendo(c.apto); }));
      if (abierto) box.appendChild(boton('⚖️ Marcar multado', 'btn-danger', function () { abrirCaso(c, 'Multado'); }));
      box.appendChild(boton('✏️ Editar', 'btn-ghost', function () { abrirCaso(c); }));
      acc.appendChild(box); tr.appendChild(acc);
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    cont.appendChild(t);
  }

  // ---------- Registrar comparendo ----------
  function llenarTipos() {
    const sel = $('msCTipo');
    if (sel.options.length) return;
    st.tipos.forEach(function (t) { const o = el('option', '', t.texto); o.value = t.id; sel.appendChild(o); });
    mostrarNorma();
  }
  function mostrarNorma() {
    const t = st.tipos.filter(function (x) { return x.id === $('msCTipo').value; })[0];
    $('msCNorma').textContent = t ? 'Norma: ' + t.norma : '';
  }
  function abrirComparendo(apto) {
    $('msCApto').value = apto || '';
    $('msCFecha').value = hoy();
    $('msCDetalle').value = ''; $('msCNotas').value = '';
    $('modal-ms-comparendo').classList.remove('hidden');
    (apto ? $('msCTipo') : $('msCApto')).focus();
  }
  async function guardarComparendo() {
    const btn = $('btnMsCGuardar');
    btn.disabled = true; btn.textContent = 'Guardando...';
    try {
      const r = await A.apiPost({ action: 'msAgregarComparendo', apto: $('msCApto').value.trim(), fecha: $('msCFecha').value,
        tipo: $('msCTipo').value, detalle: $('msCDetalle').value.trim(), notas: $('msCNotas').value.trim() });
      if (!r || !r.ok) { aviso((r && r.error) || 'No se pudo guardar.', 'err'); return; }
      $('modal-ms-comparendo').classList.add('hidden');
      aviso('Comparendo registrado. El apartamento queda en "' + r.estado + '"' + (r.n >= 3 ? ': ya puede llevar el caso al Consejo.' : '.'), 'ok');
      cargar();
    } catch (e) {
      aviso('No se pudo guardar: ' + (e.message || e), 'err');
    } finally {
      btn.disabled = false; btn.textContent = 'Guardar comparendo';
    }
  }

  // ---------- Editar caso / marcar multado ----------
  function mostrarCamposMulta() {
    const m = $('msEEstado').value === 'Multado' || $('msEEstado').value === 'Multa levantada';
    document.querySelectorAll('#modal-ms-caso .ms-multa').forEach(function (x) { x.classList.toggle('hidden', !m); });
  }
  function abrirCaso(c, estadoNuevo) {
    st.editando = c;
    $('msETitulo').textContent = estadoNuevo === 'Multado' ? '⚖️ Marcar multado · Apto ' + c.apto : '✏️ Editar caso ' + c.id;
    $('msEApto').value = c.apto; $('msEEstado').value = estadoNuevo || c.estado; $('msEN').value = c.n;
    $('msEFechaUltimo').value = c.fechaUltimo || ''; $('msEInfraccion').value = c.infraccion; $('msEHistorial').value = c.historial;
    $('msENorma').value = c.norma; $('msEReunion').value = c.reunion || ''; $('msEFechaReunion').value = c.fechaReunion || '';
    $('msESancion').value = c.sancion || ''; $('msENotas').value = c.notas || ''; $('msEPublicar').checked = c.publicar !== false;
    const dl = $('msReuniones'); dl.textContent = '';
    st.casos.map(function (x) { return x.reunion; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; })
      .forEach(function (x) { const o = el('option'); o.value = x; dl.appendChild(o); });
    mostrarCamposMulta();
    $('modal-ms-caso').classList.remove('hidden');
  }
  async function guardarCaso() {
    const c = st.editando; if (!c) return;
    const btn = $('btnMsEGuardar');
    btn.disabled = true; btn.textContent = 'Guardando...';
    try {
      const r = await A.apiPost({ action: 'msGuardar', id: c.id, apto: $('msEApto').value.trim(), estado: $('msEEstado').value,
        n: $('msEN').value, fechaUltimo: $('msEFechaUltimo').value, infraccion: $('msEInfraccion').value.trim(),
        historial: $('msEHistorial').value, norma: $('msENorma').value.trim(), reunion: $('msEReunion').value.trim(),
        fechaReunion: $('msEFechaReunion').value, sancion: $('msESancion').value.trim(), notas: $('msENotas').value.trim(),
        publicar: $('msEPublicar').checked });
      if (!r || !r.ok) { aviso((r && r.error) || 'No se pudo guardar.', 'err'); return; }
      $('modal-ms-caso').classList.add('hidden');
      st.editando = null;
      aviso('Caso ' + r.id + ' guardado.', 'ok');
      cargar();
    } catch (e) {
      aviso('No se pudo guardar: ' + (e.message || e), 'err');
    } finally {
      btn.disabled = false; btn.textContent = 'Guardar cambios';
    }
  }

  async function sembrar() {
    const btn = $('btnMsSembrar');
    btn.disabled = true;
    try {
      const r = await A.apiPost({ action: 'msSembrar' });
      if (!r || !r.ok) { aviso((r && r.error) || 'No se pudo cargar.', 'err'); return; }
      aviso('Se cargaron ' + r.cargados + ' casos. Revíselos y corrija lo que haga falta.', 'ok');
      cargar();
    } finally { btn.disabled = false; }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('btnNavMultas')) return;
    $('btnNavMultas').addEventListener('click', abrirPestana);
    OTRAS.forEach(function (p) { const b = $(p[0]); if (b) b.addEventListener('click', cerrarPestana); });
    $('btnMsActualizar').addEventListener('click', cargar);
    $('msFiltroEstado').addEventListener('change', pintar);
    $('msFiltroApto').addEventListener('input', pintar);
    $('btnMsNuevoComparendo').addEventListener('click', function () { abrirComparendo(''); });
    $('btnMsSembrar').addEventListener('click', sembrar);
    $('msCTipo').addEventListener('change', mostrarNorma);
    $('btnMsCCancelar').addEventListener('click', function () { $('modal-ms-comparendo').classList.add('hidden'); });
    $('btnMsCGuardar').addEventListener('click', guardarComparendo);
    $('msEEstado').addEventListener('change', mostrarCamposMulta);
    $('btnMsECancelar').addEventListener('click', function () { $('modal-ms-caso').classList.add('hidden'); st.editando = null; });
    $('btnMsEGuardar').addEventListener('click', guardarCaso);
  });

  window.MSA = { st: st, pintar: pintar, abrirCaso: abrirCaso, abrirPestana: abrirPestana };
})();
