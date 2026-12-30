## ADDED Requirements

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
