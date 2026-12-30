## Context

A 1440 × 800 la ficha medía 1.616 píxeles en el salón. El plano ocupaba 608, las medidas iban debajo y los estilos eran una lista de 470. Entre las dos columnas quedaba mucho espacio vacío.

## Goals / Non-Goals

**Goals:** ver y cambiar todo sin desplazar la página desde 1366 × 650, y tener las acciones del plano en el plano.

**Non-Goals:** evitar el desplazamiento en móvil, cambiar qué se pregunta o rediseñar la página de estancias.

## Decisions

- **Dos pestañas y no tres columnas.** Se probaron tres columnas: cabía todo, pero demasiado junto. Las medidas casi siempre vienen leídas y se revisan una vez, así que no necesitan estar siempre abiertas; el ancho y el largo en la cabecera evitan tener que ir a mirarlas. Se descartaron un panel lateral, que obliga a abrir y cerrar, y los pasos, que estorban al volver a cambiar una cosa.
- **Pestañas de Base UI.** Traen el manejo con teclado. Las dos quedan montadas para no perder el estado.
- **Desplazamiento de la página como salida, no paneles con barra propia.** Si la ventana es muy baja, se desplaza la página y el plano queda fijo.
- **Iconos siempre en la esquina inferior derecha.** El usuario prefiere un sitio fijo a cambiar de lado según la estancia. La vista completa y la ampliada tienen la misma proporción para que esa esquina no se mueva. Van en una pastilla nogal, porque sueltos y claros se confundían con el dibujo.
- **Nombre del icono al señalarlo, con CSS.** El nombre accesible es el mismo texto que tenían los botones.
- **Puertas y ventanas: se quita la interfaz, no el modelo.** Sus datos guardados y sus cálculos en `src/common-app/medidas` se quedan, porque la detección automática los necesitará. No se dibujan, porque no habría forma de quitarlas.
- **El entrante sigue siendo editable.** Es una medida de las estancias que la app deduce en L.
- **Explicación del estilo en una sola línea.** Con siete explicaciones a la vez no cabe. Cada opción conserva la suya para lectores de pantalla.

## Risks / Trade-offs

- [Una L que la app no deduce, como en un plano sin cotas, solo se puede marcar como rectángulo y sus medidas salen aproximadas] → se avisa cuando no encaja con las demás, y el ancho y el largo se pueden escribir a mano.
- [Los iconos se entienden peor que un texto] → muestran su nombre al señalarlos; en pantallas táctiles queda solo el icono.
- [Comparar estilos exige señalarlos de uno en uno] → los nombres siguen todos a la vista.
