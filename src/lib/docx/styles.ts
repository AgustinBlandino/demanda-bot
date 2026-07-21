// Constantes y helpers de estilo Word. Ver specs/docx-generator.md.
// Replican el formato del escrito judicial original: Times New Roman 12pt,
// A4 con márgenes asimétricos (5cm sup/izq/inf, 1.7cm der — para encuadernación/sello).

import { AlignmentType, LineRuleType, Paragraph, TextRun } from "docx";

export const FONT_FAMILY = "Times New Roman";
export const SIZE_BODY = 24; // 12pt, en half-points (unidad que usa docx)
export const LINE_SPACING_1_5 = 360; // 240 = interlineado simple -> 360 = 1.5
export const FIRST_LINE_INDENT = "1.25cm";

export const PAGE_CONFIG = {
  size: {
    width: "21cm",
    height: "29.7cm",
  },
  margin: {
    top: "5cm",
    right: "1.7cm",
    bottom: "5cm",
    left: "5cm",
  },
} as const;

// Cuerpo del texto: Times New Roman 12pt, justificado, interlineado 1.5,
// sangría de primera línea real (firstLineIndent, no espacios tipeados).
export const BODY_TEXT_STYLE = {
  paragraph: {
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: LINE_SPACING_1_5, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
    indent: { firstLine: FIRST_LINE_INDENT },
  },
  run: { font: FONT_FAMILY, size: SIZE_BODY },
} as const;

// Títulos de sección ("I.- PERSONERÍA", "II.- OBJETO"): misma tipografía que
// el cuerpo, negrita, sin subrayado, justificado.
export const SECTION_HEADING_STYLE = {
  paragraph: {
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: LINE_SPACING_1_5, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
  },
  run: { font: FONT_FAMILY, size: SIZE_BODY, bold: true },
} as const;

// Título del documento ("PROMUEVE DEMANDA POR REAJUSTE DE HABERES"): cursiva,
// sin negrita, justificado.
export const DOCUMENT_TITLE_STYLE = {
  paragraph: {
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: LINE_SPACING_1_5, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
  },
  run: { font: FONT_FAMILY, size: SIZE_BODY, italics: true },
} as const;

// Párrafo de cuerpo: justificado, interlineado 1.5, sangría de primera línea.
export function bodyParagraph(text: string): Paragraph {
  return new Paragraph({
    ...BODY_TEXT_STYLE.paragraph,
    children: [new TextRun({ text, ...BODY_TEXT_STYLE.run })],
  });
}

// Título de sección numerada en romanos: "II.- OBJETO" — negrita, sin sangría.
export function headingParagraph(numeral: string, title: string): Paragraph {
  return new Paragraph({
    ...SECTION_HEADING_STYLE.paragraph,
    children: [
      new TextRun({
        text: `${numeral}.- ${title.toUpperCase()}`,
        ...SECTION_HEADING_STYLE.run,
      }),
    ],
  });
}

// Párrafo fijo en negrita sin numeral, ej. "Sr. Juez:".
export function boldParagraph(text: string): Paragraph {
  return new Paragraph({
    ...SECTION_HEADING_STYLE.paragraph,
    children: [new TextRun({ text, ...SECTION_HEADING_STYLE.run })],
  });
}

// Título del documento, ej. "PROMUEVE DEMANDA POR REAJUSTE DE HABERES" — cursiva.
export function documentTitleParagraph(text: string): Paragraph {
  return new Paragraph({
    ...DOCUMENT_TITLE_STYLE.paragraph,
    children: [new TextRun({ text, ...DOCUMENT_TITLE_STYLE.run })],
  });
}

// Subtítulo de sub-sección lateral: "A. Recálculo" — misma tipografía, negrita, sin sangría.
export function subHeadingParagraph(letter: string, title: string): Paragraph {
  return new Paragraph({
    ...SECTION_HEADING_STYLE.paragraph,
    children: [
      new TextRun({
        text: `${letter}. ${title}`,
        ...SECTION_HEADING_STYLE.run,
      }),
    ],
  });
}

// Ítem de lista con viñeta, usado en el Petitorio. Justificado, sin sangría de primera línea.
export function listItemParagraph(text: string): Paragraph {
  return new Paragraph({
    alignment: BODY_TEXT_STYLE.paragraph.alignment,
    spacing: BODY_TEXT_STYLE.paragraph.spacing,
    bullet: { level: 0 },
    children: [new TextRun({ text, ...BODY_TEXT_STYLE.run })],
  });
}
