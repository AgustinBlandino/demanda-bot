# Docx Generator

Cómo se arma el documento Word final a partir de `DemandaOutput`. Implementación en `src/lib/docx/`: `generator.ts` (orquestador), `sections.ts` (una función por sección), `templates.ts` (textos fijos y plantillas de párrafo), `styles.ts` (estilos).

## Orden de secciones

```
      [Título del documento — cursiva, sin numeral]
      [Encabezamiento — "Sr. Juez:" + párrafo dinámico, sin numeral]
I     Personería
II    Objeto
III   Exención (fijo)
IV    Reparación Histórica (condicional)
V     Hechos
      A. Recálculo (PBU / PC / PAP)
      B. Movilidad
      C. Servicios Autónomos (condicional)
VI    Cálculos
VII   Derecho — fundamentos específicos del caso
VIII  Costas (fijo)
IX-XII (reservado para secciones específicas adicionales según el caso: prueba, medida cautelar, etc. — a definir en implementación)
XIII  Derecho (fijo, fundamentos generales)
XIV   Caso Federal (fijo)
XV    Petitorio
```

El título del documento y el Encabezamiento ("Sr. Juez:" + el párrafo de
presentación del abogado) van antes de la primera sección numerada y no
llevan numeral romano — la numeración empieza en "I.- PERSONERÍA". La
numeración romana es la que efectivamente aparece impresa en el documento;
las secciones condicionales que no aplican simplemente no ocupan numeral (no
se deja un hueco "IV. (no aplica)").

## Fijo vs. condicional vs. dinámico

- **FIJO** — texto idéntico en todas las demandas, sin importar los datos del caso: "Sr. Juez:", III Exención, VIII Costas, XIII Derecho (fundamentos generales), XIV Caso Federal, XV Petitorio (la parte base, no los pedidos condicionales que se agregan según flags).
- **CONDICIONAL** — el párrafo/sección entero se incluye o se omite según `DemandaFlags`: II Objeto (los artículos citados varían según `modeloPBU`), IV Reparación Histórica, V.A Recálculo, V.B Movilidad, V.C Autónomos. Ver `specs/business-rules.md` para el mapeo completo flag → sección.
- **DINÁMICO** — el texto está siempre presente pero con placeholders reemplazados por valores de `DemandaInput`/`DemandaCalculated`: nombres, DNI, fechas, montos, porcentajes. El Encabezamiento y I Personería son enteramente dinámicos (siempre presentes, sin variación estructural).

## Estilos Word

Replican el formato del escrito judicial original de la abogada. Página A4 con
márgenes asimétricos (margen izquierdo amplio típico de escritos argentinos,
para encuadernación/sello):

| Elemento | Valor |
|---|---|
| Tamaño de página | A4 (21cm x 29.7cm) |
| Margen superior | 5cm |
| Margen izquierdo | 5cm |
| Margen inferior | 5cm |
| Margen derecho | 1.7cm |
| Fuente (todo el documento) | Times New Roman, 12pt |
| Interlineado | 1.5 |
| Alineación cuerpo | justificado |
| Sangría de primera línea (cuerpo) | 1.25cm (firstLineIndent real, no espacios tipeados) |
| Títulos de sección (ej. "I.- OBJETO") | Times New Roman 12pt, negrita, sin subrayado, justificado, sin sangría |
| Título del documento (ej. "PROMUEVE DEMANDA POR REAJUSTE DE HABERES") | Times New Roman 12pt, cursiva, sin negrita, justificado |
| Ítems de petitorio (con viñeta) | igual que cuerpo, sin sangría de primera línea |

Definidos como constantes/helpers en `src/lib/docx/styles.ts` (`PAGE_CONFIG`,
`BODY_TEXT_STYLE`, `SECTION_HEADING_STYLE`, `DOCUMENT_TITLE_STYLE`) y usados
por `generator.ts` y `sections.ts` para cada párrafo — nunca se hardcodean
valores de estilo sueltos fuera de `styles.ts`. El título del documento es fijo
("PROMUEVE DEMANDA POR REAJUSTE DE HABERES") porque V1 solo contempla demandas
de reajuste de haberes (ver `specs/overview.md`).

## Encabezamiento + I.- PERSONERÍA (texto verbatim)

