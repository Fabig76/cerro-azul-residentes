// CA.api: reintentos solo cuando se piden (lecturas) y solo por lentitud o fallo de red.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JS = fs.readFileSync(path.resolve(__dirname, '../js/common.js'), 'utf-8');

function cargar(fetchImpl) {
  const win = { CA_CONFIG: { url: 'https://x/exec' } };
  const nav = { onLine: true };
  new Function('window', 'navigator', 'fetch', 'document', JS)(win, nav, fetchImpl, { addEventListener() {} });
  return win.CA;
}
const ok = () => Promise.resolve({ status: 200, text: () => Promise.resolve('{"ok":true}') });
const lento = (url, o) => new Promise((res, rej) => o.signal.addEventListener('abort', () => { const e = new Error('abort'); e.name = 'AbortError'; rej(e); }));

describe('CA.api reintentos', () => {
  it('lectura lenta: reintenta y avisa', async () => {
    let n = 0; const avisos = [];
    const CA = cargar((u, o) => (++n < 3 ? lento(u, o) : ok()));
    const r = await CA.api({ action: 'adminBuscar' }, { method: 'GET', timeoutMs: 20, reintentos: 2, onReintento: (a, b) => avisos.push(a + '/' + b) });
    expect(r.ok).toBe(true);
    expect(n).toBe(3);
    expect(avisos).toEqual(['2/3', '3/3']);
  });
  it('sin reintentos (escrituras): falla al primer timeout', async () => {
    let n = 0;
    const CA = cargar((u, o) => { n++; return lento(u, o); });
    await expect(CA.api({ action: 'adminGuardar' }, { timeoutMs: 20 })).rejects.toThrow(/tardó demasiado/);
    expect(n).toBe(1);
  });
  it('no reintenta respuestas inválidas del servidor', async () => {
    let n = 0;
    const CA = cargar(() => { n++; return Promise.resolve({ status: 500, text: () => Promise.resolve('<html>') }); });
    await expect(CA.api({ action: 'x' }, { reintentos: 2 })).rejects.toThrow(/no respondió correctamente/);
    expect(n).toBe(1);
  });
});
