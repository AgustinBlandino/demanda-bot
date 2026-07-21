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

La sección "IV.- REPARACIÓN HISTÓRICA" es **fija**: siempre se incluye y siempre imprime el mismo texto, verbatim de `DEMANDA_MODELO.docx`:

> "Informo que la parte actora no ha recibido propuesta de reparación histórica en el marco de la ley 27.260 (ver constancia), lo que solicito se tenga presente a sus efectos.-"

El flag `aceptoReparacionHistorica` **no afecta** el documento generado. Antes había redacciones distintas para `'si'` y `'no'`, pero estaban inventadas (el modelo solo documenta el caso "sin propuesta") y se eliminaron. Si en el futuro se necesita cubrir los otros dos estados, hay que incorporar la redacción real provista por el estudio, no parafrasearla.

## Tope art. 9 ley 24.463

- **SI** `topeArt9Ley24463 = true` **ENTONCES** incluir la sub-sección "C) TOPES" dentro de Hechos, con el sub-título "1.- INCONSTITUCIONALIDAD DEL ART. 9 DE LA LEY 24.463" y los dos párrafos fijos del modelo (fallos "Actis Caporale"/"Túdor" y "Chocobar"/"Zárate").
- **SI** `topeArt9Ley24463 = false` **ENTONCES** omitir esa sub-sección.
- El petitorio **no** cambia: su ítem 3 ("Se haga lugar a los planteos de inconstitucionalidad formulados.-") ya cubre este planteo y es fijo.

## Exención de ganancias

- **SI** `exencionGanancias = true` **ENTONCES** incluir el ítem (d) del Objeto y la sección completa "X.- IMPUESTO A LAS GANANCIAS" (párrafos fijos del modelo + cierre dinámico que invoca la edad del actor como factor de vulnerabilidad).
- **SI** `exencionGanancias = false` **ENTONCES** omitir ambos.
- El petitorio **no** cambia (ver arriba).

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
| `aceptoReparacionHistorica` | — | — (sección IV es fija) | — | — |
| `topeArt9Ley24463` | — | sub-sección C) TOPES | — | — |
| `exencionGanancias` | ítem (d) | — | — | sección X Ganancias |
| `esAutonomo` | — | párrafo autónomos dentro de A) | diferencia autónomos | — |

Las secciones fijas (III Exención genérica de tasas, V Habilitación de la Instancia, los 4 párrafos de alegato de VI Hechos, VIII Costas, IX Inconstitucionalidad art. 22, XI Tasa de interés, XII Prueba, XIII Derecho general, XIV Caso Federal, XV Petitorio) no dependen de flags — ver `specs/docx-generator.md`. V Habilitación de la Instancia siempre se incluye, con los datos de reclamo administrativo del paso 7 del formulario (`fechaReclamo`, `numeroResolucionDenegatoria`, `fechaRegistro`, `fechaEntregaEncasillero`, `numeroExpedienteReajuste`).

El Petitorio ya no tiene ítems condicionales: sus 5 ítems son fijos y el ítem 3 cubre genéricamente todos los planteos de inconstitucionalidad.
