# identidad-visual

## RENAMED Requirements

- FROM: `### Requirement: Amarillo como luz`
- TO: `### Requirement: Pistacho para lo activo`
- FROM: `### Requirement: Líneas y esquinas rectas`
- TO: `### Requirement: Líneas y esquinas`

## ADDED Requirements

### Requirement: Botones redondeados
Los botones con fondo SHALL tener las esquinas redondeadas en todas las pantallas, con un radio menor que el de los popups; los nombres del plano, los campos y los avisos las conservan rectas.

#### Scenario: Botón con fondo
- **WHEN** el usuario ve un botón con fondo, como «Elegir plano» o «Diseñar»
- **THEN** tiene las esquinas redondeadas, y las conserva al señalarlo, al pulsarlo y al recibir el foco

## MODIFIED Requirements

### Requirement: Pistacho para lo activo
El sistema SHALL usar el verde pistacho como único color de acento, para representar la luz y lo que está activo. Los avisos usan un color propio.

#### Scenario: Estancia activa
- **WHEN** está abierto el popup de una estancia
- **THEN** su nombre en el plano se vuelve verde pistacho con borde nogal, y los demás no; no cambia de sitio ni de tamaño

#### Scenario: Estancia que se puede elegir
- **WHEN** ningún popup está abierto
- **THEN** los nombres del plano se ven en claro sobre nogal, y el cursor indica que se pueden pulsar

#### Scenario: Opción elegida en la ficha
- **WHEN** el usuario elige un uso o un estilo
- **THEN** la opción se vuelve verde pistacho y muestra además una marca, para no depender solo del color, sin moverse ni cambiar de tamaño

#### Scenario: Estancia marcada en el plano
- **WHEN** el usuario marca una estancia con el rectángulo
- **THEN** la zona marcada se ve en verde pistacho translúcido, con el dibujo del plano legible debajo, y las puertas y ventanas se distinguen por su forma y no solo por su color

### Requirement: Logo
La app SHALL identificarse con un logo vectorial: una habitación en planta con forma de C y su puerta abierta como un cuarto de círculo verde pistacho.

#### Scenario: Uso en la app
- **WHEN** se muestra la portada o un plano leído
- **THEN** el logo aparece junto al nombre

#### Scenario: Tamaño mínimo
- **WHEN** el logo se muestra a 16 píxeles en la pestaña del navegador
- **THEN** se usa la versión con fondo propio y se distinguen la C y la puerta

### Requirement: Paleta
La interfaz SHALL usar un marrón nogal muy oscuro para textos, líneas y fondos oscuros, y un tono lino muy claro para los fondos claros. Aparte de sus tonos intermedios y del vídeo de la portada, solo SHALL añadir el verde pistacho de acento y el color de los avisos.

#### Scenario: Pantallas de trabajo
- **WHEN** el usuario ve la página de estancias o una ficha
- **THEN** el fondo es claro y los textos y las líneas son de color nogal

#### Scenario: Plano leído
- **WHEN** se muestra un plano con fondo blanco
- **THEN** su fondo se confunde con el de la página, sin marco, y su dibujo se sigue leyendo

### Requirement: Portada con vídeo
La portada SHALL ocupar toda la ventana, con un vídeo de fondo sin sonido de una habitación vacía en la que entra la luz, en bucle y teñido de nogal. El vídeo SHALL servirse desde la propia app, MUST NOT retrasar el uso de la portada y SHALL poder pausarse.

#### Scenario: Abrir la app
- **WHEN** se muestra la portada
- **THEN** el nombre y los botones se pueden usar desde el primer momento, sobre una imagen fija hasta que el vídeo empieza

#### Scenario: Pausar
- **WHEN** el usuario pulsa «Pausar vídeo»
- **THEN** el fondo se queda quieto y el botón permite reproducirlo de nuevo

#### Scenario: Movimiento reducido
- **WHEN** el equipo tiene activada la preferencia de reducir el movimiento
- **THEN** se ve la imagen fija y el vídeo solo se reproduce si el usuario lo pide

#### Scenario: El vídeo no se puede reproducir
- **WHEN** el navegador impide que arranque solo o no puede cargarlo
- **THEN** queda la imagen fija o el fondo nogal, y la portada se usa igual

#### Scenario: Portada en móvil
- **WHEN** la ventana mide 320 píxeles de ancho
- **THEN** el nombre, los textos y los botones se leen sobre el vídeo sin solaparse ni desbordar a los lados

### Requirement: Legibilidad
Los textos SHALL tener un contraste mínimo de 4,5:1 con su fondo, y los controles y su foco, de 3:1. El verde pistacho MUST NOT usarse solo sobre un fondo claro: se acompaña de texto o borde nogal.

#### Scenario: Elemento activo sobre fondo claro
- **WHEN** una opción o un nombre activo se muestra sobre el fondo claro o el plano
- **THEN** se distingue también por su borde, su marca o su texto en nogal

#### Scenario: Texto sobre el vídeo
- **WHEN** detrás de un texto de la portada pasa la zona más clara del vídeo
- **THEN** el texto mantiene el contraste mínimo

#### Scenario: Foco del teclado en la portada
- **WHEN** el usuario recorre la portada con el teclado
- **THEN** el contorno del foco se ve con claridad sobre el fondo oscuro

### Requirement: Líneas y esquinas
La interfaz SHALL separar y agrupar con líneas finas, espacio y tamaño de letra, con esquinas rectas salvo en popups, modales y botones, y sin sombras ni tarjetas. Los círculos se reservan para los puntos de ajuste y las opciones excluyentes. Solo lo que flota sobre la página, como un popup o un modal, SHALL llevar fondo propio y esquinas redondeadas. Los popups SHALL tener además un color de fondo distinto del de la página y del de los nombres del plano, y borde fino.

#### Scenario: Popup sobre el plano
- **WHEN** se abre el popup de una estancia
- **THEN** se distingue del dibujo, de la página y de los demás nombres por su fondo arena, su borde fino y sus esquinas redondeadas, sin sombra, y todos sus textos se leen con claridad

#### Scenario: Medidas en la ficha
- **WHEN** el usuario ve las medidas de una estancia
- **THEN** aparecen en filas de nombre y valor separadas por líneas, y los valores se pueden corregir ahí mismo

#### Scenario: Acciones de distinta importancia
- **WHEN** una pantalla ofrece una acción principal y otras secundarias
- **THEN** la principal tiene fondo y las secundarias son texto subrayado
