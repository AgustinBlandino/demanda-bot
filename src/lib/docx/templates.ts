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
    "En virtud de lo dispuesto por el art. 13, inc. f) de la ley 23.898 esta causa se encuentra exenta de tributar tasa de justicia.-",

  // Costas — en el original (sección VIII) no es un párrafo genérico: es el
  // alegato completo de inconstitucionalidad del art. 3 del Decreto 157/18
  // (honorarios/costas), copiado tal cual.
  costas:
    'El artículo 3 del decreto de necesidad y urgencia 157/2018, derogó el artículo 36 de la ley 27.423, habiendo interpretado el Poder Ejecutivo Nacional a través de él, que la ley 27.423 era contraria a lo normado por la Ley 24.463 de Solidaridad Previsional, sin ponderar que el legislador, al sancionar la nueva ley de honorarios, había manifestado expresamente su voluntad de volver a aplicar el principio general de la derrota en estos casos, no habiendo un caso de necesidad y urgencia que ameritara el dictado del decreto. Asimismo, el Poder Ejecutivo nada objetó respecto del artículo 36 de la ley 27.423 en la oportunidad prevista en la Constitución Nacional para vetarla, todo lo cual fue recogido por el Dictamen del Procurador, al que remitió la C.S.J.N. el 22/6/23, en autos: "Morales, Blanca Azucena c/ ANSES s/ impugnación del acto administrativo" (FCR 21049166/2011/CS1). Allí, confirmó la declaración de inconstitucionalidad del art. 3 del DNU 157/18, restituyendo la vigencia al art. 36 de la ley 27.423 que reza: "En las causas de seguridad social los honorarios se regularán sobre el monto de las prestaciones debidas. Las costas se impondrán de acuerdo a lo normado por el Código Procesal Civil y Comercial de la Nación, en la parte general, libro 1, título II, capítulo V, con excepción de aquellos casos en que los jubilados, pensionados, afiliados o sus causahabientes resultaren vencidos, en cuyo caso se impondrán las costas en el orden causado". Agregó que el Poder Ejecutivo nada objetó respecto del artículo 36 de la ley 27.423 en la oportunidad prevista en la Constitución Nacional para vetarla, es decir, al observar dicha norma mediante el decreto 1077/2017 y que no se verificaba la existencia de circunstancias excepcionales exigida por el artículo 99, inciso 3, de la Constitución Nacional para su validez. Además, entendió de aplicación inmediata la modificación operada por el art. 36 de la ley 27.423. Por ende, pido se declare la inconstitucionalidad del art. 3 del decreto 157/18 y se impongan las costas a la demandada.-',

  derechoGeneral:
    "La presente demanda se apoya en los arts. 14 bis, 16, 17, 18, 28 C.N., ley 18.037, 24.241, entre otras y demás derecho y jurisprudencia aplicables.",

  // Caso Federal — todo el párrafo va sin negrita (ver DEMANDA_MODELO.docx:
  // el run es uniforme, no hay tramo en negrita como se asumía antes).
  casoFederal:
    "Para el supuesto que V.S. no hiciera lugar a la demanda interpuesta, en base al artículo 14 de la ley 48, hago expresa reserva del caso federal artículos 16, 14, 14 bis, 75, inc. 22, 17 y 18 de nuestra Carta Magna.",

  // Petitorio (parte fija, sin los pedidos condicionales de tope/exención de
  // ganancias) — se numeran dinámicamente en sections.ts porque la posición de
  // los ítems condicionales corre la numeración.
  petitorioIntro: "Por todo lo expuesto, solicito:",

  // Los cinco ítems del petitorio del modelo, en su orden. El ítem 3 es
  // genérico y cubre todos los planteos de inconstitucionalidad del escrito
  // (art. 22, art. 3 DNU 157/18, art. 9 si aplica, ganancias si aplica), por eso
  // no hay ítems condicionales extra: así está en DEMANDA_MODELO.docx.
  petitorioBase: [
    "Se nos tenga por presentados en el carácter invocado, por parte y por constituido el domicilio.",
    "Se tengan presentes los hechos descriptos, la prueba ofrecida, la reserva del caso federal y las autorizaciones conferidas.-",
    "Se haga lugar a los planteos de inconstitucionalidad formulados.-",
    "En virtud de lo manifestado y la liquidación acompañada, solicito se redetermine el haber inicial, se reajuste el haber de mi mandante en forma inmediata y se abonen las retroactividades reclamadas con más sus intereses y hasta su efectivo pago.",
    "Oportunamente, se haga lugar a la demanda entablada en todas sus partes con expresa imposición de costas a la contraria.-",
  ],

  // Cierre — fórmula de cierre estándar de todo escrito judicial argentino,
  // fija e idéntica en todas las demandas. Va después del Petitorio, sin numeral.
  cierre: {
    proveer: "PROVEER DE CONFORMIDAD",
    seraJusticia: "SERÁ JUSTICIA",
  },

  objetoIntro:
    "En el carácter precedentemente invocado, vengo a incoar demanda contra la Administración Nacional de la Seguridad Social, con domicilio en Av. Paseo Colón 329, P. 7 de la Ciudad Autónoma de Buenos Aires, a fin de que:",

  // Objeto (c): recomposición por la suspensión de movilidad 2020 — solo si
  // flags.movilidadSuspension2020.
  objetoMovilidad2020:
    "Se ordene la recomposición del haber por la suspensión de la movilidad durante el año 2020, de acuerdo a la ley 27.426.-",

  // Objeto (d): exención de ganancias — solo si flags.exencionGanancias.
  objetoExencionGanancias: "Se declare la exención del impuesto a las ganancias.-",

  calculosIntroTitulo:
    "A los fines de ilustrar a V.S. sobre la entidad económica del reclamo, se detallan a continuación los cálculos correspondientes:",

  habilitacionInstanciaIntro: "Los requisitos para tener por habilitada la instancia judicial se encuentran cumplidos.",

  // Hechos — párrafos de alegato fijo que van después del relato dinámico del
  // beneficio y antes de "A) RECÁLCULO DEL HABER INICIAL" (ver DEMANDA_MODELO.docx,
  // sección VI). Son idénticos en toda demanda de reajuste: el planteo de falta de
  // movilidad y la respuesta al planteo de caducidad que opone habitualmente ANSES.
  hechosAlegato: [
    "Desde el otorgamiento de la prestación no se le han ajustado sus haberes en la proporción adecuada y no se ha actualizado debidamente la PBU, conforme puede verificarse en la liquidación de ANSES que se acompaña, ni las remuneraciones y categorías tenidas en cuenta para establecer el promedio base de la PC y PAP. Si bien el art. 14 bis de la C.N. encierra la exigencia constitucional de otorgar jubilaciones móviles, pese al aumento notorio en el costo de vida y en las remuneraciones de todos los trabajadores, no se han incrementado los haberes de mi conferente en la misma medida, dejando de cumplir la prestación con su carácter sustitutivo y con la debida proporcionalidad con el haber de actividad, produciendo una disminución injustificada en su nivel de vida, violentándose su derecho de propiedad (art. 17 CN), a una jubilación móvil y a una seguridad social integral (art. 14 bis CN).-",
    "La demandada afirma que no puede cuestionarse el recálculo del haber inicial porque mi mandante no efectuó el reclamo al momento de otorgársele el beneficio, habiendo transcurrido el plazo que la ley de procedimientos administrativos fija para su impugnación.",
    "Cabe resaltar que la jubilación es una obligación de tracto sucesivo, renovándose con cada pago la posibilidad de cuestionar su cálculo. Asimismo, en virtud de lo dispuesto por el art. 82 de la ley 18037, al cual remite el art. 168 de la ley 24.241, la imprescriptibilidad del derecho a los beneficios acordados por las leyes de jubilaciones y pensiones, impide la caducidad para pedir la revisión del haber. En particular, la incorrecta liquidación de haberes previsionales es uno de los supuestos en que no hay término de caducidad que obstaculice el reclamo de su reajuste (conforme C.S.J.N., R.460.XXXVIII. R.O. “Ruidiaz, José Luis c/ ANSeS s/impugnación fecha inicial de pago”, 7/12/2010).",
    "En el reclamo administrativo, lo que se cuestiona, es la inconstitucionalidad de las normas en base a las cuales se determinó el haber inicial y su movilidad posterior, tópicos de competencia del Poder Judicial, como lo reconoce la propia accionada en la resolución, los que se proceden a tratar seguidamente.-",
  ],

  // Hechos C) TOPES — subsección "1.-INCONSTITUCIONALIDAD DEL ART. 9 DE LA LEY
  // 24.463" del modelo. Solo si flags.topeArt9Ley24463.
  topesSubtitulo: "1.- INCONSTITUCIONALIDAD DEL ART. 9 DE LA LEY 24.463",
  topesArt9: [
    "Para el caso que resultara de aplicación el tope del art. 9 de la ley 24.463, solicito su inconstitucionalidad, por importar una violación del derecho de propiedad de mi representado (art. 17 de la C.N.), al confiscarse parte del haber al que tendría derecho, conforme lo establecido por la C.S.J.N. en los autos: “Actis Caporale” y “Túdor, Enrique José”, afectándose también el principio de sustitución y proporcionalidad.",
    "La Corte Suprema de la Nación, ha expresado en la causa “Chocobar, Sixto Celestino”, que los topes son legales siempre que su aplicación no derive en un acto confiscatorio. También, este Tribunal, ha condicionado la reducción de las prestaciones por razones de orden público e interés general a que “la disminución no se traduzca en un desequilibrio de la razonable proporción que debe existir entre las situaciones de actividad y pasividad y que no afecte el nivel de vida del beneficiario en forma confiscatoria o injustamente desproporcionada” (“Zárate”, 13/8/81).",
  ],

  // IX.- Inconstitucionalidad del art. 22 de la ley 24.463 — sección fija
  // completa del modelo. Se incluye siempre (el art. 22 ya se impugna en el
  // Objeto b, que es fijo).
  inconstitucionalidadArt22: [
    "Adentrándonos en el tópico relativo a la inconstitucionalidad del art. 22 de la ley 24.463, modificado por la ley 26.153, es contrario a la Carta Magna, puesto que el pago de la deuda reconocida por sentencia continúa quedando a voluntad del Poder Ejecutivo, quien la abonará, si alcanza el presupuesto del año correspondiente en que se produce la recepción del expediente administrativo. En caso negativo, el Jefe de Gabinete de Ministros podrá disponer ampliaciones o reestructuraciones presupuestarias con el objeto de asegurar el pago en el plazo indicado. De lo expuesto surge que, una de las partes, la ANSES, decide el plazo de pago, lo cual violenta la igualdad procesal y el principio de separación de poderes, que hace al sistema republicano de gobierno adoptada en el art. 1 de la C.N., al subordinar la ejecución de una sentencia judicial a la decisión del Poder Legislativo y Ejecutivo. Asimismo, colisiona con la garantía de igualdad ante la ley que establece el art. 16 de la Constitución Nacional ya que se trata de una norma sólo aplicable a las deudas previsionales y no para todos los acreedores del Estado, no habiendo diferencias en la situación entre la deuda previsional y otro tipo de deudas, que ameriten un trato discriminatorio, cuando el acreedor es un jubilado. Sin perjuicio de ello y, en todo caso, el plazo de pago a mi conferente debería ser más breve y determinado por el juez. La parte actora es una persona de avanzada edad y, la demora en el cumplimiento de la sentencia lo perjudicaría enormemente, ya que lo obligaría a vivir en peores condiciones y con menores ingresos que si el Estado Nacional le abonara en tiempo oportuno lo que le adeuda, poniendo en peligro su percepción en vida y el derecho de gozar de estas sumas, en atención a la expectativa de vida.",
    "Cabe señalar que, los jueces en su totalidad, en casos en que el demandado no es ANSES nunca disponen un plazo de cumplimiento de 120 días por ser sobradamente extenso, injusto, perjudicial para la vencedora y, por tanto, desequilibrado entre las partes intervinientes en el proceso. Además, es función del juez y no del demandado ni del Congreso Nacional, fijar el plazo de cumplimiento, en virtud del art. 163, inc. 7 del CPCCN.-",
    "El artículo 22 de la ley 24.463, modificado por ley 26153 colisiona, en aquellos casos en que este organismo previsional es demandado, con el art. 34, inc. C) del CPCC que establece el deber del juez de “mantener la igualdad de las partes en el proceso.”",
    "En otro orden de ideas, al quedar el pago supeditado a la voluntad del acreedor –el P.E.N.-, se violenta, además del sistema republicano de gobierno, el derecho de defensa, la igualdad en general y, en el proceso en particular y el derecho de propiedad de mi representado (arts. 18, 16 y 17 de la C.N.). La ANSES continuaría confiscando parte de sus haberes jubilatorios, en principio, durante 120 días hábiles, desde la notificación de la sentencia firme y, si se agotaran las partidas presupuestarias, el Jefe de Gabinete, podrá, si quiere y si tiene ganas, disponer ampliaciones o restructuraciones presupuestarias con el objeto de asegurar el pago en el plazo indicado. Caso contrario, seguirá confiscando el dinero de mi mandante.-",
    "Debe destacarse que la sentencia, para que sea justa debe ser efectiva y que, para que sea efectiva, su cumplimiento debe ser oportuno y expeditivo. La oportunidad y la justicia hacen que un anciano, cuya jubilación se mantuvo mal liquidada desde el inicio, tenga acceso rápido a la jubilación que le corresponde y a un nivel de vida acorde a la misma.",
    "Por los fundamentos expuestos, solicito se declare la inconstitucionalidad del art. 22 de la ley 24463, modificado por la ley 26153 y se fije un plazo de cumplimiento de la sentencia no discriminatorio, acorde a derecho y a una justicia independiente y oportuna.-",
  ],

  // XI.- Tasa de interés aplicable — sección fija del modelo.
  tasaInteres:
    "En atención a que se trata de un crédito de naturaleza alimentaria, a la crisis económica por la que atraviesa el país y la creciente inflación, a fin de lograr una justa composición de lo adeudado, V.S. fije como tasa de interés a aplicar la tasa activa de Banco Nación, conforme la facultad discrecional que al respecto reconoció la C.S.J.N. en “Bco. Sudameris c/ Belcam S.A.” (17/5/94), capitalizable.-",

  // XII.- Prueba — rótulos fijos de los tres tipos de prueba del modelo.
  pruebaDocumentalTitulo: "A) DOCUMENTAL:",
  pruebaAdjuntaTitulo: "I. ADJUNTA CON LA DEMANDA:",
  pruebaEnPoderTitulo: "II. DOCUMENTAL EN PODER DE LA DEMANDADA:",
  pruebaInformativaTitulo: "B) INFORMATIVA:",
  pruebaPericial:
    "C) PERICIAL (en subsidio): Para el caso que V.S. lo estime necesario, solicito en forma subsidiaria, se designe perito contador único de oficio, a fin de que consultando el expte. administrativo, recalcule el haber inicial del causante, de acuerdo con la ley 24.241, actualizando las remuneraciones base del promedio para la P.C. y P.A.P. por el ISBIC hasta el 28/2/09 y, luego por ley 26.417, sin aplicación del tope del art. 14, inc. 2 de la Res. 6/09, incluyéndose en los salarios los rubros no remunerativos. Respecto de la PBU deberá utilizar el ISBIC hasta el 28/2/09 y, luego la ley 26.417 hasta la fecha de adquisición del derecho. Posteriormente, determinado el haber inicial (PBU, PAP y PC) le aplicará los aumentos generales de la ley 26.417 hasta el 30/6/18 y, luego la movilidad de la ley 27.426 hasta el 31/12/2020, luego los aumentos generales hasta el 31/12/2021 y, desde allí el IPC, siempre que fuera superior a los incrementos otorgados. Asimismo, establecerá las diferencias y retroactividades devengadas con más sus intereses tasa activa al momento de realizar la liquidación.-",
} as const;

