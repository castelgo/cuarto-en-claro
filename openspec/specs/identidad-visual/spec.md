# identidad-visual Specification

## Purpose

Mantiene una imagen moderna, minimalista y reconocible en toda la app, de modo que el plano y sus estancias sean siempre lo protagonista.

## Requirements

### Requirement: Estilo minimalista
La interfaz SHALL usar fondos lisos y claros y una sola tipografía, y MUST NOT usar patrones decorativos de fondo.

#### Scenario: Portada
- **WHEN** el usuario abre la app
- **THEN** ve sobre fondo blanco el logo, el nombre, una frase, el botón para elegir el plano y una planta de líneas finas con una habitación iluminada

#### Scenario: Lectura en curso
- **WHEN** se está leyendo el primer plano
- **THEN** las habitaciones de la planta de la portada se encienden una a una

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
