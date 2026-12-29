# Spec Delta

## ADDED Requirements

### Requirement: Lectura de cotas
El sistema SHALL leer las cotas de los planos en PDF que las contengan como texto junto a su línea, sin IA ni envío de datos, y MUST descartar las que no concuerden con la escala de las demás.

#### Scenario: Plano acotado
- **WHEN** el usuario elige un PDF con cotas de texto
- **THEN** el sistema reconoce su valor, si miden en horizontal o en vertical y entre qué puntos

#### Scenario: Número que no es una cota
- **WHEN** un número no tiene línea de cota o no concuerda con la escala del resto
- **THEN** no se usa como medida

#### Scenario: Plano sin cotas legibles
- **WHEN** el plano es una imagen, no tiene cotas o no hay al menos tres que concuerden
- **THEN** la app funciona como hasta ahora, marcando las estancias en el plano

### Requirement: Medidas propuestas por las cotas
El sistema SHALL proponer el ancho, el largo y el rectángulo de cada estancia que tenga una cota horizontal y otra vertical que se crucen, indicar que proceden de las cotas y permitir corregirlos.

#### Scenario: Estancia rectangular
- **WHEN** el dormitorio 2 tiene cotas de 2,00 y 4,00 m
- **THEN** su ficha y la lista muestran 2,00 × 4,00 m sin que el usuario marque nada, y el rectángulo aparece ya colocado

#### Scenario: Varias cotas en la misma dirección
- **WHEN** el salón tiene dos cotas horizontales, de 3,34 y 4,39 m, y una vertical de 6,20 m
- **THEN** se proponen las mayores, 4,39 × 6,20 m

#### Scenario: Estancia que no es un rectángulo
- **WHEN** el ancho por el largo de las cotas supera en más de un 5 % la superficie de la estancia
- **THEN** la estancia queda indicada como no rectangular, con sus medidas como máximas

#### Scenario: Cotas que no cubren la estancia
- **WHEN** el ancho por el largo de las cotas queda más de un 5 % por debajo de la superficie, como en un dormitorio de 11,50 m² con cotas de 3,20 y 3,25 m
- **THEN** la ficha avisa de que falta una parte por medir y pide ampliar el rectángulo

#### Scenario: Corrección del usuario
- **WHEN** el usuario mueve el rectángulo o escribe otras medidas
- **THEN** prevalece lo que ha indicado, y puede volver a las cotas

#### Scenario: Estancia sin cotas
- **WHEN** a una estancia le falta una de las dos cotas
- **THEN** no se le propone ninguna medida y se puede marcar en el plano

## MODIFIED Requirements

### Requirement: Cálculo de ancho y largo
El sistema SHALL calcular el ancho y el largo de una estancia marcada con la escala que dan las cotas del plano. Si el plano no tiene cotas legibles, SHALL calcularlos con las proporciones del rectángulo y la superficie. En ambos casos MUST indicar que son aproximados.

#### Scenario: Dormitorio rectangular
- **WHEN** el plano no tiene cotas y el usuario ajusta el rectángulo a un dormitorio de 8,00 m² el doble de largo que de ancho
- **THEN** la ficha muestra unos 2,00 × 4,00 m y los identifica como aproximados

#### Scenario: Ajuste en curso
- **WHEN** el usuario mueve un lado del rectángulo
- **THEN** las medidas se actualizan al momento

#### Scenario: Superficie corregida
- **WHEN** el usuario corrige la superficie de una estancia cuyas medidas se calcularon con ella
- **THEN** las medidas se calculan de nuevo

#### Scenario: Estancia sin cotas propias
- **WHEN** el plano tiene cotas, pero ninguna del distribuidor, y el usuario lo marca con el rectángulo
- **THEN** su ancho y su largo se calculan con la escala de las cotas, sin depender de su superficie ni de otras estancias marcadas

### Requirement: Estancias que no son un rectángulo
El sistema SHALL permitir indicar que una estancia tiene forma de L o entrantes. En ese caso MUST calcular sus medidas máximas con la escala de las cotas o, si no las hay, con la de las estancias rectangulares ya marcadas, y no con su superficie.

#### Scenario: Hay otras estancias marcadas
- **WHEN** el usuario indica que el dormitorio 1 tiene forma de L y ya ha marcado una estancia rectangular
- **THEN** la ficha muestra el ancho y el largo máximos según la escala de esa otra estancia

#### Scenario: No hay ninguna marcada
- **WHEN** el plano no tiene cotas legibles y no se ha marcado ninguna estancia rectangular
- **THEN** la ficha calcula las medidas con la superficie, avisa de que pueden quedar cortas y recomienda marcar antes una rectangular

### Requirement: Contraste entre estancias
El sistema SHALL comparar la escala que resulta de cada estancia rectangular con la de las cotas o, si no las hay, con la de las demás ya marcadas, y avisar si se aparta más de un 4 %.

#### Scenario: Estancia que no encaja
- **WHEN** la escala de una estancia se aparta más de un 4 % de la escala de referencia
- **THEN** la ficha pide revisar el rectángulo o indicar que la estancia no es rectangular, sin impedir continuar

#### Scenario: Primera estancia
- **WHEN** el plano no tiene cotas legibles y solo se ha marcado una estancia
- **THEN** no se muestra ningún aviso de contraste
