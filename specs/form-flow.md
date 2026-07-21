# Form Flow

El formulario multi-step vive en `src/app/page.tsx`, con estado manejado por `src/hooks/useFormState.ts` y UI compuesta con `src/components/FormStep.tsx` / `FormField.tsx`. Cada paso corresponde a un grupo de campos de `DemandaInput`/`DemandaFlags` (ver `specs/data-model.md`).

---

## PASO 1 — Datos del abogado

- Nombre completo, Tomo y Folio (C.P.A.C.F.)
- CUIT, DNI, condición frente al I.V.A. (texto libre, default sugerido "I.V.A. Responsable Inscripta")
- Género: radio (determina "letrado apoderado"/"letrada apoderada" en el texto generado)
- Domicilio físico del estudio (domicilio constituido a todo evento)
- **Validaciones:** DNI formato `\d{7,8}`, CUIT formato `\d{2}-\d{7,8}-\d{1}`
- El domicilio procesal electrónico (CUIT sin guiones) se calcula automáticamente, no se pide como campo aparte

## PASO 2 — Datos del actor (demandante)

- Nombre completo, DNI, CUIL
- Género: radio M/F (determina Sr./Sra., "el actor"/"la actora" en el texto generado)
- Domicilio real, fecha de nacimiento
- Nacionalidad (texto libre), estado civil (select, con concordancia de género automática al generar el texto)
- **Validaciones:** DNI formato `\d{7,8}`, CUIL formato `\d{2}-\d{7,8}-\d{1}`, fecha de nacimiento válida y pasada

## PASO 3 — Datos del beneficio (PRPA)

- Fecha de adquisición del derecho, fecha de alta
- N° expediente jubilación, N° beneficio
- N° expediente reajuste, N° expediente reconocimiento de servicios
- **Validaciones:** fechas válidas, fecha de alta ≥ fecha de adquisición, formato de expedientes

## PASO 4 — Tipo de servicios y años aportados

- Select: Dependencia / Autónomo / Mixto
- Si Dependencia: años y meses
- Si Autónomo: años/meses antes de jul/94, años/meses después de jul/94
- Si Mixto: ambos desglosados + total
- **Validaciones:** años totales entre 30 y 50 inclusive

## PASO 5 — Montos iniciales (del PRPA)

- PBU caja, PC inicial, PAP inicial
- Promedio inicial relación de dependencia (si aplica)
- **Validaciones:** montos positivos, hasta 2 decimales

## PASO 6 — Montos recalculados (de bluecorp)

- PBU ISBIC, PBU Badaro, PC recalculada, PAP recalculada
- Promedio recalculado (autónomos, si aplica)
- **Validaciones:** mismas que paso 5

## PASO 7 — Reclamo administrativo

- Fecha de reclamo, N° resolución denegatoria
- Fecha de registro, fecha de entrega/encasillero
- **Validaciones:** fechas posteriores a la fecha de adquisición del derecho

## PASO 8 — Movilidad: haberes percibidos

- Haber feb/2020, haber dic/2020, haber que hubiera correspondido bajo ley 27.426
- Haber dic/2021, mar/2024, jun/2024
- Haber reajustado anterior (dic/2019), haber actual
- **Validaciones:** montos generalmente crecientes en el tiempo (advertencia, no bloqueo, si no lo son)

## PASO 9 — Decisiones / Flags

- ¿Reclama PBU? (sí/no + si sí, modelo: ISBIC+Badaro / solo ISBIC / ISBIC contra caja)
- ¿Reclama PC/PAP? (sí/no)
- ¿Excedente de 30 años? (sí/no)
- ¿Movilidad Badaro? ¿Suspensión 2020? ¿Ley 27.609? ¿Decreto 274/24?
- ¿Aceptó Reparación Histórica? (sí/no/sin propuesta)
- ¿Tope art. 9 ley 24.463?
- ¿Exención de ganancias?
- ¿Es autónomo? (habilita el paso 10)

## PASO 10 — Servicios autónomos (condicional, solo si `esAutonomo = true`)

- Períodos y categorías, texto libre (formato esperado: `7/69 a 11/96 cat "A"`)
- Promedio ANSES, haber mínimo a fecha de adquisición
- Promedio recalculado, coeficiente de mínimos
- **Validaciones:** parseo básico de formato del texto libre (no bloqueante — advertencia si no matchea el patrón esperado)

## PASO 11 — Review y generar

- Resumen de todos los datos cargados (tabla de 2 columnas: campo / valor)
- Botón "Generar demanda"
- **Validaciones finales:** re-corre el schema Zod completo sobre `DemandaInput` + `DemandaFlags`; si falla, vuelve al paso correspondiente marcando el error

---

## Notas de implementación

- El estado del formulario completo vive en un único objeto (`DemandaInput & DemandaFlags` parcial mientras se completa), manejado por `useFormState`.
- Cada paso valida solo sus propios campos al avanzar (Zod `.pick()` o schemas parciales por paso); la validación completa se re-ejecuta recién en el paso 11.
- El paso 10 solo se muestra en el flujo si `flags.esAutonomo === true`; si no, se salta directo del paso 9 al 11.
- Al confirmar en el paso 11, el formulario arma el body y llama a `POST /api/demandas/generate` (ver `specs/api-endpoints.md`), y dispara la descarga del `.docx` recibido.
