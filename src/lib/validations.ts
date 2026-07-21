// Zod schemas para DemandaInput y DemandaFlags.
// Ver specs/data-model.md para las reglas de cada campo y specs/form-flow.md para el mapeo por paso.
// Convención: cada paso valida solo sus propios campos al avanzar; las reglas que cruzan
// campos de distintos pasos (fechas relativas entre sí, requeridos condicionados por flags
// cargados en un paso posterior) se validan recién en el schema completo (paso 11).

import { z } from "zod";

// --- Primitivas reutilizables ---------------------------------------------

const dniSchema = z
  .string()
  .regex(/^\d{7,8}$/, "DNI inválido: debe tener 7 u 8 dígitos, sin puntos");

const cuilSchema = z
  .string()
  .regex(/^\d{2}-\d{7,8}-\d{1}$/, 'CUIL inválido: formato esperado "20-12345678-3"');

const fechaISOSchema = z
  .string()
  .refine((v) => !Number.isNaN(Date.parse(v)), "Fecha inválida");

const montoPositivoSchema = z.number().positive("El monto debe ser mayor a 0");
const montoPositivoOpcionalSchema = montoPositivoSchema.optional();

const mesesSchema = z.number().int().min(0).max(11);
const anosSchema = z.number().int().min(0);

// --- Paso 1: datos del abogado ----------------------------------------------

export const stepAbogadoSchema = z.object({
  nombreAbogado: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  tomoAbogado: z.string().min(1, "Requerido"),
  folioAbogado: z.string().min(1, "Requerido"),
  cuitAbogado: cuilSchema,
  dniAbogado: dniSchema,
  condicionIvaAbogado: z.string().min(1, "Requerido"),
  generoAbogado: z.enum(["masculino", "femenino"]),
  domicilioEstudio: z.string().min(1, "El domicilio del estudio es requerido"),
});

// --- Paso 2: datos personales del actor ------------------------------------

export const step1Schema = z.object({
  nombreCompleto: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  dni: dniSchema,
  cuil: cuilSchema,
  genero: z.enum(["masculino", "femenino"]),
  domicilio: z.string().min(1, "El domicilio es requerido"),
  fechaNacimiento: fechaISOSchema.refine(
    (v) => Date.parse(v) < Date.now(),
    "La fecha de nacimiento debe ser una fecha pasada"
  ),
  nacionalidadActor: z.string().min(1, "La nacionalidad es requerida"),
  estadoCivilActor: z.enum(["soltero", "casado", "divorciado", "viudo"]),
});

// --- Paso 3: datos del beneficio (PRPA) ------------------------------------

export const step2Schema = z
  .object({
    fechaAdquisicionDerecho: fechaISOSchema,
    fechaAlta: fechaISOSchema,
    numeroExpedienteJubilacion: z.string().min(1, "Requerido"),
    numeroBeneficio: z.string().min(1, "Requerido"),
    numeroExpedienteReajuste: z.string().optional(),
    numeroExpedienteReconocimientoServicios: z.string().optional(),
  })
  .refine((d) => Date.parse(d.fechaAlta) >= Date.parse(d.fechaAdquisicionDerecho), {
    message: "La fecha de alta debe ser posterior o igual a la fecha de adquisición del derecho",
    path: ["fechaAlta"],
  });

// --- Paso 4: tipo de servicios y años aportados ----------------------------

export const step3Schema = z
  .object({
    tipoServicios: z.enum(["dependencia", "autonomo", "mixto"]),
    anosDependencia: anosSchema.optional(),
    mesesDependencia: mesesSchema.optional(),
    anosAutonomoAntesJul94: anosSchema.optional(),
    mesesAutonomoAntesJul94: mesesSchema.optional(),
    anosAutonomoDespuesJul94: anosSchema.optional(),
    mesesAutonomoDespuesJul94: mesesSchema.optional(),
    totalAnosAportados: z
      .number()
      .min(30, "El total de años aportados debe ser al menos 30")
      .max(50, "El total de años aportados no puede superar 50"),
  })
  .superRefine((d, ctx) => {
    const necesitaDependencia = d.tipoServicios === "dependencia" || d.tipoServicios === "mixto";
    const necesitaAutonomo = d.tipoServicios === "autonomo" || d.tipoServicios === "mixto";

    if (necesitaDependencia && d.anosDependencia === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Requerido para servicios en relación de dependencia",
        path: ["anosDependencia"],
      });
    }
    if (necesitaAutonomo && d.anosAutonomoAntesJul94 === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Requerido para servicios autónomos",
        path: ["anosAutonomoAntesJul94"],
      });
    }
    if (necesitaAutonomo && d.anosAutonomoDespuesJul94 === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Requerido para servicios autónomos",
        path: ["anosAutonomoDespuesJul94"],
      });
    }
  });

// --- Paso 5: montos iniciales (PRPA) ---------------------------------------

export const step4Schema = z.object({
  pbuCaja: montoPositivoSchema,
  pcInicial: montoPositivoSchema,
  papInicial: montoPositivoSchema,
  promedioInicialDependencia: montoPositivoOpcionalSchema,
});

// --- Paso 6: montos recalculados (ISBIC / Badaro) --------------------------

export const step5Schema = z.object({
  pbuIsbic: montoPositivoSchema,
  pbuBadaro: montoPositivoOpcionalSchema,
  pcRecalculada: montoPositivoSchema,
  papRecalculada: montoPositivoSchema,
  promedioRecalculadoAutonomo: montoPositivoOpcionalSchema,
});

// --- Paso 7: reclamo administrativo -----------------------------------------

