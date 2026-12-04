// AUD-T11: helpers compartidos por los 8 portales. No depende de ningún otro script.
(function () {
  const url = window.CA_CONFIG && window.CA_CONFIG.url;
  if (!url) console.error('[CA] Falta js/config.js antes de common.js');

  function escapeHtml(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function hoyLocal() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Una llamada al backend. Para LECTURAS se puede pedir opts.reintentos (n.º de
  // intentos extra): si Google tarda más de opts.timeoutMs en arrancar el script
  // o la conexión falla, se reintenta. Nunca usar reintentos en escrituras.
  async function api(payload, opts) {
    opts = opts || {};
    const reintentos = Math.max(0, opts.reintentos | 0);
    for (let intento = 0; ; intento++) {
      try {
        return await apiUnaVez(payload, opts);
      } catch (e) {
        const reintentable = e && (e.lento || e.name === 'TypeError');
        if (!reintentable || intento >= reintentos) throw e;
        if (typeof opts.onReintento === 'function') opts.onReintento(intento + 2, reintentos + 1);
      }
    }
  }

  async function apiUnaVez(payload, opts) {
    const method = opts.method || 'POST';
    const timeoutMs = opts.timeoutMs || 45000;
    if (navigator.onLine === false) throw new Error('Sin conexión a internet. Revise su red e intente de nuevo.');
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const target = method === 'GET' ? url + '?' + new URLSearchParams(payload).toString() : url;
      const r = await fetch(target, {
        method: method,
        body: method === 'POST' ? JSON.stringify(payload) : undefined,
        headers: method === 'POST' ? { 'Content-Type': 'text/plain;charset=UTF-8' } : undefined,
        redirect: 'follow',
        signal: ctl.signal
      });
      const text = await r.text();
      let j;
      try { j = JSON.parse(text); } catch (e) {
        throw new Error('El servidor no respondió correctamente (HTTP ' + r.status + '). Intente de nuevo en unos minutos.');
      }
      if (j && j.ok === false && /Sesión no válida/.test(String(j.error || '')) && typeof opts.onSesionExpirada === 'function') {
        opts.onSesionExpirada();
      }
      return j;
    } catch (e) {
      if (e && e.name === 'AbortError') {
        const err = new Error('El servidor tardó demasiado en responder. Intente de nuevo.');
        err.lento = true;
        throw err;
      }
      throw e;
    } finally { clearTimeout(t); }
  }

  // INF-T1: lee un archivo JSON publicado junto al portal (p. ej. data/informes.json), sin caché.
  async function getJson(path, opts) {
    opts = opts || {};
    const timeoutMs = opts.timeoutMs || 20000;
    if (navigator.onLine === false) throw new Error('Sin conexión a internet. Revise su red e intente de nuevo.');
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const r = await fetch(path + (path.indexOf('?') === -1 ? '?' : '&') + 't=' + Date.now(), { cache: 'no-store', signal: ctl.signal });
      if (!r.ok) throw new Error('No se encontró la información (HTTP ' + r.status + ').');
      const text = await r.text();
      try { return JSON.parse(text); } catch (e) { throw new Error('La información publicada no tiene un formato válido.'); }
    } catch (e) {
      if (e && e.name === 'AbortError') throw new Error('La información tardó demasiado en cargar. Intente de nuevo.');
      throw e;
    } finally { clearTimeout(t); }
  }

  async function withBusy(btn, textoOcupado, fn) {
    if (!btn) return fn();
    const original = btn.textContent;
    btn.disabled = true; btn.textContent = textoOcupado || 'Procesando...';
    try { return await fn(); }
    finally { btn.disabled = false; btn.textContent = original; }
  }

  window.CA = Object.freeze({ url: url, escapeHtml: escapeHtml, hoyLocal: hoyLocal, api: api, getJson: getJson, withBusy: withBusy });
})();
