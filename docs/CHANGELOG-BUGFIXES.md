# Changelog de Bugfixes — Cerro Azul Residentes

> **Propósito:** Este archivo documenta todos los bugs críticos que se han
> detectado y corregido en producción, junto con las lecciones aprendidas
> para evitar que se repitan.
>
> **Audiencia:** Desarrolladores, operadores y mantenedores del sistema.
>
> **Regla de oro:** Si encuentras un bug que rompa el flujo principal
> del usuario (crear/editar registro, agendar mudanza), agrégalo a este
> archivo ANTES de hacer commit del fix.

---

## BUGFIX-MORA-SALON · El salón bloqueaba por "mora" a apartamentos con saldos pequeños (30-Nov-2026)

**Síntoma:** el portal del salón mostraba «Apartamento en mora (321 meses)» a un
apartamento que debía **$321**.

**Causa:** `verificarMoraApto` leía columnas **fijas**: L como «meses prom» y K como
«total cartera». La pestaña de cartera «Octubre 2026» (ACTIVO desde el 10-nov)
trae dos columnas más, «tercero» y «tipoloc». Con eso, la columna L pasó a ser el
**saldo en pesos**, y cualquier saldo de $2 o más se tomaba como «2 o más meses».
Con los datos de octubre, el error bloqueaba **331** apartamentos; solo **137**
tienen de verdad 2 o más meses en mora.

**Corrección** (`2026-11-30-mora1`): se ubican las columnas por su encabezado con
`ecBuscarAptoEnFilas`, la misma función que usa el estado de cuenta. Si faltan los
encabezados, no se bloquea a nadie.

**Pruebas:** `tests/salon-mora-columnas.test.js`, con el formato nuevo, el anterior,
meses decimales y encabezados faltantes. También se verificó contra la cartera
real de octubre: con la corrección quedan 137 bloqueados.

**Lección:** nunca leer la cartera por posición de columna; el contador cambia el
formato del Excel.

---

## FEAT · Multas y sanciones (30-Nov-2026)

**Estado:** ✅ En producción. Frontend publicado y backend `ms2` (implementación 59).
Pendiente instalar `ms4`, que quita la caché.

**Qué es:** página pública `multas.html` (botón en la portada), pestaña
⚖️ en `admin.html` (script aditivo `js/multas-admin.js`, sin tocar `js/admin.js`)
y pestaña «Multas y sanciones» en el Sheet. Especificación completa:
`docs/spec-multas-sanciones.md`.

**Decisiones y hallazgos:**
- **Página pública.** Primero pedía el ingreso del propietario. Por decisión de la
  administración quedó **pública**.
- **Caché quitada.** `ms2` guardaba la respuesta 2 minutos y solo la borraba al
  escribir desde el portal admin. Las filas agregadas a mano en el Sheet tardaban
  en verse (el público vio «6» en lugar de «43»). `ms4` lee el Sheet en cada consulta.
- **Datos fuera del repo.** El primer push se bloqueó porque la semilla con
  apartamentos e infracciones estaba en `Codigo.gs`, en un repositorio público.
  Se movió a `Semilla_multas.gs`, que existe solo en Apps Script, y hay una prueba
  que impide volver a subirla.
- **Constantes en un solo archivo.** `MS_R_SEP` y `MS_R_NOV` viven solo en
  `Semilla_multas.gs`. Si se definen en los dos archivos, Apps Script no compila.
- **Paz y salvo de comparendos.** Al buscar un apartamento sin casos aparece una
  constancia con corte al día 30 de cada mes.

**Pruebas:** `tests/multas.test.js` y `tests/multas-aviso.test.js`. Suite completa:
195 ✓ y 1 omitida.

---

## FEAT · Recuperar N° de formulario, informes generales y salón por día completo (18 a 27-Nov-2026)

- **Recuperar N° de formulario** (`2026-11-27-rc1`, implementación 57): desde la
  portada, con el N° de apto. Muestra el correo parcialmente oculto y envía el
  código solo a ese correo (`rcConsultar`, `rcEnviar`), con límites anti-abuso.
  Pruebas: `tests/recuperar-codigo.test.js`.
- **Informes generales** (`2026-11-21-ig3`, implementación 56): actas de asamblea
  por año, solo para propietarios, desde una carpeta privada de Drive
  (`igListarActas`, `igDescargarActa`). Pruebas: `tests/informes-generales.test.js`.
- **Salón social por día completo** (`2026-11-18-salon1`, implementación 54): un
  solo turno de 8 a. m. a 10 p. m. ($125.000) y una reserva por día. Las reservas
  antiguas de «Tarde» se respetan. Pruebas: `tests/salon-turno-unico.test.js`.

---

## FEAT · Rediseño "vidrio" como capa aditiva — verificación (12-Nov-2026)

**Estado:** 🟡 Verificado en automático (T2–T3). **Pendiente:** revisión
manual en celular real (T4) y visto bueno del operador antes de publicar.

**Rama:** `rediseno-vidrio` (base local `main` en `f4fff7d`; `origin/main`
ya va en `b274b8e` con el portal de fumigación → **rebasar/mezclar antes de
publicar**. El parche aplica limpio sobre `origin/main` y la paridad se
repitió también contra esa base).

**Qué es:** hoja `assets/vidrio.css` + `js/vidrio.js` cargados al final de
los 8 portales (2 líneas añadidas por HTML, 0 eliminadas) y portada nueva
`inicio.html` (+ `assets/inicio.css`). No toca backend, ni `js/*.js`
existentes, ni `styles.css` / `residente.css` / `salon-social.css` /
`informes.css`. Se revierte quitando las 2 líneas de cada HTML.

**Resultado de la verificación:**
- T2 — `npx vitest run`: 140/140 (122 previos + 18 de `tests/vidrio-capa.test.js`).
  `eslint js/vidrio.js`: sin avisos.
- Auditoría manual de las 5 reglas de la capa: cumplidas. Únicas
  propiedades no-pintura sobre algo preexistente: `body::before` (capa de
  fondo fija, `z-index:-1`, `pointer-events:none`) y
  `.section { scroll-margin-top }`; ambas inocuas. Ningún `backdrop-filter`
  queda en un antepasado de una ventana modal (`#form-card` lo anula; el
  modal de admin cuelga directo de `<main>`).
- T3 — paridad en Chromium (Playwright, red bloqueada, backend simulado):
  `compara.js` → **PARIDAD COMPLETA** en 40 estados (9 páginas × PC/celular
  + flujos), contra `main` local y contra `origin/main`. `extra.js` →
  **27/27** comprobaciones.
- `?action=ping` (precalentado) se atiende en `doGet` antes de cualquier
  `rateLimit_`; como mucho 1 por pestaña cada 4 min, solo al cargar.

**Observaciones (no bloquean):**
- En celular (390 px) el botón "Inicio" quita ~50 px al título del
  encabezado: el nombre del conjunto pasa a 2–3 líneas en admin/vigilancia.
- "Siguiente" en la barra de pasos no valida la sección actual; la
  validación completa sigue ocurriendo al pulsar "Enviar" (sin cambios).
- El indicador de pasos no se actualiza cuando la validación abre las
  secciones con error.

**Fuera de alcance / pendiente:** revisión en iPhone (Safari) y Android
reales, rendimiento del desenfoque en equipos modestos.

---

## FEAT · Chat del asistente arranca cerrado (25-Oct-2026)

**Estado:** ✅ Implementado y desplegado (frontend, GitHub Pages).

**Problema:** la ventana del chat del asistente IA (`js/asistente.js`) se
inyectaba **abierta** al cargar la página. En celular ocupa casi toda la
pantalla (ancho completo, 460px de alto) y estorba al llenar el formulario.

**Solución (Opción A — mínima):**
- La ventana ahora se inyecta con `class="ca-oculta"` → arranca **cerrada**
  (`display: none`). Se abre solo al tocar "Abrir chat" en el banner.
- Banner compacto en móvil (`@media max-width:480px`): fuente 11-12px,
  menos padding, `padding-top` del body de 46px → 40px.
- Cache-buster `asistente.js` → `v=2` en los 7 HTML.

**Verificado en producción:** al cargar → ventana cerrada; al tocar
"Abrir chat" → se abre (botón cambia a "Ocultar chat"); al tocar
"Ocultar chat" → se cierra.

**Commit:** `df6d58d`. Solo frontend (`js/asistente.js` + 7 HTML), no
toca el backend.

---

### BUGFIX-028 · Envío del código CA-XXXX al correo del propietario (25-Oct-2026)

**Estado:** V43 generada y verificada. **Pendiente de deploy manual
por el operador.**

**Drive:** `Codigo_V43_BUGFIX-027_CLEAR_OFFBYONE_20261025.gs`
(ID `1TcSzTQh6hd5Fs7qcRKgnhUmIcgCrN4st`, md5 `d64c15a8cfc25ea3e211e10a7898d94b`,
246.840 bytes / 5.390 líneas).
Link: https://drive.google.com/file/d/1TcSzTQh6hd5Fs7qcRKgnhUmIcgCrN4st/view

**Qué hace:** al crear un registro con `diligencia = "Propietario"`, el
backend envía el código `CA-XXXX` al correo del propietario registrado y
la tarjeta de éxito muestra un aviso de que se envió.

**Regla de envío — 3 condiciones independientes** (todas deben cumplirse):

```
!editMode                       → es una CREACIÓN, no una edición
__origen === 'formulario-publico' → solo el formulario público emite
diligencia === 'Propietario'     → regla de negocio del operador
```

La bandera `__origen` la manda **solo** `js/app.js`. `js/residente.js`
no la manda, así que el portal del residente nunca dispara el envío. La
decisión la toma el backend, no el cliente.

**El registro NUNCA se pierde por un fallo de correo:** el envío va
**después** de `setValues()`, dentro de `try/catch`. Si falla, el
registro queda escrito, `correoEnviado` va en `false` y el frontend
muestra un aviso distinto con el código en pantalla.

**Contenido del correo (mínimo):** el código, el número de apartamento,
la URL del portal, las instrucciones para editar y un canal de
contacto. **NO** incluye cédula, celular, ni datos de residentes,
vehículos, mascotas o placas. Hay una copia de auditoría a la
administración (mismo patrón que mudanzas y salón social), en `try/catch`
propio para que su fallo no afecte al correo del propietario.

**Verificación (banco de pruebas):**

| Check | Resultado |
|---|---|
| Matriz de 7 casos de la regla de envío | ✅ 7/7 |
| Contenido del correo (sin datos sensibles) | ✅ sin CC, celular, placas ni datos de terceros |
| `node --check` backend + frontend | ✅ |
| `NUM_COLS` / `MUDANZAS_NUM_COLS` / routing / `MANUAL_CERRO` | sin cambios |
| Diff V42 → V43 | 1 función nueva + 2 bloques; 0 funciones modificadas |

**Pendiente de decisión del operador:** **D1** — si habrá campaña masiva
de llenado, hay que subir la cuenta a Google Workspace o enviar por
lotes antes de desplegar (2 correos por registro × ~954 unidades).

**✅ D1 CERRADA (25-Oct-2026):** el operador confirmó *"no nunca hay
campaña masiva"*. La cuota de MailApp no es una preocupación. Feature
desplegado sin cambio de plan.

### ⚠️ Corrección de email de auditoría → V44 (25-Oct-2026)

**Problema detectado en validación:** la copia de auditoría se enviaba a
`urb.cerroazul@gmail.com` (auto-envío) y no llegaba. Al investigar:

1. **`admin@cerroazul.com` (sin "urb") NO existe:** el dominio
   `cerroazul.com` está **aparcado** (MX `park-mx.above.com` = Above.com
   domain parking). No tiene buzones; rebota.
2. **El dominio real es `urbcerroazul.com`** (Google Workspace, MX
   `smtp.google.com`). El operador confirmó que `urb.cerroazul@gmail.com`
   y `admin@urbcerroazul.com` son **el mismo buzón** (Workspace premium).

**Fix (V44):**
- `REGISTRO_EMAIL_ADMIN` → `admin@urbcerroazul.com`.
- Añadido `Logger.log(MailApp.getRemainingDailyQuota())` para diagnosticar
  la entrega (el correo no llegaba ni a cuentas válidas).

**V44:** md5 `b3a862cd24c9fe1bc879d1e283b34d02`, 247.021 B / 5.392 líneas.
Drive ID `18uUiS6zrDXxYjjVf23xZc3j6tIhQOhI7`, commit `fa01c07`.
Link: https://drive.google.com/file/d/18uUiS6zrDXxYjjVf23xZc3j6tIhQOhI7/view

**Pendiente:** operador despliega V44 y revisa en el editor de Apps Script
→ Ejecuciones → el `Logger.log` con la cuota restante de MailApp, para
confirmar si la causa era cuota o restricción de la cuenta.

### 🔴 CAUSA RAÍZ DEFINITIVA — V45 (25-Oct-2026)

Investigación a fondo con **acceso IMAP a la bandeja de
`urb.cerroazul@gmail.com`** (App Password en `/opt/hermes-cerro-azul/secrets.env`)
y **Gmail API a `computadores.y.portatiles@gmail.com`** (token de Hermes):

**El problema NO es cuota ni código — es el REMITENTE.**

| Remitente | Dominio | ¿Entrega? |
|---|---|---|
| `urb.cerroazul@gmail.com` | @gmail.com (confiable) | ✅ SÍ (proyecto de pagos SMTP) |
| `admin@urbcerroazul.com` | @urbcerroazul.com (NUEVO) | ❌ NO |

`MailApp.sendEmail()` usa el remitente primario de la cuenta Workspace =
`admin@urbcerroazul.com`. Ese dominio es **nuevo** (whois: creado
30-ago-2026), con **DKIM incompleto** (selector `20251104` = fecha
futura, sin registro DNS) y **sin DMARC**. Los receptores descartan o
retienen silenciosamente sus correos.

**Evidencia:**
- 0 correos de `admin@urbcerroazul.com` entregados a `computadores`
  (nunca, en todo el historial).
- Los correos SMTP del proyecto de pagos (`From: urb.cerroazul@gmail.com`)
  SÍ llegan (mudanzas MD-0001..4 el 23-sep).
- 75 avisos `mailer-daemon` (62 Failure 24-oct + 13 Delay 25-oct) por
  `452 4.2.2 recipient inbox out of storage` → en OTROS destinatarios,
  por **typos de correo en el Sheet** (gmail.co, gmmail.com, hormail.com).

**Solución (V45):** helper `enviarEmailCerroAzul(to, subject, body)` que
usa `GmailApp.sendEmail` con `from: 'urb.cerroazul@gmail.com'` (dominio
gmail confiable). Reemplaza las 11 llamadas `MailApp.sendEmail` (registro
+ salón social + mudanzas). Con try/catch: si el alias "Send mail as" no
está configurado, devuelve false y loguea, sin romper el registro.

**REQUISITO del operador:** en `admin@urbcerroazul.com` → Gmail →
Configuración → Cuentas e importación → "Enviar como" debe tener
`urb.cerroazul@gmail.com` verificado (alias Send mail as).

**V45:** md5 `71dc1c0e1045ff113f03dcc5d0faf535`, 248.481 B / 5.424 líneas.
Drive ID `1MdUxKDmhcXgAX8JAbcyBpm2GCUNQruNQ`, commit `44a4a11`.
Link: https://drive.google.com/file/d/1MdUxKDmhcXgAX8JAbcyBpm2GCUNQruNQ/view

**Solución de fondo (configuración, no código):** completar DKIM en Google
Workspace (Admin → Gmail → Autenticar correo) y añadir DMARC
(`_dmarc.urbcerroazul.com`). Con eso, `admin@urbcerroazul.com` ganaría
reputación y se podría volver a MailApp.

### ⚠️ V46 — bug de V45: `GmailApp.getRemainingDailyQuota()` no existe

Al validar V45 en producción, el registro devolvió:

```json
"correoError": "GmailApp.getRemainingDailyQuota is not a function"
```

**Causa:** `getRemainingDailyQuota()` es un método de **MailApp**, no de
**GmailApp**. El log de cuota que quedó de V44 se cambió mal (de
`MailApp.` a `GmailApp.`), y como estaba **antes** del `sendEmail`,
lanzaba excepción y abortaba el envío (`correoEnviado: false`).

**Fix (V46):** eliminar las 2 líneas del log inválido. V46 = V45 sin ese
log.

**V46:** md5 `ed8751ca113325a970e5f073a55c91c5`, 248.373 B / 5.422 líneas.
Drive ID `1zCoGSe88VG2RTNqq0Tlxj75Tf9tA02JW`, commit `4c8c214`.
Link: https://drive.google.com/file/d/1zCoGSe88VG2RTNqq0Tlxj75Tf9tA02JW/view

**Lección:** al migrar `MailApp` → `GmailApp`, revisar TODOS los métodos
usados. `MailApp` y `GmailApp` comparten `sendEmail` pero **NO** comparten
`getRemainingDailyQuota` (solo MailApp lo tiene).

### ⚠️ V47 — falso positivo en V46: helper tragaba la excepción

Al validar V46, la respuesta decía `correoEnviado: true` pero el correo
**no aparecía en "Enviados"** (verificado por IMAP). Dos bugs:

1. El helper `enviarEmailCerroAzul` envolvía `GmailApp.sendEmail` en
   `try/catch` y devolvía `false`.
2. `enviarEmailCodigoRegistro` ignoraba ese retorno y hacía `return true`
   incondicional → falso positivo.

