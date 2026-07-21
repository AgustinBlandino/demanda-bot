"use client";

// Formulario multi-step (entry point). Ver specs/form-flow.md para los 11 pasos.
// El botón "Generar demanda" del paso 11 valida el conjunto completo con Zod pero
// todavía no dispara la llamada a POST /api/demandas/generate (eso es integración,
// ver tasks/005-integration.md).

import { useState } from "react";
import { FormStep } from "../components/FormStep";
import { FormField, type FormFieldOption, type FormFieldType } from "../components/FormField";
import { useFormState } from "../hooks/useFormState";
import type { DemandaFlags, DemandaFormData, DemandaInput } from "../lib/types";
import { demandaSchema, stepSchemas } from "../lib/validations";

interface FieldConfig {
  name: keyof DemandaFormData;
  label: string;
  type: FormFieldType;
  required?: boolean;
  options?: FormFieldOption[];
  helpText?: string;
  visibleIf?: (data: DemandaFormData) => boolean;
}

interface StepConfig {
  title: string;
  fields: FieldConfig[];
}

const GENERO_OPTIONS: FormFieldOption[] = [
  { value: "masculino", label: "Sr. (masculino)" },
  { value: "femenino", label: "Sra. (femenino)" },
];

const GENERO_ABOGADO_OPTIONS: FormFieldOption[] = [
  { value: "masculino", label: "Letrado apoderado (masculino)" },
  { value: "femenino", label: "Letrada apoderada (femenino)" },
];

const ESTADO_CIVIL_OPTIONS: FormFieldOption[] = [
  { value: "soltero", label: "Soltero/a" },
  { value: "casado", label: "Casado/a" },
  { value: "divorciado", label: "Divorciado/a" },
  { value: "viudo", label: "Viudo/a" },
];

const TIPO_SERVICIOS_OPTIONS: FormFieldOption[] = [
  { value: "dependencia", label: "Dependencia" },
  { value: "autonomo", label: "Autónomo" },
  { value: "mixto", label: "Mixto" },
];

const MODELO_PBU_OPTIONS: FormFieldOption[] = [
  { value: "isbic_badaro", label: "ISBIC + Badaro" },
  { value: "solo_isbic", label: "Solo ISBIC" },
  { value: "isbic_contra_caja", label: "ISBIC contra caja" },
];

const REPARACION_HISTORICA_OPTIONS: FormFieldOption[] = [
  { value: "si", label: "Sí, adhirió" },
  { value: "no", label: "No, rechazó la propuesta" },
  { value: "sin_propuesta", label: "Sin propuesta / no aplica" },
];

const esDependenciaOMixto = (d: DemandaFormData) =>
  d.tipoServicios === "dependencia" || d.tipoServicios === "mixto";
const esAutonomoOMixto = (d: DemandaFormData) =>
  d.tipoServicios === "autonomo" || d.tipoServicios === "mixto";

