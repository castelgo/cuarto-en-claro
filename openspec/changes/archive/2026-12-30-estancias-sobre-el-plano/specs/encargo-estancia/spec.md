# encargo-estancia

## ADDED Requirements

### Requirement: Acceso al diseño desde el plano
El sistema SHALL abrir la ficha de una estancia al hacer clic en su nombre en el plano, y ofrecer además la acción «Diseñar» en su popup.

#### Scenario: Clic en el nombre
- **WHEN** el usuario hace clic con el ratón en «Dormitorio 1», o pulsa Intro con el foco en él
- **THEN** se abre la ficha de «Dormitorio 1»

#### Scenario: Pantalla táctil
- **WHEN** el usuario toca «Dormitorio 1» y después «Diseñar» en su popup
- **THEN** se abre la ficha de «Dormitorio 1»

#### Scenario: Faltan datos
- **WHEN** el usuario quiere diseñar una estancia sin nombre o sin una superficie mayor que cero
- **THEN** no se abre la ficha: el popup explica qué dato falta y el foco pasa a ese campo

### Requirement: Resumen en el popup
El sistema SHALL mostrar en el popup de cada estancia un resumen de lo que se ha indicado para ella.

#### Scenario: Estancia con encargo
- **WHEN** el usuario vuelve al plano tras elegir uso o estilo
- **THEN** el popup de la estancia muestra esas elecciones en un resumen breve

#### Scenario: Estancia sin encargo
- **WHEN** no se ha indicado nada para una estancia
- **THEN** su popup no muestra ningún resumen

## MODIFIED Requirements

### Requirement: Ficha de la estancia
El sistema SHALL mostrar en la ficha el nombre, la superficie y la zona del plano donde está rotulada la estancia elegida.

#### Scenario: Estancia señalada en el plano
- **WHEN** se abre la ficha de una estancia detectada en el plano
- **THEN** se ve ampliada la zona de alrededor de su rótulo, con el nombre de la estancia

#### Scenario: Estancia grande o plano sin márgenes
- **WHEN** la estancia es grande respecto al plano, como un salón-comedor-cocina
- **THEN** la vista se aleja lo necesario para que la estancia se vea entera, hasta mostrar el plano completo si hace falta

#### Scenario: Altura de la ventana
- **WHEN** se abre la ficha en una pantalla ancha
- **THEN** la vista del plano cabe entera en la altura de la ventana

#### Scenario: Estancia añadida a mano
- **WHEN** se abre la ficha de una estancia que no está señalada en el plano
- **THEN** se ve el plano completo y se indica que no se conoce su posición

### Requirement: Vuelta al plano
El sistema SHALL permitir volver de la ficha al plano sin perder las correcciones de las estancias ni lo indicado.

#### Scenario: Volver con la acción de la ficha
- **WHEN** el usuario pulsa «Estancias» en la ruta de navegación o «Volver al plano» al final de la ficha
- **THEN** ve el plano con el foco en el nombre de la estancia que estaba diseñando

#### Scenario: Botón Atrás del navegador
- **WHEN** el usuario pulsa Atrás en el navegador desde la ficha
- **THEN** vuelve al plano en lugar de salir de la app

## REMOVED Requirements

### Requirement: Elección de la estancia que se quiere diseñar

**Reason**: se elige en el plano, ya no en una lista.

**Migration**: la sustituye «Acceso al diseño desde el plano».

### Requirement: Resumen en la lista

**Reason**: ya no hay lista.

**Migration**: lo sustituye «Resumen en el popup».
