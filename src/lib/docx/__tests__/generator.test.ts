import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import JSZip from "jszip";
import { beforeAll, describe, expect, it } from "vitest";
import { calcularDemanda } from "../../calculations";
import type { DemandaFlags, DemandaInput, DemandaOutput } from "../../types";
import { generateDemandaDocxBuffer } from "../generator";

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

  nombreCompleto: "Juan De Fazio",
  dni: "12345678",
  cuil: "20-12345678-3",
  genero: "masculino",
  domicilio: "Calle Falsa 123, CABA",
  fechaNacimiento: "1952-07-20",
  nacionalidadActor: "argentino",
  estadoCivilActor: "casado",

  fechaAdquisicionDerecho: "2020-01-01",
  fechaAlta: "2020-02-01",
  numeroExpedienteJubilacion: "EXP-JUB-001",
  numeroBeneficio: "BEN-001",
  numeroExpedienteReajuste: "EXP-REAJ-001",

  tipoServicios: "dependencia",
  anosDependencia: 47,
  mesesDependencia: 0,
  totalAnosAportados: 47,

  pbuCaja: 2342.8,
  pcInicial: 9675.64,
  papInicial: 10737.97,
  promedioInicialDependencia: 3000,

  pbuIsbic: 7695.4,
  pcRecalculada: 11770.63,
  papRecalculada: 12506.24,

  fechaReclamo: "2020-03-01",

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

const flagsCompleto: DemandaFlags = {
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

const flagsMinimo: DemandaFlags = {
  reclamaPBU: false,
  reclamaPCPAP: false,
  excedente30Anos: false,
  movilidadBadaro: false,
  movilidadSuspension2020: false,
  ley27609: false,
  decreto27424: false,
  aceptoReparacionHistorica: "sin_propuesta",
  topeArt9Ley24463: false,
  exencionGanancias: false,
  esAutonomo: false,
};

async function buildOutput(flags: DemandaFlags): Promise<DemandaOutput> {
  return {
    input: deFazioInput,
    flags,
    calculated: calcularDemanda(deFazioInput, flags, new Date("2025-07-20")),
  };
}

async function extractDocumentXml(buffer: Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const documentXml = await zip.file("word/document.xml")?.async("string");
  if (!documentXml) throw new Error("word/document.xml no encontrado en el .docx generado");
  return documentXml;
}

describe("generateDemandaDocxBuffer", () => {
  it("produce un paquete OOXML (.docx) válido, abrible por Word", async () => {
    const output = await buildOutput(flagsCompleto);
    const buffer = await generateDemandaDocxBuffer(output);

    // Firma de archivo ZIP (todo .docx es un paquete ZIP/OOXML)
    expect(buffer.subarray(0, 2).toString("latin1")).toBe("PK");

    const zip = await JSZip.loadAsync(buffer);
    expect(zip.file("[Content_Types].xml")).not.toBeNull();
    expect(zip.file("word/document.xml")).not.toBeNull();
  });

  describe("con todos los flags activados", () => {
    let xml: string;

    beforeAll(async () => {
      const output = await buildOutput(flagsCompleto);
      const buffer = await generateDemandaDocxBuffer(output);
      xml = await extractDocumentXml(buffer);
    });

    it("incluye los textos fijos", () => {
      expect(xml).toContain("exenta de tributar tasa de justicia");
      expect(xml).toContain("imposici");
      expect(xml).toContain("ley 18.037");
      expect(xml).toContain("CASO FEDERAL");
    });

    it("reemplaza variables dinámicas con los datos del caso", () => {
      expect(xml).toContain("Juan De Fazio");
      expect(xml).toContain("12345678");
      // pbuCaja = 2342.80 -> "$2.342,80" en formato es-AR
      expect(xml).toContain("2.342,80");
      // diferenciaPBU = 5352.60
      expect(xml).toContain("5.352,60");
    });

    it("incluye todas las secciones condicionales habilitadas por flags", () => {
      expect(xml).toContain("REPARACIÓN HIST");
      expect(xml).toContain("servicios en carácter autónomo");
      expect(xml).toContain("274/24");
      expect(xml).toContain("27.609");
      expect(xml).toContain("inconstitucional");
      expect(xml).toContain("exención del impuesto a las ganancias");
    });
  });

  describe("con todos los flags desactivados", () => {
    let xml: string;

    beforeAll(async () => {
      const output = await buildOutput(flagsMinimo);
      const buffer = await generateDemandaDocxBuffer(output);
      xml = await extractDocumentXml(buffer);
    });

    it("sigue incluyendo las secciones fijas", () => {
      expect(xml).toContain("exenta de tributar tasa de justicia");
      expect(xml).toContain("CASO FEDERAL");
      // Reparación Histórica nunca se omite: con "sin_propuesta" incluye el
      // párrafo de que no se recibió propuesta (ver specs/business-rules.md).
      expect(xml).toContain("REPARACIÓN HIST");
      expect(xml).toContain("no ha recibido propuesta");
    });

    it("omite las secciones y párrafos condicionales", () => {
      expect(xml).not.toContain("servicios en carácter autónomo");
      expect(xml).not.toContain("274/24");
      expect(xml).not.toContain("exención del impuesto a las ganancias");
      // sin reclamaPBU no debe aparecer el párrafo de recálculo de PBU
      expect(xml).not.toContain("P.B.U. liquidada por la caja otorgante");
    });
  });

  // Evidencia manual: genera un .docx real con el caso De Fazio completo y lo
  // guarda en el scratchpad para poder abrirlo en Word y revisarlo a ojo.
  it("genera y guarda un .docx de ejemplo con el caso De Fazio (evidencia manual)", async () => {
    const output = await buildOutput(flagsCompleto);
    const buffer = await generateDemandaDocxBuffer(output);

    const outPath = join(
      "C:\\Users\\bland\\AppData\\Local\\Temp\\claude\\C--Users-bland-OneDrive-Desktop-Proyectos-demanda-bot\\da97edcc-cf43-4972-852e-5eec03c4a7b5\\scratchpad",
      "demanda-de-fazio-ejemplo.docx"
    );
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, buffer);

    expect(buffer.length).toBeGreaterThan(1000);
  });
});
