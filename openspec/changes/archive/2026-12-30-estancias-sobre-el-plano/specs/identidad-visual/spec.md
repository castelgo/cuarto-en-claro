# identidad-visual

## ADDED Requirements

### Requirement: Líneas y esquinas rectas
La interfaz SHALL separar y agrupar con líneas finas, espacio y tamaño de letra, con esquinas rectas y sin sombras ni tarjetas. Los círculos se reservan para los puntos de ajuste y las opciones excluyentes. Solo lo que flota sobre la página, como un popup o un modal, SHALL llevar fondo y borde propios.

#### Scenario: Popup sobre el plano
- **WHEN** se abre el popup de una estancia
- **THEN** se distingue del dibujo por su fondo liso y su borde fino, sin sombra

#### Scenario: Medidas en la ficha
- **WHEN** el usuario ve las medidas de una estancia
- **THEN** aparecen en filas de nombre y valor separadas por líneas, y los valores se pueden corregir ahí mismo

#### Scenario: Acciones de distinta importancia
- **WHEN** una pantalla ofrece una acción principal y otras secundarias
- **THEN** la principal tiene fondo y las secundarias son texto subrayado

## MODIFIED Requirements

### Requirement: Amarillo como luz
El sistema SHALL usar el amarillo como único color de acento, para representar la luz y lo que está activo. Los avisos usan un color propio.

#### Scenario: Estancia activa
- **WHEN** está abierto el popup de una estancia
- **THEN** su nombre en el plano se vuelve amarillo con borde verde pino, y los demás no; no cambia de sitio ni de tamaño

#### Scenario: Estancia que se puede elegir
- **WHEN** ningún popup está abierto
- **THEN** los nombres del plano se ven en claro sobre verde pino, y el cursor indica que se pueden pulsar

#### Scenario: Opción elegida en la ficha
- **WHEN** el usuario elige un uso o un estilo
- **THEN** la opción se vuelve amarilla y muestra además una marca, para no depender solo del color, sin moverse ni cambiar de tamaño

#### Scenario: Estancia marcada en el plano
- **WHEN** el usuario marca una estancia con el rectángulo
- **THEN** la zona marcada se ve en amarillo translúcido, con el dibujo del plano legible debajo, y las puertas y ventanas se distinguen por su forma y no solo por su color

### Requirement: Paleta
La interfaz SHALL usar un verde pino muy oscuro para textos, líneas y fondos oscuros, y un blanco verdoso para los fondos claros. Aparte de sus tonos intermedios y del vídeo de la portada, solo SHALL añadir el amarillo de acento y el color de los avisos.

#### Scenario: Pantallas de trabajo
- **WHEN** el usuario ve la página de estancias o una ficha
- **THEN** el fondo es claro y los textos y las líneas son verde pino

#### Scenario: Plano leído
- **WHEN** se muestra un plano con fondo blanco
- **THEN** su fondo se confunde con el de la página, sin marco, y su dibujo se sigue leyendo

### Requirement: Legibilidad
Los textos SHALL tener un contraste mínimo de 4,5:1 con su fondo, y los controles y su foco, de 3:1. El amarillo MUST NOT usarse solo sobre un fondo claro: se acompaña de texto o borde verde pino.

#### Scenario: Elemento activo sobre fondo claro
- **WHEN** una opción o un nombre activo se muestra sobre el fondo claro o el plano
- **THEN** se distingue también por su borde, su marca o su texto en verde pino

#### Scenario: Texto sobre el vídeo
- **WHEN** detrás de un texto de la portada pasa la zona más clara del vídeo
- **THEN** el texto mantiene el contraste mínimo

#### Scenario: Foco del teclado en la portada
- **WHEN** el usuario recorre la portada con el teclado
- **THEN** el contorno del foco se ve con claridad sobre el fondo oscuro

## REMOVED Requirements

### Requirement: Líneas en lugar de cajas

**Reason**: la lista con barras de tamaño desaparece y aparece un elemento flotante.

**Migration**: la sustituye «Líneas y esquinas rectas».
