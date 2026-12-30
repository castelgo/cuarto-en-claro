## ADDED Requirements

### Requirement: Esquinas que faltan
Una estancia SHALL poder tener hasta cuatro esquinas que faltan, una por rincón. El plano MUST mostrarla sin cubrir ninguna, y su superficie SHALL calcularse sin ellas. El usuario SHALL poder añadirlas, corregir su ancho y su largo, cambiarlas de rincón y quitarlas.

#### Scenario: Mover en el plano
- **WHEN** el usuario mueve los lados o el vértice de una esquina que falta con el ratón, el dedo o las flechas del teclado
- **THEN** el contorno y sus medidas se actualizan al momento, sin mover las paredes exteriores ni las demás esquinas

#### Scenario: Esquina muy pequeña
- **WHEN** en pantalla no caben los puntos de los dos lados de una esquina
- **THEN** solo se muestra el del vértice, que ajusta ambos lados

#### Scenario: Escribir sus medidas
- **WHEN** el usuario escribe el ancho o el largo de una de las esquinas
- **THEN** se conserva ese valor y el plano, si la estancia está marcada, lo refleja

#### Scenario: Recortar un rincón
- **WHEN** el usuario pulsa el «+» de un rincón completo, o «Recortar otra esquina» en «Medidas»
- **THEN** aparece una esquina que falta en ese rincón, o en uno libre, lista para ajustarla

#### Scenario: Quitar una esquina
- **WHEN** el usuario quita una esquina de la lista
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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Estancias en L
**Reason**: pasa a ser un caso particular de «Esquinas que faltan», que admite varias.
**Migration**: las estancias en L guardadas se leen como una estancia con una esquina que falta.
