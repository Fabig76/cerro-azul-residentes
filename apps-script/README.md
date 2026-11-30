# Backend — Portal Cerro Azul

Archivo único del backend de Apps Script (`Codigo.gs`) que atiende los portales
del Conjunto Cerro Azul PH (NIT 900.770.444, Bello/Niquía): formulario público,
portal del residente, vigilancia, administración, salón social, estado de cuenta
y cartera.

## Despliegue

El backend se publica como **nueva versión del despliegue existente** (nunca un
despliegue nuevo, para no cambiar la URL pública que usan los 7 portales):

1. Abrir el editor de Apps Script de producción.
2. Pegar el contenido de `Codigo.gs`.
3. Implementar → Administrar implementaciones → editar → **Nueva versión**.

**Dos archivos en el editor (desde 30-nov-2026):**

- `Código.gs` = este `Codigo.gs`. Al actualizar el backend, **reemplace solo este archivo**.
- `Semilla_multas.gs` = datos de la carga inicial de Multas y sanciones (`MS_SEMILLA`,
  `MS_SEMILLA_UNO`, `MS_R_SEP`, `MS_R_NOV`). Contiene números de apartamento con sus
  infracciones, así que **no se versiona en este repositorio público**. No lo borre:
  `Codigo.gs` no redefine esas constantes (si las redefiniera, el proyecto no compilaría).

El manifest (`appsscript.json`) define `executeAs: USER_DEPLOYING` y
`access: ANYONE_ANONYMOUS`.

## Acciones expuestas (57)

- actualizarResidente
- adminBorrarReservaMudanza
- adminBuscar
- adminCancelarReservaSalon
- adminGuardar
- adminListarReservasMudanzas
- adminListarReservasSalon
- adminLogin
- adminObtener
- adminVerComprobanteSalon
- cancelarMudanza
- cancelarReservaSalon
- chatAsistente
- clearResidente
- configurarTriggerExpiracion
- dispMudanzas
- dispSalon
- ecConsultar
- ecDescargarFactura
- ecFinalizarCarga
- ecIniciarCarga
- ecPazYSalvo
- ecSubirFacturas
- editarReservaSalon
- getEstadoResidente
- igDescargarActa — informes generales
- igListarActas — informes generales
- igPreparar — informes generales
- listarReservasMudanzasPorNumForm
- listarReservasPorApto
- logout
- lookup
- lookupMatApto
- lookupMatParq
- msAgregarComparendo — multas (admin)
- msGuardar — multas (admin)
- msListar — multas (admin)
- msPublico — multas (pública)
- msSembrar — multas (admin)
- nextId
- ping
- rcConsultar — recuperar N° de formulario
- rcEnviar — recuperar N° de formulario
- registrarResidente
- reservarMudanza
- reservarSalon
- subirComprobanteSalon
- submit
- verificarAccesoSalon
- verificarPropietario
- verificarResidente
- vigilanteBuscarPorPlaca
- vigilanteCheckMudanza
- vigilanteLogin
- vigilanteVerMudanzas
- vigilanteVerReservasSalon
- vigilanteVerResidentes

Las acciones `ms*` de admin exigen el token de sesión (`ACTIONS_ADMIN`). `msPublico` es pública.
Detalle de multas: `docs/spec-multas-sanciones.md`.

## Diagnóstico

`GET ?action=ping` devuelve `{ ok: true, version, tz, hora }`. La versión se
cambia con cada despliegue (`VERSION_BACKEND`).

## Historial

Ver `git log -- apps-script/Codigo.gs`. Versiones de noviembre de 2026:

| `VERSION_BACKEND` | Implementación | Cambio |
|---|---|---|
| `2026-11-30-ms4` | pendiente | Multas: `msPublico` sin caché |
| `2026-11-30-ms2` | 59 | Multas y sanciones públicas |
| `2026-11-30-ms1` | 58 | Módulo Multas y sanciones |
| `2026-11-27-rc1` | 57 | Recuperar N° de formulario |
| `2026-11-21-ig3` | 56 | Informes generales: carpeta fija de actas |
| `2026-11-18-salon1` | 54 | Salón social por día completo |
