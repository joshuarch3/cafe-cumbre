# Café Cumbre: landing page con chatbot integrado

Proyecto de aula del módulo de IA. Es la página de una cafetería ficticia de San José con **Lía**, una barista virtual que responde preguntas sobre el menú, los precios, el horario, las reservas y más.

Funciona **sin servidor, sin API y sin costo**: todo corre en el navegador.

## Archivos

- **`index.html`**: la landing page (portada, nosotros, carta, promociones, opiniones, galería, preguntas frecuentes, ubicación con mapa y el widget del chat).
- **`styles.css`**: el diseño, adaptado también a celular.
- **`main.js`**: interacciones de la página (menú del celular, pestañas de la carta y animaciones al hacer scroll).
- **`chat.js`**: el chatbot. Contiene los datos del negocio, la lógica que entiende los mensajes y la interfaz del chat.
- **`img/`**: fotografías libres de [Unsplash](https://unsplash.com).
- **`docs/propuesta.md`**: problema, objetivos, alcance, tecnologías y arquitectura del proyecto.
- **`docs/pruebas.md`**: las 27 preguntas con las que se probó el chatbot y sus resultados.

**Sitio publicado:** https://joshuarch3.github.io/trabajo-final/

## Cómo abrirlo

Haz doble clic en `index.html`. Necesitas internet solo para cargar las fuentes tipográficas.

## Cómo publicarlo gratis

**Opción rápida: Netlify Drop**
1. Entra a https://app.netlify.com/drop.
2. Arrastra la carpeta completa del proyecto.
3. Netlify te da un link público.

**Opción con GitHub Pages**
1. Sube los archivos a un repositorio de GitHub.
2. Ve a **Settings → Pages** y elige la rama `main`.
3. En un minuto queda publicado en `https://tu-usuario.github.io/nombre-del-repo`.

## Cómo "piensa" el chatbot

Lía es un **chatbot basado en reglas que detecta intenciones**. Cada vez que recibe un mensaje:

1. **Normaliza el texto**: lo pasa a minúsculas y le quita tildes y signos. Así, "¿Cuánto CUESTA?" y "cuanto cuesta" se leen igual.
2. **Detecta la intención**: compara el mensaje con listas de palabras clave (horario, ubicación, veganos, reservas, pagos…) y elige la intención con más coincidencias.
3. **Reconoce productos**: si nombras uno o varios productos, responde con el precio exacto de cada uno.
4. **Recuerda el contexto**: si Lía pregunta "¿frío o caliente?", entiende que tu siguiente mensaje es la respuesta a esa pregunta.
5. **Usa datos en vivo**: si preguntas "¿están abiertos ahora?", revisa la hora actual y el día de la semana.
6. **Admite cuando no sabe**: si no entiende, lo dice, explica en qué puede ayudar y ofrece el WhatsApp. Nunca inventa información.

Para agregar un tema nuevo, añade una intención en la lista `INTENCIONES` de `chat.js`, con sus palabras clave y su respuesta.

## Guion para la exposición (5 minutos)

1. **Problema (30 s):** una cafetería recibe las mismas preguntas todo el día: horario, precios, si hay opciones veganas. Contestarlas a mano quita tiempo.
2. **Solución (30 s):** una landing page con una barista virtual que responde al instante, a cualquier hora.
3. **Demo en vivo (2 min):** recorrer la página y preguntarle a Lía:
   - "¿Están abiertos ahora?" (revisa la hora real)
   - "¿Cuánto cuesta el capuchino y la empanada?" (reconoce dos productos)
   - "No sé qué pedir" y después "frío" (recuerda el contexto)
   - "¿Tienen algo sin gluten?" (admite que no hay y no inventa)
   - "¿Quién ganó el mundial?" (reconoce que no sabe y redirige)
4. **Cómo está hecho (1,5 min):** mostrar `chat.js` y explicar los 6 pasos de arriba.
5. **Mejoras futuras (30 s):** conectarlo a un modelo de IA generativa (por ejemplo, la API de Claude) para que entienda preguntas más libres, tomar pedidos por WhatsApp y enviar notificaciones de promociones.
