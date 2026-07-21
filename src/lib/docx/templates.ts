// Textos fijos y plantillas de párrafos condicionales/dinámicos.
// Ver specs/docx-generator.md y specs/business-rules.md.

import type { DemandaFlags, DemandaInput, EstadoCivil, Genero } from "../types";

// --- Formateo de variables --------------------------------------------------

export function formatMonto(valor: number): string {
  return `$${valor.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPorcentaje(valor: number): string {
  return `${valor.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

export function formatFecha(fechaISO: string): string {
  const [anio, mes, dia] = fechaISO.split("-");
  return `${dia}/${mes}/${anio}`;
}

export function getTratamiento(genero: Genero): string {
  return genero === "femenino" ? "Sra." : "Sr.";
}

export function getArticulo(genero: Genero): string {
  return genero === "femenino" ? "la" : "el";
}

export function getLetradoTexto(genero: Genero): string {
  return genero === "femenino" ? "letrada apoderada" : "letrado apoderado";
}

export function getCuitSinGuiones(cuit: string): string {
  return cuit.replace(/-/g, "");
}

const ESTADO_CIVIL_FEMENINO: Record<EstadoCivil, string> = {
  soltero: "soltera",
  casado: "casada",
  divorciado: "divorciada",
  viudo: "viuda",
};

export function getEstadoCivilTexto(estadoCivil: EstadoCivil, genero: Genero): string {
  return genero === "femenino" ? ESTADO_CIVIL_FEMENINO[estadoCivil] : estadoCivil;
}

export function pronombreActor(genero: DemandaInput["genero"]): string {
  return genero === "femenino" ? "la actora" : "el actor";
}

// Une una lista en español con comas y "y" antes del último elemento.
function joinConY(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

// --- Textos FIJOS: idénticos en todas las demandas --------------------------

export const TEXTOS_FIJOS = {
  srJuez: "Sr. Juez:",

  exencion:
    "En virtud de lo dispuesto por el art. 13, inc f), de la Ley N.º 23.898 esta causa se encuentra exenta de tributar tasa de justicia.",

  // Costas — en el original (sección VIII) no es un párrafo genérico: es el
  // alegato completo de inconstitucionalidad del art. 3 del Decreto 157/18
  // (honorarios/costas), copiado tal cual.
  costas:
    'El artículo 3 del decreto de necesidad y urgencia 157/2018, derogó el artículo 36 de la ley 27.423, habiendo interpretado el Poder Ejecutivo Nacional a través de él, que la ley 27.423 era contraria a lo normado por la Ley 24.463 de Solidaridad Previsional, sin ponderar que el legislador, al sancionar la nueva ley de honorarios, había manifestado expresamente su voluntad de volver a aplicar el principio general de la derrota en estos casos, no habiendo un caso de necesidad y urgencia que ameritara el dictado del decreto. Asimismo, el Poder Ejecutivo nada objetó respecto del artículo 36 de la ley 27.423 en la oportunidad prevista en la Constitución Nacional para vetarla, todo lo cual fue recogido por el Dictamen del Procurador, al que remitió la C.S.J.N. el 22/6/23, en autos: "Morales, Blanca Azucena c/ ANSES s/ impugnación del acto administrativo" (FCR 21049166/2011/CS1). Allí, confirmó la declaración de inconstitucionalidad del art. 3 del DNU 157/18, restituyendo la vigencia al art. 36 de la ley 27.423 que reza: "En las causas de seguridad social los honorarios se regularán sobre el monto de las prestaciones debidas. Las costas se impondrán de acuerdo a lo normado por el Código Procesal Civil y Comercial de la Nación, en la parte general, libro 1, título II, capítulo V, con excepción de aquellos casos en que los jubilados, pensionados, afiliados o sus causahabientes resultaren vencidos, en cuyo caso se impondrán las costas en el orden causado". Agregó que el Poder Ejecutivo nada objetó respecto del artículo 36 de la ley 27.423 en la oportunidad prevista en la Constitución Nacional para vetarla, es decir, al observar dicha norma mediante el decreto 1077/2017 y que no se verificaba la existencia de circunstancias excepcionales exigida por el artículo 99, inciso 3, de la Constitución Nacional para su validez. Además, entendió de aplicación inmediata la modificación operada por el art. 36 de la ley 27.423. Por ende, pido se declare la inconstitucionalidad del art. 3 del decreto 157/18 y se impongan las costas a la demandada.',

  derechoGeneral:
    "La presente demanda se apoya en los arts. 14 bis, 16, 17, 18, 28 C.N., ley 18.037, 24.241, entre otras y demás derecho y jurisprudencia aplicables.",

  casoFederal:
    "Para el supuesto que V.S. no hiciera lugar a la demanda interpuesta, en base al artículo 14 de la ley 48, hago expresa reserva del caso federal artículos 16, 14, 14 bis, 75, inc. 22, 17 y 18 de nuestra Carta Magna.",

  petitorioBase: [
    "Se lo tenga por presentado, por parte y por constituido el domicilio legal indicado.",
    "Se corra traslado de la demanda a la Administración Nacional de la Seguridad Social (ANSES) por el término y bajo el apercibimiento de ley.",
    "Se tenga presente la prueba ofrecida y se la produzca en su oportunidad.",
    "Oportunamente, se haga lugar a la demanda en todas sus partes, con expresa imposición de costas a la demandada.",
  ],

  objetoIntro:
    "En el carácter invocado, vengo a incoar demanda contra la Administración Nacional de la Seguridad Social (ANSES), con domicilio en Av. Paseo Colón 329, Piso 7°, de la Ciudad Autónoma de Buenos Aires, a fin de que:",

  // Objeto (c): recomposición por la suspensión de movilidad 2020 — solo si
  // flags.movilidadSuspension2020.
  objetoMovilidad2020:
    "Se ordene la recomposición del haber por la suspensión de la movilidad durante el año 2020, de acuerdo a la ley 27.426.",

  // Objeto (d): exención de ganancias — solo si flags.exencionGanancias.
  objetoExencionGanancias: "Se declare la exención del impuesto a las ganancias.",

  hechosIntroTitulo: "Que los hechos que motivan la presente acción son los siguientes:",

  calculosIntroTitulo:
    "A los fines de ilustrar a V.S. sobre la entidad económica del reclamo, se detallan a continuación los cálculos correspondientes:",
} as const;

// --- Textos DINÁMICOS: siempre presentes, con variables interpoladas -------

export function textoEncabezamiento(input: DemandaInput): string {
  const conectorApoderado =
    input.genero === "femenino"
      ? `de la ${getTratamiento(input.genero)}`
      : `del ${getTratamiento(input.genero)}`;

  return (
    `${input.nombreAbogado} (T° ${input.tomoAbogado}, F° ${input.folioAbogado} C.P.A.C.F., ` +
    `CUIT Nº ${input.cuitAbogado}, DNI Nº ${input.dniAbogado}, ${input.condicionIvaAbogado}), ` +
    `${getLetradoTexto(input.generoAbogado)} ${conectorApoderado} ${input.nombreCompleto} ` +
    `(D.U. ${input.dni}), constituyendo domicilio procesal en ${getCuitSinGuiones(input.cuitAbogado)}, ` +
    `físico a todo evento, en ${input.domicilioEstudio}, a V.S. me presento y digo:`
  );
}

export function textoPersoneria(input: DemandaInput): string {
  return (
    `Que tal como lo acredito con el poder que acompaño, ${getArticulo(input.genero)} ` +
    `${getTratamiento(input.genero)} ${input.nombreCompleto}, nacido/a el ${formatFecha(input.fechaNacimiento)}, ` +
    `jubilado/a, ${input.nacionalidadActor}, ${getEstadoCivilTexto(input.estadoCivilActor, input.genero)}, ` +
    `con domicilio real en ${input.domicilio}, me ha otorgado facultades suficientes para que ` +
    `${input.genero === "femenino" ? "la" : "lo"} represente en estas actuaciones.-`
  );
}

export function textoHechosIntro(input: DemandaInput): string {
  return (
    `Que ${pronombreActor(input.genero)} es titular del beneficio previsional otorgado mediante expediente ` +
    `N.º ${input.numeroExpedienteJubilacion} (beneficio N.º ${input.numeroBeneficio}), habiendo adquirido el derecho ` +
    `con fecha ${formatFecha(input.fechaAdquisicionDerecho)} y dado de alta con fecha ${formatFecha(input.fechaAlta)}. ` +
    `Con fecha ${formatFecha(input.fechaReclamo)} se formuló el pertinente reclamo administrativo por ante el organismo demandado, ` +
    `sin obtener respuesta favorable, quedando así expedita la vía judicial.`
  );
}

// --- Objeto (a) y (b): ítems fijos con partes condicionales -----------------
// Ver specs/business-rules.md. El original agrupa en (b) varios artículos a
// impugnar; los que ya tienen flag propio (art. 9 ley 24.463, ley 27.609,
// decreto 274/24) solo se incluyen si ese flag está activo, el resto queda fijo.

export function textoObjetoRedeterminacion(flags: DemandaFlags): string {
  const beneficios: string[] = [];
  if (flags.reclamaPBU) beneficios.push("la P.B.U.");
  if (flags.reclamaPCPAP) beneficios.push("la PC", "la PAP");

  const redeterminar =
    beneficios.length > 0
      ? `Se condene a la ANSES a redeterminar ${joinConY(beneficios)} de la jubilación de mi conferente, a reajustar`
      : "Se condene a la ANSES a reajustar";

  return (
    `${redeterminar} el haber de mi representado y a abonar las diferencias retroactivas actualizadas devengadas, ` +
    `con más sus intereses hasta el efectivo pago, conforme surge de la liquidación acompañada o lo que en más o en menos ` +
    `resulte de las probanzas de autos, el derecho y jurisprudencia aplicables, con costas, dejándose sin efecto la resolución denegatoria impugnada.`
  );
}

export function textoObjetoInconstitucionalidad(flags: DemandaFlags): string {
  // La primera cláusula usa "del" (contracción de "de" + "el") aparte para
  // evitar el "de el" gramaticalmente incorrecto al anteponerla al listado.
  const primeraClausula = `del art. 22${flags.topeArt9Ley24463 ? " y 9" : ""} de la ley 24.463`;
  const restoClausulas: string[] = [
    "el art. 3 del Decreto 157/18",
    "el art. 20 de la ley 24.241",
    "el art. 4 de la ley 26.417",
    "el art. 5 de la Res. SSS 6/09 y demás normas reglamentarias",
    "el art. 24 de la ley 24.241, sustituido por el art. 12 de la ley 26.417",
    "el art. 30 de la ley 24.241 y normas reglamentarias",
    "el Decreto 807/16",
  ];
  if (flags.ley27609) restoClausulas.push("los arts. 1 y 2 de la ley 27.609");
  if (flags.decreto27424) restoClausulas.push("el Decreto 274/2024");

  return `Se decrete la inconstitucionalidad ${primeraClausula}, ${joinConY(restoClausulas)}.`;
}

// --- Textos CONDICIONALES: PBU (ver business-rules.md) ----------------------

export function textoObjetoPBU(modeloPBU: DemandaFlags["modeloPBU"]): string {
  switch (modeloPBU) {
    case "isbic_badaro":
      return (
        "En lo que respecta a la Prestación Básica Universal (P.B.U.), se reclama su recálculo con arreglo a lo dispuesto " +
        'por los arts. 24, 49 y 53 de la Ley N.º 24.241, y a la doctrina sentada por la C.S.J.N. in re "Badaro".'
      );
    case "solo_isbic":
      return (
        "En lo que respecta a la Prestación Básica Universal (P.B.U.), se reclama su recálculo con arreglo a lo dispuesto " +
        "por los arts. 24 y 49 de la Ley N.º 24.241, aplicando el Índice de Salarios Básicos de la Industria y la Construcción (ISBIC)."
      );
    case "isbic_contra_caja":
      return (
        "En lo que respecta a la Prestación Básica Universal (P.B.U.), se reclama la diferencia existente entre el monto " +
        "liquidado por la caja otorgante y el que resulta de aplicar el Índice de Salarios Básicos de la Industria y la Construcción (ISBIC)."
      );
    default:
      return "";
  }
}

export function textoHechosPBU(
  modeloPBU: DemandaFlags["modeloPBU"],
  pbuCaja: number,
  pbuISBIC: number
): string {
  const base = `La P.B.U. liquidada por la caja otorgante ascendía a ${formatMonto(pbuCaja)}, mientras que, recalculada, resulta de ${formatMonto(pbuISBIC)}.`;
  switch (modeloPBU) {
    case "isbic_badaro":
      return `${base} Dicho recálculo se sustenta en la aplicación conjunta del índice ISBIC y de la doctrina del fallo "Badaro" de la C.S.J.N.`;
    case "solo_isbic":
      return `${base} Dicho recálculo se sustenta exclusivamente en la aplicación del índice ISBIC.`;
    case "isbic_contra_caja":
      return `${base} Se trata de una comparación directa entre el monto liquidado por la caja y el que arroja la aplicación del índice ISBIC.`;
    default:
      return base;
  }
}

export function textoCalculosPBU(
  pbuCaja: number,
  pbuISBIC: number,
  diferenciaPBU: number,
  porcentajeConfiscatoriedadPBU: number
): string {
  return (
    `La P.B.U. era de ${formatMonto(pbuCaja)}, recalculada resulta ${formatMonto(pbuISBIC)}, ` +
    `arrojando una diferencia de ${formatMonto(diferenciaPBU)} (${formatPorcentaje(porcentajeConfiscatoriedadPBU)} de confiscatoriedad).`
  );
}

// --- Textos CONDICIONALES: PC / PAP -----------------------------------------

export function textoHechosPCPAP(
  pcInicial: number,
  pcRecalculada: number,
  papInicial: number,
  papRecalculada: number
): string {
  return (
    `Asimismo, la Prestación Compensatoria (P.C.) liquidada de ${formatMonto(pcInicial)} debe recalcularse en ${formatMonto(pcRecalculada)}, ` +
    `y la Prestación Adicional por Permanencia (P.A.P.) liquidada de ${formatMonto(papInicial)} debe recalcularse en ${formatMonto(papRecalculada)}.`
  );
}

export function textoCalculosPCPAP(
  pcInicial: number,
  pcRecalculada: number,
  papInicial: number,
  papRecalculada: number
): string {
  const diferenciaPC = pcRecalculada - pcInicial;
  const diferenciaPAP = papRecalculada - papInicial;
  return (
    `La diferencia resultante en la P.C. asciende a ${formatMonto(diferenciaPC)}, y en la P.A.P. a ${formatMonto(diferenciaPAP)}.`
  );
}

// --- Texto CONDICIONAL: excedente de 30 años --------------------------------

export function textoExcedente(
  totalAnosAportados: number,
  excedenteAnos: number,
  porcentajePlusExcedente: number
): string {
  return (
    `La parte actora trabajó ${totalAnosAportados} años, con un excedente de ${excedenteAnos} años sobre el mínimo legal ` +
    `de 30, lo que implica un adicional del ${formatPorcentaje(porcentajePlusExcedente)} sobre el haber.`
  );
}

// --- Textos CONDICIONALES: movilidad -----------------------------------------

export const textoObjetoMovilidadBadaro =
  'Asimismo, se reclama la aplicación de un índice de movilidad justo y razonable, conforme la doctrina sentada por la C.S.J.N. in re "Badaro".';

export function textoHechosMovilidadBadaro(): string {
  return 'Con relación a la movilidad del haber, corresponde su recálculo conforme la doctrina sentada por la C.S.J.N. in re "Badaro", por resultar el índice aplicado por el organismo demandado insuficiente para preservar el valor del haber.';
}

export function textoHechosMovilidadSuspension2020(
  haberFeb2020: number,
  haberDic2020: number,
  porcentajeIncrementoMovilidad2020: number
): string {
  return (
    `Con motivo de la suspensión de la movilidad previsional dispuesta por el Poder Ejecutivo Nacional durante el año 2020, ` +
    `el haber que ascendía a ${formatMonto(haberFeb2020)} en febrero de 2020 pasó a ${formatMonto(haberDic2020)} en diciembre de 2020, ` +
    `lo que representa un incremento del ${formatPorcentaje(porcentajeIncrementoMovilidad2020)}, insuficiente frente al que hubiera correspondido de no mediar la suspensión.`
  );
}

export function textoCalculosMovilidad2020(
  haberLey27426: number,
  haberDic2020: number,
  diferenciaMovilidad2020: number,
  porcentajeQuitaMovilidad: number
): string {
  return (
    `El haber que hubiera correspondido percibir de aplicarse la fórmula de movilidad de la Ley N.º 27.426 ascendía a ${formatMonto(haberLey27426)}, ` +
    `frente a los ${formatMonto(haberDic2020)} efectivamente liquidados, arrojando una diferencia de ${formatMonto(diferenciaMovilidad2020)} ` +
    `(${formatPorcentaje(porcentajeQuitaMovilidad)} de quita).`
  );
}

export function textoHechosMovilidadLey27609(): string {
  return "Se reclama, asimismo, la comparación y eventual aplicación del régimen de movilidad de la Ley N.º 27.609, en cuanto resulte más beneficioso para la parte actora.";
}

export function textoCalculosMovilidadLey27609(haberLey27609: number, diferenciaMovilidadLey27609: number): string {
  return (
    `El haber que hubiera correspondido percibir bajo el régimen de la Ley N.º 27.609 asciende a ${formatMonto(haberLey27609)}, ` +
    `resultando una diferencia de ${formatMonto(diferenciaMovilidadLey27609)} respecto del efectivamente percibido.`
  );
}

export const textoHechosDecreto27424 =
  "Se deja planteada, asimismo, la aplicación del Decreto N.º 274/24 como fundamento adicional o alternativo del reclamo de movilidad.";

// --- Texto CONDICIONAL: Reparación Histórica --------------------------------

export function textoReparacionHistorica(estado: DemandaFlags["aceptoReparacionHistorica"]): string {
  if (estado === "si") {
    return "Se deja constancia de que la parte actora adhirió al Programa Nacional de Reparación Histórica, circunscribiéndose el presente reclamo a las diferencias no cubiertas por dicho acuerdo.";
  }
  if (estado === "no") {
    return "Se deja constancia de que la parte actora rechazó expresamente la propuesta formulada en el marco del Programa Nacional de Reparación Histórica.";
  }
  return "";
}

// --- Texto CONDICIONAL: servicios autónomos ----------------------------------

export function textoHechosAutonomos(periodosAutonomos: string | undefined): string {
  return (
    `La parte actora prestó, además, servicios en carácter autónomo durante los siguientes períodos y categorías: ` +
    `${periodosAutonomos ?? "(sin detalle)"}.`
  );
}

export function textoCalculosAutonomos(promedioAnses: number, promedioRecalcAutonomo: number, diferenciaAutonomos: number): string {
  return (
    `El promedio de remuneraciones autónomas considerado por ANSES fue de ${formatMonto(promedioAnses)}, mientras que, recalculado, ` +
    `asciende a ${formatMonto(promedioRecalcAutonomo)}, arrojando una diferencia de ${formatMonto(diferenciaAutonomos)}.`
  );
}

// --- Texto CONDICIONAL: derecho específico (tope art. 9 ley 24.463) --------

export const textoDerechoTopeArt9 =
  "Se impugna por inconstitucional el tope previsto por el art. 9 de la Ley N.º 24.463, en cuanto su aplicación al caso concreto importa una confiscación del haber jubilatorio, en violación de los arts. 14 bis y 17 de la Constitución Nacional.";

// --- Textos CONDICIONALES: petitorio -----------------------------------------

export const textoPetitorioInconstitucionalidadTope =
  "Se declare la inconstitucionalidad del art. 9 de la Ley N.º 24.463 en su aplicación al presente caso.";

export const textoPetitorioExencionGanancias =
  "Se declare la exención del impuesto a las ganancias respecto de las diferencias reclamadas en autos.";

// --- Texto DINÁMICO: cálculo final -------------------------------------------

export function textoCalculosFinal(
  haberDeCajaTotal: number,
  haberReajustado: number,
  diferenciaHaberTotal: number,
  porcentajeConfiscatoriedadTotal: number
): string {
  return (
    `En síntesis, el haber liquidado por la caja otorgante asciende a ${formatMonto(haberDeCajaTotal)}, mientras que, ` +
    `reajustado conforme lo aquí reclamado, resulta de ${formatMonto(haberReajustado)}, arrojando una diferencia de ` +
    `${formatMonto(diferenciaHaberTotal)}, equivalente a un ${formatPorcentaje(porcentajeConfiscatoriedadTotal)} de confiscatoriedad.`
  );
}

export function textoCalculosConfiscatoriedadFinal(
  diferenciaFinalConfiscatoria: number,
  porcentajeConfiscatoriedadFinal: number
): string {
  return (
    `Comparado el haber reajustado con el efectivamente percibido en la actualidad, la diferencia asciende a ` +
    `${formatMonto(diferenciaFinalConfiscatoria)}, lo que representa un ${formatPorcentaje(porcentajeConfiscatoriedadFinal)} de confiscatoriedad.`
  );
}
