// Orquestador: arma el Document completo a partir de un DemandaOutput.
// Ver specs/docx-generator.md. Ningún cálculo se hace acá — todo lo numérico
// ya viene resuelto en output.calculated (ver specs/calculations.md).

import { Document, Packer, type Paragraph } from "docx";
import type { DemandaOutput } from "../types";
import { PAGE_CONFIG, documentTitleParagraph, headingParagraph } from "./styles";
import {
  buildCalculos,
  buildCasoFederal,
  buildCostas,
  buildDerechoEspecifico,
  buildDerechoGeneral,
  buildEncabezamiento,
  buildExencion,
  buildHechos,
  buildObjeto,
  buildPersoneria,
  buildPetitorio,
  buildReparacionHistorica,
  type SectionResult,
} from "./sections";

// Números romanos usados para numerar las secciones efectivamente incluidas.
// Las secciones condicionales que no aplican no ocupan numeral (ver specs/docx-generator.md).
const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];

// V1 solo contempla demandas de reajuste de haberes (ver specs/overview.md), por eso el título es fijo.
const TITULO_DOCUMENTO = "PROMUEVE DEMANDA POR REAJUSTE DE HABERES";

function romano(index: number): string {
  return ROMANOS[index] ?? String(index + 1);
}

export function buildDemandaDocument(output: DemandaOutput): Document {
  const sections: (SectionResult | null)[] = [
    buildPersoneria(output),
    buildObjeto(output),
    buildExencion(),
    buildReparacionHistorica(output),
    buildHechos(output),
    buildCalculos(output),
    buildDerechoEspecifico(output),
    buildCostas(),
    buildDerechoGeneral(),
    buildCasoFederal(),
    buildPetitorio(output),
  ];

  const children: Paragraph[] = [
    documentTitleParagraph(TITULO_DOCUMENTO),
    ...buildEncabezamiento(output),
  ];
  let numeralIndex = 0;
  for (const section of sections) {
    if (!section) continue;
    children.push(headingParagraph(romano(numeralIndex), section.title));
    children.push(...section.paragraphs);
    numeralIndex += 1;
  }

  return new Document({
    sections: [
      {
        properties: { page: { size: PAGE_CONFIG.size, margin: PAGE_CONFIG.margin } },
        children,
      },
    ],
  });
}

export async function generateDemandaDocxBase64(output: DemandaOutput): Promise<string> {
  const document = buildDemandaDocument(output);
  return Packer.toBase64String(document);
}

export async function generateDemandaDocxBuffer(output: DemandaOutput): Promise<Buffer> {
  const document = buildDemandaDocument(output);
  return Packer.toBuffer(document);
}
