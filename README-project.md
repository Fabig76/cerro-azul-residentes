> Nota (30-nov-2026): la versión vigente del backend es `apps-script/Codigo.gs` (`VERSION_BACKEND` = `2026-11-30-ms4`). Las referencias a V34…V47 de este documento son históricas. Las novedades de noviembre están en la sección «Portales y funciones nuevas (nov 2026)».

# Cerro Azul — Formulario Público de Residentes

Aplicación web estática (HTML/CSS/JS) servida desde GitHub Pages, con
backend en Google Apps Script y base de datos en Google Sheets.

**URL producción:** https://fabig76.github.io/cerro-azul-residentes/

## ¿Qué hace?

Formulario público obligatorio (Ley 1581/2012 y Decreto 768/2025) para
que los residentes de la Urbanización Cerro Azul (NIT 900770444,
Bello / Niquía, Colombia) actualicen sus datos y los de su familia,
vehículos, mascotas y contactos de emergencia. Reemplaza el formato
impreso en PDF.

**Selector de tema claro/oscuro** (13-Oct-2026, commit `dba2e79`):
el header del portal principal incluye un botón circular en la
esquina superior derecha que alterna entre modo claro y modo oscuro.
La elección se guarda en `localStorage` y se detecta automáticamente
la preferencia del sistema operativo. Solo afecta el portal principal
por ahora; los demás portales se actualizarán tras validación.
Ver `docs/CHANGELOG-BUGFIXES.md` entrada REDISENO-TEMA-OSCURO.

## Tres módulos del formulario (pestañas)

  · **📝 Enviar / Crear registro** — alta de un nuevo apartamento
    (genera CA-XXXX, ~150 campos, deduplicado por apartamento)
  · **✏️ Editar mi registro** — modificación de un registro existente
    usando CA-XXXX + N° de apto
  · **🚚 Agendar mudanza** (sept 2026) — reserva de ascensor para
    mudanzas con validación de cédula del propietario

## Portales y funciones nuevas (nov 2026)

| Función | Dónde | Acceso | Detalle |
|---|---|---|---|
| **Informes contables** | `informes.html` | Propietarios | Informe mensual del contador (PDF) y mapa de gastos. Ver `docs/INFORMES-PROCEDIMIENTO-MENSUAL.md` |
| **Informes generales** | `informes-generales.html` | Propietarios (N° formulario + apto + cédula) | Actas de asamblea por año, en PDF, desde una carpeta **privada** de Drive (`igListarActas`, `igDescargarActa`). No incluye los informes contables, que tienen su propio botón |
| **Recuperar N° de formulario** | Portada (`index.html#recuperar`) | Pública | Solo con el N° de apto (sin torre). Muestra el correo registrado parcialmente oculto y, si la persona lo confirma, envía el código a ese correo (`rcConsultar`, `rcEnviar`). Límites: 10 consultas/hora por apto, 1 envío cada 10 min, 3 por día, 40 por hora en todo el portal |
| **Salón social por día completo** | `salon-social.html` | Residentes | Un solo turno «Día completo», de 8 a. m. a 10 p. m., por $125.000 y una reserva por día. Las reservas antiguas de «Tarde» siguen válidas |
| **Mantenimientos** | Botón en la portada | Pública | Enlace al portal `cerro-azul-mantenimiento` |
| **Multas y sanciones** | `multas.html` + pestaña ⚖️ en `admin.html` | **Pública** (lectura); admin con token | Lista por mes de multados por el Consejo y de apartamentos con comparendos. Paz y salvo de comparendos al buscar un apto sin casos. Datos en la pestaña «Multas y sanciones» del Sheet. Ver `docs/spec-multas-sanciones.md` |

## Portal administrativo (sept 2026, V20 desplegado 26-Sept-2026)

  · **URL:** https://fabig76.github.io/cerro-azul-residentes/admin.html
  · Permite al admin buscar, ver y editar TODOS los registros sin
    necesidad del código CA-XXXX generado
  · Solo requiere contraseña (configurada en Sheet → Config!B1,
    valor definido por el administrador; no aparece en esta guía).
  · Busca por apto, nombre, cédula, correo, celular o CA-XXXX
  · Edita los 143 campos del registro (básicos, residentes, vehículos,
    mascotas, emergencias, etc.)
  · **4 pestañas de gestión:**
    · 👥 Residentes: buscar y editar registros
    · 📦 Mudanzas: ver reservas con filtro "Próximos N días" (BUGFIX-011)
    · 🏛️ Salón Social: ver y cancelar reservas
    · ⚖️ Multas y sanciones (nov 2026): registrar comparendos (1 → 2 → 3),
      marcar multado con la reunión del Consejo, editar y ocultar casos
  · **IMPORTANTE:** NO elimina filas del Sheet. Solo edita.