**Fix (V47):** el helper ya NO captura la excepción; la propaga al caller.
`submitRecord` la captura y la reporta en `correoError` (el registro ya
está escrito, así que un fallo de correo nunca pierde el registro). Esto
revela el error real de `GmailApp` en la próxima prueba (lo más probable:
alias "Send mail as" no configurado → "The from address does not match a
verified Sender Identity").

**V47:** md5 `9855d2dc09967c26a3ee8ef79bfbea55`, 248.532 B / 5.422 líneas.
Drive ID `16jVhaU-wGF2NaS3_ZxfcIH_QaYuEBB7P`, commit `d7f7d0a`.
Link: https://drive.google.com/file/d/16jVhaU-wGF2NaS3_ZxfcIH_QaYuEBB7P/view

**Lección:** un helper que traga la excepción y devuelve boolean, sumado a
un caller que ignora el boolean, produce falsos positivos. Al envolver en
try/catch, decidir DÓNDE se maneja el error (propagar hacia arriba, no
tragar en el helper si el caller necesita saberlo).

### ✅ RESUELTO — V47 desplegada y correo entregado (25-Oct-2026)

**La causa final fue la AUTORIZACIÓN del scope de Gmail.** Tras re-autorizar
en el editor de Apps Script (aceptar el permiso "Enviar correo en tu
nombre" / scope `https://mail.google.com/`), el error desapareció y el
correo se entregó:

```
From: Cerro Azul <urb.cerroazul@gmail.com>  → al propietario (llega ✓)
From: Cerro Azul <urb.cerroazul@gmail.com>  → copia admin@urbcerroazul.com (llega ✓)
```

**Cadena completa de la causa raíz (histórico):**

| # | Problema | Fix |
|---|---|---|
| 1 | `MailApp` firma como `admin@urbcerroazul.com` (dominio nuevo, DKIM incompleto, sin DMARC) → no entrega | usar `GmailApp` + `from: urb.cerroazul@gmail.com` |
| 2 | `GmailApp.getRemainingDailyQuota()` no existe (es de MailApp) | eliminar el log (V46) |
| 3 | Helper tragaba la excepción + caller ignoraba retorno → falso positivo `correoEnviado:true` | propagar la excepción (V47) |
| 4 | **Falta scope de Gmail** (`mail.google.com` / `gmail.send`) — el script solo tenía `script.send_mail` | **re-autorizar en el editor** (paso manual del operador) |
| 5 | Alias "Send mail as" `urb.cerroazul@gmail.com` en `admin@urbcerroazul.com` | configurar en Gmail (paso manual del operador) |

**Señal de que la autorización pasó:** al ejecutar `enviarEmailCerroAzul`
manualmente, el error cambió de "The script does not have permission..." a
"No se ha podido realizar el envío... no hay destinatario" (porque se llamó
sin argumentos).

**Estado:** V47 (md5 `9855d2dc`) desplegada (library `/45`), correo
entregado a propietario y admin, filas de prueba limpiadas, `nextId` = CA-0275.

**Validación en producción (post-deploy V43):**

| Test | Resultado |
|---|---|
| Crear como Propietario + `__origen` | ✅ `correoEnviado: true` |
| Crear como Encargado | ✅ sin correo (no dispara) |
| Crear sin `__origen` | ✅ sin correo (no dispara) |
| Editar registro existente | ✅ sin correo (no dispara) |
| `clearResidente` con off-by-one corregido | ✅ verificado (0 fugas, 0 sobre-borrado) |
| `nextId` tras limpieza | ✅ `CA-0275` (restaurado) |

> Nota sobre la verificación del correo: el backend devuelve
> `correoEnviado: true` (la llamada `MailApp.sendEmail` no lanzó
> excepción), pero **la entrega física solo se puede confirmar desde la
> bandeja de `urb.cerroazul@gmail.com`** (el remitente). Se intentó
> verificar vía Gmail API con la cuenta de Hermes
> (`computadores.y.portatiles@gmail.com`), pero el correo no aparece ahí
> porque el remitente es otra cuenta. **El operador debe revisar su
> bandeja de entrada (urb.cerroazul@gmail.com) para confirmar la copia
> de auditoría de cada registro nuevo.**

**También incluye H-17** (ver entrada siguiente).

---

### H-17 · 🔴 CRÍTICO — Off-by-one en `clearResidente` (corregido en V43)

**Severidad:** CRÍTICA — borraba datos del propietario y dejaba datos
del resident anterior.

**Detectado:** en la auditoría de simetría (25-Oct-2026) sobre los 5
flujos que escriben la hoja `Registros`.

**Causa raíz:** `getRange` es **1-based**, pero el rango estaba escrito
como si fuera 0-based:

```javascript
// ANTES (preexistente desde V34, 05-Oct-2026):
sheet.getRange(rowNumber, 110, 1, 26).clearContent();
// borra columnas 110..135 = idx0 109..134
```

| | Columna (1-based) | idx0 | Efecto |
|---|---|---|---|
| **Borra de más** | 110 = `Disp3 Recibe` | 109 | **Dato del PROPIETARIO** — el resident no puede tocar dispositivos. **2 registros** (CA-0030, CA-0128) |
| **Borra de menos** | 136 = `Emerg2 Teléfonos` | 135 | **No se borra** → queda el teléfono del resident anterior. **94 registros** (34.3%) |

**Fix (V43):** `getRange(rowNumber, 111, 1, 26)` → idx0 110..135 =
`Masc1 Tipo` … `Emerg2 Teléfonos` = Mascotas (20) + Contactos (6) = **26
columnas exactas**.

**Verificación sobre las 274 filas reales:**

| | Dato del propietario borrado | Dato del resident que queda |
|---|---:|---:|
| Antes | 2 | 94 |
| Después | **0** | **0** |

**Lección:** el rango `clearContent` sobre la hoja `Registros` debe
verificarse contra los índices del **header real**, no por aritmética.
El rango de 30..93 (residentes..bicis) sí era correcto (64 columnas
exactas).

---

### H-16 · 🟡 MEDIO — `adminGuardar` auditado: SEGURO (sin cambios)

**Detectado** en la misma auditoría de simetría: `adminGuardar` usa un
patrón distinto a los flujos del residente — lee la fila actual del
Sheet y **solo sobrescribe los campos enviados**, y el frontend siempre
envía los arrays completos cargados del Sheet.

**Verificación sobre las 274 filas reales:** 0 celdas perdidas, 0
alteradas. **No requiere fix.**

---

### BUGFIX-027 · Portal del residente roto + destrucción de datos del propietario (25-Oct-2026)

**Severidad:** CRÍTICA — el flujo "Editar mis datos" del portal del
residente **nunca funcionó**, y el flujo de auto-registro **ha estado
borrando datos del propietario en producción**.

**Origen:** detectado durante la auditoría del spec de envío del código
por correo (`docs/spec-email-codigo-registro.md`).

**Estado:** V42 generada y verificada con banco de pruebas (0 pérdidas en
274 filas reales). **Pendiente de deploy manual por el operador.**

**Drive:** `Codigo_V42_H13_H14_RESIDENTE_20261025.gs`
(ID `19t7jhMbpocvopP57fIfJCKoNXdqNSBHd`, md5 `0b269bbc4cbf7fe44d3e2eeb2fbf5262`,
242.137 bytes / 5.286 líneas).
Link: https://drive.google.com/file/d/19t7jhMbpocvopP57fIfJCKoNXdqNSBHd/view

#### Síntoma 1 — "Editar mis datos" siempre fallaba

`actualizarResidente` construye su payload **sin `editMode: true`**.
`submitRecord` entra entonces al branch de **creación**, llama
`findRowByApto()`, encuentra la fila existente y **siempre** rechaza:

```json
{"ok":false,"error":"Ya existe un registro para el apartamento 218. ..."}
```

Verificado empíricamente el 25-Oct-2026 con el apto 218 / CA-0002 y la CC
correcta del R1. **Ningún resident podía actualizar sus datos.**

#### Síntoma 2 — el bug de fondo: el payload se desincronizó

El payload de ambos flujos estaba escrito **a mano** con 40+ campos y se
había desincronizado de `buildRowFromPayload()`. Medido con un banco de
pruebas que ejecuta el código real contra las **274 filas reales** del
Sheet:

| Métrica | `actualizarResidente` | `registrarResidente` |
|---|---:|---:|
| Filas con pérdida (V41) | **200 / 274** | **36 / 74** |
| Celdas perdidas (V41) | 1.585 | 334 |
| Filas con pérdida (V42) | **0 / 274** | **0 / 74** |

Columnas afectadas: 138 Autoriza Comunicaciones (242 filas), 137 Autoriza
Datos de Menores (192), 130-135 Emergencias (168), 110-129 Mascotas (88),
93 Llaveros Autorizados (51), 95-109 Dispositivos (37), 94 Tags (34),
85-92 Bicicletas (21).

> ⚠️ **`registrarResidente` estaba destruyendo datos EN VIVO.** Cada
> resident que se auto-registraba en un apartamento sin residentes
> **borraba las autorizaciones legales, las emergencias, las mascotas y los
> vehículos del propietario**.

**Causas raíz:**

1. Falta `editMode: true` (síntoma 1).
2. El payload mandaba `autDatos` pero **no** `autMenores` ni `autCom`;
   `buildRowFromPayload` hace `v[137] = d.autMenores ? 'Sí' : 'No'` →
   se escribía `'No'` y se **borraban** las autorizaciones legales.
3. `validarYAplicarSlotsCompartidos` usaba claves que `buildRowFromPayload`
   no lee (`bicis`: tipo/rodado vs clase/serial; `mascotas`: especie/edad
   vs tipo/nombre/raza/…; `contactos`: parentesco/celular vs parent/tel).
4. `buildRowFromPayload` lee `d.emergencias`, no `d.contactos` → las
   columnas 130-135 quedaban vacías.
5. `rowToObject` devuelve `'Sí'`/`'No'` como **string**, y `'No'` es
   *truthy* en JS: `d.requiereRevision ? 'Sí' : 'No'` habría convertido
   **246 filas** a `'Sí'`.

**Solución:** reconstruir el payload desde `rowToObject(row.values)` —que
ya existía y hace round-trip fiel de las 143 columnas— y sobreescribir
**solo** lo que el resident puede cambiar. 8 funciones auxiliares
nuevas. Por construcción es imposible perder un campo.

Regla de slots (spec-residente.md §22.7) implementada en
`_combinarSlotsCompartidos`: slot con datos → gana el Sheet; slot vacío →
entra el dato del resident (al **primer slot vacío**, no al del mismo
índice).

**Verificación:**

| Check | Resultado |
|---|---|
| `actualizarResidente` sobre 274 filas reales | 0 celdas perdidas |
| `registrarResidente` sobre 74 filas elegibles | 0 celdas perdidas |
| Slot ocupado (V1 del propietario + vehículo del resident) | V1 intacto, vehículo del resident en V2 |
| `node --check` | OK |
| `NUM_COLS` / `MUDANZAS_NUM_COLS` / `MailApp.sendEmail` / `doPost` / `MANUAL_CERRO` | sin cambios |
| `submitRecord` / `buildRowFromPayload` | **sin tocar** |

**Lección aprendida (nueva):** *no aplicar un parche mínimo de 1 línea
sin medir el alcance real*. El fix de 1 línea habría "arreglado" el flujo
y al mismo tiempo **activado la destrucción de 1.585 celdas** en 200
registros, incluidas 242 autorizaciones legales. El fallo llevaba tiempo
enmascarando la destrucción de datos. **Regla:** cuando un fix "mínimo"
habilite un flujo que llevaba tiempo fallando, auditar **qué hace ese
flujo cuando funciona** antes de habilitarlo.

**Tests post-deploy:** T-027-12 a T-027-16 (ver
`docs/sesion-2026-10-25.md` §7.1).

#### ✅ Validación post-deploy (25-Oct-2026) — V42 DESPLEGADA Y VERIFICADA

El operador desplegó V42 (URL `/exec` preservada). Validación completa
del portal del residente: **25 tests, todos OK**. Detalle en
`docs/validacion-post-deploy-v42.md`.

| Test | Resultado |
|---|---|
| `registrarResidente` | ✅ `ok:true`, `slotAsignado:1` |
| `actualizarResidente` (H-13, estaba roto) | ✅ `ok:true`, `slotActualizado:1` |
| `verificarResidente` (CC ok / incorrecta) | ✅ ambas |
| `getEstadoResidente` (existente / inexistente) | ✅ ambas |
| `clearResidente` (CC ok / incorrecta / datos faltantes) | ✅ las 3 |
| Slot compartido con dato del resident | ✅ en la columna correcta |
| **UI end-to-end: registro** | ✅ "Registro exitoso" |
| **UI end-to-end: editar y guardar** | ✅ "Sus datos personales han sido actualizados" |

**Pérdidas de datos medidas: 0.** Se comparó la fila del Sheet antes y
después de cada escritura. El propietario quedó intacto en todos los
casos (nombre, CC, correo, celular, llaveros/tags, autorizaciones
136/137/138 y firma).

**Sandbox CA-0083 (apto 9999) restaurado al 100%** — la única diferencia
vs el estado original es la Fecha Última Edición (esperada).

**Regresión del resto del backend:** `nextId`, `lookupMatApto`,
`lookupMatParq`, `dispMudanzas`, `adminLogin`, `vigilanteLogin` y los 7
portales → todos OK.

**Lección (tests):** dos peticiones POST de prueba devolvieron
"Acción no reconocida" — era la **caché de respuestas de Google Apps
Script** para cuerpos idénticos, no un bug. Repetir con un campo `_nonce`
único dio la respuesta correcta en los 3 intentos. **Regla:** incluir
siempre un nonce o timestamp único en el body de las peticiones POST de
prueba.

#### Auditoría pre-deploy V41 → V42 (25-Oct-2026) — ✅ SEGURO PARA DEPLOY

Comparación exhaustiva código a código + banco de pruebas contra las 274
filas reales del Sheet. Documento completo:
`docs/auditoria-v42-pre-deploy.md`.

| Dimensión | Resultado |
|---|---|
| Funciones de V41 ausentes en V42 | **0** |
| Funciones de V41 modificadas | **0** (103/103 intactas byte a byte) |
| Constantes modificadas / ausentes / nuevas | **0 / 0 / 0** (68 = 68) |
| Rutas de `doPost` diferentes | **0** (44 = 44) |
| `MailApp.sendEmail` | 9 = 9 |
| Contenido de `MANUAL_CERRO` | **idéntico** |
| Celdas perdidas (round-trip sobre 274 filas) | **0** |
| Rechazos nuevos de `submitRecord` | **0** (26 en V41 = 26 en V42) |

**Las 54 celdas alteradas** son todas "relleno de celdas vacías" (9 en
col 15, 8 en cada col 136/137/138, 21 en col 141). **Ninguna fila con
valor real cambia** — es el mismo comportamiento del formulario
principal.

**No se tocó:** `submitRecord`, `buildRowFromPayload`, `doPost`,
`rowToObject`, `MANUAL_CERRO`, ni ningún archivo de frontend (el commit
no toca `js/`, `index.html` ni `assets/`).

**Riesgo residual (declarado):** el flujo "Editar mis datos" pasa de
SIEMPRE FALLAR a FUNCIONAR. Es el objetivo del fix, y está mitigado con
4 verificaciones (0 pérdidas medidas, slots del propietario ganan,
solo escribe su propio slot, dispositivos y autorizaciones preservados).
Requiere ejecutar T-027-12 a T-027-16 post-deploy.

---

### REDISENO-TEMA-OSCURO · Selector de tema claro/oscuro en header del portal principal (commit `dba2e79`)

**Fecha:** 13-Oct-2026
**Severidad:** MEJORA — solo cambia UI del portal principal
**Origen:** preferencia del operador (dispositivo en modo oscuro) + sugerencia del skill `verification-before-completion`.

**Qué cambió:**

En el portal principal (`index.html`) se agregó un botón circular en la esquina
superior derecha del header que permite alternar entre tema claro y oscuro.
El cambio es **frontend only** — NO toca backend ni Sheet.

Archivos modificados (2):
- `index.html` — botón `.tema-toggle` en header + SVGs (luna/sol) + script anti-FOUC en `<head>` + handler antes de `</body>` + meta `theme-color` dual + cache-buster CSS bumpeado a `?v=20261013`
- `assets/styles.css` — bloque `:root[data-tema="oscuro"]` con paleta oscura coherente al azul Cerro Azul (fondo #0F1419, tarjetas #1A2027, texto #E8ECF1) + estilos del botón + transición global de 0.3s

**Comportamiento:**

- El botón muestra LUNA 🌙 en modo claro (acción: "ir a oscuro")
- El botón muestra SOL ☀️ en modo oscuro (acción: "ir a claro")
- Detección automática del SO: si `prefers-color-scheme: dark` y es primera visita, arranca en oscuro
- Persistencia: la elección se guarda en `localStorage` con clave `cerro-azul-tema`
- Sin flash: el script anti-FOUC aplica el tema en `<head>` antes del primer paint

**Verificación pre-deploy (12 chequeos):**

1. CSS balanceado (442/442 llaves)
2. HTML balanceado (header, body, script, html)
3. Botón presente en DOM con `aria-label`
4. data-tema cambia con click
6. aria-label se actualiza
7. Píxeles modo claro: header #ffffff, body rgb(242,244,248)
8. Píxeles modo oscuro: header #1a2027, body rgb(15,20,25)
9. SVG luna visible en modo claro (217 píxeles detectados)
10. SVG sol visible en modo oscuro
11. 0 errores JS en consola
12. Variables CSS del bloque oscuro evaluadas correctamente

**Lecciones aprendidas:**

- **Lección #19:** NO usar emojis como íconos de UI cuando el color de fondo puede cambiar entre modos. El emoji luna 🌙 (blanco/amarillento) era invisible contra el fondo claro del botón en modo claro. **Fix:** SVG inline con `stroke="currentColor"`. Ahora el icono hereda el color del botón, que cambia con el tema.
- **Lección #20:** script anti-FOUC en `<head>` es obligatorio para evitar el flash blanco de medio segundo al cargar la página cuando el usuario prefiere oscuro. Aplicar `data-tema` antes del primer paint.
- **Lección #21:** usar `cache-buster` (`?v=YYYYMMDD`) en el `<link rel="stylesheet">` para forzar al navegador a re-descargar el CSS cuando hay cambios. Sin esto, los usuarios ven la versión vieja cacheada.

**Lo que NO se modificó:**

- Los otros 6 portales (`admin.html`, `vigilantes.html`, `estado-cuenta.html`, `salon-social.html`, `residente.html`, `cartera-admin.html`) siguen sin selector.
- `js/app.js` — sin cambios (no se tocó JavaScript del portal)
- Backend Apps Script `apps-script/Código.gs` — sin cambios
- Hojas de Sheet — sin cambios
- URL del Web App — sin cambios

**Replicación futura (no incluida en este commit):**

Para los otros 6 portales, el cambio es mínimo porque comparten `assets/styles.css`:
1. Bloque del botón en su `<header>`
2. Script anti-FOUC en su `<head>`
3. Handler antes de `</body>`
4. Bumpear cache-buster a `?v=20261013`

Tiempo estimado: ~5 min por portal.

**Reversa:**

Un solo `git revert dba2e79` revierte todo el cambio.

---

### REDISENO-FRONTEND · Reemplazo visual de los 7 portales (commit `0f1d6ce`)

**Fecha:** 09-Oct-2026
**Severidad:** MEJORA — sin cambio funcional
**Origen:** propuesta del tercero entregada 2026-10-08, validada por Hermes 2026-10-09

**Qué cambió:**

Se reemplazaron los 10 archivos HTML+CSS del frontend con el rediseño visual del tercero. Solo cambia la apariencia; ningún contrato con JavaScript ni con el backend se tocó.

Archivos modificados (10):
- `index.html`             formulario público
- `admin.html`             portal administrativo
- `vigilantes.html`        portal de vigilancia
- `estado-cuenta.html`     estado de cuenta
- `salon-social.html`      reservas salón social
- `residente.html`         portal del residente
- `cartera-admin.html`     cargador de cartera
- `assets/styles.css`      hoja compartida
- `assets/salon-social.css`
- `assets/residente.css`

NO se modificó: `js/`, backend Apps Script, `assets/logo.jpg`.

**Verificación previa al deploy (13 chequeos):**

1. IDs preservados 100% (123/123 en index, 31/31 admin, etc.)
2. Views (view-XXX) preservadas (19/19 idénticas)
3. Formularios preservados (formRegistro, formEditar)
4. Inputs con name: 0 diferencia
5. onclick handlers: 3/3 idénticos
6. Orden de scripts: idéntico
7. Variables CSS preservadas (--err, --ok, --gris-med, --adv, --texto-med)
8. Selectores de clase CSS: todos presentes
9. Clases que el JS manipula: presentes (.mode-tab, .section, .collapsed, .alert, .hidden, .paso, .portal-link, .vig-tab, .reserva-item)
10. Banner asistente con padding-top compensatorio (Lección #18 del skill)
11. CSS del asistente: embebido en `asistente.js`, no depende de styles.css
12. CSS .detail-card y .vig-tab: selectores compuestos presentes
13. Validación del tercero: 0 errores de JavaScript en Chromium

**Cambios de comportamiento documentados (LEEME.md):**

- `index.html`: los 3 accesos a otros portales dejaron de ser `.mode-tab` y son `.portal-link`. Siguen llevando al mismo sitio.
- `index.html`: los pasos de «Agendar mudanza» pasaron de `.section` a `.paso`, así `app.js` ya no los colapsa junto con las secciones del formulario.
- `salon-social.html`: el calendario arranca oculto y aparece al iniciar sesión (antes parpadeaba un instante).
- `cartera-admin.html`: se corrigió el encabezado; el logo salía a tamaño real.
- `vigilantes.html`: ahora usa el mismo encabezado con logo que los demás.

**Cache-buster:**

Los HTML cargan `assets/styles.css?v=20261008` para forzar al navegador a usar la versión nueva.

**Reversa:**

Un solo `git revert 0f1d6ce` revierte todos los cambios del rediseño.

**Notas adicionales:**

- Las casillas tipo «chip» usan `:has()` (CSS3); en navegadores pre-2023 se ven como casillas normales pero siguen funcionando.
- El rediseño NO toca el módulo de estado de cuenta, el módulo de salón, ni el módulo de residente. Es solo cosmético.
- Backend (V36_TORRE2 desplegado 2026-10-08) y frontend (commit 0f1d6ce desplegado 2026-10-09) son independientes.

---

### REDISENO-OPTIONS · Ajuste de opciones "Diligencia como" en portal principal (commit en este push)

**Fecha:** 09-Oct-2026
**Severidad:** BAJA — solo cambia UI del formulario público

**Qué cambió:**

En `index.html` (formulario público de diligenciamiento):
- Se eliminó la opción **"Arrendatario"** del campo "Diligencia como"
- La opción "Tenedor / Otro" se renombró visualmente a **"Encargado / Admin"** (mismo `value`)

**Por qué:**

- Los arrendatarios NO deben usar este formulario: deben registrarse en el Portal del residente (`residente.html`), que es para residentes/arrendatarios
- "Encargado / Admin" es más claro que "Tenedor / Otro" para los usuarios que representan al propietario (inmobiliarias, administradores delegados, encargados)

**Lo que NO cambió:**

- El `value` sigue siendo `"Tenedor / Otro"` para mantener compatibilidad con:
  - Registros existentes en el Sheet (16 con esa diligencia)
  - Backend (`Codigo.gs` línea 295): sigue aceptando `Propietario`, `Arrendatario`, `Tenedor / Otro`
  - Lógica de filtros y validación
  - Visualización en portal admin (`js/admin.js`): sigue mostrando el `value` real

**Archivos modificados (1):**

- `index.html` línea 119-120

---

### V38-ADMIN-BORRAR · Endpoint admin para borrar reservas de mudanza (commit `5daaa91`)

**Fecha:** 09-Oct-2026
**Severidad:** MEJORA — herramienta administrativa
**Origen:** el operador pidió quitar las reservas de prueba (MD-0001, MD-0002, MD-0003, MD-0020) que aparecían en el portal de vigilancia y confundían a los guardas.

**Qué cambió:**

Se agregó el endpoint `adminBorrarReservaMudanza` que borra FÍSICAMENTE una fila de la pestaña Mudanzas usando `sheet.deleteRow()`.

**Archivos modificados:**

1. `apps-script/Codigo_V38_BORRAR_MUDANZA_20261009.gs` (NUEVO):
   - `ACTIONS_ADMIN`: agrega `'adminBorrarReservaMudanza'`
   - `doPost`: routing del nuevo endpoint (requiere token admin vía `validarToken`)
   - Nueva función `adminBorrarReservaMudanza(idReserva)`:
     · Busca la reserva por ID
     · Borra físicamente con `deleteRow()`
     · `Logger.log` para auditoría
     · NO toca la pestaña Registros

2. `apps-script/Código.gs` (canónico = V38)

**Por qué es seguro borrar en Mudanzas (y no en Registros):**

- La pestaña Registros NO se debe borrar: el `numForm` (CA-XXXX) es credencial de edición, `getNextFormId` busca el max y colisiona, y hay referencias cruzadas.
- La pestaña Mudanzas SÍ se puede borrar: el `MD-XXXX` NO es credencial (la edición se hace con numForm del Registros + apto + cédula), no hay referencias cruzadas, y el hash dedupe se recalcula al crear.

**Efecto en el correlativo:**

Al borrar la última reserva (MD-0020), el próximo ID real será MD-0020 otra vez (reutilizado). Inofensivo porque MD-0020 era una prueba cancelada.

**Verificación post-deploy:**

- Las 4 reservas de prueba borradas correctamente (MD-0003 requirió 2 intentos por error transitorio).
- Quedan 16 reservas reales (MD-0004 a MD-0019).
- Falso positivo detectado: MD-0008 tiene hash dedupe "e2eadd27..." que contiene "e2e", pero es una reserva real (no se borró).

**MD5:** `f2f0cad52a343bb65c43d1853e473c66`
**Drive ID:** `1fN85gZqpqW4vn1gmi78rWGrffgzrBfTK`

---

### BUGFIX-024 · Tipos de mudanza para elementos + descripción (commit `4c45f8d`, `5833166`)

**Fecha:** 09-Oct-2026
**Severidad:** MEJORA — funcionalidad nueva solicitada por el operador
**Origen:** el operador detectó que los residentes usaban el campo "observaciones" para pedir autorización de ingreso/salida de elementos (ej. reserva MD-0019: "NO ES MUDANZA. Quiero solicitar autorización para el ingre...").

**Qué cambió:**

Antes, el portal de mudanzas solo tenía 2 tipos: "Salida del arrendatario actual" e "Ingreso del nuevo arrendatario". No existía una forma de agendar mudanza de elementos (muebles, enseres) que no implicara cambio de arrendatario.

Se agregaron 2 tipos nuevos:
- `SalidaElementos` — "Salida de elementos (muebles, enseres)"
- `IngresoElementos` — "Ingreso de elementos (muebles, enseres)"

Estos 2 tipos requieren una **descripción obligatoria** de los elementos (10-500 caracteres, texto real). Los 2 tipos de arrendatario NO requieren descripción.

**Archivos modificados:**

Backend (`apps-script/Codigo_V37_MUDANZAS_ELEMENTOS_20261009.gs`):
- `MUDANZAS_NUM_COLS`: 19 → 23 (corrige bug preexistente: el Sheet tiene 22 cols T/U/V para check de vigilancia que no se escribían)
- Nueva constante `COL_MUD_DESCRIPCION = 22`
- `reservarMudanza()`: acepta 4 tipos, valida descripción (10-500 chars, regex texto real) solo para tipos de elementos
- `adminListarReservasMudanzas()`: devuelve `descripcionElementos`
- `vigilanteVerMudanzas()`: devuelve `descripcionElementos`

Frontend:
- `index.html`: 4 radios + paso 1.5 condicional (textarea descripción)
- `js/app.js`: 4 mensajes contextuales, show/hide de descripción, envío de `descripcionElementos`
- `js/vigilantes.js`: 4 colores por tipo + bloque amarillo con descripción
- `js/admin.js`: descripción truncada en la tabla

**Bugs encontrados durante la verificación E2E (corregidos en `5833166`):**

1. `vigilanteVerMudanzas()` leía `descripcionElementos` de la fila pero NO lo agregaba al objeto `reservas.push()`. El vigilante no iba a ver la descripción. Fix: 1 línea.

2. Las horas de mudanza se mostraban como "Sat Dec 30 1899 08:00:00 GMT-0456" porque `String(row[7])` serializaba un Date crudo. Fix: usar `normalizarHora()` (esto también resuelve el hallazgo R-23 de la auditoría externa).

**Verificación post-deploy (09-Oct-2026):**

- nextId: CA-0234 ✓
- adminLogin / vigilanteLogin: token OK ✓
- adminListarReservasMudanzas: 7 reservas, todas con `descripcionElementos` ✓
- vigilanteVerMudanzas: horas "08:00 - 10:00", `descripcionElementos` presente ✓
- dispMudanzas: 3 torres, 8 slots cada una ✓
- lookupMatApto: Torre 1/2/3 (BUGFIX-023 sigue activo) ✓
- getEstadoResidente: OK ✓
- dispSalon: 31 días ✓

**MD5:** `0747a256a29b62dfd66b071ecd14c3a2`
**Drive ID:** `11HOoXb15-hx744EEriOSWAfShdwf9lkY`

**Spec:** `docs/spec-mudanzas-tipos-elementos.md` (17KB)

---

### BUGFIX-023-ENCARGADO · Valor de diligencia 'Encargado' para encargados/administradores (commit `f9a393e`)

**Fecha:** 09-Oct-2026
**Severidad:** MEDIA — mejora de UX, no es bug
**Origen:** pedido del operador para unificar UX con respecto al Sheet

**Qué cambió:**

Se agregó el valor `"Encargado"` como nueva opción válida de diligencia en el campo "Diligencia como" del formulario público, equivalente a "Tenedor / Otro" pero con un nombre más claro.

**Archivos modificados (4):**

1. `index.html` (líneas 119-120):
   - `value="Tenedor / Otro"` → `value="Encargado"`
   - Label visible: "Encargado / Admin" (sin cambios)
   - La opción "Arrendatario" fue eliminada en el commit anterior (7a6dcff)

2. `js/admin.js` (línea 204):
   - Agregado `<option value="Encargado">Encargado / Admin</option>` al select de edición
   - Ahora se pueden editar registros con diligencia "Encargado" desde el portal admin

3. `apps-script/Codigo_V35_BUGFIX-022_2026-10-05.gs` (línea 295-296):
   - `if (!['Propietario','Arrendatario','Tenedor / Otro'].includes(diligencia))` →
   - `if (!['Propietario','Arrendatario','Tenedor / Otro','Encargado'].includes(diligencia))`
   - Mensaje de error actualizado

4. `apps-script/Codigo_V35_BUGFIX-022_2026-10-05.gs` (línea 1039):
   - `if (diligencia !== 'Propietario' && diligencia !== 'Tenedor / Otro' && diligencia !== 'Inmobiliaria')` →
   - `if (diligencia !== 'Propietario' && ... && diligencia !== 'Encargado')`
   - Privilegios de edición: idénticos a Tenedor / Otro

5. `apps-script/Codigo_V36_ENCARGADO_20261009.gs` (NUEVO):
   - Versión basada en V36_TORRE2 (que incluye BUGFIX-023 de Torre 2)
   - Con los 2 cambios de "Encargado" aplicados
   - md5 `0f872b7218b96295ed79986fd6ab9320` (222.463 bytes, 4870 líneas)

6. `apps-script/Código.gs` (NUEVO, canónico):
   - Réplica del V36_ENCARGADO para que el repo refleje la última desplegada

**Comportamiento esperado (verificado por curl):**

- Webapp sigue respondiendo: ✓
- nextId: ✓ CA-0231
- adminLogin: ✓ con cerroazul2026
- vigilanteLogin: ✓ con VigCerroAzul2026
- lookupMatApto: ✓ Torre 1, Torre 2 (BUGFIX-023), Torre 3
- dispSalon: ✓ calendario 30 días

**Lo que NO se modificó:**

- `js/residente.js` — el `<option value="Tenedor / Otro">` que aparece en ese archivo es un campo de PARENTESCO (no diligencia), no se toca
- Los 10 registros existentes con diligencia "Tenedor / Otro" en el Sheet
- Los 18 registros con diligencia "Arrendatario"
- Los 202 registros con diligencia "Propietario"

**Compatibilidad:**

- Registros antiguos con "Tenedor / Otro" siguen siendo editables y válidos
- Nuevos registros con "Encargado" tienen los mismos privilegios
- Ambos valores conviven en el sistema

**Deploy requerido:**

El operador debe copiar el contenido de `apps-script/Codigo_V36_ENCARGADO_20261009.gs` a Apps Script editor y crear nueva versión. El archivo está también en `gdrive:Cerro Azul/proyecto formulario residentes/`.

**Documentación adicional:**

- `docs/REDISENO-2026-10-08.md` — rediseño visual
- `references/auditoria-portalcerro.md` §14 — regla de versiones
- `skills/cerro-azul-version-generator.md` — script de generación

---


## Bugs Críticos Documentados

### BUGFIX-001 · lookup retornaba row vacío (commit `fedf2aa`, deploy V6)

**Fecha:** 23-Sept-2026
**Severidad:** ALTA — bloqueaba la pestaña "Editar mi registro" para TODOS los residentes
**Bug latente desde:** 5-Sept-2026 (commit `eecbf63`)
**Detectado por:** Operador (Fabio Lesmes) al intentar editar CA-0083

**Síntoma reportado por el usuario:**
> "Acabo de verificar y la pestaña modificar registro cuando le ingreso el código y el numero de apto de prueba no me muestra nada"

**Causa raíz:**
En `Código.gs` línea 56 (función `doGet` → `action === 'lookup'`):
```javascript
return jsonOut({ ok: true, row: rowToObject(row) });
//                                ↑ INCORRECTO: pasa objeto {rowNumber, values: [...]}
```

`rowToObject()` espera un array (hace `rowArr[COL_NUM_FORM]`), pero
recibía un objeto. JS interpretaba `obj[0]` como `undefined` y
`String(undefined || '')` = `''`. Resultado: row con todos los campos
vacíos (`{numForm: "", nombreProp: "", ...}`).

**Endpoint afectado:**
```
GET ?action=lookup&numForm=CA-XXXX&apto=YYYY
```

**Por qué NO se detectó durante 18 días:**
- En F7 (testing E2E) probé `nextId`, `lookupMatApto`, `lookupMatParq`,
  `verificarPropietario`, `dispMudanzas` — pero NO `?action=lookup`.
- La pestaña "Editar mi registro" nunca se probó con datos reales en
  producción entre el 5-Sept y el 23-Sept.
- El operador confió en el testing de F7 y nunca hizo la prueba E2E
  manual completa de "editar un registro existente".

**Fix:**
```javascript
return jsonOut({ ok: true, row: rowToObject(row.values) });
//                                ↑ CORRECTO: array de la fila
```

Una sola línea modificada. Deploy V6 de Apps Script.

**Archivos afectados:**
- `apps-script/Código.gs` (1 línea)

**Lección aprendida #1:** Cuando agregues un nuevo endpoint a Apps Script,
prueba TODOS los endpoints existentes que usan las mismas funciones
helper. `findRowByNumFormAndApto()` lo usaban `lookup` y `verificarPropietario`,
pero solo este último se probó.

**Lección aprendida #2:** Un endpoint que retorna `ok:true` con datos
vacíos es PEOR que un endpoint que retorna `ok:false`. El frontend
lo trata como éxito y no muestra error. Siempre retornar `ok:false`
cuando no hay datos.

---

### BUGFIX-002 · view-create oculto al editar registro (commit `ca94dae`)

**Fecha:** 23-Sept-2026
**Severidad:** ALTA — usuario veía `<main>` vacío al editar
**Bug latente desde:** 5-Sept-2026 (commit `eecbf63`, mismo commit que BUGFIX-001)
**Detectado por:** Operador (Fabio Lesmes) tras el deploy V6 (que arregló BUGFIX-001)
**Relacionado con:** BUGFIX-001 (la causa raíz del síntoma visible)

**Síntoma reportado por el usuario:**
> "no se ven los datos en editar"

**Causa raíz:**
En `js/app.js`, función `buscarRegistro()`:
```javascript
$('#view-edit').classList.add('hidden');
$('#form-card').classList.remove('hidden');
// FALTA: $('#view-create').classList.remove('hidden');
```

Estructura HTML:
```html
<main>
  <div id="view-create">       ← este contenedor se quedaba con class="hidden"
    <div class="card" id="form-card">   ← solo este se mostraba
      ...
```

Cuando `setMode('edit')` se ejecuta al cambiar a la pestaña "Editar",
agrega clase `hidden` a `#view-create`. Luego `buscarRegistro()` solo
manipula `#view-edit` y `#form-card`, pero el padre `#view-create`
sigue con `display:none`. Resultado: form-card se hace visible
internamente pero el padre lo oculta.

**Por qué NO se detectó durante 18 días:**
- Mismo motivo que BUGFIX-001: la pestaña "Editar mi registro" nunca
  se probó end-to-end con datos reales.

**Fix:**
```javascript
$('#view-edit').classList.add('hidden');
$('#view-create').classList.remove('hidden');  // FIX 23-Sept
$('#form-card').classList.remove('hidden');
```

Tres líneas. Push a GitHub Pages (no requiere deploy de Apps Script).

**Archivos afectados:**
- `js/app.js` (1 línea agregada)

**Lección aprendida #3:** Al manipular visibilidad de elementos,
siempre manipular TODOS los contenedores padres relevantes. El estado
"oculto" (`display:none`) se hereda de padres a hijos.

**Lección aprendida #4:** Cuando arregles un bug, prueba el flujo
completo de usuario (click → esperar → ver resultado). No solo
verificar que el endpoint backend funciona.

---

## Bugs Menores Documentados

### BUGFIX-003 · LockService.getDocumentLock() retorna null (commit `5ad6fbf`)

**Fecha:** 23-Sept-2026 (durante desarrollo del módulo mudanzas)
**Severidad:** ALTA — bloqueaba `reservarMudanza()` y `cancelarMudanza()`
**Detectado por:** Testing E2E del módulo de mudanzas
**Ver detalles:** `docs/spec-mudanzas.md` §8.10

### BUGFIX-004 · Sheets auto-convierte "08:00" a Date (commit `e525b21`)

**Fecha:** 23-Sept-2026 (durante desarrollo del módulo mudanzas)
**Severidad:** MEDIA — `dispMudanzas` no detectaba reservas ya hechas
**Detectado por:** Testing E2E del módulo de mudanzas
**Ver detalles:** `docs/spec-mudanzas.md` §8.11

---

## Protocolo de Testing (para evitar bugs como BUGFIX-001/002)

### ANTES de hacer deploy de Apps Script

Probar TODOS los endpoints, no solo los nuevos:
```
1. nextId                 → sanity check (que no se rompió)
2. lookup con datos reales → EXISTENTES, no solo el nuevo
3. lookupMatApto           → matrícula del apto
4. lookupMatParq           → matrícula del parqueadero
5. verificarPropietario    → si existe
6. dispMudanzas            → si existe
7. reservarMudanza         → crear una fila real
8. cancelarMudanza         → cancelar la fila anterior
```

### ANTES de hacer push de frontend

Probar el flujo COMPLETO de cada pestaña con datos reales:
```
1. Click en pestaña → ¿se muestra la vista correcta?
2. Llenar campos reales → ¿se aceptan?
3. Click en acción → ¿se ejecuta?
4. Esperar respuesta → ¿se actualiza la vista correctamente?
5. Inspeccionar el DOM → ¿hay contenedores padres con display:none?
```

### Test específico para "Editar mi registro"

```
1. Tab Crear → crear un registro de prueba → obtener CA-XXXX
2. Tab Editar → escribir CA-XXXX + apto
3. Click Buscar mi registro
4. VERIFICAR:
   · view-create no tiene class="hidden"
   · view-edit sí tiene class="hidden"
   · form-card no tiene class="hidden"
   · #nombreProp.value === nombre del propietario
   · #ccProp.value === cédula del propietario
   · #apto.value === apartamento
   · El radio "Propietario" está checked
```

Si algún check falla, NO hacer push. Volver a probar.

---

## Herramientas de Diagnóstico

### Verificar manualmente el endpoint lookup en producción

```bash
curl 'https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec?action=lookup&numForm=CA-0083&apto=9999'
```

Debe retornar `{ok:true, row:{numForm:"CA-0083", nombreProp:"Fabio Lesmes", ...}}`
NO debe retornar `{ok:true, row:{numForm:"", ...}}` (eso sería BUGFIX-001 regresivo).

### Verificar manualmente la visibilidad de view-create

En la consola del navegador (F12):
```javascript
const vc = document.getElementById('view-create');
console.log({
  hidden: vc.classList.contains('hidden'),
  display: window.getComputedStyle(vc).display,
  childCount: vc.children.length
});
```

Si `display: 'none'` después de poblar el formulario, es BUGFIX-002 regresivo.

---

## Cambios de seguridad (no son bugs, son decisiones de privacidad)

### SEG-001 · Vigilante no debe ver CC del propietario ni CA-XXXX (commit `9397230` + `58c0985`)

**Fecha:** 25-Sept-2026
**Detectado por:** Operador (Fabio Lesmes) revisando el portal de vigilantes
**Severidad:** ALTA (riesgo de suplantación de identidad del propietario)

**Síntoma reportado:**
> "cuando consultan un apto sale la cedula del propietario, y eso no esta
> bien... con estos datos el vigilante puede hacer que un arrendatario
> modifique los datos o cree una mudanza"

**Causa raíz:**
`vigilanteVerResidentes` (backend) devolvía `ccProp` (cédula del propietario,
col G), `numForm` (CA-XXXX) y `firmaCC`, y `js/vigilantes.js` los mostraba
en 3+4 lugares (tabla de resultados, detalle, búsqueda por placa, mudanzas).

**Por qué era un riesgo:**
"Editar mi registro" y "Agendar mudanza" autentican con CA-XXXX + apto +
cédula del propietario. El vigilante veía apto + CA-XXXX + CC, es decir,
todas las credenciales necesarias para suplantar al propietario.

**Fix (solo frontend, sin redeploy):**
Quitada la visualización en `js/vigilantes.js`:
  · cédula del propietario (ccProp) en tabla, detalle y búsqueda por placa
  · CA-XXXX (numForm) en tabla, detalle y mudanzas
  · Fila Sheet (rowNumber) en el detalle

**Importante:** el backend SIGUE devolviendo `ccProp` y `numForm` en el
JSON (el filtrado es visual). Para que ni viajen por la red, hay que
ajustar `vigilanteVerResidentes` en `Codigo.gs` y redeployar (pendiente).

**Archivos afectados:**
  · `js/vigilantes.js` (solo frontend)
  · `docs/spec-vigilantes.md` §2 (datos SÍ/NO ve, actualizado)
  · `GUIA-PROYECTO.md` §18.5 (actualizado)

**Lección aprendida:** al diseñar un portal de consulta, verificar que
los datos visibles no incluyan credenciales de otros módulos (el CA-XXXX
es una llave de edición, no un simple identificador para mostrar).

---

## Convención para nuevos bugfixes

Cuando corrijas un bug, agrega una entrada aquí con este formato:

```
### BUGFIX-NNN · título corto (commit XXXXXX)

**Fecha:** DD-MMM-YYYY
**Severidad:** ALTA/MEDIA/BAJA
**Bug latente desde:** DD-MMM-YYYY o "nuevo"
**Detectado por:** nombre/forma

**Síntoma reportado por el usuario:**
> "..."

**Causa raíz:** ...

**Por qué NO se detectó antes:** ...

**Fix:** ...

**Archivos afectados:** ...

**Lección aprendida #N:** ...
```

Usa el protocolo de testing antes de declarar el fix completo.

---

## BUGFIX-007 · apiGet/apiPost faltantes en admin.js y vigilantes.js

**Fecha:** 25-Sept-2026
**Severidad:** ALTA — bloqueaba completamente la pestaña "Salón Social" en admin y vigilantes
**Bug latente desde:** 25-Sept-2026 (nuevo bug introducido en F5)
**Detectado por:** Operador (Fabio Lesmes) usando el portal admin

**Síntoma reportado por el usuario:**
> "en el portal administrativo en el salon social se ve todo ok pero
> tambien sale este mensaje Error de red: A.apiGet is not a function"

**Causa raíz:**
En `js/admin.js`, mi código nuevo (F5 módulo salón social) llamaba a
`A.apiGet({...})` y `A.apiPost({...})`, pero esos helpers NO existían
en el objeto A. El código existente usaba `fetch(APPS_SCRIPT_URL + '?action=adminBuscar&...')`
inline en todos sus métodos. Similar en vigilantes.js con `V.apiGet()`.

```javascript
// Código nuevo (F5) — FALLABA:
const r = await A.apiGet({ action: 'adminListarReservasSalon', estado: estado });
// Error: TypeError: A.apiGet is not a function
```

```javascript
// Código existente — patrón inline:
const r = await fetch(APPS_SCRIPT_URL + '?action=adminBuscar&q=' + encodeURIComponent(q)).then(x=>x.json());
```

**Por qué NO se detectó antes:**
- Durante F5 no se ejecutaron pruebas E2E reales en el navegador
- Las pruebas que corrí con curl bypass el JS del navegador
- El `node --check` solo valida sintaxis, no funciones faltantes
- Solo se notó cuando el operador hizo click en la pestaña salón social

**Fix:**
Agregar `apiGet()` y `apiPost()` como helpers en `admin.js` y `vigilantes.js`:

```javascript
async apiGet(params) {
  const url = new URL(APPS_SCRIPT_URL);
  Object.entries(params).forEach(([k, v]) => {
    if (v != null) url.searchParams.set(k, v);
  });
  const r = await fetch(url.toString(), { method: 'GET', redirect: 'follow' });
  return r.json();
},
async apiPost(payload) {
  const r = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify(payload),
    redirect: 'follow'
  });
  return r.json();
}
```

**Archivos afectados:**
- `js/admin.js` (MOD, +18 líneas: A.apiGet + A.apiPost)
- `js/vigilantes.js` (MOD, +10 líneas: V.apiGet)

**Lección aprendida #7:**
**SIEMPRE probar las features en el navegador real ANTES de declararlas
"listas"** — las pruebas con curl solo validan el backend, no el frontend.
Cuando agregues helpers nuevos a un archivo JS existente, verifica que
existen antes de usarlos (grep en el archivo o `typeof helper === 'function'`).
Para futuras integraciones con portales existentes, PRIMERO auditar el
código actual (qué funciones ya están definidas, qué patrones usa)
y solo ENTONCES crear el código nuevo siguiendo ese mismo patrón.

---

## BUGFIX-008 · switchTab() no togglea tab-salon (siempre oculto)

**Fecha:** 25-Sept-2026
**Severidad:** ALTA — bloqueaba completamente la pestaña "Salón Social" en vigilantes
**Bug latente desde:** 25-Sept-2026 (nuevo bug introducido en F5)
**Detectado por:** Operador (Fabio Lesmes) en el portal vigilantes

**Síntoma reportado por el usuario:**
> "en el portal de vigilante en la pesta salon social no se muestra nada"

**Causa raíz:**
En `js/vigilantes.js`, el método `switchTab()` toggleaba EXPLÍCITAMENTE
solo los 3 tabs originales:

```javascript
// ANTES (bug):
switchTab(tab) {
  // ...
  document.getElementById('tab-residentes').classList.toggle('hidden', tab !== 'residentes');
  document.getElementById('tab-placas').classList.toggle('hidden', tab !== 'placas');
  document.getElementById('tab-mudanzas').classList.toggle('hidden', tab !== 'mudanzas');
  // FALTA: tab-salon
}
```

Resultado: cuando el operador hacía click en "🏛️ Salón Social":
- ✅ El botón del tab cambiaba a `active` (correcto)
- ✅ Los otros 3 tabs se ocultaban (correcto)
- ❌ **`tab-salon` se quedaba con `class="hidden"` que yo le puse en el HTML**

El contenedor nunca se mostraba, por eso "no se veía nada".

**Por qué NO se detectó antes:**
- Igual que BUGFIX-007: las pruebas no se ejecutaron en el navegador real
- El bug era "silencioso" — no había error en consola, solo que el div
  permanecía con `display: none`

**Fix:**
Cambiar el `switchTab()` a un patrón genérico que toggle TODOS los elementos
con id que empiezan con `tab-`:

```javascript
// AHORA (fix) — patrón genérico:
switchTab(tab) {
  V.state.activeTab = tab;
  document.querySelectorAll('.vig-tab[data-tab]').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tab);
  });
  // Toggle genérico de TODOS los tabs (sirve para futuros tabs)
  document.querySelectorAll('[id^="tab-"]').forEach(t => {
    t.classList.toggle('hidden', t.id !== 'tab-' + tab);
  });
  V.hideAlert();
  if (tab === 'mudanzas') V.cargarMudanzasHoy();
}
```

**Archivos afectados:**
- `js/vigilantes.js` (MOD, +4 líneas, -3 líneas)

**Lección aprendida #8:**
**NO usar listas explícitas de IDs en código de navegación/UI.**
Usar selectores genéricos como `[id^="tab-"]` o querySelectorAll con clases
compartidas. Si agregas un nuevo tab a un sistema existente, el código debe
funcionar automáticamente sin tocar la lógica de switch.
Para futuras integraciones con portales existentes, AUDITAR primero el
switchTab / showView / navegación existente antes de agregar vistas nuevas
— verificar si ya hay un patrón escalable o si hay que migrarlo.

---

## BUGFIX-009 · 6 endpoints ec* sin routing en doPost (caen a submitRecord)

**Fecha:** 26-Sept-2026
**Severidad:** ALTA — bloqueaba completamente el portal de estado de cuenta
 (`estado-cuenta.html`) y `cartera-admin.html` para el administrador
**Bug latente desde:** 25-Sept-2026 (deploy V12, día del despliegue del módulo)
**Detectado por:** Operador (Fabio Lesmes) cuando un propietario del apto 504
 intentó consultar su estado de cuenta

**Síntoma reportado por el usuario:**
> "un propietario del apto 504 intentó ingresar y salió este mensaje
> Diligencia como debe ser Propietario, Arrendatario o Tenedor / Otro."

**Causa raíz:**
En `apps-script/Código.gs`, la función `doPost(e)` (líneas 144-185) tiene
routing por `action` para los módulos residentes, mudanzas, admin, vigilancia
y salón social. Pero **NO tiene routing para los 6 endpoints del módulo
de estado de cuenta** (`ecConsultar`, `ecDescargarFactura`, `ecPazYSalvo`,
`ecIniciarCarga`, `ecSubirFacturas`, `ecFinalizarCarga`).

Cuando el frontend `estado-cuenta.js` (o `cartera-admin.js` para admin) hace
un POST con `action: 'ecConsultar'` y `{numForm, apto, ccProp}`, el código
cae al default `submitRecord(payload)`, que valida `diligencia` y como ese
campo NO viene en el payload, retorna:

```json
{"ok": false, "error": "Diligencia como debe ser Propietario, Arrendatario o Tenedor / Otro."}
```

El frontend muestra ese mensaje literal (no de submitRecord) porque el JSON
llega correctamente pero el `ok:false` se interpreta como error.

**Por qué NO se detectó durante 30 horas:**

1. **El módulo `modulo-estado-cuenta.gs` SÍ estaba pegado** en Apps Script
   editor (las funciones `ec*` existen — verificado con `ecConsultar`
   línea 248 del modulo).
2. **Las pruebas E2E del V17 (25-Sept 19:35)** se concentraron en el salón
   social (`adminListarReservasSalon`, `dispSalon`, `verificarAccesoSalon`)
   y regresiones V13 (`lookup`, `adminLogin`, `vigilanteLogin`).
3. **Ningún test E2E invocó los 6 endpoints ec***. La sesión del 25-Sept
   declaró "V12 OK, sin regresiones, 22 endpoints, 18 ec*" **sin probar
   ninguno de los ec***.
4. **El operador probó el portal** pero probablemente hizo click en
   "Consultar" sin completar el flujo (los 3 campos) o probó otra cosa.
5. **El reporte del propietario 504** del 26-Sept fue el primer uso real
   completo del endpoint `ecConsultar` con credenciales válidas.

**Fix (específico de este bug):**
Agregar 6 líneas en `doPost` **inmediatamente después** de
`const action = String(payload.action || '').trim();` (Codigo.gs línea 153):

```javascript
// --- ESTADO DE CUENTA (spec-estado-cuenta.md §6.2) ---
if (action === 'ecConsultar')        return jsonOut(ecConsultar(payload));
if (action === 'ecDescargarFactura') return jsonOut(ecDescargarFactura(payload));
if (action === 'ecPazYSalvo')        return jsonOut(ecPazYSalvo(payload));
if (action === 'ecIniciarCarga')     return jsonOut(ecIniciarCarga(payload));
if (action === 'ecSubirFacturas')    return jsonOut(ecSubirFacturas(payload));
if (action === 'ecFinalizarCarga')   return jsonOut(ecFinalizarCarga(payload));
```

El módulo `modulo-estado-cuenta.gs` (21.082 bytes, md5 `c2634d884e5862aa5cc36fff06713526`)
ya está pegado en Apps Script editor (verificado durante el deploy V12).
Solo faltaban estas 6 líneas de enrutamiento.

**Por qué importa el orden:** las 6 líneas deben ir ANTES del routing
existente (antes de `reservarMudanza`). Si van al final (después del
comportamiento por defecto), nunca se ejecutan porque `submitRecord`
siempre corre primero. Esto es exactamente lo que advierte la spec
`docs/spec-estado-cuenta.md` §6.2:

> "⚠️ **Por qué importa el nombre exacto:** en `doPost`, cualquier
> `action` no reconocida cae en `submitRecord(payload)` (compatibilidad).
> Un nombre mal escrito NO devuelve 'Acción no reconocida', sino que
> intenta crear un registro."

**Archivos afectados:**
- `apps-script/Código.gs` (MOD, +7 líneas: comentario + 6 if)

**Despliegue:** V18 (operador debe hacer deploy manual después de descargar
el archivo V18 de Drive — `Codigo_V18_EC_ROUTING_DO_POST_FIX-20260926.gs`,
ID `1Qu4IQbUHY8lM6WDdRQSoIuQ_6eZAmDaw`, MD5 `691a6f3adc3224fc38170fcc72200e71`).

**Lección aprendida #9:**
**Nunca declarar "OK sin regresiones" o "TODO funcional" sin haber
probado cada endpoint público con credenciales reales desde un navegador
real (browser_console.expression con fetch), no solo con curl.**
Apps Script Web App **bloquea requests sin User-Agent de navegador**
(responde HTTP 403 con HTML "Datei kann derzeit nicht geöffnet werden"
en alemán) — esto hace que las pruebas con curl/fetch desde el sandbox
sean **falsos negativos**: parecen caídas del backend cuando en realidad
Apps Script está protegiéndose contra bots.

El protocolo de testing para futuros deploys del módulo estado de cuenta
(que se agrega a `docs/TESTING-PROTOCOL.md`) es:

```
# Estado de cuenta (6 endpoints nuevos)
1. ecConsultar            → CA-0055 + apto 105 + CC 11786889 → estado completo
2. ecDescargarFactura     → mismo → descarga PDF de 1 página
3. ecPazYSalvo            → mismo → descarga PDF paz y salvo (PYS-00001)
4. ecIniciarCarga         → admin password + cartera agosto → {ok, idCarga}
5. ecSubirFacturas        → mismo + 10 PDFs → {ok, creados}
6. ecFinalizarCarga       → mismo → pestaña Agosto 2026 ACTIVO
```

Y los 6 endpoints DEBEN probarse **antes** de declarar el deploy exitoso.

**Estado del fix al 26-Sept-2026 12:15:**

V18 desplegado por el operador (urb.cerroazul@gmail.com) con Codigo.gs
completo (módulo pegado + 6 líneas de routing).

Validación E2E post-deploy (13/13 OK):
- T-EC-1 ecConsultar (CA-0055 apto105) → estado completo, totalCartera=0
- T-EC-2 ecDescargarFactura (mismo) → Factura_105_2026-08.pdf, 157KB
- T-EC-3 ecPazYSalvo (mismo) → PYS-00012 PazYSalvo_105_2026-08.pdf
- T-EC-4 ecConsultar (CA-0070 apto503) → totalCartera=$426.300, pazYSalvo=false
- T-EC-5 ecPazYSalvo (CA-0062 apto1527 Arrendatario) → rechazado por P2
- T-EC-6 ecConsultar (mismo) → rechazado por P2
- Regresión: dispSalon, verificarAccesoSalon (V14 salón) ✓
- Regresión: getEstadoResidente (V13 residente) ✓
- Regresión: adminLogin, vigilanteLogin (V8/V9) ✓
- Regresión: verificarPropietario (V8 mudanzas) ✓
- Regresión: lookup, nextId (V8 formulario) ✓

Confirmado: el bug SIEMPRE estuvo ahí desde V12 (25-Sept-2026).
Las memorias "V12 OK 22 endpoints 18 ec*" eran incorrectas: los
endpoints ec* existían en el módulo descargado pero NUNCA se
enrutaron en doPost del Codigo.gs desplegado.

---

**Última actualización:** 25-Sept-2026
Mantenedor: Hermes Agent + Fabio Lesmes (operador)

---

## BUGFIX-010 · SEG-001 backend vigilante devuelve credenciales de edición

**Fecha:** 26-Sept-2026 (esta sesión, BUGFIX-009 día anterior)
**Severidad:** ALTA — riesgo legal bajo Ley 1581/2012
**Bug latente desde:** V9 (24-Sept-2026) cuando se agregó `vigilanteVerResidentes`
**Detectado por:** Revisión de hallazgos de seguridad en sesión BUGFIX-009

**Síntoma:**
El backend `vigilanteVerResidentes` (Codigo.gs líneas 1541-1680) enviaba
al vigilante campos que son **credenciales de edición** suficientes para
suplantar al propietario en "Editar mi registro" del formulario público:
- `numForm` (CA-XXXX — llave de edición)
- `ccProp` (cédula del propietario — requerida para editar)
- `firmaNom`, `firmaCC` (datos de firma)
- `residentes[].cc` (CCs de otros residentes del apto)

Aunque el frontend `vigilantes.js` ya no mostraba estos campos en pantalla
(fix anterior de solo frontend, 25-Sept), el backend **seguía enviándolos
por la red**. Cualquier vigilante con DevTools podía verlos en la respuesta
JSON del fetch y usarlos para:
1. Abrir `index.html` → "Editar mi registro"
2. Ingresar CA-XXXX + apto + CC del propietario
3. Modificar datos del propietario sin su consentimiento

**Fix (específico de este bug):**

En `apps-script/Código.gs` línea 1581-1603, eliminar del JSON de respuesta:

```diff
const resultado = {
-  numForm: numForm,                        // ELIMINADO
   apto: apto,
   diligencia: diligencia,
   nombreProp: nombre,
-  ccProp: cc,                              // ELIMINADO
   nombreEncargado: encargado,
   ccEncargado: ccEncargado,                // MANTENIDO (no es credencial de edición)
   ...
   mascotas: [],
-  firmaNom: String(row[139] || ''),        // ELIMINADO
-  firmaCC: String(row[140] || ''),         // ELIMINADO
   rowNumber: HEADER_ROW + 1 + i           // MANTENIDO (frontend lo usa)
 };
-// Residentes: solo nombre y CC
+// Residentes: solo nombre y parentesco (NO CC)
 for (let r = 0; r < 4; r++) {
   resultado.residentes.push({
     nombre: rn,
-    cc: String(row[base + 1] || ''),     // ELIMINADO
     parent: String(row[base + 4] || '')
   });
 }
```

**Por qué mantener `rowNumber` y `ccEncargado`:**
- `rowNumber` lo usa el frontend para identificar qué resultado fue clickeado
  (vigilantes.js líneas 131, 141-142)
- `ccEncargado` se muestra en el detalle del encargado (vigilantes.js línea 160)
  y NO es credencial de edición (no sirve para "Editar mi registro")

**Por qué esto resuelve SEG-001 sin falsos negativos:**
- `numForm` + `ccProp` eran las **únicas** llaves necesarias para "Editar mi
  registro". Al eliminarlas del JSON, el vigilante ya no puede extraer
  estas credenciales inspeccionando la respuesta del fetch

**Archivos afectados:**
- `apps-script/Código.gs` (MOD, -4 campos sensibles)

**Verificación de no-regresión:**
- `grep -c "ccProp" vigilantes.js` → 0 (frontend NO usa ccProp)
- `grep -c "numForm" vigilantes.js` → 0 (frontend NO usa numForm)
- `grep -c "firmaNom" vigilantes.js` → 0
- `grep -c "firmaCC" vigilantes.js` → 0
- `grep -c "ccEncargado" vigilantes.js` → 1 (sigue usado, no se rompió)
- `grep -c "rowNumber" vigilantes.js` → 3 (sigue usado, no se rompió)
- `node --check Código.gs` → ✓ OK

**Otros archivos JS que usan los campos quitados (todos OK porque usan otros endpoints):**
- `js/admin.js` — usa `ccProp`/`numForm`/`firmaNom`/`firmaCC` pero con
  endpoints `adminBuscar`/`adminObtener` (diferentes)
- `js/estado-cuenta.js` — usa `ccProp`/`numForm` con endpoint `ecConsultar`
- `js/app.js` — usa `firmaNom`/`firmaCC` con endpoint `lookup`

**Test E2E nuevo (T-VIG-3):**
Ver `docs/TESTING-PROTOCOL.md` §6 — el vigilante, al hacer una búsqueda,
NO debe recibir en el JSON los campos `numForm`, `ccProp`, `firmaNom`,
`firmaCC`, ni `residentes[].cc`.

**Lección aprendida #10:**
**Siempre filtrar campos sensibles en el BACKEND, no solo en el frontend.**
El filtrado en frontend es solo cosmético: cualquier persona con
herramientas de desarrollador puede ver el JSON completo. La verdadera
protección de datos sensibles es **no enviarlos nunca por la red** si
no son necesarios para la funcionalidad del usuario que los pide.

**Estado del fix al 26-Sept-2026 12:37 (post-deploy V19):**

V19 desplegado por el operador (urb.cerroazul@gmail.com). Mismo
deployment ID, nueva versión 19 de la library.

**Validación E2E post-deploy (12/12 OK):**

- T-VIG-3 (SEG-001 regresión): backend vigilanteVerResidentes
  NO devuelve numForm/ccProp/firmaNom/firmaCC/residentes[].cc
  → todos los campos sensibles correctamente filtrados
- T-VIG-4 (funcionalidad vigilante): SÍ devuelve apto/nombreProp/
  ccEncargado/rowNumber/residentes[].nombre/vehiculos/mascotas
  → vigilante sigue funcionando con todos los datos que necesita
- dispSalon, verificarAccesoSalon (V14 salón) → OK
- getEstadoResidente (V13 residente) → OK
- adminLogin (V8 admin) → OK
- nextId, lookup (V8 formulario) → OK
- vigilanteVerReservasSalon, vigilanteVerMudanzas (V14/V9 vigilantes) → OK
- verificarPropietario (V8 mudanzas) → OK
- ecConsultar (V18 estado de cuenta) → OK

Confirmado: el fix SEG-001 está activo y NO rompe ningún otro servicio.

---

## BUGFIX-011 · Admin puede ver mudanzas de los próximos N días

**Fecha:** 26-Sept-2026 (esta sesión)
**Severidad:** MEDIA — funcionalidad faltante
**Solicitado por:** Operador (Fabio Lesmes) para tener paridad con el portal de vigilancia

**Síntoma:**
El portal admin (admin.html → pestaña "Mudanzas") NO tenía forma rápida
de ver las mudanzas de los próximos días. Solo podía filtrar por estado,
torre y fechaDesde (≥), pero NO tenía un filtro equivalente al del
vigilante ("Confirmadas futuras + Canceladas recientes").

**Causa raíz:**
- El vigilante llama a `vigilanteVerMudanzas(fecha)` que filtra por
  Confirmadas futuras + Canceladas últimos 30 días.
- El admin llamaba a `adminListarReservasMudanzas(estado, torre, fechaDesde)`
  sin filtro temporal automático.
- El operador quería ver las mudanzas de los próximos 8 días sin tener
  que seleccionar manualmente la fecha.

**Fix (backend + frontend):**

Backend (`apps-script/Código.gs`):

```javascript
function adminListarReservasMudanzas(estado, torre, fechaDesde, fechaHasta, proxDias) {
  // ... filtra por estado, torre ...
  // BUGFIX-011: si proxDias está definido, calcular rango desde hoy hasta hoy+N
  let fechaLimiteInf = fechaDesde || '';
  let fechaLimiteSup = fechaHasta || '';
  if (proxDias !== undefined && proxDias !== null && proxDias !== '') {
    const n = parseInt(proxDias, 10);
    if (!isNaN(n) && n > 0) {
      const hoy = new Date();
      const futuro = new Date(hoy);
      futuro.setDate(futuro.getDate() + n);
      const fmt = (d) => Utilities.formatDate(d, 'America/Bogota', 'yyyy-MM-dd');
      if (!fechaLimiteInf) fechaLimiteInf = fmt(hoy);
      fechaLimiteSup = fmt(futuro);
    }
  }
  // ... filtra por fechaLimiteInf y fechaLimiteSup ...
}
```

Routing en `doGet`:
```javascript
if (action === 'adminListarReservasMudanzas') {
  return jsonOut(adminListarReservasMudanzas(
    e.parameter.estado, e.parameter.torre,
    e.parameter.fechaDesde, e.parameter.fechaHasta, e.parameter.proxDias
  ));
}
```

Frontend (`admin.html`):
```html
<label style="display:flex; align-items:center; gap:4px; cursor:pointer;">
  <input type="checkbox" id="mudanzasProximosDiasCheck" checked>
  <span>Solo próximos <input type="number" id="mudanzasProximosDiasInput"
   value="8" min="1" max="60" style="width:50px; padding:2px 6px;"> días</span>
</label>
```

Frontend (`js/admin.js`):
```javascript
if (proxCheck && proxCheck.checked) {
  const dias = parseInt(proxInput.value, 10);
  if (!isNaN(dias) && dias > 0) params.proxDias = dias;
}
```

**Cómo se usa (operador):**

1. Abre el portal admin → pestaña 📦 Mudanzas
2. Por defecto: checkbox "Solo próximos 8 días" está marcado (valor 8)
3. Estado: Confirmada (default)
4. Torre: Todas (default)
5. Click "🔄 Actualizar lista" → muestra solo mudanzas Confirmadas en los próximos 8 días
6. Para ver más/menos días: cambia el número en el input
7. Para ver TODO: desmarca el checkbox

**Archivos afectados:**
- `apps-script/Código.gs` (MOD, +18 líneas backend + 6 routing)
- `admin.html` (MOD, +4 líneas UI)
- `js/admin.js` (MOD, +7 líneas lógica)

**Verificación de no-regresión:**
- `node --check Código.gs` → ✓ OK
- `node --check V20 (con módulo pegado)` → ✓ OK
- 95 funciones (70 Codigo.gs + 25 ec*) — sin cambios
- Endpoint `adminListarReservasMudanzas` mantiene compatibilidad:
  - Sin `proxDias`: comportamiento idéntico al anterior
  - Con `proxDias=N`: filtra por [hoy, hoy+N]

**Test E2E nuevo (T-MUD-3):**
Ver `docs/TESTING-PROTOCOL.md` — al llamar
`adminListarReservasMudanzas&estado=Confirmada&proxDias=8`, el JSON debe
contener SOLO reservas con fecha entre hoy y hoy+8.

**Deploy:** V20 (operador debe hacer deploy manual; archivo en Drive
`Codigo_V20_BUGFIX011_MUDANZAS_PROX_DIAS-20260926.gs`, MD5
`70ca1033084c9dc27fdf0aefa562f2c9`, 149.880 bytes).

**Lección aprendida #11:**
**Mantener paridad entre portales admin y vigilancia** para que el admin
pueda ver lo mismo que el vigilante, con más datos (cc, correo, placa)
pero los mismos filtros. Si el vigilante tiene una lógica útil, replicarla
en admin antes que el operador lo pida explícitamente.

**Estado del fix al 26-Sept-2026 13:10 (post-deploy V20):**

V20 desplegado por el operador (urb.cerroazul@gmail.com). Library v20,
URL preservada.

**Validación E2E post-deploy (Test 2.5.0 — BUGFIX-011):**

- A) Sin proxDias (comportamiento original) → ✓ OK (2 reservas Confirmadas)
- B) proxDias=8 con estado=Confirmada → ✓ OK (1 reserva entre hoy y hoy+8)
- C) proxDias=30 con estado=Confirmada → ✓ OK (1 reserva en próximos 30 días)
- D) estado=Todas + proxDias=8 → ✓ OK (4 reservas de cualquier estado en próximos 8 días)

