// dic-2026: elementos con 1 día de anticipación; mudanzas completas siguen con 2.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CODIGO = fs.readFileSync(path.resolve(__dirname, '../apps-script/Codigo.gs'), 'utf-8');
const APP = fs.readFileSync(path.resolve(__dirname, '../js/app.js'), 'utf-8');
const ctx = vm.createContext({ console, Logger: { log() {} } });
vm.runInContext(CODIGO, ctx);

describe('anticipación por tipo', () => {
  it('backend: elementos 1 día; mudanza completa y tipo vacío 2 días', () => {
    expect(ctx.mudDiasAnticipacion_('SalidaElementos')).toBe(1);
    expect(ctx.mudDiasAnticipacion_('IngresoElementos')).toBe(1);
    expect(ctx.mudDiasAnticipacion_('Salida')).toBe(2);
    expect(ctx.mudDiasAnticipacion_('Ingreso')).toBe(2);
    expect(ctx.mudDiasAnticipacion_('')).toBe(2);
    expect(ctx.mudDiasAnticipacion_(undefined)).toBe(2);
  });
  it('frontend usa la misma regla y envía el tipo al consultar horarios', () => {
    const f = new Function(APP.match(/const MUDANZAS_ANTICIPACION_DIAS_FRONTEND[\s\S]*?\n}\n/)[0] + '; return mudDiasAnticipacion;')();
    expect(f('SalidaElementos')).toBe(1);
    expect(f('IngresoElementos')).toBe(1);
    expect(f('Salida')).toBe(2);
    expect(f('')).toBe(2);
    expect(APP).toMatch(/action: 'dispMudanzas'[\s\S]{0,200}tipo: this\.getTipo\(\)/);
  });
  it('el backend valida con la anticipación del tipo al crear la reserva', () => {
    expect(CODIGO).toMatch(/const diasAnt = mudDiasAnticipacion_\(tipoMudanza\)/);
    expect(CODIGO).toMatch(/dispMudanzas\(torre, ascensor, desde, hasta, tipo\)/);
  });
});
