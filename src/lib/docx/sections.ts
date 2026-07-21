// Una función por sección del documento. Ver specs/docx-generator.md (estructura)
// y specs/business-rules.md (qué flag habilita qué sección/párrafo).
//
// Cada función devuelve un SectionResult (título + párrafos) o null si la sección
// entera no aplica al caso (para no ocupar numeral, ver specs/docx-generator.md).

import type { Paragraph } from "docx";
import type { DemandaOutput } from "../types";
import { boldParagraph, bodyParagraph, letteredItemParagraph, listItemParagraph, subHeadingParagraph } from "./styles";
import {
  TEXTOS_FIJOS,
  textoCalculosAutonomos,
  textoCalculosConfiscatoriedadFinal,
  textoCalculosFinal,
  textoCalculosMovilidad2020,
  textoCalculosMovilidadLey27609,
  textoCalculosPBU,
  textoCalculosPCPAP,
  textoDerechoTopeArt9,
  textoEncabezamiento,
  textoExcedente,
  textoHechosAutonomos,
  textoHechosDecreto27424,
  textoHechosIntro,
  textoHechosMovilidadBadaro,
  textoHechosMovilidadLey27609,
  textoHechosMovilidadSuspension2020,
  textoHechosPBU,
  textoHechosPCPAP,
  textoObjetoInconstitucionalidad,
  textoObjetoMovilidadBadaro,
  textoObjetoPBU,
  textoObjetoRedeterminacion,
  textoPersoneria,
  textoPetitorioExencionGanancias,
  textoPetitorioInconstitucionalidadTope,
  textoReparacionHistorica,
} from "./templates";

export interface SectionResult {
  title: string;
  paragraphs: Paragraph[];
}

// Encabezamiento — siempre presente, contenido dinámico. No lleva numeral: va
// antes de "I.- PERSONERÍA", entre el título del documento y las secciones numeradas.
export function buildEncabezamiento(output: DemandaOutput): Paragraph[] {
  return [boldParagraph(TEXTOS_FIJOS.srJuez), bodyParagraph(textoEncabezamiento(output.input))];
}

// I. Personería — siempre presente, primera sección numerada.
export function buildPersoneria(output: DemandaOutput): SectionResult {
  return {
    title: "Personería",
    paragraphs: [bodyParagraph(textoPersoneria(output.input))],
  };
}

// II. Objeto — siempre presente. (a) y (b) son ítems fijos (con partes
// condicionales), (c) y (d) solo aparecen según flags — ver
// specs/business-rules.md. Las letras se asignan dinámicamente según qué
// ítems apliquen, para no dejar huecos si (c) o (d) no corresponden.
export function buildObjeto(output: DemandaOutput): SectionResult {
  const { flags } = output;
  const paragraphs: Paragraph[] = [bodyParagraph(TEXTOS_FIJOS.objetoIntro)];

  const items: string[] = [textoObjetoRedeterminacion(flags), textoObjetoInconstitucionalidad(flags)];
  if (flags.movilidadSuspension2020) items.push(TEXTOS_FIJOS.objetoMovilidad2020);
  if (flags.exencionGanancias) items.push(TEXTOS_FIJOS.objetoExencionGanancias);

  items.forEach((texto, i) => {
    paragraphs.push(letteredItemParagraph(`${String.fromCharCode(97 + i)}) ${texto}`));
  });

  if (flags.reclamaPBU && flags.modeloPBU) {
    paragraphs.push(bodyParagraph(textoObjetoPBU(flags.modeloPBU)));
  }
  if (flags.movilidadBadaro) {
    paragraphs.push(bodyParagraph(textoObjetoMovilidadBadaro));
  }

  return { title: "Objeto", paragraphs };
}

// III. Exención — fijo, siempre presente.
export function buildExencion(): SectionResult {
  return { title: "Exención", paragraphs: [bodyParagraph(TEXTOS_FIJOS.exencion)] };
}

// IV. Reparación Histórica — condicional, se omite si aceptoReparacionHistorica = 'sin_propuesta'.
export function buildReparacionHistorica(output: DemandaOutput): SectionResult | null {
  const estado = output.flags.aceptoReparacionHistorica;
  if (estado === "sin_propuesta") return null;
  return {
    title: "Reparación Histórica",
    paragraphs: [bodyParagraph(textoReparacionHistorica(estado))],
  };
}

