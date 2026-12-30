## ADDED Requirements

### Requirement: Esquinas que faltan en el plano
Una estancia SHALL poder tener hasta cuatro esquinas que faltan, una por rincón. El plano MUST mostrarla sin cubrir ninguna, y su superficie SHALL calcularse sin ellas. Al ajustar la estancia en el plano, el usuario SHALL poder añadirlas, moverlas y quitarlas. «Medidas» MUST NOT repetir esos controles.

#### Scenario: Mover en el plano
- **WHEN** el usuario mueve los lados o el vértice de una esquina que falta con el ratón, el dedo o las flechas del teclado
- **THEN** el contorno y sus medidas se actualizan al momento, sin mover las paredes exteriores ni las demás esquinas

#### Scenario: Esquina muy pequeña
- **WHEN** en pantalla no caben los puntos de los dos lados de una esquina
- **THEN** solo se muestra el del vértice, que ajusta ambos lados

#### Scenario: Recortar un rincón
- **WHEN** el usuario pulsa el «+» de un rincón completo
- **THEN** aparece una esquina que falta en ese rincón, lista para ajustarla

#### Scenario: Quitar una esquina
- **WHEN** el usuario pulsa la «×» que hay junto a una esquina recortada
- **THEN** ese rincón vuelve a formar parte de la estancia y las demás esquinas no cambian

#### Scenario: Esquinas que se encuentran
- **WHEN** el usuario agranda una esquina hasta llegar a otra
- **THEN** se detiene antes de pisarla

#### Scenario: Volver a lo propuesto
- **WHEN** el usuario ha cambiado las esquinas de una estancia medida con el plano
- **THEN** «Medidas» lo indica y permite volver a las propuestas

#### Scenario: Cuatro rincones recortados
- **WHEN** ya falta una esquina en cada rincón
- **THEN** no se ofrece recortar más

## REMOVED Requirements

### Requirement: Esquinas que faltan
**Reason**: las esquinas se editan solo en el plano; la lista de «Medidas» repetía lo mismo.
**Migration**: lo sustituye «Esquinas que faltan en el plano». Los trabajos guardados no cambian.
