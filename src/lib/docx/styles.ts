// Constantes y helpers de estilo Word. Ver specs/docx-generator.md.
// Fuente Calibri 12pt cuerpo / 11pt subtítulos, márgenes 2cm, interlineado 1.5.

import { AlignmentType, Paragraph, TextRun } from "docx";

export const FONT_FAMILY = "Calibri";
export const SIZE_BODY = 24; // 12pt, en half-points (unidad que usa docx)
export const SIZE_SUBTITLE = 22; // 11pt
export const LINE_SPACING_1_5 = 360; // 240 = interlineado simple -> 360 = 1.5

export const PAGE_MARGIN = {
  top: "2cm",
  right: "2cm",
  bottom: "2cm",
  left: "2cm",
} as const;

// Párrafo de cuerpo: justificado, Calibri 12pt, interlineado 1.5.
export function bodyParagraph(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: LINE_SPACING_1_5, after: 200 },
    children: [new TextRun({ text, font: FONT_FAMILY, size: SIZE_BODY })],
  });
}

// Título de sección numerada en romanos: "II. OBJETO" — Calibri 12pt negrita.
export function headingParagraph(numeral: string, title: string): Paragraph {
  return new Paragraph({
    spacing: { line: LINE_SPACING_1_5, before: 300, after: 150 },
    children: [
      new TextRun({
        text: `${numeral}. ${title.toUpperCase()}`,
        font: FONT_FAMILY,
        size: SIZE_BODY,
        bold: true,
      }),
    ],
  });
}

// Subtítulo de sub-sección lateral: "A. Recálculo" — Calibri 11pt negrita.
export function subHeadingParagraph(letter: string, title: string): Paragraph {
  return new Paragraph({
    spacing: { line: LINE_SPACING_1_5, before: 200, after: 100 },
    children: [
      new TextRun({
        text: `${letter}. ${title}`,
        font: FONT_FAMILY,
        size: SIZE_SUBTITLE,
        bold: true,
      }),
    ],
  });
}

// Ítem de lista con viñeta, usado en el Petitorio.
export function listItemParagraph(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: LINE_SPACING_1_5, after: 100 },
    bullet: { level: 0 },
    children: [new TextRun({ text, font: FONT_FAMILY, size: SIZE_BODY })],
  });
}
