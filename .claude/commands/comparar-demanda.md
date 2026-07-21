---
description: Compara la última demanda generada contra DEMANDA_MODELO.docx y corrige texto/estilo en src/lib/docx/
---

Vas a comparar la última demanda generada por el sistema (el `.docx` que
esté en `comparacion-demandas/`, sin importar su nombre) contra
`DEMANDA_MODELO.docx` (raíz del repo — fuente de verdad de formato, estilo y
texto constante, ver `CLAUDE.md`), y vas a corregir en el código lo que
difiera indebidamente.

## 0. Chequeo previo

Buscá el archivo `.docx` dentro de `comparacion-demandas/` (ignorá
`README.md`). Si no hay ninguno, avisá al usuario que tiene que generar una
demanda y copiarla ahí, y parate — no sigas con los pasos siguientes. Si hay
más de uno, preguntale al usuario cuál es la última antes de seguir. No
renombres ni muevas el archivo — usalo con el nombre que ya tiene.

## 1. Extraer estructura de ambos documentos

Corré, sin pedir permiso (son solo lectura vía `node`, sin tocar nada):

```
node scripts/extract-docx-structure.mjs DEMANDA_MODELO.docx
node scripts/extract-docx-structure.mjs "comparacion-demandas/<archivo>.docx"
```

Cada uno imprime: tamaño/márgenes de página, y por cada párrafo — el estilo
(`pStyle`), alineación, indentación, si tiene numeración de Word, y el
formato de texto **ya resuelto** (negrita/cursiva/subrayado/tamaño, heredando
de `styles.xml` cuando corresponda — no te fijes solo en el run individual,
el script ya resolvió la herencia).

`DEMANDA_MODELO.docx` va a tener muchísimos más párrafos que la demanda generada:
es una demanda real con alegatos jurídicos extensos y específicos de un caso
puntual (jurisprudencia citada in extenso, argumentos de ese expediente). El
sistema es un MVP que genera una versión más breve y templada — **no** hay
que traer esos alegatos específicos del caso al código. Ver
`specs/business-rules.md` y `specs/docx-generator.md` para qué es FIJO
(texto idéntico siempre), qué es CONDICIONAL (aparece según flags) y qué es
DINÁMICO (interpolado desde el formulario).

## 2. Leer el contexto de negocio y el código actual

Leé `specs/business-rules.md`, `specs/docx-generator.md`, y los archivos
`src/lib/docx/sections.ts`, `src/lib/docx/templates.ts`, `src/lib/docx/styles.ts`.

## 3. Comparar sección por sección (no párrafo-por-índice)

Los documentos no se alinean por número de párrafo — alineá por **contenido**:
encontrá en el modelo el heading o pasaje que corresponde conceptualmente a
cada sección de la demanda generada (Encabezamiento, Personería, Objeto, Exención,
Reparación Histórica, Hechos, Cálculos, Costas, Derecho, Caso Federal,
Petitorio — ver el orden en `specs/docx-generator.md`).

Para cada sección que exista en ambos, revisá:

- **Texto constante/boilerplate**: ¿el texto fijo de la demanda generada coincide
  palabra por palabra con el del modelo (incluyendo puntuación final, p.ej.
  el uso de ".-" en vez de "." que es una convención real del documento)?
  Si difiere y es texto que debería ser idéntico en todas las demandas
  (FIJO según business-rules.md), corregilo en `templates.ts`.
- **Estilo**: negrita, cursiva, subrayado, tamaño, alineación, sangría —
  ¿coincide el patrón del modelo? Prestá atención a que en el modelo muchas
  veces el estilo real viene de heredar un `pStyle` (el script ya lo
  resuelve), no asumas que un run "sin negrita explícita" no es negrita.
- **Orden**: ¿los ítems condicionales (ej. pedidos del Petitorio que dependen
  de flags) aparecen en la posición relativa correcta respecto de los fijos,
  igual que en el modelo?

No repliques artefactos claramente accidentales del documento original
(sangrías con espacios tipeados en vez de indent real, negritas sueltas en
comas o espacios individuales, inconsistencias de espaciado entre "X.-TITULO"
y "X.- TITULO", errores gramaticales de concordancia de género en el texto
del caso real, etc.) — la spec `docx-generator.md` ya documenta explícitamente
dónde el diseño se aparta a propósito del original (sangría real vs espacios
tipeados). Si algo de la spec contradice lo que ves en el modelo, actualizá
también la spec (ver `CLAUDE.md`).

## 4. Aplicar los fixes

Editá `sections.ts` / `templates.ts` / `styles.ts` directamente. Si hace
falta una decisión de criterio no resuelta por la spec ni deducible del
modelo (p.ej. concordancia de género en un texto fijo, algo que en el modelo
solo se puede leer de una manera porque es un caso puntual), preguntale al
usuario en vez de asumir — no lo dejes pasar en silencio.

## 5. Verificar

Corré `npx tsc --noEmit` y `npx vitest run`. Si algo rompe, arreglalo antes
de dar por terminado (nunca dejes tests rotos ni el build roto).

## 6. Resumen

Cerrá con un resumen breve: qué cambió (texto y estilo, con el archivo/línea),
qué NO tocaste y por qué (si corresponde), y cualquier duda que le hayas
planteado al usuario.
