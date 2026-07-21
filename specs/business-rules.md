# Business Rules

Reglas condicionales que determinan qué secciones, párrafos y artículos aparecen en el documento generado, en función de `DemandaFlags`. Esta spec es la fuente de verdad de la lógica de negocio; `specs/docx-generator.md` describe cómo se traduce en texto/estructura del Word, y `src/lib/docx/sections.ts` es donde se implementa.

Formato: cada regla es `SI <condición> ENTONCES <qué se incluye>`.

---

## PBU (Prestación Básica Universal)

- **SI** `reclamaPBU = true` **Y** `modeloPBU = 'isbic_badaro'` **ENTONCES**:
  - Objeto: incluir mención a arts. 24, 49 y 53 ley 24.241 + fallo Badaro
  - Hechos: párrafo de recálculo de PBU citando ISBIC y Badaro conjuntamente
  - Cálculos: sección de diferencia PBU usando `diferenciaPBU` y `porcentajeConfiscatoriedadPBU` (cálculos #3 y #4)

- **SI** `reclamaPBU = true` **Y** `modeloPBU = 'solo_isbic'` **ENTONCES**:
  - Objeto: mención a arts. 24 y 49 ley 24.241 (sin Badaro)
  - Hechos: párrafo de recálculo de PBU solo con ISBIC
  - Cálculos: igual que arriba, pero el texto no cita Badaro como fundamento adicional

- **SI** `reclamaPBU = true` **Y** `modeloPBU = 'isbic_contra_caja'` **ENTONCES**:
  - Hechos: párrafo comparativo directo entre PBU de caja y PBU ISBIC, sin pasar por el modelo Badaro
  - Cálculos: mismos campos, texto de comparación más directo (sin fundamento adicional de movilidad)

- **SI** `reclamaPBU = false` **ENTONCES** omitir por completo la sección de PBU en Objeto, Hechos y Cálculos.

## PC / PAP

- **SI** `reclamaPCPAP = true` **ENTONCES** incluir sección "Recálculo de PC y PAP" en Hechos y Cálculos, usando `pcRecalculada`, `papRecalculada` y sus diferencias respecto de `pcInicial`/`papInicial`.
- **SI** `reclamaPCPAP = false` **ENTONCES** omitir esa sección (el reclamo puede limitarse a PBU o a movilidad).

## Excedente de 30 años

- **SI** `excedente30Anos = true` **ENTONCES** incluir párrafo: "La actora/el actor trabajó {totalAnosAportados} años, con un excedente de {excedenteAnos} años sobre el mínimo legal de 30, lo que implica un adicional del {porcentajePlusExcedente}% sobre el haber." (cálculos #7 y #8)
- **SI** `excedente30Anos = false` **ENTONCES** omitir el párrafo.

## Movilidad

- **SI** `movilidadBadaro = true` **ENTONCES** incluir sección "Movilidad — fallo Badaro" en Objeto y Hechos.
- **SI** `movilidadSuspension2020 = true` **ENTONCES** incluir sección "Movilidad 2020" citando la suspensión por DNU, usando `porcentajeIncrementoMovilidad2020` (cálculo #11).
- **SI** `ley27609 = true` **ENTONCES** incluir sección comparativa "Movilidad — Ley 27.609" usando `diferenciaMovilidadLey27609` (cálculo #14).
- **SI** `decreto27424 = true` **ENTONCES** incluir mención específica al Decreto 274/24 dentro de la sección de movilidad, como fundamento adicional o alternativo.
- Ninguna de estas es excluyente entre sí — pueden combinarse varias en el mismo documento; cada una agrega su propio sub-párrafo dentro de la sección "Movilidad".
- **SI** ninguno de los cuatro flags de movilidad es `true` **ENTONCES** omitir toda la sección de Movilidad.

## Reparación Histórica

- **SI** `aceptoReparacionHistorica = 'si'` **ENTONCES** incluir párrafo aclaratorio de que el actor adhirió al programa y el reclamo se circunscribe a las diferencias no cubiertas por el acuerdo.
- **SI** `aceptoReparacionHistorica = 'no'` **ENTONCES** incluir párrafo de que el actor rechazó expresamente la propuesta.
- **SI** `aceptoReparacionHistorica = 'sin_propuesta'` **ENTONCES** omitir toda mención a Reparación Histórica (no aplica al caso).

## Tope art. 9 ley 24.463

- **SI** `topeArt9Ley24463 = true` **ENTONCES** incluir párrafo en Derecho impugnando la constitucionalidad del tope aplicado, y ajustar el petitorio para pedir su declaración de inconstitucionalidad.
- **SI** `topeArt9Ley24463 = false` **ENTONCES** omitir esa impugnación.

## Exención de ganancias

- **SI** `exencionGanancias = true` **ENTONCES** incluir en el Petitorio el pedido expreso de exención del impuesto a las ganancias sobre las diferencias reclamadas.
- **SI** `exencionGanancias = false` **ENTONCES** omitir ese pedido.

## Servicios autónomos

- **SI** `esAutonomo = true` **ENTONCES** incluir sección "Servicios Autónomos" en Hechos, con el detalle de `periodosAutonomos`, y en Cálculos usando `diferenciaAutonomos` (cálculo #9).
- **SI** `esAutonomo = false` **ENTONCES** omitir la sección; el caso se trata íntegramente como relación de dependencia.

---

## Tabla de decisión (resumen flag → contenido)

| Flag | Objeto | Hechos | Cálculos | Petitorio |
|---|---|---|---|---|
| `reclamaPBU` + `modeloPBU` | arts. según modelo | párrafo recálculo PBU | diferencia + % PBU | — |
| `reclamaPCPAP` | — | párrafo recálculo PC/PAP | diferencia PC/PAP | — |
| `excedente30Anos` | — | párrafo excedente | % plus excedente | — |
| `movilidadBadaro` | mención Badaro | sub-sección movilidad | — | — |
| `movilidadSuspension2020` | — | sub-sección movilidad 2020 | % incremento 2020 | — |
| `ley27609` | — | sub-sección ley 27.609 | diferencia ley 27.609 | — |
| `decreto27424` | — | mención decreto | — | — |
| `aceptoReparacionHistorica` | — | párrafo aclaratorio | — | — |
| `topeArt9Ley24463` | — | — | — | pedido inconstitucionalidad |
| `exencionGanancias` | — | — | — | pedido exención |
| `esAutonomo` | — | sección autónomos | diferencia autónomos | — |

Las secciones fijas (III Exención genérica de tasas, VIII Costas, XIII Derecho general, XIV Caso Federal, XV Petitorio base) no dependen de flags — ver `specs/docx-generator.md`.
