# identidad-visual

## ADDED Requirements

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
- **THEN** cambia de color sin moverse, sin cambiar de tamaño y sin efectos de onda ni sombra

#### Scenario: Sin conexión
- **WHEN** la app se usa sin conexión a internet
- **THEN** los controles se ven y funcionan igual, porque se sirven desde la propia app

## MODIFIED Requirements

### Requirement: Líneas y esquinas rectas
La interfaz SHALL separar y agrupar con líneas finas, espacio y tamaño de letra, con esquinas rectas y sin sombras ni tarjetas. Los círculos se reservan para los puntos de ajuste y las opciones excluyentes. Solo lo que flota sobre la página, como un popup o un modal, SHALL llevar fondo propio. Los popups SHALL tener además un color de fondo distinto del de la página y del de los nombres del plano, borde fino y esquinas redondeadas.

#### Scenario: Popup sobre el plano
- **WHEN** se abre el popup de una estancia
- **THEN** se distingue del dibujo, de la página y de los demás nombres por su fondo verde salvia, su borde fino y sus esquinas redondeadas, sin sombra, y todos sus textos se leen con claridad

#### Scenario: Medidas en la ficha
- **WHEN** el usuario ve las medidas de una estancia
- **THEN** aparecen en filas de nombre y valor separadas por líneas, y los valores se pueden corregir ahí mismo

#### Scenario: Acciones de distinta importancia
- **WHEN** una pantalla ofrece una acción principal y otras secundarias
- **THEN** la principal tiene fondo y las secundarias son texto subrayado