// --- Texto FIJO: X.- Impuesto a las Ganancias -------------------------------
// Sección completa del modelo, se incluye solo si flags.exencionGanancias.
// El último párrafo es dinámico (edad y género del actor), por eso la sección
// se arma en dos partes: estos párrafos fijos + textoGananciasCierre().

export const TEXTOS_GANANCIAS: readonly string[] = [
  "Para el caso que se pretendiera aplicar un descuento sobre las diferencias e intereses retroactivas o deducción sobre el haber mensual, peticiono su exención, habida cuenta que una deducción de este cariz deviene improcedente a todas luces, ya que no representan una ganancia para el actor sino un retorno social.",
  "En cuanto a las diferencias e intereses, siendo un monto que se originó por la actualización de un crédito, se encuentra exento del impuesto a las ganancias, por aplicación del inc. v), de la ley 20.628, lo que solicito así se declare.",
  "La Sala I, ha puntualizado en los autos: “Castiñeira, Darma Emilia” que los montos provenientes de actualizaciones de créditos de cualquier origen o naturaleza están exentos del pago del impuesto a las Ganancias. Así, también, lo estableció la misma sala, el 4/4/08, en “Galliano, Gregorio c/ Anses s/ Reajustes Varios”, en el que indicó que: “Es simplemente el reconocimiento que hace la sociedad a favor de las personas en pasividad para que, puedan mantener el mismo grado de dignidad en la vejez con el gozo de dinero destinados a sufragar necesidades existenciales. Este dinero que cobra la actora en concepto de prestación previsional es una forma de distribuir la riqueza compuesta por el capital solidario de la sociedad a través de los aportes y contribuciones, sumas determinadas por el presupuesto, etc. y que, como lo dijimos, es el reconocimiento que la sociedad hace para que quien está en estado de pasividad pueda percibir dinero para vivir decorosamente. La legislación se ha esmerado en darle a estas sumas dinerarias características especiales y un sistema protectorio singular como queda plasmado en el art. 14 de la ley 24.241. Con estas consideraciones, debemos llegar a la ineludible conclusión que lo que percibe la actora no es ganancia —que podría ser el hecho imponible— sino un retorno social que indudablemente fue precedido por sistemas impositivos, como ser los determinados para los impuestos de cuarta categoría, entre otros. Querer gravar situaciones como las de autos con impuestos es afectar el principio rector en esta materia de non bis in idem y, lo que es peor, gravar impositivamente una prestación de carácter social.”",
  "En igual sentido se ha pronunciado la Sala II en autos: “Vicente, Elisa Nélida c/ ANSeS s/ Ejecución” (Sentencia interlocutoria del 26/01/10), ratificada en autos “Bunge, Héctor Justino Domingo c/ A.N.Se.S. s/ Reajustes varios” (31/03/14) y la Sala III en: “Macri, Francisco c/ ANSeS s/ Ejecución Previsional” (Sentencia interlocutoria del 28/12/09), entre muchos otros.-",
  "La Corte Suprema de Justicia de la Nación se expidió en la causa “García, María Isabel c/ AFIP s/ Acción meramente declarativa de inconstitucionalidad” del 26.03.2019, ordenando que hasta que el Congreso Nacional legisle sobre el punto, no corresponde retener suma alguna en concepto de impuesto a las ganancias sobre la prestación previsional (consid. 24), razón por la que solicito se aplique la doctrina del Máximo Tribunal al caso de autos, declarándose la inconstitucionalidad del art. 23, inc. c); 79, inc. c); 81 y 90 de la ley 20.628, texto según leyes 27.346 y 27.430 y concordantes. En este precedente, el Tribunal Supremo remarcó que, si bien el Congreso tiene la atribución de elegir los objetos imponibles, ello es con la limitación de no infringir principios constitucionales.",
  "El Tribunal Cimero dijo en el fallo mencionado que: “En materia impositiva, el principio de igualdad no solo exige la creación de categorías tributarias razonables…sino que también prohíbe la posibilidad de unificar las consecuencias tributarias para situaciones que en la realidad son distintas…es tan injusto gravar en distinta forma a quienes tienen iguales medios como imponer la misma contribución a quienes están en desigual situación…”",
  "La C.S.J.N. remarcó la obligación que tiene el Estado de establecer medidas progresivas que protejan a grupos vulnerables, como los ancianos y los discapacitados. Expresó sobre el art. 14 bis que, la idea fundamental que emerge de este texto -al establecer que el Estado otorgará los beneficios de la seguridad social que tendrá carácter de integral e irrenunciable- es la de procurar a los trabajadores los medios para atender a sus necesidades cuando en razón de su avanzada edad evidencien una disminución de su capacidad de ganancia…de modo especial…los ancianos y las personas con discapacidad. Sobre ellos la Norma Fundamental argentina encomienda al Congreso de la Nación “Legislar y promover medidas de acción positiva que garanticen la igualdad real de oportunidades y de trato, y el pleno goce y ejercicio de los derechos reconocidos por esta Constitución y por los tratados internacionales vigentes sobre derechos humanos…” (art. 75, inc. 23).",
  "Por otra parte, la Corte se encargó de aclarar que: “En esas condiciones el estándar de revisión judicial históricamente adoptado por esta Corte, según el cual los términos cuantitativos de la pretensión fiscal solo deben ser invalidados en caso de confiscación, no permite dar una adecuada respuesta a la protección constitucional de contribuyentes como los anteriormente descriptos. Ello no supone desterrar el criterio de la “no confiscatoriedad” del tributo como pauta para evaluar la adecuación cuantitativa de un gravamen a la Constitución Nacional, sino advertir que tal examen de validez, centrado exclusivamente en la capacidad contributiva potencial del contribuyente, ignora otras variables necesarias, fijadas por el propio texto constitucional, para tutelar a quienes se encuentran en tan excepcional situación.”",
  "El criterio del Supremo Tribunal expuesto en “García”, fue reiterado en diferentes pronunciamientos colectivos dictados el 7.5.19, en causa: “Godoy Ramón Estebán” y el 28.5.19: en las causas “Kloster, María Guadalupe”, “Ortiz de Pierola, Emilia” y “Rossi María Luisa”, entre varias.-",
  "La ley 27.617, que introdujo modificaciones en la ley de impuesto a las ganancias, tampoco realiza las distinciones que menciona la Corte Suprema en cuanto al impacto que el tributo ocasiona de acuerdo a la vulnerabilidad del contribuyente y permanece con el mismo criterio patrimonial, no cumpliendo con los parámetros que el Tribunal estableció para que la normativa se ajuste a la Constitución Nacional.",
];

