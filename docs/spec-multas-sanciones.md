# Multas y sanciones — especificación y operación

> Módulo agregado el 30-nov-2026. Página pública `multas.html`, pestaña
> «⚖️ Multas y sanciones» en `admin.html` y pestaña **«Multas y sanciones»**
> en el Sheet principal (`Base datos Cerro azul fomato`).

## 1. Qué hace

- **Página pública** (`multas.html`, botón «Multas y sanciones» de la portada):
  - Lista, **sin ingreso**, los apartamentos con comparendos y los **multados por
    el Consejo de Administración**, agrupados **por mes**. Dentro de cada mes:
    - primero los multados, agrupados por la reunión de Consejo que los multó;
    - después, los que tienen comparendos y aún no tienen multa.
  - Cada tarjeta muestra:
    - el apartamento y su estado (sello y puntos 1-2-3 ⚖);
    - la infracción y la reunión de Consejo;
    - con «Ver novedades», el historial y la norma citada.
  - Filtros: Todos, Multados o Con comparendos. También hay búsqueda por apartamento.
  - **Paz y salvo de comparendos.** Si se buscan 3 o más dígitos y ese apartamento
    no tiene ningún caso, aparece una constancia tipo certificado. Dice que «no
    registra sanciones ni comparendos hasta el **30 de <mes>**» y lleva felicitación,
    fecha y hora de la consulta y un botón Imprimir.
    - El corte es el día 30 de cada mes; en febrero, su último día.
    - Antes del día 30 se usa el corte del mes anterior.
    - Es informativa: el portal no tiene la lista de apartamentos que existen.
  - Al final está el recuadro «Normas que sustentan esta lista» (ver §5).
- **Portal administrativo** (pestaña ⚖️):
  - **Registrar comparendo:** apartamento, fecha, tipo de infracción, novedad
    publicable y notas internas. Suma al caso abierto o abre uno nuevo, y el estado
    sube solo (1 → 2 → 3).
  - **Marcar multado:** exige la reunión del Consejo y su fecha.
  - **Editar:** todos los campos del caso, incluido «Publicar en el portal».
  - **Carga inicial por lotes:** solo aparece si hay datos pendientes en
    `Semilla_multas.gs` (ver §6).

## 2. Modelo de datos (pestaña «Multas y sanciones»)

El backend la crea con encabezados la primera vez que se consulta. Toda la hoja
queda en formato **texto**, para que Sheets no convierta las fechas ni los números
de apto.

**Una fila = un caso:** los comparendos de un apartamento hasta que el Consejo lo
multa. Si después reincide, se abre **otro** caso, con otro ID.

| Col | Encabezado | Notas |
|---|---|---|
| A | ID | `MS-0001`, correlativo |
| B | N° Apto | Solo el número, sin torre |
| C | Estado | `1 comparendo` · `2 comparendos` · `3 comparendos` · `Multado` · `Multa levantada` |
| D | N° comparendos | Acumulados en el caso |
| E | Infracción (se publica) | Texto que ve el público |
| F | Historial | Una línea por comparendo: `AAAA-MM-DD · texto` |
| G | Norma aplicada | Manual, Reglamento y Decreto |
| H | Reunión de Consejo | Obligatoria si el estado es Multado o Multa levantada |
| I | Fecha reunión | `AAAA-MM-DD` |
| J | Sanción | Opcional (p. ej. «Multa de 1 cuota») |
| K | Fecha último comparendo | `AAAA-MM-DD` |
| L | Mes | Calculado: mes de la reunión si está multado; si no, del último comparendo |
| M | Publicar (SI/NO) | `NO` lo oculta de la página pública |
| N | Notas internas | **Nunca** se publican |
| O | Creado | |
| P | Actualizado | |

Las filas se pueden agregar o corregir **directamente en el Sheet**. La página
pública las lee en cada consulta desde la versión `ms4` (ver §7).

## 3. Backend (`apps-script/Codigo.gs`, sección «MULTAS Y SANCIONES»)

| Acción | Acceso | Qué hace |
|---|---|---|
| `msPublico` | Pública | Filas con Publicar = SI, sin notas internas. Sin caché (`ms4`). |
| `msListar` | Token admin | Todos los casos, tipos de infracción, estados y `pendientes` de la carga inicial |
| `msGuardar` | Token admin | Crea o actualiza un caso completo. Valida estado, apto y reunión si está multado |
| `msAgregarComparendo` | Token admin | Suma un comparendo al caso abierto o abre uno nuevo |
| `msSembrar` | Token admin | Carga los lotes pendientes de `Semilla_multas.gs` sin duplicar |

- **Seguridad:**
  - `safeCell_` en todas las celdas (neutraliza fórmulas).
  - `LockService` en las escrituras.
  - Bitácora: `multas-crear`, `multas-editar`, `multas-comparendo` y
    `multas-carga-inicial`.
