# lectura-plano

## ADDED Requirements

### Requirement: Nombres sobre el plano
El sistema SHALL mostrar cada estancia en el plano con su nombre, junto a su rótulo y sin tapar los de otras estancias. Las que no tienen posición SHALL aparecer aparte, junto al plano, y funcionar igual.

#### Scenario: Plano leído
- **WHEN** se detectan las estancias de un plano
- **THEN** cada una se identifica por su nombre, sin números, y todos se leen sin solaparse

#### Scenario: Nombre largo en una estancia pequeña
- **WHEN** el nombre no cabe en una línea en el espacio de su estancia
- **THEN** se parte en varias líneas

#### Scenario: Estancia sin nombre
- **WHEN** una estancia no tiene nombre
- **THEN** se muestra «Sin nombre» y se puede abrir para ponérselo

#### Scenario: Estancia sin posición
- **WHEN** hay estancias añadidas a mano o leídas solo del cuadro de superficies
- **THEN** sus nombres aparecen junto al plano, bajo «Sin situar en el plano»

### Requirement: Datos de la estancia en un popup
El sistema SHALL mostrar los datos de una estancia en un popup al señalar su nombre: nombre y superficie, que se pueden corregir, rótulo original, medidas y lo indicado para su diseño. SHALL haber un solo popup abierto como máximo, siempre entero dentro de la ventana.

#### Scenario: Pasar el ratón
- **WHEN** el usuario pone el ratón sobre «Salón-comedor-cocina»
- **THEN** ve 23,00 m², «En el plano: EMC» y «4,39 × 6,20 m, en L», y el nombre se destaca sin moverse ni cambiar de tamaño

#### Scenario: Entrar en el popup
- **WHEN** el usuario lleva el ratón del nombre al popup
- **THEN** el popup sigue abierto y se pueden usar sus campos y botones

#### Scenario: Corregir un dato
- **WHEN** el usuario está escribiendo en un campo del popup y el ratón sale de él
- **THEN** el popup sigue abierto hasta que termina, pulsa fuera o pulsa Escape

#### Scenario: Pantalla táctil
- **WHEN** el usuario toca un nombre
- **THEN** se abre su popup, con la acción «Diseñar», y se cierra al tocar fuera

#### Scenario: Teclado
- **WHEN** el foco llega a un nombre
- **THEN** se abre su popup, el tabulador entra en sus campos y Escape lo cierra y devuelve el foco al nombre

### Requirement: Plano encuadrado en la vivienda
La página de estancias SHALL mostrar el plano tan grande como permita la ventana, encuadrado en la vivienda y entero en la altura de la ventana cuando la pantalla es ancha. SHALL permitir ver la hoja completa.

#### Scenario: Hoja con márgenes y textos
- **WHEN** la vivienda ocupa solo una parte de la hoja
- **THEN** se ve la vivienda ampliada, con todas sus estancias situadas, incluidas las exteriores

#### Scenario: Ver la hoja completa
- **WHEN** el usuario pulsa «Ver hoja completa»
- **THEN** ve el plano tal como lo eligió y puede volver al encuadre

#### Scenario: Vivienda no reconocida
- **WHEN** no se reconocen los muros
- **THEN** se muestra la hoja completa

## MODIFIED Requirements

### Requirement: Corrección manual
El sistema SHALL permitir cambiar el nombre y la superficie de cada estancia, quitarla y añadir otras.

#### Scenario: Superficie corregida
- **WHEN** el usuario cambia la superficie de una estancia
- **THEN** la suma y su contraste se actualizan

#### Scenario: Estancia añadida
- **WHEN** el usuario añade una estancia
- **THEN** aparece bajo «Sin situar en el plano», con su popup abierto y el nombre listo para escribir, y cuenta como interior

#### Scenario: Estancia quitada
- **WHEN** el usuario pulsa «Quitar» en el popup y lo confirma
- **THEN** la estancia desaparece del plano y de la suma

### Requirement: Contraste con la superficie útil
El sistema SHALL sumar por separado las estancias interiores y las exteriores, y comparar el resultado con la superficie útil declarada, si aparece en el plano.

#### Scenario: Suma coincidente
- **WHEN** las estancias interiores suman 64,70 m² y el plano declara 64,70 m² útiles
- **THEN** el sistema indica que coinciden

#### Scenario: Falta una estancia
- **WHEN** la suma no coincide con la superficie declarada
- **THEN** el sistema muestra ambas cifras y pide revisar las estancias

#### Scenario: Plano sin superficie útil
- **WHEN** el plano no declara superficie útil
- **THEN** se muestra la suma sin ningún contraste

## REMOVED Requirements

### Requirement: Relación entre plano y lista

**Reason**: ya no hay lista: los nombres y los datos están en el plano.

**Migration**: la sustituyen «Nombres sobre el plano» y «Datos de la estancia en un popup».
