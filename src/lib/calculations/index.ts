// Las 15 funciones puras de cálculo previsional.
// Ver specs/calculations.md para las fórmulas y ejemplos numéricos (caso De Fazio).
//
// Todas las funciones son puras: mismo input -> mismo output, sin leer Date.now()
// (calcularEdadActual recibe la fecha "hoy" como parámetro para poder testearla).

import type { DemandaCalculated, DemandaFlags, DemandaInput } from "../types";

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// 1. Haber de caja total
export function calcularHaberDeCajaTotal(
  pbuCaja: number,
  pcInicial: number,
  papInicial: number
): number {
  return round2(pbuCaja + pcInicial + papInicial);
}

// 2. Haber reajustado
export function calcularHaberReajustado(
  pbuIsbic: number,
  pcRecalculada: number,
  papRecalculada: number
): number {
  return round2(pbuIsbic + pcRecalculada + papRecalculada);
}

// 3. Diferencia PBU
export function calcularDiferenciaPBU(pbuIsbic: number, pbuCaja: number): number {
  return round2(pbuIsbic - pbuCaja);
}

// 4. % confiscatoriedad PBU
export function calcularPorcentajeConfiscatoriedadPBU(
  diferenciaPBU: number,
  haberDeCajaTotal: number
): number {
  if (haberDeCajaTotal === 0) return 0;
  return round2((diferenciaPBU / haberDeCajaTotal) * 100);
}

// 5. Diferencia haber total
export function calcularDiferenciaHaberTotal(
  haberReajustado: number,
  haberDeCajaTotal: number
): number {
  return round2(haberReajustado - haberDeCajaTotal);
}

// 6. % confiscatoriedad total
export function calcularPorcentajeConfiscatoriedadTotal(
  diferenciaHaberTotal: number,
  haberReajustado: number
): number {
  if (haberReajustado === 0) return 0;
  return round2((diferenciaHaberTotal / haberReajustado) * 100);
}

// 7. Excedente de años
export function calcularExcedenteAnos(totalAnosAportados: number): number {
  return totalAnosAportados - 30;
}

// 8. % plus por excedente
export function calcularPorcentajePlusExcedente(excedenteAnos: number): number {
  return round2(excedenteAnos * 1);
}

// 9. Diferencia autónomos (solo aplica si esAutonomo = true)
export function calcularDiferenciaAutonomos(
  promedioRecalcAutonomo: number | undefined,
  promedioAnses: number | undefined
): number | undefined {
  if (promedioRecalcAutonomo === undefined || promedioAnses === undefined) return undefined;
  return round2(promedioRecalcAutonomo - promedioAnses);
}

// 10. Edad actual (recibe "hoy" inyectado para ser testeable)
export function calcularEdadActual(fechaNacimiento: string, hoy: Date): number {
  const nacimiento = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const noCumplioAnoTodavia =
    hoy.getMonth() < nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate());
  if (noCumplioAnoTodavia) edad -= 1;
  return edad;
}

// 11. % incremento movilidad 2020
export function calcularPorcentajeIncrementoMovilidad2020(
  haberDic2020: number,
  haberFeb2020: number
): number {
  if (haberFeb2020 === 0) return 0;
  return round2(((haberDic2020 - haberFeb2020) / haberFeb2020) * 100);
}

// 12. Diferencia movilidad 2020
export function calcularDiferenciaMovilidad2020(
  haberLey27426: number,
  haberDic2020: number
): number {
  return round2(haberLey27426 - haberDic2020);
}

// 13. % quita movilidad
export function calcularPorcentajeQuitaMovilidad(
  diferenciaMovilidad2020: number,
  haberLey27426: number
): number {
  if (haberLey27426 === 0) return 0;
  return round2((diferenciaMovilidad2020 / haberLey27426) * 100);
}

