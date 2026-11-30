// @vitest-environment jsdom
// Aviso "no tiene sanciones ni comparendos" y fecha de corte (día 30 de cada mes).
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JS = fs.readFileSync(path.resolve(__dirname, '../js/multas.js'), 'utf-8');

beforeAll(() => {
  document.body.innerHTML = '<div id="ms-alert-app"></div><div id="msResumen"></div><input id="msBuscar"><div id="msAviso" class="hidden"></div><div id="msMeses"></div>';
  new Function(JS)();
  window.MS.mostrar({ casos: [{ apto: '1610', estado: '2 comparendos', n: 2, infraccion: 'Ropa', historial: [], mes: '2026-09' }] });
});

function buscar(q) {
  const i = document.getElementById('msBuscar');
  i.value = q;
  window.MS.pintar();
  return document.getElementById('msAviso');
}

describe('fecha de corte', () => {
  it('el 30 de cada mes; antes del 30 usa el corte del mes anterior; febrero usa su último día', () => {
    expect(window.MS.fechaCorte(new Date(2026, 10, 30))).toBe('30 de noviembre de 2026');
    expect(window.MS.fechaCorte(new Date(2026, 11, 10))).toBe('30 de noviembre de 2026');
    expect(window.MS.fechaCorte(new Date(2027, 0, 31))).toBe('30 de enero de 2027');
    expect(window.MS.fechaCorte(new Date(2027, 1, 28))).toBe('28 de febrero de 2027');
    expect(window.MS.fechaCorte(new Date(2027, 2, 5))).toBe('28 de febrero de 2027');
  });
});

describe('aviso al buscar', () => {
  it('apartamento que no está en la lista: muestra el aviso con el número', () => {
    const a = buscar('402');
    expect(a.classList.contains('hidden')).toBe(false);
    expect(a.textContent).toMatch(/Paz y salvo de comparendos/);
    expect(a.querySelector('.ms-cert-apto b').textContent).toBe('402');
    expect(a.textContent).toMatch(/no registra sanciones ni comparendos/);
    expect(a.textContent).toMatch(/Felicitaciones/);
    expect(a.textContent).toMatch(/hasta el \d{1,2} de \w+ de \d{4}\./);
  });
  it('apartamento que sí está: no muestra el aviso y sí su tarjeta', () => {
    const a = buscar('1610');
    expect(a.classList.contains('hidden')).toBe(true);
    expect(document.querySelectorAll('.ms-caso').length).toBe(1);
  });
  it('mientras escribe (menos de 3 dígitos) no muestra el aviso', () => {
    expect(buscar('16').classList.contains('hidden')).toBe(true);
  });
});
