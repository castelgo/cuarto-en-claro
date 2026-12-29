# Spec Delta

## MODIFIED Requirements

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