// V. Hechos — siempre presente; A. Recálculo, B. Movilidad, C. Autónomos condicionales.
export function buildHechos(output: DemandaOutput): SectionResult {
  const { input, flags, calculated } = output;
  const paragraphs: Paragraph[] = [bodyParagraph(TEXTOS_FIJOS.hechosIntroTitulo), bodyParagraph(textoHechosIntro(input))];

  const tieneRecalculo = flags.reclamaPBU || flags.reclamaPCPAP || flags.excedente30Anos;
  if (tieneRecalculo) {
    paragraphs.push(subHeadingParagraph("A", "Recálculo"));
    if (flags.reclamaPBU && flags.modeloPBU) {
      paragraphs.push(bodyParagraph(textoHechosPBU(flags.modeloPBU, input.pbuCaja, input.pbuIsbic)));
    }
    if (flags.reclamaPCPAP) {
      paragraphs.push(
        bodyParagraph(
          textoHechosPCPAP(input.pcInicial, input.pcRecalculada, input.papInicial, input.papRecalculada)
        )
      );
    }
    if (flags.excedente30Anos) {
      paragraphs.push(
        bodyParagraph(
          textoExcedente(input.totalAnosAportados, calculated.excedenteAnos, calculated.porcentajePlusExcedente)
        )
      );
    }
  }

  const tieneMovilidad =
    flags.movilidadBadaro || flags.movilidadSuspension2020 || flags.ley27609 || flags.decreto27424;
  if (tieneMovilidad) {
    paragraphs.push(subHeadingParagraph("B", "Movilidad"));
    if (flags.movilidadBadaro) {
      paragraphs.push(bodyParagraph(textoHechosMovilidadBadaro()));
    }
    if (flags.movilidadSuspension2020) {
      paragraphs.push(
        bodyParagraph(
          textoHechosMovilidadSuspension2020(
            input.haberFeb2020,
            input.haberDic2020,
            calculated.porcentajeIncrementoMovilidad2020
          )
        )
      );
    }
    if (flags.ley27609) {
      paragraphs.push(bodyParagraph(textoHechosMovilidadLey27609()));
    }
    if (flags.decreto27424) {
      paragraphs.push(bodyParagraph(textoHechosDecreto27424));
    }
  }

  if (flags.esAutonomo) {
    paragraphs.push(subHeadingParagraph("C", "Servicios Autónomos"));
    paragraphs.push(bodyParagraph(textoHechosAutonomos(input.periodosAutonomos)));
  }

  return { title: "Hechos", paragraphs };
}

// VI. Cálculos — siempre presente; desglose condicional según los mismos flags que Hechos.
export function buildCalculos(output: DemandaOutput): SectionResult {
  const { input, flags, calculated } = output;
  const paragraphs: Paragraph[] = [bodyParagraph(TEXTOS_FIJOS.calculosIntroTitulo)];

  if (flags.reclamaPBU) {
    paragraphs.push(
      bodyParagraph(
        textoCalculosPBU(
          input.pbuCaja,
          input.pbuIsbic,
          calculated.diferenciaPBU,
          calculated.porcentajeConfiscatoriedadPBU
        )
      )
    );
  }

  if (flags.reclamaPCPAP) {
    paragraphs.push(
      bodyParagraph(
        textoCalculosPCPAP(input.pcInicial, input.pcRecalculada, input.papInicial, input.papRecalculada)
      )
    );
  }

  if (flags.movilidadSuspension2020) {
    paragraphs.push(
      bodyParagraph(
        textoCalculosMovilidad2020(
          input.haberLey27426,
          input.haberDic2020,
          calculated.diferenciaMovilidad2020,
          calculated.porcentajeQuitaMovilidad
        )
      )
    );
  }

  if (flags.ley27609 && input.haberLey27609 !== undefined && calculated.diferenciaMovilidadLey27609 !== undefined) {
    paragraphs.push(
      bodyParagraph(textoCalculosMovilidadLey27609(input.haberLey27609, calculated.diferenciaMovilidadLey27609))
    );
  }

  if (
    flags.esAutonomo &&
    input.promedioAnses !== undefined &&
    input.promedioRecalcAutonomo !== undefined &&
    calculated.diferenciaAutonomos !== undefined
  ) {
    paragraphs.push(
      bodyParagraph(
        textoCalculosAutonomos(input.promedioAnses, input.promedioRecalcAutonomo, calculated.diferenciaAutonomos)
      )
    );
  }

  paragraphs.push(
    bodyParagraph(
      textoCalculosFinal(
        calculated.haberDeCajaTotal,
        calculated.haberReajustado,
        calculated.diferenciaHaberTotal,
        calculated.porcentajeConfiscatoriedadTotal
      )
    )
  );
  paragraphs.push(
    bodyParagraph(
      textoCalculosConfiscatoriedadFinal(calculated.diferenciaFinalConfiscatoria, calculated.porcentajeConfiscatoriedadFinal)
    )
  );

  return { title: "Cálculos", paragraphs };
}

// VII. Derecho — fundamentos específicos del caso. Condicional: solo si topeArt9Ley24463.
export function buildDerechoEspecifico(output: DemandaOutput): SectionResult | null {
  if (!output.flags.topeArt9Ley24463) return null;
  return {
    title: "Derecho — fundamentos específicos del caso",
    paragraphs: [bodyParagraph(textoDerechoTopeArt9)],
  };
}

// VIII. Costas — fijo, siempre presente.
export function buildCostas(): SectionResult {
  return { title: "Costas", paragraphs: [bodyParagraph(TEXTOS_FIJOS.costas)] };
}

// XIII. Derecho — fundamentos generales — fijo, siempre presente.
export function buildDerechoGeneral(): SectionResult {
  return { title: "Derecho", paragraphs: [bodyParagraph(TEXTOS_FIJOS.derechoGeneral)] };
}

// XIV. Caso Federal — fijo, siempre presente.
export function buildCasoFederal(): SectionResult {
  return { title: "Caso Federal", paragraphs: [bodyParagraph(TEXTOS_FIJOS.casoFederal)] };
}

// XV. Petitorio — siempre presente; agrega pedidos condicionales (tope art. 9, exención de ganancias).
export function buildPetitorio(output: DemandaOutput): SectionResult {
  const { flags } = output;
  const items: string[] = [...TEXTOS_FIJOS.petitorioBase];

  if (flags.topeArt9Ley24463) items.push(textoPetitorioInconstitucionalidadTope);
  if (flags.exencionGanancias) items.push(textoPetitorioExencionGanancias);

  return {
    title: "Petitorio",
    paragraphs: items.map((item) => listItemParagraph(item)),
  };
}