const STEP_CONFIGS: StepConfig[] = [
  {
    title: "Datos del abogado",
    fields: [
      { name: "nombreAbogado", label: "Nombre completo del abogado", type: "text", required: true },
      { name: "tomoAbogado", label: "Tomo (C.P.A.C.F.)", type: "text", required: true },
      { name: "folioAbogado", label: "Folio (C.P.A.C.F.)", type: "text", required: true },
      { name: "cuitAbogado", label: "CUIT", type: "text", required: true, helpText: "Formato: 20-12345678-3" },
      { name: "dniAbogado", label: "DNI", type: "text", required: true, helpText: "Sin puntos, 7 u 8 dígitos" },
      {
        name: "condicionIvaAbogado",
        label: "Condición frente al I.V.A.",
        type: "text",
        required: true,
        helpText: 'Por defecto: "I.V.A. Responsable Inscripta"',
      },
      { name: "generoAbogado", label: "Género", type: "radio", required: true, options: GENERO_ABOGADO_OPTIONS },
      { name: "domicilioEstudio", label: "Domicilio físico del estudio", type: "text", required: true },
    ],
  },
  {
    title: "Datos del actor (demandante)",
    fields: [
      { name: "nombreCompleto", label: "Nombre completo", type: "text", required: true },
      { name: "dni", label: "DNI", type: "text", required: true, helpText: "Sin puntos, 7 u 8 dígitos" },
      { name: "cuil", label: "CUIL", type: "text", required: true, helpText: 'Formato: 20-12345678-3' },
      { name: "genero", label: "Género", type: "radio", required: true, options: GENERO_OPTIONS },
      { name: "domicilio", label: "Domicilio real", type: "text", required: true },
      { name: "fechaNacimiento", label: "Fecha de nacimiento", type: "date", required: true },
      {
        name: "nacionalidadActor",
        label: "Nacionalidad",
        type: "text",
        required: true,
        helpText: "Ej: argentino / argentina",
      },
      {
        name: "estadoCivilActor",
        label: "Estado civil",
        type: "select",
        required: true,
        options: ESTADO_CIVIL_OPTIONS,
      },
    ],
  },
  {
    title: "Datos del beneficio (PRPA)",
    fields: [
      { name: "fechaAdquisicionDerecho", label: "Fecha de adquisición del derecho", type: "date", required: true },
      { name: "fechaAlta", label: "Fecha de alta", type: "date", required: true },
      { name: "numeroExpedienteJubilacion", label: "N° expediente jubilación", type: "text", required: true },
      { name: "numeroBeneficio", label: "N° beneficio", type: "text", required: true },
      { name: "numeroExpedienteReajuste", label: "N° expediente reajuste", type: "text" },
      {
        name: "numeroExpedienteReconocimientoServicios",
        label: "N° expediente reconocimiento de servicios",
        type: "text",
      },
    ],
  },
  {
    title: "Tipo de servicios y años aportados",
    fields: [
      { name: "tipoServicios", label: "Tipo de servicios", type: "select", required: true, options: TIPO_SERVICIOS_OPTIONS },
      {
        name: "anosDependencia",
        label: "Años en relación de dependencia",
        type: "number",
        visibleIf: esDependenciaOMixto,
      },
      {
        name: "mesesDependencia",
        label: "Meses en relación de dependencia",
        type: "number",
        visibleIf: esDependenciaOMixto,
      },
      {
        name: "anosAutonomoAntesJul94",
        label: "Años autónomo (antes de jul/94)",
        type: "number",
        visibleIf: esAutonomoOMixto,
      },
      {
        name: "mesesAutonomoAntesJul94",
        label: "Meses autónomo (antes de jul/94)",
        type: "number",
        visibleIf: esAutonomoOMixto,
      },
      {
        name: "anosAutonomoDespuesJul94",
        label: "Años autónomo (después de jul/94)",
        type: "number",
        visibleIf: esAutonomoOMixto,
      },
      {
        name: "mesesAutonomoDespuesJul94",
        label: "Meses autónomo (después de jul/94)",
        type: "number",
        visibleIf: esAutonomoOMixto,
      },
      {
        name: "totalAnosAportados",
        label: "Total de años aportados",
        type: "number",
        required: true,
        helpText: "Entre 30 y 50 años",
      },
    ],
  },
  {
    title: "Montos iniciales (del PRPA)",
    fields: [
      { name: "pbuCaja", label: "PBU caja", type: "number", required: true },
      { name: "pcInicial", label: "PC inicial", type: "number", required: true },
      { name: "papInicial", label: "PAP inicial", type: "number", required: true },
      {
        name: "promedioInicialDependencia",
        label: "Promedio inicial relación de dependencia",
        type: "number",
        visibleIf: esDependenciaOMixto,
      },
    ],
  },
  {
    title: "Montos recalculados (ISBIC / Badaro)",
    fields: [
      { name: "pbuIsbic", label: "PBU ISBIC", type: "number", required: true },
      { name: "pbuBadaro", label: "PBU Badaro", type: "number" },
      { name: "pcRecalculada", label: "PC recalculada", type: "number", required: true },
      { name: "papRecalculada", label: "PAP recalculada", type: "number", required: true },
      {
        name: "promedioRecalculadoAutonomo",
        label: "Promedio recalculado (autónomos)",
        type: "number",
        visibleIf: esAutonomoOMixto,
      },
    ],
  },
  {
    title: "Reclamo administrativo",
    fields: [
      { name: "fechaReclamo", label: "Fecha de reclamo", type: "date", required: true },
      { name: "numeroResolucionDenegatoria", label: "N° resolución denegatoria", type: "text" },
      { name: "fechaRegistro", label: "Fecha de registro", type: "date" },
      { name: "fechaEntregaEncasillero", label: "Fecha de entrega / encasillero", type: "date" },
    ],
  },
  {
    title: "Movilidad — haberes percibidos",
    fields: [
      { name: "haberFeb2020", label: "Haber feb/2020", type: "number", required: true },
      { name: "haberDic2020", label: "Haber dic/2020", type: "number", required: true },
      { name: "haberLey27426", label: "Haber que hubiera correspondido bajo ley 27.426", type: "number", required: true },
      { name: "haberDic2021", label: "Haber dic/2021", type: "number" },
      { name: "haberMar2024", label: "Haber mar/2024", type: "number" },
      { name: "haberJun2024", label: "Haber jun/2024", type: "number" },
      { name: "haberReajustadoDic2019", label: "Haber reajustado dic/2019", type: "number" },
      { name: "haberActual", label: "Haber actual", type: "number", required: true },
      {
        name: "haberLey27609",
        label: "Haber que hubiera correspondido bajo ley 27.609",
        type: "number",
        helpText: "Requerido si en el paso siguiente reclama por ley 27.609",
      },
    ],
  },
  {
    title: "Decisiones",
    fields: [
      { name: "reclamaPBU", label: "¿Reclama PBU?", type: "checkbox" },
      {
        name: "modeloPBU",
        label: "Modelo de reclamo de PBU",
        type: "select",
        options: MODELO_PBU_OPTIONS,
        visibleIf: (d) => d.reclamaPBU === true,
      },
      { name: "reclamaPCPAP", label: "¿Reclama PC/PAP?", type: "checkbox" },
      { name: "excedente30Anos", label: "¿Excedente de 30 años?", type: "checkbox" },
      { name: "movilidadBadaro", label: "¿Movilidad Badaro?", type: "checkbox" },
      { name: "movilidadSuspension2020", label: "¿Suspensión de movilidad 2020?", type: "checkbox" },
      { name: "ley27609", label: "¿Reclama ley 27.609?", type: "checkbox" },
      { name: "decreto27424", label: "¿Decreto 274/24?", type: "checkbox" },
      {
        name: "aceptoReparacionHistorica",
        label: "Reparación Histórica",
        type: "select",
        required: true,
        options: REPARACION_HISTORICA_OPTIONS,
      },
      { name: "topeArt9Ley24463", label: "¿Tope art. 9 ley 24.463?", type: "checkbox" },
      { name: "exencionGanancias", label: "¿Exención de ganancias?", type: "checkbox" },
      { name: "esAutonomo", label: "¿Es autónomo?", type: "checkbox" },
    ],
  },
  {
    title: "Servicios autónomos",
    fields: [
      {
        name: "periodosAutonomos",
        label: "Períodos y categorías",
        type: "textarea",
        helpText: 'Formato: 7/69 a 11/96 cat "A"',
      },
      { name: "promedioAnses", label: "Promedio ANSES", type: "number" },
      { name: "haberMinimoFechaAdquisicion", label: "Haber mínimo a fecha de adquisición", type: "number" },
      { name: "promedioRecalcAutonomo", label: "Promedio recalculado", type: "number" },
      { name: "coeficienteMinimos", label: "Coeficiente de mínimos", type: "number" },
    ],
  },
];

