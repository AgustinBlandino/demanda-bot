# Overview

## Qué es

MVP de un generador de demandas judiciales para abogados previsionalistas (especializados en derecho de la seguridad social, litigios contra ANSES). El abogado carga los datos de un caso en un formulario y el sistema produce un documento Word con el texto de la demanda listo para presentar, con los cálculos previsionales ya resueltos e insertados en el texto.

## Flujo

1. El abogado completa un formulario multi-step con los datos del actor (demandante), del beneficio previsional, de los montos (iniciales y recalculados) y de las decisiones sobre qué reclamar.
2. El sistema valida los datos (Zod) y ejecuta los cálculos previsionales sobre ellos.
3. El sistema arma el documento Word combinando texto fijo, texto condicional (según flags) y texto dinámico (variables reemplazadas: montos, nombres, porcentajes).
4. El abogado descarga el `.docx` generado.

No hay paso intermedio de guardado ni revisión server-side: todo ocurre en una request.

## Usuarios

Abogados previsionalistas. Cargan los datos ellos mismos, directamente sobre el caso — no existe la noción de "cliente" como entidad separada ni gestión de cartera de clientes. Cada uso del sistema es independiente del anterior.

## Glosario legal

- **PBU** — Prestación Básica Universal. Componente fijo del haber jubilatorio.
- **PC** — Prestación Compensatoria. Componente por aportes anteriores a jul/1994.
- **PAP** — Prestación Adicional por Permanencia. Componente por aportes posteriores a jul/1994.
- **PRPA** — expediente/resolución de otorgamiento del beneficio previsional (jubilación).
- **ISBIC** — Índice de Salarios Básicos de la Industria y la Construcción. Índice usado para recalcular remuneraciones y, por ende, la PBU y otros componentes, en reemplazo de índices que la jurisprudencia consideró insuficientes.
- **Badaro** — fallo "Badaro" de la CSJN (2006/2007), leading case sobre movilidad de haberes previsionales; se usa como fundamento para recalcular haberes con un índice más favorable al jubilado.
- **ANSES** — Administración Nacional de la Seguridad Social, organismo demandado.
- **Ley 24.241** — ley de Sistema Integrado de Jubilaciones y Pensiones (1993), marco general del sistema previsional.
- **Ley 24.463** — ley de Solidaridad Previsional (1995), regula movilidad y topes, entre otros aspectos discutidos en estos litigios.
- **Ley 27.426** — reforma previsional 2017, cambia la fórmula de movilidad.
- **Ley 27.609** — ley de movilidad previsional posterior, otro esquema de ajuste de haberes usado como comparación/reclamo.
- **Reparación Histórica** — programa de acuerdos extrajudiciales de ANSES para reajustar haberes sin litigio; relevante para saber si el actor ya adhirió o no.
- **Excedente de 30 años** — años de aportes por encima de los 30 mínimos requeridos, que generan un adicional porcentual sobre el haber.
- **Confiscatoriedad** — la diferencia porcentual entre el haber que debería percibirse y el efectivamente liquidado; fundamento constitucional (derecho de propiedad) para el reclamo.
- **Movilidad** — mecanismo de actualización periódica del haber jubilatorio; distintos regímenes (decretos de emergencia, ley 27.426, ley 27.609) producen resultados distintos, y las diferencias entre ellos son objeto de reclamo.
- **Servicios autónomos** — aportes realizados como trabajador autónomo (monotributista/autónomo puro), calculados con categoría y período, distinto del cálculo por relación de dependencia.

## Scope V1

Solo demandas de **reajuste de haberes** (recálculo del monto de una jubilación ya otorgada). No incluye otros tipos de demanda previsional (invalidez, pensión por fallecimiento, retroactivos puros, etc.) — eso queda para versiones futuras.

## No incluye (V1)

- Login / autenticación
- Historial de demandas generadas
- Multi-tenancy / gestión de estudios jurídicos
- Base de datos — no se persiste nada entre requests

## Caso de ejemplo: De Fazio

Usado como referencia para validar cálculos y texto en todas las specs. Números reales de un caso de reajuste:

- PBU caja: $2.342,80 · PC inicial: $9.675,64 · PAP inicial: $10.737,97 → haber de caja: $22.756,41
- PBU ISBIC: $7.695,40 · PC recalculada: $11.770,63 · PAP recalculada: $12.506,24 → haber reajustado: $31.972,27
- Diferencia PBU: $5.352,60 (23,52% de confiscatoriedad sobre PBU)
- Diferencia haber total: $9.215,86 (28,82% de confiscatoriedad total)
- Años aportados: 47 → excedente de 17 años sobre el mínimo de 30 → 17% de plus
- Haber feb/2020: $64.556,93 · haber dic/2020: $80.903,50 → 25,32% de incremento
- Haber con ley 27.426: $91.692,68 vs. haber con decretos: $80.903,50 → diferencia $10.789,18 (11,77% de quita)

Ver `specs/calculations.md` para el detalle completo de estas fórmulas.
