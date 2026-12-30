## MODIFIED Requirements

### Requirement: Puertas y ventanas en la ficha
La ficha SHALL mostrar sobre el plano las puertas y ventanas de la estancia marcada, con un símbolo y un color distintos para cada tipo: azul las ventanas y teja las puertas. Una leyenda junto al dibujo SHALL explicarlos. El de una puerta abatible SHALL mostrar su hoja y su arco en el sentido en que abre. Los símbolos MUST NOT tapar los puntos de ajuste ni las herramientas.

#### Scenario: Dormitorio con baño
- **WHEN** el usuario abre «Dormitorio 1» en el plano acotado
- **THEN** ve su ventana, la puerta de entrada y la del baño 2

#### Scenario: Estancia sin marcar
- **WHEN** no se conoce la zona de la estancia en el plano
- **THEN** no se muestra ninguna hasta que el usuario la marque

#### Scenario: Ajustar la forma
- **WHEN** el usuario ajusta la estancia en el plano
- **THEN** los símbolos no se mueven de su muro ni se pueden pulsar hasta que termine

#### Scenario: Leyenda
- **WHEN** la estancia tiene puertas y ventanas
- **THEN** debajo del dibujo se ve el símbolo de cada tipo, con su color y su nombre, sin tapar el plano

#### Scenario: Leyenda de lo que hay
- **WHEN** la estancia solo tiene puertas, o no tiene ni puertas ni ventanas
- **THEN** la leyenda nombra solo las puertas, o no aparece

#### Scenario: Sin distinguir colores
- **WHEN** el usuario no distingue el azul del teja
- **THEN** reconoce cada tipo por su símbolo, que es el mismo en el plano y en la leyenda
