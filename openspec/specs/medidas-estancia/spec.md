# medidas-estancia Specification

## Purpose

Permite conocer el ancho y el largo aproximados de cada estancia, para saber qué cabe en ella.

## Requirements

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

### Requirement: Cálculo de ancho y largo
El sistema SHALL calcular el ancho y el largo de una estancia marcada con la escala que dan las cotas del plano. Si el plano no tiene cotas legibles, SHALL calcularlos con las proporciones de la forma marcada y la superficie. En ambos casos MUST indicar que son aproximados.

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
- **WHEN** el plano tiene cotas, pero ninguna de una estancia, y el usuario la marca en el plano
- **THEN** su ancho y su largo se calculan con la escala de las cotas, sin depender de su superficie ni de otras estancias marcadas

#### Scenario: Estancia en L sin cotas
- **WHEN** el plano no tiene cotas y el usuario ajusta la L a una estancia con superficie
- **THEN** el ancho y el largo máximos se calculan con la superficie de la L, sin necesitar otra estancia marcada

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

### Requirement: Medidas escritas a mano
El sistema SHALL permitir escribir el ancho y el largo, con o sin rectángulo, y dar prioridad a lo escrito sobre lo calculado.

#### Scenario: Corregir una medida
- **WHEN** el usuario escribe un ancho de 3,20 m
- **THEN** se conserva ese valor, el largo no cambia y las medidas dejan de presentarse como calculadas

#### Scenario: Volver a lo calculado
- **WHEN** el usuario mueve el rectángulo o elige usar las medidas del plano después de escribirlas
- **THEN** la ficha vuelve a mostrar las calculadas

#### Scenario: Medidas que no cuadran
- **WHEN** la superficie que dan las medidas de una estancia rectangular o en L se aparta más de un 5 % de su superficie
- **THEN** la ficha muestra ambas superficies y pide revisarlas, sin impedir continuar

#### Scenario: Corregir una estancia en L
- **WHEN** el usuario escribe otro ancho en una estancia en L
- **THEN** cambia el ancho máximo y el entrante conserva sus metros

### Requirement: Conservación de las medidas
El sistema SHALL conservar por separado las medidas de cada estancia en su navegador, sin enviarlas fuera del equipo del usuario.

#### Scenario: Volver a la ficha
- **WHEN** el usuario mide una estancia, vuelve al plano y abre otra vez su ficha
- **THEN** encuentra el rectángulo y las medidas

#### Scenario: Plano nuevo o recarga
- **WHEN** el usuario lee otro plano o recarga la página
- **THEN** al recargar, todo lo medido se conserva; al leer otro plano, no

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

### Requirement: Muros del dibujo
El sistema SHALL reconocer en el dibujo los muros y pilares con relleno oscuro o gris medio, sin IA ni envío de datos. La estancia marcada MUST NOT cubrirlos, y el entrante propuesto por las cotas SHALL acabar en la cara del muro más cercano.

#### Scenario: Pilar en una esquina
- **WHEN** el salón tiene un pilar en una esquina
- **THEN** la zona de la estancia rodea el pilar y no lo cubre, y su contorno sigue las caras del pilar

#### Scenario: Pared entre estancias
- **WHEN** las cotas y los m² sitúan el borde del entrante dentro de la pared que separa el salón del dormitorio 3
- **THEN** el entrante llega hasta la cara de la pared que da al salón y sus medidas lo reflejan

#### Scenario: Muros que no se reconocen
- **WHEN** los muros están dibujados solo con líneas o con un relleno claro
- **THEN** la estancia se muestra con la forma marcada y todo lo demás funciona igual

#### Scenario: Plano guardado antes
- **WHEN** el usuario abre un trabajo guardado sin los muros o con un análisis anterior
- **THEN** se analizan en la imagen guardada, sin perder lo que haya corregido

### Requirement: Estancias sin cotas deducidas de los muros
En un plano con cotas, el sistema SHALL proponer la forma de cada estancia sin cotas propias cuando haya una única, rectangular o en L, que rodee su rótulo, esté cerrada por muros con huecos de puerta y dé su superficie con un margen del 5 %. MUST indicar que procede de los muros y permitir corregirla.

#### Scenario: Distribuidor con recibidor
- **WHEN** el distribuidor de 6,85 m² no tiene cotas y sus muros forman un pasillo y un recibidor
- **THEN** aparece marcado en L con ambas partes, con su ancho y su largo, e indica que procede de los muros

#### Scenario: Forma dudosa
- **WHEN** ninguna forma da la superficie, o la dan varias distintas
- **THEN** no se propone ninguna y el usuario puede marcar la estancia en el plano

### Requirement: Medidas en el popup
El sistema SHALL mostrar en el popup de cada estancia su ancho y su largo, si los tiene.

#### Scenario: Estancia con medidas
- **WHEN** el usuario señala una estancia que ya tiene medidas
- **THEN** su popup muestra el ancho y el largo, e indica si tiene forma de L

#### Scenario: Estancia sin medidas
- **WHEN** una estancia no tiene medidas
- **THEN** su popup no muestra ninguna y se puede seguir diseñando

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

### Requirement: Rincones macizos detectados
El sistema SHALL reconocer como esquina que falta cada pilar o bloque macizo que ocupe un rincón de una estancia con su zona conocida y mida al menos 10 cm por lado. MUST NOT añadirlo si la superficie resultante se aparta más de un 5 % de la del plano.

