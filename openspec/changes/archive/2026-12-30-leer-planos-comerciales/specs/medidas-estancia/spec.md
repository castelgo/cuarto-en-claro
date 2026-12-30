## ADDED Requirements

### Requirement: Cotas de línea continua
En un PDF con texto, el sistema SHALL reconocer también las cotas cuyo número va encima o al lado de una línea continua, sean horizontales o verticales, y proponer con ellas las medidas de cada estancia.

#### Scenario: Estancia rectangular
- **WHEN** el salón tiene una cota continua de 5,20 m y otra de 3,70 m
- **THEN** su ficha lo muestra marcado en el plano con 5,20 × 3,70 m, según las cotas

#### Scenario: Estancia en L
- **WHEN** las cotas y los muros muestran que a una estancia le falta una esquina y sus m² lo confirman
- **THEN** se propone en L, con esa esquina recortada

#### Scenario: Esquina junto a una puerta
- **WHEN** las cotas dan menos m² de los que tiene un dormitorio y el resto es un hueco al lado de su puerta, cerrado por muros
- **THEN** se propone en L, con ese hueco incluido

#### Scenario: Estancia con una sola cota
- **WHEN** una estancia tiene una única cota y sus muros no la cierran
- **THEN** no se propone ninguna medida y se puede marcar en el plano

#### Scenario: Cadenas de cotas
- **WHEN** el plano tiene cotas exteriores en cadena, con espesores de muro de 0,10 m
- **THEN** ninguna estancia toma como medida un espesor ni una cota general

#### Scenario: Ancho de una puerta
- **WHEN** junto a una puerta hay un número sin línea de cota, como «0,82»
- **THEN** no se toma como medida de la estancia

### Requirement: Medidas escritas en el plano
Cuando el rótulo de una estancia o su fila del cuadro incluyen su ancho y su largo, y su producto da los m², el sistema SHALL proponerlos como sus medidas si no la conoce por las cotas o los muros. No sitúan la estancia: se puede marcar en el plano.

#### Scenario: Terraza con medidas
- **WHEN** la terraza se rotula «5,20 × 1,40 m · 7,28 m²»
- **THEN** su ficha muestra 5,20 × 1,40 m e indica que están escritas en el plano

#### Scenario: Medidas en el cuadro
- **WHEN** el paso no tiene dos cotas propias y el cuadro indica «4,60 × 1,00» y 4,60 m²
- **THEN** su ficha muestra 4,60 × 1,00 m

#### Scenario: Medidas que no dan su superficie
- **WHEN** el producto del ancho y el largo escritos no coincide con los m²
- **THEN** no se proponen
