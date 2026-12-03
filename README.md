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
- **`docs/pruebas.md`**: las 40 pruebas que se le hicieron al chatbot y sus resultados.

**Sitio publicado:** https://joshuarch3.github.io/cafe-cumbre/

**Presentación de la exposición:** https://joshuarch3.github.io/cafe-cumbre/presentacion/ (flechas para avanzar, N para ver las notas, F para pantalla completa)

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
2. **Tolera errores de ortografía**: usa la **distancia de Levenshtein** (cuántas letras hay que cambiar para pasar de una palabra a otra). Así entiende "capuchno", "orario" o "recomendas". Una palabra con error vale la mitad que una escrita bien, para no confundir temas.
3. **Detecta la intención**: compara el mensaje con listas de palabras clave (horario, ubicación, veganos, reservas, pagos…) y elige la intención con más puntos.
4. **Reconoce productos y cantidades**: "¿cuánto cuesta el capuchino?" da el precio, y "quiero 2 capuchinos y una empanada" arma un **pedido con el total**. Después puedes confirmarlo, copiarlo y enviarlo por Instagram.
5. **Recuerda el contexto**: si Lía pregunta "¿frío o caliente?", entiende que tu siguiente mensaje es la respuesta. También recuerda el último producto recomendado ("Agregar al pedido") y el pedido en curso.
6. **Sugiere el siguiente paso**: después de cada respuesta muestra botones de respuesta rápida.
7. **Usa datos en vivo**: si preguntas "¿están abiertos ahora?", revisa la hora actual y el día de la semana.
8. **Pasa a una persona cuando hace falta**: si no entiende, o si piden alergias, reservas o "hablar con alguien", ofrece un botón para escribir por mensaje directo en Instagram. Nunca inventa información.

Para agregar un tema nuevo, añade una intención en la lista `INTENCIONES` de `chat.js`, con sus palabras clave y su respuesta.

## Redes sociales y Zernio

La única red de la página es **Instagram ([@seguraq4](https://www.instagram.com/seguraq4/))**: aparece en la sección "Síguenos", en el contacto, en el pie de página y en el chatbot. La cuenta está vinculada a **Zernio**, una herramienta para programar y automatizar las publicaciones (el café del día y las promociones). Si cambias de cuenta, actualiza la constante `INSTAGRAM` en `chat.js` y los enlaces de `index.html`.

## Guion para la exposición (5 minutos)

1. **Problema (30 s):** una cafetería recibe las mismas preguntas todo el día: horario, precios, si hay opciones veganas. Contestarlas a mano quita tiempo.
2. **Solución (30 s):** una landing page con una barista virtual que responde al instante, a cualquier hora.
3. **Demo en vivo (2 min):** recorrer la página y preguntarle a Lía:
   - "¿Cuál es el orario?" (escrito con error a propósito: lo entiende igual)
   - "No sé qué pedir" → botón "Frío" → botón "Agregar al pedido" (recuerda el contexto)
   - "quiero 2 capuchinos y una empanada" → "Confirmar pedido" (calcula el total y permite copiar el pedido)
   - "¿Tienen algo sin gluten?" (admite que no hay y ofrece hablar con una persona)
   - "¿Quién ganó el mundial?" (reconoce que no sabe y redirige)
4. **Cómo está hecho (1 min):** mostrar `chat.js` y explicar los 8 pasos de arriba.
5. **Automatización de redes (30 s):** mostrar que la cuenta de Instagram de la página está vinculada a Zernio para programar publicaciones.
6. **Mejoras futuras (30 s):** conectarlo a un modelo de IA generativa (por ejemplo, la API de Claude) para que entienda preguntas más libres, y recibir los pedidos directamente con pago en línea.
