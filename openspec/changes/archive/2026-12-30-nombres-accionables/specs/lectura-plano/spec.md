# lectura-plano

## REMOVED Requirements

### Requirement: Corrección manual
**Reason**: las estancias ya no se pueden quitar ni añadir; el resto pasa a «Corregir los datos leídos».
**Migration**: ninguna; los trabajos guardados se abren igual.

## ADDED Requirements

### Requirement: Corregir los datos leídos
El sistema SHALL permitir cambiar el nombre y la superficie de cada estancia leída del plano. No ofrece añadir ni quitar estancias.

#### Scenario: Superficie corregida
- **WHEN** el usuario cambia la superficie de una estancia
- **THEN** la suma y su contraste se actualizan

### Requirement: Estancia iluminada
Al señalar el nombre de una estancia, el sistema SHALL iluminar su zona en el plano si la conoce, con su forma y sin tapar el dibujo.

#### Scenario: Estancia con zona conocida
- **WHEN** el usuario señala «Dormitorio 2» con el ratón, el foco o el dedo
- **THEN** su habitación se colorea en el plano, y deja de estarlo al cerrarse su popup

#### Scenario: Estancia en L
- **WHEN** el usuario señala una estancia en L
- **THEN** se ilumina la L, sin la esquina que no le pertenece

#### Scenario: Zona desconocida
- **WHEN** no se conoce la zona de la estancia o no está situada en el plano
- **THEN** solo se destaca su nombre

## MODIFIED Requirements

### Requirement: Datos de la estancia en un popup
El sistema SHALL mostrar los datos de una estancia en un popup al señalar su nombre: nombre y superficie, que se pueden corregir, medidas y lo indicado para su diseño. El popup no lleva botones de acción. SHALL haber un solo popup abierto como máximo, siempre entero dentro de la ventana.

#### Scenario: Pasar el ratón
- **WHEN** el usuario pone el ratón sobre «Salón-comedor-cocina»
- **THEN** ve 23,00 m² y «4,39 × 6,20 m, en L», y el nombre se destaca sin moverse ni cambiar de tamaño

#### Scenario: Entrar en el popup
- **WHEN** el usuario lleva el ratón del nombre al popup
- **THEN** el popup sigue abierto y se pueden usar sus campos

#### Scenario: Corregir un dato
- **WHEN** el usuario está escribiendo en un campo del popup y el ratón sale de él
- **THEN** el popup sigue abierto hasta que termina, pulsa fuera o pulsa Escape

#### Scenario: Pantalla táctil
- **WHEN** el usuario toca un nombre
- **THEN** se abre su popup, que indica que al tocar de nuevo el nombre se va al diseño, y se cierra al tocar fuera

#### Scenario: Teclado
- **WHEN** el foco llega a un nombre
- **THEN** se abre su popup, el tabulador entra en sus campos y Escape lo cierra y devuelve el foco al nombre

### Requirement: Detección de estancias
El sistema SHALL detectar las estancias rotuladas con su superficie y señalar cada una en su posición del plano.

#### Scenario: PDF con texto
- **WHEN** el PDF rotula «H1» sobre «11.50 m2»
- **THEN** aparece «Dormitorio 1» con 11,50 m², se conserva el rótulo original y se señala sobre el plano

#### Scenario: Foto o PDF escaneado
- **WHEN** el plano no contiene texto seleccionable
- **THEN** el sistema reconoce el texto de la imagen y pide al usuario que revise el resultado

#### Scenario: Plano de CAD con letras dibujadas
- **WHEN** el PDF dibuja los rótulos con líneas finas, en varias líneas y entre cotas y muebles
- **THEN** el sistema aísla los rótulos, los lee uno a uno y no confunde las cotas con superficies

#### Scenario: Cifra confundida con una letra
- **WHEN** en una imagen se lee «HS» y ya se han detectado H1 y H2
- **THEN** la estancia se llama «Dormitorio 3» y se conserva a la vista el texto leído

#### Scenario: Cifra que no encaja en la serie
- **WHEN** en una imagen se lee «HS» y no se ha detectado H2
- **THEN** la estancia se llama «Dormitorio», sin inventar un número

#### Scenario: Rótulo ilegible
- **WHEN** se lee una superficie en una imagen pero no se entiende su rótulo
- **THEN** la estancia aparece como «Sin identificar» para que el usuario le ponga nombre

#### Scenario: PDF de varias páginas
- **WHEN** el PDF tiene varias páginas con texto
- **THEN** se usa, entre las 30 primeras, la página en la que se detectan más estancias

#### Scenario: PDF escaneado de varias páginas
- **WHEN** no se detectan estancias en el texto de ninguna página
- **THEN** se reconoce la imagen de la primera página

#### Scenario: Sin estancias
- **WHEN** no se reconoce ninguna estancia
- **THEN** el sistema lo explica y propone probar con otro archivo

### Requirement: Nombres sobre el plano
El sistema SHALL mostrar cada estancia en el plano con su nombre, centrado en ella y sin tapar los de otras. Si no conoce su zona, lo muestra junto a su rótulo. Las que no tienen posición SHALL aparecer aparte, junto al plano, y funcionar igual.

#### Scenario: Plano leído
- **WHEN** se detectan las estancias de un plano
- **THEN** cada una se identifica por su nombre, sin números, y todos se leen sin solaparse

#### Scenario: Estancia en L
- **WHEN** la estancia tiene forma de L
- **THEN** su nombre va en el centro de su parte más grande, siempre dentro de ella

#### Scenario: Nombre largo en una estancia pequeña
- **WHEN** el nombre no cabe en una línea en el espacio de su estancia
- **THEN** se parte en varias líneas

#### Scenario: Estancia sin nombre
- **WHEN** una estancia no tiene nombre
- **THEN** se muestra «Sin nombre» y se puede abrir para ponérselo

#### Scenario: Estancia sin posición
- **WHEN** hay estancias leídas solo del cuadro de superficies
- **THEN** sus nombres aparecen junto al plano, bajo «Sin situar en el plano»
