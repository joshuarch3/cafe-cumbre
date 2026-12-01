// Chatbot de Café Cumbre: funciona 100 % en el navegador, sin API ni servidor.
//
// Cómo "entiende" Lía:
//   1. Normaliza el mensaje (minúsculas, sin tildes ni signos).
//   2. Busca palabras clave para detectar la INTENCIÓN (horario, menú, precios...).
//   3. Busca nombres de PRODUCTOS para responder precios exactos.
//   4. Recuerda si dejó una pregunta pendiente (por ejemplo, "¿frío o caliente?").

// ===================== DATOS DEL NEGOCIO =====================
const WHATSAPP = "+506 8888-0000";

const PRODUCTOS = [
  { claves: ["espresso", "expreso", "expresso"], nombre: "Espresso", precio: "₡1.500" },
  { claves: ["americano"], nombre: "Americano", precio: "₡1.800" },
  { claves: ["chorreado", "chorreador"], nombre: "Chorreado tradicional", precio: "₡1.900" },
  { claves: ["capuchino", "cappuccino", "capucchino", "capuccino"], nombre: "Capuchino", precio: "₡2.300" },
  { claves: ["latte", "late"], nombre: "Latte", precio: "₡2.500" },
  { claves: ["v60", "chemex", "metodo", "filtrado"], nombre: "Café en V60 o Chemex", precio: "₡2.800" },
  { claves: ["cold brew", "coldbrew"], nombre: "Cold brew", precio: "₡2.600" },
  { claves: ["frappe", "frape", "frapuchino"], nombre: "Frappé de café", precio: "₡3.000" },
  { claves: ["limonada"], nombre: "Limonada con hierbabuena", precio: "₡1.800" },
  { claves: ["gallo pinto", "pinto"], nombre: "Gallo pinto con huevo y natilla", precio: "₡3.500", nota: "se sirve hasta las 11:00 a.m." },
  { claves: ["empanada"], nombre: "Empanada de queso", precio: "₡1.400" },
  { claves: ["queque", "banano"], nombre: "Queque de banano (vegano)", precio: "₡1.600" },
  { claves: ["croissant", "cruasan", "croisant"], nombre: "Croissant de jamón y queso", precio: "₡2.200" },
  { claves: ["bolsa", "en grano", "molido", "340"], nombre: "Café en grano o molido, bolsa de 340 g", precio: "₡6.500" },
  { claves: ["shot", "doble"], nombre: "Shot extra de espresso", precio: "+₡600" },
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
  "¿Quieres el precio de algo en específico?";

const TEXTO_AYUDA =
  "Puedo ayudarte con:\n- El menú, los precios y las promociones\n- El horario y la ubicación\n- Opciones veganas\n- Reservas, pagos y express\n- Recomendarte qué pedir";

// ===================== "CEREBRO" DEL BOT =====================
const estado = { esperando: null }; // memoria corta de la conversación

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // quita tildes
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ¿El texto contiene alguna de estas palabras (o palabras que empiecen así)?
function contiene(t, claves) {
  return claves.some((c) => new RegExp(`(^|\\s)${c}`).test(t));
}
function contar(t, claves) {
  return claves.filter((c) => new RegExp(`(^|\\s)${c}`).test(t)).length;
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

function recomendar(t) {
  const frio = contiene(t, ["frio", "fria", "helad", "calor", "refresc", "fresco"]);
  const caliente = contiene(t, ["calient", "tibio"]);
  const noDulce = /no (muy |tan )?dulce|sin azucar|nada dulce/.test(t);
  const dulce = contiene(t, ["dulce", "postre"]) && !noDulce;
  const fuerte = contiene(t, ["fuerte", "intens", "cargad", "amarg", "despert"]);
  const suave = contiene(t, ["suave", "ligero", "cremos", "leche"]);
  const comer = contiene(t, ["comer", "hambre", "comida", "acompan", "desayun", "salado"]);

  if (comer) {
    return "Para comer te recomiendo el queque de banano (₡1.600): es el favorito de la casa y es vegano. Si prefieres algo salado, la empanada de queso (₡1.400) o el croissant de jamón y queso (₡2.200). Y antes de las 11 a.m., el gallo pinto (₡3.500) no falla.";
  }
  if (frio && dulce) return "Si quieres algo frío y dulce, pide el frappé de café (₡3.000). Es cremoso y perfecto para el calor.";
  if (frio) return "Para algo frío te recomiendo el cold brew (₡2.600): es suave, poco ácido y no es dulce. Si prefieres algo sin café, la limonada con hierbabuena (₡1.800) es muy refrescante.";
  if (fuerte) return "Si te gusta intenso, prueba un espresso (₡1.500). Y si quieres sentir todo el sabor de Tarrazú, pide un V60 (₡2.800), preparado al momento.";
  if (suave || dulce) return "Para algo suave te va a encantar el latte (₡2.500). Puedes pedirlo con leche de avena o de almendra por +₡400.";
  if (caliente) return "Para algo caliente y bien tico, pide el chorreado tradicional (₡1.900). Si lo quieres con leche, el capuchino (₡2.300) es un clásico.";
  return null; // no hay suficiente información para recomendar
}

// Cada intención: palabras clave + cómo responder. Si hay empate, gana la que está más arriba.
const INTENCIONES = [
  {
    id: "recomendacion",
    claves: ["recomiend", "recomend", "sugier", "suger", "que pido", "que me pido", "no se que", "cual es el mejor", "favorit", "antoj"],
    responder: (t) => {
      const r = recomendar(t);
      if (r) return r;
      estado.esperando = "recomendacion";
      return "¡Con gusto te ayudo a elegir! ¿Lo quieres frío o caliente? ¿Suave o intenso? ¿O buscas algo para comer?";
    },
  },
  {
    id: "horario",
    claves: ["horario", "hora", "abren", "abierto", "abiertos", "cierran", "cerrado", "domingo", "sabado", "lunes", "feriado", "atienden"],
    responder: (t) => {
      if (contiene(t, ["ahora", "hoy", "en este momento", "todavia", "aun"])) return estaAbiertoAhora();
      if (contiene(t, ["domingo"])) return "Los domingos abrimos de 8:00 a.m. a 2:00 p.m.";
      if (contiene(t, ["sabado"])) return "Los sábados abrimos de 8:00 a.m. a 8:00 p.m.";
      return TEXTO_HORARIO;
    },
  },
  {
    id: "ubicacion",
    claves: ["donde", "direccion", "ubica", "llegar", "escalante", "mapa", "local", "parqueo"],
    responder: () => "Estamos en Calle 33, Barrio Escalante, San José. ¡Te esperamos!",
  },
  {
    id: "vegano",
    claves: ["vegan", "vegetal", "avena", "almendra", "lactosa", "deslactosad", "sin leche"],
    responder: () => "¡Sí! Todas las bebidas se pueden pedir con leche de avena o de almendra (+₡400). Para comer, el queque de banano (₡1.600) es 100 % vegano.",
  },
  {
    id: "gluten",
    claves: ["gluten", "celiac", "trigo", "alergi"],
    responder: () => `Te soy honesta: por ahora no tenemos opciones de comida sin gluten. Las bebidas sí son aptas. Si tienes una alergia específica, escríbenos al WhatsApp ${WHATSAPP} y te confirmamos los ingredientes.`,
  },
  {
    id: "reserva",
    claves: ["reserv", "grupo", "cumplean", "evento", "mesa para", "personas"],
    responder: () => `Hacemos reservas para grupos de 6 o más personas. Escríbenos al WhatsApp ${WHATSAPP} con la fecha, la hora y la cantidad de personas.`,
  },
  {
    id: "promo",
    claves: ["promo", "descuento", "oferta", "2x1", "especial", "estudiant", "carne", "combo", "tarjeta cumbre", "sello", "decima"],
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
    id: "contacto",
    claves: ["whatsapp", "telefono", "contacto", "numero", "llamar", "correo"],
    responder: () => `Puedes escribirnos al WhatsApp ${WHATSAPP}.`,
  },
  {
    id: "menu",
    claves: ["menu", "carta", "venden", "ofrecen", "tienen", "bebida", "comida", "comer", "cafe"],
    responder: () => TEXTO_MENU,
  },
  {
    id: "precio",
    claves: ["precio", "cuesta", "cuestan", "cuanto", "vale", "valen", "costo", "barato", "caro"],
    responder: () => "Nuestros precios van de ₡1.400 a ₡3.500. ¿De qué producto quieres saber el precio? Por ejemplo: «¿cuánto cuesta el capuchino?».",
  },
  {
    id: "bot",
    claves: ["quien eres", "eres un bot", "eres real", "robot", "como te llamas", "tu nombre", "eres humana"],
    responder: () => "Soy Lía, la barista virtual de Café Cumbre. Soy un bot, pero me sé el menú de memoria.",
  },
  {
    id: "ayuda",
    claves: ["ayuda", "que puedes", "que haces", "opciones"],
    responder: () => TEXTO_AYUDA,
  },
  {
    id: "gracias",
    claves: ["gracias", "muchas gracias", "genial", "perfecto", "excelente", "chiva", "tuanis"],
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
    responder: () => "¡Hola! ¿En qué te puedo ayudar? Puedo contarte del menú, los precios, el horario o recomendarte algo.",
  },
];

function responder(mensaje) {
  const t = normalizar(mensaje);
  if (!t) return "¿Me lo escribes de nuevo?";

  // 1. Si Lía hizo una pregunta antes, intenta usar esta respuesta para eso.
  if (estado.esperando === "recomendacion") {
    estado.esperando = null;
    const r = recomendar(t);
    if (r) return r;
  }

  // 2. Detecta productos mencionados y la intención con más coincidencias.
  const productos = PRODUCTOS.filter((p) => contiene(t, p.claves));
  let mejor = null;
  let puntaje = 0;
  for (const intencion of INTENCIONES) {
    const p = contar(t, intencion.claves);
    if (p > puntaje) { mejor = intencion; puntaje = p; }
  }

  // 3. Si nombró productos y pregunta precios (o solo dijo el producto), da los precios.
  if (productos.length && (!mejor || ["precio", "menu", "saludo"].includes(mejor.id))) {
    return productos
      .map((p) => `${p.nombre}: ${p.precio}${p.nota ? ` (${p.nota})` : ""}`)
      .join("\n");
  }

  if (mejor) return mejor.responder(t);

  // 4. No entendió.
  return `Mmm, no estoy segura de haberte entendido. Todavía estoy aprendiendo.\n\n${TEXTO_AYUDA}\n\nPara otras consultas, escríbenos al WhatsApp ${WHATSAPP}.`;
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

  const SALUDO = "¡Hola! Soy Lía, la barista virtual de Café Cumbre. ¿Te ayudo con el menú, los precios o el horario?";
  let ocupado = false;

  function agregarMensaje(texto, tipo) {
    const el = document.createElement("div");
    el.className = `msj msj--${tipo}`;
    el.textContent = texto; // textContent evita que se inyecte HTML
    mensajes.appendChild(el);
    mensajes.scrollTop = mensajes.scrollHeight;
  }

  function mostrarEscribiendo() {
    const el = document.createElement("div");
    el.className = "msj msj--bot escribiendo";
    el.setAttribute("aria-label", "Lía está escribiendo");
    el.innerHTML = "<i></i><i></i><i></i>";
    mensajes.appendChild(el);
    mensajes.scrollTop = mensajes.scrollHeight;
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
    input.value = "";
    agregarMensaje(texto, "yo");

    const respuesta = responder(texto);
    const indicador = mostrarEscribiendo();
    // Pequeña pausa para que se sienta como una conversación real.
    const pausa = Math.min(1400, 500 + respuesta.length * 6);
    setTimeout(() => {
      indicador.remove();
      agregarMensaje(respuesta, "bot");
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
