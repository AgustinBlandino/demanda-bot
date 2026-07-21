import { describe, expect, it } from "vitest";
import {
  calcularDemanda,
  calcularDiferenciaAutonomos,
  calcularDiferenciaFinalConfiscatoria,
  calcularDiferenciaHaberTotal,
  calcularDiferenciaMovilidad2020,
  calcularDiferenciaMovilidadLey27609,
  calcularDiferenciaPBU,
  calcularEdadActual,
  calcularExcedenteAnos,
  calcularHaberDeCajaTotal,
  calcularHaberReajustado,
  calcularPorcentajeConfiscatoriedadFinal,
  calcularPorcentajeConfiscatoriedadPBU,
  calcularPorcentajeConfiscatoriedadTotal,
  calcularPorcentajeIncrementoMovilidad2020,
  calcularPorcentajePlusExcedente,
  calcularPorcentajeQuitaMovilidad,
} from "../index";
import type { DemandaFlags, DemandaInput } from "../../types";

// Caso De Fazio — ver specs/overview.md
const deFazioInput: DemandaInput = {
  nombreAbogado: "María López",
  tomoAbogado: "120",
  folioAbogado: "45",
  cuitAbogado: "27-23456789-4",
  dniAbogado: "23456789",
  condicionIvaAbogado: "I.V.A. Responsable Inscripta",
  generoAbogado: "femenino",
  domicilioEstudio: "Av. Corrientes 1234, CABA",

  nombreCompleto: "De Fazio",
  dni: "12345678",
  cuil: "20-12345678-3",
  genero: "masculino",
  domicilio: "Calle Falsa 123",
  fechaNacimiento: "1952-07-20",
  nacionalidadActor: "argentino",
  estadoCivilActor: "casado",

  fechaAdquisicionDerecho: "2020-01-01",
  fechaAlta: "2020-02-01",
  numeroExpedienteJubilacion: "EXP-1",
  numeroBeneficio: "BEN-1",

  tipoServicios: "dependencia",
  anosDependencia: 47,
  mesesDependencia: 0,
  totalAnosAportados: 47,

  pbuCaja: 2342.8,
  pcInicial: 9675.64,
  papInicial: 10737.97,

  pbuIsbic: 7695.4,
  pcRecalculada: 11770.63,
  papRecalculada: 12506.24,

  fechaReclamo: "2020-03-01",

  haberFeb2020: 64556.93,
  haberDic2020: 80903.5,
  haberLey27426: 91692.68,
  haberActual: 80903.5,
  haberLey27609: 95000,

  promedioRecalcAutonomo: 2802.26,
  promedioAnses: 2547.9,
};

const baseFlags: DemandaFlags = {
  reclamaPBU: true,
  modeloPBU: "isbic_badaro",
  reclamaPCPAP: true,
  excedente30Anos: true,
  movilidadBadaro: true,
  movilidadSuspension2020: true,
  ley27609: true,
  decreto27424: false,
  aceptoReparacionHistorica: "sin_propuesta",
  topeArt9Ley24463: false,
  exencionGanancias: false,
  esAutonomo: true,
};

describe("1. calcularHaberDeCajaTotal", () => {
  it("suma PBU + PC + PAP de caja", () => {
    expect(calcularHaberDeCajaTotal(2342.8, 9675.64, 10737.97)).toBe(22756.41);
  });

  it("con montos 0 da 0", () => {
    expect(calcularHaberDeCajaTotal(0, 0, 0)).toBe(0);
  });
});

describe("2. calcularHaberReajustado", () => {
  it("suma PBU + PC + PAP recalculados", () => {
    expect(calcularHaberReajustado(7695.4, 11770.63, 12506.24)).toBe(31972.27);
  });
});

describe("3. calcularDiferenciaPBU", () => {
  it("resta PBU caja de PBU ISBIC", () => {
    expect(calcularDiferenciaPBU(7695.4, 2342.8)).toBe(5352.6);
  });
});

describe("4. calcularPorcentajeConfiscatoriedadPBU", () => {
  it("calcula el % sobre el haber de caja", () => {
    expect(calcularPorcentajeConfiscatoriedadPBU(5352.6, 22756.41)).toBe(23.52);
  });

  it("no divide por cero", () => {
    expect(calcularPorcentajeConfiscatoriedadPBU(100, 0)).toBe(0);
  });
});

describe("5. calcularDiferenciaHaberTotal", () => {
  it("resta haber de caja del haber reajustado", () => {
    expect(calcularDiferenciaHaberTotal(31972.27, 22756.41)).toBe(9215.86);
  });
});

describe("6. calcularPorcentajeConfiscatoriedadTotal", () => {
  it("calcula el % sobre el haber reajustado", () => {
    expect(calcularPorcentajeConfiscatoriedadTotal(9215.86, 31972.27)).toBe(28.82);
  });
});

describe("7. calcularExcedenteAnos", () => {
  it("resta 30 al total de años aportados", () => {
    expect(calcularExcedenteAnos(47)).toBe(17);
  });

  it("con exactamente 30 años da 0 (sin excedente)", () => {
    expect(calcularExcedenteAnos(30)).toBe(0);
  });

  it("con años por debajo de 30 da un valor negativo (caso inválido de negocio, no debe explotar)", () => {
    expect(calcularExcedenteAnos(0)).toBe(-30);
  });
});

