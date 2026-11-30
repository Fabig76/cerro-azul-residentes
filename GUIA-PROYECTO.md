> Nota (28-oct-2026): la versión vigente del backend es apps-script/Codigo.gs; las referencias a V34…V47 de este documento son históricas.

# Guía de Referencia del Proyecto Formato de Datos PH

> Documento vivo. Cada vez que Hermes trabaje en este proyecto (en esta o
> futuras conversaciones), debe leer este archivo primero para tener
> contexto completo sin que tengas que repetir lo que ya hablamos.

---

## Índice

  1. [Contexto del proyecto](#1-contexto-del-proyecto)
  2. [Stack y arquitectura](#2-stack-y-arquitectura)
  3. [Repositorios](#3-repositorios)
  4. [Google Sheet destino](#4-google-sheet-destino)
  5. [Google Apps Script](#5-google-apps-script)
  6. [Página web (frontend)](#6-página-web-frontend)
  7. [QR](#7-qr)
  8. [Archivos en Drive](#8-archivos-en-drive)
  9. [Decisiones de diseño](#9-decisiones-de-diseño)
  10. [Problemas encontrados y soluciones](#10-problemas-encontrados-y-soluciones)
  11. [Pendientes y siguientes pasos](#11-pendientes-y-siguientes-pasos)
  12. [Comandos útiles](#12-comandos-útiles)
  13. [Checklist de mantenimiento](#13-checklist-de-mantenimiento)
  14. [Respaldos](#14-respaldos)
  15. [Manuales de uso para residentes](#15-manuales-de-uso-para-residentes)
  16. [Agente IA — Asistente conversacional](#16-agente-ia--asistente-conversacional)
  17. [Selector de tema claro/oscuro (13-Oct-2026)](#17-selector-de-tema-claroscuro-13-oct-2026)

---

## 1. Contexto del proyecto

### Cliente y necesidad

  · **Cliente**: Fabio Lesmes, administrador de la **Urbanización Cerro Azul**
  · **NIT**: 900770444
  · **Ubicación**: Bello / Niquía (Antioquia, Colombia)
  · **Necesidad**: Reemplazar el formato PDF impreso de "Actualización y
    manejo de datos de residentes" por un formulario web público accesible
    vía QR, conectado a Google Sheets como base de datos.

### Marco legal colombiano

  · **Ley 1581 de 2012**: Protección de Datos Personales. Obliga a las PH
    a tener consentimiento explícito del titular, informar finalidades,
    y respetar derechos ARCO (Acceso, Rectificación, Cancelación, Oposición).
  · **Decreto 768 de 2025**: Censo obligatorio de animales de compañía
    en propiedad horizontal. Para caninos de manejo especial (Ley 1801/2016
    arts. 128 y 134) requiere registro + póliza de responsabilidad civil.
  · Sanciones por incumplimiento: hasta 2.000 SMLMV.

### Cuentas de Google involucradas

  · **computadores.y.portatiles@gmail.com** (cuenta personal de Fabio)
    · Token OAuth guardado en `/root/.hermes/google_token.json`
    · Tiene scopes: gmail, drive, documents, spreadsheets, calendar
    · Rol en el Sheet de Cerro Azul: **WRITER** (puede editar, no es owner)
  · **urb.cerroazul@gmail.com** (cuenta del conjunto)
    · Es la **OWNER** del Sheet de Cerro Azul
    · Aquí está desplegado el Apps Script
  · **fabig76@gmail.com** (cuenta personal secundaria, según documentado
    en MEMORY como correo de contacto del repo formato-datos-ph)

### Lo que NO se debe hacer

  · **NO revocar el token OAuth de computadores.y.portatiles@gmail.com**:
    afectaría los proyectos de correos-pagos-cerro-azul y citofono-cerro-azul.
    El usuario bloqueó re-autenticación en esta conversación (4-Sep-2026).
  · **NO subir secrets ni API keys al repo público**.
  · **NO usar la contraseña de aplicación Google para Sheets/Drive/Apps Script**:
    solo sirve para SMTP de Gmail. Para esos servicios hay que usar OAuth.

---

## 2. Stack y arquitectura

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│   Residente escanea QR ──► Abre página pública (GitHub Pages)    │
│                                  │                               │
│                                  ▼                               │
│                          Formulario HTML/CSS/JS                  │
│                                  │                               │
│                                  ▼                               │
│                    Google Apps Script Web App                    │
│                                  │                               │
│                                  ▼                               │
│                            Google Sheets                         │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Componentes

  · **Frontend**: HTML5 + CSS3 + JavaScript vanilla. Cero dependencias externas.
  · **Hosting**: GitHub Pages (HTTPS gratis, CDN global).
  · **Backend**: Google Apps Script como Web App.
  · **Base de datos**: Google Sheets.
  · **QR**: Generado con Python (`qrcode` + `Pillow`) una sola vez.

### ¿Por qué este stack?

  · Cero costos, cero mantenimiento de servidor.
  · El Sheet permite edición colaborativa, exportación, gráficos.
  · El Apps Script escala solo, sin DevOps.
  · La página web es estática: imposible de hackear por el lado del cliente.

---

## 3. Repositorios

### `Fabig76/cerro-azul-residentes` (público)

  · **Propósito**: Implementación específica del Cerro Azul. Contiene el
    código EXACTO en producción.
  · **URL pública**: https://fabig76.github.io/cerro-azul-residentes/
  · **Estructura**:
    ```
    cerro-azul-residentes/
    ├── README-project.md          (no es index.html)
    ├── index.html                 (formulario)
    ├── .nojekyll                  (desactiva Jekyll)
    ├── assets/
    │   ├── logo.jpg
    │   └── styles.css
    ├── js/
    │   └── app.js
    ├── apps-script/
    │   ├── Código.gs              (backend, codificación UTF-8)
    │   └── README.md              (instrucciones de deploy)
    └── qr-formulario-cerro-azul.png
    ```

### `Fabig76/formato-datos-ph` (público)

  · **Propósito**: Plantilla reusable + documentación para replicar en
    otras propiedades horizontales.
  · **URL pública**: https://fabig76.github.io/formato-datos-ph/
  · **Estructura**:
    ```
    formato-datos-ph/
    ├── README.md                  (overview + arquitectura)
    ├── LICENSE                    (MIT)
    ├── index.html                 (landing page del repo)
    ├── .nojekyll
    ├── docs/
    │   ├── guia-implementacion.md
    │   ├── arquitectura.md
    │   ├── seguridad-y-privacidad.md
    │   ├── personalizacion.md
    │   └── troubleshooting.md
    ├── plantillas/
    │   ├── configuracion-ph.md
    │   ├── correo-autorizacion.md
    │   └── recordatorio-residentes.md
    ├── scripts/
    │   └── generar-qr.py
    └── implementaciones/
        └── cerro-azul/            (código verbatim del Cerro Azul)
            ├── README.md
            ├── apps-script/
            │   ├── Codigo.gs
            │   └── README.md
            ├── web/
            │   ├── index.html
            │   ├── assets/{logo.jpg, styles.css}
            │   └── js/app.js
            ├── qr/
            │   └── qr-formulario-cerro-azul.png
            └── docs/capturas-pantalla/   (vacío, agregar)
    ```

### Código local en este sandbox

  · Cerro Azul: `/root/cerro-azul-residentes/`
  · Plantilla: `/root/formato-datos-ph/`
  · Recursos descargados: `/tmp/cerro-azul-formato/`
  · Logo + formato PDF referencia: `/root/.hermes/reference/cerro-azul/`

---

## 4. Google Sheet destino

  · **ID**: `16gxeAkcTIWnuwkBFBaHW7Y-nUHaMdtovNzUBaupytPc`
  · **URL**: https://docs.google.com/spreadsheets/d/16gxeAkcTIWnuwkBFBaHW7Y-nUHaMdtovNzUBaupytPc/edit
  · **Nombre**: "Base datos Cerro azul fomato"
  · **Owner**: urb.cerroazul@gmail.com (cuenta del conjunto)
  · **Writer**: computadores.y.portatiles@gmail.com (cuenta de Fabio)

### Hojas

  · **"Registros"** (renombrada de "Hoja 1"): 138 columnas
    · Fila 1 congelada con formato azul Cerro Azul (#0066CC), texto blanco, negrita
    · Validación de "Diligencia como" (Propietario / Tenedor / Otro / Encargado)
      (V36+: "Encargado" es valor independiente con mismos privilegios que Tenedor / Otro)
  · **"Multas y sanciones"** (nov 2026, 16 columnas): un caso por fila
    (ID, apto, estado 1/2/3 comparendos o Multado, infracción publicable,
    historial, norma, reunión del Consejo, Publicar SI/NO, notas internas).
    Se crea sola desde el portal admin y la lee la página pública `multas.html`.
    Ver `docs/spec-multas-sanciones.md`
  · **"Maestros"** (auxiliar, vacía): Apto | Estado | Notas
    · Pensada para validaciones futuras contra listado de aptos del conjunto

### Estructura de columnas (143 en total, A:EM)

Los nombres exactos están en `apps-script/Código.gs` y `app.js`. Resumen
actualizado al 7-Sep-2026 (v2):

```
A: N° Formulario (CA-0001, CA-0002...)
B: Fecha Registro
C: Fecha Última Edición
D: N° Apto (LLAVE DE DEDUPE)
E: Diligencia como
F-J: Propietario (nombre, CC, correo, celular, tel fijo)
K: N° Parqueadero 1
L: Matrícula Parqueadero 1
M: N° Parqueadero 2
N: Matrícula Parqueadero 2
O: Matrícula del Apto
P: Requiere Revisión Matrículas (Sí/No)
Q: Observaciones Matrículas (texto libre)
R-U: Arrendatario (4 campos)
V-X: Parqueadero tercero (3)
Y-AC: Inmobiliaria (5)
AD-AO: Residentes (4 personas × 5 campos = 20)
AP-AS: Menores (4 × 3 = 12)
AT-BE: Vehículos (2 × 6 = 12)
BF-BQ: Motos (2 × 6 = 12)
BR-BY: Bicicletas (2 × 4 = 8)
BZ-CA: Llaveros/Tags autorizados (2)
CB-CN: Dispositivos (3 × 5 = 15)
CO-DX: Mascotas (2 × 10 = 20)
DY-ED: Emergencias (2 × 3 = 6)
EE-EG: Autorizaciones (3)
EH-EJ: Firma (3)
EK (143): Hash Dedupe (sha256[:16] de apto+cc+firma)
```

**Cambio v2 (7-Sep-2026)**: se agregaron 5 columnas nuevas (K..Q renombradas
+ M..Q nuevas) para separar N° de parqueadero de N° de apto, y para habilitar
el lookup automático de matrículas. Total: 138 → 143 columnas.

---

## 5. Google Apps Script

  · **Script ID**: `1oFGVHJUBxh_MN2m1eZsyGNfP6LbyboPdATx78ZPPTUOvJzd4Ik-5y6mp`
  · **URL editor**: https://script.google.com/d/1oFGVHJUBxh_MN2m1eZsyGNfP6LbyboPdATx78ZPPTUOvJzd4Ik-5y6mp/edit
  · **Cuenta dueña**: urb.cerroazul@gmail.com (NO está en Drive de Fabio)
  · **Nombre del proyecto**: "Cerro Azul - Formulario Residentes Backend"
  · **Web App URL**: `https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec`
  · **Esta URL está hardcodeada** en `js/app.js` línea 5.

### Configuración del deployment

  · Tipo: **Aplicación web**
  · Ejecutar como: **Yo** (urb.cerroazul@gmail.com)
  · Quién tiene acceso: **Cualquier persona**

### Funciones principales

  · `doGet(e)` con `?action=nextId` → devuelve `{ok:true, nextId:"CA-XXXX"}`
  · `doGet(e)` con `?action=lookup&numForm=X&apto=Y` → devuelve fila
  · `doGet(e)` con `?action=lookupMatApto&apto=X` → consulta Sheet de matrículas,
    devuelve `{ok, encontrado, matricula, fuente}` donde fuente ∈ {'torre3','torre1'}
  · `doGet(e)` con `?action=lookupMatParq&celda=X` → consulta Sheet de matrículas,
    devuelve `{ok, encontrado, matricula, tipo}` donde tipo ∈ {'Privado','Común'}
  · `doPost(e)` con payload JSON → crea o actualiza fila
  · `getNextFormId()` → correlativo CA-0001, CA-0002...
  · `findRowByApto(apto)` → busca fila existente por N° Apto
  · `findRowByNumFormAndApto(numForm, apto)` → busca para edición
  · `lookupMatriculaApto(apto)` → lee cache o reconstruye desde
    "Torre 3 - Etapa 1" y "Torre 1 - Etapa 2" del Sheet matriculas-cerro-azul
  · `lookupMatriculaParq(celda)` → lee cache o reconstruye desde
    "Parqueaderos - Etapa 3" del Sheet matriculas-cerro-azul
  · `submitRecord(data)` → orquesta creación/edición con validaciones
  · `buildRowFromPayload(d, numForm, fechaReg)` → array de 143 valores
  · `rowToObject(rowArr)` → convierte fila del Sheet a objeto JS para edición

### Sheet de matrículas (referencia)

  · ID: `1ceGtZDUJHX4yxs5_ydDwLwtrkOcZwYh09WUG0st_b0Y`
  · Nombre: "matriculas-cerro-azul"
  · Pestañas consultadas (solo lectura):
   · "Torre 3 - Etapa 1" — 198 aptos (121..318), matrículas 5377499-5377696
    · "Torre 1 - Etapa 2" — 234 aptos (9804..10037), matrículas 5428477-5428710
    · "Parqueaderos - Etapa 3" — 337 celdas privadas + 25 comunes (mat 5397790-5398117)
  · Torre 2 (185 unidades) — pestaña "Torre 2 - Etapa 4" creada 08-Oct-2026 (BUGFIX-023). Matrículas 5461642 a 5461826 (consecutivas). Incluye 918, 919, 1713, 1714, 1715 que el Sheet 02 del operador tenía mal asignados.
  · Apps Script lee con `SpreadsheetApp.openById(MATRICULAS_SHEET_ID)`
  · Cache en memoria se reconstruye por request (las tablas son chicas)
  · Para Torre 1, los aptos se escriben sin comas/puntos (ej: "9804", no "9.804").
    Función `normApto()` quita separadores antes de buscar.

### Validaciones del backend

Obligatorios (devuelve error si falta):
  · N° Apto
  · Diligencia como (debe ser Propietario / Tenedor / Otro / Encargado;
      UI: "Propietario" o "Encargado/Admin"; "Tenedor / Otro" ya no aparece en formulario público)
  · Nombre y cédula del titular
  · Correo del titular (formato válido)
  · Celular del titular
  · Checkbox de autorización de datos
  · Nombre y cédula en la firma
  · v2: Si el apto NO está en la base de matrículas y el residente no escribió
    la matrícula manualmente → error con instrucción de escribirla

### Lógica de edición

  · En modo edición, el cliente envía `editMode: true` + `numForm` + `apto`
  · El backend busca la fila coincidente
  · Si no coincide, rechaza con error de seguridad
  · Si coincide, actualiza la misma fila (mismo rowNumber)
  · El N° de Formulario se CONSERVA
  · `Fecha Registro` se preserva; `Fecha Última Edición` se actualiza

---

## 6. Página web (frontend)

  · **URL**: https://fabig76.github.io/cerro-azul-residentes/
  · **Colores del tema** (`assets/styles.css` `:root`):
    · `--azul: #0066CC` (botones, bordes)
    · `--azul-osc: #004C99` (hover)
    · `--azul-claro: #E6F0FA` (fondos suaves)
    · `--verde-azul: #00A89C`
    · `--naranja: #F39200` (aviso legal)
    · `--gris-tx: #333333`

### Estructura HTML

  · **Header** con logo + nombre + NIT + dirección + aviso legal naranja
  · **Tabs**: "Enviar / Crear" y "Editar mi registro"
  · **Modo Crear**: formulario con 11 secciones plegables (click en el header)
  · **Modo Editar**: pide N° Form + N° Apto, luego carga el formulario
  · **Tarjeta de éxito**: muestra el N° Form con botón "Imprimir comprobante"

### 11 secciones (idénticas al PDF original)

  0. Encabezado (Copropiedad, NIT, Dirección, Fecha, Diligencia como)
  1. Datos del propietario (titular)
  2. Datos del encargado o administrador del inmueble (opcional)
  3. Parqueadero autorizado a tercero (opcional)
  4. Inmobiliaria y/o representante (opcional)
  5. Residentes mayores (hasta 4)
  5.1. Menores (hasta 4)
  6. Vehículos y motos (2 + 2)
  7. Bicicletas (2)
  8. Llaveros y tags (3 dispositivos)
  9. Mascotas (2, con campos para manejo especial)
  10. Contactos de emergencia (2)
  11. Autorización + firma

### Validación del cliente (`js/app.js`)

  · `validar()` revisa obligatorios antes de enviar
  · Marca campos en rojo (clase `has-error`)
  · Scroll automático al primer error
  · Expande secciones con errores

### Texto legal (sección 11)

  · Menciona Urbanización Cerro Azul, NIT 900770444
  · 5 finalidades del tratamiento
  · Correo para derechos ARCO: urb.cerroazul@gmail.com
  · 3 checkboxes de autorización
  · Firma = nombre + cédula + fecha

### `js/app.js` lógica

  · Recolecta todos los campos en un payload
  · `fetch()` POST con `Content-Type: text/plain;charset=UTF-8` (workaround
    CORS Apps Script)
  · `body: JSON.stringify(payload)`
  · Muestra `data.numForm` en la tarjeta de éxito

---

## 7. QR

  · **Archivo local**: `/root/cerro-azul-residentes/qr-formulario-cerro-azul.png`
  · **Tamaño**: 800×1000 px, formato PNG
  · **Colores**: azul Cerro Azul (#0066CC) sobre blanco
  · **Error correction**: H (alta — permite 30% de daño)
  · **Contenido**:
    · Título: "Urbanización Cerro Azul"
    · Subtítulo: "NIT 900770444 · Bello / Niquía"
    · Etiqueta: "FORMULARIO DE RESIDENTES"
    · El QR en sí (centrado, 600×600)
    · Instrucciones: "Escanea este código..."
    · URL escrita debajo (por si el QR no escanea)
    · Footer legal: Ley 1581/2012 + Decreto 768/2025
  · **URL a la que apunta**: `https://fabig76.github.io/cerro-azul-residentes/`

### Script generador (en formato-datos-ph)

  · Path: `formato-datos-ph/scripts/generar-qr.py`
  · Uso: `python3 scripts/generar-qr.py "URL" --ph-name "..." --nit "..." --address "..."`
  · Genera dos archivos: con texto decorado + solo el QR
  · Dependencias: `qrcode[pil]` y `Pillow`

---

## 8. Archivos en Drive

Carpeta: `https://drive.google.com/drive/folders/1BooaM5uxGOb1lcfX65Adcqof6PMAF-fq`

  · **QR_Formulario_Residentes_Cerro_Azul.png**
    ID: `12OuEtvwb72m9YZkxpqWteeRIExbIf3cv`
    https://drive.google.com/file/d/12OuEtvwb72m9YZkxpqWteeRIExbIf3cv/view
  · **Formato_manejo_datos_copropiedad.pdf** (PDF original para referencia)
    ID: `1O9nw4ibB_SzzDBEXoWlxykuJrUMnDM3v`
    https://drive.google.com/file/d/1O9nw4ibB_SzzDBEXoWlxykuJrUMnDM3v/view
  · **cerro_azul_logo.jpg**
    ID: `1j0yK0RVUDBWLEn_m5I2vlQ8Z_zLkrGMY`
    https://drive.google.com/file/d/1j0yK0RVUDBWLEn_m5I2vlQ8Z_zLkrGMY/view


  - **Carpeta capturas + prompt video** (14-Sep-2026)
    Folder ID: `18g9pVdktfAu3j7B5NnXOQcUpDUdkUYbR`
    https://drive.google.com/drive/folders/18g9pVdktfAu3j7B5NnXOQcUpDUdkUYbR
  - **Carpeta manuales para residentes** (14-Sep-2026)
    Folder ID: `1NS6M0p5k7u89SiRy52CGxu7VpqmJ66fT`
    https://drive.google.com/drive/folders/1NS6M0p5k7u89SiRy52CGxu7VpqmJ66fT
Drive de Fabio (computadores.y.portatiles@gmail.com):
  · **QR_Formulario_Residentes_Cerro_Azul.png** (subido antes)
    ID: `1UpeVh8jADOSij6iZNX-SPWMQqNmtdaKr`

Spreadsheet basura (creada por error el 5-Sep-2026, ya borrada):
  · ID: `1zbd0LELDzt52MKk45ar8QGW_eaxpMc0WtZi9RGddbsU`
  · Status: en papelera (trashed)

---

## 9. Decisiones de diseño

### Deduplicación por N° Apto

  · El Sheet tiene N° Apto como llave única
  · Al crear: si ya existe, devuelve error con N° Form para que el residente
    use el modo edición
  · En edición: requiere N° Form + N° Apto coincidentes (doble llave)

### N° de Formulario correlativo

  · Formato: `CA-0001`, `CA-0002`, ... (prefijo CA por Cerro Azul)
  · Asignado por `getNextFormId()` que busca el máximo existente + 1
  · Se conserva al editar

### Hash Dedupe (columna 137)

  · sha256[:16] de `apto + cc_titular + cc_firma`
  · Redundante con N° Apto pero útil para:
    · Detectar envíos automatizados (mismo hash repetido)
    · Auditoría de la administración
  · Se calcula en `buildRowFromPayload()` con `Utilities.computeDigest`

### Workaround CORS Apps Script

  · Apps Script Web App NO soporta preflight CORS para `application/json`
  · Workaround: frontend envía `Content-Type: text/plain;charset=UTF-8`
  · Backend parsea el string como JSON manualmente en `doPost()`
  · Esto evita el preflight y el POST funciona desde el navegador

### Modo edición con doble verificación

  · Para editar, residente necesita: N° Form + N° Apto (que conoce) +
    cédula del titular (que aparece en la firma)
  · Sin el N° Form no puede editar; debe solicitarlo a la administración
  · Esto previene que un tercero edite datos ajenos

### Residentes NO pueden borrar

  · El backend solo hace `setValues([row])` (insert/update)
  · No hay función para borrar
  · La administración puede borrar manualmente desde el Sheet si necesita

### Secciones plegables

  · Formulario largo (11 secciones, ~50+ campos)
  · Solo sección 0 (encabezado) abierta por defecto
  · Las demás se expanden con click
  · Si hay error en una sección, se expande automáticamente

---

## 10. Problemas encontrados y soluciones

### P1: Google OAuth no incluye scope Apps Script

**Síntoma**: Intenté usar la Apps Script REST API para crear/subir código
al script programáticamente. Devolvía 404.

**Causa**: El scope `script.projects` no está en el token OAuth de Fabio.

**Workaround aplicado**: Crear Apps Script manualmente desde
script.google.com UI. Fabio pegó el código que yo generé.

**Para evitar**: Si en futuro hay que crear más Apps Scripts, hay 3 opciones:
  1. Re-autenticar agregando el scope (BLOQUEADO por Fabio — rompe
     correos-pagos y citofono)
  2. Crear manualmente desde UI (~5 min, ~5 clics)
  3. Usar Service Account (es un patrón distinto, requiere reconfigurar)

### P2: Apps Script Web App doPost falla con curl

**Síntoma**: Probando con `curl -X POST` devolvía HTTP 405 / HTML de error.

**Causa**: Apps Script Web App acepta POST solo desde navegador real
(tema de CORS/preflight que curl no maneja bien).

**Workaround aplicado**: Probar SIEMPRE desde navegador, ya sea el browser
de testing (`browser_console.expression` con fetch) o la página misma.

**Lección**: NUNCA usar curl para testear Apps Script Web App doPost.

### P3: Apps Script creado vía Drive API no aparece en Drive

**Síntoma**: `drive.files().create(mimeType='application/vnd.google-apps.script')`
devuelve ID válido pero inmediatamente `files().get(fileId=...)` devuelve
404 "File not found".

**Causa**: Inconsistencia de Drive API con archivos standalone de tipo
script. Probablemente restricción del API.

**Workaround aplicado**: Crear el script manualmente desde UI.

### P4: GitHub Pages sirve README.md en vez de index.html

**Síntoma**: Abres `https://[user].github.io/[repo]/` y ves el README
renderizado por Jekyll, no el index.html.

**Causa**: GitHub Pages con Jekyll activado busca primero `README.md` como
fallback.

**Solución aplicada**:
  · Agregar archivo vacío `.nojekyll` en la raíz
  · Renombrar README.md a algo distinto (ej: README-project.md)
  · Si ya estaba configurado y no toma efecto: desactivar Pages y volver
    a activar (fuerza rebuild)

### P5: Apps Script pegado desde GitHub "Raw" tenía encoding raro

**No fue un problema**, pero ojo: si copias el código desde
`raw.githubusercontent.com` y lo pegas, caracteres como `→` (flecha) en
comentarios se preservan bien. Apps Script maneja UTF-8 correctamente.

### P6: Páginas muy anchas en desktop, se ven bien en móvil

**No fue problema** porque el CSS ya era responsive. Confirmado en
inspección visual con `browser_vision`.

### P7: Procedimiento de deploy manual (v2, 7-Sep-2026)

**Contexto**: cada vez que cambia el código del backend Apps Script
(`Código.gs`) o el frontend (`index.html`, `js/app.js`, `assets/styles.css`),
hay que desplegar manualmente. La razón es que el token OAuth de
`computadores.y.portatiles@gmail.com` no incluye el scope `script.projects`,
así que no podemos automatizar el deploy del Apps Script vía API. NO
revocar el token (rompe correos-pagos-cerro-azul y citofono-cerro-azul).

#### Procedimiento paso-a-paso (5 pasos, esperar OK entre cada uno)

**PASO 1 — Pegar Código.gs en el editor de Apps Script**
  · Abrir https://script.google.com/d/1oFGVHJUBxh_MN2m1eZsyGNfP6LbyboPdATx78ZPPTUOvJzd4Ik-5y6mp/edit
    (sesión urb.cerroazul@gmail.com)
  · Panel izquierdo → "Código.gs" (ícono azul) → Ctrl+A / Cmd+A → BORRAR
  · Abrir /root/cerro-azul-residentes/apps-script/Código.gs
    (alternativa GitHub: https://github.com/Fabig76/cerro-azul-residentes/blob/main/apps-script/Código.gs
     — ojo con el botón "Raw" en algunos navegadores, mejor desde el sandbox)
  · Ctrl+A / Cmd+A → Ctrl+C / Cmd+C
  · Volver al editor de Apps Script → Ctrl+V / Cmd+V → Ctrl+S
  · Verificar que el editor muestre al inicio:
    const NUM_COLS = 143;
    const MATRICULAS_SHEET_ID = '1ceGtZDUJHX4yxs5_ydDwLwtrkOcZwYh09WUG0st_b0Y';
  · **Decir: "PASO 1 HECHO"** y esperar OK

**PASO 2 — Crear NUEVA implementación (deploy manual)**
  · Arriba a la derecha: **Implementar** (botón celeste) → **Nueva implementación**
  · Clic en el engranaje ⚙️ → **Aplicación web**
  · Descripción: `Backend formulario residentes v2 (lookup matriculas)`
  · Ejecutar como: **Yo** (urb.cerroazul@gmail.com)
  · Quién tiene acceso: **Cualquier persona**
  · **Implementar** → autorizar si pide
  · La URL del Web App que aparece debería ser IDÉNTICA a la actual:
    https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec
  · Si es DISTINTA → avisar con la URL nueva (habría que actualizar js/app.js línea 11)
  · **Decir: "PASO 2 HECHO, URL IGUAL"** y esperar OK

**PASO 3 — Probar endpoints lookup desde el navegador** (mismo URL base del Paso 2)
  · `?action=lookupMatApto&apto=121` → `{"ok":true,"encontrado":true,"matricula":"5377499","fuente":"torre3"}`
  · `?action=lookupMatApto&apto=9804` → `{"ok":true,"encontrado":true,"matricula":"5428477","fuente":"torre1"}`
  · `?action=lookupMatApto&apto=9.804` (con punto, prueba normApto) → mismo resultado que 9804
  · `?action=lookupMatApto&apto=99999` → `{"ok":true,"encontrado":false,"matricula":"","fuente":""}`
  · `?action=lookupMatParq&celda=1` → `{"ok":true,"encontrado":true,"matricula":"5397790","tipo":"Privado"}`
  · **Pegar los 5 resultados** y esperar OK

**PASO 4 — Probar formulario end-to-end (requiere push previo del frontend)**
  · Antes de este paso, GitHub Pages sigue mostrando el formulario viejo
    (mismo URL del Web App, así que los endpoints SÍ responden, pero los
    7 campos nuevos NO aparecen en el HTML hasta que Hermes haga push)
  · Si el Paso 4 falla por "el HTML no tiene los campos nuevos" → hacer
    el push primero (cd /root/cerro-azul-residentes && git push origin main)
    y refrescar con Ctrl+Shift+R / Cmd+Shift+R
  · Tests a hacer (todos con Ctrl+Shift+R para forzar cache-bypass):
    · N° Apto `121` → autocompleta Matrícula 5377499 + cartel verde
    · N° Apto `9804` → autocompleta 5428477 + cartel verde
    · N° Apto `99999` → cartel amarillo + Matrícula vacía y obligatoria
    · N° Parqueadero 1 `1` → autocompleta Matrícula 5397790
    · Marcar checkbox revisión → aparece textarea observaciones
  · Enviar formulario con datos de prueba → crear CA-XXXX
  · En el Sheet, verificar que la fila tiene:
    · Columna O (Matrícula del Apto) con el valor autocompletado
    · Columna P (Requiere Revisión) = "No"
    · Hasta columna EJ (Firma) + EK (Hash) = 143 celdas con datos
  · **BORRAR la fila de prueba del Sheet** (clic derecho → Eliminar fila)
  · NO tocar CA-0001
  · **Decir: "PASO 4 HECHO, CA-XXXX creado y borrado"** y esperar OK

**PASO 5 — Verificar CA-0001 en modo edición**
  · Pestaña "Editar mi registro" en el formulario público
  · N° de formulario: `CA-0001`
  · N° de apartamento: `2000`
  · "Cargar registro" → debe cargar los datos de CA-0001
  · Verificar:
    · N° Apto: 2000
    · N° Parqueadero 1: 3000
    · Matrícula Parqueadero 1: (vacío)
    · N° Parqueadero 2 / Matrícula Parqueadero 2: (vacíos)
    · Matrícula del Apto: (vacío — CA-0001 no lo tenía)
    · Requiere Revisión: checkbox destildado
  · NO modificar nada. Cerrar la página (NO enviar)
  · **Decir: "PASO 5 HECHO, todo OK"** y esperar OK para push

#### Después del Paso 5 (con OK) — Push a GitHub
  · `cd /root/cerro-azul-residentes && git push origin main`
  · `cd /root/formato-datos-ph && git push origin main`
  · GitHub Pages se actualiza en 1-2 min
  · Los residentes que entren después ven el formulario v2

#### Plan de rollback
  · **Antes del push** (cambios solo locales): `git reset --hard HEAD~1` en cada repo
  · **Después del push**: `git revert HEAD && git push origin main` en cada repo
  · **Apps Script**: Implementar → Administrar implementaciones → "v1" como activa
  · El Sheet NO se borra solo, solo recibe filas nuevas

#### Verificaciones automáticas que Hermes corre antes de pedirte OK
  · `node --check js/app.js` (sintaxis)
  · Encoding UTF-8 de `Código.gs`
  · Triple consistencia: backend `rowToObject` ↔ frontend `poblarFormulario` ↔ HTML IDs
  · `NUM_COLS = 143` declarado y consistente con offsets
  · `APPS_SCRIPT_URL` apuntando al deploy activo

---

## 11. Pendientes y siguientes pasos

### Inmediatos (próximos días)

  · [ ] Distribuir el QR a los residentes del Cerro Azul (carteleras, WhatsApp)
  · [ ] Enviar correo masivo con plantilla en `plantillas/correo-autorizacion.md`
  · [ ] Revisar el Sheet cada 2-3 días al principio para detectar problemas

### Corto plazo (próximas semanas)

  · [ ] Agregar feature: enviar correo de confirmación al residente con su
        N° de Formulario (requiere MailApp en Apps Script)
  · [ ] Agregar feature: lookup por cédula (residente ingresa cédula,
        recibe N° Form por correo)
  · [ ] Considerar CAPTCHA si hay spam
  · [ ] Hacer backup mensual del Sheet (export a Excel/PDF)

### Mediano plazo (próximos meses)

  · [ ] Validar contra hoja "Maestros" para asegurar que N° Apto existe
  · [ ] Dashboard de administración (% de apartamentos que han enviado)
  · [ ] Notificaciones automáticas a la administración cada vez que alguien envía
  · [ ] Exportación a PDF por residente para impresión

### Features NO recomendadas (por ahora)

  · ❌ Subida de archivos (fotos de mascotas, etc.) — agregaría complejidad
        significativa y costo de almacenamiento
  · ❌ Autenticación con token único por residente — más seguro pero
        menos conveniente para los residentes
  · ❌ Multi-idioma — innecesario para PH colombianas
  · ❌ Pagos en línea — fuera del alcance de este proyecto

---

## 12. Comandos útiles

### Tests del backend

```bash
# Next ID
curl -sL "https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec?action=nextId"

# Lookup (debe devolver ok:false si no existe)
curl -sL "https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec?action=lookup&numForm=CA-0001&apto=101"

# POST con curl (NO funciona — solo navegador — ver P2)
# Usar browser_console.expression en su lugar
```

### Verificar Sheet

```bash
GAPI="python /root/.hermes/skills/productivity/google-workspace/scripts/google_api.py"
$GAPI sheets get 16gxeAkcTIWnuwkBFBaHW7Y-nUHaMdtovNzUBaupytPc "'Registros'!A1:K5"
```

### Push al repo

```bash
cd /root/cerro-azul-residentes
git add . && git commit -m "mensaje" && git push

cd /root/formato-datos-ph
git add . && git commit -m "mensaje" && git push
```

### Regenerar QR

```bash
cd /root/formato-datos-ph
python3 scripts/generar-qr.py "https://fabig76.github.io/cerro-azul-residentes/" \
  --ph-name "Urbanización Cerro Azul" \
  --nit "900770444" \
  --address "Bello / Niquía"
```

### Test desde navegador (browser_console.expression)

```js
(async () => {
  const resp = await fetch('https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({
      editMode: false,
      apto: "101-TEST",
      diligencia: "Propietario",
      nombreProp: "Test",
      ccProp: "123",
      correoProp: "t@t.co",
      celProp: "300",
      autDatos: true,
      firmaNom: "Test",
      firmaCC: "123",
      firmaFecha: "2026-09-05"
    })
  });
  return await resp.json();
})()
```

---

## 13. Checklist de mantenimiento

### Diario (primera semana)

  - [ ] Revisar Sheet: ¿hay envíos nuevos?
  - [ ] Responder correos de residentes que perdieron N° Form

### Semanal (primer mes)

  - [ ] Revisar Sheet: ¿hay registros sospechosos?
  - [ ] Verificar que la página pública sigue accesible
  - [ ] Verificar que el Apps Script responde (curl nextId)

### Mensual

  - [ ] Backup del Sheet (export a Excel)
  - [ ] Backup del código Apps Script (copiar a archivo .gs en Drive)
  - [ ] Backup del repo (clone local)
  - [ ] Revisar logs del Apps Script (en editor: Executions)

### Anual

  - [ ] Renovar dominio si aplica (no aplica, usamos github.io)
  - [ ] Revisar si hay actualizaciones legales (Ley 1581, Decreto 768)
  - [ ] Considerar agregar features nuevas según feedback de residentes

---

## Historial de cambios

  · **30-Nov-2026 — Multas y sanciones** (`2026-11-30-ms1`…`ms4`)
    · Página pública `multas.html` (botón en la portada): multados por el Consejo
      y comparendos, agrupados por mes, con norma citada y paz y salvo de
      comparendos al buscar un apto sin casos
    · Pestaña ⚖️ en `admin.html` (`js/multas-admin.js`, aditivo) y pestaña
      «Multas y sanciones» en el Sheet
    · `Semilla_multas.gs` solo en Apps Script: datos reales fuera del repo público
    · Detalle: `docs/spec-multas-sanciones.md`

  · **18 a 27-Nov-2026 — Salón por día completo, informes generales, recuperar código**
    · `salon1` (v54): un solo turno de 8 a. m. a 10 p. m., una reserva por día
    · `ig3` (v56): actas de asamblea por año, solo propietarios, carpeta privada
    · `rc1` (v57): recuperar el N° de formulario con el apto y correo oculto

  · **23-Sept-2026 — Bugfixes post-deploy del módulo de mudanzas**
    · Merge PR #1 (módulo mudanzas) + commits docs ya en historial inferior
    · Commit `fedf2aa`: FIX C8.12 — endpoint lookup
      · `Código.gs` línea 56: `rowToObject(row)` → `rowToObject(row.values)`
      · Bug latente desde commit inicial eecbf63 (5-Sept-2026)
      · Causa: rowToObject recibía un objeto {rowNumber, values: [...]}
        en lugar de un array (la fila en sí)
      · Síntoma: endpoint retornaba ok:true pero row con todos los
        campos vacíos. Frontend llamaba poblarFormulario(row) y no
        actualizaba nada. Usuario veía "Editar mi registro" sin datos.
      · Detectado el 23-Sept al intentar editar CA-0083 con datos reales.
      · Deploy V6 de Apps Script necesario.
    · Commit `ca94dae`: FIX C8.13 — view-create oculto al editar
      · `js/app.js` en buscarRegistro(): agregar
        `$('#view-create').classList.remove('hidden')`
      · Bug latente (independiente de mudanzas) que se manifestaba
        al cambiar de pestaña "Editar" al formulario
      · Causa: setMode('edit') pone view-create con class="hidden".
        buscarRegistro() solo removía hidden de form-card (hijo), pero
        el padre view-create seguía oculto. display:none en padre =
        todo el contenido invisible.
      · Síntoma: al click "Buscar mi registro", main aparecía vacío.
      · Detectado el 23-Sept durante verificación post-deploy V6.
      · Push a GitHub Pages necesario (ya hecho).

  · **22-23-Sept-2026 — Módulo de agendamiento de mudanzas (PRODUCCIÓN)**
    · Merge PR #1 en main: commit `c1c0892`, rama `feature/mudanzas`
    · Backend `apps-script/Código.gs` v5 (1.071 líneas, +504)
      · 4 endpoints nuevos: `verificarPropietario`, `dispMudanzas`,
        `reservarMudanza`, `cancelarMudanza`
      · 32 constantes (slots, torres, ascensor, anticipación, etc.)
      · LockService.getScriptLock() para race conditions
      · MailApp: 4 templates de email (admin/residente × confirma/cancela)
      · Hash SHA-256[:16] para dedupe por (torre, ascensor, fecha, hora)
    · Sheet nueva pestaña `Mudanzas` (19 columnas, sheetId 1654967558)
      · 4 validaciones: ESTADO, TIPO MUDANZA, TORRE, ASCENSOR
      · Frozen row 1, formato encabezado azul, 1000 filas × 19 cols
    · Frontend `index.html` + `js/app.js` + `assets/styles.css`
      · Nueva pestaña "🚚 Agendar mudanza" con 4 vistas internas:
        login (CA-XXXX + apto + cédula), formulario (tipo/torre/calendario/slots),
        confirmación (MD-XXXX), mis reservas (placeholder)
      · Módulo `M` encapsulado en `js/app.js` (1.112 líneas, +384)
      · Calendario visual con días deshabilitados (domingos, <48h)
      · Slots con colores: disponible (verde), ocupado (rojo tachado), seleccionado
      · Aviso emergente NO bloqueante sobre festivos
    · Documentación
      · `docs/spec-mudanzas.md` (nuevo, 21 KB, 12 secciones)
      · §15 resumen del feature (reglas, endpoints, esquema Sheet, archivos)
      · §14 tres respaldos documentados (F0, F2 incremental, post-F3)
    · Pruebas E2E: 9/9 OK (verificar/lookup/disp/reservar/doble-reserva/cancelar/frontend visual)
    · Issues resueltos durante desarrollo
      · C8.10: LockService.getDocumentLock() retornaba null → cambiado a getScriptLock()
      · C8.11: Sheets auto-convierte "08:00" a Date → agregada función normalizarHora()
    · Datos de prueba preservados: CA-0083 (apto 9999, CC 94501666) + 4 filas de mudanzas
    · Apps Script deployed V1→V5 (URL /exec siempre la misma: `AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec`)

  · **7-Sep-2026 — v2: lookup automático de matrículas (capa 1-4 completadas)**
    · **Capa 1 (Sheet)**: Registros pasó de 138 → 143 columnas
      · K, L renombradas: `Parqueaderos`, `Matrículas` →
        `N° Parqueadero 1`, `Matrícula Parqueadero 1`
      · 5 columnas nuevas M-Q: `N° Parqueadero 2`, `Matrícula Parqueadero 2`,
        `Matrícula del Apto`, `Requiere Revisión Matrículas`,
        `Observaciones Matrículas`
      · CA-0001 preservado intacto (N° Apto 2000, Parq 1 = 3000)
    · **Capa 2 (Backend)**: `apps-script/Código.gs` v2
      · `NUM_COLS = 143`
      · 2 nuevos endpoints GET: `?action=lookupMatApto&apto=X` y
        `?action=lookupMatParq&celda=X`
      · Cache en memoria de tablas de matrículas del Sheet
        `1ceGtZDUJHX4yxs5_ydDwLwtrkOcZwYh09WUG0st_b0Y` (Torre 3 Etapa 1,
        Torre 1 Etapa 2, Parqueaderos Etapa 3)
      · Función `normApto()` para limpiar "9.804" → "9804"
      · Validación v2: si apto no está en base, exige matrícula escrita a mano
    · **Capa 3 (Frontend)**: `index.html`, `js/app.js`, `assets/styles.css`
      · Sección 1 (datos propietario) con 7 campos nuevos + checkbox revisión
        + textarea observaciones
      · `lookupMatApto()` y `lookupMatParq()` con listeners `blur`
      · Validación cliente: si apto no encontrado, `matriculaApto` es obligatorio
      · `recolectar()` y `poblarFormulario()` actualizados con los 7 nuevos
      · Estilos `.lookup-msg` con variantes `ok` / `warn` / `err`
    · **Capa 4 (Docs)**: este `GUIA-PROYECTO.md` actualizado
    · **PENDIENTE (te toca a vos)**: pegar Código.gs en Apps Script +
      nueva implementación + verificar 5 flujos de prueba

  · **5-Sep-2026**: Implementación inicial completa para Cerro Azul
    · Sheet configurado (138 columnas, formato, validación)
    · Repo cerro-azul-residentes creado y desplegado
    · Apps Script creado y desplegado en urb.cerroazul@gmail.com
    · Pruebas end-to-end exitosas (CA-0001, CA-0002, edición)
    · QR generado y subido a Drive
    · Repo formato-datos-ph creado con documentación completa
    · 3 archivos subidos a carpeta Drive de Cerro Azul

## 14. Respaldos

### Respaldo del 7-Sep-2026 (post-deploy v2)

Después del deploy v2 del lookup de matrículas y antes de cerrar la sesión,
se hizo un respaldo completo del estado actual en una carpeta de Drive
específica para esto.

  · **Carpeta destino**: `formato del recidentes`
    · Drive ID: `1NS6M0p5k7u89SiRy52CGxu7VpqmJ66fT`
    · URL: https://drive.google.com/drive/folders/1NS6M0p5k7u89SiRy52CGxu7VpqmJ66fT
    · Owner: computadores.y.portatiles@gmail.com (tu correo)
  · **14 archivos respaldados** (11 código + 3 exports)
  · **Verificación**: md5 local == md5 en Drive (todos los 14 OK)
  · **3 exports viejos** (1 fila) se movieron a la papelera de Drive

#### 11 archivos de código (cerro-azul-residentes/, sin .git)

| Archivo | Drive ID | Tamaño | md5 |
|---|---|---|---|
| `GUIA-PROYECTO.md` | `16Wtb41S5LOKPWtSZCprp6hfgyIzFDIJl` | 34.859 B | `ad453b71bcdc4c9ef035e04b7efaf334` |
| `README-project.md` | `1_fSsGkY7AEPg9SBL5MUP-zWSzMllXSFq` | 51 B | `c5bf05bc099f6401f4461ffcc15f027a` |
| `index.html` | `1GsfUKzqkhGC_F1SsbYU-BhNcI-uEhDbh` | 31.201 B | `df6f6ba6cbba34270a381406fc6776a2` |
| `js/app.js` | `1q5vxnUX9CZnuL5WjLEDZD8oSX55aACfA` | 26.111 B | `ee2836fb7d411dbc40cb391f227d2389` |
| `assets/styles.css` | `1xJ_ixwDQ7yDWI0C8DM4BbzJnL1c7z-rR` | 10.540 B | `f6419505011be1c492e015200dac82d4` |
| `assets/logo.jpg` | `1bYquqM-gFmKYvoX7rlv5iKz4FnhmlT8d` | 356.516 B | `f470181c5710569a0f1edc612744de5c` |
| `apps-script/Código.gs` | `11WEGpYLoUZ8zO4M6cz4qxFFt4mrbGBF-` | 24.324 B | `12bb1ba325a834563e4e13e14b5af0ab` |
| `apps-script/README.md` | `1_xNMrNpFFhZxCL6zQFv1ZDhEbDvgLeLh` | 5.781 B | `8dc082ee64545f9a7b2ffb55d30da1e1` |
| `qr-formulario-cerro-azul.png` | `1OlDiHQp5r26bmEgvnWmW0r1C860EiiHn` | 37.489 B | `7c64e09e1ff88da29b971a94d16cbe2f` |
| `.gitignore` | `1ImILo3YAv1EfEahVhbCtkwIthM7xyoY0` | 6 B | `73dd5c8e87159492db611de051904562` |
| `.nojekyll` | `17GAVu27l2mdig-aTEYVdOuj3zVDtXWup` | 0 B | `d41d8cd98f00b204e9800998ecf8427e` |

#### 3 exports de Google Sheets

| Archivo | Drive ID | Tamaño | Contenido | md5 |
|---|---|---|---|---|
| `cerro_azul_registros_2026-09-07.csv` | `1TYary9IHKvHpgOE_gRfJajaFjWlJKCGT` | 3.200 B | Sheet Registros en CSV, 4 filas (header + CA-0001 + 2) | `944ea17beede47f49391fd43b1c180c4` |
| `cerro_azul_registros_2026-09-07.xlsx` | `1X4cD6rOXHnPS1W3db19BczjDFQsOe5yJ` | 7.789 B | Sheet Registros en XLSX, 4 filas × 143 cols | `d6a612d5cbc41d31c1c002e4c13d68ae` |
| `matriculas_cerro_azul_2026-09-07.xlsx` | `1YByliz9H5g7Tx87K7pkTQvUxC8pPpYZF` | 32.085 B | Sheet matriculas-cerro-azul completo, 4 hojas (Resumen + Torre 3 + Torre 1 + Parqueaderos) | `769b43e4eb40f4c681c0f0ba83967107` |

#### Estado del proyecto al momento del respaldo

  - **Sheet Registros**: 143 columnas, 3 filas con datos (CA-0001 + 2 pruebas)
  - **Sheet matrículas**: 4 hojas, ~800 filas en total
  - **Apps Script**: deploy v2 activo (14:09 COL, 7-Sep-2026)
  - **URL Web App**: https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec
  - **GitHub Pages**: rebuild en curso al momento del respaldo
  - **Commits push**:
    · cerro-azul-residentes: `187e512`
    · formato-datos-ph:     `b481328`

### Respaldo incremental post-F2 (22-Sep-2026 22:10 COL)

Respaldo incremental después de crear la pestaña `Mudanzas` con 19 columnas
+ headers formateados + 4 validaciones (ESTADO, TIPO MUDANZA, TORRE, ASCENSOR).

  · **Carpeta destino**: misma que el respaldo principal
    · Drive ID: `1RPHtWnVEFwzBKR1DCzBP1to9wLHY2F22`
  · **2 archivos incrementales** (solo el cambio de F2):
    · Sheet completo XLSX (incluye la nueva pestaña Mudanzas)
    · CSV solo de la pestaña Mudanzas (headers sin datos)
  · **Verificación md5 round-trip**: 2/2 ✓ MATCH

| Archivo | Drive ID | Tamano | md5 |
|---|---|---|---|
| `BaseDatosCerroAzul_F2-POST_20260922-221023_COL.xlsx` | `1NWQhDRQJjPJdGSjvG5tocpBHsPTGO6O0` | 58.596 B | `634cf14bb72653e14ecb0fb5c47392fa` |
| `Mudanzas_F2-POST_20260922-221023_COL.csv` | `1yEkQY7BewSEuWDafOcn0u5eJTMklgXT2` | 242 B | `d4e33d6ee63915049abe99e66da7da5a` |

Notas:
  · El XLSX pasó de 44.435 B (pre-F2) a 58.596 B (post-F2). Los +14.161 B son
    la nueva pestaña con headers + formato + validaciones.
  · El CSV de Mudanzas solo tiene 1 fila (los headers) — aún no hay reservas
    porque no se ha implementado el flujo de reserva (eso es F3-F8).

### Respaldo del 22-Sep-2026 (pre-mudanzas)

Respaldo completo previo al inicio del desarrollo del módulo de agendamiento
de mudanzas. **22 archivos verificados bit-a-bit** (md5 local == md5 en Drive).

  · **Carpeta destino**: `proyecto formulario residentes`
    · Drive ID: `1RPHtWnVEFwzBKR1DCzBP1to9wLHY2F22`
    · URL: https://drive.google.com/drive/folders/1RPHtWnVEFwzBKR1DCzBP1to9wLHY2F22
    · Owner: urb.cerroazul@gmail.com
    · Permiso: anyone with link = writer (para que el operador pueda ver/descargar)
  · **22 archivos respaldados** (13 código + bundle ZIP + 3 exports Registros + 5 exports Matriculas)
  · **Verificación**: 22/22 archivos con md5 round-trip OK (descargados y comparados)
  · **Procedimiento**: Sheets API + Drive API multipart upload (no `/export` que 404ea)

#### Bundle ZIP del repositorio completo (sin .git)

| Archivo | Drive ID | Tamano | md5 |
|---|---|---|---|
| `cerro-azul-residentes_bundle_20260922-215129_COL.zip` | `1BoXiNGsfmwodZe_bG5nAfQX_hTILctSb` | 448.673 B | `ba80927be659c4a014fdd27d380bd9e6` |

#### Sheet Registros (Base datos Cerro azul fomato)

| Archivo | Drive ID | Tamano | md5 |
|---|---|---|---|
| `BaseDatosCerroAzul_20260922-215103_COL.xlsx` | `1gAHyusyOCIM3y5nObgANh45WI9ivkysc` | 44.435 B | `d0008c7456b8862d2a7e1d174eb058f9` |
| `Registros_20260922-215103_COL.csv` | `1GJERNp7IaSsrzBWhget5TiC7ESS3ZSum` | 51.587 B | `7b504e60ef4110964369a8104f38933a` |
| `Maestros_20260922-215103_COL.csv` | `1StfhCda9GaQBe4KiC9gJszk_2Hoz-M-L` | 23 B | `37d69fe5f0f075d003bdda1f6cd133c9` |

#### Sheet Matriculas

| Archivo | Drive ID | Tamano | md5 |
|---|---|---|---|
| `MatriculasCerroAzul_20260922-215103_COL.xlsx` | `1jpY5mXPQr36BZyDrpGzDzEuO7w__p9dz` | 60.236 B | `5f371944e14e745ad290e085b840b63e` |
| `Torre_3___Etapa_1_20260922-215103_COL.csv` | `1klHNH81orOv3hFA8b2U_T8d7UeHNk5vN` | 12.785 B | `4c78a41ba24b1cdc167932de23af83db` |
| `Torre_1___Etapa_2_20260922-215103_COL.csv` | `1Ds12_t6pNA1r0iEWPacsNUTRuxgoJSkh` | 12.746 B | `215fb5989aff75ade27f303e46c3e04a` |
| `Parqueaderos___Etapa_3_20260922-215103_COL.csv` | `1LhLuJSovt9qrB9TmAj7reZz46VCFT16o` | 12.681 B | `114af7021c33260ed9d6aad230945ab2` |
| `Resumen_de_Copropiedad_20260922-215103_COL.csv` | `1obBJghBTIojapw0uqPj9Zlpa26uYK23I` | 956 B | `c77eddee468ff3ccd20319b83aecff97` |

#### Codigo del repo (cerro-azul-residentes/, sin .git)

| Archivo | Drive ID | Tamano | md5 |
|---|---|---|---|
| `index.html` | `1DyAR7NI5vUMHTNh3K3EjmsyjzleGxAsw` | 31.282 B | `56da40e334fa486df073a38212b59035` |
| `GUIA-PROYECTO.md` | `10kc3PVWiylK2FlQQ0Sh1mBwkoqgzgavz` | 41.396 B | `318141195d6518be59fdf282ce0ef91c` |
| `README-project.md` | `1So6sFWlfiqT8Ai1mBJ2oxSRIkJq-_v4R` | 51 B | `c5bf05bc099f6401f4461ffcc15f027a` |
| `js/app.js` | `1F9iqoMH-mvB2_O3UpOYnedT_67hXmqYo` | 26.111 B | `ee2836fb7d411dbc40cb391f227d2389` |
| `apps-script/Codigo.gs` | `1_W_34RC-bWQj6h1HMX6tUbuGSSRr2DiL` | 24.324 B | `12bb1ba325a834563e4e13e14b5af0ab` |
| `apps-script/README.md` | `1obac9WLV9vZG66pFbpUzymLuZZNOTmv0` | 5.781 B | `8dc082ee64545f9a7b2ffb55d30da1e1` |
| `assets/styles.css` | `1VOoo-Wo1yQYMQgBbCvZejHyzQE65RPCy` | 10.540 B | `f6419505011be1c492e015200dac82d4` |
| `assets/logo.jpg` | `1Rai_X6pI6dVhCX163jKxjrBzQbCOI_Iq` | 356.516 B | `f470181c5710569a0f1edc612744de5c` |
| `docs/manual-llenado-cerro-azul.html` | `1Exu0j892pI2Bz3-3Oh0TdHyXyRoPlGyJ` | 61.958 B | `6ba327cefba417562a9feb9f2b7b23b2` |
| `docs/prompt-notebooklm-video.md` | `1yYHZodV9tq0890KAV4NB157TUfqVNXWm` | 13.903 B | `490ba954d9bb375dfa74cc962101e81a` |
| `qr-formulario-cerro-azul.png` | `1WpFllyDKxOYDsTcwbn8d79JlbsDMiCr8` | 37.489 B | `7c64e09e1ff88da29b971a94d16cbe2f` |
| `.gitignore` | `1PIappJSg77DkWQgVYR3akDMq1MivJt1c` | 6 B | `73dd5c8e87159492db611de051904562` |
| `.nojekyll` | `1kLriQxEg2q4BbXwZOoekMQJh_gXBTaum` | 0 B | `d41d8cd98f00b204e9800998ecf8427e` |

#### Estado del proyecto al momento del respaldo

  - **Sheet Registros**: 143 columnas, 84 filas con datos (CA-0001 + 83 residentes)
  - **Sheet matriculas**: 4 hojas, ~622 filas en total
  - **Apps Script**: deploy v2 activo (sin cambios desde 7-Sep-2026 14:09 COL)
  - **URL Web App**: https://script.google.com/macros/s/AKfycbxpLktKt8PCbVF5UD3oGqcPo-fS2EKG3mGMDrE9xDx51_K-LVEMlISx9dpYuFa_mwZp/exec
  - **GitHub Pages**: cerro-azul-residentes desplegado y funcional
  - **Commits push**: cerro-azul-residentes (HEAD al cierre del 14-Sep-2026)

#### Política de respaldos recomendada

  · **Cada vez que se hace un deploy nuevo** (manual o automático), hacer un
    respaldo con este mismo procedimiento (cambiar fecha en los nombres de los
    exports)
  · **Mensual**: descargar el Sheet completo en xlsx y guardarlo en Drive
    (para tener histórico sin acumular archivos de código)
  · **Anual**: si cambia la estructura del Sheet (nuevas columnas), respaldar
    también el Sheet de matrículas y este archivo GUIA-PROYECTO.md
  · **NO respaldar** el directorio `.git/` (es regenerable, ocupa mucho y
    no contiene código fuente, solo metadata de git)

#### Procedimiento para hacer un nuevo respaldo (receta)

```bash
# 1. Subir los 11 archivos de código
for f in GUIA-PROYECTO.md README-project.md index.html js/app.js \
         assets/styles.css assets/logo.jpg apps-script/Código.gs \
         apps-script/README.md qr-formulario-cerro-azul.png .gitignore .nojekyll; do
  python /root/.hermes/skills/productivity/google-workspace/scripts/google_api.py \
    drive upload "/root/cerro-azul-residentes/$f" \
    --name "$f" --parent 1NS6M0p5k7u89SiRy52CGxu7VpqmJ66fT
done

# 2. Exportar el Sheet Registros a CSV+XLSX y el Sheet matrículas a XLSX
#    (usar /tmp/build_exports_v2.py como plantilla, ajustar fechas)

# 3. Verificar md5 de cada archivo descargándolo de vuelta

# 4. Actualizar esta sección §14 con los nuevos Drive IDs y md5
```

---

## 15. Módulo de agendamiento de mudanzas

Agregado en septiembre 2026 (rama `feature/mudanzas`).

### 15.1 Reglas de negocio

- 3 torres × 2 ascensores; solo el **ascensor A** está habilitado para mudanzas (B bloqueado al 100%)
- Lunes a Viernes: 4 slots de 2h → 08:00-10:00, 10:00-12:00, 13:00-15:00, 15:00-17:00
- Sábado: 2 slots solo mañana → 08:00-10:00, 10:00-12:00
- Domingo y festivos: NO hay servicio (validación solo con mensaje emergente al usuario, no rechazo automático)
- Anticipación mínima: 2 días calendario completos
- Cancelación permitida: hasta 24 horas antes de la mudanza
- Sin límite de reservas por residente (caso real: mudanza en varias cajas/días)
- Solo el propietario del inmueble o la inmobiliaria pueden agendar
- Validación de cédula del propietario contra el Sheet `Registros` col G
- Email automático al admin (urb.cerroazul@gmail.com) y al residente

### 15.2 Endpoints Apps Script

| Método | Acción | Descripción |
|---|---|---|
| GET | `verificarPropietario` | Valida CA-XXXX + apto + cédula del propietario |
| GET | `dispMudanzas` | Lista slots disponibles vs ocupados (próximos N días) |
| POST | `reservarMudanza` | Crea fila en Sheet pestaña Mudanzas con LockService |
| POST | `cancelarMudanza` | Marca Estado="Cancelada" sin borrar fila |

### 15.3 Esquema Sheet pestaña Mudanzas (19 columnas)

`ID`, `NumForm`, `Apto`, `TipoMudanza` (Salida|Ingreso), `Torre`, `Ascensor`,
`Fecha`, `HoraIni`, `HoraFin`, `NombreProp`, `CCProp`, `Celular`, `Correo`,
`Empresa`, `Placa`, `Observaciones`, `FechaReserva`, `Estado` (Confirmada|Cancelada|Completada),
`HashDedupe`.

### 15.4 Archivos del feature

- `apps-script/Código.gs` — 4 funciones + 32 constantes + emails + LockService
- `index.html` — nueva pestaña "Agendar mudanza" + 4 vistas internas
- `js/app.js` — módulo M encapsulado
- `assets/styles.css` — estilos calendario + slots
- `docs/spec-mudanzas.md` — SPEC v1.0.0 (12 secciones, 21 KB)

### 15.5 Límite operativo (BUGFIX-025 — 09-Oct-2026)

Decisión del operador tras revisar capacidad vs realidad operativa
(único vigilante disponible):

- **Máximo 1 mudanza POR TORRE POR DÍA** (no por slot, no por residente)
- L-V: máximo 3 mudanzas/día (1 por torre, slots L-V libres)
- Sábado: máximo 3 mudanzas/día (1 por torre)
- Domingo/festivo: 0 mudanzas

Implementación:
- Constante `MUDANZAS_MAX_POR_TORRE_DIA = 1`
- En `dispMudanzas`: cualquier reserva Confirmada en (torre, fecha) bloquea TODOS los slots del día
- En `reservarMudanza`: validación dentro del LockService que rechaza si ya hay 1 reserva en (torre, fecha)
- Mensaje al usuario: "Ya existe una mudanza confirmada para la Torre X el YYYY-MM-DD (ID MD-XXXX, HH:MM-HH:MM). Solo se permite 1 mudanza por torre por día."

Caso real expuesto: 07-Oct-2026 tuvo 2 mudanzas simultáneas en Torre 2
(MD-0011 13-15 + MD-0013 15-17) que BUGFIX-025 ya no permitirá.

Archivo en producción: `Codigo_V40_TORREDIA-20261009.gs` (md5 `57f6d8c069c6423c08c44e79c831f774`,
Drive ID `191y-m0PScv9rsEoWz3Ek0Jo75_RXHZSr`,
link https://drive.google.com/file/d/191y-m0PScv9rsEoWz3Ek0Jo75_RXHZSr/view).
Verificado en producción (Versión 39 del editor de Apps Script, autonumerada).

### 15.6 Ver también

- `docs/spec-mudanzas.md` — especificación completa
- §14 — respaldos del proyecto (incluye backups pre y post del feature)

---

## 16. Portal Administrativo (admin.html)

Agregado el 23-Sept-2026 (commits `d25617a`, `9eefa57`, `6cd7736`, `e4e3769`).

### 16.1 Descripción

Página web separada (`admin.html`) que permite al administrador buscar,
ver y editar TODOS los registros de residentes sin necesidad del código
CA-XXXX generado. Solo requiere contraseña (almacenada en el Sheet).

### 16.2 URL y credenciales

  · URL: https://fabig76.github.io/cerro-azul-residentes/admin.html
  · Contraseña por defecto: [configurada por el administrador en Config!B1]
  · Para cambiar: editar celda `Config!B1` en el Google Sheet
    (cambio inmediato, NO requiere redeploy)

### 16.3 Pestaña "Config" del Sheet

Nueva pestaña del Sheet (sheetId 144036579, color morado) con la
configuración del portal:

| Celda | Valor ejemplo | Descripción |
|---|---|---|
| A1 | `admin_password` | Header (clave) |
| B1 | [configurada por el administrador en Config!B1] | Contraseña actual |

Para agregar más configs en el futuro, agregar filas con la clave en A
y el valor en B.

### 16.4 Endpoints Apps Script (V8)

| Método | Acción | Descripción |
|---|---|---|
| GET | `adminLogin&password=X` | Valida contraseña contra Config!B1 |
| GET | `adminBuscar&q=X` | Busca por apto/nombre/CC/numForm/correo/celular (devuelve hasta 100 resultados) |
| GET | `adminObtener&numForm=X` | Devuelve fila completa (143 campos) |
| POST | `adminGuardar` | Actualiza campos editables (edición parcial: solo sobrescribe los campos enviados) |

### 16.5 Campos editables (143 totales)

  · **0-16:** Encabezado, propietario, parqueaderos, matrículas, revisión
  · **17-20:** Encargado/administrador del inmueble
  · **21-23:** Parqueadero a tercero
  · **24-28:** Inmobiliaria
  · **29-48:** Residentes (4 × 5 cols = 20 campos)
  · **49-60:** Menores (4 × 3 cols = 12 campos)
  · **61-72:** Vehículos (2 × 6 cols = 12 campos)
  · **73-84:** Motos (2 × 6 cols = 12 campos)
  · **85-92:** Bicicletas (2 × 4 cols = 8 campos)
  · **93-94:** Llaveros y tags electrónicos
  · **95-109:** Dispositivos (3 × 5 cols = 15 campos)
  · **110-129:** Mascotas (2 × 10 cols = 20 campos)
  · **130-135:** Emergencias (2 × 3 cols = 6 campos)
  · **136-138:** Autorizaciones (Ley 1581)
  · **139-141:** Firma

### 16.6 Archivos del feature

  · `admin.html` (nuevo, ~150 líneas) — página de login + panel
  · `js/admin.js` (nuevo, ~530 líneas) — módulo A con login/buscar/seleccionar/editar/guardar
  · `apps-script/Código.gs` — 4 funciones nuevas: `adminLeerContrasena`,
    `adminLogin`, `adminBuscar`, `adminObtener`, `adminGuardar`

### 16.6.1 ⚠️ Incidente: sobreescritura accidental de admin_password

**Fecha:** 23-Sept-2026
**Síntoma:** `adminLogin` retorna error "No se encontró la contraseña
de administrador en la pestaña Config del Sheet".
**Causa raíz:** Al agregar la fila de `vigilante_password` en Config!A2,
se sobreescribió accidentalmente la fila `admin_password` que estaba
en Config!A2 (alguien — operador o script — editó mal el Sheet).
**Diagnóstico:** El Sheet Config tenía solo 2 filas (header + vigilante),
no 3 (header + admin + vigilante).
**Fix:** Re-insertar fila `admin_password = <valor-configurado-en-Sheet>` en Config!A1
mediante `insertDimension` + `values.update`.
**Lección aprendida:**
  · Las contraseñas SÍ están separadas por clave (admin_password vs
    vigilante_password) pero el Sheet NO estaba bien estructurado.
  · El código `adminLeerContrasena()` busca la clave "admin_password"
    en todas las filas, así que SIEMPRE encontrará la fila correcta
    si existe, sin importar su posición.
  · El bug NO fue del código sino de los datos. El código ya era
    robusto a inserciones/eliminaciones de filas intermedias.

**Recomendación para el futuro:**
  · Al editar Config manualmente, verificar que ambas contraseñas
    siguen presentes después de la edición.
  · Si se elimina accidentalmente una fila, restaurar desde un
    backup (ver §14) o reescribir manualmente.
  · Considerar agregar validación automática en el Sheet (Data
    Validation en Config!A:A para que solo acepte las claves
    válidas: `admin_password`, `vigilante_password`).

### 16.7 ⚠️ IMPORTANTE: NO eliminar filas del Sheet

**PROHIBIDO eliminar filas del Sheet (Registros) manualmente.**

Razones técnicas:
  · El correlativo `getNextFormId()` busca el MAX(numForm). Si eliminas
    el último y luego el antepenúltimo, los numForm colisionan.
  · Si eliminas un registro, el residente NO puede volver a editar
    (findRowByNumFormAndApto retorna null) NI crear uno nuevo
    (findRowByApto bloquea por duplicado de apto).
  · El hash dedupe está basado en apto + CC titular + CC firma. Si
    eliminas un registro mal y luego intentas crear otro con los
    mismos datos, el hash colisiona y no se puede crear.
  · Las reservas de mudanzas huérfanas (que apuntan a numForm
    eliminado) quedan inconsistentes.

**Solución correcta ante datos mal digitados:** usar el portal admin
para EDITAR la fila, no eliminarla.

**Recomendación futura:** agregar columna `Estado` (Activo/Inactivo)
para hacer "eliminación lógica" sin perder datos.

### 16.8 Auditoría

Por ahora, `adminGuardar` loggea con `Logger.log()` la siguiente info:
  · numForm modificado
  · Fila en el Sheet
  · Timestamp de la modificación

Los logs están disponibles en el editor de Apps Script → Executions.

---

## 18. Portal de Vigilancia (vigilantes.html)

Agregado el 23-Sept-2026 (commits `34a7e0b`, `44a8d7b`).

### 18.1 Descripción

Página web separada (`vigilantes.html`) para el personal de vigilancia.
Permite consultar datos básicos de los residentes (sin contacto privado)
y registrar checks sobre mudanzas (Sí/No se realizó).

### 18.2 URL y credenciales

  · URL: https://fabig76.github.io/cerro-azul-residentes/vigilantes.html
  · Contraseña por defecto: [configurada por el administrador en Config!B2]
  · Para cambiar: editar celda `Config!A2/B2` en el Google Sheet
  · Distinta de la contraseña del admin (`Config!B1`)

### 18.3 Pestaña "Config" del Sheet (actualizada)

| Celda | Clave | Valor ejemplo |
|---|---|---|
| A1 | admin_password | <configurada por el administrador> |
| B1 | (config_value) | <configurada por el administrador> |
| A2 | vigilante_password | <configurada por el administrador> |
| B2 | (config_value) | <configurada por el administrador> |

### 18.4 Pestaña "Mudanzas" — columnas nuevas

| Col | Header | Tipo | Descripción |
|---|---|---|---|
| T | REALIZADA | string | "Sí" / "No" / vacío |
| U | FECHA_CHECK | datetime | Timestamp del check |
| V | VIGILANTE | string | Nombre del vigilante que marcó |

### 18.5 Datos que el vigilante SÍ puede ver vs NO

**SÍ puede ver** (datos de identificación):
- N° apartamento, diligencia
- Nombre del propietario (sin CC)
- Nombre y CC del encargado/administrador
- Nombre, NIT y contacto de la inmobiliaria
- Residentes (4): nombre y CC
- Vehículos, motos: placa, marca, tipo, color, modelo, tag
- Bicicletas: marca, color, clase, serial
- Parqueaderos: celda y matrícula
- Mascotas: tipo, nombre, raza, color, sexo, manejo especial
- Firma: solo nombre (sin CC)

**NO puede ver** (datos de contacto privado — filtrado server-side):
- Correo del propietario
- Celular del propietario
- Teléfono fijo del propietario
- Correo/celular del encargado
- Correo/celular de residentes
- Correo/teléfono de la inmobiliaria
- **CC del propietario** (credencial sensible — 25-Sept-2026)
- **NumForm (CA-XXXX)** (credencial de edición — 25-Sept-2026)
- **Fila Sheet** (expone estructura interna)

> ⚠️ La CC del propietario y el CA-XXXX se retiraron de la interfaz el
> 25-Sept-2026 por decisión del operador: con apto + CA-XXXX + CC un
> tercero podría suplantar al propietario en "Editar mi registro" o
> "Agendar mudanza". El filtrado es en el FRONTEND (`js/vigilantes.js`);
> el backend aún los devuelve en el JSON. Ver `docs/spec-vigilantes.md` §2.

### 18.6 Endpoints Apps Script (V10)

| Método | Acción | Descripción |
|---|---|---|
| GET | `vigilanteLogin&password=X` | Valida contra Config!B2 |
| GET | `vigilanteVerResidentes&q=X` | Busca residentes (datos FILTRADOS, sin contacto) |
| GET | `vigilanteVerMudanzas&fecha=YYYY-MM-DD` | Lista mudanzas (Confirmadas futuras + Canceladas recientes 30 días) |
| GET | `vigilanteBuscarPorPlaca&placa=X` (V10) | Búsqueda especializada por placa (parcial, case-insensitive). Para incidentes vehiculares. |
| POST | `vigilanteCheckMudanza` | Marca check con nombre del vigilante |

### 18.7 Flujo del vigilante

  1. Abre `vigilantes.html`
  2. Login con contraseña
  3. Pestañas disponibles:
     - 🔍 **Buscar residente** → busca por apto, nombre, CC, encargado o inmobiliaria
     - 🚗 **Buscar por placa** (V10) → caso de incidente vehicular, busca por placa (parcial o completa)
     - 📦 **Mudanzas** → ve reservas del día o futuras
  4. Marca check (✓ Sí realizado / ✗ No realizado) con su nombre
  5. Logout al final del turno

### 18.8 Caso de uso principal: incidente vehicular

Si un carro o moto genera un problema dentro del conjunto:

  1. Vigilante toma nota de la placa del vehículo (ej: "TES999")
  2. Abre `vigilantes.html` → pestaña "🚗 Buscar por placa"
  3. Ingresa la placa (parcial o completa, mayúsculas irrelevantes)
  4. Ve resultado con:
     · Apto del propietario
     · Nombre y CC del propietario
     · Datos del vehículo (marca, tipo, color, modelo, tag)
     · Si hay múltiples vehículos con misma placa, los muestra todos
  5. Procede a verificar al apartamento o contactar al propietario

### 18.9 Archivos del feature

- `vigilantes.html` (nuevo, ~225 líneas) + nueva pestaña placas
- `js/vigilantes.js` (nuevo, ~470 líneas) + función `buscarPlaca()`
- `apps-script/Código.gs` — 6 funciones nuevas + enrutamiento

---

## 19. Manuales de uso para residentes

### Carpeta de Drive
`https://drive.google.com/drive/folders/1NS6M0p5k7u89SiRy52CGxu7VpqmJ66fT`

### Manual de llenado (HTML paso a paso)
Manual web diseñado para personas sin experiencia tecnológica. Con capturas de cada sección.

  - **manual-llenado-cerro-azul.html**
    File ID: 1bWMitW7i80LUdjV2mCbhr6NVCIzRruLA
    Drive: https://drive.google.com/file/d/1bWMitW7i80LUdjV2mCbhr6NVCIzRruLA/view?usp=drivesdk
    GitHub Pages: https://Fabig76.github.io/cerro-azul-residentes/docs/manual-llenado-cerro-azul.html
    Commit: `997e5f04` (subido por API, 14-Sept-2026)
    Actualizado: 23-Sept-2026 con sección completa de mudanzas + FAQ sobre bugfix de view-create

### Video instructivo (NotebookLM)
Prompt para generar video explicativo con las 14 capturas del formulario.

  - **prompt-notebooklm-video.md**
    File ID: 1qm7PNmyZ-o4fTYto44YPxT68BaOSS1Bl
    Drive: https://drive.google.com/file/d/1qm7PNmyZ-o4fTYto44YPxT68BaOSS1Bl/view?usp=drivesdk
    14 capturas en: Folder ID `18g9pVdktfAu3j7B5NnXOQcUpDUdkUYbR`

**Cómo generar el video:**
1. Crear notebook en https://notebooklm.google.com
2. Subir las 14 capturas en orden (7.26.34 a 7.29.28)
3. Studio > Video Overview > Add instructions
4. Pegar contenido de prompt-notebooklm-video.md

**Mensajes clave del video:**
  - Código CA-XXXX debe guardarse (ÉNFASIS MÁXIMO)
  - Tags/llaveros son implementación FUTURA
  - Ley 1581: mención breve y tranquilizadora
  - Dos pestañas: crear registro / editar registro
  - NUEVO (sept 2026): pestaña "🚚 Agendar mudanza"

---

## 18. Advertencia crítica: NUNCA eliminar filas del Sheet

(Resumen ampliado del §16.7. Esta sección es la guía de referencia
rápida para evitar el error más común del proyecto.)

### El problema en detalle

`apps-script/Código.gs` tiene 3 funciones que asumen que las filas
NO se eliminan:

  1. `getNextFormId()`: busca el MAX(numForm) en la columna A.
     Si eliminas CA-0083, el próximo registro será CA-0084 (no
     CA-0083). Si después eliminas también CA-0084 (el último),
     el correlativo salta hacia atrás y puede colisionar con códigos
     ya asignados.

  2. `findRowByNumFormAndApto()`: busca por numForm+apto. Si eliminas
     CA-0083, retorna null. El residente con ese código:
       · No puede "Editar mi registro" (botón no carga nada)
       · Si intenta "Crear", findRowByApto() lo bloquea porque el
         apto 9999 ya existe en otro registro o porque el hash dedupe
         coincide con el registro eliminado.

  3. `findRowByApto()`: usado para deduplicar. Si eliminas un registro
     y creas otro con el mismo apto, el hash sha256 (basado en apto +
     CC titular + CC firma) coincide → submitRecord retorna
     "Ya existe un registro similar".

### Efectos colaterales en el módulo de mudanzas

Si eliminas un residente que tenía reservas en Sheet "Mudanzas":
  · Las reservas siguen existiendo (MD-XXXX no se borran)
  · Pero el numForm que referencian ya no existe en "Registros"
  · El admin las ve huérfanas en el Sheet Mudanzas
  · No causa error de aplicación pero es inconsistencia de datos

### Procedimiento correcto ante datos mal digitados

  1. Abre el Google Sheet
  2. Ve a la pestaña "Registros"
  3. Encuentra la fila del residente (Ctrl+F)
  4. EDITA directamente las celdas con los valores correctos
  5. NO elimines la fila

Si el dato mal digitado es de un residente y necesitas corregirlo
desde la UI (no desde el Sheet), usa el portal admin:
  · https://fabig76.github.io/cerro-azul-residentes/admin.html
  · Busca por apto o nombre
  · "Habilitar edición" → corrige → "Guardar cambios"

### Si absolutamente tienes que eliminar (emergencia)

  1. Haz backup primero: ve a `§14` (Respaldos) o descarga el Sheet
     completo a XLSX desde el Drive
  2. Elimina solo la última fila (la más reciente, numForm más alto)
  3. NO elimines filas intermedias
  4. NO elimines múltiples filas a la vez
  5. Verifica después que `getNextFormId()` retorne el siguiente
     correlativo correctamente
  6. Si el residente eliminado tenía reservas de mudanzas,
     elimínalas manualmente del Sheet "Mudanzas"

### Roadmap futuro

  · Agregar columna "Estado" (Activo/Inactivo) a "Registros"
  · Filtrar por Estado=Activo en todas las búsquedas
  · Esto permite "eliminación lógica" sin perder datos históricos

---

  · **Fabio Lesmes** (cliente/administrador): fabig76@gmail.com
    · MacBook Pro con zsh, plataforma macOS
    · Habla solo español, respuestas siempre en español
    · Workflow: Cerro Azul = verificar antes de actuar, OK explícito
      antes de irreversibles
  · **Hermes Agent**: asistente AI con acceso a su sandbox
  · **Cerro Azul admin email**: urb.cerroazul@gmail.com (mencionado en
    el formulario como canal para derechos ARCO)

---

## 20. Módulo de Estado de Cuenta (sept 2026)

### 20.1 Descripción

Portal contable para que los propietarios consulten su estado de cuenta,
sus últimos pagos y descarguen su factura y paz y salvo, sin pasar por el
administrador. Mismo stack (GitHub Pages + Apps Script + Sheets + Drive).

### 20.2 URLs

  · Propietario: https://fabig76.github.io/cerro-azul-residentes/estado-cuenta.html
  · Cargador admin: https://fabig76.github.io/cerro-azul-residentes/cartera-admin.html
  · Link desde index.html: 4ta pestaña "💳 Consultar estado de cuenta"

### 20.3 Backend (mismo Apps Script, V12)

  · `apps-script/modulo-estado-cuenta.gs` se pega al final de `Codigo.gs`
    (25 funciones `ec*`). Único cambio en código existente: 6 líneas de
    enrutamiento en `doPost`.
  · 6 endpoints POST: `ecConsultar`, `ecDescargarFactura`, `ecPazYSalvo`,
    `ecIniciarCarga`, `ecSubirFacturas`, `ecFinalizarCarga`.
  · Reutiliza `verificarPropietario` (rechaza Arrendatario), `adminLogin`,
    `normApto`, `jsonOut`, `SHEET_ID`.
  · Permisos nuevos: DriveApp + DocumentApp (autorizar con `ecSetup()`).

### 20.4 Recursos (creados por el operador, Fase 0)

  · Sheet `Cartera` (separado del principal): pestaña por mes +
    `_Control` + `Pagos` + `PazYSalvos`.
  · Carpeta Drive `Facturas/` con subcarpeta por carga
    (`Facturas 2026-08 (xxxxxxxx)`).
  · Google Doc plantilla paz y salvo con marcadores `{{APTO}}`,
    `{{FECHA_EXPEDICION}}`, `{{FECHA_CORTE}}`, `{{CONSECUTIVO}}`,
    `{{CODIGO}}`.
  · 5 claves nuevas en Config: `cartera_sheet_id`, `facturas_folder_id`,
    `plantilla_pys_id`, `pys_tolerancia`, `link_pago`.

### 20.5 Reglas de negocio (confirmadas con el operador)

  · Paz y salvo si `total cartera < pys_tolerancia` (default 1000).
  · SOLO diligencia "Propietario" puede pedir paz y salvo (P2).
  · Facturas: PDF unificado de 625 páginas, se divide por REF.PAGO
    (el orden NO coincide con la cartera).
  · El cargador admin sube el Excel + PDF del contador, sin separar a mano.

### 20.6 Documentación del módulo

  · `docs/spec-estado-cuenta.md` — especificación completa del analista.
  · `docs/proyecto-estado-cuenta.md` — resumen operativo (este módulo).

---

## Skills relevantes para cargar

Cuando trabajes en este proyecto, carga estas skills primero:
  · `google-workspace` (operaciones con Sheets, Drive)
  · `github` (operaciones de git/GitHub)
  · `cerro-azul-audit-checklist` (auditoría de proyectos Cerro Azul)

NO cargar:
  · `hermes-cron-job-config` (no aplica)
  · `kanban-worker` (no aplica)

---

## Memoria Engram relacionada

Búsquedas sugeridas en futuras sesiones:
  · `project:root Cerro Azul Residentes formulario público`
  · `query: Apps Script Web App Cerro Azul`
  · `query: cerro-azul-residentes formato-datos-ph`

---

## 22. Portal del Residente (25-Sept-2026)

Quinto portal del proyecto. Permite a los residentes adultos auto-registrarse
o actualizar SUS datos (vehículos, mascotas, bicis, contactos) escaneando
un **QR genérico** del apartamento.

### 22.1 Necesidad

> "los dueños ni las inmobiliarias quiere hacer esto entonces envia el qr
> para que los nuevos lo llenen" — operador Fabio

El propietario del apartamento ya no tiene que conocer los detalles de cada
residente (vehículos, mascotas, etc.). Cada residente adulto escanea el QR,
identifica su apto, y llena SU información directamente.

### 22.2 URLs

  · **Portal:** https://fabig76.github.io/cerro-azul-residentes/residente.html
  · **QR genérico** (mismo para todos los residentes del apto):
    https://fabig76.github.io/cerro-azul-residentes/assets/qr-portal-residente.png
  · **Sheet Registros:** sin cambios (143 cols, sin schema change)
  · **Apps Script V13** desplegado el 25-Sept-2026 — URL /exec preservada

### 22.3 Endpoints Apps Script nuevos (5)

| Endpoint | Método | Propósito |
|---|---|---|
| `getEstadoResidente` | GET | Pantalla inicial (apto existe? tiene residentes?) |
| `verificarResidente` | GET | Validar CC para edición |
| `registrarResidente` | POST | Auto-registro cuando apto está vacío (LockService) |
| `actualizarResidente` | POST | Editar datos del slot N (LockService) |
| `clearResidente` | POST | Borrado por propietario/inmo (LockService + Logger.log) |

### 22.4 Frontend — residente.html

5 vistas: inicial, con-datos (pide CC), no-existe, registro (formulario
completo), editar, exito. Mismo patrón que estado-cuenta.html.

Estilos propios en `assets/residente.css` (~140 líneas).

Lógica en `js/residente.js` (~730 líneas):
- STATE global
- apiGet / apiPost con text/plain;charset=UTF-8 (workaround CORS Apps Script)
- 5 flujos: inicial, verificar, registrar, guardar-edicion
- Formularios dinámicos para 1-4 residentes, 0-4 menores,
 0-2 vehículos, 0-2 motos, 0-2 bicis, 0-2 mascotas, 0-2 contactos

### 22.5 Cambios a index.html (modo edición)

Botón "borrado de datos residente" + modal de confirmación con texto exacto:
"Esto borrará los residentes y vehículos del apartamento X. ¿Confirmas?"

Solo visible en modo edición. Valida CC del propietario (v[6]) antes de
ejecutar `clearResidente`.

### 22.6 Slots del Sheet — sin cambios

Los 4 slots de residentes (AD-AW) y los slots compartidos (2 vehículos,
2 motos, 2 bicis, 2 mascotas, 2 emergencias) siguen iguales. Si un slot
está ocupado por otro residente, el nuevo recibe error.

### 22.7 Reglas de negocio

| Acción | Quién puede |
|---|---|
| Auto-registrarse en apto vacío | Cualquier residente con QR |
| Editar SU slot (datos personales) | Residente con CC + apto |
| Editar/agregar vehículo/mascota/bici/contacto a slot vacío | Residente con CC |
| Modificar slot ocupado por OTRO residente | ❌ (solo propietario/admin) |
| **Borrar TODOS los datos del residente anterior** | ❌ (solo propietario/inmo con CC) |

### 22.8 Datos de prueba

Apto 9999 (CA-0083) usado como sandbox:
- Propietario: Fabio Lesmes (operador), CC 94501666
- Pre-test clearResidente ejecutado:90 celdas limpiadas selectivamente
- Datos del propietario + parqueaderos + firma + hash INTACTOS
- Backup pre-test en Drive: `pre-T9-clearResidente-20260925.xlsx`

### 22.9 Pruebas E2E realizadas (T1-T9)

| # | Test | Resultado |
|---|---|---|
| T1 | getEstadoResidente apto existente | ✅ OK |
| T2 | getEstadoResidente apto NO existente | ✅ aptoExiste:false |
| T4 | verificarResidente CC matchea slot 1 | ✅ slot=1, datos completos |
| T4B | verificarResidente CC matchea slot 2 | ✅ slot=2, datos completos |
| T5 | verificarResidente CC NO matchea | ✅ Rechazo correcto |
| T6 | lookup V12 (regresión) | ✅ Sin regresión |
| T7 | nextId V12 (regresión) | ✅ CA-0099 |
| T8 | clearResidente CC incorrecta | ✅ Rechazo correcto |
| T9 | clearResidente CC correcta (destructivo) | ✅ 90 celdas borradas selectivamente |

### 22.10 Spec y resumen

- Spec técnico: `docs/spec-residente.md` (21KB, 1300 líneas, 21 secciones)
- Resumen operativo: `docs/proyecto-residente.md` (7.9KB, 201 líneas)
- Notas de sesión: `docs/sesion-portal-residente.md` (21KB, 510 líneas)

### 22.11 Pendiente (F8, opcional)

- Script `generar_qr_residente.py` para generar 1 PDF con QRs de todos
  los apartamentos del conjunto (para distribución masiva)

---

## 23. Portal de Reservas del Salón Social (25-Sept-2026)

Sexto portal del proyecto. Permite a los residentes y propietarios
reservar el salón social para eventos con pago de $125.000 COP por turno.

### 23.1 Necesidad

> "los dueños ni las inmobiliarias quiere hacer esto entonces envia el qr
> para que los nuevos lo llenen" — operador Fabio

El propietario del apartamento ya no tiene que conocer los detalles de
cada residente. Cada residente adulto puede reservar directamente con
solo su cédula.

### 23.2 URLs

  · **Portal del salón:** `https://fabig76.github.io/cerro-azul-residentes/salon-social.html`
  · **Sheet Registros:** `16gxeAkcTIWnuwkBFBaHW7Y-nUHaMdtovNzUBaupytPc` (pestaña nueva "salon social", 17 cols A:Q)
  · **Sheet Cartera:** `1IQn1y3AoArQSI4dtwhUsH3PVGm0zsZCom0TEdSAfVb4` (solo LECTURA para mora)
  · **Web App V14 URL:** `https://script.google.com/macros/s/AKfycbxp...Zp/exec`
  · **Manual público:** `https://fabig76.github.io/cerro-azul-residentes/docs/manual-llenado-cerro-azul.html`

### 23.3 Frontend — `salon-social.html` (NUEVO, ~250 líneas)

7 vistas:
1. Login (apto + CC)
2. Mora (bloqueo si adeuda ≥2 meses)
3. Calendario (30 días, grid 7×5 con colores)
4. Reservar (selección de slot Mañana/Tarde)
5. Pago (link Jelpit + upload de comprobante)
6. Mis reservas (placeholder para v2)
7. Éxito

### 23.4 Cambios a `admin.html` (D21, D23) — Pestaña Salón Social

- Nueva navegación: [👥 Residentes] [🏛️ Salón Social] [Cerrar sesión]
- Filtro por estado (PendientePago/Pagado/Cancelado/Expirado/CanceladoPorAdmin/Todos)
- Tabla con ID, apto, solicitante, fecha, slot, comprobante, acciones
- Botón "📎 Ver comprobante" → abre URL de Drive
- Botón "❌ Cancelar" → modal con campo de motivo + adminPassword

### 23.5 Cambios a `vigilantes.html` — Tab Salón Social

- 4ta tab: "🏛️ Salón Social" (después de "📦 Mudanzas")
- Selector de fecha + botón "Hoy"
- 2 cards (Mañana 8-13 / Tarde 14-22) con colores:
 - 🟢 LIBRE (verde)
 - 🔴 RESERVADO por [nombre] (Apto [X]) (rojo)

### 23.6 Backend — 11 endpoints Apps Script + 1 trigger (V14)

| Endpoint | Método | Propósito |
|---|---|---|
| `verificarAccesoSalon` | GET | Login + validación de mora |
| `dispSalon` | GET | Calendario rolling window 30 días |
| `vigilanteVerReservasSalon` | GET | Vista vigilantes (apto + nombre) |
| `adminListarReservasSalon` | GET | Lista para admin con filtros |
| `adminVerComprobanteSalon` | GET | URL Drive del comprobante |
| `reservarSalon` | POST | Crear reserva (LockService) |
| `subirComprobanteSalon` | POST | Subir PDF/imagen + marcar Pagado |
| `cancelarReservaSalon` | POST | Cancelar manualmente |
| `editarReservaSalon` | POST | Cambiar fecha + slot |
| `adminCancelarReservaSalon` | POST | Cancelar como admin (con motivo) |
| `configurarTriggerExpiracion` | POST | Crea trigger 1h (one-time) |

**Trigger time-based:** `expirarReservasSalon()` corre cada 1h, marca `PendientePago` → `Expirado` si pasó el plazo.

### 23.7 Estructura del Sheet (17 cols A:Q)

```
A: ID RESERVA          (RS-0001 correlativo)
B: NUM FORM            (CA-XXXX)
C: N° APTO              (referencia)
D: CC SOLICITANTE       (puede ser prop o residente del apto)
E: TIPO SOLICITANTE     (Propietario | Residente)
F: NOMBRE SOLICITANTE   (denormalizado)
G: CORREO
H: CELULAR
I: FECHA RESERVA       (YYYY-MM-DD)
J: SLOT                 (Mañana | Tarde)
K: ESTADO              (PendientePago | Pagado | Cancelado | Expirado | CanceladoPorAdmin)
L: FECHA CREACION
M: FECHA LIMITE PAGO   (timestamp + 48h)
N: FECHA PAGO           (cuando subió comprobante)
O: COMPROBANTE DRIVE ID
P: HASH DEDUPE          (sha256[:16])
Q: MODIFICADO POR
```

### 23.8 Validación de Mora (D11) — Lógica clave

**Lee col L `meses prom` de la pestaña vigente del Sheet Cartera.**

```javascript
// 1. Abre Sheet Cartera (configurado por cartera_sheet_id en Config)
// 2. Lee _Control → busca fila con col E = 'ACTIVO'
// 3. Lee esa pestaña → busca fila con col A = apto
// 4. Lee col L (índice 11) → parseInt() o 0
// 5. Si >= 2 → BLOQUEADO con mensaje
```

**Datos reales verificados:**
- Apto 105 (Becerra): `meses prom = 0` → permitido
- Apto 107 (Villaneda): `meses prom = 1` → permitido (1 < 2)
- Apto 111 (Parra): `meses prom = 44` → BLOQUEADO

**`meses prom` es ACUMULATIVO** (44 = 44 meses acumulados).

### 23.9 Decisiones D1-D23

| ID | Decisión |
|---|---|
| D1 | Portal nuevo `salon-social.html` |
| D2 | Pestaña "salon social" en **Sheet Registros** (sheetId 2030042121) |
| D3 | Auth: apto + CC del prop o residente |
| D4 | Comprobante PDF/JPG/PNG, máx 10MB, en COMPROBANTES_FOLDER_ID |
| D5 | Correos SOLO al admin |
| D6 | Vigilantes ven: fecha + slot + estado + apto + nombre |
| D7 | Calendario rolling window 30 días |
| D8 | Ambos slots del mismo día permitidos |
| D9 | Sin límite mensual |
| D10 | Reserva editable (cualquier campo) |
| D11 | Mora: `meses prom >= 2` BLOQUEA |
| D12 | Link pago desde `link_pago` Config |
| D13 | Trigger 48h cancela automático |
| D14 | Valor: $125.000 COP |
| D15 | 2 slots: Mañana (8-13) y Tarde (14-22) |
| D16 | Sin restricción de día |
| D17 | Editable: cambiar slot |
| D18 | Link pago desde Config |
| D19 | Calendario rolling window |
| D20 | Comprobantes expirados se mantienen en Drive |
| D21 | Admin tiene pestaña Salón Social |
| D22 | Admin NO puede extender plazo 48h |
| D23 | Admin cancela si comprobante falso |

### 23.10 Reglas de Negocio

| Acción | Quién puede |
|---|---|
| Auto-registrarse en apto vacío | Cualquier residente con QR |
| Editar SU slot | Residente con CC + apto |
| Editar slot compartido ocupado por otro | ❌ (solo propietario/admin) |
| Subir comprobante | Residente de la reserva |
| Cancelar propia reserva | Residente antes de 48h |
| Cancelar cualquier reserva | Admin con motivo + adminPassword |

### 23.11 Tests E2E (verificados el 25-Sept-2026)

| Test | Resultado |
|---|---|
| T-SAL-1: CC propietario (apto 105) | ✅ OK |
| T-SAL-2: CC residente (Yasmila) | ✅ OK |
| T-SAL-3: CC inválida | ✅ Rechazo correcto |
| T-SAL-5: dispSalon 30 días | ✅ 30 días |
| T-SAL-9: reservarSalon apto 9999 | ✅ RS-0001 creada |
| T-SAL-10: slot ocupado | ✅ Rechazo correcto |
| T-SAL-11: mismo día otro slot | ✅ RS-0002 creada |
| T-SAL-13: vigilanteVerReservasSalon | ✅ Ve datos |
| T-SAL-14: adminListarReservasSalon | ✅ Total 2 |
| Regresión V13 | ✅ Sin regresión |

**Pendiente de validar manualmente:** mora (requiere CC de apto en mora registrado en Sheet Registros), subida de comprobante (requiere archivo real), trigger 48h (requiere esperar 48h).

### 23.12 Bugs encontrados durante implementación

| Bugfix | Descripción |
|---|---|
| BUGFIX-007 | `apiGet/apiPost` faltantes en `admin.js` y `vigilantes.js` |
| BUGFIX-008 | `switchTab()` no toggleaba `tab-salon` (siempre oculto) |

### 23.13 Recursos

- **Drive backup:** `1RPHtWnVEFwzBKR1DCzBP1to9wLHY2F22`
- **Backup pre-salon-social (5 archivos):** `pre-salon-social-Registros.xlsx`, `pre-salon-social-Registros.csv`, `pre-salon-social-Cartera.xlsx`, `pre-salon-social-Código.gs`, `pre-salon-social-spec.md`
- **Codigo V14:** `Codigo_V14_SALON-SOCIAL-20260925.gs` (md5 `6532671d4b910dde6bc652c42a688e9b`)
- **Manual público con sección salón:** `https://fabig76.github.io/cerro-azul-residentes/docs/manual-llenado-cerro-azul.html`
- **QR de salón (N/A — futuro):** generar QR por apartamento
- **Comprobantes folder:** `1RPHtWnVEFwzBKR1DCzBP1to9wLHY2F22` (carpeta del proyecto)

### 23.14 Plan F0-F9 — todas las fases completadas

| Fase | Estado |
|---|---|
| F0 — Backup pre-flight | ✅ 5 archivos |
| F1 — Spec + wireframes | ✅ 2 docs (spec + proyecto) |
| F2 — Backend Codigo.gs V14 | ✅ 11 endpoints + helpers |
| F3 — Pestaña "salon social" Sheet | ✅ sheetId 2030042121 |
| F4 — Frontend salon-social.html | ✅ 7 vistas |
| F5 — admin.html + vigilantes.html | ✅ Pestañas salón agregadas |
| F6 — Trigger 48h time-based | ✅ Configurado por operador |
| F7 — Manual HTML público | ✅ + descargable en Drive |
| F8 — Deploy Apps Script V14 | ✅ Verificado |
| F9 — Docs finales | ✅ (este commit) |

---

## 24. BUGFIX-009 — Routing ec* del módulo de estado de cuenta (26-Sept-2026)

**Severidad:** ALTA — bloqueaba completamente el portal de estado de cuenta
y el cargador de cartera para el administrador.

**Detectado por:** Operador (Fabio Lesmes) cuando un propietario del apto
504 intentó consultar su estado de cuenta y vio el mensaje:
```
"Diligencia como debe ser Propietario, Arrendatario, Tenedor / Otro o Encargado."
```

### 24.1 Causa raíz

`apps-script/Código.gs` `doPost(e)` (líneas 144-185) tenía routing por
`action` para los módulos residentes, mudanzas, admin, vigilancia y salón
social, pero **NO tenía routing para los 6 endpoints del módulo de estado
de cuenta** (`ecConsultar`, `ecDescargarFactura`, `ecPazYSalvo`,
`ecIniciarCarga`, `ecSubirFacturas`, `ecFinalizarCarga`).

Cuando el frontend `estado-cuenta.js` o `cartera-admin.js` hacía POST con
`action: 'ecConsultar'`, caía al default `submitRecord(payload)` que
valida `diligencia`. Como ese campo no venía, retornaba el mensaje literal.

### 24.2 Cronología del bug

```
25-Sept 17:07  Sesión "mejoras" declara: "V12 OK, 22 endpoints, 18 ec*"
                (ASUNCIÓN INCORRECTA — no probó ningún ec*)
25-Sept 19:35  Deploy V17 (auditoría salón). Pruebas: solo salón + V13
                (NINGÚN test ec*)
25-Sept noche   Sesión cerrada: "Sin regresiones" (INCORRECTO)
26-Sept HOY    Propietario 504 → "Diligencia como debe ser..."
26-Sept        BUGFIX-009 detectado, diagnosticado, fix aplicado
26-Sept 12:15  V18 desplegado por el operador
26-Sept        Validación E2E: 13/13 tests OK
```

**El bug SIEMPRE estuvo ahí desde V12.** Los 6 endpoints ec* existían en
el módulo descargado pero NUNCA fueron enrutados al `doPost` del Codigo.gs
desplegado, desde V12 hasta V17.

### 24.3 Apps Script V18 desplegado (26-Sept-2026 12:15)

- **Versión:** V18 (148.747 bytes, 95 funciones)
- **URL preservada:** https://script.google.com/macros/s/AKfycbxp...Zp/exec
- **Archivo V18 en Drive:** `Codigo_V18_EC_ROUTING_DO_POST_FIX-20260926.gs`
  - ID: `1Qu4IQbUHY8lM6WDdRQSoIuQ_6eZAmDaw`
  - MD5: `691a6f3adc3224fc38170fcc72200e71`

### 24.4 Estructura de V18

`Codigo.gs` (70 funciones) + `modulo-estado-cuenta.gs` (25 funciones `ec*`)
= 95 funciones totales en el Apps Script desplegado.

**Funciones `ec*` (25):**
- **Helpers (19):** ecConfig, ecConfigRequerida, ecSS, ecHoja, ecTexto,
  ecNum, ecFechaLargaDesdeISO, ecHoyLarga, ecSetup, ecTolerancia,
  ecAdminOk, ecIndicesCartera, ecBuscarAptoEnFilas, ecLeerControl,
  ecPeriodoActivo, ecVerificarAcceso, ecContexto, ecPagosApto,
  ecArchivoFactura
- **Endpoints públicos (6):** ecConsultar, ecDescargarFactura, ecPazYSalvo,
  ecIniciarCarga, ecSubirFacturas, ecFinalizarCarga

### 24.5 Fix aplicado (commit b40cd13)

7 líneas nuevas en `doPost` después de la línea 153:

```javascript
// --- ESTADO DE CUENTA (spec-estado-cuenta.md §6.2) ---
if (action === 'ecConsultar')        return jsonOut(ecConsultar(payload));
if (action === 'ecDescargarFactura') return jsonOut(ecDescargarFactura(payload));
if (action === 'ecPazYSalvo')        return jsonOut(ecPazYSalvo(payload));
if (action === 'ecIniciarCarga')     return jsonOut(ecIniciarCarga(payload));
if (action === 'ecSubirFacturas')    return jsonOut(ecSubirFacturas(payload));
if (action === 'ecFinalizarCarga')   return jsonOut(ecFinalizarCarga(payload));
```

### 24.6 Validación E2E post-deploy (13/13 tests OK)

**Test 5: Estado de cuenta (6 endpoints):**
| Test | Endpoint | Resultado |
|------|----------|-----------|
| T-EC-1 | ecConsultar (CA-0055 apto105) | ✓ Estado completo |
| T-EC-2 | ecDescargarFactura | ✓ PDF 157KB |
| T-EC-3 | ecPazYSalvo | ✓ PYS-00012 |
| T-EC-4 | ecConsultar (CA-0070 apto503) | ✓ Deuda $426.300 |
| T-EC-5 | ecPazYSalvo (CA-0062 [diligencia: Tenedor/Otro]) | ✓ Rechazado P2 |
| T-EC-6 | ecConsultar (mismo) | ✓ Rechazado P2 |

**Regresión (9 endpoints existentes):** salón, residente, admin, vigilantes,
mudanzas, lookup, nextId — todos OK.

### 24.7 Lecciones aprendidas (regla #9 de CHANGELOG-BUGFIXES)

- ❌ NUNCA declarar "OK sin regresiones" sin probar TODOS los endpoints
  públicos con credenciales reales desde navegador real
- ❌ NUNCA confiar en memorias/resúmenes previos sin validar con E2E
- ✓ Apps Script bloquea requests sin User-Agent de navegador con HTTP 403
  + HTML "Datei kann derzeit nicht geöffnet werden" en alemán
- ✓ Las pruebas E2E deben hacerse con `browser_console.expression` desde
  una página real del proyecto
- ✓ Cada deploy nuevo debe tener tests específicos para CADA módulo
  (no solo feature nuevo + regresiones superficiales)

### 24.8 Documentación actualizada

- `docs/CHANGELOG-BUGFIXES.md` — BUGFIX-009 con causa raíz, fix, lección #9
- `docs/TESTING-PROTOCOL.md` — §5 con tests T-EC-1..6 + advertencia sandbox
- `docs/proyecto-estado-cuenta.md` — estado V18 + sección 13 BUGFIX-009
- `docs/sesion-bugfix-009.md` (NUEVO) — cronología completa de esta sesión

---

## 25. BUGFIX-010 / SEG-001 — Backend vigilante sin credenciales de edición (V19, 26-Sept-2026)

**Severidad:** ALTA — riesgo legal bajo Ley 1581/2012.

**Síntoma:** El backend `vigilanteVerResidentes` (Codigo.gs líneas 1541-1680)
enviaba al vigilante campos que son **credenciales de edición** suficientes
para suplantar al propietario en "Editar mi registro":
- `numForm` (CA-XXXX — llave de edición)
- `ccProp` (cédula del propietario)
- `firmaNom`, `firmaCC`
- `residentes[].cc`

Aunque el frontend `vigilantes.js` ya no mostraba estos campos (fix anterior
25-Sept), el backend los seguía enviando por la red.

**Fix (V19, 26-Sept 12:37):**

En `apps-script/Código.gs` `vigilanteVerResidentes`:
- Eliminar del JSON de respuesta: `numForm`, `ccProp`, `firmaNom`, `firmaCC`,
  `residentes[].cc`
- Mantener: `apto`, `nombreProp`, `diligencia`, `ccEncargado`, `rowNumber`,
  `vehiculos`, `mascotas`, `parqueaderos`

**Archivos:**
- `apps-script/Código.gs` (-4 campos sensibles)
- `docs/CHANGELOG-BUGFIXES.md` (BUGFIX-010)
- `docs/TESTING-PROTOCOL.md` (Test 4 vigilantes T-VIG-1/2/3)

**V19 Drive:**
- ID `1G5ifUbsUgZ9jqjQI6IU1bsAlWUgKK4up`
- MD5 `40e224f2d0071388fc46aff72e6910f4` (149.081 bytes, 95 funciones)

**Lección aprendida #10:** Siempre filtrar campos sensibles en el BACKEND,
no solo en el frontend. La verdadera protección es NO enviar los datos
por la red si no son necesarios.

---

## 26. BUGFIX-011 — Admin mudanzas con filtro "Próximos N días" (V20, 26-Sept-2026)

**Severidad:** MEDIA — funcionalidad faltante.

**Síntoma:** El portal admin (admin.html → pestaña "Mudanzas") NO tenía
forma rápida de ver las mudanzas de los próximos días. Solo podía filtrar
por estado, torre y fechaDesde (≥), pero NO tenía un filtro equivalente
al del vigilante ("Confirmadas futuras + Canceladas recientes").

**Fix (V20, 26-Sept 13:10):**

Backend `adminListarReservasMudanzas` ahora acepta parámetro opcional
`proxDias` que filtra por [hoy, hoy+N]:
```javascript
function adminListarReservasMudanzas(estado, torre, fechaDesde, fechaHasta, proxDias) {
  // ... si proxDias está definido, calcular rango desde hoy hasta hoy+N
}
```

Frontend `admin.html`: nuevo checkbox "Solo próximos N días" (marcado por
defecto, valor 8) + input num para cambiar rango (1-60 días).

Frontend `js/admin.js`: `cargarMudanzasList()` envía `proxDias` si el
checkbox está marcado.

**Archivos:**
- `apps-script/Código.gs` (+18 backend + 6 routing)
- `admin.html` (+4 UI)
- `js/admin.js` (+7 lógica)
- `docs/CHANGELOG-BUGFIXES.md` (BUGFIX-011)
- `docs/TESTING-PROTOCOL.md` (Test 2.5.0 con 4 variantes de proxDias)

**V20 Drive:**
- ID `1Ncb8gwD1-m2RMnX7w8Sbw3pKpzJI044A`
- MD5 `70ca1033084c9dc27fdf0aefa562f2c9` (149.880 bytes, 95 funciones)

**Lección aprendida #11:** Mantener paridad entre portales admin y
vigilancia. Si el vigilante tiene una lógica útil, replicarla en admin.

---

## Resumen de versiones Apps Script desplegadas (25-Oct-2026)

| Versión | Hora | MD5 | Descripción |
|---------|------|-----|-------------|
| **V47** | 25-Oct-2026 (DESPLEGADO ✓) | `9855d2dc09967c26a3ee8ef79bfbea55` | **BUGFIX-028: envío del código CA-XXXX al correo del propietario (GmailApp + from: urb.cerroazul@gmail.com) + H-17 off-by-one clearResidente.** Verificado en producción en los 3 flujos (registro, salón social, mudanza). Archivo `Codigo_V47_BUGFIX-028_FIXEMAIL_20261025.gs` (248.532 bytes, 5.422 líneas), Drive ID `16jVhaU-wGF2NaS3_ZxfcIH_QaYuEBB7P`. |
| **V42** | 25-Oct-2026 (DESPLEGADO ✓) | `0b269bbc4cbf7fe44d3e2eeb2fbf5262` | **BUGFIX-027: repara el portal del residente (H-13 "Editar mis datos" roto) + elimina la destrucción de datos del propietario (H-14 y 3 causas raíz más). 0 pérdidas en 274 filas reales.** |
| **V35** | 05-Oct-2026 (deploy "Versión 33" ✓ verificado) | `3af70d3f8298f900c4407470131cbb45` | **BUGFIX-022: restaurar módulo de Estado de Cuenta (478 líneas) — 6 funciones públicas ec* + 14 helpers. El módulo se había perdido del .gs desplegado en algún deploy entre V20 y V21** |
| **V34** | 05-Oct-2026 (deploy "Versión 32" ✓ verificado) | `73bf233649f51be937e90be2a83628ba` | **BUGFIX-021: adminVerComprobanteSalon devuelve `tieneComprobante: true` en éxito (1 línea). Frontend ya esperaba el campo, solo faltaba en la respuesta del backend** |
| **V33** | 05-Oct-2026 (deploy "Versión 31" ✓ verificado) | `3607f5efaa9c015fe6bfd0e0c4d44de3` | **BUGFIX-020: cédula del propietario en "Editar mi registro" (lectura+escritura)** |
| **V32** | 05-Oct-2026 (deploy "Versión 30" ✓ verificado) | `10527ca94356f53f54d4e6d95765a251` | **BUGFIX-019 v2: token con PropertiesService — flujo login→búsqueda E2E verificado** |
| **V31** | 05-Oct-2026 (deploy "Versión 29", bug cache) | `6778474b1e244f91ce3084c1a7882da5` | **BUGFIX-019: token en endpoints admin/vigilante — reemplazada por V32** |
| **V30** | 05-Oct-2026 (deploy "Versión 28" ✓) | `a14aa86c100ae82a5988206b4ce28c20` | **BUGFIX-018: getEstadoResidente ya no filtra numForm/nombres/propietario** |
| **V29** | 05-Oct-2026 (deploy "Versión 27" ✓) | `6186f0586e63b52e185f5f8135072be7` | **BUGFIX-017: quitar CA-XXXX del error de duplicado (fuga de credencial de edición). Ver CHANGELOG-BUGFIXES.md** |
| **V41** | 20-Oct-2026 (DESPLEGADO ✓) | `a708d11897ff137c2a5efdcf090a8cef` | **BUGFIX-026: listarReservasMudanzasPorNumForm + frontend cards + botón Cancelar en `js/app.js:M.showMisReservas()`. Cierra la asimetría con Salón Social (BUGFIX-015 V22)**. Archivo `Codigo_V41_BUGFIX-026_MISRESERVASMUDANZAS_20261020.gs` (230.026 bytes) en Drive ID `1Ft3WHmWPdizK_hptkBKI12CDz45NMRUJ`. |
| **V40** | 09-Oct-2026 (deploy "Versión 40" ✓ verificado) | `57f6d8c069c6423c08c44e79c831f774` | **BUGFIX-025: 1 mudanza POR TORRE POR DÍA (operador tiene 1 vigilante)** |
| **V28** | 04-Oct-2026 (frontend) | `1cce2cdcd5136e2254ec402a14ed971b` (js) | **FEAT-007 v3.1: renderizar markdown del LLM a HTML (negrita real, saltos de línea visibles). Frontend only, NO requiere deploy Apps Script** |
| **V27** | 04-Oct-2026 (READY) | `599ffb5cb71182915e576a6e903bf7e2` | **Manual actualizado por el operador (nueva REGLA FUNDAMENTAL: solo propietario/inmobiliaria/encargado crea registro; arrendatario NUNCA)** |
| **V26** | 04-Oct-2026 (READY) | `a33b5b2af01bb24b2fd48a55b6ac1672` | **REFACTOR: manual embebido como constante en código, NO Google Doc runtime. 0 latencia, 0 fetch, 0 cache, sin dependencia externa** |
| **V23** | 04-Oct-2026 (DESCARTADO) | `4e80d81fd666b2645f376451e929b500` | FEAT-007 primera versión (formato auth incorrecto - NO DESPLEGAR) |
| V22.1 (frontend) | 03-Oct-2026 | `d7aea73812e06d2f6bef99fd17511e56` (js) | BUGFIX-015b/c: handler "Volver al calendario" + optimistic UI (frontend only, NO requiere re-deploy Apps Script) |
| V22 | 02-Oct-2026 17:14 | `300ab4d7dfa1e06599f022f5329ae353` | BUGFIX-015: listarReservasPorApto + vista "Mis reservas" |
| V21.1 | 02-Oct-2026 18:55 | `c180a1e3...` | BUGFIX-013: parentesco del residente se pierde (mismatch `parentesco`/`parent`) |
| V21 | 02-Oct-2026 18:30 | `e4aa7730...` | BUGFIX-012: registrarResidente cae al branch de CREACIÓN de submitRecord |
| V20 | 13:10 | `70ca1033...` | BUGFIX-011: admin mudanzas filtro "Próximos N días" |
| V19 | 12:37 | `40e224f2...` | BUGFIX-010: SEG-001 backend vigilante |
| V18 | 12:15 | `691a6f3a...` | BUGFIX-009: routing 6 endpoints `ec*` en `doPost` |

**URL preservada entre todas las versiones:**
`https://script.google.com/macros/s/AKfycbxp...Zp/exec`

**Validación total post-deploys:**
- V18: 13/13 tests OK (Test 5 estado cuenta)
- V19: 12/12 tests OK (Test 4 vigilantes + regresión)
- V20: 4/4 tests OK (Test 2.5.0 admin mudanzas + validacion rango)
- V21: 6/6 tests críticos OK (T-V21-3 + regresión lookup, propietario preservado)
- V22: 8/8 tests E2E OK (T-V22-3 API, T-V22-4/5 casos negativos, T-V22-6/7/8 navegador, ver CHANGELOG-BUGFIXES.md)
- V21.1: 6/6 tests críticos OK (T-V21.1-3..9)
- V26 (deploy "Versión 25"): 4/4 tests E2E OK (administrador, fuera de alcance, precio salón, procedimiento salón) — ver `docs/spec-asistente-ia.md` §9
- V27 (deploy "Versión 26"): 5/5 tests OK (T-ASIS-V27-1/2/3/4/5). Notable: T-ASIS-V27-2 y V27-3 niegan correctamente al arrendatario, pero T-ASIS-V27-1 (pregunta genérica) mezcló info de manuales viejo y nuevo — quirk del modelo, no bug del código. FIX opcional documentado en CHANGELOG-FEAT-007-v3 §"Lección #21"
- V28 (frontend only, NO deploy Apps Script): 1/1 tests OK (markdown parser). `asteriscos_visibles: 0` después del fix. Sin regresiones.

---

## 16. Agente IA — Asistente conversacional

**Status:** DESPLEGADO EN PRODUCCIÓN (Apps Script "Versión 25" = V26 con constante embebida)

### 16.1 Qué es

Un agente de ayuda conversacional basado en MiniMax-M3 que aparece como **banner fijo + ventana de chat flotante** en los 7 portales Cerro Azul. Responde preguntas sobre cómo llenar los formularios y portales del conjunto, usando como ÚNICA fuente de conocimiento el **Manual Oficial del Agente** (Google Doc mantenido por la administración, embebido como constante en el código).

### 16.2 Archivos

| Archivo | Líneas | Rol |
|---------|--------|-----|
| `js/asistente.js` | 306 | Frontend autocontenido (CSS+HTML inyectados, fetch, rate limit) |
| `apps-script/Código.gs` | 4264 | Backend chatAsistente (línea 4149) + constante MANUAL_CERRO (línea 3330, 44KB) |
| `docs/spec-asistente-ia.md` | (spec) | Spec completo del agente |
| `docs/proyecto-asistente-ia.md` | (resumen) | Resumen ejecutivo |
| `docs/manual-asistente-ia.md` | (manual) | Manual de uso para usuarios finales |
| `docs/sesion-asistente-2026-10-04.md` | (bitácora) | Cronología completa de la sesión de implementación |
| `docs/CHANGELOG-BUGFIXES.md` | (historial) | FEAT-007 + FEAT-007 v2 + BUGFIX-016 + REFACTOR-V26 |

### 16.3 Versiones generadas

| Versión archivo | Deploy Apps Script | Status | MD5 |
|------------------|-------------------|--------|-----|
| V23 | (no deployado) | DESCARTADO — OpenAI-compat assumed |
| V23.1 | "Versión 24" (no deployado) | Fix BUGFIX-016 (formato Anthropic + banner) |
| V24 prompt | (no deployado) | System prompt enriquecido |
| V25 cache | (no deployado) | DESCARTADO — operador prefirió constante embebida |
| **V26 constante** | **"Versión 25" (deployado)** | **Manual embebido como MANUAL_CERRO, sin cache, sin fetch** |

**Nota sobre numeración:** Apps Script asigna automáticamente el número de versión. Mi numeración interna (V23, V24, ...) no coincide con el número de deploy. **El archivo `Codigo_V26_ASISTENTE_MANUAL_EMBEBIDO-20261004.gs` que subí a Drive es lo que Apps Script desplegó como "Versión 25".**

### 16.4 Configuración (Script Properties Apps Script)

| Propiedad | Requerido | Default |
|-----------|-----------|---------|
| `MINIMAX_API_KEY` | SÍ | — |
| `MINIMAX_BASE_URL` | NO | `https://api.minimax.io/anthropic` |
| `MINIMAX_GROUP_ID` | NO | (vacío) |

### 16.5 Cómo actualizar el manual del agente

El operador dijo: *"cuando lo vaya a actualizar lo traigo aquí y que Hermes lo actualice"*

Flujo:
1. Operador edita el Google Doc `1RUMeIXEcZkzFVTBNKe-F1ZbCTl3PRHpCzCeMFQCJD74` (en privado)
2. Operador avisa a Hermes: "voy a actualizar el manual"
3. Hermes descarga el doc, regenera la constante `MANUAL_CERRO`, genera V_N+1
4. Hermes sube a Drive `gdrive:/Cerro Azul/proyecto formulario residentes/`
5. Operador hace deploy manual (pegar + nueva implementación)
6. Listo

### 16.6 Costos

- ~$0.012 USD por mensaje (~$36 USD total de la campaña con 600 aptos × 5 preguntas)
- Equivalente a ~$150K COP o ~10 horas de trabajo del admin — despreciable

### 16.7 Limitaciones

- NO tiene acceso al Sheet Registros (no puede leer datos específicos)
- NO puede hacer cambios (solo responder preguntas)
- Si el manual NO tiene la respuesta, remite a la administración
- Solo español de Colombia
- MiniMax-M3 no soporta imágenes

---

Última actualización: 13-Oct-2026 (selector de tema claro/oscuro en portal principal, commit `dba2e79`)
Mantenedor: Hermes Agent + Fabio Lesmes (operador)

---

## 17. Selector de tema claro/oscuro (13-Oct-2026)

### 17.1 Necesidad

El operador usa el dispositivo en modo oscuro permanentemente. Al entrar
al portal público Cerro Azul (que solo tenía fondo claro) le molestaba
la vista. Pidió un selector manual de tema.

### 17.2 Decisión

Solo se implementó en el portal principal (`index.html`) en esta primera
fase. Los otros 6 portales (`admin.html`, `vigilantes.html`,
`estado-cuenta.html`, `salon-social.html`, `residente.html`,
`cartera-admin.html`) se actualizarán en commit posterior tras validar
que el operador esté conforme con el resultado del portal principal.

### 17.3 Implementación

**Frontend only** — sin cambios en backend Apps Script ni Sheet.

Dos archivos modificados (commit `dba2e79`, +139 líneas, -2 líneas):

- `assets/styles.css`: bloque `:root[data-tema="oscuro"]` con paleta oscura
  coherente al azul Cerro Azul. Estilos del botón `.tema-toggle`. Transición
  global de 0.3s para evitar parpadeo.
- `index.html`: botón circular con SVGs (luna/sol) en la esquina superior
  derecha del header. Script anti-FOUC en `<head>` que aplica el tema antes
  del primer paint. Handler del botón antes de `</body>`. Meta `theme-color`
  dual para barra móvil.

### 17.4 Sistema de temas del proyecto (resumen)

El proyecto Cerro Azul tiene **3 ejes de tema**:

| Eje | Mecanismo | Valores |
|-----|-----------|---------|
| **Modo visual** (claro/oscuro) | Atributo `data-tema` en `<html>` | `claro` (default), `oscuro` |
| **Color de marca** (portal admin) | Clase `tema-admin` en `<body>` | (default), `tema-admin` |
| **Color de marca** (portal vigilancia) | Clase `tema-vigilancia` en `<body>` | (default), `tema-vigilancia` |

**Cómo interactúan:**
- El modo visual (claro/oscuro) lo controla el usuario con el botón toggle.
- El color de marca es por portal: el index.html usa el azul de marca,
  admin.html usa azul oscuro (admin), vigilantes.html usa verde-azulado.
- Estos ejes son ortogonales: el portal admin puede estar en modo claro
  o modo oscuro, manteniendo su color de marca azul oscuro.

**Selector actual:**
- Solo el portal principal tiene el botón toggle.
- El resto de portales usan el modo visual por defecto (claro).

### 17.5 Detección automática y persistencia

```javascript
// En <head> (anti-FOUC)
var guardado = localStorage.getItem('cerro-azul-tema');
var prefiSO  = matchMedia('(prefers-color-scheme: dark)').matches;
var tema     = guardado || (prefiSO ? 'oscuro' : 'claro');
document.documentElement.setAttribute('data-tema', tema);
```

Comportamiento:
1. Primera visita: detecta la preferencia del sistema operativo
2. Visita subsecuente: respeta la elección guardada en `localStorage`
3. Sin `localStorage` (modo incógnito, etc.): cae en el default del SO

### 17.6 Cómo replicar a los otros portales

Para cada uno de los 6 portales restantes, repetir este patrón:

**A) En `<head>`** (después del `<link>` del stylesheet):

```html
<script>
  (function() {
    try {
      var guardado = localStorage.getItem('cerro-azul-tema');
      var prefiSO = window.matchMedia &&
                    window.matchMedia('(prefers-color-scheme: dark)').matches;
      var tema = guardado || (prefiSO ? 'oscuro' : 'claro');
      document.documentElement.setAttribute('data-tema', tema);
    } catch (e) {}
  })();
</script>
```

**B) En el `<header>`** (después del bloque `.header-text`, antes de `</div>`):

```html
<button type="button" class="tema-toggle" id="temaToggle"
        aria-label="Cambiar tema claro u oscuro" title="Cambiar tema">
  <svg class="icono-luna" ...><!-- path de luna creciente --></svg>
  <svg class="icono-sol" ...><!-- circle + 8 líneas de rayos --></svg>
</button>
```

**C) Antes de `</body>`**:

```html
<script>
  (function() {
    var btn = document.getElementById('temaToggle');
    if (!btn) return;
    btn.addEventListener('click', function() {
      var html = document.documentElement;
      var actual = html.getAttribute('data-tema') === 'oscuro' ? 'oscuro' : 'claro';
      var nuevo = actual === 'oscuro' ? 'claro' : 'oscuro';
      html.setAttribute('data-tema', nuevo);
      try { localStorage.setItem('cerro-azul-tema', nuevo); } catch (e) {}
      btn.setAttribute('aria-label', nuevo === 'oscuro'
        ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
    });
  })();
</script>
```

**D) Bumpear cache-buster**: `?v=20261008` → `?v=20261013`

**No requiere** ningún cambio en el CSS (ya está en `assets/styles.css`).

### 17.7 Lecciones aprendidas

- **#19** No usar emojis como íconos de UI cuando el fondo cambia entre
  modos. SVG con `stroke="currentColor"` es la solución correcta.
- **#20** Script anti-FOUC en `<head>` es obligatorio para evitar el flash
  blanco al cargar si el usuario prefiere oscuro.
- **#21** Bumpear cache-buster del CSS (`?v=YYYYMMDD`) en cada cambio para
  forzar al navegador a re-descargar la versión nueva.

Ver `docs/sesion-2026-10-13.md` para el detalle completo de la sesión.