// Cierre de la sección de ganancias — dinámico: invoca la edad del actor como
// factor de vulnerabilidad, tal como el modelo.
export function textoGananciasCierre(genero: Genero, edadActual: number): string {
  const articulo = genero === "femenino" ? "la actora" : "el actor";
  const coloca = genero === "femenino" ? "la coloca" : "lo coloca";
  return (
    `Por los motivos detallados y, en virtud de la avanzada edad de ${articulo} (${edadActual} años), que ${coloca} ` +
    `en una situación de mayor vulnerabilidad y crecientes necesidades, peticiono se declare la exención del impuesto a las ganancias.-`
  );
}

// --- Textos DINÁMICOS: siempre presentes, con variables interpoladas -------

// Encabezamiento como tramos de texto (no un string plano): en el original el
// nombre del abogado y el del actor van en negrita, el resto de la oración no
// — ver DEMANDA_MODELO.docx.
export function encabezamientoSpans(input: DemandaInput): { text: string; bold?: boolean }[] {
  const conectorApoderado =
    input.genero === "femenino"
      ? `de la ${getTratamiento(input.genero)}`
      : `del ${getTratamiento(input.genero)}`;

  return [
    { text: `${input.nombreAbogado} `, bold: true },
    {
      text:
        `(T° ${input.tomoAbogado}, F° ${input.folioAbogado} C.P.A.C.F., ` +
        `CUIT Nº ${input.cuitAbogado}, DNI Nº ${input.dniAbogado}, ${input.condicionIvaAbogado}), ` +
        `${getLetradoTexto(input.generoAbogado)} ${conectorApoderado} `,
    },
    { text: `${input.nombreCompleto} (D.U. ${input.dni})`, bold: true },
    {
      text:
        `, constituyendo domicilio procesal en ${getCuitSinGuiones(input.cuitAbogado)}, ` +
        `físico a todo evento, en ${input.domicilioEstudio}, a V.S. me presento y digo:`,
    },
  ];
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
    `con fecha ${formatFecha(input.fechaAdquisicionDerecho)} y dado de alta con fecha ${formatFecha(input.fechaAlta)}.`
  );
}

