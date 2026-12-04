// Chatbot de Café Cumbre: funciona 100 % en el navegador, sin API ni servidor.
//
// Cómo "entiende" Lía:
//   1. Normaliza el mensaje (minúsculas, sin tildes ni signos).
//   2. Compara cada palabra con listas de palabras clave para detectar la INTENCIÓN.
//      Tolera errores de ortografía con la distancia de Levenshtein ("capuchno" ≈ "capuchino").
//   3. Reconoce PRODUCTOS y CANTIDADES para dar precios o armar un pedido con el total.
//   4. Recuerda el contexto: una pregunta pendiente, los últimos productos y el pedido en curso.

// ===================== DATOS DEL NEGOCIO =====================
const INSTAGRAM = "seguraq4";
const URL_INSTAGRAM = `https://www.instagram.com/${INSTAGRAM}/`;
const URL_MENSAJE = `https://ig.me/m/${INSTAGRAM}`; // abre un mensaje directo en Instagram

// Backend en InsForge: guarda los mensajes y los pedidos confirmados.
// Usa SOLO la anon key (pública); nunca pongas aquí la admin key.
// Si url o anonKey quedan vacíos, el chat funciona igual pero no guarda nada.
const INSFORGE = {
  url: "https://tye3sgin.us-east.insforge.app",
  anonKey: "anon_a5669c3581fcb8b81b115b817080b02831f8088d5f14bb96a73bde8f9eb4f312", // clave pública: solo permite insertar
};

const PRODUCTOS = [
  { claves: ["espresso", "expreso", "expresso"], nombre: "Espresso", monto: 1500 },
  { claves: ["americano"], nombre: "Americano", monto: 1800 },
  { claves: ["chorreado", "chorreador"], nombre: "Chorreado tradicional", monto: 1900 },
  { claves: ["capuchino", "cappuccino", "capucchino", "capuccino"], nombre: "Capuchino", monto: 2300 },
  { claves: ["latte", "late"], nombre: "Latte", monto: 2500 },
  { claves: ["v60", "chemex", "metodo", "filtrado"], nombre: "Café en V60 o Chemex", monto: 2800 },
  { claves: ["cold brew", "coldbrew"], nombre: "Cold brew", monto: 2600 },
  { claves: ["frappe", "frape", "frapuchino"], nombre: "Frappé de café", monto: 3000 },
  { claves: ["limonada"], nombre: "Limonada con hierbabuena", monto: 1800 },
  { claves: ["gallo pinto", "pinto"], nombre: "Gallo pinto con huevo", monto: 3500, nota: "se sirve hasta las 11:00 a.m." },
  { claves: ["empanada"], nombre: "Empanada de queso", monto: 1400 },
  { claves: ["queque", "banano"], nombre: "Queque de banano (vegano)", monto: 1600 },
  { claves: ["croissant", "cruasan", "croisant"], nombre: "Croissant de jamón y queso", monto: 2200 },
  { claves: ["bolsa", "en grano", "molido", "340"], nombre: "Café en grano o molido (340 g)", monto: 6500 },
  { claves: ["shot", "doble"], nombre: "Shot extra de espresso", monto: 600, extra: true },
];

// Horario: día de la semana (0 = domingo) → [hora de apertura, hora de cierre]
const HORARIO = { 0: [8, 14], 1: [7, 20], 2: [7, 20], 3: [7, 20], 4: [7, 20], 5: [7, 20], 6: [8, 20] };

const TEXTO_HORARIO =
  "Nuestro horario:\n- Lunes a viernes: 7:00 a.m. a 8:00 p.m.\n- Sábado: 8:00 a.m. a 8:00 p.m.\n- Domingo: 8:00 a.m. a 2:00 p.m.";

