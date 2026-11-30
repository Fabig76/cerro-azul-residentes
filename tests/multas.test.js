// Multas y sanciones: pestaña del Sheet, flujo 1 → 2 → 3 → Multado y vista de propietarios.
import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = (...p) => path.resolve(__dirname, '..', ...p);
const CODIGO = fs.readFileSync(raiz('apps-script/Codigo.gs'), 'utf-8');
// La semilla real no está en el repo; para las pruebas se usa una ficticia con la misma forma.
const SEMILLA = `var MS_SEMILLA = [].concat(
  Array.from({ length: 5 }, (_, i) => ({ apto: String(100 + i), estado: 'Multado', n: 3, reunion: 'Consejo A', fechaReunion: '2026-09-30', fechaUltimo: '2026-09-20', infraccion: 'X', historial: '2026-09-20 · X', norma: 'N' })),
  Array.from({ length: 7 }, (_, i) => ({ apto: String(200 + i), estado: 'Multado', n: 4, reunion: 'Consejo B', fechaReunion: '2026-11-27', fechaUltimo: '2026-11-11', infraccion: 'Y', historial: '2026-11-11 · Y', norma: 'N' })),
  Array.from({ length: 5 }, (_, i) => ({ apto: String(300 + i), estado: '2 comparendos', n: 2, reunion: '', fechaReunion: '', fechaUltimo: '2026-10-01', infraccion: 'Z', historial: '2026-10-01 · Z', norma: 'N' }))
);`;

// Hoja en memoria con la API mínima de SpreadsheetApp que usa el módulo.
function hojaFalsa() {
  const filas = [];
  const rango = (r, c, nr, nc) => ({
    setValues: (v) => { for (let i = 0; i < v.length; i++) { filas[r - 1 + i] = filas[r - 1 + i] || []; for (let j = 0; j < v[i].length; j++) filas[r - 1 + i][c - 1 + j] = v[i][j]; } return rango(r, c, nr, nc); },
    getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => ((filas[r - 1 + i] || [])[c - 1 + j] ?? ''))),
    setFontWeight: () => rango(r, c, nr, nc), setNumberFormat: () => rango(r, c, nr, nc), setWrap: () => rango(r, c, nr, nc)
  });
  return { filas, getLastRow: () => filas.length, getMaxRows: () => 1000, setFrozenRows: () => {}, getRange: rango };
}

let ctx, hojas, verif, bitacora, cache, props;
beforeEach(() => {
  hojas = {};
  verif = { ok: true, apto: '402', nombreProp: 'Ana Pérez' };
  bitacora = [];
  cache = {};
  props = {};
  const ss = { getSheetByName: (n) => hojas[n] || null, insertSheet: (n) => (hojas[n] = hojaFalsa()) };
  ctx = vm.createContext({
    console, Logger: { log: () => {} },
    SpreadsheetApp: { openById: () => ss },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    Utilities: { formatDate: (d) => d.toISOString().slice(0, 16).replace('T', ' ') },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: (k) => { delete cache[k]; } }) }
  });
  vm.runInContext(CODIGO, ctx);
  vm.runInContext(SEMILLA, ctx);
  ctx.__verif = () => verif;
  ctx.__bit = (...a) => bitacora.push(a);
  vm.runInContext('ecVerificarAcceso = function () { return __verif(); }; registrarBitacora_ = function () { __bit.apply(null, arguments); };', ctx);
});

const hoja = () => hojas['Multas y sanciones'];

