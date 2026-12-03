# Pruebas del chatbot

Preguntas que se le hicieron a Lía para verificar que detecta bien cada intención.

| # | Pregunta del usuario | Intención detectada | Respuesta esperada | Resultado |
|---|---|---|---|---|
| 1 | Hola! | Saludo | Saluda y ofrece ayuda | ✅ |
| 2 | ¿Cuál es el horario? | Horario | Horario completo de la semana | ✅ |
| 3 | ¿A qué hora abren el domingo? | Horario (día específico) | Solo el horario del domingo | ✅ |
| 4 | ¿Están abiertos ahora? | Horario (tiempo real) | Revisa la hora actual y dice si está abierto | ✅ |
| 5 | ¿Dónde están ubicados? | Ubicación | Calle 33, Barrio Escalante | ✅ |
| 6 | ¿Cuánto cuesta el capuchino? | Precio de producto | Capuchino: ₡2.300 | ✅ |
| 7 | capuchino y empanada | Precio de varios productos | Los dos precios | ✅ |
| 8 | precio del cold brew | Precio de producto | Cold brew: ₡2.600 | ✅ |
| 9 | ¿Tienen opciones veganas? | Vegano | Leches vegetales y queque vegano | ✅ |
| 10 | ¿Tienen algo sin gluten? | Gluten | Admite que no hay y ofrece escribir por Instagram | ✅ |
| 11 | No sé qué pedir → "frío" | Recomendación con contexto | Pregunta preferencias y luego recomienda el cold brew | ✅ |
| 12 | Quiero algo frío y no muy dulce | Recomendación | Cold brew | ✅ |
| 13 | ¿Qué me recomiendas para comer? | Recomendación (comida) | Queque, empanada, croissant y gallo pinto | ✅ |
| 14 | ¿Qué tienen en el menú? | Menú | Resumen del menú con rangos de precio | ✅ |
| 15 | ¿Tienen promociones? | Promociones | Lista de las 3 promociones | ✅ |
| 16 | ¿Hay descuento para estudiantes? | Promoción específica | Martes de estudiantes, 15 % | ✅ |
| 17 | ¿Cómo funciona la tarjeta cumbre? | Promoción específica | Explica los sellos | ✅ |
| 18 | ¿Puedo pagar con SINPE? | Pagos | Efectivo, tarjeta y SINPE Móvil | ✅ |
| 19 | ¿Puedo pagar con tarjeta? | Pagos (no confundir con Tarjeta Cumbre) | Métodos de pago | ✅ |
| 20 | Quiero reservar para un cumpleaños de 8 personas | Reservas | Grupos de 6+, por mensaje directo en Instagram | ✅ |
| 21 | ¿Hacen envíos a domicilio? | Express | Uber Eats y DiDi Food | ✅ |
| 22 | ¿Puedo llevar a mi perro? | Mascotas | Terraza pet friendly | ✅ |
| 23 | ¿El wifi es gratis? | WiFi (no confundir con promociones) | WiFi gratis y enchufes | ✅ |
| 24 | ¿Eres un bot? | Identidad | Se presenta como bot | ✅ |
| 25 | ¿Quién ganó el mundial? | Fuera de tema | Admite que no entiende y muestra en qué puede ayudar | ✅ |
| 26 | gracias! | Agradecimiento | "¡Con mucho gusto!" | ✅ |
| 27 | chao | Despedida | "¡Pura vida!" | ✅ |

## Segunda ronda: errores de ortografía, pedidos y paso a una persona

| # | Mensaje del usuario | Qué se prueba | Respuesta esperada | Resultado |
|---|---|---|---|---|
| 28 | ¿Cuál es el orario? | Error de ortografía | Horario completo | ✅ |
| 29 | ¿Cuánto cuesta el capuchno? | Error de ortografía en un producto | Capuchino: ₡2.300 | ✅ |
| 30 | un expreso | Palabra parecida a "express" (envíos) | Precio del espresso, no los envíos | ✅ |
| 31 | No sé qué pedir → "frío" → "Agregar al pedido" | Contexto + pedido | Agrega 1 cold brew (₡2.600) | ✅ |
| 32 | quiero 2 capuchinos y una empanada | Pedido con cantidades | 2 × ₡2.300 + 1 × ₡1.400 = ₡6.000 | ✅ |
| 33 | ¿cuál es el total? | Consultar el pedido en curso | Resumen con el total | ✅ |
| 34 | Confirmar pedido | Cerrar el pedido | Resumen + botones "Copiar pedido" y "Escribir por Instagram" | ✅ |
| 35 | Confirmar pedido (sin pedido) | Pedido vacío | Explica cómo pedir | ✅ |
| 36 | Quiero tres empanadas → "Cancelar pedido" | Cantidad en palabras + cancelar | 3 × ₡1.400 = ₡4.200, luego lo cancela | ✅ |
| 37 | quiero hablar con una persona | Paso a una persona | Botón para escribir por Instagram | ✅ |
| 38 | ¿Tienen Instagram? | Redes sociales | @seguraq4 + botones "Ver Instagram" y "Escribir por Instagram" | ✅ |
| 39 | café para llevar | "llevar" parecido a "llegar" (ubicación) | Muestra el menú, no la dirección | ✅ |
| 40 | ¿Cuándo abren? | "cuándo" parecido a "cuánto" (precio) | Horario, no precios | ✅ |

## Problemas encontrados y corregidos

- **"¿El wifi es gratis?" respondía con las promociones** porque la palabra "gratis" estaba en las claves de promociones. Se quitó de esa lista y ahora responde sobre el WiFi.
- **Se duplicaba el punto final** en la respuesta de "¿están abiertos ahora?" ("8:00 p.m.."). Se corrigió el texto.
- **"un expreso" se podía confundir con "express"** (envíos a domicilio) al tolerar errores de ortografía. Se corrigió: el bot solo busca errores en palabras que no reconoce tal cual.
- **Palabras parecidas competían entre sí** ("llevar" y "llegar", "cuándo" y "cuánto"). Se resolvió dando medio punto a las coincidencias con error, así la palabra escrita bien siempre gana.
