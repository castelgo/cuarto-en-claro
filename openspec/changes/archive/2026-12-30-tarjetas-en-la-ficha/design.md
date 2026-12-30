## Context

La ficha tiene dos zonas de naturaleza distinta: un dibujo que se mira y se ajusta, y un formulario. Hasta ahora solo las separaba el espacio. El plano tenía una proporción fija de 4:3.

## Goals / Non-Goals

**Goals:** distinguir las dos zonas de un vistazo y aprovechar el ancho, sin volver a tener scroll.

**Non-Goals:** cambiar los datos que se piden o llevar tarjetas a otras pantallas.

## Decisions

- **Dos fondos distintos, no dos marcos iguales.** El plano necesita el fondo claro para leerse y lleva borde; el formulario lleva el tono bruma. Dos tarjetas idénticas separan, pero no dicen qué es cada una.
- **Sin títulos.** «Medidas» y las preguntas ya explican la configuración, y el plano se explica solo.
- **El plano se encuadra según el hueco que tiene.** Con la proporción fija, la tarjeta quedaría medio vacía en pantallas anchas.
- **La nota de ayuda del ajuste va en la tarjeta del plano**, debajo del dibujo, para que nada se mueva al empezar a ajustar.
- **Azul y teja.** El azul se asocia al vidrio y el teja a la madera, contrastan entre sí también con daltonismo y ninguno se usa para otra cosa. El pistacho queda para la estancia.
- **La leyenda va al pie del dibujo, no encima.** Encima taparía puntos de ajuste según la estancia. En móvil comparte franja con las herramientas.

## Risks / Trade-offs

- [El relleno de la tarjeta quita alto al formulario] → en ventanas bajas se aprietan un poco las opciones para seguir sin scroll a 1366 × 650.
- [Los grises del texto se leen peor sobre bruma] → se comprueba el contraste de 4,5:1 en textos y 3:1 en controles.