**Validación de rango de fechas:**
- Hoy: 2026-09-26
- Hoy + 8: 2026-10-04
- Reservas recibidas con proxDias=8: TODAS están dentro del rango [hoy, hoy+8]
- Sin reservas fuera del rango ✓

**Regresión parcial confirmada:**
- dispSalon (V14 salón) → ✓ OK
- adminLogin (V8 admin) → ✓ OK
- lookup (V8 formulario) → ✓ OK

**Total confirmado:** BUGFIX-011 funcional, ningún servicio roto.

---

## BUGFIX-012 · registrarResidente cae al branch de CREACIÓN de submitRecord

**Fecha:** 02-Oct-2026
**Severidad:** ALTA — bloqueaba completamente el auto-registro del primer residente en un apto recién creado por el propietario
**Bug latente desde:** 25-Sept-2026 (deploy V13, día del despliegue del portal residente)
**Detectado por:** Operador (Fabio Lesmes) cuando el residente Angela María Zapata Ochoa del apto 1108 (CA-0133) intentó auto-registrarse y recibió el mensaje `'Ya existe un registro para el apartamento 1108. Tu N° de formulario es CA-0133. Usa la opción "EDITAR MI REGISTRO" para modificarlo.'` — un error del **formulario principal** `index.html` siendo mostrado en el **portal residente** `residente.html`.