// --- Texto FIJO + DINÁMICO: Habilitación de la Instancia --------------------
// Siempre presente, no depende de flags (ver DEMANDA_MODELO.docx: "V.-
// HABILITACIÓN DE LA INSTANCIA"). Acredita el agotamiento de la vía
// administrativa con los datos del paso 7 del formulario.

export function textoHabilitacionInstancia(input: DemandaInput): string {
  const resolucion =
    input.numeroResolucionDenegatoria && input.fechaRegistro
      ? ` y la resolución denegatoria n° ${input.numeroResolucionDenegatoria} registrada el ${formatFecha(input.fechaRegistro)}` +
        (input.fechaEntregaEncasillero
          ? `, entregada el ${formatFecha(input.fechaEntregaEncasillero)} (ver sobre)`
          : "")
      : "";
  // Segundo tramo: pedido de oficio para el caso de que ANSES oponga
  // extemporaneidad — solo si se cargó el expediente de reajuste, que es el que
  // se pide remitir (ver DEMANDA_MODELO.docx, sección V).
  const oficio = input.numeroExpedienteReajuste
    ? ` Para el caso que la demandada opusiera que la presente fue interpuesta en tiempo inoportuno, solicito se le libre ` +
      `oficio a la ANSES a fin de que remita las actuaciones administrativas n° ${input.numeroExpedienteReajuste}.-`
    : "";
  return (
    `Con el reclamo administrativo del ${formatFecha(input.fechaReclamo)}${resolucion}, se acredita el agotamiento de la vía ` +
    `administrativa y la presentación de la demanda en tiempo oportuno, dentro de los 180 días hábiles de notificada la misma.` +
    oficio
  );
}

