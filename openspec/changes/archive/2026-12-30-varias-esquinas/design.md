## Context

Una estancia se guarda como un rectángulo con un `recorte` opcional: la esquina y qué parte del ancho y del alto ocupa. Las cotas, los muros y la superficie deducen ese recorte. Los muros reconocidos ya incluyen los pilares, pero solo se usan para no pintar encima.

Medido en el plano de prueba, dentro de las estancias y fuera del recorte actual solo hay tres bloques macizos, todos en un rincón:

| Estancia | Rincón | Metros |
|---|---|---|
| Dormitorio 1 | arriba izquierda | 0,56 × 0,17 |
| Salón-comedor-cocina | arriba derecha | 0,56 × 0,17 |
| Dormitorio 3 | arriba izquierda | 0,40 × 0,27 |

## Goals / Non-Goals

**Goals:** que la forma coincida con las paredes dibujadas en los rincones, sin intervención, y poder corregir cada uno.

**Non-Goals:** pilares o entrantes en mitad de una pared, paredes inclinadas o curvas, y la detección de puertas y ventanas.

## Decisions

- **Lista de recortes, uno por rincón como máximo, y no un polígono libre.** Un polígono admitiría cualquier forma, pero obligaría a rehacer la deducción por superficie, y mover vértices sueltos es más difícil para el usuario. Con cuatro recortes se cubren la L, la T, la U girada en rincones y los pilares de esquina.
- **Los recortes no se pisan.** Dos en el mismo lado dejan siempre algo de pared entre ellos, y dos en rincones opuestos no se cruzan. Al mover uno, se detiene al llegar al otro.
- **La detección de rincones va después de la actual.** Primero se deduce la forma como hasta ahora; después se añade cada bloque macizo que toque los dos lados de un rincón libre y mida al menos 10 cm por lado. Si al quitarlo la superficie se aleja más de un 5 % de la del plano, no se añade.
- **«En L» solo con una esquina grande.** Es grande si ocupa al menos el 5 % del rectángulo, el mismo margen que ya se usa con la superficie. Con dos o más grandes se indica «con N esquinas menos».
- **Lo guardado se convierte al leerlo.** Un `recorte` pasa a ser una lista de uno. La versión del análisis sube, así que las esquinas nuevas se añaden a los planos ya guardados, sin tocar las estancias corregidas a mano.
- **Las paredes de los recortes se identifican por su rincón.** Hace falta para las puertas ya guardadas y para la detección posterior.
- **El «+» se ve solo si cabe.** En una estancia muy pequeña en pantalla se solaparía con los puntos; ahí se usa la lista.
- **Una esquina muy pequeña en pantalla se ajusta solo con su vértice.** Los puntos de sus dos lados se taparían entre sí; el vértice mueve los dos, y las flechas del teclado, cada uno por separado.
- **Lo cambiado se puede deshacer.** Si las esquinas ya no son las propuestas, se dice y se ofrece «Volver a las cotas».

## Risks / Trade-offs

- [Un mueble o un armario con relleno oscuro en un rincón se tomaría por un pilar] → se exige el mismo grosor que a los muros, y se puede quitar con un clic.
- [Más puntos de ajuste en pantallas pequeñas] → la vista ampliada les da sitio, y la lista permite hacer lo mismo sin el plano.
- [El modelo de la forma lo usan muchas partes] → las pruebas actuales de la L se conservan como caso de un solo recorte.
