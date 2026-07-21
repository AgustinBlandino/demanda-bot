# Data Model

Tipos TypeScript puros (sin entidades de DB, sin ORM). Viven en `src/lib/types.ts`; los schemas de validación correspondientes viven en `src/lib/validations.ts` (Zod).

Convención: fechas se modelan como `string` en formato ISO (`YYYY-MM-DD`) en el input (vienen de un `<input type="date">`), y se parsean a `Date` solo dentro de `lib/calculations` cuando hace falta operar con ellas.

---

## `DemandaInput`

Los campos que carga el abogado en el formulario. Agrupados por sección del form (ver `specs/form-flow.md` para el mapeo paso a paso).

### Datos del abogado

| Campo | Tipo | Validación |
|---|---|---|
| `nombreAbogado` | `string` | requerido, min 3 caracteres |
| `tomoAbogado` | `string` | requerido — tomo de matrícula C.P.A.C.F. |
| `folioAbogado` | `string` | requerido — folio de matrícula C.P.A.C.F. |
| `cuitAbogado` | `string` | requerido, formato `\d{2}-\d{7,8}-\d{1}` |
| `dniAbogado` | `string` | requerido, formato `\d{7,8}` |
| `condicionIvaAbogado` | `string` | requerido, texto libre (default sugerido: "I.V.A. Responsable Inscripta") |
| `generoAbogado` | `'masculino' \| 'femenino'` | requerido — determina "letrado apoderado"/"letrada apoderada" en el texto |
| `domicilioEstudio` | `string` | requerido — domicilio físico constituido a todo evento |

### Datos personales (actor)

| Campo | Tipo | Validación |
|---|---|---|
| `nombreCompleto` | `string` | requerido, min 3 caracteres |
| `dni` | `string` | requerido, formato `\d{7,8}` |
| `cuil` | `string` | requerido, formato `\d{2}-\d{7,8}-\d{1}` |
| `genero` | `'masculino' \| 'femenino'` | requerido — determina Sr./Sra., "el actor"/"la actora" en el texto |
| `domicilio` | `string` | requerido — domicilio real del actor |
| `fechaNacimiento` | `string` (ISO date) | requerido, fecha pasada válida |
| `nacionalidadActor` | `string` | requerido, texto libre (ej. "argentino"/"argentina") |
| `estadoCivilActor` | `'soltero' \| 'casado' \| 'divorciado' \| 'viudo'` | requerido — se guarda en masculino, la concordancia de género se aplica al generar el texto |

### Datos del beneficio (PRPA)

| Campo | Tipo | Validación |
|---|---|---|
| `fechaAdquisicionDerecho` | `string` (ISO date) | requerido |
| `fechaAlta` | `string` (ISO date) | requerido, ≥ fechaAdquisicionDerecho |
| `numeroExpedienteJubilacion` | `string` | requerido |
| `numeroBeneficio` | `string` | requerido |
| `numeroExpedienteReajuste` | `string` | opcional |
| `numeroExpedienteReconocimientoServicios` | `string` | opcional |

### Servicios y años aportados

| Campo | Tipo | Validación |
|---|---|---|
| `tipoServicios` | `'dependencia' \| 'autonomo' \| 'mixto'` | requerido |
| `anosDependencia` | `number` | ≥ 0, requerido si dependencia o mixto |
| `mesesDependencia` | `number` | 0-11 |
| `anosAutonomoAntesJul94` | `number` | ≥ 0, requerido si autonomo o mixto |
| `mesesAutonomoAntesJul94` | `number` | 0-11 |
| `anosAutonomoDespuesJul94` | `number` | ≥ 0, requerido si autonomo o mixto |
| `mesesAutonomoDespuesJul94` | `number` | 0-11 |
| `totalAnosAportados` | `number` | 30-50 (regla de negocio, no solo formato) |

### Montos iniciales (PRPA)

| Campo | Tipo | Validación |
|---|---|---|
| `pbuCaja` | `number` | > 0, 2 decimales |
| `pcInicial` | `number` | > 0, 2 decimales |
| `papInicial` | `number` | > 0, 2 decimales |
| `promedioInicialDependencia` | `number` | > 0, opcional (solo si aplica) |

### Montos recalculados (ISBIC / Badaro)

| Campo | Tipo | Validación |
|---|---|---|
| `pbuIsbic` | `number` | > 0, 2 decimales |
| `pbuBadaro` | `number` | > 0, opcional según modelo elegido |
| `pcRecalculada` | `number` | > 0, 2 decimales |
| `papRecalculada` | `number` | > 0, 2 decimales |
| `promedioRecalculadoAutonomo` | `number` | > 0, opcional (solo si autónomo/mixto) |

### Reclamo administrativo

