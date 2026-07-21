# Docx Generator

Cómo se arma el documento Word final a partir de `DemandaOutput`. Implementación en `src/lib/docx/`: `generator.ts` (orquestador), `sections.ts` (una función por sección), `templates.ts` (textos fijos y plantillas de párrafo), `styles.ts` (estilos).

## Orden de secciones

```
I     Encabezamiento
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

La numeración romana es la que efectivamente aparece impresa en el documento; las secciones condicionales que no aplican simplemente no ocupan numeral (no se deja un hueco "IV. (no aplica)").

## Fijo vs. condicional vs. dinámico

- **FIJO** — texto idéntico en todas las demandas, sin importar los datos del caso: III Exención, VIII Costas, XIII Derecho (fundamentos generales), XIV Caso Federal, XV Petitorio (la parte base, no los pedidos condicionales que se agregan según flags).
- **CONDICIONAL** — el párrafo/sección entero se incluye o se omite según `DemandaFlags`: I Encabezamiento (varía en estructura pero siempre está presente — condicional en contenido, no en presencia), II Objeto (los artículos citados varían según `modeloPBU`), IV Reparación Histórica, V.A Recálculo, V.B Movilidad, V.C Autónomos. Ver `specs/business-rules.md` para el mapeo completo flag → sección.
- **DINÁMICO** — el texto está siempre presente pero con placeholders reemplazados por valores de `DemandaInput`/`DemandaCalculated`: nombres, DNI, fechas, montos, porcentajes.

## Estilos Word

| Elemento | Valor |
|---|---|
| Fuente cuerpo | Calibri, 12pt |
| Fuente subtítulos | Calibri, 11pt, negrita |
| Márgenes | 2cm en los 4 lados (izq/der/sup/inf) |
| Interlineado | 1.5 |
| Alineación cuerpo | justificado |
| Numeración de secciones | romanos en negrita, seguidos de título en mayúsculas |

Definidos como constantes en `src/lib/docx/styles.ts`, usados por `docx` (`Document`, `Paragraph`, `TextRun` con esas propiedades).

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
- `sections.ts` expone una función por sección (`buildEncabezamiento`, `buildObjeto`, `buildHechos`, etc.), cada una recibiendo `DemandaOutput` y devolviendo `Paragraph[]`.
- `templates.ts` centraliza los strings fijos y las plantillas de los párrafos condicionales/dinámicos, para que no queden hardcodeados dentro de `sections.ts`.
- Ningún cálculo se hace en esta capa — todo lo numérico ya viene resuelto en `DemandaOutput.calculated` (ver `specs/calculations.md`).
