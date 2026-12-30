## ADDED Requirements

### Requirement: Tarjetas
La interfaz SHALL usar tarjetas solo para separar zonas de distinta función en una misma pantalla, sin sombras y sin anidarlas. Su fondo SHALL distinguir para qué sirve cada una.

#### Scenario: Tarjetas de la ficha
- **WHEN** el usuario ve la ficha de una estancia
- **THEN** el plano va en una tarjeta de fondo lino con borde fino y la configuración en otra de un tono algo más oscuro, ambas con las esquinas redondeadas

## MODIFIED Requirements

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

### Requirement: Paleta
La interfaz SHALL usar un marrón nogal muy oscuro para textos, líneas y fondos oscuros, y un tono lino muy claro para los fondos claros. Aparte de sus tonos intermedios y del vídeo de la portada, solo SHALL añadir el verde pistacho de acento, el color de los avisos y, únicamente sobre el plano y en su leyenda, un azul para las ventanas y un teja para las puertas.

#### Scenario: Pantallas de trabajo
- **WHEN** el usuario ve la página de estancias o una ficha
- **THEN** el fondo es claro y los textos y las líneas son de color nogal

#### Scenario: Plano leído
- **WHEN** se muestra un plano con fondo blanco
- **THEN** su fondo toma el color de la página y su dibujo se sigue leyendo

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