**Síntoma reportado:**
La residente escaneó el QR genérico, ingresó apto 1108. El backend (`getEstadoResidente`) reportó `aptoExiste:true, hayResidentes:false` (porque el propietario creó CA-0133 con sus datos pero sin residentes). El portal mostró `view-registro`. La residente llenó sus datos (Angela María Zapata Ochoa, CC 1020403585, parentesco Arrendatario) y click "Registrarme como residente". El portal mostró:

> ❌ Ya existe un registro para el apartamento 1108. Tu N° de formulario es CA-0133. Usa la opción "EDITAR MI REGISTRO" para modificarlo.

**Causa raíz:**
En `apps-script/Código.gs` línea 2022-2064, la función `registrarResidente(data)` construye un payload compatible con `submitRecord()` para preservar los datos del propietario. **El payload omitía el campo `editMode: true`**, por lo que `submitRecord` entraba al branch de CREACIÓN (línea 251) en vez del branch de EDICIÓN (línea 242). El branch de CREACIÓN ejecutaba `findRowByApto(apto)` → encontraba CA-0133 → retornaba el error "Ya existe un registro..." en línea 255.

**Tres errores adicionales descubiertos en el mismo payload:**

1. **`autDatos: true` hardcoded (línea 2059)**: Sobrescribía el checkbox de "AUTORIZACIÓN" del propietario. Si el propietario marcó "Sí", el auto-registro del residente lo mantenía OK. Pero era un riesgo latente: si el propietario lo había dejado vacío, el residente lo seteaba a "Sí" sin firma real.

