# Calculations

Las 15 funciones puras de cálculo previsional. Viven en `src/lib/calculations/index.ts`, una función por cálculo (o agrupadas donde comparten inputs), sin side effects, sin acceso a red/DB. Reciben campos de `DemandaInput` y devuelven los campos correspondientes de `DemandaCalculated` (ver `specs/data-model.md`).

Todos los ejemplos numéricos usan el caso De Fazio (ver `specs/overview.md`).

---

### 1. Haber de caja total

- **Inputs:** `pbuCaja`, `pcInicial`, `papInicial`
- **Output:** `haberDeCajaTotal`
- **Fórmula:** `pbuCaja + pcInicial + papInicial`
- **Ejemplo:** `2342.80 + 9675.64 + 10737.97 = 22756.41`

### 2. Haber reajustado

- **Inputs:** `pbuIsbic`, `pcRecalculada`, `papRecalculada`
- **Output:** `haberReajustado`
- **Fórmula:** `pbuIsbic + pcRecalculada + papRecalculada`
- **Ejemplo:** `7695.40 + 11770.63 + 12506.24 = 31972.27`

### 3. Diferencia PBU

- **Inputs:** `pbuIsbic`, `pbuCaja`
- **Output:** `diferenciaPBU`
- **Fórmula:** `pbuIsbic - pbuCaja`
- **Ejemplo:** `7695.40 - 2342.80 = 5352.60`

### 4. % confiscatoriedad PBU

- **Inputs:** `diferenciaPBU` (cálculo #3), `haberDeCajaTotal` (cálculo #1)
- **Output:** `porcentajeConfiscatoriedadPBU`
- **Fórmula:** `(diferenciaPBU / haberDeCajaTotal) * 100`
- **Ejemplo:** `(5352.60 / 22756.41) * 100 = 23.52%`

### 5. Diferencia haber total

- **Inputs:** `haberReajustado` (cálculo #2), `haberDeCajaTotal` (cálculo #1)
- **Output:** `diferenciaHaberTotal`
- **Fórmula:** `haberReajustado - haberDeCajaTotal`
- **Ejemplo:** `31972.27 - 22756.41 = 9215.86`

### 6. % confiscatoriedad total

- **Inputs:** `diferenciaHaberTotal` (cálculo #5), `haberReajustado` (cálculo #2)
- **Output:** `porcentajeConfiscatoriedadTotal`
- **Fórmula:** `(diferenciaHaberTotal / haberReajustado) * 100`
- **Ejemplo:** `(9215.86 / 31972.27) * 100 = 28.82%`

### 7. Excedente de años

- **Inputs:** `totalAnosAportados`
- **Output:** `excedenteAnos`
- **Fórmula:** `totalAnosAportados - 30`
- **Ejemplo:** `47 - 30 = 17 años`

### 8. % plus por excedente

- **Inputs:** `excedenteAnos` (cálculo #7)
- **Output:** `porcentajePlusExcedente`
- **Fórmula:** `excedenteAnos * 1%`
- **Ejemplo:** `17 * 1% = 17%`

### 9. Diferencia autónomos

- **Inputs:** `promedioRecalcAutonomo`, `promedioAnses`
- **Output:** `diferenciaAutonomos`
- **Fórmula:** `promedioRecalcAutonomo - promedioAnses`
- **Ejemplo:** `2802.26 - 2547.90 = 254.36`
- **Nota:** solo se calcula si `esAutonomo = true`; si no, queda `undefined`/no se computa.

### 10. Edad actual

- **Inputs:** `fechaNacimiento`, fecha actual (`hoy`)
- **Output:** `edadActual`
- **Fórmula:** `añosEntre(hoy, fechaNacimiento)` (diferencia de años calendario completos)
- **Ejemplo:** `2025 - 1952 = 73 años`

### 11. % incremento movilidad 2020

- **Inputs:** `haberDic2020`, `haberFeb2020`
- **Output:** `porcentajeIncrementoMovilidad2020`
- **Fórmula:** `((haberDic2020 - haberFeb2020) / haberFeb2020) * 100`
- **Ejemplo:** `((80903.50 - 64556.93) / 64556.93) * 100 = 25.32%`

### 12. Diferencia movilidad 2020

- **Inputs:** `haberLey27426`, `haberDic2020`
- **Output:** `diferenciaMovilidad2020`
- **Fórmula:** `haberLey27426 - haberDic2020`
- **Ejemplo:** `91692.68 - 80903.50 = 10789.18`
- **Nota:** compara el haber que hubiera correspondido bajo ley 27.426 contra el efectivamente percibido bajo los decretos de emergencia.

### 13. % quita movilidad

- **Inputs:** `diferenciaMovilidad2020` (cálculo #12), `haberLey27426`
- **Output:** `porcentajeQuitaMovilidad`
- **Fórmula:** `(diferenciaMovilidad2020 / haberLey27426) * 100`
- **Ejemplo:** `(10789.18 / 91692.68) * 100 = 11.77%` (11.7667...%, redondeado a 2 decimales)

### 14. Diferencia movilidad ley 27.609

- **Inputs:** haber calculado bajo ley 27.609 (campo a definir en input si se agrega ese monto), `haberActual`
- **Output:** `diferenciaMovilidadLey27609`
- **Fórmula:** `haberLey27609 - haberActual` (análoga a #12, pero con la ley 27.609 como referencia en lugar de la 27.426)
- **Ejemplo:** mismo tipo de cálculo que #12, sustituyendo la ley de referencia.

### 15. Diferencia final confiscatoria

- **Inputs:** `haberReajustado` (cálculo #2), `haberActual`
- **Outputs:** `diferenciaFinalConfiscatoria`, `porcentajeConfiscatoriedadFinal`
- **Fórmula:**
  - `diferenciaFinalConfiscatoria = haberReajustado - haberActual`
  - `porcentajeConfiscatoriedadFinal = (diferenciaFinalConfiscatoria / haberReajustado) * 100`
- **Ejemplo:** mismo patrón que los cálculos #5 y #6, pero comparando contra el haber actualmente percibido (`haberActual`) en lugar del haber de caja original.

---

## Notas de implementación

- Todas las funciones deben ser puras: mismo input → mismo output, sin leer `Date.now()` salvo el cálculo #10 (edad), que debe recibir la fecha "hoy" como parámetro inyectado (no leerla internamente) para que sea testeable.
- Redondeo: montos a 2 decimales, porcentajes a 2 decimales, salvo que el usuario indique otra precisión.
- Los cálculos que dependen de flags condicionales (#9 autónomos, #14 ley 27.609) deben devolver `undefined` o ser omitidos si el flag correspondiente (`esAutonomo`, `ley27609`) es `false`, en lugar de calcular con datos vacíos.
