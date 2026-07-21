// Una función por sección del documento. Ver specs/docx-generator.md (estructura)
// y specs/business-rules.md (qué flag habilita qué sección/párrafo).
//
// Cada función devuelve un SectionResult (título + párrafos) o null si la sección
// entera no aplica al caso (para no ocupar numeral, ver specs/docx-generator.md).

import type { Paragraph } from "docx";
import type { DemandaOutput } from "../types";
import {
  boldItalicParagraph,
  bodyParagraph,
  bodyParagraphSpans,
  letteredItemParagraph,
  numberedSubHeadingParagraph,
  subHeadingParagraph,
} from "./styles";
import {
  encabezamientoSpans,
  TEXTOS_FIJOS,
  TEXTOS_GANANCIAS,
  textoCalculosAutonomos,
  textoCalculosConfiscatoriedadFinal,
  textoCalculosFinal,
  textoCalculosMovilidad2020,
  textoCalculosMovilidadLey27609,
  textoCalculosPBU,
  textoCalculosPCPAP,
  textoExcedente,
  textoGananciasCierre,
  textoHabilitacionInstancia,
  textoHechosAutonomos,
  textoHechosDecreto27424,
  textoHechosIntro,
  textoHechosMovilidadBadaro,
  textoHechosMovilidadLey27609,
  textoHechosMovilidadSuspension2020,
  textoHechosPBU,
  textoHechosPCPAP,
  textoObjetoInconstitucionalidad,
  textoObjetoRedeterminacion,
  textoPersoneria,
  textoPruebaAdjunta,
  textoPruebaEnPoder,
  TEXTO_REPARACION_HISTORICA,
} from "./templates";

export interface SectionResult {
  title: string;
  paragraphs: Paragraph[];
}

