## ADDED Requirements

### Requirement: Herramientas sobre el plano
La ficha SHALL ofrecer sobre el propio plano, como iconos, las acciones de ver el plano completo o acercarlo y de marcar o ajustar la estancia. Cada icono SHALL tener un nombre para lectores de pantalla y mostrarlo al señalarlo o al llegar a él con el teclado.

#### Scenario: Zoom
- **WHEN** el usuario pulsa el icono de la lupa
- **THEN** la vista pasa de la estancia al plano completo o al revés, y los iconos no cambian de sitio

#### Scenario: Ajuste en curso
- **WHEN** el usuario pulsa el icono de ajustar
- **THEN** aparecen los puntos de ajuste y el icono pasa a ser una marca sobre verde pistacho, «Listo», que termina el ajuste

#### Scenario: Sitio fijo
- **WHEN** se abre la ficha de cualquier estancia
- **THEN** los iconos están en la esquina inferior derecha del plano, agrupados en una pastilla de color nogal que se distingue del dibujo, y no impiden mover ningún punto de ajuste; en móvil ocupan una franja propia bajo el dibujo

#### Scenario: Sin zoom posible
- **WHEN** la estancia no se puede ampliar porque ya se ve el plano completo
- **THEN** no aparece la lupa

### Requirement: Estancias en L
Una estancia que el sistema deduce en forma de L MUST mostrarse en el plano sin cubrir la esquina que no le pertenece, y SHALL poder corregirse su entrante: la esquina, el ancho y el largo.

#### Scenario: Mover el entrante
- **WHEN** el usuario mueve los lados o la esquina del entrante con el ratón, el dedo o las flechas del teclado
- **THEN** el contorno y las medidas del entrante se actualizan al momento, sin mover las paredes exteriores

#### Scenario: Escribir sus medidas
- **WHEN** el usuario escribe el ancho o el largo del entrante, o cambia la esquina que falta
- **THEN** se conserva ese valor y el plano, si la estancia está marcada, lo refleja

## MODIFIED Requirements

### Requirement: Marcar la estancia en el plano
El sistema SHALL permitir ajustar un rectángulo sobre el plano hasta que coincida con las paredes interiores de la estancia, con ratón, con el dedo o con el teclado.

#### Scenario: Empezar a marcar
- **WHEN** el usuario pulsa «Marcar en el plano», sobre el plano de la ficha, de una estancia detectada
- **THEN** aparece un rectángulo alrededor de su rótulo, con lados y esquinas que se pueden mover

#### Scenario: Ajustar con el teclado
- **WHEN** el usuario lleva el foco a un lado del rectángulo y pulsa las flechas
- **THEN** ese lado se mueve poco a poco

#### Scenario: Estancia mayor que la zona ampliada
- **WHEN** la estancia no cabe en la zona visible del plano
- **THEN** el usuario puede alejar la vista hasta ver el plano completo y seguir ajustando

#### Scenario: Estancia sin posición
- **WHEN** la estancia no está señalada en el plano
- **THEN** el rectángulo aparece en el centro del plano y se puede llevar a su sitio

### Requirement: Estancias que no son un rectángulo
Cuando las cotas y la superficie indican que una estancia tiene otra forma, distinta del rectángulo y de la L, el sistema MUST calcular sus medidas máximas con la escala de las cotas o, si no las hay, con la de las estancias rectangulares ya marcadas, y no con su superficie.

#### Scenario: Hay otras estancias marcadas
- **WHEN** el dormitorio 1 tiene otra forma y ya se ha marcado una estancia rectangular
- **THEN** la ficha muestra el ancho y el largo máximos según la escala de esa otra estancia

#### Scenario: No hay ninguna marcada
- **WHEN** el plano no tiene cotas legibles y no se ha marcado ninguna estancia rectangular
- **THEN** la ficha calcula las medidas con la superficie, avisa de que pueden quedar cortas y recomienda marcar antes una rectangular

### Requirement: Contraste entre estancias
El sistema SHALL comparar la escala que resulta de cada estancia rectangular o en L con la de las cotas o, si no las hay, con la de las demás rectangulares ya marcadas, y avisar si se aparta más de un 4 %.

