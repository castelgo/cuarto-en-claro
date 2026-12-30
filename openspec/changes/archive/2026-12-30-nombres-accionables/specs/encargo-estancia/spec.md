# encargo-estancia

## MODIFIED Requirements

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