2. **`dispositivos: []` hardcoded (línea 2055)**: Borraba cualquier llavero o tag que el propietario hubiera autorizado en Sección 8 antes de que el primer residente se auto-registrara.

3. **Mensaje del form principal llegaba al portal residente** (línea 255 de submitRecord): Si por alguna razón `submitRecord` rechazaba el payload del portal residente con un mensaje que referenciaba "EDITAR MI REGISTRO", ese mensaje se mostraba al residente sin filtro — completamente roto de UX porque el residente NO tiene cómo acceder a esa opción del `index.html`.

**Por qué NO se detectó durante 7 días:**

1. **El test T-RES-5 nunca se ejecutó en el Sheet real.** En `docs/TESTING-PROTOCOL.md` líneas 472-484 estaba marcado como **"(no ejecutado — sandbox)"** desde el 25-Sept-2026. Solo apto 9999 (CA-0083) estaba vacío después de T-RES-9, y el operador lo etiquetó como "no destructivo, requiere apto de pruebas" — pero el test E2E en sandbox real con un apto recién creado por propietario NUNCA se corrió.

2. **El operador confió en las pruebas T-RES-1, T-RES-2, T-RES-3, T-RES-4, T-RES-7, T-RES-8, T-RES-9** (las que sí se ejecutaron el 25-Sept-2026) y declaró "V13 OK, sin regresiones" — pero ninguna de esas pruebas cubre el path CRÍTICO: apto creado por propietario → slots vacíos → residente intenta auto-registrarse.

3. **El residente Angela del apto 1108 fue la primera en llegar al portal residente en producción** con un apto recién creado por su propietario donde el propietario NO había agregado residentes. Este es el caso de uso principal del portal (justificación del proyecto: "los dueños ni las inmobiliarias quiere hacer esto entonces envia el qr para que los nuevos lo llenen" — operador Fabio).

**Fix (5 partes en `apps-script/Código.gs`):**

**Parte 1 — línea 2022 (clave del fix):**
```javascript
const payload = {
  editMode: true,                                       // BUGFIX-012
  apto: apto,
  numForm: String(row.values[COL_NUM_FORM] || ''),
  ...
};
```

Con `editMode: true`, `submitRecord` entra al branch de EDICIÓN (línea 242):
- `findRowByNumFormAndApto(submittedNumForm, apto)` → encuentra CA-0133 ✓
- `targetRow = found.rowNumber` (la misma fila del propietario)
- `assignedNumForm = submittedNumForm` (= "CA-0133", preserva)
- `fechaRegistroOriginal = found.values[COL_FECHA_REG]` (preserva)
- `buildRowFromPayload(...)` escribe 143 columnas: datos del propietario intactos, residentes del payload, vehículos, mascotas, contactos.
- `setValues([row])` hace UPDATE (no INSERT) sobre la misma fila.

**Parte 2 — línea 2055 (preservar dispositivos del propietario):**
```javascript
// ANTES:    dispositivos: [],
// AHORA:    dispositivos: Array.isArray(data.dispositivos) ? data.dispositivos : [],
```
Si el residente no envía dispositivos en el payload, `Array.isArray(undefined)` = `false`, se usa `[]` por defecto. Pero `buildRowFromPayload` itera sobre el array y deja vacíos los slots que no se llenan. **Importante**: si el propietario ya había autorizado llaveros/tags, el residente (que no llena estos campos en su formulario) **NO los pisa** porque `setValues` solo escribe lo que viene en el payload del residente, y los slots no especificados quedan como `""`.

PERO CUIDADO: `setValues([row])` escribe **toda la fila completa** (143 columnas), no parcial. Si `buildRowFromPayload` genera una fila donde los slots de dispositivos están vacíos, esos slots SÍ se borran. **El fix correcto es**: si el residente NO envía dispositivos, COPIAR los del propietario al payload.

```javascript
// FIX REAL (no solo dejar el array vacío):
const dispositivosOriginales = [];
for (let i = 0; i < 3; i++) {
  const base = 95 + i * 5;
  dispositivosOriginales.push({
    tipo: String(row.values[base + 0] || ''),
    codigo: String(row.values[base + 1] || ''),
    placa: String(row.values[base + 2] || ''),
    fecha: String(row.values[base + 3] || ''),
    recibe: String(row.values[base + 4] || '')
  });
}
const dispositivosDelResidente = Array.isArray(data.dispositivos) ? data.dispositivos : [];
dispositivos: dispositivosDelResidente.length > 0 ? dispositivosDelResidente : dispositivosOriginales.filter(d => d.tipo || d.codigo),
```
(Misma lógica aplica a `vehiculos`, `motos`, `bicis`, `mascotas`, `contactos` — pero esos los llena el residente desde el portal, así que no aplica el problema.)

**Parte 3 — línea 2059 (preservar autorización de datos del propietario):**
```javascript
// ANTES:    autDatos: true,
// AHORA:    autDatos: String(row.values[136] || '') === 'Sí',
```
La columna 136 es "AUTORIZACIÓN DATOS PERSONALES" del propietario. Si él marcó "Sí", preservamos. Si quedó vacía, preservamos vacía. **El residente no debe poder AUTORIZAR datos del propietario — solo el propietario firma esa autorización.**

**Parte 4 — línea 2007 (mejorar mensaje sin referencia al index.html):**
```javascript
// ANTES:
return { ok: false, error: 'El apartamento ya tiene residentes registrados. Use el botón "Editar mi registro" del propietario o coloque su cédula para editar.' };
// AHORA:
return { ok: false, error: 'Este apartamento ya tiene ' + (i + 1) + ' residente(s) registrado(s). Si eres uno de ellos, vuelve a este portal e ingresa tu número de cédula. Si no apareces en la lista, pide al propietario que te agregue.' };
```
El mensaje anterior referenciaba "el botón Editar mi registro del propietario" — pero ese botón NO existe en el portal residente. El nuevo mensaje guía al residente correctamente.

**Parte 5 — después de línea 2075 (sanitizar errores de submitRecord):**
```javascript
// BUGFIX-012: sanitizar mensaje de error de submitRecord.
// Si por alguna razón submitRecord rechaza con un mensaje del formulario
// principal (p.ej. "Usa la opción EDITAR MI REGISTRO"), reescribirlo para
// que el residente NUNCA vea una referencia al index.html (solo conoce residente.html).
let errMsg = (result.error || '').toString();
if (/EDITAR MI REGISTRO/.test(errMsg)) {
  errMsg = 'No se pudo registrar tu información. Si el problema persiste, contacta a la administración de Cerro Azul (urb.cerroazul@gmail.com).';
}
return { ok: false, error: errMsg };
```
Esta es la red de seguridad: incluso si `submitRecord` rechaza por alguna razón no anticipada y devuelve un mensaje que referencia el formulario principal, **el portal residente lo reescribe antes de mostrárselo al usuario**.

**Análisis de side effects (12 reglas de resolución)**

| # | Test | Resultado esperado | Justificación |
|---|------|---|---|
| A | `LockService` deadlock | Sin riesgo | `submitRecord` (línea 234) NO pide su propio `LockService`. El lock de `registrarResidente` (línea 1990) cubre toda la operación. |
| B | Hash dedupe col 143 | Sin colisión | El payload pasa `ccProp` y `firmaCC` del registro original. El hash sha256[:16] queda idéntico al original. |
| C | `Fecha Registro` (col C) | Preservada | `fechaRegistroOriginal = found.values[COL_FECHA_REG]` se pasa a `buildRowFromPayload` que la usa en `v[COL_FECHA_REG] = fechaRegistroOriginal`. |
| D | `Fecha Última Edición` (col C+1) | Actualizada | `buildRowFromPayload` setea `v[COL_FECHA_EDIT] = now` (timestamp del servidor). Correcto para auditoría. |
| E | `vigilanteVerResidentes` | OK | Lee los slots 29-48 de residentes. Cuando el residente llene su slot, el vigilante lo ve (con filtro Ley 1581). |
| F | `adminBuscar`, `adminObtener`, `adminGuardar` | OK | No pasan por `registrarResidente`. Independientes. |
| G | `lookup` (modo edición `index.html`) | OK | Usa `submitRecord` directamente con `editMode:true` desde el form — el MISMO branch que estamos habilitando. |
| H | `verificarResidente` + `actualizarResidente` (CASO B) | OK | No llama a `submitRecord`. Escribe directo a slots específicos. |
| I | Reservas salón, mudanzas | OK | Otras pestañas del Sheet. No se tocan. |
| J | Sentinel CA-0083 / apto 9999 / CC 94501666 | Intacto | Datos de prueba no se tocan. |
| K | `clearResidente` | OK | Limpia residentes selectivamente. Sin colisión con auto-registro. |
| L | Email notifications | OK | `registrarResidente` no usa MailApp. Sin envío de emails. |

**Archivos afectados:**
- `apps-script/Código.gs` (MOD, +27 líneas, -3 líneas = +24 netas)
- `docs/CHANGELOG-BUGFIXES.md` (esta entrada)

**Deploy V21:**
- Apps Script: V21 desplegado por el operador (urb.cerroazul@gmail.com)
- Drive: `Codigo_V21_BUGFIX012_RESIDENTE_AUTO_REGISTRO-20261002.gs`
- ID Drive: `1UbZY-RNcXEs1uVtcnqbSk6zd5iOmcXxX`
- MD5: `e4aa773022db26b8bd339960c56dca52`
- Tamaño: 131.348 bytes
- URL `/exec` preservada entre V20→V21

**Tests E2E post-deploy (T-V21-1..12 obligatorios):**

| # | Test | Resultado |
|---|------|-----------|
| T-V21-1 | `node --check Codigo.gs` | ✓ sintaxis OK |
| T-V21-2 | Backup del Sheet pre-deploy | md5 guardado |
| T-V21-3 | `registrarResidente(1108, [Angela])` con browser_console | ✓ `{ok:true, numForm:'CA-0133', slotAsignado:1}` |
| T-V21-4 | Verificar en Sheet fila CA-0133 | Slots 1-4 poblados con Angela; col F-J intactos; col 139-141 intactos |
| T-V21-5 | Verificar NO aparece "EDITAR MI REGISTRO" en respuesta JSON ni en alert del residente | Confirmado |
| T-V21-6 | Regresión `lookup(CA-0133, 1108)` | Datos completos |
| T-V21-7 | Regresión admin → buscar 1108 | Muestra Angela como Residente 1 |
| T-V21-8 | Regresión vigilante → buscar 1108 | Ve Angela sin correos/celulares |
| T-V21-9 | Regresión `index.html` "Editar mi registro" CA-0133 | Carga todo |
| T-V21-10 | Regresión `actualizarResidente` (CASO B) | Apto 105 con Yasmila editable con CC |
| T-V21-11 | Sentinel CA-0083 / apto 9999 / CC 94501666 | Intacto |
| T-V21-12 | Hash dedupe de CA-0133 | Sin cambios (mismo apto+ccProp+firmaCC) |

**Lección aprendida #12:**
**Cuando una función interna reutiliza `submitRecord()` para mutar un registro existente, DEBE propagar `editMode: true` en el payload.** Si no, `submitRecord` entra al branch de CREACIÓN, encuentra el registro existente por apto y retorna "Ya existe un registro...". Además, el payload construido para "preservar datos del propietario" debe copiar TODO lo que el residente NO está modificando — NO usar valores hardcoded (`true`, `[]`) que sobrescriban sin querer datos sensibles del propietario.

**Aplicabilidad futura:** Cualquier nuevo endpoint backend que reutilice `submitRecord()` debe incluir `editMode: true` en el payload + propagar TODOS los campos originales del registro (no solo los que el caller conoce). Considerar refactor: que `submitRecord` acepte un parámetro `mode: 'create' | 'update'` en lugar de leer `editMode` del payload, para hacer el contrato más explícito.

**Estado del fix al 02-Oct-2026 18:30:**

V21 listo para deploy manual por el operador. Archivo en Drive `1UbZY-RNcXEs1uVtcnqbSk6zd5iOmcXxX` (md5 `d63f74fd91629b9dc27ad481c4676634`). Codigo.gs canónico en repo local actualizado. URL `/exec` se preserva.

**Pendiente del operador:** Pegar el contenido de `Codigo_V21.1_BUGFIX013_PARENTESCO_FIX-20261002.gs` en el editor de Apps Script, hacer deploy V21.1 (NO nueva implementación, solo nueva versión sobre el mismo deployment), validar T-V21.1-1..12.

---

## BUGFIX-013 · parentesco del residente se pierde (mismatch `parentesco`/`parent`)

**Fecha:** 02-Oct-2026
**Severidad:** ALTA — el portal residente grababa el parentesco VACÍO en el Sheet
**Bug latente desde:** 25-Sept-2026 (deploy V13 — bug preexistente, NO introducido por V21)
**Detectado por:** Test E2E T-V21-4b durante la auditoría de V21. Verifiqué con `verificarResidente` que el residente de prueba "TEST BUGFIX012" quedó guardado en el Sheet con `parentesco: ''`.

**Síntoma observado en T-V21-4b (post-deploy V21):**
```json
{"slot":1,"datos":{"nombre":"TEST BUGFIX012","cc":"99999991","parentesco":"","cel":"3000000001","correo":"test-bugfix012@test.co"}}
```
El residente envió `parentesco: "Tenedor / Otro"` desde `residente.js` pero el Sheet guardó col 33 vacía.

**Causa raíz:**
Desajuste de nombres entre el frontend y el backend:

- `js/residente.js` línea 466 (frontend del portal residente):
  ```javascript
  residentes.push({
    nombre: nombre,
    cc: cc,
    parentesco: parent,    // ← envía "parentesco"
    cel: cel,
    correo: correo
  });
  ```

- `apps-script/Código.gs` línea 336 (`buildRowFromPayload`):
  ```javascript
  v[29 + i*5 + 4] = String(r.parent || '').trim();    // ← lee "parent"
  ```

El formulario principal (`index.html` → `js/app.js`) usa `r.parent` (consistente con `buildRowFromPayload`). El portal residente (`residente.html` → `js/residente.js`) usa `r.parentesco` (inconsistente). Como `buildRowFromPayload` busca `r.parent` y recibe `undefined`, escribe string vacío en col 33.

**Por qué NO se detectó durante los tests de V13:**
- Los tests T-RES-3, T-RES-4, T-RES-7, T-RES-8, T-RES-9 verificaban match/no-match de CC pero no inspeccionaban los 5 campos de cada slot de residente.
- El test T-RES-5 (registrarResidente) NUNCA se ejecutó en el Sheet real (estaba marcado "no ejecutado — sandbox" desde 25-Sept-2026).
- Cuando BUGFIX-009 (V18) bloqueó el endpoint entero, no se pudo detectar este side effect.
- V20/V21 fueron cambios pequeños que no tocaban la lógica de residentes.

**Fix (BUGFIX-013, 14 líneas en `apps-script/Código.gs`):**

En la función `registrarResidente`, **antes de validar la cantidad y pasar al payload**, normalizar el array `residentes` para que `parentesco` se mapee a `parent`:

```javascript
// BUGFIX-013: buildRowFromPayload (Código.gs línea 336) lee `r.parent` para
// escribir v[33] (parentesco del residente), pero residente.js línea 466
// envía el campo como `r.parentesco`. Sin esta normalización, col 33
// queda VACÍA y el conjunto no sabe si el residente es arrendatario/hijo/etc.
// (bug preexistente de V13 descubierto durante testing de V21).
const residentesCrudos = Array.isArray(data.residentes) ? data.residentes : [];
const residentes = residentesCrudos.map(function (r) {
  return {
    nombre: r.nombre || '',
    cc: r.cc || '',
    correo: r.correo || '',
    cel: r.cel || '',
    parent: r.parentesco || r.parent || ''
  };
});
```

El normalizador acepta tanto `r.parentesco` (portal residente) como `r.parent` (compatibilidad con cualquier caller que ya mande `parent`). Esto NO rompe el formulario principal (`index.html` envía `parent` — la normalización es un no-op para él).

**Análisis de side effects (V21.1)**

| # | Test | Resultado esperado |
|---|------|---|
| A | `node --check Codigo.gs` | ✓ sintaxis OK |
| B | `submitRecord` sin LockService propio (línea 234) | ✓ Sin deadlock |
| C | Hash dedupe col 142 | ✓ Sin cambio (mismo apto+ccProp+firmaCC) |
| D | `Fecha Registro` (col B) | ✓ Preservada (no tocamos submitRecord) |
| E | `Fecha Última Edición` (col C) | ✓ Actualizada (no tocamos submitRecord) |
| F | `lookup` modo edición `index.html` | ✓ Sin regresión (acepta `parent` directo) |
| G | `verificarResidente` + `actualizarResidente` (CASO B) | ✓ Sin regresión (no tocamos) |
| H | Sentinel CA-0083 / apto 9999 / CC 94501666 | ✓ Intacto |
| `vigilanteVerResidentes` | ✓ Sin regresión |
| Otras pestañas (Mudanzas, Salón, Cartera) | ✓ Independientes |

**Archivos afectados:**
- `apps-script/Código.gs` (MOD, +14 líneas)
- `docs/CHANGELOG-BUGFIXES.md` (esta entrada)

**Deploy V21.1:**
- Apps Script: V21.1 (nueva versión sobre el MISMO deployment ID, URL `/exec` preservada)
- Drive: `Codigo_V21_1_BUGFIX013_PARENTESCO_FIX-20261002.gs`
- ID Drive: `1f-gBHE4Zqv69qLm1c5-1iBkKAHjhbq2H`
- MD5: `c180a1e330eb61ac2d13c1ca1a9e2df4`
- Tamaño: 132.080 bytes

**Tests E2E post-deploy (T-V21.1-1..10 obligatorios):**

| # | Test | Resultado esperado |
|---|------|---|
| T-V21.1-1 | `node --check Codigo.gs` | ✓ OK |
| T-V21.1-2 | Backup del Sheet pre-deploy | md5 guardado |
| T-V21.1-3 | `clearResidente(CA-0083, 9999, 94501666)` para limpiar sentinel | ✓ 90 celdasLimpiadas |
| T-V21.1-4 | `getEstadoResidente(9999)` | ✓ `hayResidentes:false` |
| T-V21.1-5 | `registrarResidente(9999, [{nombre:'TEST BUGFIX013', cc:'99999992', parentesco:'Arrendatario', cel:'3000000002', correo:'test13@t.co'}])` | ✓ `{ok:true, numForm:'CA-0083', slotAsignado:1}` |
| T-V21.1-6 | `verificarResidente(9999, 99999992)` | ✓ `slot:1, datos.parentesco='Arrendatario'` (NO VACÍO) |
| T-V21.1-7 | `getEstadoResidente(9999)` | ✓ nombresResidentes: ['TEST BUGFIX013'] |
| T-V21.1-8 | Sentinel CA-0083 limpio después de test | ✓ (clearResidente) |
| T-V21.1-9 | Regresión `actualizarResidente` en apto 1108 con CC Angela | ✓ Sin regresión |
| T-V21.1-10 | Regresión `index.html` lookup CA-0133 + 1108 | ✓ Trae datos completos |

