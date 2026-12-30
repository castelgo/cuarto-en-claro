## MODIFIED Requirements

### Requirement: Líneas y esquinas
La interfaz SHALL separar y agrupar con líneas finas, espacio y tamaño de letra, con esquinas rectas salvo en popups, modales, botones y nombres, y sin sombras ni tarjetas, salvo en los nombres accionables. Los círculos son solo para puntos de ajuste y opciones excluyentes. Solo lo que flota, como un popup o un modal, SHALL llevar fondo propio y esquinas redondeadas. Los popups SHALL tener además un color de fondo distinto del de la página y del de los nombres del plano, y borde fino.

#### Scenario: Popup sobre el plano
- **WHEN** se abre el popup de una estancia
- **THEN** se distingue del dibujo, de la página y de los demás nombres por su fondo arena, su borde fino y sus esquinas redondeadas, sin sombra, y todos sus textos se leen con claridad

#### Scenario: Medidas en la ficha
- **WHEN** el usuario ve las medidas de una estancia
- **THEN** cada valor lleva su nombre encima y una línea debajo, y se puede corregir ahí mismo

#### Scenario: Acciones de distinta importancia
- **WHEN** una pantalla ofrece una acción principal y otras secundarias
- **THEN** la principal tiene fondo y las secundarias son texto subrayado o, si actúan sobre el plano, iconos claros agrupados en una pastilla nogal encima de él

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
- **THEN** la zona marcada se ve en verde pistacho translúcido, con el dibujo del plano legible debajo