// Encabezamiento — siempre presente, contenido dinámico. No lleva numeral: va
// antes de "I.- PERSONERÍA", entre el título del documento y las secciones numeradas.
export function buildEncabezamiento(output: DemandaOutput): Paragraph[] {
  return [boldItalicParagraph(TEXTOS_FIJOS.srJuez), bodyParagraphSpans(encabezamientoSpans(output.input))];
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
// ítems apliquen, para no dejar huecos si (c) o (d) no corresponden. El Objeto
// del original termina en el ítem con letra: no lleva párrafos adicionales.
export function buildObjeto(output: DemandaOutput): SectionResult {
  const { flags } = output;
  const paragraphs: Paragraph[] = [bodyParagraph(TEXTOS_FIJOS.objetoIntro)];

  const items: string[] = [textoObjetoRedeterminacion(flags), textoObjetoInconstitucionalidad(flags)];
  if (flags.movilidadSuspension2020) items.push(TEXTOS_FIJOS.objetoMovilidad2020);
  if (flags.exencionGanancias) items.push(TEXTOS_FIJOS.objetoExencionGanancias);

  items.forEach((texto, i) => {
    paragraphs.push(letteredItemParagraph(`${String.fromCharCode(97 + i)}) ${texto}`));
  });

  return { title: "Objeto", paragraphs };
}

// III. Exención — fijo, siempre presente. Título completo, tal como el original.
export function buildExencion(): SectionResult {
  return {
    title: "Exención de abonar la tasa de justicia",
    paragraphs: [bodyParagraph(TEXTOS_FIJOS.exencion)],
  };
}

// IV. Reparación Histórica — siempre presente, texto único verbatim del modelo
// (no depende de aceptoReparacionHistorica, ver TEXTO_REPARACION_HISTORICA).
export function buildReparacionHistorica(): SectionResult {
  return {
    title: "Reparación Histórica",
    paragraphs: [bodyParagraph(TEXTO_REPARACION_HISTORICA)],
  };
}

// V. Habilitación de la Instancia — fijo + dinámico, siempre presente, no
// depende de flags (ver DEMANDA_MODELO.docx y specs/docx-generator.md).
export function buildHabilitacionInstancia(output: DemandaOutput): SectionResult {
  return {
    title: "Habilitación de la Instancia",
    paragraphs: [
      bodyParagraph(TEXTOS_FIJOS.habilitacionInstanciaIntro),
      bodyParagraph(textoHabilitacionInstancia(output.input)),
    ],
  };
}

// VI. Hechos — siempre presente. Estructura del modelo: relato del beneficio,
// los párrafos fijos de alegato (falta de movilidad + respuesta al planteo de
// caducidad que opone ANSES), y luego las sub-secciones con letra
// A) RECÁLCULO DEL HABER INICIAL / B) MOVILIDAD / C) TOPES.
export function buildHechos(output: DemandaOutput): SectionResult {
  const { input, flags, calculated } = output;
  const paragraphs: Paragraph[] = [bodyParagraph(textoHechosIntro(input))];

  for (const alegato of TEXTOS_FIJOS.hechosAlegato) {
    paragraphs.push(bodyParagraph(alegato));
  }

  // A) Recálculo del haber inicial — incluye PBU, PC/PAP, excedente y, cuando
  // corresponde, los servicios autónomos (en el modelo el recálculo de
  // autónomos es parte del haber inicial, no una sub-sección con letra propia).
  const tieneRecalculo =
    flags.reclamaPBU || flags.reclamaPCPAP || flags.excedente30Anos || flags.esAutonomo;
  if (tieneRecalculo) {
    paragraphs.push(subHeadingParagraph("A", "Recálculo del haber inicial"));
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
    if (flags.esAutonomo) {
      paragraphs.push(bodyParagraph(textoHechosAutonomos(input.periodosAutonomos)));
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

  // C) Topes — el planteo de inconstitucionalidad del art. 9 ley 24.463 va acá,
  // dentro de Hechos, no como sección numerada aparte (ver DEMANDA_MODELO.docx).
  if (flags.topeArt9Ley24463) {
    paragraphs.push(subHeadingParagraph("C", "Topes"));
    paragraphs.push(numberedSubHeadingParagraph(TEXTOS_FIJOS.topesSubtitulo));
    for (const parrafo of TEXTOS_FIJOS.topesArt9) {
      paragraphs.push(bodyParagraph(parrafo));
    }
  }

  return { title: "Hechos", paragraphs };
}

// VII. Cálculos — siempre presente; desglose condicional según los mismos flags que Hechos.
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

// VIII. Costas — fijo, siempre presente. El título completo del modelo incluye
// el pedido de inconstitucionalidad del art. 3 del DNU 157/18.
export function buildCostas(): SectionResult {
  return {
    title: "Costas. Solicito inconstitucionalidad del art. 3 del D.N.U. 157/2018",
    paragraphs: [bodyParagraph(TEXTOS_FIJOS.costas)],
  };
}

// IX. Inconstitucionalidad del art. 22 de la ley 24.463 — fijo, siempre
// presente (el art. 22 se impugna en el Objeto b, que también es fijo).
export function buildInconstitucionalidadArt22(): SectionResult {
  return {
    title: "Inconstitucionalidad del art. 22 de la ley 24.463",
    paragraphs: TEXTOS_FIJOS.inconstitucionalidadArt22.map((p) => bodyParagraph(p)),
  };
}

// X. Impuesto a las Ganancias — condicional: solo si exencionGanancias.
export function buildImpuestoGanancias(output: DemandaOutput): SectionResult | null {
  if (!output.flags.exencionGanancias) return null;
  return {
    title: "Impuesto a las Ganancias",
    paragraphs: [
      ...TEXTOS_GANANCIAS.map((p) => bodyParagraph(p)),
      bodyParagraph(textoGananciasCierre(output.input.genero, output.calculated.edadActual)),
    ],
  };
}

// XI. Tasa de interés aplicable — fijo, siempre presente.
export function buildTasaInteres(): SectionResult {
  return { title: "Tasa de interés aplicable", paragraphs: [bodyParagraph(TEXTOS_FIJOS.tasaInteres)] };
}

// XII. Prueba — siempre presente. Documental (adjunta + en poder de la
// demandada) y pericial en subsidio, siguiendo el orden del modelo.
export function buildPrueba(output: DemandaOutput): SectionResult {
  const { input, flags } = output;
  return {
    title: "Prueba",
    paragraphs: [
      numberedSubHeadingParagraph(TEXTOS_FIJOS.pruebaDocumentalTitulo),
      numberedSubHeadingParagraph(TEXTOS_FIJOS.pruebaAdjuntaTitulo),
      bodyParagraph(textoPruebaAdjunta(input, flags)),
      numberedSubHeadingParagraph(TEXTOS_FIJOS.pruebaEnPoderTitulo),
      bodyParagraph(textoPruebaEnPoder(input)),
      bodyParagraph(TEXTOS_FIJOS.pruebaPericial),
    ],
  };
}

// XIII. Derecho — fundamentos generales — fijo, siempre presente.
export function buildDerechoGeneral(): SectionResult {
  return { title: "Derecho", paragraphs: [bodyParagraph(TEXTOS_FIJOS.derechoGeneral)] };
}

// XV. Caso Federal — fijo, siempre presente. Todo el párrafo va sin negrita
// (ver DEMANDA_MODELO.docx).
export function buildCasoFederal(): SectionResult {
  return {
    title: "Caso Federal",
    paragraphs: [bodyParagraph(TEXTOS_FIJOS.casoFederal)],
  };
}

// XV. Petitorio — siempre presente. Los cinco ítems son fijos: el pedido
// genérico "Se haga lugar a los planteos de inconstitucionalidad formulados"
// cubre todos los planteos del escrito, por eso no hay ítems condicionales
// (ver DEMANDA_MODELO.docx). Van numerados manualmente como texto ("1)", "2)",
// ...), sin numeración automática de Word — así está en el original.
export function buildPetitorio(): SectionResult {
  const items = TEXTOS_FIJOS.petitorioBase;

  return {
    title: "Petitorio",
    paragraphs: [
      bodyParagraph(TEXTOS_FIJOS.petitorioIntro),
      ...items.map((item, i) => letteredItemParagraph(`${i + 1}) ${item}`)),
    ],
  };
}

// Cierre — fórmula de cierre estándar, sin numeral, va después de Petitorio.
export function buildCierre(): Paragraph[] {
  return [
    boldItalicParagraph(TEXTOS_FIJOS.cierre.proveer),
    boldItalicParagraph(TEXTOS_FIJOS.cierre.seraJusticia),
  ];
}
