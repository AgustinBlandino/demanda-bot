// Constantes y helpers de estilo Word. Ver specs/docx-generator.md.
// Replican el formato del escrito judicial original: Times New Roman 12pt,
// A4 con márgenes asimétricos (5cm sup/izq/inf, 1.7cm der — para encuadernación/sello).

import { AlignmentType, LineRuleType, Paragraph, TextRun, UnderlineType } from "docx";

export const FONT_FAMILY = "Times New Roman";
export const SIZE_BODY = 24; // 12pt, en half-points (unidad que usa docx)
// El título usa el estilo "heading 1" del original (que es 14pt, negrita,
// subrayado), pero el propio documento modelo sobrescribe el tamaño del texto
// a 12pt en el run — por eso SIZE_TITLE = SIZE_BODY, no 28.
export const SIZE_TITLE = SIZE_BODY;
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

// Título del documento ("PROMUEVE DEMANDA POR REAJUSTE DE HABERES"): negrita,
// subrayado, 14pt, justificado (estilo "heading 1" del original).
export const DOCUMENT_TITLE_STYLE = {
  paragraph: {
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: LINE_SPACING_1_5, lineRule: LineRuleType.AUTO, before: 0, after: 0 },
  },
  run: {
    font: FONT_FAMILY,
    size: SIZE_TITLE,
    bold: true,
    underline: { type: UnderlineType.SINGLE },
  },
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

// Párrafo fijo en negrita + cursiva sin numeral, ej. "Sr. Juez:" (así está en el original).
export function boldItalicParagraph(text: string): Paragraph {
  return new Paragraph({
    ...SECTION_HEADING_STYLE.paragraph,
    children: [new TextRun({ text, ...SECTION_HEADING_STYLE.run, italics: true })],
  });
}

// Título del documento, ej. "PROMUEVE DEMANDA POR REAJUSTE DE HABERES" — negrita y subrayado.
export function documentTitleParagraph(text: string): Paragraph {
  return new Paragraph({
    ...DOCUMENT_TITLE_STYLE.paragraph,
    children: [new TextRun({ text, ...DOCUMENT_TITLE_STYLE.run })],
  });
}

// Subtítulo de sub-sección: "A) RECÁLCULO DEL HABER INICIAL" — el rótulo con
// la letra va en negrita+cursiva sin subrayar, y el título en negrita+cursiva
// subrayado y en mayúsculas, tal como "A) RECÁLCULO...", "B) MOVILIDAD" y
// "C) TOPES" en DEMANDA_MODELO.docx.
export function subHeadingParagraph(letter: string, title: string): Paragraph {
  return new Paragraph({
    ...SECTION_HEADING_STYLE.paragraph,
    children: [
      new TextRun({ text: `${letter}) `, ...SECTION_HEADING_STYLE.run, italics: true }),
      new TextRun({
        text: title.toUpperCase(),
        ...SECTION_HEADING_STYLE.run,
        italics: true,
        underline: { type: UnderlineType.SINGLE },
      }),
    ],
  });
}

// Sub-subtítulo numerado dentro de una sub-sección: "1.-ACTUALIZACIÓN DE LA
// P.B.U." — solo negrita, sin cursiva ni subrayado (así en DEMANDA_MODELO.docx).
export function numberedSubHeadingParagraph(text: string): Paragraph {
  return new Paragraph({
    ...SECTION_HEADING_STYLE.paragraph,
    children: [new TextRun({ text: text.toUpperCase(), ...SECTION_HEADING_STYLE.run })],
  });
}

// Ítem con letra o número manual ("a) ...", "1) ..."), usado en Objeto y
// Petitorio — igual que el original: sin sangría de primera línea y sin
// viñeta/numeración automática de Word (el marcador va escrito como parte del texto).
export function letteredItemParagraph(text: string): Paragraph {
  return new Paragraph({
    alignment: BODY_TEXT_STYLE.paragraph.alignment,
    spacing: BODY_TEXT_STYLE.paragraph.spacing,
    children: [new TextRun({ text, ...BODY_TEXT_STYLE.run })],
  });
}

// Párrafo de cuerpo con tramos en negrita (ej. nombres propios en el
// Encabezamiento) — mismo estilo que bodyParagraph, pero permite marcar qué
// tramos van en negrita.
export function bodyParagraphSpans(spans: { text: string; bold?: boolean }[]): Paragraph {
  return new Paragraph({
    ...BODY_TEXT_STYLE.paragraph,
    children: spans.map(
      (span) => new TextRun({ text: span.text, ...BODY_TEXT_STYLE.run, bold: span.bold ?? false })
    ),
  });
}