const FLAG_KEYS = new Set([
  "reclamaPBU",
  "modeloPBU",
  "reclamaPCPAP",
  "excedente30Anos",
  "movilidadBadaro",
  "movilidadSuspension2020",
  "ley27609",
  "decreto27424",
  "aceptoReparacionHistorica",
  "topeArt9Ley24463",
  "exencionGanancias",
  "esAutonomo",
]);

function splitFormData(data: DemandaFormData) {
  const input: Record<string, unknown> = {};
  const flags: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (FLAG_KEYS.has(key)) flags[key] = value;
    else input[key] = value;
  }
  return { input, flags };
}

const REVIEW_LABELS: Record<string, string> = Object.fromEntries(
  STEP_CONFIGS.flatMap((step) => step.fields.map((f) => [f.name, f.label]))
);

type GenerarStatus = "idle" | "invalid" | "loading" | "success" | "error";

// Datos de prueba para el botón "Generar Documento Prueba": un caso completo,
// ficticio, que satisface todas las validaciones (incluidas las condicionales
// de ley 27.609 y autónomos) para poder descargar un .docx sin cargar el
// formulario a mano. Ver specs/data-model.md para la forma de cada campo.
const MOCK_DEMANDA_INPUT: DemandaInput = {
  nombreAbogado: "María López (PRUEBA)",
  tomoAbogado: "120",
  folioAbogado: "45",
  cuitAbogado: "27-23456789-4",
  dniAbogado: "23456789",
  condicionIvaAbogado: "I.V.A. Responsable Inscripta",
  generoAbogado: "femenino",
  domicilioEstudio: "Av. Corrientes 1234, CABA",

  nombreCompleto: "Juan Pérez (DATOS DE PRUEBA)",
  dni: "12345678",
  cuil: "20-12345678-3",
  genero: "masculino",
  domicilio: "Calle Falsa 123, CABA",
  fechaNacimiento: "1955-05-15",
  nacionalidadActor: "argentino",
  estadoCivilActor: "casado",

  fechaAdquisicionDerecho: "2018-01-01",
  fechaAlta: "2018-02-01",
  numeroExpedienteJubilacion: "EXP-JUB-PRUEBA-001",
  numeroBeneficio: "BEN-PRUEBA-001",
  numeroExpedienteReajuste: "EXP-REAJ-PRUEBA-001",

  tipoServicios: "mixto",
  anosDependencia: 20,
  mesesDependencia: 0,
  anosAutonomoAntesJul94: 10,
  mesesAutonomoAntesJul94: 0,
  anosAutonomoDespuesJul94: 5,
  mesesAutonomoDespuesJul94: 0,
  totalAnosAportados: 35,

  pbuCaja: 2342.8,
  pcInicial: 9675.64,
  papInicial: 10737.97,
  promedioInicialDependencia: 3000,

  pbuIsbic: 7695.4,
  pcRecalculada: 11770.63,
  papRecalculada: 12506.24,
  promedioRecalculadoAutonomo: 2802.26,

  fechaReclamo: "2019-01-01",

  haberFeb2020: 64556.93,
  haberDic2020: 80903.5,
  haberLey27426: 91692.68,
  haberActual: 80903.5,
  haberLey27609: 95000,

  periodosAutonomos: '7/69 a 11/96 cat "A"',
  promedioAnses: 2547.9,
  haberMinimoFechaAdquisicion: 2000,
  promedioRecalcAutonomo: 2802.26,
  coeficienteMinimos: 1.1,
};

