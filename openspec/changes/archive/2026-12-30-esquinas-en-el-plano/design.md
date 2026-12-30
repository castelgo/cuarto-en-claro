## Context

La lista daba cuatro cosas: escribir los metros, cambiar de rincón, añadir y quitar. En el plano ya se podía mover y añadir.

## Goals / Non-Goals

**Goals:** un único sitio para las esquinas, y todos los datos de la ficha a la vista, sin perder la posibilidad de deshacer un recorte.

**Non-Goals:** cambiar la detección o la forma en que se guardan.

## Decisions

- **La «×» ocupa el rincón recortado, donde estaría el «+».** Así un mismo sitio recorta y recupera. Si el recorte es un pilar de pocos píxeles y no cabe, va junto a su vértice, por dentro de la estancia.
- **Cambiar de rincón se hace quitando y recortando.** Era un caso raro que no justifica otro control.
- **El «+» pide menos sitio.** Bastan 52 px de pared libre, o 64 si en el otro extremo hay otro; en ese caso se acercan más a las paredes.

- **Las medidas van primero y en una línea.** Quedan junto a la cabecera, que las resume, y sus avisos se ven sin buscarlos. Con el nombre al lado del valor ocupan la mitad de alto, lo que mantiene la ficha sin scroll a 1366 × 650.

## Risks / Trade-offs

- [El salón, con diez usos, y un aviso en las medidas pasa unos 45 px del alto a 1366 × 650] → Se desplaza solo en ese caso; el aviso queda arriba. En ventanas bajas el cuadro de notas empieza con una línea y se puede estirar.

- [En un móvil, el «+» no cabe en estancias muy estrechas, como la terraza de 1,45 m] → es poco habitual tener que recortarlas, y en una pantalla mayor sí aparece.
- [Se pierde la precisión de escribir metros] → las cotas y los muros ya dan los valores exactos, y las flechas del teclado mueven muy poco a poco.