// --- Textos de la sección XII.- PRUEBA ---------------------------------------
// El modelo lista la documental concreta de ese expediente; acá se arma la
// lista con los expedientes y constancias que el formulario sí conoce.

export function textoPruebaAdjunta(input: DemandaInput, flags: DemandaFlags): string {
  const items: string[] = [
    "Sobre con sello del correo que contenía la resolución denegatoria.",
    `Expediente administrativo de jubilación (${input.numeroExpedienteJubilacion}, beneficio n° ${input.numeroBeneficio}), descargado desde la página de la ANSES.`,
  ];
  if (input.numeroExpedienteReajuste) {
    items.push(
      `Expediente administrativo de reajuste (${input.numeroExpedienteReajuste}), descargado desde la página de la ANSES.`
    );
  }
  if (input.numeroExpedienteReconocimientoServicios) {
    items.push(
      `Expediente administrativo de reconocimiento de servicios n° ${input.numeroExpedienteReconocimientoServicios}, descargado desde la página de la ANSES.`
    );
  }
  items.push(
    `Constancia de CUIL de ${pronombreActor(input.genero)}.`,
    "Consulta en la página de ANSES sobre propuesta de Reparación Histórica.",
    "Recibos de haberes jubilatorios.",
    "Liquidaciones practicadas: redeterminación del haber inicial, del haber reajustado y de las retroactividades reclamadas.",
    "Poder.",
    "Constancia de pago de bono profesional.-"
  );
  if (flags.esAutonomo) {
    items.splice(items.length - 2, 0, "Constancias de aportes por servicios autónomos.");
  }
  return items.map((item, i) => `${i + 1}) ${item}`).join(" ");
}

