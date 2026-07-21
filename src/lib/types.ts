// Ver specs/data-model.md para la definición y validación de cada campo.

export type Genero = "masculino" | "femenino";
export type TipoServicios = "dependencia" | "autonomo" | "mixto";
export type ModeloPBU = "isbic_badaro" | "solo_isbic" | "isbic_contra_caja";
export type AceptoReparacionHistorica = "si" | "no" | "sin_propuesta";
export type EstadoCivil = "soltero" | "casado" | "divorciado" | "viudo";

export interface DemandaInput {
  // Datos del abogado — paso 1
  nombreAbogado: string;
  tomoAbogado: string;
  folioAbogado: string;
  cuitAbogado: string; // formato XX-XXXXXXXX-X
  dniAbogado: string;
  condicionIvaAbogado: string;
  generoAbogado: Genero;
  domicilioEstudio: string;

  // Datos personales (actor) — paso 2
  nombreCompleto: string;
  dni: string;
  cuil: string;
  genero: Genero;
  domicilio: string;
  fechaNacimiento: string; // ISO date
  nacionalidadActor: string;
  estadoCivilActor: EstadoCivil;

  // Datos del beneficio (PRPA) — paso 3
  fechaAdquisicionDerecho: string; // ISO date
  fechaAlta: string; // ISO date
  numeroExpedienteJubilacion: string;
  numeroBeneficio: string;
  numeroExpedienteReajuste?: string;
  numeroExpedienteReconocimientoServicios?: string;

  // Servicios y años aportados — paso 4
  tipoServicios: TipoServicios;
  anosDependencia?: number;
  mesesDependencia?: number;
  anosAutonomoAntesJul94?: number;
  mesesAutonomoAntesJul94?: number;
  anosAutonomoDespuesJul94?: number;
  mesesAutonomoDespuesJul94?: number;
  totalAnosAportados: number;

  // Montos iniciales (PRPA) — paso 5
  pbuCaja: number;
  pcInicial: number;
  papInicial: number;
  promedioInicialDependencia?: number;

  // Montos recalculados (ISBIC / Badaro) — paso 6
  pbuIsbic: number;
  pbuBadaro?: number;
  pcRecalculada: number;
  papRecalculada: number;
  promedioRecalculadoAutonomo?: number;

  // Reclamo administrativo — paso 7
  fechaReclamo: string; // ISO date
  numeroResolucionDenegatoria?: string;
  fechaRegistro?: string; // ISO date
  fechaEntregaEncasillero?: string; // ISO date

  // Movilidad — haberes percibidos — paso 8
  haberFeb2020: number;
  haberDic2020: number;
  haberLey27426: number;
  haberDic2021?: number;
  haberMar2024?: number;
  haberJun2024?: number;
  haberReajustadoDic2019?: number;
  haberActual: number;
  haberLey27609?: number;

  // Servicios autónomos — paso 10 (si esAutonomo)
  periodosAutonomos?: string;
  promedioAnses?: number;
  haberMinimoFechaAdquisicion?: number;
  promedioRecalcAutonomo?: number;
  coeficienteMinimos?: number;
}

export interface DemandaFlags {
  reclamaPBU: boolean;
  modeloPBU?: ModeloPBU; // requerido si reclamaPBU = true
  reclamaPCPAP: boolean;
  excedente30Anos: boolean;
  movilidadBadaro: boolean;
  movilidadSuspension2020: boolean;
  ley27609: boolean;
  decreto27424: boolean;
  aceptoReparacionHistorica: AceptoReparacionHistorica;
  topeArt9Ley24463: boolean;
  exencionGanancias: boolean;
  esAutonomo: boolean;
}

export interface DemandaCalculated {
  haberDeCajaTotal: number;
  haberReajustado: number;
  diferenciaPBU: number;
  porcentajeConfiscatoriedadPBU: number;
  diferenciaHaberTotal: number;
  porcentajeConfiscatoriedadTotal: number;
  excedenteAnos: number;
  porcentajePlusExcedente: number;
  diferenciaAutonomos?: number; // solo si esAutonomo = true
  edadActual: number;
  porcentajeIncrementoMovilidad2020: number;
  diferenciaMovilidad2020: number;
  porcentajeQuitaMovilidad: number;
  diferenciaMovilidadLey27609?: number; // solo si ley27609 = true
  diferenciaFinalConfiscatoria: number;
  porcentajeConfiscatoriedadFinal: number;
}

export interface DemandaOutput {
  input: DemandaInput;
  flags: DemandaFlags;
  calculated: DemandaCalculated;
}

// Estado parcial del formulario mientras se completa paso a paso.
export type DemandaFormData = Partial<DemandaInput & DemandaFlags>;