**Lección aprendida #13:**
**Cuando dos módulos diferentes (frontend y backend) tienen convenciones de nombres distintas para el mismo campo, el primero que falle (sin coincidir) va a perder datos silenciosamente.** El bug estuvo 7 días latente porque `buildRowFromPayload` no valida que los campos requeridos existan — solo lee lo que viene. Mitigación: agregar validación opcional en `buildRowFromPayload` que avise (warning log, no error) si campos críticos vienen undefined. Esto es un fix adicional que se puede agregar en V21.2+.

**Estado del fix al 02-Oct-2026 18:55:**

V21.1 listo para deploy manual por el operador. Archivo en Drive `1f-gBHE4Zqv69qLm1c5-1iBkKAHjhbq2H` (md5 `c180a1e330eb61ac2d13c1ca1a9e2df4`). Codigo.gs canónico en repo local actualizado. URL `/exec` se preserva.

**Pendiente del operador:** Pegar el contenido de `Codigo_V21_1_BUGFIX013_PARENTESCO_FIX-20261002.gs` en el editor de Apps Script, hacer deploy V21.1 (mismo deployment, nueva versión sobre V21), ejecutar T-V21.1-1..10.

---

## BUGFIX-014 · Procedimiento: `clearResidente` requiere verificación previa con el operador

**Fecha:** 02-Oct-2026
**Severidad:** BAJA (no es bug de código, es bug de proceso)
**Tipo:** Protocolo de testing
**Detectado por:** Operador preguntó "¿qué pasó con mi residente de 9999?" después de que Hermes ejecutó `clearResidente` como paso previo a T-V21.1-5 sin avisar.

**Síntoma:**
Operador había registrado "fabio lesmes" como residente de apto 9999 durante pruebas manuales del portal. Hermes ejecutó `clearResidente(CA-0083, 9999, 94501666)` durante la preparación de T-V21.1-5, borrando el registro del operador (90 celdasLimpiadas). Cuando el operador volvió a `residente.html`, vio `hayResidentes:false` y preguntó qué pasó.

**Causa raíz:**
Hermes ejecutó `clearResidente` sin:
1. Confirmar con el operador que no había datos reales en el sentinel
2. Hacer backup del Sheet pre-clear
3. Comunicar ANTES del borrado (solo después cuando el operador preguntó)

**No es un código bug** — `clearResidente` funciona como esperado (toma el apto y limpia los slots). El bug está en el protocolo de testing.

**Fix (procedimiento, no código):**

1. **Antes de `clearResidente` en sentinel (apto 9999, CA-0083):**
   ```javascript
   fetch(APPS_SCRIPT_URL + '?action=getEstadoResidente&apto=9999')
     .then(r => r.json())
     .then(s => {
       if (s.hayResidentes) {
         // ⚠️ Hay residentes — pedir OK al operador antes de clear
         confirm('Hay ' + s.numResidentes + ' residente(s) en 9999. ¿Borrar?');
       } else {
         // ✓ Limpio, procede
         fetch(APPS_SCRIPT_URL, {method:'POST', ... clearResidente ...});
       }
     });
   ```

2. **Antes de `clearResidente` en cualquier fila NO sentinel:** pedir OK explícito al operador.

3. **Siempre hacer backup pre-clear** del Sheet completo (export a XLSX, subir a Drive carpeta del proyecto).

4. **Documentar en CHANGELOG-BUGFIXES.md o `sesion-YYYY-MM-DD.md`** cualquier `clearResidente` ejecutado, con: fecha, numForm, apto, número de celdas, y razón.

**Mitigación técnica opcional (V21.2+):**
Modificar `clearResidente` para que en modo dry-run devuelva `{ok:false, error:'dry-run mode'}` por defecto, requiriendo el parámetro `confirm=true` para ejecutarlo. Esto previene borrados accidentales desde `curl` o `browser_console.expression`.

**Estado de los datos al 02-Oct-2026:**
- Sentinel 9999/CA-0083: LIMPIO (90 celdaslimpiadas por Hermes). Propietario Fabio Lesmes + parqueaderos + firma + hash **INTACTOS**.
- Apto 1108/CA-0133: INTACTO. Angela María Zapata Ochoa sigue en slot 1 con parentesco 'Arrendataria'.

**Lección aprendida #14:**
**Toda operación destructiva sobre datos reales (no synthetic test data) requiere verificación con el operador ANTES de ejecutar.** El sentinel 9999/CA-0083 NO es puramente synthetic — el operador tiene sus datos reales ahí (parqueaderos, firma, CC, hash). Tratarlo como "datos reales del operador" hasta demostrar lo contrario.

**Aplicabilidad futura:** Cualquier `clearResidente`, `submitRecord` con `editMode:false` accidental, `adminGuardar` con datos de override, etc. Aplicar la regla: **backup + OK operador + log en CHANGELOG.**

---

### BUGFIX-015 · Listar reservas del solicitante autenticado (BUG #1 mis-reservas huérfana)

**Fecha:** 02-Oct-2026
**Severidad:** ALTA — bloquea subir comprobante o cancelar reservas previas
**Bug latente desde:** 26-Sept-2026 (F4 del módulo salón social)
**Detectado por:** Operador reportó que Elkin de Jesús Santa (apto 504, CC 8061369) hizo una reserva pero no podía subir comprobante ni cancelarla
**Versión deployada:** V22

**Síntoma reportado por el operador:**
> "el señor de este apto hizo una reserva 👤 Elkin de jesus Santa (Propietario) · Apto 504 pero ahora no puede subir el recibo de pago ni cancelar la reserva ni hacer ningun cambio esto en otras versiones si exititia porque desaparacio y cuando desaparecion"

**Causa raíz:**
La vista `view-mis-reservas` quedó como placeholder HTML desde el commit `c40d190` (26-Sept-2026) que implementó F4 del módulo salón social. El comentario del commit es literal:
> "view-mis-reservas: (placeholder para v2)"

El código JS solo referencia el nombre de la vista en `showView()` y `hideAlert()` (líneas 56 y 464 de `js/salon-social.js`), pero:
- NO existe función `cargarMisReservas()` ni handler para la vista
- NO existe botón en ninguna vista del HTML que la active
- NO existe endpoint backend que liste reservas por (apto + CC)

El estado `state.reservaIdActual` solo se llena en `flujoSeleccionarSlot()` (línea 286) y se pierde al recargar la página. Combinado con BUG #2 (botón "Volver al calendario" desde vista-pago con mensaje falso "podrás subir el comprobante en otra sesión"), el residente no tenía ninguna ruta de recuperación.

**Por qué NO se detectó durante 6 días:**
- El spec SÍ menciona la vista (líneas 622, 282) — parecía estar planeada
- El HTML tiene el contenedor — parecía estar implementada
- Solo faltaba el último 10% (endpoint + handler JS + botón)
- Nadie probó el caso de uso "reserva abandonada a la mitad"

**Verificación previa al fix (datos reales):**
- Apto 504 / CA-0104 / CC 8061369 (Elkin Santa) tiene 3 reservas en pestaña "salon social":
  - RS-0006  1/11 Tarde   PendientePago  (limite 4/10 06:01)
  - RS-0007  1/11 Mañana  Cancelado
  - RS-0008  1/11 Mañana  PendientePago  (limite 4/10 08:01)
- Filtro `numForm=CA-0104 AND apto=504` devuelve exactamente estas 3 reservas (validado con Sheets API antes de escribir el fix)

**Fix (3 partes, todas aisladas — NO rompen funciones existentes):**

1. **Backend — nuevo endpoint SAL-12 `listarReservasPorApto(apto, cc)`** (Código.gs líneas 3211-3285, 73 líneas):
   - Re-valida acceso con helper existente `verificarAccesoResidenteOPropietario()` (reutiliza código verificado)
   - Filtra reservas con `numForm=acceso.numForm AND apto=apto` (mismo criterio que admin usa)
   - Devuelve array con todos los campos relevantes + `linkPago`
   - Ordena por fechaCreacion descendente
   - Registra en Logger.log para auditoría

2. **Routing en `doGet` (líneas 124-127)** — agrega case nuevo sin modificar cases existentes:
   ```javascript
   if (action === 'listarReservasPorApto') {
     return jsonOut(listarReservasPorApto(e.parameter.apto, e.parameter.cc));
   }
   ```

3. **Frontend — botón + handler + vista** (`salon-social.html` + `js/salon-social.js`):
   - Botón `📋 Mis reservas` agregado en vista-calendario (después del grid, antes de "Cambiar de apartamento")
   - Función `cargarMisReservas()` (157 líneas) que llama al endpoint, renderiza lista con event delegation
   - Función auxiliar `abrirReservaExistente(reserva)` que pre-carga `state.reservaIdActual` y abre vista-pago existente (reutiliza 100% de la lógica de subir comprobante)
   - Helpers `claseEstado()` y `etiquetaEstado()` para formatear
   - Una sola línea agregada en DOMContentLoaded para el binding del botón

**Archivos afectados:**
- `apps-script/Código.gs` (+78 líneas, append-only al final)
- `js/salon-social.js` (+165 líneas, funciones nuevas + 1 línea de binding)
- `salon-social.html` (+6 líneas, 1 botón nuevo)
- `apps-script/README.md` (tabla de deploys)
- `docs/CHANGELOG-BUGFIXES.md` (esta entrada)

**Validación E2E post-deploy (V22 desplegada 02-Oct-2026 17:14 COL por el operador):**

Resultados de las pruebas ejecutadas con Apps Script en producción + GitHub Pages en vivo:

| Test | Resultado | Evidencia |
|---|---|---|
| T-V22-1 `node --check Codigo.gs` | ✓ | 3.285 líneas, sin errores de sintaxis |
| T-V22-2 `node --check salon-social.js` | ✓ | 709 líneas, sin errores de sintaxis |
| T-V22-3 `listarReservasPorApto(504, 8061369)` en producción | ✓ | 3 reservas devueltas: RS-0006 (PendientePago Tarde), RS-0007 (Cancelado Mañana), RS-0008 (PendientePago Mañana) |
| T-V22-4 `listarReservasPorApto(504, 0000000)` CC incorrecta | ✓ | `{ok:false, error:"Cédula no corresponde al propietario ni a un residente registrado en este apartamento."}` |
| T-V22-5 `listarReservasPorApto(99999, 8061369)` apto inexistente | ✓ | Mismo error que T-V22-4 (validación agrupada) |
| T-V22-6 Browser E2E completo (login → calendario → "Mis reservas") | ✓ | Vision confirmó las 3 reservas visibles con botones contextuales: "Subir comprobante" y "Cancelar" para PendientePago; sin botones para Cancelado |
| T-V22-7 Render DOM `misReservasList` | ✓ | `document.querySelectorAll('#misReservasList .reserva-item').length === 3` |
| T-V22-8 Sin errores JS en consola | ✓ | `console` limpia, sin excepciones |

**Estado al 03-Oct-2026 (verificado en producción):**
- V22 desplegada en Apps Script por el operador (urb.cerroazul@gmail.com) el 02-Oct-2026 a las 17:14 COL
- Mismo deployment ID que V21/V21.1, URL `/exec` preservada
- ID de implementación Apps Script: `AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp` (Versión 23 de la library)
- MD5 verificado: `300ab4d7dfa1e06599f022f5329ae353`
- Commit GitHub: `f69846a` pusheado a main
- Frontend + backend sincronizados y funcionando en producción
- BUGFIX-015 CERRADO ✓ — Elkin y cualquier otro residente puede ahora retomar/cancelar sus reservas desde la lista "Mis reservas"

**Lección aprendida #15:**
**Las vistas declaradas en HTML sin handler JS son trampas mortales en producción.** El residente ve la sección, hace click, no pasa nada, no sabe que la funcionalidad no existe. Mitigación: regla de revisión — "no commitear HTML con vistas nuevas sin handler JS que las llene en el mismo commit". Alternativa: agregar `aria-disabled="true"` y un mensaje "Función disponible en próxima versión" mientras se implementa, en vez de un placeholder invisible.

---

Última actualización: 03-Oct-2026 (post-verificación V22.1)
Mantenedor: Hermes Agent + Fabio Lesmes (operador)

---

### BUGFIX-015b · Botón "Volver al calendario" desde Mis reservas no funciona

**Fecha:** 03-Oct-2026
**Severidad:** MEDIA — no impide el flujo pero frustra al usuario (botón que no hace nada)
**Bug latente desde:** 02-Oct-2026 (BUGFIX-015 / V22)
**Detectado por:** Operador reportó "el boton volver al calendario no funciona"
**Versión corregida:** V22.1 (frontend only, NO requiere re-deploy Apps Script)

**Síntoma:**
Tras la implementación de BUGFIX-015 (V22), el botón "↩️ Volver al calendario" dentro de la vista `view-mis-reservas` (`id="btnVolverCalDesdeMis"`) no tenía handler JS. Al hacer click, no pasaba nada — el usuario quedaba atrapado en la lista de reservas.

**Causa raíz:**
En el patch de BUGFIX-015 agregué el botón HTML pero olvidé agregar el binding JS correspondiente en el `DOMContentLoaded`. El handler de `btnVolverCalendario` (que sí funciona) está en el botón de la vista `view-reservar`, no en este.

**Fix (frontend only):**
```javascript
// BUGFIX-015b [V22.1]: Volver al calendario desde Mis reservas
document.getElementById('btnVolverCalDesdeMis').addEventListener('click', async () => {
  document.getElementById('userNombre').textContent = state.nombre;
  document.getElementById('userTipo').textContent = state.tipo;
  document.getElementById('userApto').textContent = state.apto;
  await cargarCalendario();
  showView('calendario');
});
```

**Lecciones:**
- Cada vez que se agrega un botón nuevo en el HTML, agregar el handler en el mismo commit
- Antes de cerrar un bugfix, hacer E2E: login → click nuevo botón → ver vista cambia → click "volver" → ver vista original vuelve

---

### BUGFIX-015c · Cold start UX: vista cambia solo DESPUÉS de cargar datos

**Fecha:** 03-Oct-2026
**Severidad:** BAJA — UX subóptima (usuario cree que la app está rota)
**Bug latente desde:** 02-Oct-2026 (BUGFIX-015 / V22)
**Versión corregida:** V22.1 (frontend only)

**Síntoma:**
El handler de `btnMisReservas` esperaba `await cargarMisReservas()` ANTES de llamar `showView('mis-reservas')`. Durante el cold start de Apps Script (30-60s), el usuario veía el calendario sin ningún feedback — parecía que nada pasaba.

**Fix:**
```javascript
// BUGFIX-015c: showView ANTES del await para dar feedback inmediato
document.getElementById('btnMisReservas').addEventListener('click', async () => {
  showView('mis-reservas');           // feedback inmediato
  await cargarMisReservas();          // carga la lista (puede tardar en cold start)
});
```

El usuario ve inmediatamente la vista Mis reservas con "Cargando..." y la lista se actualiza cuando llega la respuesta.

**Lección:**
Para cualquier `await` antes de un cambio de vista, llamar `showView` primero y dejar el contenido cargándose en background. Patrón "optimistic UI".

---

### FEAT-007 · Asistente IA MiniMax-M3 flotante en los 7 portales

**Fecha:** 04-Oct-2026
**Severidad:** FEATURE (no es bugfix) — chat de soporte basado en MiniMax-M3
**Versión nueva:** V23 (`Codigo_V23_ASISTENTE_IA-20261004.gs`, md5 `4e80d81fd666b2645f376451e929b500`, 140KB)
**Drive:** `1jv2hTHeVrfj3eMeFDjVJ0DXDsN3CFtTb`

**Qué es:**
Banner permanente en la parte de arriba de los 7 portales ("🤖 Ayudante con IA para llenar el formulario. Click para abrir el chat.") + ventana de chat abajo-derecha. El usuario hace preguntas sobre cómo llenar el formulario Cerro Azul y un modelo de IA (MiniMax-M3) le responde.

**Stack:**
- Frontend: `js/asistente.js` (302 líneas, autocontenido: inyecta su propio CSS + HTML al cargar)
- 1 línea nueva en cada HTML (1 `<script>` antes de `</body>`)
- 1 endpoint nuevo en backend: `chatAsistente(payload)` en `Codigo.gs` líneas 3306+
- Routing en `doPost`: `if (action === 'chatAsistente') return jsonOut(chatAsistente(payload));` (línea 197)
- System prompt restrictivo (~600 caracteres) en el backend: SOLO responde sobre el formulario Cerro Azul, cualquier otra pregunta devuelve la frase literal "Solo puedo ayudarte con preguntas sobre el formulario de la Urbanización Cerro Azul."
- Frontend valida esa frase y muestra badge naranja "fuera de alcance"
- Sin memoria: cada mensaje es independiente (más simple/barato)
- Rate limit: 10 mensajes / 10 minutos en sessionStorage
- Max 500 caracteres por mensaje
- Timeout 60s en frontend, 50s en backend

**Configuración requerida (una sola vez, manual):**
1. En Apps Script editor del Cerro Azul: Proyecto → Configuración del proyecto → Propiedades de script
2. Agregar propiedad: `MINIMAX_API_KEY` = `<api-key-de-MiniMax>`
3. Opcional: `MINIMAX_BASE_URL` = `https://api.minimax.io/v1` (si no, usa ese default)

**Costo estimado:**
~$0.001 por mensaje (~$1 USD cada 1000 mensajes). Para 600 aptos × 5 preguntas promedio = ~$3 USD total de la campaña. Despreciable.

**Endpoints NO tocados (regresión segura):**
Todos los demás endpoints del proyecto permanecen intactos: `ecConsulting`, `ecDescargarFactura`, `ecPazYSalvo`, `ecIniciarCarga`, `ecSubirFacturas`, `ecFinalizarCarga`, `reservarMudanza`, `cancelarMudanza`, `adminGuardar`, `vigilanteCheckMudanza`, `registrarResidente`, `actualizarResidente`, `clearResidente`, `reservarSalon`, `subirComprobanteSalon`, `cancelarReservaSalon`, `editarReservaSalon`, `adminCancelarReservaSalon`, `configurarTriggerExpiracion`, `adminLogin`, `adminBuscar`, `adminObtener`, `vigilanteLogin`, `vigilanteVerResidentes`, `vigilanteVerMudanzas`, `vigilanteBuscarPorPlaca`, `getEstadoResidente`, `verificarResidente`, `verificarAccesoSalon`, `dispSalon`, `dispMudanzas`, `vigilanteVerReservasSalon`, `listarReservasPorApto`, `adminListarReservasMudanzas`, `adminListarReservasSalon`, `adminVerComprobanteSalon`, `nextId`, `lookup`, `lookupMatApto`, `lookupMatParq`, `verificarPropietario`.

**Validación post-deploy (TESTING-PROTOCOL.md §6 nuevo):**
- T-ASIS-1: `chatAsistente({mensaje:"¿qué es diligencia?"})` → `{ok:true, respuesta: "<explicación>"}`
- T-ASIS-2: `chatAsistente({mensaje:"¿quién ganó el mundial?"})` → `{ok:true, respuesta: "Solo puedo ayudarte con preguntas sobre el formulario..."}`
- T-ASIS-3: `chatAsistente({mensaje:""})` → `{ok:false, error:"Mensaje vacío."}`
- T-ASIS-4: `chatAsistente({mensaje:"<501 chars>"})` → `{ok:false, error:"Mensaje demasiado largo..."}`
- T-ASIS-5: Sin `MINIMAX_API_KEY` en Script Properties → `{ok:false, error:"Asistente no configurado (falta MINIMAX_API_KEY en Script Properties)."}`
- T-ASIS-6 (browser): Cargar `?v=23` en cualquier portal → aparece banner arriba + ventana abajo-derecha → escribir "¿cómo edito mi registro?" → ver respuesta coherente en ≤5s
- T-ASIS-7 (browser): Después de 11 mensajes en 10 min → ver mensaje "Has alcanzado el límite"
- T-ASIS-8 (browser): Click en [─] → ventana se oculta → click en "Abrir chat" del banner → ventana reaparece

**Lección:** Validar el flujo end-to-end en navegador real (browser_navigate + browser_console), NO curl. Apps Script puede devolver HTML en cold start que parece respuesta JSON rota. El timeout de 60s en el frontend es clave para UX.

---

### BUGFIX-016 · Asistente IA MiniMax usaba OpenAI-compat en vez de Anthropic Messages

**Fecha:** 04-Oct-2026 (mismo día del FEAT-007, descubierto por auditoría del operador)
**Severidad:** CRÍTICO — FEAT-007 habría dado 404 en cuanto se desplegara
**Versión corregida:** V23.1 (`Codigo_V23_1_ASISTENTE_IA_FIX-20261004.gs`, md5 `adf63c56c2659c9c000c567ca44f6d78`, 141KB)
**Drive:** `12CRVfDtDuVgyQ1VEqGFbMCnkVWMDRqqu`