export function textoPruebaEnPoder(input: DemandaInput): string {
  const expedientes = [
    input.numeroExpedienteJubilacion,
    input.numeroExpedienteReajuste,
    input.numeroExpedienteReconocimientoServicios,
  ].filter((e): e is string => Boolean(e));
  return (
    `En caso que V.S. considere que la documentación acompañada con la demanda no es suficiente o la demandada negare su ` +
    `autenticidad, solicito que se intime al organismo demandado para que, en el plazo perentorio que se fije acompañe las ` +
    `actuaciones administrativas relacionadas con la jubilación de ${pronombreActor(input.genero)}: ${expedientes.join("; ")}.-`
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
  // Cláusulas verbatim del original (sección II.b) — no se agrega "el"/"los"
  // delante de cada una, tal como está redactado el documento real.
  // La primera usa "del" (contracción de "de" + "el") aparte para evitar el
  // "de el" gramaticalmente incorrecto al anteponerla al listado.
  const primeraClausula = `del art. 22${flags.topeArt9Ley24463 ? " y 9" : ""} de la ley 24.463`;
  const restoClausulas: string[] = [
    "art. 3 del Decreto 157/18",
    "art. 20 de la ley 24.241",
    "4 de la ley 26.417",
    "art. 5 de la Res. SSS 6/09 y demás normas reglamentarias",
    "art. 24 de la ley 24.241, sustituido por el art. 12 de la ley 26.417",
    "art. 30 de la ley 24.241 y normas reglamentarias",
    "Decreto 807/16",
  ];
  if (flags.ley27609) restoClausulas.push("arts. 1 y 2 de la ley 27.609");
  if (flags.decreto27424) restoClausulas.push("Decreto 274/2024");

  return `Se decrete la inconstitucionalidad ${primeraClausula}, ${joinConY(restoClausulas)}.-`;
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

// --- Texto FIJO: Reparación Histórica ---------------------------------------
// Texto único, verbatim de DEMANDA_MODELO.docx. No varía con
// `aceptoReparacionHistorica`: las redacciones para "adhirió" y "rechazó" que
// había antes estaban inventadas (no tienen respaldo en el modelo) y se
// eliminaron por decisión del usuario. La sección nunca se omite.
export const TEXTO_REPARACION_HISTORICA =
  "Informo que la parte actora no ha recibido propuesta de reparación histórica en el marco de la ley 27.260 (ver constancia), lo que solicito se tenga presente a sus efectos.-";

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

// El planteo del tope del art. 9 (antes un párrafo propio inventado) vive ahora
// en TEXTOS_FIJOS.topesArt9, con el texto del modelo, dentro de Hechos C) TOPES.
// Los pedidos condicionales del petitorio se reemplazaron por el ítem genérico
// "Se haga lugar a los planteos de inconstitucionalidad formulados.-" del modelo.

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