Esta es la ÚNICA fuente de verdad para la redacción de estas dos secciones —
se replica palabra por palabra, solo se parametriza lo que varía entre casos.
No se parafrasea ni se "mejora" el texto.

```
PROMUEVE DEMANDA POR REAJUSTE DE HABERES        [título, cursiva]

Sr. Juez:                                        [fijo, negrita]

{nombreAbogado} (T° {tomoAbogado}, F° {folioAbogado} C.P.A.C.F., CUIT Nº
{cuitAbogado}, DNI Nº {dniAbogado}, {condicionIvaAbogado}),
{letrado/a apoderado/a} {del Sr. / de la Sra.} {nombreCompleto}
(D.U. {dni}), constituyendo domicilio procesal en {cuitAbogado sin guiones},
físico a todo evento, en {domicilioEstudio}, a V.S. me presento y digo:

I.- PERSONERÍA                                   [heading, negrita]

Que tal como lo acredito con el poder que acompaño, {el Sr. / la Sra.}
{nombreCompleto}, nacido/a el {fechaNacimiento}, jubilado/a,
{nacionalidadActor}, {estadoCivilActor}, con domicilio real en {domicilio},
me ha otorgado facultades suficientes para que {lo/la} represente en estas
actuaciones.-
```

Notas de implementación (`src/lib/docx/templates.ts`):

- El actor es representado por poder ("letrado/a apoderado/a"), no "por
  derecho propio" — es un concepto legal distinto y no deben confundirse.
- El domicilio real del actor (`domicilio`) va en el párrafo de Personería,
  no en el Encabezamiento.
- El domicilio procesal electrónico se calcula automáticamente a partir del
  CUIT del abogado sin guiones (`getCuitSinGuiones`) — no es un campo aparte
  del formulario.
- Helpers de concordancia de género en `templates.ts`: `getTratamiento`
  (Sr./Sra.), `getArticulo` (el/la), `getLetradoTexto` (letrado apoderado /
  letrada apoderada), `getEstadoCivilTexto` (aplica la concordancia sobre
  `EstadoCivil`), `getCuitSinGuiones`.
- El conector "letrado apoderado {del/de la} ..." se resuelve como una sola
  unidad (`del Sr.` / `de la Sra.`) para evitar la doble preposición "de del".

## Ejemplos de párrafo

### Fijo

> "Por ello, y en atención a lo expuesto, corresponde hacer lugar a la presente demanda, con expresa imposición de costas a la demandada."

Este texto (o equivalente según la sección) va idéntico en todas las demandas generadas, sin interpolación de variables.

### Condicional

> "La actora trabajó {años} años, con un excedente de {excedente} años, lo que implica un adicional del {porcentajePlusExcedente}% sobre el haber."

Solo se imprime si `flags.excedente30Anos === true`. Si es `false`, el párrafo entero se omite (no se imprime vacío ni con placeholder sin reemplazar).

### Dinámico

> "La P.B.U. era de ${pbuCaja}, recalculada resulta ${pbuISBIC}, arrojando una diferencia de ${diferenciaPBU} ({porcentajeConfiscatoriedadPBU}%)."

Siempre se imprime (si `flags.reclamaPBU === true`), pero los valores entre `{}` se interpolan desde `DemandaOutput.input` / `DemandaOutput.calculated`. Montos formateados con separador de miles y 2 decimales (`$X.XXX,XX`), porcentajes con 2 decimales y símbolo `%`.

## Notas de implementación

- `generator.ts` recibe un `DemandaOutput` y devuelve un `Document` de la librería `docx`, listo para pasar a `Packer.toBuffer` / `Packer.toBase64String`.
- `sections.ts` expone una función por sección (`buildPersoneria`, `buildObjeto`, `buildHechos`, etc.), cada una recibiendo `DemandaOutput` y devolviendo un `SectionResult` (título + `Paragraph[]`) que `generator.ts` numera en romanos. `buildEncabezamiento` es la excepción: no es una sección numerada, devuelve directamente `Paragraph[]` ("Sr. Juez:" + el párrafo dinámico) para anteponerlo antes de "I.- PERSONERÍA".
- `templates.ts` centraliza los strings fijos y las plantillas de los párrafos condicionales/dinámicos, para que no queden hardcodeados dentro de `sections.ts`.
- Ningún cálculo se hace en esta capa — todo lo numérico ya viene resuelto en `DemandaOutput.calculated` (ver `specs/calculations.md`).
