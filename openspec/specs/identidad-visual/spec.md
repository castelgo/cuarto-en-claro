# identidad-visual Specification

## Purpose

Mantiene una imagen moderna, minimalista y reconocible en toda la app, de modo que el plano y sus estancias sean siempre lo protagonista.

## Requirements

### Requirement: Estilo minimalista
La interfaz SHALL usar fondos lisos y una sola tipografía, geométrica y con pocos tamaños muy distintos entre sí, y MUST NOT usar patrones decorativos de fondo.

#### Scenario: Portada
- **WHEN** el usuario abre la app
- **THEN** ve el logo y el nombre en una misma línea, una frase y el botón para elegir el plano sobre el vídeo de fondo, y ningún dibujo animado que parezca una carga

#### Scenario: Lectura en curso
- **WHEN** se está leyendo el primer plano
- **THEN** el vídeo se detiene y se oscurece, y aparece una planta cuyas habitaciones se encienden una a una

#### Scenario: Ficha
- **WHEN** el usuario abre la ficha de una estancia
- **THEN** su nombre es el texto más grande de la pantalla y se lee entero, también en móvil

### Requirement: Amarillo como luz
El sistema SHALL usar el amarillo como único color de acento, para representar la luz y lo que está activo. Los avisos usan un color propio.

#### Scenario: Estancia activa
- **WHEN** el usuario elige una estancia
- **THEN** su número en el plano y su barra en la lista se vuelven amarillos, y los de las demás no; el número no cambia de tamaño

#### Scenario: Estancia que se puede elegir
- **WHEN** el usuario pone el ratón sobre un número del plano sin elegir
- **THEN** la cifra y el borde del círculo se vuelven amarillos y el fondo sigue oscuro para distinguirlo de la estancia activa

#### Scenario: Opción elegida en la ficha
- **WHEN** el usuario elige un uso o un estilo
- **THEN** la opción se vuelve amarilla y muestra además una marca, para no depender solo del color, sin moverse ni cambiar de tamaño

#### Scenario: Estancia marcada en el plano
- **WHEN** el usuario marca una estancia con el rectángulo
- **THEN** la zona marcada se ve en amarillo translúcido, con el dibujo del plano legible debajo, y las puertas y ventanas se distinguen por su forma y no solo por su color

### Requirement: Logo
La app SHALL identificarse con un logo vectorial: una habitación en planta con forma de C y su puerta abierta como un cuarto de círculo amarillo.

#### Scenario: Uso en la app
- **WHEN** se muestra la portada o un plano leído
- **THEN** el logo aparece junto al nombre

#### Scenario: Tamaño mínimo
- **WHEN** el logo se muestra a 16 píxeles en la pestaña del navegador
- **THEN** se usa la versión con fondo propio y se distinguen la C y la puerta

### Requirement: Paleta
La interfaz SHALL usar un verde pino muy oscuro para textos, líneas y fondos oscuros, y un blanco verdoso para los fondos claros. Aparte de sus tonos intermedios y del vídeo de la portada, solo SHALL añadir el amarillo de acento y el color de los avisos.

#### Scenario: Pantallas de trabajo
- **WHEN** el usuario ve la lista de estancias o una ficha
- **THEN** el fondo es claro y los textos y las líneas son verde pino

#### Scenario: Plano leído
- **WHEN** se muestra un plano con fondo blanco
- **THEN** su fondo se confunde con el de la página, sin marco, y su dibujo se sigue leyendo

### Requirement: Portada con vídeo
La portada SHALL ocupar toda la ventana, con un vídeo de fondo sin sonido de una habitación vacía en la que entra la luz, en bucle y teñido de verde pino. El vídeo SHALL servirse desde la propia app, MUST NOT retrasar el uso de la portada y SHALL poder pausarse.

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
- **THEN** queda la imagen fija o el fondo verde pino, y la portada se usa igual

#### Scenario: Portada en móvil
- **WHEN** la ventana mide 320 píxeles de ancho
- **THEN** el nombre, los textos y los botones se leen sobre el vídeo sin solaparse ni desbordar a los lados

### Requirement: Líneas en lugar de cajas
La interfaz SHALL separar y agrupar con líneas finas, espacio y tamaño de letra, con esquinas rectas y sin sombras ni tarjetas. Los círculos se reservan para los números de las estancias, los puntos de ajuste y las opciones excluyentes.

#### Scenario: Lista de estancias
- **WHEN** el usuario ve la lista
- **THEN** cada estancia está separada por una línea cuyo tramo grueso representa su tamaño respecto a la mayor

#### Scenario: Medidas en la ficha
- **WHEN** el usuario ve las medidas de una estancia
- **THEN** aparecen en filas de nombre y valor separadas por líneas, y los valores se pueden corregir ahí mismo

#### Scenario: Acciones de distinta importancia
- **WHEN** una pantalla ofrece una acción principal y otras secundarias
- **THEN** la principal tiene fondo y las secundarias son texto subrayado

### Requirement: Legibilidad
Los textos SHALL tener un contraste mínimo de 4,5:1 con su fondo, y los controles y su foco, de 3:1. El amarillo MUST NOT usarse solo sobre un fondo claro: se acompaña de texto o borde verde pino.

#### Scenario: Elemento activo sobre fondo claro
- **WHEN** una opción o un número activo se muestra sobre el fondo claro o el plano
- **THEN** se distingue también por su borde, su marca o su cifra en verde pino

#### Scenario: Texto sobre el vídeo
- **WHEN** detrás de un texto de la portada pasa la zona más clara del vídeo
- **THEN** el texto mantiene el contraste mínimo

#### Scenario: Foco del teclado en la portada
- **WHEN** el usuario recorre la portada con el teclado
- **THEN** el contorno del foco se ve con claridad sobre el fondo oscuro
