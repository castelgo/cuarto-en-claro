# Design

## Context

Hoy la página tiene el plano a la izquierda y una lista a la derecha, unidos por números. En el plano de prueba la vivienda ocupa algo más de la mitad del ancho de la hoja, así que un dormitorio de 2 m mide unos 75 px y «Dormitorio 2» no cabe con holgura.

## Goals / Non-Goals

**Goals:** entender la vivienda y llegar al diseño sin salir del plano, con ratón, dedo o teclado.

**Non-Goals:** dibujar el contorno de las estancias, mover etiquetas a mano, cambiar la detección.

## Decisions

**Sin lista.** Decisión del usuario, frente a dejarla debajo o al lado. Se gana sitio y claridad; se pierde ver todas las cifras a la vez. Lo compensan la suma y su contraste con la superficie útil, que siguen a la vista.

**Página.** El total, la suma, los avisos y las acciones van en una columna estrecha a la izquierda, y el plano ocupa el resto. Así sale más grande que con el texto encima, porque lo que limita es la altura. En pantallas estrechas, todo en una columna.

**Encuadre.** Función pura en `common-app/planos`: parte de las estancias situadas y va sumando los muros que las tocan y los que están cerca de esos. Así quedan fuera marcos, logotipos y leyendas, aunque sean oscuros. Sin muros, o si la vivienda llena la hoja, se ve la hoja completa. A 1300 px la vivienda pasa de unos 400 a unos 800 px de ancho y un dormitorio de 2 m, a unos 150, donde el nombre cabe en una línea.

**Estancias leídas de un cuadro.** Si tres o más cifras forman una columna, vienen del cuadro de superficies y no se sabe dónde está cada estancia: se quedan sin posición. La lectura no cambia.

**Etiqueta.** Texto claro sobre verde pino, justo encima del rótulo original y dentro de los lados de su estancia si se conocen, para poder comparar lo leído con el dibujo. En estancias pequeñas o en el móvil se parte en líneas, primero por espacios y guiones. Si dos etiquetas chocan, sube la que estorba, porque debajo tiene su rótulo.

**Popup.**
- Se abre a los 100 ms de señalar y se cierra a los 200 ms de salir, para poder pasar de la etiqueta al popup y no parpadear al cruzar el plano.
- Contiene campos, así que no es un `tooltip`: es un grupo con nombre, colocado en el orden del foco justo detrás de su etiqueta.
- Se coloca debajo de la etiqueta, o encima si no cabe, y se corre a los lados para no salirse. En el móvil ocupa el ancho de la página.
- Mientras se escribe en él, pasar por otras etiquetas no lo cierra.

**Clic según el puntero.** Se mira `pointerType`: con ratón o teclado, el clic va a la ficha; con el dedo, abre el popup. No se decide por el ancho de la pantalla, porque hay portátiles táctiles.

**Faltan datos.** La regla `datoQueFalta` no cambia: en vez de ir a la fila, abre el popup con el aviso y el foco en el campo.

**Quitar.** Usa `useConfirmar`, ya existente. Antes la «×» quitaba sin preguntar.

## Risks / Trade-offs

- [Los datos solo se ven de uno en uno] → suma y contraste a la vista; si se echa en falta, los m² pueden añadirse bajo el nombre.
- [Etiquetas que se tapan en planos muy densos] → separación en vertical y prueba con los planos disponibles a 1300, 390 y 320 px.
- [El popup tapa estancias vecinas] → es compacto y se cierra al salir.
- [Encuadre equivocado si hay muros dibujados muy cerca de la vivienda] → se incluye siempre toda estancia situada y «Ver hoja completa» está a mano.
