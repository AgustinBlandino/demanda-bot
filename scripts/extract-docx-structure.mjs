#!/usr/bin/env node
// Extrae de un .docx la estructura por párrafo (texto + formato de estilo
// realmente aplicado, resolviendo la herencia de styles.xml) en un formato
// legible para comparar dos documentos a ojo o con /comparar-demanda.
//
// Uso: node scripts/extract-docx-structure.mjs <archivo.docx>

import fs from "node:fs";
import JSZip from "jszip";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Uso: node scripts/extract-docx-structure.mjs <archivo.docx>");
  process.exit(1);
}

function parseRPr(rPrXml) {
  if (!rPrXml) return {};
  const r = {};
  if (/<w:b\/>|<w:b\s*\/>/.test(rPrXml)) r.bold = true;
  if (/<w:b w:val="0"\s*\/>|<w:b w:val="false"\s*\/>/.test(rPrXml)) r.bold = false;
  if (/<w:i\/>|<w:i\s*\/>/.test(rPrXml)) r.italic = true;
  if (/<w:i w:val="0"\s*\/>|<w:i w:val="false"\s*\/>/.test(rPrXml)) r.italic = false;
  const u = rPrXml.match(/<w:u w:val="([^"]*)"/);
  if (u) r.underline = u[1] !== "none";
  const sz = rPrXml.match(/<w:sz w:val="([^"]*)"/);
  if (sz) r.size = sz[1];
  return r;
}

function parsePPrJc(pPrXml) {
  const jc = pPrXml.match(/<w:jc w:val="([^"]*)"/);
  return jc ? jc[1] : null;
}

function parseStyles(stylesXml) {
  const styles = {};
  const styleRegex = /<w:style w:type="paragraph"[^>]*w:styleId="([^"]*)"[^>]*>([\s\S]*?)<\/w:style>/g;
  let sm;
  while ((sm = styleRegex.exec(stylesXml)) !== null) {
    const id = sm[1];
    const body = sm[2];
    const basedOn = body.match(/<w:basedOn w:val="([^"]*)"/);
    const pPrMatch = body.match(/<w:pPr>([\s\S]*?)<\/w:pPr>/);
    const rPrMatch = body.match(/<w:rPr>([\s\S]*?)<\/w:rPr>/);
    styles[id] = {
      basedOn: basedOn ? basedOn[1] : null,
      jc: pPrMatch ? parsePPrJc(pPrMatch[1]) : null,
      rPr: parseRPr(rPrMatch ? rPrMatch[1] : ""),
    };
  }
  const defaultStyleMatch = stylesXml.match(
    /<w:style w:type="paragraph" w:default="1" w:styleId="([^"]*)"[^>]*>/
  );
  const defaultStyleId = defaultStyleMatch ? defaultStyleMatch[1] : "Normal";

  function resolveStyle(id, depth = 0) {
    if (!id || depth > 5) return { jc: null, rPr: {} };
    const s = styles[id];
    if (!s) return { jc: null, rPr: {} };
    const parent = s.basedOn ? resolveStyle(s.basedOn, depth + 1) : { jc: null, rPr: {} };
    return { jc: s.jc ?? parent.jc, rPr: { ...parent.rPr, ...s.rPr } };
  }

  return { resolveStyle, defaultStyleId };
}

function extractParagraphs(documentXml, resolveStyle, defaultStyleId) {
  const bodyMatch = documentXml.match(/<w:body>([\s\S]*)<\/w:body>/);
  const body = bodyMatch ? bodyMatch[1] : documentXml;
  const paraRegex = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
  const paragraphs = [];
  let match;
  let idx = 0;
  while ((match = paraRegex.exec(body)) !== null) {
    idx++;
    const pContent = match[1];
    const pPrMatch = pContent.match(/<w:pPr>([\s\S]*?)<\/w:pPr>/);
    const pPr = pPrMatch ? pPrMatch[1] : "";
    const pStyleMatch = pPr.match(/<w:pStyle w:val="([^"]*)"/);
    const pStyleId = pStyleMatch ? pStyleMatch[1] : defaultStyleId;
    const directJc = parsePPrJc(pPr);
    const ind = pPr.match(/<w:ind[^/]*\/>/);
    const numPr = pPr.match(/<w:numPr>[\s\S]*?<\/w:numPr>/);

    const resolved = resolveStyle(pStyleId);
    const effectiveJc = directJc ?? resolved.jc ?? null;

    const withoutPPr = pPrMatch ? pContent.replace(pPrMatch[0], "") : pContent;
    const runRegex = /<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g;
    let rm;
    const runs = [];
    while ((rm = runRegex.exec(withoutPPr)) !== null) {
      const runContent = rm[1];
      const rPrMatch = runContent.match(/<w:rPr>([\s\S]*?)<\/w:rPr>/);
      const directRPr = parseRPr(rPrMatch ? rPrMatch[1] : "");
      const texts = [...runContent.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((t) => t[1]);
      const text = texts.join("");
      if (text === "") continue;
      runs.push({ text, effective: { ...resolved.rPr, ...directRPr } });
    }
    if (runs.length === 0) continue;

    const fullText = runs.map((r) => r.text).join("");
    const first = runs[0].effective;
    const allSame = runs.every((r) => JSON.stringify(r.effective) === JSON.stringify(first));

    paragraphs.push({
      index: idx,
      pStyleId,
      jc: effectiveJc,
      indent: ind ? ind[0] : null,
      hasNumbering: !!numPr,
      text: fullText,
      format: allSame ? first : null,
      runs: allSame ? null : runs.map((r) => ({ text: r.text, ...r.effective })),
    });
  }
  return paragraphs;
}

function printParagraph(p) {
  const fmtLine = p.format
    ? `bold=${!!p.format.bold} italic=${!!p.format.italic} underline=${!!p.format.underline} size=${p.format.size ?? "?"}`
    : "MIXED (ver tramos abajo)";
  console.log(`[${p.index}] pStyle=${p.pStyleId} jc=${p.jc ?? "-"} numPr=${p.hasNumbering ? "YES" : "-"}`);
  if (p.indent) console.log(`    indent: ${p.indent}`);
  console.log(`    fmt: ${fmtLine}`);
  if (p.runs) {
    for (const r of p.runs) {
      console.log(
        `      "${r.text.slice(0, 70)}" bold=${!!r.bold} italic=${!!r.italic} underline=${!!r.underline} size=${r.size ?? "?"}`
      );
    }
  }
  console.log(`    text: "${p.text}"`);
}

const buffer = fs.readFileSync(filePath);
const zip = await JSZip.loadAsync(buffer);
const documentXml = await zip.file("word/document.xml")?.async("string");
const stylesXml = await zip.file("word/styles.xml")?.async("string");
if (!documentXml) throw new Error(`word/document.xml no encontrado en ${filePath}`);

const sectPrMatch = documentXml.match(/<w:sectPr[^>]*>([\s\S]*?)<\/w:sectPr>/);
if (sectPrMatch) {
  const pgSz = sectPrMatch[1].match(/<w:pgSz[^/]*\/>/);
  const pgMar = sectPrMatch[1].match(/<w:pgMar[^/]*\/>/);
  console.log("=== PÁGINA ===");
  if (pgSz) console.log(pgSz[0]);
  if (pgMar) console.log(pgMar[0]);
  console.log("");
}

const { resolveStyle, defaultStyleId } = parseStyles(stylesXml ?? "");
const paragraphs = extractParagraphs(documentXml, resolveStyle, defaultStyleId);

console.log(`=== PÁRRAFOS (${paragraphs.length}) ===`);
for (const p of paragraphs) printParagraph(p);
