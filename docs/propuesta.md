# Propuesta del proyecto: Café Cumbre

**Módulo:** Inteligencia Artificial, proyecto de aula
**Entregable mínimo:** landing page + chatbot integrado

## 1. Problema

Las cafeterías pequeñas reciben todos los días las mismas preguntas por redes sociales y mensajes: el horario, los precios, si hay opciones veganas o si se puede reservar. Responderlas a mano le quita tiempo al personal, y muchas preguntas llegan fuera del horario de atención, cuando nadie puede contestar.

## 2. Solución

Una landing page para **Café Cumbre**, una cafetería de especialidad ficticia en Barrio Escalante, San José, con **Lía**, una barista virtual que:

- Responde al instante, las 24 horas.
- Da los precios exactos de uno o varios productos.
- Recomienda qué pedir según los gustos del cliente.
- Informa sobre horario, ubicación, promociones, reservas, pagos y envíos.
- Toma pedidos con cantidades, calcula el total y permite enviarlos por Instagram.
- Entiende mensajes con errores de ortografía.
- Deriva a una persona (mensaje directo en Instagram) las consultas que no sabe responder, en lugar de inventar.

La única red social del negocio es Instagram (@seguraq4), integrada en la página y en el chatbot.

## 3. Objetivos

| Objetivo | Cómo se cumple |
|---|---|
| Presentar el negocio de forma atractiva | Landing page con fotografía real, carta por categorías, promociones, opiniones, galería, preguntas frecuentes y mapa |
| Resolver dudas frecuentes sin intervención humana | Chatbot con más de 20 intenciones detectadas |
| Funcionar en cualquier dispositivo | Diseño responsive (computadora, tablet y celular) |
| Publicarse sin costo | HTML, CSS y JavaScript estáticos en GitHub Pages |

## 4. Alcance

**Incluye:**
- Landing page de una sola página con 9 secciones y menú adaptado a celular.
- Widget de chat flotante con preguntas sugeridas.
- Chatbot por reglas: detección de intenciones, reconocimiento de productos y memoria de contexto.

**No incluye (mejoras futuras):**
- Conexión a un modelo de IA generativa (por ejemplo, la API de Claude) para entender preguntas más libres.
- Pago en línea de los pedidos.
- Publicación automática en Instagram (por ejemplo, la promoción del día).
- Panel para que el dueño edite el menú sin tocar código.

## 5. Tecnologías

- **HTML5**: estructura de la página.
- **CSS3**: diseño, animaciones y versión para celular.
- **JavaScript**: lógica del chatbot, interfaz del chat, pestañas de la carta y animaciones.
- **Fotografía**: imágenes libres de Unsplash.
- **Google Maps (embed)**: mapa de la ubicación.
- **InsForge (PostgreSQL)**: backend que guarda los mensajes del chat y los pedidos confirmados.
- **GitHub Pages**: publicación gratuita.

## 6. Arquitectura del chatbot

```
Mensaje del usuario
        │
        ▼
 1. Normalizar texto ─── minúsculas, sin tildes ni signos
        │
        ▼
 2. ¿Hay una pregunta pendiente? ── sí ──► responder usando el contexto
        │ no
        ▼
 3. Detectar productos y cantidades (tolera errores con Levenshtein)
        │
        ├── productos + "quiero" ──► agregar al pedido y mostrar el total
        ├── "confirmar / cancelar" ► cerrar o vaciar el pedido
        │
        ▼
 4. Puntuar intenciones (1 punto exacta, 0,5 con error de ortografía)
        │
        ├── nombró productos ──────► precios exactos
        ├── hay una intención ─────► respuesta + botones de respuesta rápida
        └── no entendió ───────────► mensaje de ayuda + botón a Instagram
```

## 7. Cronograma

| Etapa | Actividad |
|---|---|
| 1 | Elegir el negocio y definir la información del bot |
| 2 | Diseñar y maquetar la landing page |
| 3 | Programar el chatbot y el widget de chat |
| 4 | Probar el bot con preguntas reales (ver `pruebas.md`) |
| 5 | Publicar en GitHub Pages |
| 6 | Mejorar el bot (pedidos, errores de ortografía, respuestas rápidas) y dejar Instagram como única red social |
| 7 | Exposición final |
