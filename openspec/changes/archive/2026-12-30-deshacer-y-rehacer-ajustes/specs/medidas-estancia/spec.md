## ADDED Requirements

### Requirement: Deshacer y rehacer ajustes
Mientras el usuario ajusta una estancia en el plano, SHALL poder deshacer y rehacer, paso a paso, los cambios de su forma y sus medidas, con dos iconos junto a las demás herramientas o con el teclado. Un gesto completo MUST contar como un solo paso.

#### Scenario: Deshacer un arrastre
- **WHEN** el usuario arrastra un punto y pulsa deshacer
- **THEN** el contorno y las medidas vuelven de una vez a como estaban antes del arrastre

#### Scenario: Deshacer un recorte
- **WHEN** el usuario recorta o recupera una esquina y pulsa deshacer
- **THEN** la estancia vuelve a la forma anterior, con las medidas que tenía esa esquina

#### Scenario: Rehacer
- **WHEN** el usuario ha deshecho uno o varios pasos y pulsa rehacer
- **THEN** se recuperan en el mismo orden, hasta que haga un cambio nuevo

#### Scenario: Teclado
- **WHEN** el usuario pulsa Ctrl+Z, o Ctrl+Y o Ctrl+Mayús+Z, sin estar escribiendo en un campo
- **THEN** se deshace o se rehace un paso

#### Scenario: Nada que deshacer
- **WHEN** acaba de empezar el ajuste o ya se ha deshecho todo
- **THEN** el icono de deshacer se ve apagado y no hace nada

#### Scenario: Terminar el ajuste
- **WHEN** el usuario pulsa «Listo» y vuelve a ajustar más tarde
- **THEN** se conserva la forma que dejó y el historial empieza vacío
