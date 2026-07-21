# demanda-bot

MVP SaaS para abogados previsionalistas: el abogado completa un formulario multi-step con los datos de un caso de reajuste de haberes, el sistema hace los cálculos previsionales y genera un documento Word (demanda judicial) listo para descargar. Sin login, sin base de datos, sin historial — cada generación es una operación stateless de formulario → cálculo → docx → descarga.

## Stack

- Next.js 15 (App Router)
- TypeScript
- TailwindCSS
- `docx` (generación de Word)
- Zod (validación de datos del formulario)

## Convenciones

- UI en español (labels, textos, mensajes de error visibles al usuario)
- Código en inglés (nombres de variables, funciones, tipos, comentarios)
- camelCase para variables y funciones; PascalCase para tipos y componentes
- Sin abstracción de "clientes": el abogado carga los datos directamente, no hay gestión de contactos

## Estructura de carpetas

```
src/
├── app/
│   ├── page.tsx                    # formulario multi-step (entry point)
│   ├── layout.tsx
│   └── api/demandas/generate/      # único endpoint: recibe input, devuelve docx
├── lib/
│   ├── docx/                       # generación del Word (secciones, templates, estilos)
│   ├── calculations/               # las 15 funciones de cálculo previsional (puras)
│   ├── types.ts                    # DemandaInput, DemandaFlags, DemandaCalculated, DemandaOutput
│   └── validations.ts              # Zod schemas
├── components/                     # FormStep, FormField y demás UI del formulario
└── hooks/                          # useFormState: manejo de estado multi-step

specs/                              # el dominio: qué es una demanda, qué reglas aplican, cómo se calcula
tasks/                              # qué hay que hacer, en orden
```

## Fuente de verdad del formato del documento

`DEMANDA_MODELO.docx` (raíz del proyecto, convertido desde `DEMANDA_MODELO.doc`) es una demanda real y es la fuente de verdad para TODO lo relacionado a formato, estilo y orden del Word generado: márgenes, tipografía, subrayados, negritas, mayúsculas, espaciado, orden de las secciones, encabezados, numeración, etc. Cualquier cambio en `src/lib/docx/` (sections.ts, templates.ts, estilos) debe verificarse contra este archivo, no inventarse ni asumirse. Si algo en `specs/docx-generator.md` contradice a `DEMANDA_MODELO.docx`, el archivo modelo gana — la spec debe actualizarse para reflejarlo, no al revés.

## Dónde buscar

- **`specs/overview.md`** — qué es el proyecto, glosario legal, alcance de la V1
- **`specs/data-model.md`** — los tipos de datos (DemandaInput, flags, cálculos, output)
- **`specs/business-rules.md`** — qué flags determinan qué secciones del documento
- **`specs/calculations.md`** — las 15 fórmulas previsionales con ejemplos numéricos
- **`specs/docx-generator.md`** — estructura y estilos del Word generado
- **`specs/form-flow.md`** — los pasos del formulario y sus validaciones
- **`specs/api-endpoints.md`** — el único endpoint (`POST /api/demandas/generate`)
- **`tasks/`** — unidades de trabajo concretas, en orden de ejecución

## Qué NO tiene este proyecto

Login/auth, Prisma/DB, historial de demandas generadas, multi-tenancy. Si una tarea propone alguna de estas cosas, es un error de alcance — este MVP es form → cálculo → docx → descarga, nada más.

## Workflow

1. Leer la spec relevante en `specs/` para entender el dominio
2. Leer la task correspondiente en `tasks/`
3. Ejecutar la implementación
4. El usuario revisa
5. Merge
