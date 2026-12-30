# medidas-estancia

## ADDED Requirements

### Requirement: Medidas en el popup
El sistema SHALL mostrar en el popup de cada estancia su ancho y su largo, si los tiene.

#### Scenario: Estancia con medidas
- **WHEN** el usuario señala una estancia que ya tiene medidas
- **THEN** su popup muestra el ancho y el largo, e indica si tiene forma de L

#### Scenario: Estancia sin medidas
- **WHEN** una estancia no tiene medidas
- **THEN** su popup no muestra ninguna y se puede seguir diseñando

## MODIFIED Requirements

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
- **THEN** no se propone ninguno y el usuario puede elegir «En L» y colocarlo

## REMOVED Requirements

### Requirement: Medidas en la lista

**Reason**: ya no hay lista.

**Migration**: la sustituye «Medidas en el popup».