// 14. Diferencia movilidad ley 27.609 (solo aplica si flags.ley27609 = true)
export function calcularDiferenciaMovilidadLey27609(
  haberLey27609: number | undefined,
  haberActual: number | undefined
): number | undefined {
  if (haberLey27609 === undefined || haberActual === undefined) return undefined;
  return round2(haberLey27609 - haberActual);
}

// 15. Diferencia final confiscatoria + % confiscatoriedad final
export function calcularDiferenciaFinalConfiscatoria(
  haberReajustado: number,
  haberActual: number
): number {
  return round2(haberReajustado - haberActual);
}

export function calcularPorcentajeConfiscatoriedadFinal(
  diferenciaFinalConfiscatoria: number,
  haberReajustado: number
): number {
  if (haberReajustado === 0) return 0;
  return round2((diferenciaFinalConfiscatoria / haberReajustado) * 100);
}

// --- Orquestador: corre los 15 cálculos sobre un DemandaInput + DemandaFlags ---

export function calcularDemanda(
  input: DemandaInput,
  flags: DemandaFlags,
  hoy: Date = new Date()
): DemandaCalculated {
  const haberDeCajaTotal = calcularHaberDeCajaTotal(input.pbuCaja, input.pcInicial, input.papInicial);
  const haberReajustado = calcularHaberReajustado(
    input.pbuIsbic,
    input.pcRecalculada,
    input.papRecalculada
  );
  const diferenciaPBU = calcularDiferenciaPBU(input.pbuIsbic, input.pbuCaja);
  const porcentajeConfiscatoriedadPBU = calcularPorcentajeConfiscatoriedadPBU(
    diferenciaPBU,
    haberDeCajaTotal
  );
  const diferenciaHaberTotal = calcularDiferenciaHaberTotal(haberReajustado, haberDeCajaTotal);
  const porcentajeConfiscatoriedadTotal = calcularPorcentajeConfiscatoriedadTotal(
    diferenciaHaberTotal,
    haberReajustado
  );
  const excedenteAnos = calcularExcedenteAnos(input.totalAnosAportados);
  const porcentajePlusExcedente = calcularPorcentajePlusExcedente(excedenteAnos);
  const diferenciaAutonomos = flags.esAutonomo
    ? calcularDiferenciaAutonomos(input.promedioRecalcAutonomo, input.promedioAnses)
    : undefined;
  const edadActual = calcularEdadActual(input.fechaNacimiento, hoy);
  const porcentajeIncrementoMovilidad2020 = calcularPorcentajeIncrementoMovilidad2020(
    input.haberDic2020,
    input.haberFeb2020
  );
  const diferenciaMovilidad2020 = calcularDiferenciaMovilidad2020(
    input.haberLey27426,
    input.haberDic2020
  );
  const porcentajeQuitaMovilidad = calcularPorcentajeQuitaMovilidad(
    diferenciaMovilidad2020,
    input.haberLey27426
  );
  const diferenciaMovilidadLey27609 = flags.ley27609
    ? calcularDiferenciaMovilidadLey27609(input.haberLey27609, input.haberActual)
    : undefined;
  const diferenciaFinalConfiscatoria = calcularDiferenciaFinalConfiscatoria(
    haberReajustado,
    input.haberActual
  );
  const porcentajeConfiscatoriedadFinal = calcularPorcentajeConfiscatoriedadFinal(
    diferenciaFinalConfiscatoria,
    haberReajustado
  );

  return {
    haberDeCajaTotal,
    haberReajustado,
    diferenciaPBU,
    porcentajeConfiscatoriedadPBU,
    diferenciaHaberTotal,
    porcentajeConfiscatoriedadTotal,
    excedenteAnos,
    porcentajePlusExcedente,
    diferenciaAutonomos,
    edadActual,
    porcentajeIncrementoMovilidad2020,
    diferenciaMovilidad2020,
    porcentajeQuitaMovilidad,
    diferenciaMovilidadLey27609,
    diferenciaFinalConfiscatoria,
    porcentajeConfiscatoriedadFinal,
  };
}