describe('pestaña "Multas y sanciones"', () => {
  it('se crea sola con sus encabezados la primera vez', () => {
    const r = ctx.msListar();
    expect(r.ok).toBe(true);
    expect(r.vacia).toBe(true);
    expect(hoja().filas[0]).toEqual(Array.from(vm.runInContext('MS_HEADERS', ctx)));
    expect(r.tipos.length).toBeGreaterThan(5);
  });

  it('sin el archivo de semilla, la carga inicial no hace nada', () => {
    vm.runInContext('MS_SEMILLA = undefined;', ctx);
    expect(ctx.msSembrar().ok).toBe(false);
  });

  it('el repositorio público no trae datos reales de apartamentos', () => {
    expect(CODIGO).not.toMatch(/MS_SEMILLA\s*=\s*\[/);
  });

  it('segundo lote (1 comparendo): se carga una sola vez y salta apartamentos que ya tienen caso', () => {
    ctx.msSembrar();
    vm.runInContext("var MS_SEMILLA_UNO = [{ apto: '100', estado: '1 comparendo', n: 1, fechaUltimo: '2026-08-01', infraccion: 'X', historial: '2026-08-01 · X', norma: 'N' }, { apto: '990', estado: '1 comparendo', n: 1, fechaUltimo: '2026-08-02', infraccion: 'Y', historial: '2026-08-02 · Y', norma: 'N' }];", ctx);
    expect(ctx.msListar().pendientes).toBe(1);          // el 100 ya tiene caso
    const r = ctx.msSembrar();
    expect(r).toMatchObject({ ok: true, cargados: 1 });
    const casos = ctx.msListar();
    expect(casos.pendientes).toBe(0);
    expect(casos.casos.length).toBe(18);
    expect(new Set(casos.casos.map((c) => c.id)).size).toBe(18);   // IDs sin repetir
    expect(ctx.msSembrar().ok).toBe(false);
  });

  it('la carga inicial solo funciona con la pestaña vacía', () => {
    const r = ctx.msSembrar();
    expect(r.ok).toBe(true);
    expect(r.cargados).toBe(vm.runInContext('MS_SEMILLA.length', ctx));
    expect(ctx.msSembrar().ok).toBe(false);
    const casos = ctx.msListar().casos;
    const multados = casos.filter((c) => c.estado === 'Multado');
    expect(multados.length).toBe(12);
    expect(multados.every((c) => c.reunion && /^\d{4}-\d{2}-\d{2}$/.test(c.fechaReunion))).toBe(true);
    expect(multados.every((c) => c.n >= 3)).toBe(true);
  });
});

describe('flujo de comparendos', () => {
  it('1 → 2 → 3 sobre el mismo caso abierto, y luego Multado con la reunión del Consejo', () => {
    const p = { apto: '1503', fecha: '2026-12-01', tipo: 'ruido' };
    expect(ctx.msAgregarComparendo(p)).toMatchObject({ ok: true, estado: '1 comparendo', n: 1, nuevo: true });
    expect(ctx.msAgregarComparendo({ ...p, fecha: '2026-12-05', tipo: 'ropa' })).toMatchObject({ estado: '2 comparendos', n: 2, nuevo: false });
    const r3 = ctx.msAgregarComparendo({ ...p, fecha: '2026-12-09' });
    expect(r3).toMatchObject({ estado: '3 comparendos', n: 3 });
    let c = ctx.msListar().casos.find((x) => x.id === r3.id);
    expect(c.historial.split('\n').length).toBe(3);
    expect(c.norma).toMatch(/14\.4/);
    expect(c.norma).toMatch(/14\.1/);
    expect(c.infraccion).toMatch(/Ruido/);
    expect(c.fechaUltimo).toBe('2026-12-09');

    // Multado sin reunión: se rechaza
    expect(ctx.msGuardar({ ...c, estado: 'Multado' }).ok).toBe(false);
    const g = ctx.msGuardar({ ...c, estado: 'Multado', reunion: 'Consejo de Administración, reunión del 15 de diciembre de 2026', fechaReunion: '2026-12-15' });
    expect(g.ok).toBe(true);
    c = ctx.msListar().casos.find((x) => x.id === r3.id);
    expect(c.estado).toBe('Multado');
    expect(c.mes).toBe('2026-12');

    // Un comparendo nuevo después de la multa abre OTRO caso
    const r4 = ctx.msAgregarComparendo({ ...p, fecha: '2027-01-10' });
    expect(r4.nuevo).toBe(true);
    expect(r4.id).not.toBe(r3.id);
  });

  it('valida apartamento, fecha y tipo', () => {
    expect(ctx.msAgregarComparendo({ apto: 'Torre 1', fecha: '2026-12-01', tipo: 'ruido' }).ok).toBe(false);
    expect(ctx.msAgregarComparendo({ apto: '402', fecha: '', tipo: 'ruido' }).ok).toBe(false);
    expect(ctx.msAgregarComparendo({ apto: '402', fecha: '2026-12-01', tipo: 'inventado' }).ok).toBe(false);
  });

  it('neutraliza fórmulas en las celdas', () => {
    ctx.msAgregarComparendo({ apto: '402', fecha: '2026-12-01', tipo: 'otra', detalle: '=IMPORTXML("http://x")' });
    const fila = hoja().filas[1];
    expect(fila[5]).toMatch(/2026-12-01 · =IMPORTXML/);
    expect(fila.every((v) => !/^=/.test(String(v)))).toBe(true);
  });
});

describe('msPublico (portal de propietarios)', () => {
  it('es pública: no pide datos del propietario ni devuelve datos de quien consulta', () => {
    ctx.msSembrar();
    verif = { ok: false, error: 'no debería usarse' };
    const r = ctx.msPublico();
    expect(r.ok).toBe(true);
    expect(r.casos.length).toBe(17);
    expect(r.apto).toBeUndefined();
    expect(r.nombreProp).toBeUndefined();
  });

  it('sin caché: un cambio hecho directamente en el Sheet se ve en la siguiente consulta', () => {
    ctx.msAgregarComparendo({ apto: '450', fecha: '2026-12-01', tipo: 'ruido' });
    expect(ctx.msPublico().casos.length).toBe(1);
    const h = hoja();
    h.filas.push(h.filas[1].map((v, i) => (i === 0 ? 'MS-0099' : i === 1 ? '451' : v)));   // fila pegada a mano
    expect(ctx.msPublico().casos.map((c) => c.apto)).toEqual(['450', '451']);
    expect(cache.ms_publico).toBeUndefined();
  });

  it('no publica filas marcadas NO ni las notas internas', () => {
    ctx.msAgregarComparendo({ apto: '777', fecha: '2026-12-01', tipo: 'ruido', notas: 'Vigilante Gómez' });
    const c = ctx.msListar().casos[0];
    ctx.msGuardar({ ...c, publicar: false });
    ctx.msAgregarComparendo({ apto: '888', fecha: '2026-12-02', tipo: 'ropa', notas: 'secreto' });
    const r = ctx.msPublico({});
    expect(r.casos.map((x) => x.apto)).toEqual(['888']);
    expect(JSON.stringify(r)).not.toMatch(/secreto|Gómez|notas/);
    expect(r.casos[0].historial).toEqual(['2026-12-02 · Ropa u objetos colgados en balcón o fachada']);
  });

  it('agrupa multados por el mes de la reunión del Consejo, más reciente primero', () => {
    ctx.msSembrar();
    const r = ctx.msPublico({});
    const multados = r.casos.filter((c) => c.estado === 'Multado');
    expect(multados.filter((c) => c.mes === '2026-11').length).toBe(7);
    expect(multados.filter((c) => c.mes === '2026-09').length).toBe(5);
    expect(r.casos[0].mes >= r.casos[r.casos.length - 1].mes).toBe(true);
  });
});

describe('enrutamiento y seguridad', () => {
  it('las acciones de edición exigen token de administrador; la consulta de propietarios no', () => {
    for (const a of ['msListar', 'msGuardar', 'msAgregarComparendo', 'msSembrar']) expect(Array.from(vm.runInContext('ACTIONS_ADMIN', ctx))).toContain(a);
    expect(Array.from(vm.runInContext('ACTIONS_ADMIN', ctx))).not.toContain('msPublico');
    expect(CODIGO).not.toMatch(/const MS_R_(SEP|NOV)/); // están en Semilla_multas.gs: no duplicar
  });
  it('la página de propietarios no pinta HTML a partir de datos', () => {
    const js = fs.readFileSync(raiz('js/multas.js'), 'utf-8') + fs.readFileSync(raiz('js/multas-admin.js'), 'utf-8');
    expect(js).not.toMatch(/innerHTML|insertAdjacentHTML|document\.write/);
  });
  it('la portada enlaza "Multas y sanciones" y admin.html carga su script antes de vidrio.js', () => {
    expect(fs.readFileSync(raiz('index.html'), 'utf-8')).toMatch(/href="multas\.html"[\s\S]{0,900}Multas y sanciones/);
    expect(fs.readFileSync(raiz('multas.html'), 'utf-8')).not.toMatch(/msCc|cédula del propietario/i);
    const guiones = [...fs.readFileSync(raiz('admin.html'), 'utf-8').matchAll(/<script src="js\/([\w-]+)\.js/g)].map((m) => m[1]);
    expect(guiones).toEqual(['config', 'common', 'admin', 'multas-admin', 'asistente', 'vidrio']);
  });
});
