// BUGFIX-MORA-SALON: la mora del salón se lee por ENCABEZADO, no por columna fija.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CODIGO = fs.readFileSync(path.resolve(__dirname, '../apps-script/Codigo.gs'), 'utf-8');

function ctxCon(cartera) {
  const control = [['ID', 'Periodo', 'Pestaña', 'Corte', 'Estado'], ['x', '2026-10', 'Mes', '2026-10-31', 'ACTIVO']];
  const hoja = (d) => ({ getDataRange: () => ({ getValues: () => d }) });
  const ss = { getSheetByName: (n) => (n === '_Control' ? hoja(control) : n === 'Mes' ? hoja(cartera) : null) };
  const ctx = vm.createContext({ console, Logger: { log() {} }, SpreadsheetApp: { openById: () => ss } });
  vm.runInContext(CODIGO, ctx);
  return ctx;
}

const TITULOS = [['CONJUNTO'], ['Informe cartera']];

describe('verificarMoraApto', () => {
  it('formato nuevo (con columnas tercero y tipoloc): un saldo de $321 NO es mora', () => {
    const ctx = ctxCon([...TITULOS,
      ['numero', 'tercero', 'tipoloc', 'nombre', 'CUOTAS DE ADMINISTRACION', 'SANCIONES', 'anticip', 'valor admon', 'total cartera', 'meses prom'],
      ['1913', '1913', 'APARTAMENTOS', '1913 X', 321, 0, 0, 205800, 321, 0],
      ['2001', '2001', 'APARTAMENTOS', '2001 Y', 900000, 0, 0, 205800, 900000, 4]]);
    expect(ctx.verificarMoraApto('1913')).toMatchObject({ enMora: false, mesesProm: 0, totalCartera: 321 });
    expect(ctx.verificarMoraApto('2001')).toMatchObject({ enMora: true, mesesProm: 4 });
  });

  it('formato anterior (sin esas columnas) sigue funcionando', () => {
    const ctx = ctxCon([...TITULOS,
      ['numero', 'nombre', 'CUOTAS', 'anticip', 'valor admon', 'total cartera', 'meses prom'],
      ['105', '105 Z', 411600, 0, 205800, 411600, 2]]);
    expect(ctx.verificarMoraApto('105')).toMatchObject({ enMora: true, mesesProm: 2 });
  });

  it('meses decimales se redondean hacia abajo (1,9 meses no es mora)', () => {
    const ctx = ctxCon([...TITULOS,
      ['numero', 'nombre', 'CUOTAS', 'anticip', 'valor admon', 'total cartera', 'meses prom'],
      ['306', '306 W', 390000, 0, 205800, 390000, 1.9]]);
    expect(ctx.verificarMoraApto('306')).toMatchObject({ enMora: false, mesesProm: 1 });
  });

  it('si la cartera no tiene los encabezados, no bloquea a nadie', () => {
    const ctx = ctxCon([...TITULOS, ['otra', 'cosa'], ['1913', 5]]);
    expect(ctx.verificarMoraApto('1913').enMora).toBe(false);
  });
});