#### Scenario: Dos esquinas en un dormitorio
- **WHEN** se lee el plano acotado y el dormitorio 1 tiene un paso junto al baño y un pilar arriba a la izquierda
- **THEN** aparece sin esas dos esquinas, con la segunda de unos 0,56 × 0,17 m, sin que el usuario haga nada

#### Scenario: Rincones sin pilar
- **WHEN** en los rincones de una estancia no hay ningún bloque macizo
- **THEN** no se le quita ninguna esquina por este motivo

#### Scenario: Trabajo guardado antes
- **WHEN** el usuario abre un trabajo guardado cuando solo se admitía una esquina
- **THEN** conserva la suya y se añaden las macizas, salvo en las estancias que haya corregido

### Requirement: Nombre de la forma
Junto al ancho y al largo, el sistema SHALL indicar «en L» solo si falta una única esquina que ocupe al menos un 5 % del rectángulo, y el número de esquinas que faltan si hay varias así de grandes.

#### Scenario: Pilar pequeño
- **WHEN** al dormitorio 3 solo le falta un pilar de 0,40 × 0,27 m en un rincón
- **THEN** se muestra «2,00 × 4,00 m», sin «en L»

#### Scenario: Paso y pilar
- **WHEN** al dormitorio 1 le faltan una esquina grande y un pilar pequeño
- **THEN** se muestra «en L»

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

### Requirement: Deshacer y rehacer ajustes
Mientras el usuario ajusta una estancia en el plano, SHALL poder deshacer y rehacer, paso a paso, los cambios de su forma y sus medidas, con dos iconos junto a las demás herramientas o con el teclado. Un gesto completo MUST contar como un solo paso.

#### Scenario: Deshacer un arrastre
- **WHEN** el usuario arrastra un punto y pulsa deshacer
- **THEN** el contorno y las medidas vuelven de una vez a como estaban antes del arrastre

#### Scenario: Deshacer un recorte
- **WHEN** el usuario recorta o recupera una esquina y pulsa deshacer
- **THEN** la estancia vuelve a la forma anterior, con las medidas que tenía esa esquina

#### Scenario: Rehacer
- **WHEN** el usuario ha deshecho uno o varios pasos y pulsa rehacer
- **THEN** se recuperan en el mismo orden, hasta que haga un cambio nuevo

#### Scenario: Teclado
- **WHEN** el usuario pulsa Ctrl+Z, o Ctrl+Y o Ctrl+Mayús+Z, sin estar escribiendo en un campo
- **THEN** se deshace o se rehace un paso

#### Scenario: Nada que deshacer
- **WHEN** acaba de empezar el ajuste o ya se ha deshecho todo
- **THEN** el icono de deshacer se ve apagado y no hace nada

#### Scenario: Terminar el ajuste
- **WHEN** el usuario pulsa «Listo» y vuelve a ajustar más tarde
- **THEN** se conserva la forma que dejó y el historial empieza vacío

### Requirement: Cotas de línea continua
En un PDF con texto, el sistema SHALL reconocer también las cotas cuyo número va encima o al lado de una línea continua, sean horizontales o verticales, y proponer con ellas las medidas de cada estancia.

#### Scenario: Estancia rectangular
- **WHEN** el salón tiene una cota continua de 5,20 m y otra de 3,70 m
- **THEN** su ficha lo muestra marcado en el plano con 5,20 × 3,70 m, según las cotas

#### Scenario: Estancia en L
- **WHEN** las cotas y los muros muestran que a una estancia le falta una esquina y sus m² lo confirman
- **THEN** se propone en L, con esa esquina recortada

#### Scenario: Esquina junto a una puerta
- **WHEN** las cotas dan menos m² de los que tiene un dormitorio y el resto es un hueco al lado de su puerta, cerrado por muros
- **THEN** se propone en L, con ese hueco incluido

#### Scenario: Estancia con una sola cota
- **WHEN** una estancia tiene una única cota y sus muros no la cierran
- **THEN** no se propone ninguna medida y se puede marcar en el plano

#### Scenario: Cadenas de cotas
- **WHEN** el plano tiene cotas exteriores en cadena, con espesores de muro de 0,10 m
- **THEN** ninguna estancia toma como medida un espesor ni una cota general

#### Scenario: Ancho de una puerta
- **WHEN** junto a una puerta hay un número sin línea de cota, como «0,82»
- **THEN** no se toma como medida de la estancia

### Requirement: Medidas escritas en el plano
Cuando el rótulo de una estancia o su fila del cuadro incluyen su ancho y su largo, y su producto da los m², el sistema SHALL proponerlos como sus medidas si no la conoce por las cotas o los muros. No sitúan la estancia: se puede marcar en el plano.

#### Scenario: Terraza con medidas
- **WHEN** la terraza se rotula «5,20 × 1,40 m · 7,28 m²»
- **THEN** su ficha muestra 5,20 × 1,40 m e indica que están escritas en el plano

#### Scenario: Medidas en el cuadro
- **WHEN** el paso no tiene dos cotas propias y el cuadro indica «4,60 × 1,00» y 4,60 m²
- **THEN** su ficha muestra 4,60 × 1,00 m

#### Scenario: Medidas que no dan su superficie
- **WHEN** el producto del ancho y el largo escritos no coincide con los m²
- **THEN** no se proponen