| Campo | Tipo | Validación |
|---|---|---|
| `fechaReclamo` | `string` (ISO date) | requerido, ≥ fechaAdquisicionDerecho |
| `numeroResolucionDenegatoria` | `string` | opcional |
| `fechaRegistro` | `string` (ISO date) | opcional |
| `fechaEntregaEncasillero` | `string` (ISO date) | opcional |

### Movilidad — haberes percibidos

| Campo | Tipo | Validación |
|---|---|---|
| `haberFeb2020` | `number` | > 0 |
| `haberDic2020` | `number` | > 0 |
| `haberLey27426` | `number` | > 0 |
| `haberDic2021` | `number` | > 0, opcional |
| `haberMar2024` | `number` | > 0, opcional |
| `haberJun2024` | `number` | > 0, opcional |
| `haberReajustadoDic2019` | `number` | > 0, opcional |
| `haberActual` | `number` | > 0 |
| `haberLey27609` | `number` | > 0, opcional (requerido si `flags.ley27609 = true`) — haber que hubiera correspondido bajo ley 27.609, usado en cálculo #14 |

### Servicios autónomos (si `esAutonomo`)

| Campo | Tipo | Validación |
|---|---|---|
| `periodosAutonomos` | `string` | texto libre, formato esperado `mm/aa a mm/aa cat "X"`; parseo básico, no estructurado en V1 |
| `promedioAnses` | `number` | > 0, opcional |
| `haberMinimoFechaAdquisicion` | `number` | > 0, opcional |
| `promedioRecalcAutonomo` | `number` | > 0, opcional |
| `coeficienteMinimos` | `number` | > 0, opcional |

---

## `DemandaFlags`

Checkboxes/decisiones que determinan qué secciones del documento se incluyen. Ver `specs/business-rules.md` para el mapeo completo flag → sección.

| Campo | Tipo | Descripción |
|---|---|---|
| `reclamaPBU` | `boolean` | si se reclama reajuste de PBU |
| `modeloPBU` | `'isbic_badaro' \| 'solo_isbic' \| 'isbic_contra_caja'` | requerido si `reclamaPBU = true` |
| `reclamaPCPAP` | `boolean` | si se reclama reajuste de PC/PAP |
| `excedente30Anos` | `boolean` | si corresponde plus por excedente de 30 años |
| `movilidadBadaro` | `boolean` | si se reclama movilidad bajo fallo Badaro |
| `movilidadSuspension2020` | `boolean` | si se reclama por la suspensión de movilidad 2020 (DNU) |
| `ley27609` | `boolean` | si se reclama comparación/aplicación de ley 27.609 |
| `decreto27424` | `boolean` | si se reclama bajo decreto 274/24 |
| `aceptoReparacionHistorica` | `'si' \| 'no' \| 'sin_propuesta'` | estado de adhesión al programa de Reparación Histórica |
| `topeArt9Ley24463` | `boolean` | si aplica el tope del art. 9 de la ley 24.463 |
| `exencionGanancias` | `boolean` | si se solicita exención del impuesto a las ganancias |
| `esAutonomo` | `boolean` | si corresponde incluir la sección de servicios autónomos |

---

## `DemandaCalculated`

Campos derivados, producidos por `src/lib/calculations` a partir de `DemandaInput` (no los carga el usuario). Ver `specs/calculations.md` para las fórmulas exactas.

| Campo | Tipo | Origen (cálculo #) |
|---|---|---|
| `haberDeCajaTotal` | `number` | #1 |
| `haberReajustado` | `number` | #2 |
| `diferenciaPBU` | `number` | #3 |
| `porcentajeConfiscatoriedadPBU` | `number` | #4 |
| `diferenciaHaberTotal` | `number` | #5 |
| `porcentajeConfiscatoriedadTotal` | `number` | #6 |
| `excedenteAnos` | `number` | #7 |
| `porcentajePlusExcedente` | `number` | #8 |
| `diferenciaAutonomos` | `number` | #9 |
| `edadActual` | `number` | #10 |
| `porcentajeIncrementoMovilidad2020` | `number` | #11 |
| `diferenciaMovilidad2020` | `number` | #12 |
| `porcentajeQuitaMovilidad` | `number` | #13 |
| `diferenciaMovilidadLey27609` | `number` | #14 |
| `diferenciaFinalConfiscatoria` | `number` | #15 |
| `porcentajeConfiscatoriedadFinal` | `number` | #15 |

---

## `DemandaOutput`

El objeto final que se pasa al generador de Word (`src/lib/docx/generator.ts`). Combina las tres piezas anteriores:

```ts
type DemandaOutput = {
  input: DemandaInput;
  flags: DemandaFlags;
  calculated: DemandaCalculated;
};
```

El generador de docx no vuelve a calcular nada — solo lee de `DemandaOutput` y decide qué texto imprimir (fijo, condicional o dinámico).
