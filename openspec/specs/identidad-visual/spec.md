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

### Requirement: Pistacho para lo activo
El sistema SHALL usar el verde pistacho como único color de acento, para representar la luz y lo que está activo. Los avisos usan un color propio, y las puertas y ventanas del plano, los de su leyenda.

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
- **THEN** la zona marcada se ve en verde pistacho translúcido, con el dibujo del plano legible debajo

### Requirement: Logo
La app SHALL identificarse con un logo vectorial: una habitación en planta con forma de C y su puerta abierta como un cuarto de círculo verde pistacho.

#### Scenario: Uso en la app
- **WHEN** se muestra la portada o un plano leído
- **THEN** el logo aparece junto al nombre

#### Scenario: Tamaño mínimo
- **WHEN** el logo se muestra a 16 píxeles en la pestaña del navegador
- **THEN** se usa la versión con fondo propio y se distinguen la C y la puerta

### Requirement: Paleta
La interfaz SHALL usar un marrón nogal muy oscuro para textos, líneas y fondos oscuros, y un tono lino muy claro para los fondos claros. Aparte de sus tonos intermedios y del vídeo de la portada, solo SHALL añadir el verde pistacho de acento, el color de los avisos y, únicamente sobre el plano y en su leyenda, un azul para las ventanas y un teja para las puertas.

#### Scenario: Pantallas de trabajo
- **WHEN** el usuario ve la página de estancias o una ficha
- **THEN** el fondo es claro y los textos y las líneas son de color nogal

#### Scenario: Plano leído
- **WHEN** se muestra un plano con fondo blanco
- **THEN** su fondo toma el color de la página y su dibujo se sigue leyendo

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
La interfaz SHALL separar y agrupar con líneas finas, espacio y tamaño de letra, con esquinas rectas salvo en popups, modales, tarjetas, botones y nombres, y sin sombras, salvo en los nombres accionables. Los círculos son solo para puntos de ajuste y opciones excluyentes. Aparte de las tarjetas, solo lo que flota, como un popup o un modal, SHALL llevar fondo propio y esquinas redondeadas.

#### Scenario: Popup sobre el plano
- **WHEN** se abre el popup de una estancia
- **THEN** se distingue del dibujo, de la página y de los demás nombres por su fondo arena, su borde fino y sus esquinas redondeadas, sin sombra, y todos sus textos se leen con claridad

#### Scenario: Medidas en la ficha
- **WHEN** el usuario ve las medidas de una estancia
- **THEN** cada valor lleva su nombre al lado y una línea debajo, y se puede corregir ahí mismo

#### Scenario: Acciones de distinta importancia
- **WHEN** una pantalla ofrece una acción principal y otras secundarias
- **THEN** la principal tiene fondo y las secundarias son texto subrayado o, si actúan sobre el plano, iconos claros agrupados en una pastilla nogal encima de él

### Requirement: Controles coherentes
La interfaz SHALL usar los mismos controles en todas las pantallas, con el aspecto propio de la app y no el de la biblioteca con la que estén hechos. Cada control SHALL mostrar sus estados: normal, señalado, con foco, activo y desactivado.

#### Scenario: Misma acción en dos pantallas
- **WHEN** el usuario ve un botón principal, un campo o un aviso en dos pantallas distintas
- **THEN** tienen el mismo aspecto y responden igual

#### Scenario: Uso con teclado
- **WHEN** el usuario recorre una pantalla con el tabulador
- **THEN** cada control recibe un foco visible y se maneja con las teclas habituales de su tipo

#### Scenario: Pulsar un control
- **WHEN** el usuario pulsa un botón o una opción
- **THEN** cambia de color sin moverse, sin cambiar de tamaño y sin efectos de onda ni sombra; solo los nombres que llevan al diseño tienen relieve y se hunden

#### Scenario: Sin conexión
- **WHEN** la app se usa sin conexión a internet
- **THEN** los controles se ven y funcionan igual, porque se sirven desde la propia app

### Requirement: Botones redondeados
Los botones con fondo SHALL tener las esquinas redondeadas en todas las pantallas, con un radio menor que el de los popups; los campos y los avisos las conservan rectas.

#### Scenario: Botón con fondo
- **WHEN** el usuario ve un botón con fondo, como «Elegir plano» o «Volver al plano»
- **THEN** tiene las esquinas redondeadas, y las conserva al señalarlo, al pulsarlo y al recibir el foco

### Requirement: Nombres accionables
Los nombres de las estancias que llevan al diseño SHALL parecer botones: esquinas redondeadas, una flecha tras el texto y relieve de tecla, con luz arriba, canto abajo y una sombra corta. Al señalarlos SHALL cambiar de color y mostrar un aro claro que los separe de la estancia iluminada, sin moverse ni cambiar de tamaño.

#### Scenario: En reposo
- **WHEN** el usuario ve el plano sin señalar nada
- **THEN** cada nombre lleva su flecha, también en móvil, y se lee entero sin solaparse con otros

#### Scenario: Dibujo detrás de un nombre
- **WHEN** un nombre sin señalar tapa parte del plano
- **THEN** su fondo, algo transparente, deja ver lo que hay detrás, y el texto mantiene el contraste mínimo; al señalarlo, el fondo es opaco

#### Scenario: Señalado
- **WHEN** el usuario señala un nombre con el ratón o llega a él con el teclado
- **THEN** el nombre, su flecha y su aro cambian a la vez con una transición breve, y el foco del teclado se sigue distinguiendo

#### Scenario: Pulsado
- **WHEN** el usuario mantiene pulsado un nombre
- **THEN** se hunde como una tecla y recupera su altura al soltarlo

#### Scenario: Nombre que no lleva a ningún sitio
- **WHEN** el nombre se muestra en la ficha, sobre el plano ampliado
- **THEN** tiene las esquinas redondeadas pero no lleva flecha ni relieve

### Requirement: Tarjetas
La interfaz SHALL usar tarjetas solo para separar zonas de distinta función en una misma pantalla, sin sombras y sin anidarlas. Su fondo SHALL distinguir para qué sirve cada una.

#### Scenario: Tarjetas de la ficha
- **WHEN** el usuario ve la ficha de una estancia
- **THEN** el plano va en una tarjeta de fondo lino con borde fino y la configuración en otra de un tono algo más oscuro, ambas con las esquinas redondeadas