## Portal de vigilancia (sept 2026, V19 desplegado 26-Sept-2026)

  · **URL:** https://fabig76.github.io/cerro-azul-residentes/vigilantes.html
  · Para el personal de vigilancia del conjunto
  · Solo consulta datos + marca checks de mudanzas (no edita registros)
  · Contraseña separada del admin (Sheet → Config!B2, valor
    definido por el administrador; no aparece en esta guía).
  · Ve datos SÍ: nombre, CC, vehículos, mascotas, parqueaderos,
    residentes, encargado, inmobiliaria
  · Ve datos NO: correo, celular, teléfono (privacidad)
  · Marca check de mudanzas con su nombre para auditoría
  · Pestaña especial "🚗 Buscar por placa" para incidentes vehiculares
    (búsqueda parcial, case-insensitive, devuelve apto+propietario)
  · **BUGFIX-010 / SEG-001 resuelto (V19):** el backend ya NO envía
    `numForm`, `ccProp`, `firmaNom`, `firmaCC` ni `residentes[].cc` en
    el JSON de `vigilanteVerResidentes` (Ley 1581/2012). Ver
    `docs/CHANGELOG-BUGFIXES.md` BUGFIX-010.

## Portal de estado de cuenta (sept 2026, V18 desplegado 26-Sept-2026)

  · **URL propietario:** https://fabig76.github.io/cerro-azul-residentes/estado-cuenta.html
  · **URL cargador admin:** https://fabig76.github.io/cerro-azul-residentes/cartera-admin.html
  · Los propietarios consultan su estado de cuenta, sus últimos pagos y
    descargan su factura y paz y salvo (Ley 1581/2012)
  · Login con CA-XXXX + N° apto + cédula (reutiliza `verificarPropietario`)
  · Paz y salvo solo si `total cartera < tolerancia` (saldo ≤ $1.000),
    y SOLO para diligencia "Propietario"
  · El cargador admin sube el Excel de cartera + PDF unificado (625
    facturas) que entrega el contador; el sistema los divide por REF.PAGO
  · **V18 Apps Script desplegado 26-Sept-2026 12:15** (95 funciones:
    70 Codigo.gs + 25 ec* del módulo). URL /exec preservada.
  · **BUGFIX-009 resuelto:** 6 endpoints `ec*` ahora enrutados en
    `doPost`. Antes de V18, el portal mostraba
    "Diligencia como debe ser Propietario, Tenedor / Otro (Encargado/Admin)."
    porque `ecConsultar` caía al default `submitRecord()`. Ver
    `docs/CHANGELOG-BUGFIXES.md` y `docs/sesion-bugfix-009.md`.
  · Ver `docs/spec-estado-cuenta.md` y `docs/proyecto-estado-cuenta.md`

## Stack

  · Frontend: HTML/CSS/JS vanilla en GitHub Pages
  · Backend: Apps Script Web App (`doPost` + `doGet`) — **V20 desplegado**
  · BD: Google Sheets (`Base datos Cerro azul fomato`)
  · Pestañas del Sheet principal (`Base datos Cerro azul fomato`):
    · `Registros` (143 cols, datos de residentes)
    · `Maestros` (26 cols, configuración)
    · `Mudanzas` (19 cols, reservas — sept 2026)
    · `Config` (admin password — sept 2026)
    · `salon social` (reservas del salón)
    · `Bitacora` (auditoría de cambios)
    · `Multas y sanciones` (16 cols, casos de comparendos y multas — nov 2026;
      se crea sola desde el portal administrativo)
  · Sheet separado `Cartera` (estado de cuenta — sept 2026):
    · pestaña por mes (`Agosto 2026`, `Septiembre 2026`, …)
    · `_Control`, `Pagos`, `PazYSalvos`
  · Sin servidor propio, sin base de datos externa

## Backend Apps Script — versión vigente (30-nov-2026)

- `VERSION_BACKEND` en el repo: **`2026-11-30-ms4`**. Verificar con `?action=ping`.
- Implementación en producción al 30-nov-2026, 13:19: **versión 59** (`ms2`).
  Instalar `ms4` para que los cambios hechos a mano en el Sheet se vean sin
  esperar 2 minutos.
- El proyecto de Apps Script tiene **dos archivos**:
  - `Código.gs`: copia de `apps-script/Codigo.gs`;
  - `Semilla_multas.gs`: datos de la carga inicial de multas. **No está en este
    repositorio público.** Al actualizar el backend, reemplace solo `Código.gs`.
- Despliegue: siempre **«Nueva versión»** de la misma implementación, nunca una
  implementación nueva, para no cambiar la URL.

| Versión | Fecha | Cambio |
|---|---|---|
| `2026-11-30-ms4` | 30-nov-2026 | Multas: página pública sin caché |
| `2026-11-30-ms2` (v59) | 30-nov-2026 | Multas y sanciones públicas |
| `2026-11-30-ms1` (v58) | 30-nov-2026 | Módulo Multas y sanciones |
| `2026-11-27-rc1` (v57) | 27-nov-2026 | Recuperar N° de formulario |
| `2026-11-21-ig3` (v56) | 21-nov-2026 | Informes generales (actas) |
| `2026-11-18-salon1` (v54) | 18-nov-2026 | Salón social por día completo |

## Backend Apps Script — historial anterior (hasta oct 2026)

> ⚠️ **Fuente de verdad de versiones:** este archivo puede quedar desactualizado.
> Para la versión vigente, consultar `apps-script/README.md` (cabecera + tabla) y
> `docs/CHANGELOG-BUGFIXES.md`. Resumen a 25-Oct-2026:

