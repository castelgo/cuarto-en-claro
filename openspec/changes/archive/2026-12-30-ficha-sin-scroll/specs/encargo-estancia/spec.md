## ADDED Requirements

### Requirement: Ficha a la vista
En una pantalla de escritorio, la ficha SHALL mostrar a la vez el plano, grande, y un panel con lo que se quiere para la estancia o sus medidas, sin tener que desplazar la página para rellenarlo. Si el contenido no cabe, la página SHALL poder desplazarse y el plano SHALL seguir a la vista.

#### Scenario: Pantalla de escritorio
- **WHEN** se abre la ficha en una ventana de al menos 1366 × 650 píxeles
- **THEN** el plano y el panel se ven enteros sin desplazar la página, también con el nombre más largo y la forma de L

#### Scenario: Móvil
- **WHEN** se abre la ficha en un móvil
- **THEN** aparecen uno debajo de otro el plano, las pestañas con su contenido y «Volver al plano», sin desbordar a los lados

### Requirement: Pestañas de la ficha
La ficha SHALL repartir sus datos en dos pestañas, «Tu idea», con el uso, el estilo y las notas, y «Medidas», cuyo título SHALL llevar una señal si hay algo que revisar. Cambiar de pestaña MUST NOT perder nada de lo indicado.

#### Scenario: Medidas conocidas
- **WHEN** se abre la ficha de una estancia cuyas medidas cuadran
- **THEN** se ve «Tu idea», y el ancho y el largo se leen en la cabecera

#### Scenario: Medidas que faltan o no cuadran
- **WHEN** se abre la ficha de una estancia sin medidas o con algún aviso en ellas
- **THEN** se ve «Medidas»; si hay un aviso, su título lleva además una señal

#### Scenario: Ajustar en el plano
- **WHEN** el usuario empieza a ajustar la estancia en el plano
- **THEN** se abre «Medidas», donde se ve cómo cambian

#### Scenario: Teclado
- **WHEN** el usuario lleva el foco a las pestañas y pulsa las flechas
- **THEN** cambia de una a otra

## MODIFIED Requirements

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

### Requirement: Vuelta al plano
El sistema SHALL permitir volver de la ficha al plano sin perder las correcciones de las estancias ni lo indicado.

#### Scenario: Volver con la acción de la ficha
- **WHEN** el usuario pulsa «Estancias» en la ruta de navegación o «Volver al plano» en la ficha
- **THEN** ve el plano con el foco en el nombre de la estancia que estaba diseñando

#### Scenario: Botón Atrás del navegador
- **WHEN** el usuario pulsa Atrás en el navegador desde la ficha
- **THEN** vuelve al plano en lugar de salir de la app

## REMOVED Requirements

### Requirement: Alcance visible
**Reason**: el usuario ha decidido quitar de la ficha el aviso de que la app todavía no genera el diseño, para dejarla más limpia.
**Migration**: ninguna; lo indicado se sigue guardando igual.
