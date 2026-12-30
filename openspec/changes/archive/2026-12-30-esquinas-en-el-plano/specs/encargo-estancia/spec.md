## ADDED Requirements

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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Pestañas de la ficha
**Reason**: sin la lista de esquinas, «Medidas» son solo dos campos y no justifican una pestaña.
**Migration**: lo sustituye «Datos de la ficha en una columna».
