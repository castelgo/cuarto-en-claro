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
- **THEN** el sistema lo explica y permite añadirlas a mano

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
- **THEN** el sistema muestra ambas cifras y pide revisar la lista

#### Scenario: Plano sin superficie útil
- **WHEN** el plano no declara superficie útil
- **THEN** se muestra la suma sin ningún contraste

### Requirement: Corrección manual
El sistema SHALL permitir cambiar el nombre y la superficie de cada estancia, quitarla y añadir otras.

#### Scenario: Superficie corregida
- **WHEN** el usuario cambia la superficie de una estancia
- **THEN** la suma y su contraste se actualizan

#### Scenario: Estancia añadida
- **WHEN** el usuario añade una estancia
- **THEN** aparece en la lista con el nombre listo para escribir, cuenta como interior y no se señala en el plano

### Requirement: Relación entre plano y lista
El sistema SHALL identificar cada estancia con el mismo número en el plano y en la lista, y mostrar su tamaño en proporción a la mayor.

#### Scenario: Señalar una estancia
- **WHEN** el usuario elige una estancia en el plano o en la lista
- **THEN** se destaca en ambos sitios

#### Scenario: Pasar el ratón por un número del plano
- **WHEN** el usuario pone el ratón sobre el número de una estancia sin elegir
- **THEN** el número cambia de color sin moverse ni cambiar de tamaño, y el cursor indica que se puede pulsar, sin cambiar la estancia elegida

#### Scenario: Cambio de superficie
- **WHEN** el usuario corrige una superficie
- **THEN** la barra que representa su tamaño se actualiza

### Requirement: Uso accesible
El sistema SHALL poder usarse solo con teclado y en pantallas de móvil, y MUST respetar la preferencia de reducir el movimiento.

#### Scenario: Movimiento reducido
- **WHEN** el equipo tiene activada la preferencia de reducir el movimiento
- **THEN** la app no muestra animaciones