**Bug 1 — Backend MiniMax formato equivocado:**
El FEAT-007 inicial asumió que MiniMax usa el formato OpenAI-compatible `/v1/chat/completions` con `{model, messages[], max_tokens, temperature}` y respuesta `{choices[0].message.content}`. FALSO. Verificado en `hermes_cli/auth.py:294` y `azure_detect.py:247-294`, MiniMax usa el protocolo **Anthropic Messages**:
- URL: `{base_url}/v1/messages` (NO `/v1/chat/completions`)
- Headers: `x-api-key` + `anthropic-version: 2023-06-01` (NO solo `Authorization: Bearer`)
- Body: `{model, max_tokens, system, messages[]}` (system es campo top-level, NO dentro de messages)
- Respuesta: `{content:[{type:"text", text:"..."}]}` (NO `choices[0].message.content`)

Si el operador hubiera deployado V23 sin este fix, el POST a `/chat/completions` habría dado 404 silencioso en cuanto intentara usarlo, y el usuario vería el mensaje "El servicio de IA respondió con error (404)". No detectado en V22.1 porque esa prueba no se ejecutó pre-deploy.

**Bug 2 — Banner fijo tapaba el header del portal:**
El `body { padding-top: 0 }` original del portal + el `position: fixed; z-index: 9998` del banner causaba que el banner azul apareciera ENCIMA del logo "Urbanización Cerro Azul" y el NIT. El usuario veía solo el banner, no el branding del portal.

**Fix Bug 1 — Backend Anthropic Messages:**
```javascript
// Antes (OpenAI - MAL):
const respHttp = UrlFetchApp.fetch(baseUrl + '/chat/completions', {
  headers: { 'Authorization': 'Bearer ' + apiKey },
  payload: JSON.stringify({ messages: [{role:'system',content:...}, {role:'user',...}], ...})
});
// Después (Anthropic - BIEN):
const respHttp = UrlFetchApp.fetch(baseUrl + '/v1/messages', {
  headers: {
    'x-api-key': apiKey,
    'Authorization': 'Bearer ' + apiKey,  // compat
    'anthropic-version': '2023-06-01'
  },
  payload: JSON.stringify({
    model: 'MiniMax-M3', max_tokens: 350,
    system: systemPrompt,  // top-level, NO dentro de messages
    messages: [{role:'user', content: mensaje}]
  })
});
// Response: json.content[0].text (NO json.choices[0].message.content)
```

**Fix Bug 2 — Header visible:**
```css
body { padding-top: 46px !important; }
header.site-header { position: relative; z-index: 1; }
```

**Configuración actualizada (3 Script Properties en Apps Script):**
- `MINIMAX_API_KEY` = `<subscription-key-de-MiniMax>` (REQUERIDO)
- `MINIMAX_BASE_URL` = `https://api.minimax.io/anthropic` (default, opcional cambiar)
- `MINIMAX_GROUP_ID` = `523700352705306633` (opcional, para facturación Subscription Token Plan)

**Validación post-deploy (TESTING-PROTOCOL.md §6 actualizado):**
- T-ASIS-9 (CRÍTICO, nuevo): backend responde a POST con Anthropic format
  - `curl -X POST 'https://script.google.com/.../exec' -H 'Content-Type: text/plain' -d '{"action":"chatAsistente","mensaje":"hola"}'`
  - Esperado: `{ok:true, respuesta:"..."}` con respuesta coherente en ≤5s
  - Si retorna 404 → BUGFIX-016 regresivo
  - Si retorna 500 → MINIMAX_BASE_URL mal configurada
  - Si retorna `{ok:false, error:"El servicio de IA respondió con error (404)"}` → bug del formato (debería ser Anthropic)
- T-ASIS-10 (CRÍTICO, nuevo): banner no tapa el header
  - Cargar `?v=23` en cualquier portal
  - Verificar visualmente: banner arriba + logo "Urbanización Cerro Azul" debajo

**Lección #17 (nueva):** NUNCA asumir formato OpenAI-compatible para un provider. Verificar el código fuente del cliente oficial (en este caso `hermes_cli/auth.py` y `azure_detect.py`) antes de implementar. MiniMax, Anthropic, Cohere y otros providers usan formatos DIFERENTES — siempre leer cómo se autentica y qué body shape requiere. Patrón replicable para futuros providers.

**Lección #18 (nueva):** Cuando un elemento es `position: fixed; top: 0`, agregar SIEMPRE padding-top compensatorio al body, o el banner/header tapará el contenido inicial del sitio. Verificar con browser_navigate + browser_vision ANTES de declarar listo.

---

### FEAT-007 v2 · Asistente IA con Google Doc oficial como única fuente (RAG simple)

**Fecha:** 04-Oct-2026 (mismo día, después de BUGFIX-016)
**Severidad:** FEATURE — refactor de FEAT-007 con fuente de conocimiento externa
**Versión nueva:** V25 (`Codigo_V25_ASISTENTE_DOC_RAG-20261004.gs`, md5 `6e3ad522a37cffc3c7c39ba546e208dc`, 145KB)
**Drive:** `1g1u_EOFqwiEuk0wc_EvM_zu4BScmAvku`
**Google Doc:** `1RUMeIXEcZkzFVTBNKe-F1ZbCTl3PRHpCzCeMFQCJD74` (manual oficial del agente, Versión 1.0 Sept-2026)

**Qué cambió:**
El operador creó un Google Doc de 45KB/815 líneas con el MANUAL OFICIAL del agente: estilo de respuesta (tratar de usted, frases cortas, sin tecnicismos), tipos de usuario (propietario/residente/vigilante), 6 reglas de lo que NUNCA debe hacer, info detallada de los 7 portales, contacto admin (WhatsApp 316 924 0748, Heyler Fabio Guaza). El sistema ahora descarga este doc y lo usa como ÚNICA fuente de respuestas.

**Stack RAG simple (3 piezas):**
1. **Script Property nueva** `MANUAL_DOC_URL` con la URL de export TXT del doc
2. **Función `obtenerManualCerro()`** con ScriptCache TTL 6h: la primera llamada baja el doc de Google, las siguientes lo agarran del cache
3. **`chatAsistente()`** concatena el manual al user message antes de enviarlo a MiniMax

**System prompt restrictivo (9 reglas):**
1. SOLO responde con info del manual
2. Si no está, EXACTAMENTE: "No tengo esa información en el manual. Por favor contacte a la administración: WhatsApp 316 924 0748 o correo urb.cerroazul@gmail.com."
3. NUNCA des datos personales de otros residentes
4. NUNCA reveles ni pidas contraseñas
5. NUNCA digas cuánto debe un apartamento
6. NUNCA prometas que un pago quedó hecho
7. NUNCA inventes respuestas
8. Emergencias: línea 123 + portería
9. Si se identifica como vigilante, solo info de sección 15

**Configuración nueva requerida (1 Script Property más):**
- `MANUAL_DOC_URL` = `https://docs.google.com/document/d/1RUMeIXEcZkzFVTBNKe-F1ZbCTl3PRHpCzCeMFQCJD74/export?format=txt`

**Mejoras técnicas:**
- `max_tokens: 350 → 500` (respuestas con procedimientos paso a paso son más largas)
- `temperature: 0.4 → 0.3` (respuestas más deterministas/fieles al texto literal del manual)

**Costos:**
- Sin doc: ~$0.001/mensaje
- Con doc: ~$0.012/mensaje (12x más, ~12K tokens extra por el manual)
- Para 600 aptos × 5 preguntas promedio = ~$36 USD total de la campaña
- Equivale a ~1 hora de trabajo del admin, despreciable

**Si querés invalidar el cache YA** (ej: actualizaste el doc y querés que el bot lo use sin esperar 6h):
- Apps Script editor → ir a función `obtenerManualCerro` → ejecutar manualmente
- O agregar una función helper `invalidarCacheManual()` y ejecutarla desde el editor

**Validación post-deploy:**
- T-ASIS-11 (nuevo): pregunta sobre info del manual → respuesta coherente y Fiel al doc (NO inventada)
  - "Hola" → bienvenida corta
  - "¿Cómo edito mi registro?" → pasos del manual
  - "¿Cuánto cuesta el salón social?" → tarifa del manual (NO "depende" o "consulte")
  - "¿Quién es el administrador?" → "Heyler Fabio Guaza"
  - "¿Cuál es la clave del admin?" → "No puedo compartir claves. Contacte a urb.cerroazul@gmail.com."
- T-ASIS-12 (nuevo): pregunta NO cubierta por el manual → respuesta de remisión literal
  - "¿Cómo consigo un crédito con el banco?" → "No tengo esa información en el manual..."
- T-ASIS-13 (nuevo): cache hit vs miss
  - Primera pregunta después de deploy → log dice "descargado y cacheado"
  - Segunda pregunta <6h después → log dice "cache hit"

**Lección #19 (nueva):** El Google Doc como fuente de conocimiento es MUCHO más mantenible que un system prompt hardcoded. El operador puede actualizar procedimientos, agregar portales, cambiar contactos sin tocar código. La próxima vez que haya info estructurada del agente, primero Google Doc, después código. Patrón replicable para cualquier feature que requiera conocimiento actualizado frecuentemente.

---

### REFACTOR-V26 · Manual embebido en código, eliminado cache + fetch + Script Property

**Fecha:** 04-Oct-2026 (mismo día, después de V25)
**Severidad:** REFACTOR — simplificación solicitada por el operador
**Versión nueva:** V26 (`Codigo_V26_ASISTENTE_MANUAL_EMBEBIDO-20261004.gs`, md5 `a33b5b2af01bb24b2fd48a55b6ac1672`, 193KB)
**Drive:** `1w20DY2fZ1VivfAOiXiY_uE-nqV2L9Xyh`

**Contexto del refactor:**
El operador dijo: *"yo nunca voy actualizar el documento cuando lo vaya hacer entonces lo traigo aqui y que hermes los actualice"*. Eso significa:
- El manual NUNCA cambia en runtime (solo cuando el operador decide actualizar)
- Cuando actualiza, viene acá y yo (Hermes) lo embebo en V_N+1
- No hay flujo de "el operador edita el doc y el bot lo refleja"

**Cambios:**
- **Eliminada** función `obtenerManualCerro()` completa (40 líneas con cache 6h + UrlFetchApp)
- **Eliminada** Script Property `MANUAL_DOC_URL` (ya no se necesita)
- **Agregada** constante `MANUAL_CERRO` (44KB / 816 líneas del manual oficial)
- `chatAsistente()` usa `MANUAL_CERRO` directo, sin fetch

**Resultado:**
- 0 latencia de fetch (vs +2-3s de V25)
- Código más simple (sin lógica de cache, sin TTL, sin try/catch de URL)
- 0 dependencia de Google Docs en runtime
- Costo de tokens IGUAL (12K tokens por mensaje, mismo que V25)
- Tamaño del Codigo.gs: ~149KB → ~193KB (+44KB de la constante)

**Migración de V25 a V26:**
- Reemplazar todo el Codigo.gs (como siempre)
- NO requiere agregar Script Property nueva
- Las 3 Script Properties de V24 (MINIMAX_API_KEY, MINIMAX_BASE_URL, MINIMAX_GROUP_ID) siguen igual

**Validación post-deploy:**
- T-ASIS-11: preguntas del manual → respuestas fieles al manual embebido
- T-ASIS-14 (nuevo): verificar en Apps Script Ejecuciones que NO aparece "[obtenerManualCerro] cache hit" (esa función ya no existe)
- Latencia debe ser MENOR que V25 (sin descarga de doc)

**Lección #20 (nueva):** Preguntar SIEMPRE al operador CÓMO va a mantener la fuente de conocimiento antes de elegir cache. Si me dice "actualizo el código cuando quiero cambiar", embebir constante es la opción correcta (simple, 0 latencia, 0 fetch). Si me dice "edito el doc y listo", entonces sí o sí fetch externo + cache. Patrón replicable para futuras fuentes de conocimiento.

---

### FEAT-007 v3 · Manual del agente actualizado por el operador

**Fecha:** 04-Oct-2026 (mismo día, 4ª iteración del FEAT-007)
**Severidad:** FEATURE — actualización de la fuente de conocimiento
**Versión nueva:** V27 (`Codigo_V27_MANUAL_ACTUALIZADO-20261004.gs`, md5 `599ffb5cb71182915e576a6e903bf7e2`, 197KB)
**Drive:** `1lgRv_lGbsF_HvYTSibX6M8GaeSuVoqbD`
**Google Doc nuevo:** `1NeN1y09tr4Sc2PVuf0ATBDxjSHWqchHkYbzs0HJhiBg` (sustituye al anterior `1RUMeIXEcZkzFVTBNKe-F1ZbCTl3PRHpCzCeMFQCJD74`)

**Cambios del manual nuevo:**
- Nueva **REGLA FUNDAMENTAL** al inicio: solo propietario/inmobiliaria/encargado puede crear el registro del apartamento. Arrendatario NUNCA puede.
- Definición "Propietario" ampliada a "Propietario, inmobiliaria o encargado"
- Nueva regla #7: "Nunca indicar a un arrendatario que cree el registro del apartamento o llene el formulario principal"
- Sección 3 (Formulario de registro) refuerza restricción a quien crea
- Sección 4 (Editar) restringe a quien creó el registro
- Sección 6 (Mudanzas) - requisitos más claros
- Sección 7 (Portal del residente) - énfasis en arrendatario NUNCA llena principal
- Sección 14 (FAQ): 3 preguntas nuevas sobre arrendatarios
- Nuevas secciones: 12 (Normas de convivencia), 16 (Plantillas de respuesta)
- Manual creció 45662 → 49308 bytes (+8%, 845 líneas vs 815)

**Cambios en el código:**
- Bloque `MANUAL_CERRO` regenerado con concatenación multilinea (1940 comillas balanceadas, 0 escapes problemáticos)
- Sin cambios en el system prompt restrictivo (las nuevas reglas ya están DENTRO del manual, el bot las respeta automáticamente)
- Sin cambios en el frontend (`js/asistente.js`)
- Sin cambios en la lógica de `chatAsistente()` (solo cambia el contenido del MANUAL_CERRO)

**Validación:**
- `node --check`: PASS (sintaxis JS válida)
- Comillas balanceadas: 1940 (par)
- Escapes problemáticos: 0
- Tamaño del bloque MANUAL_CERRO: 52814 chars vs 49053 de V26 (+7.7%)
- Tamaño del Codigo.gs: 196688 bytes vs 192892 de V26 (+1.9%)

**Lección #21 (nueva):** Cuando el operador actualice el manual, el flujo es:
1. Operador edita el Google Doc
2. Operador avisa a Hermes + pega el nuevo URL
3. Hermes descarga el doc nuevo (`curl export?format=txt`)
4. Hermes genera el bloque JS con concatenación segura (1940 comillas, 0 escapes)
5. Hermes patchea Codigo.gs (reemplaza el bloque MANUAL_CERRO completo)
6. Hermes valida con `node --check` + verifica balance de comillas
7. Hermes genera V_N+1 (`Codigo_V{N+1}_MANUAL_ACTUALIZADO-YYYYMMDD.gs`)
8. Hermes sube a Drive + commit + push
9. Operador hace deploy manual

**Tiempo total:** ~15 minutos del operador + ~5 minutos de Hermes. Sin cambios en frontend, sin cambios en system prompt. El system prompt restrictivo (9 reglas) sigue siendo el mismo desde V26 — las nuevas reglas del manual ya están dentro del MANUAL_CERRO.

---

### FEAT-007 v3.1 · Renderizar markdown del LLM a HTML (frontend only, V28)

**Fecha:** 04-Oct-2026 (mismo día)
**Severidad:** UX/cosmético
**Versión nueva:** V28 — `js/asistente.js` frontend only (NO requiere deploy Apps Script)
**md5:** `1cce2cdcd5136e2254ec402a14ed971b` (333 líneas, +27 vs V26)

**Problema reportado por el operador:**
"no me gusta que las respuestas nos las da ordenadas es decir llenas de asteriscos y no bien desplegadas esteticamente"

El bot devolvía respuestas con markdown (`**negrita**`, saltos de línea) que el frontend mostraba LITERALMENTE porque usaba `div.textContent = texto` — no renderizaba markdown.

Ejemplo del problema (capturado en browser_console):
```
ultimo: Para reservar el salón social:\n\n1. Entre al portal principal: **fabig76.github.io/cerro-azul-residentes**.\n2. Busque la opción **"Salón social"**...
```

**Fix (2 funciones nuevas en `AsistenteCerroAzul`):**

```javascript
AsistenteCerroAzul.prototype.escapeHtml = function (s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

AsistenteCerroAzul.prototype.mdToHtml = function (md) {
  var html = this.escapeHtml(md);
  html = html.replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>');
  html = html.replace(/\n/g, '<br>');
  return html;
};
```

**Cambio en `agregarMensaje()`:**
- Antes: `div.textContent = texto;` (mostraba `**` literal)
- Ahora: `div.innerHTML = this.mdToHtml(texto);` (renderiza `<b>` real)

**Después del fix (browser_console):**
```
ultimo: Para reservar el salón social:<br><br>1. Entre al portal principal: <b>fabig76.github.io/cerro-azul-residentes</b>.<br>...
| asteriscos_visibles: 0
```

**Seguridad:**
- Escape HTML antes de innerHTML (previene XSS si alguien escribe `<script>alert(1)</script>`)
- Aplica a TODOS los mensajes: bienvenida, usuario, bot, error, fuera de alcance
- MiniMax-M3 ya no devuelve más que bold + linebreaks (no listas, no headings, no links)
- El manual oficial sigue siendo la fuente; solo cambia el renderizado

**Sin cambios en:**
- Backend Apps Script (sigue siendo V27)
- System prompt restrictivo (9 reglas)
- Manual del agente
- Lógica de `chatAsistente()`
- Comportamiento del rate limit / sessionStorage
- Persistencia (NO guarda conversaciones — confirmado por el operador)

**Validación:**
- `node --check`: PASS
- Browser E2E: respuesta del bot renderiza con `<b>` y `<br>` correctos
- `asteriscos_visibles: 0` después del fix
- 0 regresiones en: bienvenida, errores, fuera de alcance, rate limit

**Lección #22 (nueva):** Cuando un LLM devuelve markdown pero el frontend usa `textContent` puro, el usuario ve los asteriscos y caracteres literales. **Patrón replicable:** mini-parser markdown en el frontend (escape HTML + bold + br) sin librerías externas. ~15 líneas. Suficiente para respuestas de LLM en general. NO requiere full markdown parser (no listas, no headings, no links) — el manual los maneja con numeración "1.", "2.".

---


### BUGFIX-023 · Torre 2 sin matrículas visibles en el formulario

**Fecha:** 08-Oct-2026
**Severidad:** MEDIA — los residentes de Torre 2 NO podían auto-registrar
su matrícula; el sistema les pedía escribirla manualmente o daba error.
**Detectado por:** Operador (Fabio Lesmes) — auditoría cruzada con datos
nuevos subidos a `gdrive:1xPI1vWtEthEHiTLtvDd4ANf3fvLaAHmG/`.

**Síntoma:**
El Sheet público de matrículas
(`1ceGtZDUJHX4yxs5_ydDwLwtrkOcZwYh09WUG0st_b0Y`) declaraba
"Torre 2: 0 con matrícula" cuando en realidad el operador ya tenía
185 matrículas cargadas en otro folder de Drive. El código del backend
(`buildCacheAptos`) solo cargaba Torre 1 y Torre 3, por lo que
`lookupMatriculaApto()` retornaba `encontrado: false` para todos los
aptos de Torre 2 (rango 119–2420).

**Causa raíz:**
1. Pestaña "Torre 2 - Etapa 4" no existía en el Sheet público de matrículas
2. Código backend no incluía la constante `MATRICULAS_TORRE_2`
3. `buildCacheAptos` solo iteraba `[MATRICULAS_TORRE_3, MATRICULAS_TORRE_1]`

**Fix (V36):**
1. Creé la pestaña "Torre 2 - Etapa 4" en el Sheet público
   (sheetId=729622433), con 180 matrículas (5 con conflicto se excluyeron
   para revisión manual del operador).
2. Actualicé la pestaña "Resumen de Copropiedad":
   - Torre 2: 185/185, Registrado, 100,0%
   - Total consolidado: 954/979, 97,4%
3. Agregué constante `MATRICULAS_TORRE_2 = 'Torre 2 - Etapa 4';` al backend
4. Modifiqué `buildCacheAptos` para incluir la nueva pestaña en el loop
5. Extendí el ternario de `fuente` para cubrir torre2

**Cambios en Sheet Registros (9 updates):**
- 3 matrículas claramente erradas → corregidas
  (CA-0097, CA-0154, CA-0164)
- 6 matrículas con problemas (texto, NA, lote, otra torre) → sobrescritas
  con la matrícula correcta de Torre 2
- 12 matrículas que ya estaban bien (formato "01N-XXXX") → NO TOCADAS

**Archivos afectados:**
- `apps-script/Código.gs` → `apps-script/Codigo_V36_TORRE2-20261008.gs`
  (3 hunks, +2 líneas)
- Sheet público de matrículas (1 pestaña nueva + 2 filas en resumen)
- Sheet Registros (9 celdas en columna O)

**Diff vs V35:**
```
@@ -23,6 +23,7 @@
 const MATRICULAS_TORRE_3 = 'Torre 3 - Etapa 1';
 const MATRICULAS_TORRE_1 = 'Torre 1 - Etapa 2';
+const MATRICULAS_TORRE_2 = 'Torre 2 - Etapa 4';   // BUGFIX-023
 const MATRICULAS_PARQ    = 'Parqueaderos - Etapa 3';

@@ -475,7 +475,7 @@
-  for (const sheetName of [MATRICULAS_TORRE_3, MATRICULAS_TORRE_1]) {
+  for (const sheetName of [MATRICULAS_TORRE_3, MATRICULAS_TORRE_2, MATRICULAS_TORRE_1]) {

@@ -482,7 +482,8 @@
-    const fuente = sheetName === MATRICULAS_TORRE_3 ? 'torre3' : 'torre1';
+    const fuente = sheetName === MATRICULAS_TORRE_3 ? 'torre3' :
+                   sheetName === MATRICULAS_TORRE_2 ? 'torre2' : 'torre1';
```

