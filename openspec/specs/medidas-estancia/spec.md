# medidas-estancia Specification

## Purpose

Permite conocer el ancho y el largo aproximados de cada estancia y dónde están sus puertas y ventanas, para saber qué cabe en ella.

## Requirements

### Requirement: Marcar la estancia en el plano
El sistema SHALL permitir ajustar un rectángulo sobre el plano hasta que coincida con las paredes interiores de la estancia, con ratón, con el dedo o con el teclado.

#### Scenario: Empezar a marcar
- **WHEN** el usuario pulsa «Marcar en el plano» en la ficha de una estancia detectada
- **THEN** aparece un rectángulo alrededor de su rótulo, con lados y esquinas que se pueden mover

#### Scenario: Ajustar con el teclado
- **WHEN** el usuario lleva el foco a un lado del rectángulo y pulsa las flechas
- **THEN** ese lado se mueve poco a poco

#### Scenario: Estancia mayor que la zona ampliada
- **WHEN** la estancia no cabe en la zona visible del plano
- **THEN** el usuario puede alejar la vista hasta ver el plano completo y seguir ajustando

#### Scenario: Estancia sin posición
- **WHEN** la estancia se añadió a mano y no está señalada en el plano
- **THEN** el rectángulo aparece en el centro del plano y se puede llevar a su sitio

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

### Requirement: Medidas escritas a mano
El sistema SHALL permitir escribir el ancho y el largo, con o sin rectángulo, y dar prioridad a lo escrito sobre lo calculado.

#### Scenario: Corregir una medida
- **WHEN** el usuario escribe un ancho de 3,20 m
- **THEN** se conserva ese valor, el largo no cambia y las medidas dejan de presentarse como calculadas

#### Scenario: Volver a lo calculado
- **WHEN** el usuario mueve el rectángulo o elige usar las medidas del plano después de escribirlas
- **THEN** la ficha vuelve a mostrar las calculadas

#### Scenario: Medidas que no cuadran
- **WHEN** el ancho por el largo de una estancia rectangular se aparta más de un 5 % de su superficie
- **THEN** la ficha muestra ambas superficies y pide revisarlas, sin impedir continuar

### Requirement: Puertas y ventanas
El sistema SHALL permitir añadir puertas y ventanas a las paredes de una estancia con medidas, y cambiar su pared, su posición y su ancho, o quitarlas.

#### Scenario: Añadir una puerta
- **WHEN** el usuario pulsa «Añadir puerta»
- **THEN** aparece una puerta de 0,80 m en una pared, en la lista y sobre el rectángulo si la estancia está marcada

#### Scenario: Mover sobre el plano
- **WHEN** el usuario arrastra una ventana por el borde del rectángulo
- **THEN** la ventana sigue el borde, puede pasar a otra pared y la lista se actualiza

#### Scenario: Sin rectángulo
- **WHEN** la estancia solo tiene medidas escritas a mano
- **THEN** el usuario coloca puertas y ventanas eligiendo en la lista la pared, según se ve en el plano, y la distancia a la esquina

#### Scenario: No cabe
- **WHEN** una puerta o ventana es más ancha que su pared o se solapa con otra
- **THEN** la ficha indica cuál es y qué ocurre, sin quitarla

### Requirement: Conservación de las medidas
El sistema SHALL conservar por separado las medidas, puertas y ventanas de cada estancia mientras la página esté abierta, sin enviarlas fuera del equipo del usuario.

#### Scenario: Volver a la ficha
- **WHEN** el usuario mide una estancia, vuelve al plano y abre otra vez su ficha
- **THEN** encuentra el rectángulo, las medidas, las puertas y las ventanas

#### Scenario: Plano nuevo o recarga
- **WHEN** el usuario lee otro plano o recarga la página
- **THEN** las medidas anteriores no se conservan

### Requirement: Medidas en la lista
El sistema SHALL mostrar en la lista el ancho y el largo de las estancias que ya los tienen.

#### Scenario: Estancia medida
- **WHEN** el usuario vuelve al plano tras medir una estancia
- **THEN** su fila muestra el ancho y el largo

#### Scenario: Estancia sin medir
- **WHEN** una estancia no tiene medidas
- **THEN** su fila no muestra ninguna y se puede seguir diseñando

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
