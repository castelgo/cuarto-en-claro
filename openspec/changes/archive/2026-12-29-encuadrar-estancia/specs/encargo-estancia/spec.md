# Spec Delta

## MODIFIED Requirements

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
