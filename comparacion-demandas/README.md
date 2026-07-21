# Comparación de demandas generadas contra el modelo

Esta carpeta es el espacio de trabajo para `/comparar-demanda`.

## Cómo usarla

1. Generá una demanda con el sistema (formulario → descarga, o el test de
   evidencia en `src/lib/docx/__tests__/generator.test.ts`).
2. Copiá ese `.docx` acá adentro (pisando el anterior si corresponde). No
   hace falta un nombre específico — el comando toma el `.docx` que
   encuentre en esta carpeta.
3. Corré `/comparar-demanda` en Claude Code.

Si hay más de un `.docx` acá adentro, el comando te va a preguntar cuál usar.

El modelo base (`DEMANDA_MODELO.docx`, en la raíz del repo) es la fuente de
verdad — no hace falta copiarla acá, el comando ya lo referencia directamente.
Ver `CLAUDE.md` para la regla completa.

Los `.docx` de esta carpeta no se versionan (están en `.gitignore`): son
archivos de trabajo que cambian en cada iteración, no artefactos del proyecto.
