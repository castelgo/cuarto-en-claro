# Spec Delta

## MODIFIED Requirements

### Requirement: Amarillo como luz
El sistema SHALL usar el amarillo como único color de acento, para representar la luz y lo que está activo. Los avisos usan un color propio.

#### Scenario: Estancia activa
- **WHEN** el usuario elige una estancia
- **THEN** su número en el plano y su barra en la lista se vuelven amarillos, y los de las demás no; el número no cambia de tamaño

#### Scenario: Estancia que se puede elegir
- **WHEN** el usuario pone el ratón sobre un número del plano sin elegir
- **THEN** la cifra y el borde del círculo se vuelven amarillos y el fondo sigue oscuro para distinguirlo de la estancia activa

#### Scenario: Opción elegida en la ficha
- **WHEN** el usuario elige un uso o un estilo
- **THEN** la opción se vuelve amarilla y muestra además una marca, para no depender solo del color, sin moverse ni cambiar de tamaño

#### Scenario: Estancia marcada en el plano
- **WHEN** el usuario marca una estancia con el rectángulo
- **THEN** la zona marcada se ve en amarillo translúcido, con el dibujo del plano legible debajo, y las puertas y ventanas se distinguen por su forma y no solo por su color