- **Tipos de infracción** (`MS_TIPOS`): cada uno trae el texto publicable y las
  normas. Ver la lista en el código.

## 4. Privacidad (Ley 1581 de 2012)

- Solo se publica el número de apartamento y la conducta; nunca nombres.
- **Datos sensibles:** el consumo de sustancias y la conducta sexual se publican
  como «Conducta contraria a la convivencia en zonas comunes». Los casos de
  menores dicen «menores de edad del apartamento», sin identificarlos.
- **Repositorio público:** los datos reales de la carga inicial **no** están aquí.
  Van en `Semilla_multas.gs`, que solo existe en el editor de Apps Script. Hay una
  prueba que impide subirlos.
- **Página abierta:** fue decisión de la administración (30-nov-2026) que la página
  no pida ingreso. Pendiente: confirmar con la asesoría jurídica, porque el
  art. 145 del Reglamento y la sentencia C-328 de 2019 hablan de publicación
  «en el conjunto». La página tiene `noindex`.

## 5. Normas citadas

- **Reglamento de PH:**
  - art. 61 lit. k: el propietario responde solidariamente por sus tenedores;
  - art. 62: prohibiciones (num. 1 obstruir, 2 bullicio, 5 fachada, 10 basuras,
    14 general);
  - art. 63: parqueaderos;
  - art. 66: sanción por la infracción;
  - arts. 137 a 142: el Consejo califica y sanciona. Hay 5 días calendario para
    descargos y 5 días calendario para el recurso de reposición;
  - art. 145: num. 1, publicación de la lista de infractores; num. 2, cada multa
    tiene como tope 2 cuotas y la suma de multas, 10.
- **Manual de Convivencia:**
  - numerales de cada conducta;
  - num. 29: llamado de atención y luego multa de 1 a 5 cuotas, facturada en el
    siguiente periodo.
- **Diferencias entre Manual y Reglamento** (prevalece el Reglamento):
  - Recurso de reposición: el Manual da 3 días hábiles; el Reglamento, 5 días
    calendario.
  - Monto: el Manual permite hasta 5 cuotas; el Reglamento y la Ley 675 (art. 59)
    limitan cada multa a 2.
- **Ley 675 de 2001:** arts. 59 y 60.
- **Decreto 768 de 2025:**
  - art. 2.2.8.18.12.1.8: comité de convivencia;
  - art. 2.2.8.18.11.3: restricción del consumo de sustancias psicoactivas;
  - art. 2.2.8.18.12.1.1, parágrafo: pruebas lícitas.

## 6. Carga inicial (`Semilla_multas.gs`, solo en Apps Script)

- `MS_SEMILLA`: Consejos del 30-sep y del 27-nov de 2026.
  - 12 casos multados: 5 en septiembre y 7 en noviembre.
  - 5 casos con 2 comparendos.
  - Se carga solo con la pestaña vacía.
  - Los números de apartamento no se escriben en este repositorio público:
    están en `Semilla_multas.gs` y en el Sheet.
- `MS_SEMILLA_UNO`: 38 apartamentos con 1 comparendo (minuta del 31-jul al
  25-sep). Una sola vez (marca `ms_lote_uno` en ScriptProperties), y salta los
  apartamentos que ya tengan un caso.
- **Estado al 30-nov-2026:** la pestaña tiene **55 casos** (MS-0001 a MS-0055).
  Los 38 de un comparendo se escribieron directamente en el Sheet.
- **Pendiente:** los 18 apartamentos de primera vez del 25-sep al 11-nov. Hace
  falta la hoja «25 SEP - 11 NOV» de la minuta. Las fechas de ese periodo figuran
  como «25 sep – 11 nov 2026».

## 7. Versiones del backend

| Versión | Implementación | Cambio |
|---|---|---|
| `2026-11-30-ms1` | 58 | Módulo inicial; página solo para propietarios |
| `2026-11-30-ms2` | 59 | Página pública sin ingreso (caché de 2 min) |
| `2026-11-30-ms3` | — | Carga por lotes (no desplegada sola; incluida en ms4) |
| `2026-11-30-ms4` | pendiente | Sin caché: los cambios hechos a mano en el Sheet se ven al recargar |

**Despliegue:** reemplazar solo `Código.gs` (no tocar `Semilla_multas.gs`) y hacer
«Nueva versión» de la misma implementación. Verificar con `?action=ping`.

## 8. Pruebas

- `tests/multas.test.js`: pestaña, flujo 1 → 2 → 3 → Multado, caso nuevo tras la
  multa, validaciones, fórmulas, página pública sin caché, lotes sin duplicar,
  permisos y que el repo no traiga datos reales.
- `tests/multas-aviso.test.js`: fecha de corte (día 30 y febrero) y paz y salvo
  al buscar.
