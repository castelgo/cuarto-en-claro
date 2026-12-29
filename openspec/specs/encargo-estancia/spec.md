# encargo-estancia Specification

## Purpose

Permite al usuario elegir la estancia que quiere diseñar y contar qué necesita y qué le gusta, como punto de partida de su diseño.

## Requirements

### Requirement: Elección de la estancia que se quiere diseñar
El sistema SHALL ofrecer en cada estancia de la lista una acción visible para diseñarla, sin depender de que el ratón esté encima.

#### Scenario: Elegir desde la lista
- **WHEN** el usuario pulsa «Diseñar» en la fila de «Dormitorio 1»
- **THEN** se abre la ficha de «Dormitorio 1»

#### Scenario: Elegir a partir del plano
- **WHEN** el usuario pulsa el número de una estancia en el plano
- **THEN** su fila se destaca y queda a la vista con su acción «Diseñar», sin abrir todavía la ficha

#### Scenario: Faltan datos
- **WHEN** el usuario pulsa «Diseñar» en una estancia sin nombre o sin una superficie mayor que cero
- **THEN** el sistema no abre la ficha, explica qué dato falta y lleva al usuario a ese campo

### Requirement: Ficha de la estancia
El sistema SHALL mostrar en la ficha el nombre, la superficie y la zona del plano donde está rotulada la estancia elegida.

#### Scenario: Estancia señalada en el plano
- **WHEN** se abre la ficha de una estancia detectada en el plano
- **THEN** se ve ampliada la zona de alrededor de su rótulo, con el número de la estancia

#### Scenario: Estancia grande o plano sin márgenes
- **WHEN** la estancia es grande respecto al plano, como un salón-comedor-cocina
- **THEN** la vista se aleja lo necesario para que la estancia se vea entera, hasta mostrar el plano completo si hace falta

#### Scenario: Altura de la ventana
- **WHEN** se abre la ficha en una pantalla ancha
- **THEN** la vista del plano cabe entera en la altura de la ventana

#### Scenario: Estancia añadida a mano
- **WHEN** se abre la ficha de una estancia que no está señalada en el plano
- **THEN** se ve el plano completo y se indica que no se conoce su posición

### Requirement: Uso de la estancia
El sistema SHALL proponer usos adecuados al tipo de estancia y permitir elegir ninguno, uno o varios.

#### Scenario: Dormitorio
- **WHEN** se abre la ficha de «Dormitorio 1»
- **THEN** se ofrecen usos propios de un dormitorio, como pareja, infantil, invitados o zona de trabajo

#### Scenario: Estancia que combina funciones
- **WHEN** se abre la ficha de «Salón-comedor-cocina»
- **THEN** se ofrecen los usos de salón, comedor y cocina, sin repetir ninguno

#### Scenario: Tipo desconocido
- **WHEN** el nombre de la estancia no corresponde a ningún tipo conocido
- **THEN** se ofrecen usos generales

### Requirement: Estilo
El sistema SHALL ofrecer varios estilos de interiorismo, cada uno explicado con palabras sencillas, y permitir elegir uno como máximo.

#### Scenario: Elegir un estilo
- **WHEN** el usuario elige «Nórdico» y después «Mediterráneo»
- **THEN** solo queda elegido «Mediterráneo»

#### Scenario: Sin preferencia
- **WHEN** el usuario no sabe qué estilo quiere
- **THEN** puede elegir «Aún no lo sé»

### Requirement: Notas
El sistema SHALL permitir añadir un texto libre opcional de hasta 500 caracteres.

#### Scenario: Necesidades propias
- **WHEN** el usuario escribe «Tenemos dos gatos y queremos conservar la cómoda»
- **THEN** el texto se conserva con el resto de lo indicado para esa estancia

#### Scenario: Límite alcanzado
- **WHEN** el texto llega a 500 caracteres
- **THEN** no se admiten más y se muestra que se ha alcanzado el límite

### Requirement: Conservación del encargo
El sistema SHALL conservar por separado lo indicado para cada estancia en su navegador, sin pedir al usuario que lo guarde ni enviarlo fuera de su equipo.

#### Scenario: Volver a la ficha
- **WHEN** el usuario indica el uso y el estilo de «Dormitorio 1», vuelve al plano y abre otra vez su ficha
- **THEN** encuentra lo que había indicado

#### Scenario: Dos estancias
- **WHEN** el usuario elige estilos distintos para dos estancias
- **THEN** cada una conserva el suyo

#### Scenario: Cambio de nombre
- **WHEN** el usuario cambia el nombre de una estancia que ya tiene encargo
- **THEN** conserva todo lo indicado, incluidos los usos que no correspondan al nuevo nombre, y puede quitarlos

#### Scenario: Plano nuevo o recarga
- **WHEN** el usuario lee otro plano o recarga la página
- **THEN** al recargar, todo lo indicado se conserva; al leer otro plano, no

### Requirement: Vuelta al plano
El sistema SHALL permitir volver de la ficha al plano sin perder las correcciones de las estancias ni lo indicado.

#### Scenario: Volver con la acción de la ficha
- **WHEN** el usuario pulsa «Estancias» en la ruta de navegación o «Volver al plano» al final de la ficha
- **THEN** ve el plano y la lista, con la estancia que estaba diseñando destacada

#### Scenario: Botón Atrás del navegador
- **WHEN** el usuario pulsa Atrás en el navegador desde la ficha
- **THEN** vuelve al plano en lugar de salir de la app

### Requirement: Resumen en la lista
El sistema SHALL mostrar en la fila de cada estancia un resumen de lo que se ha indicado para ella.

#### Scenario: Estancia con encargo
- **WHEN** el usuario vuelve al plano tras elegir uso o estilo
- **THEN** la fila muestra esas elecciones en un resumen breve

#### Scenario: Estancia sin encargo
- **WHEN** no se ha indicado nada para una estancia
- **THEN** su fila no muestra ningún resumen

### Requirement: Alcance visible
Mientras la app no genere diseños, la ficha MUST indicarlo con claridad.

#### Scenario: Qué ocurre con lo indicado
- **WHEN** el usuario abre una ficha
- **THEN** lee que la app recoge lo que quiere para la estancia y que todavía no genera el diseño
