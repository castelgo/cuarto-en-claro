## Context

Cada movimiento del puntero cambia las medidas y se guarda solo. El arrastre parte siempre de las medidas que había al empezar, así que ya se sabe dónde comienza cada paso.

## Goals / Non-Goals

**Goals:** poder probar sin miedo mientras se ajusta.

**Non-Goals:** deshacer el uso, el estilo, las notas o los cambios de puertas y ventanas, que no se tocan durante el ajuste, y conservar el historial al recargar.

## Decisions

- **El historial guarda las medidas completas de cada paso**, no la operación inversa. Son pocos datos y sirve para cualquier cambio, también los futuros. Hasta 50 pasos.
- **Un paso es un gesto.** Un arrastre entero cuenta uno. Los cambios seguidos del mismo punto con el teclado, o del mismo campo, se unen si pasa menos de un segundo entre ellos.
- **Un cambio nuevo borra lo que se podía rehacer**, como en cualquier editor.
- **Dentro de un campo de texto, los atajos son los del navegador.** Interceptarlos sorprendería al escribir.
- **Un cambio que no cambia nada no cuenta**, como empujar un lado que ya está en el límite.
- **Los iconos se ven solo al ajustar** y van en la pastilla, encima de la lupa: «Ajustar» y la lupa no cambian de sitio. Sin nada que deshacer se muestran apagados, sin desaparecer.
- **Termina con el ajuste.** Fuera de él, los cambios de «Medidas» son directos y siguen teniendo «Volver a las cotas».

## Risks / Trade-offs

- [Cuatro iconos en la pastilla ocupan más plano] → solo durante el ajuste, y en móvil están en su franja, fuera del dibujo.
