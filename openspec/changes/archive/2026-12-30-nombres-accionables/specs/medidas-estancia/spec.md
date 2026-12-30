# medidas-estancia

## MODIFIED Requirements

### Requirement: Marcar la estancia en el plano
El sistema SHALL permitir ajustar un rectángulo sobre el plano hasta que coincida con las paredes interiores de la estancia, con ratón, con el dedo o con el teclado.

#### Scenario: Empezar a marcar
- **WHEN** el usuario pulsa «Marcar en el plano» en la ficha de una estancia detectada
- **THEN** aparece un rectángulo alrededor de su rótulo, con lados y esquinas que se pueden mover

#### Scenario: Ajustar con el teclado
- **WHEN** el usuario lleva el foco a un lado del rectángulo y pulsa las flechas
- **THEN** ese lado se mueve poco a poco

#### Scenario: Estancia mayor que la zona ampliada
- **WHEN** la estancia no cabe en la zona visible del plano
- **THEN** el usuario puede alejar la vista hasta ver el plano completo y seguir ajustando

#### Scenario: Estancia sin posición
- **WHEN** la estancia no está señalada en el plano
- **THEN** el rectángulo aparece en el centro del plano y se puede llevar a su sitio
