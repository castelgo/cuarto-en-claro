# identidad-visual

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Botones redondeados
Los botones con fondo SHALL tener las esquinas redondeadas en todas las pantallas, con un radio menor que el de los popups; los campos y los avisos las conservan rectas.

#### Scenario: Botón con fondo
- **WHEN** el usuario ve un botón con fondo, como «Elegir plano» o «Volver al plano»
- **THEN** tiene las esquinas redondeadas, y las conserva al señalarlo, al pulsarlo y al recibir el foco

### Requirement: Líneas y esquinas
La interfaz SHALL separar y agrupar con líneas finas, espacio y tamaño de letra, con esquinas rectas salvo en popups, modales, botones y nombres, y sin sombras ni tarjetas, salvo en los nombres accionables. Los círculos son solo para puntos de ajuste y opciones excluyentes. Solo lo que flota, como un popup o un modal, SHALL llevar fondo propio y esquinas redondeadas. Los popups SHALL tener además un color de fondo distinto del de la página y del de los nombres del plano, y borde fino.

#### Scenario: Popup sobre el plano
- **WHEN** se abre el popup de una estancia
- **THEN** se distingue del dibujo, de la página y de los demás nombres por su fondo arena, su borde fino y sus esquinas redondeadas, sin sombra, y todos sus textos se leen con claridad

#### Scenario: Medidas en la ficha
- **WHEN** el usuario ve las medidas de una estancia
- **THEN** aparecen en filas de nombre y valor separadas por líneas, y los valores se pueden corregir ahí mismo

#### Scenario: Acciones de distinta importancia
- **WHEN** una pantalla ofrece una acción principal y otras secundarias
- **THEN** la principal tiene fondo y las secundarias son texto subrayado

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