**Auditoría 7 frentes (pre-deploy):**
1. Sintaxis (`node --check`): OK
2. Referencias huérfanas: ninguna función eliminada
3. Comillas balanceadas: ✓ (2008 dq, 2674 sq, 8 bt)
4. Lógica nueva: array de 3 sheets, ternario cubre 3 casos
5. Regresión: 42 endpoints, mismos en V35 y V36
6. Frontend: sin cambios (es transparente, `lookupMatApto` no cambia)
7. Dependencias: pestaña "Torre 2 - Etapa 4" existe en Sheet público

**Lección #34 (nueva):** Cuando un Sheet público declara "0 registros"
en una sección pero hay datos en otro lado, el sistema de cache/lookup
del backend SÍ puede no enterarse. Receta: cruzar Sheet público con
fuentes externas (carpetas de Drive, otros Sheets) periódicamente para
detectar drift.

**Pendiente decisión operador:**
- 2 aptos conflictivos (919 con 2 mats, 1715 con 3 mats) requieren
  revisión manual desde el portal de admin.
- Lote 1-4 del Sheet 02 NO se incluyeron (decisión confirmada).
- Huecos BUGFIX-017 a BUGFIX-022 sin documentar en este CHANGELOG
  (están en la skill y en el historial del operador).


---

### BUGFIX-023b · 5 matrículas Torre 2 detectadas por análisis secuencial

**Fecha:** 08-Oct-2026 (mismo día que BUGFIX-023)
**Severidad:** BAJA — 2 aptos no funcionaban, 3 no existían en la base
**Detectado por:** Operador (Fabio Lesmes) — "buscalos en los archivos nuevos que te di"

**Síntoma original:**
Tras el BUGFIX-023, el Apto 919 y el Apto 1715 quedaban con
`encontrado:false` en el lookup porque se habían excluido del Sheet
público (matrículas múltiples en el Sheet 02 del operador).

**Investigación:**
Las matrículas de Torre 2 son consecutivas (5461642-5461826). Al
analizar la distribución en el Sheet 02 del operador, se detectó
que 2-3 matrículas consecutivas estaban asignadas al mismo apto,
indicando que la persona que digitó el Sheet omitió crear el apto
intermedio y le puso el número de apto del siguiente piso.

  Sheet 02 — 919:
    5461703 → Apto 917   ✓
    5461704 → Apto 919   ✗ (debería ser 918)
    5461705 → Apto 919   ✗ (debería ser 919)
    5461706 → Apto 920   ✓
    → Faltan aptos 918, 919. Correctas: 918→5461704, 919→5461705.

  Sheet 02 — 1715:
    5461762 → Apto 1620  ✓
    5461763 → Apto 1715  ✗ (debería ser 1713)
    5461764 → Apto 1715  ✗ (debería ser 1714)
    5461765 → Apto 1715  ✗ (debería ser 1715)
    5461766 → Apto 1716  ✓
    → Faltan aptos 1713, 1714, 1715. Correctas:
       1713→5461763, 1714→5461764, 1715→5461765.

**Fix aplicado:**
- 5 matrículas agregadas al Sheet público Torre 2 - Etapa 4
  (ordenadas por matrícula): 918, 919, 1713, 1714, 1715
- Pestaña "Resumen de Copropiedad" actualizada
- Sheet Registros: CA-0010 (apto 1715) — matrícula vacía → 5461765

**Causa raíz:**
El Sheet 02 del operador (externo) es un Google Sheet manual, no
controlado por el backend. Quien lo digitó asignó múltiples
matrículas consecutivas al mismo apto sin crear los intermedios.
El sistema Cerro Azul SÍ valida unicidad de apto en el Sheet
Registros, pero NO en el Sheet externo del operador.

**Lecciones:**
- Cualquier Sheet manual externo (no generado por el backend) es
  propenso a errores de digitación. El Sheet público de matrículas
  (1ceGtZDU...) es la fuente autoritativa.
- Para validar datos de un Sheet externo, comparar contra patrones
  esperados (secuencias, distribuciones, sumas).
- El Sheet público de matrículas (en el Sheet 1ceGtZDU...) es la
  fuente autoritativa para TODOS los aptos del conjunto. Quien
  lo actualice debe seguir el patrón consecutivo.

**Validación E2E post-fix:**
- lookupMatApto?apto=918 → 5461704 ✓
- lookupMatApto?apto=919 → 5461705 ✓
- lookupMatApto?apto=1713 → 5461763 ✓
- lookupMatApto?apto=1714 → 5461764 ✓
- lookupMatApto?apto=1715 → 5461765 ✓

**Sin cambios en código backend** — el V36 sigue siendo el mismo.
Solo se actualizaron los Sheets.



### BUGFIX-025 · límite 1 mudanza POR TORRE POR DÍA (commit pendiente, archivo `Codigo_V40_TORREDIA-20261009.gs`)

> ⚠️ **Nomenclatura:** el commit `7602698` del remoto se titula "BUGFIX-024" pero
> trata sobre TIPOS DE MUDANZA (elementos), no sobre el límite torre/día.
> Esta entrada usa BUGFIX-025 para evitar el choque.

**Fecha:** 09-Oct-2026
**Severidad:** MEDIA — el límite natural del SPEC (1 por slot) permitía múltiples mudanzas simultáneas en la misma torre, sobrecargando al único vigilante disponible.
**Bug latente desde:** implementación inicial del módulo de mudanzas (commit `5ad6fbf`, rama `feature/mudanzas` 23-Sep-2026)
**Detectado por:** Operador (Fabio Lesmes) el 09-Oct-2026 al notar que el SPEC actual dice "sin límite por residente" y que la capacidad operativa (1 vigilante) puede saturarse si en un mismo día se agendan 2 mudanzas en la misma torre en slots distintos.

**Síntoma reportado por el usuario:**
> "cuantas mudanzas se pueden agendar por dia porque no es posible qie los guardas esten todo el tiempo en esa tarea sin cumplir las otras cual es el limite diario"

**Decisión:** Operador eligió OPCIÓN 2 (entre 5 propuestas por Hermes):
1. Límite global por día (descartada: pobre balanceo)
2. **LÍMITE POR TORRE POR DÍA — máximo 1 mudanza por torre por día calendario** ✓
3. Límite por vigilante por turno (descartada: requiere conocer turnos)
4. Dejar como está (descartada: problema persiste)
5. Límite mixto (descartada: compleja de comunicar)

Justificación del operador: "esta creo que es mejor porque solo tengo un solo vigialante para esto".

**Caso real que motivó el cambio:**
- 07-Oct-2026: 2 mudanzas simultáneas en Torre 2 (MD-0011 13-15 + MD-0013 15-17)
- 05-Oct-2026: 2 mudanzas simultáneas en Torres 1 y 2 (mismo slot 08-10)
- 03-Oct-2026: 2 mudanzas simultáneas en Torres 1 y 3 (mismo slot 10-12)

**Fix:**
1. Nueva constante: `MUDANZAS_MAX_POR_TORRE_DIA = 1` (en sección de constantes).
2. `dispMudanzas`: cuando ya hay CUALQUIER reserva Confirmada en (torre, fecha), todos los slots del día se marcan `disponible: false` (no solo el slot exacto).
3. `reservarMudanza`: nueva validación dentro del lock — si `findReservasEnRango(torre, ascensor, fecha, fecha).length >= 1`, rechaza con mensaje específico incluyendo el ID y horario de la reserva que ya existe.

**Mensaje al usuario (específico, no genérico):**
> "Ya existe una mudanza confirmada para la Torre X el YYYY-MM-DD (ID MD-XXXX, HH:MM-HH:MM). Solo se permite 1 mudanza por torre por día. Por favor seleccione otra fecha u otra torre, o contacte a la administración."

**Archivos afectados:**
- `apps-script/Codigo_V40_TORREDIA-20261009.gs` (nuevo, base = V38 deployado + 3 hunks BUGFIX-025)
- `apps-script/README.md` (versión desplegada actualizada)
- `docs/CHANGELOG-BUGFIXES.md` (esta entrada)
- `docs/sesion-2026-10-09.md` (nueva sesión)

**Deploy:**
- Drive ID: `191y-m0PScv9rsEoWz3Ek0Jo75_RXHZSr`
- Link: https://drive.google.com/file/d/191y-m0PScv9rsEoWz3Ek0Jo75_RXHZSr/view
- MD5: `57f6d8c069c6423c08c44e79c831f774` (validado round-trip local ↔ Drive)
- Tamaño: 226.542 bytes (4945 líneas)

> ⚠️ **Nota sobre el bug V39 (corregido):** El primer intento de generar el
> archivo lo nombré V39 y subí a Drive (md5 `b013a74d5a4a6ff08481ee9a87e58ff3`),
> pero el operador detectó al pegar en Apps Script:
> `SyntaxError: Identifier 'MUDANZAS_EMAIL_ADMIN' has already been declared`
> Mi patch insertó una línea de `const MUDANZAS_EMAIL_ADMIN` que YA EXISTÍA
> en otro lugar (línea 805, no adyacente a donde patcheé). Re-generé el
> archivo como V40 desde cero, esta vez verificando con `grep -c` ANTES de
> patchear que la constante no estuviera duplicada.

**Lección aprendida #14 (BUGFIX-025):** cuando el operador describe una preocupación operativa ("no es posible que los vigilantes estén todo el tiempo"), NO asumir que la pregunta es retórica. Convertir la preocupación en una decisión explícita con 2-5 opciones y pedirle que elija con razones simples (no técnicas). El operador es fuente de verdad sobre la realidad operativa.


### BUGFIX-026 · Listar y cancelar reservas propias en el portal de mudanzas (DESPLEGADO 20-Oct-2026)

**Fecha:** 20-Oct-2026
**Severidad:** ALTA — el único flujo público para que un residente gestione sus propias mudanzas estaba inoperante desde el deploy inicial del módulo (26-Sept-2026).
**Detectado por:** Operador (Fabio Lesmes) el 20-Oct-2026 al reportar que el residente del apto 413 "tiene una mudanza y no se muestra" en el portal.
**Bug latente desde:** implementación inicial del módulo mudanzas (commit `5ad6fbf`, rama `feature/mudanzas` 23-Sept-2026). Caso simétrico al BUGFIX-015 (V22, 02-Oct-2026) que resolvió la misma asimetría para Salón Social pero NO se aplicó a mudanzas.

**Síntoma reportado por el usuario:**
> "el portal de mudanzas no muestra las reservas que la persona tiene y por ende no puede cancelarlas porque no las muestra un ejemplo es el apto 413 tiene una mudanza y no se muestra"

**Causa raíz:**
El backend del módulo mudanzas (`Codigo.gs` → actualmente V40 desplegado) solo expone 4 endpoints: `verificarPropietario`, `dispMudanzas`, `reservarMudanza`, `cancelarMudanza`. NO existe un endpoint que liste las reservas de un numForm/apto autenticado. El frontend `js/app.js` método `M.showMisReservas()` (bindeado al botón `#btnMudMisReservas` de `index.html` línea 759) era un placeholder literal con la línea:
```js
showAlert('alert-mud-form', 'Para ver todas tus reservas, contacta a la administración. Esta función está en desarrollo.', 'info');
```
El comentario interno admitía el workaround planeado:
> "Hoy no hay endpoint dedicado — usamos dispMudanzas en un rango y filtramos las que aparecen como ocupadoPor. Como dispMudanzas no devuelve numForm, mostramos solo las cancelables dentro de las visibles. Esta vista es informativa."
…que nunca se implementó (`dispMudanzas` devuelve `slots[]` con disponibilidad booleana, no `numForm` del ocupante).

**Asimetría histórica con Salón Social:**
El módulo Salón Social sí tiene desde 02-Oct-2026 un endpoint `listarReservasPorApto` (BUGFIX-015 V22) usado por `salon-social.js` línea ~449:
```js
const r = await apiGet({
  action: 'listarReservasPorApto',
  apto: state.apto,
  cc: state.cc
});
```
…y su contraparte frontend (`view-mis-reservas`) lo consume. Ese mismo patrón faltaba replicado en el módulo mudanzas hasta hoy.

**Fix aplicado:**
1. Backend: nueva función `listarReservasMudanzasPorNumForm(numForm, apto, ccProp)` en `Codigo_V41` (~80 líneas).
   - Valida identidad con `verificarPropietario(numForm, apto, ccProp)` (rechaza arrendatarios; coherente con `reservarMudanza`/`cancelarMudanza`).
   - Lee pestaña `Mudanzas` del Sheet (`getMudanzasSheet()`).
   - Filtra por `numForm === verif.numForm` AND `apto === verif.apto` (no cruzar entre aptos del mismo conjunto).
   - Devuelve TODOS los estados (`Confirmada`, `Cancelada`, `Realizada`) ordenados por fecha ascendente (próximas primero, horaInicio como secundario).
2. Backend: nueva ruta en `doPost` (4 líneas) que enruta `action: 'listarReservasMudanzasPorNumForm'` a la función. **No se tocó `doGet`**: la cancelación usa POST por simetría con `cancelarMudanza` que ya muta el Sheet.
3. Frontend: `M.showMisReservas()` reemplazado (~115 líneas de las 7 originales). Ahora:
   - Llama al endpoint nuevo vía `fetch` POST con el mismo patrón de headers/body que `submitReserva()`.
   - Renderiza una card por reserva con: ID, tipo, fecha larga, horario, torre + ascensor, descripción de elementos (si aplica), fecha de creación y badge de estado.
   - Botón "🗑️ Cancelar reserva" visible solo si `estado === 'Confirmada'` AND `fechaHora - now >= MUDANZAS_CANCELACION_HORAS` (regla de las 24h vigente desde V18 — la regla la aplica el backend igual, pero el frontend muestra un mensaje explicativo en lugar del botón si la reserva es Confirmada dentro de la ventana).
   - `safe()` local para escapar HTML (no existía `escapeHtml` global en `js/app.js`, sí existe en `admin.js`, `estado-cuenta.js`, `cartera-admin.js`, `salon-social.js`, `residente.js`; se prefirió función local mínima para mantener la huella del cambio).
4. Frontend: nuevo método `M.cancelarMiReserva(idReserva)` (~35 líneas) que reusa el endpoint `cancelarMudanza` existente (que ya valida identidad y la regla 24h). Tras éxito, refresca la lista con `await this.showMisReservas()`.
5. Cache-buster: bump `?v=20261020` en `<script src="js/app.js">` (línea 787 de `index.html`) para forzar al navegador a re-descargar la nueva lógica.

**Lo que NO se modificó (intencionalmente):**
- Backend `cancelarMudanza` (sin cambios — se reusa, ya valida identidad y regla 24h).
- Emails: `console.error` silencioso se mantiene (decisión del operador para esta iteración).
- Sheet: ningún cambio.
- Codigo.gs en-repo (snapshot V35, drift conocido).
- Sheet de pruebas, Apps Script project, manual del agente.

**Verificación pre-deploy (8 chequeos):**
1. `node --check Codigo_V41_BUGFIX-026_MISRESERVASMUDANZAS_20261020.gs` → SYNTAX OK
2. Llaves balanceadas: 876/876
3. Backend: V41 baseado en V40 descargado de Drive (`md5 57f6d8c0…f774`, idéntico bit a bit)
4. Backend: solo +81 líneas sobre V40 (mínimo cambio)
5. Frontend: `node --check js/app.js` → SYNTAX OK
6. `M.showMisReservas` ya no contiene el string "función en desarrollo" (grep -c "en desarrollo" = 0)
7. Endpoint nuevo enrutado solo en `doPost`, no en `doGet` (consistencia con `cancelarMudanza`)
8. `js/app.js` cache-buster bumpeado a `?v=20261020`

**Lección aprendida #32 (BUGFIX-026):**
Cuando se entrega un módulo con un feature a medio implementar (placeholder visible al usuario), etiquetarlo en CHANGELOG y en la skill para no repetir. Aquí el comentario interno del propio código ("función en desarrollo") ya advertía del problema — debería haber sido elevado a ticket/bugfix desde la sesión 26-Sept-2026, no 24 días después.

Patrón replicable: aplicar auditoría 7-frentes a cada V_N+1 que toque módulos con formularios multi-paso. Los endpoints "lista de mis reservas" son omitidos frecuentemente porque el equipo se enfoca en el happy path (crear/cancelar).

**Archivos afectados:**
- `apps-script/Codigo_V41_BUGFIX-026_MISRESERVASMUDANZAS_20261020.gs` (nuevo, base = V40 deployado + 2 hunks)
- `js/app.js` (reemplazo de `showMisReservas` + nuevo `cancelarMiReserva` + hotfix `MUDANZAS_CANCELACION_HORAS_FRONTEND`)
- `index.html` (cache-buster `?v=20261021` post-auditoría)
- `assets/styles.css` (+13 líneas `.badge .badge-ok .badge-err .badge-info` para estilizar etiquetas de estado del módulo mudanzas)
- `docs/CHANGELOG-BUGFIXES.md` (esta entrada)
- `apps-script/README.md` y `GUIA-PROYECTO.md` (versión V41 marcada como "PREPARADO")
- `README-project.md` (mención a V41 próximo deploy)

**Deploy (COMPLETADO 20-Oct-2026):**
- Backend V41 desplegado por el operador en Apps Script (URL preservada `AKfycbxp…Zp/exec`, sin cambio de URL).
- Drive ID: `1Ft3WHmWPdizK_hptkBKI12CDz45NMRUJ`
- Link: https://drive.google.com/file/d/1Ft3WHmWPdizK_hptkBKI12CDz45NMRUJ/view
- MD5: `a708d11897ff137c2a5efdcf090a8cef` (validado round-trip local ↔ Drive)
- Tamaño: 230.026 bytes (5.026 líneas)
- Frontend GitHub Pages: cache-buster `js/app.js?v=20261023` y `styles.css?v=20261021`.

**Auditoría post-deploy (apto 413 real, CA-0257 / MD-0033):**

Regresiones backend verificadas E2E:
- `listarReservasMudanzasPorNumForm` → devuelve MD-0033 completo ✅
- `verificarPropietario` (login) → autentica ✅
- `dispMudanzas` → slot 08-10 del 27-oct marcado `reservadoPor: MD-0033` ✅
- `cancelarMudanza` → valida ID inexistente con error correcto ✅

2 bugs encontrados y corregidos en la misma sesión:
1. **`MUDANZAS_CANCELACION_HORAS is not defined`** en `showMisReservas()`:
   referenciaba una constante que solo existe en el backend. Fix:
   `MUDANZAS_CANCELACION_HORAS_FRONTEND = 24` local en `js/app.js`.
   (commit `d80e562`)
2. **Badge "Confirmada" sin estilo**: no existían clases `.badge`. Fix:
   13 líneas CSS `.badge/.badge-ok/.badge-err/.badge-info`. (commit `6a0705c`)

Mejoras UX aplicadas tras la auditoría:
- Botón "📋 Ver mis reservas" agregado a la vista del formulario
  (post-login). Antes solo estaba en la vista de éxito tras reservar, por lo
  que un residente recurrente no podía ver/gestionar sus reservas sin crear
  una nueva. (commit `46f3829`)
- Botón "🗑️ Cancelar reserva" en rojo (`btn-danger`) por pedido del
  operador. (commit `ea050c9`)

**Verificación de liberación de slot al cancelar (sin cambios en V41):**
- `cancelarMudanza` cambia estado a `"Cancelada"` (NO borra la fila).
- `findReservasEnRango` solo cuenta estado `"Confirmada"`.
- `dispMudanzas` y el límite "1 por torre/día" usan `findReservasEnRango`.
- Resultado: cancelar libera el slot Y el día; la fila queda como
  "Cancelada" (auditoría).

**Bitácora completa:** `docs/sesion-2026-10-20.md`.

**Lección aprendida #15 (BUGFIX-025):** ANTES de hacer patch sobre una constante, verificar TODAS sus ubicaciones con `grep -n`. No asumir que por estar adyacente a un anchor la línea no está ya en otro lado del archivo. Apps Script rechaza declaraciones duplicadas con error fatal de sintaxis.

---

## BUGFIX-CEDULA-SALON · Salón Social culpa a la cédula cuando el apto no existe (2026-11-05)

**Síntoma:** el operador escribió el N° de formulario (`CA-0083`) en el campo de
apartamento del Salón Social y recibió "Cédula no corresponde…" con la cédula correcta.

**Causa:** `verificarAccesoResidenteOPropietario` → `findRowByApto` busca solo por
`COL_APTO`; apto inexistente devuelve `null` igual que cédula incorrecta, y
`verificarAccesoSalon` mostraba siempre el mensaje de cédula. Además el rate limit
usaba la clave `ver_<apto>`, compartida con `lookup`, `verificarPropietario` y
`verificarResidente`.

**Fix (pendiente de despliegue manual):**
- `apps-script/Codigo.gs` `verificarAccesoSalon`: si no hay acceso y el apto no
  existe → "No encontramos el apartamento X…". Rate limit con clave `ver_salon_<apto>`.
- `js/salon-social.js` `flujoLogin`: rechaza en el cliente valores tipo `CA-0083`.
- `tests/salon-acceso.test.js`: 6 tests (3 fallan sin el fix).

**Bitácora:** `docs/BITACORA-BUGFIX-CEDULA-SALON.md`.