export const step6Schema = z.object({
  fechaReclamo: fechaISOSchema,
  numeroResolucionDenegatoria: z.string().optional(),
  fechaRegistro: fechaISOSchema.optional(),
  fechaEntregaEncasillero: fechaISOSchema.optional(),
});

// --- Paso 8: movilidad — haberes percibidos ---------------------------------

export const step7Schema = z.object({
  haberFeb2020: montoPositivoSchema,
  haberDic2020: montoPositivoSchema,
  haberLey27426: montoPositivoSchema,
  haberDic2021: montoPositivoOpcionalSchema,
  haberMar2024: montoPositivoOpcionalSchema,
  haberJun2024: montoPositivoOpcionalSchema,
  haberReajustadoDic2019: montoPositivoOpcionalSchema,
  haberActual: montoPositivoSchema,
  haberLey27609: montoPositivoOpcionalSchema,
});

// --- Paso 9: decisiones / flags ---------------------------------------------

export const step8Schema = z
  .object({
    reclamaPBU: z.boolean(),
    modeloPBU: z.enum(["isbic_badaro", "solo_isbic", "isbic_contra_caja"]).optional(),
    reclamaPCPAP: z.boolean(),
    excedente30Anos: z.boolean(),
    movilidadBadaro: z.boolean(),
    movilidadSuspension2020: z.boolean(),
    ley27609: z.boolean(),
    decreto27424: z.boolean(),
    aceptoReparacionHistorica: z.enum(["si", "no", "sin_propuesta"]),
    topeArt9Ley24463: z.boolean(),
    exencionGanancias: z.boolean(),
    esAutonomo: z.boolean(),
  })
  .superRefine((d, ctx) => {
    if (d.reclamaPBU && !d.modeloPBU) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debe elegir un modelo de reclamo de PBU",
        path: ["modeloPBU"],
      });
    }
  });

// --- Paso 10: servicios autónomos (condicional, solo si esAutonomo) --------

export const step9Schema = z.object({
  periodosAutonomos: z.string().optional(),
  promedioAnses: montoPositivoOpcionalSchema,
  haberMinimoFechaAdquisicion: montoPositivoOpcionalSchema,
  promedioRecalcAutonomo: montoPositivoOpcionalSchema,
  coeficienteMinimos: montoPositivoOpcionalSchema,
});

// El formato esperado de un período autónomo, ej: `7/69 a 11/96 cat "A"`.
// No bloqueante: se usa solo para mostrar una advertencia en el form, no para invalidar el paso.
export const periodoAutonomoPattern = /^\d{1,2}\/\d{2}\s+a\s+\d{1,2}\/\d{2}\s+cat\s+"[^"]+"$/i;

// --- DemandaInput completo (paso 11) ----------------------------------------

const demandaInputBaseSchema = stepAbogadoSchema
  .merge(step1Schema)
  .merge(step2Schema.innerType())
  .merge(step3Schema.innerType())
  .merge(step4Schema)
  .merge(step5Schema)
  .merge(step6Schema)
  .merge(step7Schema)
  .merge(step9Schema);

export const demandaInputSchema = demandaInputBaseSchema.superRefine((d, ctx) => {
  if (Date.parse(d.fechaAlta) < Date.parse(d.fechaAdquisicionDerecho)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "La fecha de alta debe ser posterior o igual a la fecha de adquisición del derecho",
      path: ["fechaAlta"],
    });
  }
  if (Date.parse(d.fechaReclamo) < Date.parse(d.fechaAdquisicionDerecho)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "La fecha de reclamo debe ser posterior o igual a la fecha de adquisición del derecho",
      path: ["fechaReclamo"],
    });
  }

  const necesitaDependencia = d.tipoServicios === "dependencia" || d.tipoServicios === "mixto";
  const necesitaAutonomo = d.tipoServicios === "autonomo" || d.tipoServicios === "mixto";
  if (necesitaDependencia && d.anosDependencia === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Requerido para servicios en relación de dependencia",
      path: ["anosDependencia"],
    });
  }
  if (necesitaAutonomo && d.anosAutonomoAntesJul94 === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Requerido para servicios autónomos",
      path: ["anosAutonomoAntesJul94"],
    });
  }
});

// --- DemandaFlags completo ----------------------------------------------------

export const demandaFlagsSchema = step8Schema;

// --- Schema global (input + flags), con reglas cruzadas entre ambos --------

export const demandaSchema = z
  .object({
    input: demandaInputBaseSchema,
    flags: demandaFlagsSchema,
  })
  .superRefine((d, ctx) => {
    if (d.flags.ley27609 && d.input.haberLey27609 === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Requerido cuando se reclama bajo ley 27.609",
        path: ["input", "haberLey27609"],
      });
    }
    if (d.flags.esAutonomo) {
      if (d.input.promedioAnses === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Requerido para servicios autónomos",
          path: ["input", "promedioAnses"],
        });
      }
      if (d.input.promedioRecalcAutonomo === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Requerido para servicios autónomos",
          path: ["input", "promedioRecalcAutonomo"],
        });
      }
    }
  });

// Los "11 schemas, uno por paso" del formulario (paso 1 = datos del abogado,
// paso 2 = datos del actor, ... paso 11 = review). El paso 11 (review) no
// agrega campos nuevos: revalida el conjunto completo antes de generar la demanda.
export const stepSchemas = [
  stepAbogadoSchema,
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  step5Schema,
  step6Schema,
  step7Schema,
  step8Schema,
  step9Schema,
  demandaSchema,
] as const;