const TEXTO_MENU =
  "Esto es lo que tenemos:\n" +
  "- Café caliente: espresso, americano, chorreado, capuchino, latte y V60/Chemex (de ₡1.500 a ₡2.800)\n" +
  "- Frías: cold brew, frappé y limonada con hierbabuena (de ₡1.800 a ₡3.000)\n" +
  "- Para comer: gallo pinto, empanada, queque de banano y croissant (de ₡1.400 a ₡3.500)\n" +
  "Puedes preguntarme un precio o hacer tu pedido aquí mismo.";

const TEXTO_AYUDA =
  "Puedo ayudarte con:\n- El menú, los precios y las promociones\n- Tomar tu pedido y calcular el total\n- El horario y la ubicación\n- Opciones veganas y reservas\n- Recomendarte qué pedir";

const ACCION_MENSAJE = { tipo: "enlace", texto: "Escribir por Instagram", url: URL_MENSAJE };

const NUMEROS = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const VERBOS_PEDIDO = ["quiero", "quisiera", "pido", "pedir", "dame", "deme", "me da", "me das", "me regala", "ordenar", "agrega", "agregar", "anade", "anadir", "sumale", "tambien", "ademas"];

// ===================== MEMORIA DE LA CONVERSACIÓN =====================
const estado = {
  esperando: null, // pregunta que Lía dejó pendiente
  ultimos: [],     // últimos productos de los que se habló (para "agregar al pedido")
  pedido: [],      // [{ producto, cantidad }]
  intencion: null, // tema del último mensaje (se guarda en InsForge)
  confirmado: null, // pedido recién confirmado { detalle, total } (se guarda en InsForge)
};

