// POST /api/demandas/generate — ver specs/api-endpoints.md.
// Stateless: valida -> calcula -> genera el .docx -> devuelve base64. No persiste nada.

import { NextResponse } from "next/server";
import { calcularDemanda } from "../../../../lib/calculations";
import { generateDemandaDocxBase64 } from "../../../../lib/docx/generator";
import type { DemandaFlags, DemandaInput } from "../../../../lib/types";
import { demandaSchema } from "../../../../lib/validations";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "El cuerpo de la request no es JSON válido" }, { status: 400 });
  }

  const { demandaInput, demandaFlags } =
    (body as { demandaInput?: unknown; demandaFlags?: unknown }) ?? {};

  const parsed = demandaSchema.safeParse({ input: demandaInput, flags: demandaFlags });
  if (!parsed.success) {
    const primerError = parsed.error.issues[0];
    const campo = primerError?.path.join(".") || "desconocido";
    return NextResponse.json(
      { success: false, error: `Datos inválidos en "${campo}": ${primerError?.message ?? "error de validación"}` },
      { status: 400 }
    );
  }

  const input = parsed.data.input as DemandaInput;
  const flags = parsed.data.flags as DemandaFlags;

  try {
    const calculated = calcularDemanda(input, flags);
    const docxBase64 = await generateDemandaDocxBase64({ input, flags, calculated });
    return NextResponse.json({ success: true, docxBase64 }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error inesperado al generar el documento";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
