# encargo-estancia Specification

## Purpose

Permite al usuario elegir la estancia que quiere diseñar y contar qué necesita y qué le gusta, como punto de partida de su diseño.

## Requirements

### Requirement: Ficha de la estancia
El sistema SHALL mostrar en la ficha el nombre, la superficie, el ancho y el largo si se conocen, y la zona del plano donde está rotulada la estancia elegida.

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

#### Scenario: Medidas en la cabecera
- **WHEN** el usuario corrige el ancho o el largo
- **THEN** la cabecera, junto a los m², muestra el nuevo valor al momento

#### Scenario: Nombre sobre el plano
- **WHEN** se conoce la zona que ocupa la estancia
- **THEN** su nombre aparece centrado en ella o, si tiene forma de L, en su parte más grande; si no se conoce, junto a su rótulo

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

#### Scenario: Saber cómo es un estilo
- **WHEN** el usuario señala o elige un estilo
- **THEN** lee su explicación debajo de la lista, sin que nada cambie de sitio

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
- **WHEN** el usuario pulsa «Estancias» en la ruta de navegación o «Volver al plano» en la ficha
- **THEN** ve el plano con el foco en el nombre de la estancia que estaba diseñando

#### Scenario: Botón Atrás del navegador
- **WHEN** el usuario pulsa Atrás en el navegador desde la ficha
- **THEN** vuelve al plano en lugar de salir de la app

### Requirement: Acceso al diseño desde el plano
El sistema SHALL abrir la ficha de una estancia al hacer clic en su nombre en el plano. En pantallas táctiles, el primer toque SHALL abrir su popup y el segundo, la ficha.

#### Scenario: Clic en el nombre
- **WHEN** el usuario hace clic con el ratón en «Dormitorio 1», o pulsa Intro con el foco en él
- **THEN** se abre la ficha de «Dormitorio 1»

#### Scenario: Pantalla táctil
- **WHEN** el usuario toca «Dormitorio 1» y, con su popup abierto, vuelve a tocar el nombre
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

### Requirement: Ficha a la vista
En una pantalla de escritorio, la ficha SHALL mostrar a la vez el plano, grande, y un panel con las medidas de la estancia y lo que se quiere para ella, sin tener que desplazar la página para rellenarlo. Si el contenido no cabe, la página SHALL poder desplazarse y el plano SHALL seguir a la vista.

#### Scenario: Pantalla de escritorio
- **WHEN** se abre la ficha en una ventana de al menos 1366 × 650 píxeles
- **THEN** el plano y el panel se ven enteros sin desplazar la página, también con el nombre más largo y la forma de L

#### Scenario: Muchos usos y un aviso
- **WHEN** en esa ventana la estancia ofrece diez usos y sus medidas llevan un aviso
- **THEN** la página puede desplazarse un poco, y el aviso y el plano se ven al abrirla

#### Scenario: Móvil
- **WHEN** se abre la ficha en un móvil
- **THEN** aparecen uno debajo de otro el plano, las medidas, lo que se quiere para la estancia y «Volver al plano», sin desbordar a los lados

### Requirement: Datos de la ficha en una columna
La ficha SHALL mostrar juntos, sin pestañas, las medidas de la estancia, en una franja compacta, y debajo el uso, el estilo y las notas. Si hay algo que revisar en las medidas, el aviso SHALL verse al abrir la ficha.

#### Scenario: Medidas conocidas
- **WHEN** se abre la ficha de una estancia medida
- **THEN** se ven a la vez su ancho y su largo, de dónde salen, y lo que se puede indicar para su diseño

#### Scenario: Medidas que faltan o no cuadran
- **WHEN** se abre la ficha de una estancia sin medidas o con algún aviso en ellas
- **THEN** se ve qué falta o qué revisar, sin tener que abrir nada

#### Scenario: Ajustar en el plano
- **WHEN** el usuario ajusta la estancia en el plano
- **THEN** ve cómo cambian el ancho y el largo mientras lo hace

### Requirement: Plano y configuración separados
La ficha SHALL mostrar el plano y la configuración de la estancia en dos tarjetas que se distingan a simple vista. El dibujo SHALL llenar el ancho de la suya en cualquier ventana, sin deformarse.

#### Scenario: Escritorio
- **WHEN** se abre la ficha en una pantalla de escritorio
- **THEN** las dos tarjetas están una al lado de la otra, con la misma altura

#### Scenario: Pantalla muy ancha
- **WHEN** la ventana es mucho más ancha que la estancia
- **THEN** se ve más plano a los lados, sin huecos entre el dibujo y el borde de su tarjeta mientras quede hoja que mostrar

#### Scenario: Cambiar el tamaño de la ventana
- **WHEN** el usuario cambia el tamaño de la ventana
- **THEN** el dibujo se vuelve a encuadrar y la estancia sigue entera a la vista

#### Scenario: Empezar a ajustar
- **WHEN** el usuario empieza a ajustar la estancia
- **THEN** la ayuda aparece debajo del dibujo, dentro de su tarjeta, y el dibujo no se mueve