- **Apps Script ID:** `1oFGVHJUBxh_MN2m1eZsyGNfP6LbyboPdATx78ZPPTUOvJzd4Ik-5y6mp`
- **URL preservada:** `https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec`
- **Última versión desplegada: V47 (25-Oct-2026)** — Apps Script "Versión 45"
  · 248.532 bytes, 5.422 líneas
  · MD5: `9855d2dc09967c26a3ee8ef79bfbea55`
  · Drive V47: `Codigo_V47_BUGFIX-028_FIXEMAIL_20261025.gs` (ID `16jVhaU-wGF2NaS3_ZxfcIH_QaYuEBB7P`)
  · Link: https://drive.google.com/file/d/16jVhaU-wGF2NaS3_ZxfcIH_QaYuEBB7P/view
  · BUGFIX-028: envío del código CA-XXXX al correo del propietario + H-17
    (off-by-one en `clearResidente`) + H-13/H-14 (portal del residente).

> **Nota V47 (25-Oct-2026):** el envío de correo usa `GmailApp` con
> remitente `urb.cerroazul@gmail.com` (no `admin@urbcerroazul.com`, que
> no entregaba por ser dominio nuevo sin DKIM/DMARC). Verificado en
> producción: correo entregado a propietario y admin en los 3 flujos
> (registro, salón social, mudanzas). Detalle en
> `docs/CHANGELOG-BUGFIXES.md` BUGFIX-028.

### Historial de deploys recientes

| Versión | Hora | BUGFIX | Descripción |
|---------|------|--------|-------------|
| V47 | 25-Oct-2026 | BUGFIX-028 | Envío de correo (código CA-XXXX) + H-17 + H-13/H-14 |
| V42 | 25-Oct-2026 | BUGFIX-027 | Repara portal del residente (H-13) + evita borrado de datos (H-14) |
| V41 | 20-Oct-2026 | BUGFIX-026 | listar/cancelar reservas propias de mudanzas |
| V40 | 09-Oct-2026 | BUGFIX-025 | Límite 1 mudanza por torre/día |
| V36 | 08-Oct-2026 | BUGFIX-023 | Torre 2 en lookup de matrículas (185 aptos nuevos) |
| V35 | 05-Oct-2026 | BUGFIX-022 | Restaurar módulo de Estado de Cuenta (478 líneas) |
| V34 | 05-Oct-2026 | BUGFIX-021 | adminVerComprobanteSalon devuelve tieneComprobante: true |
| V33 | 05-Oct-2026 | BUGFIX-020 | Cédula del propietario en "Editar mi registro" |
| V32 | 05-Oct-2026 | BUGFIX-019 v2 | Token con PropertiesService |
| V31 | 05-Oct-2026 | BUGFIX-019 | Token de sesión admin/vigilante |
| V30 | 05-Oct-2026 | BUGFIX-018 | getEstadoResidente sin numForm/nombres/propietario |
| V29 | 05-Oct-2026 | BUGFIX-017 | Quitar CA-XXXX del error de duplicado |
| V20 | 26-Sept-2026 13:10 | BUGFIX-011 | Admin mudanzas: filtro "Próximos N días" (paridad vigilante) |
| V19 | 12:37 | BUGFIX-010 | SEG-001: backend vigilante NO envía credenciales de edición |
| V18 | 12:15 | BUGFIX-009 | Routing 6 endpoints `ec*` en `doPost` (portal estado cuenta) |

Ver `docs/CHANGELOG-BUGFIXES.md` para el detalle completo de cada fix.

## Documentación

  · `GUIA-PROYECTO.md` — guía técnica completa del proyecto
    (18 secciones + historial)
  · `apps-script/README.md` — instrucciones de despliegue del backend
  · `docs/spec-mudanzas.md` — especificación del módulo de mudanzas
  · `docs/CHANGELOG-BUGFIXES.md` — bugs críticos documentados
  · `docs/TESTING-PROTOCOL.md` — protocolo E2E antes de deploy
  · `docs/manual-llenado-cerro-azul.html` — manual visual para residentes
  · `docs/manual-vigilantes.html` — manual del portal de vigilancia
  · `docs/manual-estado-cuenta.html` — manual del portal contable (propietarios)
  · `docs/manual-residente.html` — manual del portal del residente (auto-registro)
  · `docs/manual-salon-social.html` — manual del portal de reservas del salón
  · `docs/manual-admin.html` — manual del portal administrativo
  · `docs/prompt-notebooklm-video.md` — prompt para generar video instructivo
  · `docs/spec-estado-cuenta.md` — especificación del módulo de estado de cuenta
  · `docs/spec-multas-sanciones.md` — módulo Multas y sanciones (datos, normas,
    privacidad, despliegue y carga inicial)
  · `docs/INFORMES-PROCEDIMIENTO-MENSUAL.md` — publicación mensual de informes contables
  · `docs/proyecto-estado-cuenta.md` — resumen operativo del módulo contable

## Contacto

Administración: urb.cerroazul@gmail.com