describe("8. calcularPorcentajePlusExcedente", () => {
  it("1% por cada año de excedente", () => {
    expect(calcularPorcentajePlusExcedente(17)).toBe(17);
  });

  it("sin excedente da 0%", () => {
    expect(calcularPorcentajePlusExcedente(0)).toBe(0);
  });
});

describe("9. calcularDiferenciaAutonomos", () => {
  it("resta el promedio ANSES del promedio recalculado", () => {
    expect(calcularDiferenciaAutonomos(2802.26, 2547.9)).toBe(254.36);
  });

  it("da undefined si falta alguno de los promedios (no aplica autónomo)", () => {
    expect(calcularDiferenciaAutonomos(undefined, 2547.9)).toBeUndefined();
    expect(calcularDiferenciaAutonomos(2802.26, undefined)).toBeUndefined();
  });
});

describe("10. calcularEdadActual", () => {
  it("calcula la edad con años calendario completos", () => {
    expect(calcularEdadActual("1952-07-20", new Date("2025-07-20"))).toBe(73);
  });

  it("no cumplió años todavía este año", () => {
    expect(calcularEdadActual("1952-07-20", new Date("2025-07-19"))).toBe(72);
  });

  it("fecha de nacimiento futura da edad negativa (edge case, no debe explotar)", () => {
    expect(calcularEdadActual("2030-01-01", new Date("2025-07-20"))).toBe(-5);
  });
});

describe("11. calcularPorcentajeIncrementoMovilidad2020", () => {
  it("calcula el % de incremento entre feb y dic 2020", () => {
    expect(calcularPorcentajeIncrementoMovilidad2020(80903.5, 64556.93)).toBe(25.32);
  });
});

describe("12. calcularDiferenciaMovilidad2020", () => {
  it("resta el haber dic 2020 del haber bajo ley 27.426", () => {
    expect(calcularDiferenciaMovilidad2020(91692.68, 80903.5)).toBe(10789.18);
  });
});

describe("13. calcularPorcentajeQuitaMovilidad", () => {
  it("calcula el % de quita sobre el haber ley 27.426", () => {
    // 10789.18 / 91692.68 * 100 = 11.7667...% -> redondea a 11.77
    expect(calcularPorcentajeQuitaMovilidad(10789.18, 91692.68)).toBe(11.77);
  });
});

describe("14. calcularDiferenciaMovilidadLey27609", () => {
  it("resta el haber actual del haber bajo ley 27.609", () => {
    expect(calcularDiferenciaMovilidadLey27609(95000, 80903.5)).toBe(14096.5);
  });

  it("da undefined si no hay haber ley 27.609 (flag ley27609 = false)", () => {
    expect(calcularDiferenciaMovilidadLey27609(undefined, 80903.5)).toBeUndefined();
  });
});

describe("15. calcularDiferenciaFinalConfiscatoria / calcularPorcentajeConfiscatoriedadFinal", () => {
  it("compara el haber reajustado contra el haber actual percibido", () => {
    const diferencia = calcularDiferenciaFinalConfiscatoria(31972.27, 22756.41);
    expect(diferencia).toBe(9215.86);
    expect(calcularPorcentajeConfiscatoriedadFinal(diferencia, 31972.27)).toBe(28.82);
  });
});

describe("calcularDemanda (orquestador, caso De Fazio completo)", () => {
  it("produce los 15 cálculos consistentes con el input", () => {
    const resultado = calcularDemanda(deFazioInput, baseFlags, new Date("2025-07-20"));

    expect(resultado.haberDeCajaTotal).toBe(22756.41);
    expect(resultado.haberReajustado).toBe(31972.27);
    expect(resultado.diferenciaPBU).toBe(5352.6);
    expect(resultado.porcentajeConfiscatoriedadPBU).toBe(23.52);
    expect(resultado.diferenciaHaberTotal).toBe(9215.86);
    expect(resultado.porcentajeConfiscatoriedadTotal).toBe(28.82);
    expect(resultado.excedenteAnos).toBe(17);
    expect(resultado.porcentajePlusExcedente).toBe(17);
    expect(resultado.diferenciaAutonomos).toBe(254.36);
    expect(resultado.edadActual).toBe(73);
    expect(resultado.porcentajeIncrementoMovilidad2020).toBe(25.32);
    expect(resultado.diferenciaMovilidad2020).toBe(10789.18);
    expect(resultado.porcentajeQuitaMovilidad).toBe(11.77);
    expect(resultado.diferenciaMovilidadLey27609).toBe(14096.5);
    // haberReajustado (31972.27) - haberActual (80903.5), datos de fixture ilustrativos
    expect(resultado.diferenciaFinalConfiscatoria).toBeCloseTo(-48931.23, 2);
  });

  it("omite diferenciaAutonomos y diferenciaMovilidadLey27609 si los flags están apagados", () => {
    const resultado = calcularDemanda(
      deFazioInput,
      { ...baseFlags, esAutonomo: false, ley27609: false },
      new Date("2025-07-20")
    );

    expect(resultado.diferenciaAutonomos).toBeUndefined();
    expect(resultado.diferenciaMovilidadLey27609).toBeUndefined();
  });
});