#### Scenario: Estancia que no encaja
- **WHEN** la escala de una estancia se aparta más de un 4 % de la escala de referencia
- **THEN** la ficha pide revisar lo marcado, sin impedir continuar

#### Scenario: Primera estancia
- **WHEN** el plano no tiene cotas legibles y solo se ha marcado una estancia
- **THEN** no se muestra ningún aviso de contraste

### Requirement: Conservación de las medidas
El sistema SHALL conservar por separado las medidas de cada estancia en su navegador, sin enviarlas fuera del equipo del usuario.

#### Scenario: Volver a la ficha
- **WHEN** el usuario mide una estancia, vuelve al plano y abre otra vez su ficha
- **THEN** encuentra el rectángulo y las medidas

#### Scenario: Plano nuevo o recarga
- **WHEN** el usuario lee otro plano o recarga la página
- **THEN** al recargar, todo lo medido se conserva; al leer otro plano, no

### Requirement: Medidas propuestas por las cotas
El sistema SHALL proponer el ancho, el largo y el rectángulo de cada estancia que tenga una cota horizontal y otra vertical que se crucen, indicar que proceden de las cotas y permitir corregirlos.

#### Scenario: Estancia rectangular
- **WHEN** el dormitorio 2 tiene cotas de 2,00 y 4,00 m
- **THEN** su ficha y su popup muestran 2,00 × 4,00 m sin que el usuario marque nada, y el rectángulo aparece ya colocado

#### Scenario: Varias cotas en la misma dirección
- **WHEN** el salón tiene dos cotas horizontales, de 3,34 y 4,39 m, y una vertical de 6,20 m
- **THEN** se proponen las mayores, 4,39 × 6,20 m

#### Scenario: Estancia que no es un rectángulo
- **WHEN** el ancho por el largo de las cotas supera en más de un 5 % la superficie de la estancia
- **THEN** la estancia queda en L si se puede deducir su entrante y, si no, con otra forma; en ambos casos sus medidas son las máximas

#### Scenario: Cotas que no cubren la estancia
- **WHEN** el ancho por el largo de las cotas queda más de un 5 % por debajo de la superficie y los muros no permiten completarla
- **THEN** la ficha avisa de que falta una parte por medir y pide ampliar el rectángulo

#### Scenario: Corrección del usuario
- **WHEN** el usuario mueve el rectángulo o escribe otras medidas
- **THEN** prevalece lo que ha indicado, y puede volver a las cotas

#### Scenario: Estancia sin cotas
- **WHEN** a una estancia le falta una de las dos cotas y los muros no permiten deducir su forma
- **THEN** no se le propone ninguna medida y se puede marcar en el plano

#### Scenario: Entrante deducido
- **WHEN** el salón de 23,00 m² tiene cotas de 4,39 y 6,20 m y otra horizontal de 3,34 m
- **THEN** aparece en L, con un entrante de unos 1,05 × 4,10 m arriba a la izquierda, sin cubrir el dormitorio 3

#### Scenario: Parte sin acotar
- **WHEN** el dormitorio 1, de 11,50 m², tiene cotas de 3,20 y 3,25 m, y junto a una esquina hay un único espacio cerrado por muros que aporta los m² que faltan
- **THEN** aparece en L, de unos 3,20 × 4,00 m, con el paso de entrada incluido, e indica que procede de las cotas y los muros

#### Scenario: Bloque macizo en una esquina
- **WHEN** las cotas del baño 1 dan más m² de los que tiene y los muros muestran una L de ese mismo ancho y largo
- **THEN** aparece en L, con el bloque macizo fuera, e indica que procede de las cotas y los muros

#### Scenario: Entrante dudoso
- **WHEN** las cotas y la superficie no señalan una única posición para el entrante
- **THEN** no se propone ninguno y la estancia queda con otra forma

## REMOVED Requirements

### Requirement: Puertas y ventanas
**Reason**: el usuario no quiere colocarlas a mano. El siguiente cambio las detectará en el dibujo del plano.
**Migration**: las que ya se hubieran añadido siguen guardadas, pero no se muestran.

### Requirement: Forma de la estancia
**Reason**: la forma la deduce la app con las cotas, los muros y la superficie, y ya no se elige a mano. Lo que sigue vigente pasa a «Estancias en L».
**Migration**: las estancias conservan la forma que tuvieran.
