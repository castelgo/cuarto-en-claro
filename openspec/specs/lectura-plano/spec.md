# lectura-plano Specification

## Purpose

Convierte el plano de una vivienda en una lista de estancias con su superficie, sin coste ni envío de datos, que el usuario puede revisar y corregir.

## Requirements

### Requirement: Elección del plano
El sistema SHALL aceptar un plano en PDF, JPG, PNG o WebP y MUST rechazar cualquier otro formato con un mensaje que indique cuáles se admiten.

#### Scenario: Plano válido
- **WHEN** el usuario elige el PDF de la promotora
- **THEN** el sistema muestra el plano y sus estancias

#### Scenario: Formato no admitido
- **WHEN** el usuario elige un archivo de texto
- **THEN** el sistema explica qué formatos se admiten y conserva el plano anterior

#### Scenario: Arrastrar el archivo
- **WHEN** el usuario suelta un plano en cualquier punto de la página
- **THEN** el sistema lo lee igual que si lo hubiera elegido con el botón

#### Scenario: Archivo ilegible
- **WHEN** el archivo está dañado o el PDF tiene contraseña
- **THEN** el sistema explica el motivo y conserva el plano anterior

#### Scenario: Lectura en curso
- **WHEN** el sistema está leyendo un plano
- **THEN** lo indica y no acepta otro archivo hasta terminar

### Requirement: Proceso local
El sistema MUST analizar el plano en el equipo del usuario, sin enviarlo a servicios externos ni usar IA generativa.

#### Scenario: Sin conexión a internet
- **WHEN** se analiza un plano con la app abierta y sin conexión a internet
- **THEN** la detección funciona igual

#### Scenario: Recarga de la página
- **WHEN** el usuario recarga la página
- **THEN** el plano y las correcciones se conservan en su navegador, sin haberse enviado a ningún sitio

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

### Requirement: Exclusión de totales
El sistema MUST distinguir las superficies totales y los cuadros resumen de las estancias.

#### Scenario: Cuadro de superficies
- **WHEN** el plano incluye un cuadro con superficie útil, construida y terraza además de los rótulos
- **THEN** esas filas no se añaden como estancias

#### Scenario: Estancias solo en el cuadro
- **WHEN** el dibujo no está rotulado y el cuadro enumera las estancias
- **THEN** se toman las estancias del cuadro y se descartan las filas de totales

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

### Requirement: Uso accesible
El sistema SHALL poder usarse solo con teclado y en pantallas de móvil, y MUST respetar la preferencia de reducir el movimiento.

#### Scenario: Movimiento reducido
- **WHEN** el equipo tiene activada la preferencia de reducir el movimiento
- **THEN** la app no muestra animaciones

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

### Requirement: Rótulos de otros planos
El sistema SHALL leer una sola vez los textos repetidos en el mismo sitio, SHALL unir los rótulos de varias líneas y MUST NOT mezclar con ellos las cotas cercanas. SHALL mostrar el nombre que da el plano, con mayúscula solo al principio, y traducir únicamente siglas, abreviaturas y otros idiomas.

#### Scenario: Nombre en dos líneas
- **WHEN** el plano rotula «DORMITORIO», debajo «PRINCIPAL» y debajo «11,47 m²»
- **THEN** aparece «Dormitorio principal» con 11,47 m²

#### Scenario: Letras con contorno
- **WHEN** el PDF escribe cada rótulo dos veces en el mismo sitio
- **THEN** cada estancia aparece una vez y con su nombre correcto

#### Scenario: Cota junto al rótulo
- **WHEN** la cota «3,70» queda pegada a «SALÓN-COMEDOR»
- **THEN** la estancia se llama «Salón-comedor» y conserva los m² de su rótulo

#### Scenario: Medidas en el rótulo
- **WHEN** el plano rotula «TERRAZA» y debajo «5,20 × 1,40 m · 7,28 m²»
- **THEN** aparece «Terraza», exterior, con 7,28 m²

#### Scenario: Armario
- **WHEN** el plano rotula «ARM. 1,62 m²»
- **THEN** aparece «Armario» con 1,62 m² y se suma a la superficie interior

### Requirement: Estancias numeradas
Cuando el dibujo identifica las estancias con un número y el cuadro de superficies da el nombre de cada uno, el sistema SHALL usar ese nombre y señalar la estancia donde está su número.

#### Scenario: Número y cuadro
- **WHEN** el dibujo tiene «03» sobre «12,16 m²» y el cuadro dice «03 Cocina, 12,16 m²»
- **THEN** aparece «Cocina» con 12,16 m² en ese sitio del plano

#### Scenario: Número que no está en el cuadro
- **WHEN** un número del dibujo no coincide con ninguna fila del cuadro
- **THEN** no da nombre a ninguna estancia