// ===================== HERRAMIENTAS DE TEXTO =====================
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // quita tildes
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Distancia de Levenshtein: cuántas letras hay que cambiar para pasar de una palabra a otra.
function distancia(a, b) {
  const fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = fila[0];
    fila[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const arriba = fila[j];
      fila[j] = Math.min(fila[j] + 1, fila[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = arriba;
    }
  }
  return fila[b.length];
}

// Palabras que el bot ya conoce: a estas no se les buscan errores de ortografía
// (así "expreso" no se confunde con "express").
let vocabulario;
function esConocida(palabra) {
  vocabulario ??= [...PRODUCTOS.flatMap((p) => p.claves), ...INTENCIONES.flatMap((i) => i.claves), ...VERBOS_PEDIDO]
    .filter((c) => !c.includes(" "));
  return vocabulario.some((c) => palabra.startsWith(c));
}

// 1 = la palabra clave aparece tal cual · 0.5 = aparece con un error de ortografía · 0 = no aparece
function coincidencia(t, clave) {
  if (new RegExp(`(^|\\s)${clave}`).test(t)) return 1;
  if (clave.includes(" ") || clave.length < 5) return 0; // las claves cortas deben ser exactas
  const tolerancia = clave.length >= 8 ? 2 : 1;
  for (const palabra of t.split(" ")) {
    if (palabra.length < 4 || esConocida(palabra)) continue;
    const d = Math.min(distancia(palabra, clave), distancia(palabra.slice(0, clave.length), clave));
    if (d <= tolerancia) return 0.5;
  }
  return 0;
}

const contiene = (t, claves) => claves.some((c) => coincidencia(t, c) > 0);
const puntaje = (t, claves) => claves.reduce((suma, c) => suma + coincidencia(t, c), 0);
const colones = (n) => "₡" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const precio = (p) => (p.extra ? "+" : "") + colones(p.monto);

// ===================== PRODUCTOS Y PEDIDOS =====================
// Busca productos en el mensaje y la cantidad escrita justo antes ("2 capuchinos", "una empanada").
function detectarProductos(t) {
  const palabras = t.split(" ");
  const encontrados = [];
  for (const producto of PRODUCTOS) {
    const clave = producto.claves.find((c) => coincidencia(t, c) > 0);
    if (!clave) continue;
    const primera = clave.split(" ")[0];
    const posicion = palabras.findIndex((p) =>
      p.startsWith(primera) || (primera.length >= 5 && distancia(p.slice(0, primera.length), primera) <= 2)
    );
    const anterior = palabras[posicion - 1];
    let cantidad = NUMEROS[anterior] ?? parseInt(anterior, 10);
    if (!(cantidad >= 1 && cantidad <= 20)) cantidad = 1;
    encontrados.push({ producto, cantidad });
  }
  return encontrados;
}

function agregarAlPedido(items) {
  for (const { producto, cantidad } of items) {
    const existente = estado.pedido.find((i) => i.producto === producto);
    if (existente) existente.cantidad += cantidad;
    else estado.pedido.push({ producto, cantidad });
  }
}

function resumenPedido() {
  const lineas = estado.pedido.map(({ producto, cantidad }) =>
    `- ${cantidad} × ${producto.nombre}: ${colones(producto.monto * cantidad)}`
  );
  const total = estado.pedido.reduce((suma, { producto, cantidad }) => suma + producto.monto * cantidad, 0);
  return `${lineas.join("\n")}\nTotal: ${colones(total)}`;
}

function respuestaPedido(prefijo) {
  return {
    texto: `${prefijo}\n\nTu pedido:\n${resumenPedido()}\n\n¿Quieres agregar algo más?`,
    opciones: ["Confirmar pedido", "Recomiéndame algo para comer", "Cancelar pedido"],
  };
}

// ===================== RECOMENDACIONES =====================
// Devuelve { texto, producto } o null si falta información.
function recomendar(t) {
  const frio = contiene(t, ["frio", "fria", "helad", "calor", "refresc", "fresco"]);
  const caliente = contiene(t, ["calient", "tibio"]);
  const noDulce = /no (muy |tan )?dulce|sin azucar|nada dulce/.test(t);
  const dulce = contiene(t, ["dulce", "postre"]) && !noDulce;
  const fuerte = contiene(t, ["fuerte", "intens", "cargad", "amarg", "despert"]);
  const suave = contiene(t, ["suave", "ligero", "cremos", "leche"]);
  const comer = contiene(t, ["comer", "hambre", "comida", "acompan", "desayun", "salado"]);

  if (comer) return { producto: "queque", texto: "Para comer te recomiendo el queque de banano (₡1.600): es el favorito de la casa y es vegano. Si prefieres algo salado, la empanada de queso (₡1.400) o el croissant de jamón y queso (₡2.200). Y antes de las 11 a.m., el gallo pinto (₡3.500) no falla." };
  if (frio && dulce) return { producto: "frappe", texto: "Si quieres algo frío y dulce, pide el frappé de café (₡3.000). Es cremoso y perfecto para el calor." };
  if (frio) return { producto: "cold brew", texto: "Para algo frío te recomiendo el cold brew (₡2.600): es suave, poco ácido y no es dulce. Si prefieres algo sin café, la limonada con hierbabuena (₡1.800) es muy refrescante." };
  if (fuerte) return { producto: "espresso", texto: "Si te gusta intenso, prueba un espresso (₡1.500). Y si quieres sentir todo el sabor de Tarrazú, pide un V60 (₡2.800), preparado al momento." };
  if (suave || dulce) return { producto: "latte", texto: "Para algo suave te va a encantar el latte (₡2.500). Puedes pedirlo con leche de avena o de almendra por +₡400." };
  if (caliente) return { producto: "chorreado", texto: "Para algo caliente y bien tico, pide el chorreado tradicional (₡1.900). Si lo quieres con leche, el capuchino (₡2.300) es un clásico." };
  return null;
}

function responderRecomendacion(r) {
  const producto = PRODUCTOS.find((p) => p.claves.includes(r.producto));
  estado.ultimos = [{ producto, cantidad: 1 }];
  return { texto: r.texto, opciones: ["Agregar al pedido", "Otra opción"] };
}

function estaAbiertoAhora() {
  const ahora = new Date();
  const [abre, cierra] = HORARIO[ahora.getDay()];
  const hora = ahora.getHours() + ahora.getMinutes() / 60;
  if (hora >= abre && hora < cierra) {
    const cierre = cierra > 12 ? `${cierra - 12}:00 p.m.` : `${cierra}:00 a.m.`;
    return `¡Sí, estamos abiertos ahora! Hoy cerramos a las ${cierre}`;
  }
  return "En este momento estamos cerrados.\n\n" + TEXTO_HORARIO;
}

// ===================== INTENCIONES =====================
// Cada intención: palabras clave + respuesta + botones sugeridos. Si hay empate, gana la que está más arriba.
const INTENCIONES = [
  {
    id: "recomendacion",
    claves: ["recomiend", "recomend", "sugier", "suger", "que pido", "que me pido", "no se que", "cual es el mejor", "favorit", "antoj", "otra opcion"],
    responder: (t) => {
      const r = recomendar(t);
      if (r) return responderRecomendacion(r);
      estado.esperando = "recomendacion";
      return { texto: "¡Con gusto te ayudo a elegir! ¿Lo quieres frío o caliente? ¿Suave o intenso? ¿O buscas algo para comer?", opciones: ["Frío", "Caliente", "Intenso", "Algo para comer"] };
    },
  },
  {
    id: "pedido",
    claves: ["pedido", "pedir", "ordenar", "encargar", "como pido"],
    responder: () => ({
      texto: "¡Puedes pedir aquí mismo! Escríbeme lo que quieres con la cantidad, por ejemplo: «quiero 2 capuchinos y una empanada». Yo calculo el total y te ayudo a enviarlo.",
      opciones: ["Quiero 2 capuchinos y una empanada", "Ver el menú"],
    }),
  },
  {
    id: "horario",
    claves: ["horario", "hora", "abren", "abierto", "abiertos", "cierran", "cerrado", "domingo", "sabado", "lunes", "feriado", "atienden"],
    opciones: ["¿Están abiertos ahora?", "¿Dónde quedan?"],
    responder: (t) => {
      if (contiene(t, ["ahora", "hoy", "en este momento", "todavia", "aun"])) return estaAbiertoAhora();
      if (contiene(t, ["domingo"])) return "Los domingos abrimos de 8:00 a.m. a 2:00 p.m.";
      if (contiene(t, ["sabado"])) return "Los sábados abrimos de 8:00 a.m. a 8:00 p.m.";
      return TEXTO_HORARIO;
    },
  },
  {
    id: "ubicacion",
    claves: ["donde", "direccion", "ubica", "llegar", "escalante", "mapa", "local", "parqueo", "quedan"],
    opciones: ["¿Cuál es el horario?", "¿Puedo llevar a mi perro?"],
    responder: () => "Estamos en Calle 33, Barrio Escalante, San José. ¡Te esperamos!",
  },
  {
    id: "vegano",
    claves: ["vegan", "vegetal", "avena", "almendra", "lactosa", "deslactosad", "sin leche"],
    opciones: ["Recomiéndame algo", "Ver el menú"],
    responder: () => "¡Sí! Todas las bebidas se pueden pedir con leche de avena o de almendra (+₡400). Para comer, el queque de banano (₡1.600) es 100 % vegano.",
  },
  {
    id: "gluten",
    claves: ["gluten", "celiac", "trigo", "alergi"],
    responder: () => ({
      texto: "Te soy honesta: por ahora no tenemos opciones de comida sin gluten. Las bebidas sí son aptas. Si tienes una alergia específica, escríbenos por mensaje directo en Instagram y te confirmamos los ingredientes.",
      acciones: [ACCION_MENSAJE],
    }),
  },
  {
    id: "humano",
    claves: ["humano", "persona", "asesor", "agente", "encargad", "hablar con alguien", "atencion al cliente"],
    responder: () => ({
      texto: `¡Claro! Escríbenos por mensaje directo en Instagram (@${INSTAGRAM}) y alguien del equipo te responde.`,
      acciones: [ACCION_MENSAJE],
    }),
  },
  {
    id: "reserva",
    claves: ["reserv", "grupo", "cumplean", "evento", "mesa para", "personas"],
    responder: () => ({
      texto: "Hacemos reservas para grupos de 6 o más personas. Escríbenos por mensaje directo en Instagram con la fecha, la hora y la cantidad de personas.",
      acciones: [ACCION_MENSAJE],
    }),
  },
  {
    id: "promo",
    claves: ["promo", "descuento", "oferta", "2x1", "especial", "estudiant", "carne", "combo", "tarjeta cumbre", "sello", "decima"],
    opciones: ["Ver el menú", "¿Cómo hago un pedido?"],
    responder: (t) => {
      if (contiene(t, ["estudiant", "carne"])) return "Los martes son de estudiantes: con tu carné vigente tienes 15 % de descuento en cualquier bebida, todo el día.";
      if (contiene(t, ["tarjeta cumbre", "sello", "decima"])) return "Con la Tarjeta Cumbre juntas un sello por cada bebida. Al completar 9 sellos, ¡la décima va por la casa!";
      return "Estas son nuestras promociones:\n- Mañanas de chorreado: chorreado + empanada por ₡2.900 (lunes a viernes, de 7:00 a 9:00 a.m.)\n- Martes de estudiantes: 15 % de descuento en bebidas con carné\n- Tarjeta Cumbre: tu décima bebida es gratis";
    },
  },
  {
    id: "pagos",
    claves: ["pago", "pagar", "sinpe", "tarjeta", "efectivo", "dolares", "aceptan"],
    responder: () => "Aceptamos efectivo, tarjeta y SINPE Móvil.",
  },
  {
    id: "express",
    claves: ["express", "domicilio", "delivery", "envio", "envian", "uber", "didi", "a la casa"],
    responder: () => "¡Sí! Puedes pedirnos por Uber Eats y DiDi Food.",
  },
  {
    id: "wifi",
    claves: ["wifi", "internet", "trabajar", "estudiar", "enchuf", "laptop", "computadora"],
    responder: () => "Tenemos WiFi gratis y enchufes en todas las mesas. Mucha gente viene a trabajar o a estudiar.",
  },
  {
    id: "mascotas",
    claves: ["perr", "mascota", "gato", "pet"],
    responder: () => "¡Claro! Nuestra terraza es pet friendly. Tu mascota es bienvenida.",
  },
  {
    id: "origen",
    claves: ["origen", "tarrazu", "tuest", "tosta", "de donde es el cafe", "finca", "altura"],
    responder: () => "Nuestro café es 100 % de altura: viene de fincas familiares de Tarrazú, a 1.600 metros. Lo tostamos nosotros mismos cada semana.",
  },
  {
    id: "instagram",
    claves: ["instagram", "insta", "redes", "red social", "seguir", "siguen", "contacto", "whatsapp", "telefono", "numero", "llamar", "correo"],
    responder: () => ({
      texto: `Nos encuentras en Instagram como @${INSTAGRAM}. Ahí publicamos el café del día y las promos, y también puedes escribirnos por mensaje directo.`,
      acciones: [{ tipo: "enlace", texto: "Ver Instagram", url: URL_INSTAGRAM }, ACCION_MENSAJE],
    }),
  },
  {
    id: "menu",
    claves: ["menu", "carta", "venden", "ofrecen", "tienen", "bebida", "comida", "comer", "cafe"],
    opciones: ["Recomiéndame algo", "¿Tienen promociones?", "¿Cómo hago un pedido?"],
    responder: () => TEXTO_MENU,
  },
  {
    id: "precio",
    claves: ["precio", "cuesta", "cuestan", "cuanto", "vale", "valen", "costo", "barato", "caro"],
    opciones: ["¿Cuánto cuesta el capuchino?", "Ver el menú"],
    responder: () => "Nuestros precios van de ₡1.400 a ₡3.500. ¿De qué producto quieres saber el precio? Por ejemplo: «¿cuánto cuesta el capuchino?».",
  },
  {
    id: "bot",
    claves: ["quien eres", "eres un bot", "eres real", "robot", "como te llamas", "tu nombre", "eres humana"],
    responder: () => "Soy Lía, la barista virtual de Café Cumbre. Soy un bot, pero me sé el menú de memoria. Si necesitas a una persona, escríbenos por Instagram.",
  },
  {
    id: "ayuda",
    claves: ["ayuda", "que puedes", "que haces", "opciones"],
    opciones: ["Ver el menú", "Recomiéndame algo", "¿Cómo hago un pedido?"],
    responder: () => TEXTO_AYUDA,
  },
  {
    id: "gracias",
    claves: ["gracias", "genial", "perfecto", "excelente", "chiva", "tuanis"],
    opciones: ["Ver el menú", "¿Tienen promociones?"],
    responder: () => "¡Con mucho gusto! ¿Te ayudo con algo más?",
  },
  {
    id: "despedida",
    claves: ["adios", "chao", "hasta luego", "nos vemos", "bye"],
    responder: () => "¡Pura vida! Te esperamos en Café Cumbre.",
  },
  {
    id: "saludo",
    claves: ["hola", "buenas", "buenos dias", "buen dia", "hey", "saludos", "pura vida", "que tal"],
    opciones: ["Ver el menú", "Recomiéndame algo", "¿Tienen promociones?"],
    responder: () => "¡Hola! ¿En qué te puedo ayudar? Puedo contarte del menú, recomendarte algo o tomar tu pedido.",
  },
];

// ===================== "CEREBRO" DEL BOT =====================
// Devuelve { texto, opciones?: [botones de respuesta rápida], acciones?: [enlaces o copiar] }
function responder(mensaje) {
  const t = normalizar(mensaje);
  estado.intencion = null;
  if (!t) return { texto: "¿Me lo escribes de nuevo?" };

  // 1. Si Lía hizo una pregunta antes, intenta usar esta respuesta para eso.
  if (estado.esperando === "recomendacion") {
    estado.esperando = null;
    const r = recomendar(t);
    estado.intencion = "recomendacion";
    if (r) return responderRecomendacion(r);
  }

  const productos = detectarProductos(t);
  const quierePedir = contiene(t, VERBOS_PEDIDO);
  estado.intencion = "pedido"; // los pasos 2 y 3 son del pedido; si no aplica, el paso 4 lo cambia

  // 2. Pedido: "quiero 2 capuchinos y una empanada"
  if (productos.length && quierePedir) {
    agregarAlPedido(productos);
    estado.ultimos = productos;
    return respuestaPedido("¡Anotado!");
  }

  if (!productos.length) {
    // "Agregar al pedido" después de una recomendación o de preguntar un precio
    const agregarUltimos = /agregar? al pedido|agregalo|lo quiero|la quiero|quiero eso|pedir eso/.test(t);
    if (agregarUltimos && estado.ultimos.length) {
      agregarAlPedido(estado.ultimos.map((i) => ({ ...i, cantidad: 1 })));
      return respuestaPedido("¡Listo, lo agregué!");
    }

    const cancelar = contiene(t, ["cancel", "borra", "vaciar", "elimina"]);
    const confirmar = contiene(t, ["confirm", "listo", "eso es todo", "es todo", "nada mas", "termin"]);
    const verPedido = /mi pedido|ver (el )?pedido|total|cuanto (es|seria|sale)/.test(t);

    if (estado.pedido.length) {
      if (cancelar) {
        estado.pedido = [];
        return { texto: "Listo, cancelé tu pedido. ¿Te ayudo con algo más?", opciones: ["Ver el menú", "Recomiéndame algo"] };
      }
      if (confirmar) {
        const resumen = resumenPedido();
        const total = estado.pedido.reduce((suma, { producto, cantidad }) => suma + producto.monto * cantidad, 0);
        estado.confirmado = { detalle: resumen, total };
        estado.pedido = [];
        return {
          texto: `¡Perfecto! Este es tu pedido:\n${resumen}\n\nPara confirmarlo, cópialo y envíanoslo por mensaje directo en Instagram. Te avisamos cuando esté listo.`,
          acciones: [
            { tipo: "copiar", texto: "Copiar pedido", contenido: `Hola, quiero hacer este pedido en Café Cumbre:\n${resumen}` },
            ACCION_MENSAJE,
          ],
        };
      }
      if (verPedido) return respuestaPedido("Claro, aquí está.");
    } else if ((confirmar || cancelar || verPedido) && /pedido/.test(t)) {
      return { texto: "Todavía no tienes nada en tu pedido. Escríbeme algo como «quiero 2 capuchinos y una empanada».", opciones: ["Quiero 2 capuchinos y una empanada", "Ver el menú"] };
    }
  }

  // 3. Detecta la intención con más coincidencias.
  let mejor = null;
  let mejorPuntaje = 0;
  for (const intencion of INTENCIONES) {
    const p = puntaje(t, intencion.claves);
    if (p > mejorPuntaje) { mejor = intencion; mejorPuntaje = p; }
  }

  // 4. Si nombró productos sin pedirlos, da los precios.
  if (productos.length && (!mejor || ["precio", "menu", "saludo"].includes(mejor.id))) {
    estado.intencion = "precio";
    estado.ultimos = productos;
    const lineas = productos.map(({ producto: p }) => `${p.nombre}: ${precio(p)}${p.nota ? ` (${p.nota})` : ""}`);
    return { texto: lineas.join("\n"), opciones: ["Agregar al pedido", "Recomiéndame algo"] };
  }

  if (mejor) {
    estado.intencion = mejor.id;
    const r = mejor.responder(t);
    const respuesta = typeof r === "string" ? { texto: r } : r;
    if (!respuesta.opciones && mejor.opciones) respuesta.opciones = mejor.opciones;
    return respuesta;
  }

  // 5. No entendió: lo admite y ofrece hablar con una persona.
  estado.intencion = "no_entendido";
  return {
    texto: `Mmm, no estoy segura de haberte entendido. Todavía estoy aprendiendo.\n\n${TEXTO_AYUDA}\n\nPara otras consultas, escríbenos por mensaje directo en Instagram.`,
    opciones: ["Ver el menú", "¿Cuál es el horario?", "Recomiéndame algo"],
    acciones: [ACCION_MENSAJE],
  };
}

// ===================== INTERFAZ DEL CHAT =====================
(() => {
  const burbuja = document.getElementById("chat-burbuja");
  const panel = document.getElementById("chat-panel");
  const cerrar = document.getElementById("chat-cerrar");
  const mensajes = document.getElementById("chat-mensajes");
  const sugerencias = document.getElementById("chat-sugerencias");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const botonEnviar = form.querySelector("button");

  const SALUDO = "¡Hola! Soy Lía, la barista virtual de Café Cumbre. Puedo contarte del menú, recomendarte algo o tomar tu pedido. ¿En qué te ayudo?";
  let ocupado = false;

  // Envía una fila a una tabla de InsForge. Si falla, el chat sigue funcionando.
  function guardar(tabla, fila) {
    if (!INSFORGE.url || !INSFORGE.anonKey) return;
    fetch(`${INSFORGE.url.replace(/\/$/, "")}/api/database/records/${tabla}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${INSFORGE.anonKey}` },
      body: JSON.stringify([fila]), // InsForge pide un arreglo, aunque sea una sola fila
      keepalive: true,
    })
      .then((r) => { if (!r.ok) console.warn(`InsForge (${tabla}): respondió ${r.status}`); })
      .catch(() => console.warn(`InsForge (${tabla}): no se pudo conectar`));
  }

  function bajar() {
    mensajes.scrollTop = mensajes.scrollHeight;
  }

  function agregarMensaje(texto, tipo) {
    const el = document.createElement("div");
    el.className = `msj msj--${tipo}`;
    el.textContent = texto; // textContent evita que se inyecte HTML
    mensajes.appendChild(el);
    bajar();
    return el;
  }

  async function copiar(texto, boton) {
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const area = document.createElement("textarea");
      area.value = texto;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    boton.textContent = "¡Copiado!";
    setTimeout(() => (boton.textContent = "Copiar pedido"), 2000);
  }

  function agregarRespuesta({ texto, opciones, acciones }) {
    agregarMensaje(texto, "bot");

    if (acciones?.length) {
      const fila = document.createElement("div");
      fila.className = "msj-acciones";
      for (const accion of acciones) {
        let el;
        if (accion.tipo === "enlace") {
          el = document.createElement("a");
          el.href = accion.url;
          el.target = "_blank";
          el.rel = "noopener";
        } else {
          el = document.createElement("button");
          el.type = "button";
          el.addEventListener("click", () => copiar(accion.contenido, el));
        }
        el.textContent = accion.texto;
        fila.appendChild(el);
      }
      mensajes.appendChild(fila);
    }

    if (opciones?.length) {
      const fila = document.createElement("div");
      fila.className = "chat__rapidas";
      for (const opcion of opciones) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = opcion;
        b.addEventListener("click", () => enviar(opcion));
        fila.appendChild(b);
      }
      mensajes.appendChild(fila);
    }
    bajar();
  }

  function mostrarEscribiendo() {
    const el = document.createElement("div");
    el.className = "msj msj--bot escribiendo";
    el.setAttribute("aria-label", "Lía está escribiendo");
    el.innerHTML = "<i></i><i></i><i></i>";
    mensajes.appendChild(el);
    bajar();
    return el;
  }

  function abrir(pregunta) {
    panel.hidden = false;
    burbuja.setAttribute("aria-expanded", "true");
    if (!mensajes.children.length) agregarMensaje(SALUDO, "bot");
    if (pregunta) enviar(pregunta);
    else input.focus();
  }

  function cerrarChat() {
    panel.hidden = true;
    burbuja.setAttribute("aria-expanded", "false");
    burbuja.focus();
  }

  function enviar(texto) {
    texto = texto.trim();
    if (!texto || ocupado) return;

    ocupado = true;
    botonEnviar.disabled = true;
    sugerencias.hidden = true;
    mensajes.querySelectorAll(".chat__rapidas").forEach((el) => el.remove()); // quita los botones viejos
    input.value = "";
    agregarMensaje(texto, "yo");

    const respuesta = responder(texto);
    guardar("mensajes", { mensaje: texto.slice(0, 500), intencion: estado.intencion });
    if (estado.confirmado) {
      guardar("pedidos", estado.confirmado);
      estado.confirmado = null;
    }
    const indicador = mostrarEscribiendo();
    // Pequeña pausa para que se sienta como una conversación real.
    const pausa = Math.min(1400, 500 + respuesta.texto.length * 6);
    setTimeout(() => {
      indicador.remove();
      agregarRespuesta(respuesta);
      ocupado = false;
      botonEnviar.disabled = false;
      input.focus();
    }, pausa);
  }

  burbuja.addEventListener("click", () => (panel.hidden ? abrir() : cerrarChat()));
  cerrar.addEventListener("click", cerrarChat);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) cerrarChat();
  });

  // Cualquier botón de la página con data-abrir-chat abre el chat (y puede traer una pregunta lista).
  document.querySelectorAll("[data-abrir-chat]").forEach((boton) => {
    boton.addEventListener("click", () => abrir(boton.dataset.pregunta));
  });

  sugerencias.querySelectorAll("button").forEach((boton) => {
    boton.addEventListener("click", () => enviar(boton.textContent));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    enviar(input.value);
  });
})();