const MOCK_DEMANDA_FLAGS: DemandaFlags = {
  reclamaPBU: true,
  modeloPBU: "isbic_badaro",
  reclamaPCPAP: true,
  excedente30Anos: true,
  movilidadBadaro: true,
  movilidadSuspension2020: true,
  ley27609: true,
  decreto27424: true,
  aceptoReparacionHistorica: "no",
  topeArt9Ley24463: true,
  exencionGanancias: true,
  esAutonomo: true,
};

function sanitizeFilenamePart(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quita acentos
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function descargarDocxBase64(docxBase64: string, nombreArchivo: string) {
  const byteChars = atob(docxBase64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nombreArchivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function DemandaFormPage() {
  const form = useFormState();
  const [submitStatus, setSubmitStatus] = useState<GenerarStatus>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [testStatus, setTestStatus] = useState<GenerarStatus>("idle");
  const [testError, setTestError] = useState<string | null>(null);

  const isReviewStep = form.currentStep === form.totalSteps;
  const currentStepConfig = !isReviewStep ? STEP_CONFIGS[form.currentStep - 1] : undefined;

  function validateCurrentStep(): boolean {
    const schema = stepSchemas[form.currentStep - 1];
    const result = schema.safeParse(form.data);
    if (result.success) {
      form.clearErrors();
      return true;
    }
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path[issue.path.length - 1];
      if (typeof key === "string" && !(key in fieldErrors)) {
        fieldErrors[key] = issue.message;
      }
    }
    form.setErrors(fieldErrors);
    return false;
  }

  function handleNext() {
    if (validateCurrentStep()) {
      form.goNext();
    }
  }

  async function handleGenerar() {
    const { input, flags } = splitFormData(form.data);
    const result = demandaSchema.safeParse({ input, flags });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[issue.path.length - 1];
        if (typeof key === "string" && !(key in fieldErrors)) {
          fieldErrors[key] = issue.message;
        }
      }
      form.setErrors(fieldErrors);
      setSubmitStatus("invalid");
      return;
    }

    form.clearErrors();
    setSubmitStatus("loading");
    setSubmitError(null);

    try {
      const response = await fetch("/api/demandas/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demandaInput: input, demandaFlags: flags }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setSubmitStatus("error");
        setSubmitError(data.error ?? "No se pudo generar la demanda. Intentá de nuevo.");
        return;
      }

      const nombreActor = sanitizeFilenamePart((input as { nombreCompleto?: string }).nombreCompleto ?? "actor");
      const fecha = new Date().toISOString().slice(0, 10);
      descargarDocxBase64(data.docxBase64, `Demanda_${nombreActor}_${fecha}.docx`);
      setSubmitStatus("success");
    } catch {
      setSubmitStatus("error");
      setSubmitError("No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.");
    }
  }

  async function handleGenerarPrueba() {
    setTestStatus("loading");
    setTestError(null);

    try {
      const response = await fetch("/api/demandas/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demandaInput: MOCK_DEMANDA_INPUT, demandaFlags: MOCK_DEMANDA_FLAGS }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setTestStatus("error");
        setTestError(data.error ?? "No se pudo generar el documento de prueba.");
        return;
      }

      const fecha = new Date().toISOString().slice(0, 10);
      descargarDocxBase64(data.docxBase64, `Demanda_PRUEBA_${fecha}.docx`);
      setTestStatus("success");
    } catch {
      setTestStatus("error");
      setTestError("No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.");
    }
  }

  const testStatusMessage =
    testStatus === "error"
      ? (testError ?? "Ocurrió un error al generar el documento de prueba.")
      : testStatus === "success"
        ? "Documento de prueba descargado."
        : undefined;

  if (isReviewStep) {
    return (
      <main className="px-4">
        <FormStep
          title="Revisión y generación"
          stepNumber={form.currentStep}
          totalSteps={form.totalSteps}
          onBack={form.goBack}
          isFirst={form.isFirstStep}
          isLast
          onTestGenerate={handleGenerarPrueba}
          testGenerateLabel={testStatus === "loading" ? "Generando..." : "Generar Documento Prueba"}
          testGenerateDisabled={testStatus === "loading"}
          testStatusMessage={testStatusMessage}
          testStatusVariant={testStatus === "error" ? "error" : "success"}
        >
          <div className="mb-4 overflow-hidden rounded-md border border-gray-200">
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(form.data)
                  .filter(([, value]) => value !== undefined && value !== "")
                  .map(([key, value]) => (
                    <tr key={key} className="border-b border-gray-100 last:border-0">
                      <td className="w-1/2 bg-gray-50 px-3 py-2 font-medium text-gray-600">
                        {REVIEW_LABELS[key] ?? key}
                      </td>
                      <td className="px-3 py-2 text-gray-900">{String(value)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {submitStatus === "invalid" && (
            <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              Hay campos incompletos o inválidos. Revisá los pasos anteriores.
            </p>
          )}
          {submitStatus === "error" && (
            <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {submitError ?? "Ocurrió un error al generar la demanda."}
            </p>
          )}
          {submitStatus === "success" && (
            <p className="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
              Demanda generada. La descarga debería haber comenzado automáticamente.
            </p>
          )}

          <button
            type="button"
            onClick={handleGenerar}
            disabled={submitStatus === "loading"}
            className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitStatus === "loading" ? "Generando..." : "Generar demanda"}
          </button>
        </FormStep>
      </main>
    );
  }

  const fields = currentStepConfig?.fields.filter((f) => !f.visibleIf || f.visibleIf(form.data)) ?? [];

  return (
    <main className="px-4">
      <FormStep
        title={currentStepConfig?.title ?? ""}
        stepNumber={form.currentStep}
        totalSteps={form.totalSteps}
        onNext={handleNext}
        onBack={form.goBack}
        isFirst={form.isFirstStep}
        isLast={form.isLastStep}
        onTestGenerate={handleGenerarPrueba}
        testGenerateLabel={testStatus === "loading" ? "Generando..." : "Generar Documento Prueba"}
        testGenerateDisabled={testStatus === "loading"}
        testStatusMessage={testStatusMessage}
        testStatusVariant={testStatus === "error" ? "error" : "success"}
      >
        {fields.map((field) => (
          <FormField
            key={field.name}
            label={field.label}
            name={field.name}
            type={field.type}
            required={field.required}
            options={field.options}
            helpText={field.helpText}
            error={form.errors[field.name]}
            value={form.data[field.name] as string | number | boolean | undefined}
            onChange={(value) => form.updateField(field.name, value as never)}
          />
        ))}
      </FormStep>
    </main>
  );
}
