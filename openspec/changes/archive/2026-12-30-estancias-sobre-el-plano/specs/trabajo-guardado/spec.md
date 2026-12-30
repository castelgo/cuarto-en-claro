# trabajo-guardado

## MODIFIED Requirements

### Requirement: Guardado automático
El sistema SHALL guardar en el navegador del usuario el plano leído, las estancias corregidas, los encargos y las medidas a medida que cambian, sin pedirle nada ni enviarlos fuera de su equipo.

#### Scenario: Recarga en la ficha
- **WHEN** el usuario mide «Dormitorio 2», elige un estilo y recarga la página
- **THEN** vuelve a la ficha de «Dormitorio 2» con las medidas y el estilo, sin leer otra vez el plano

#### Scenario: Volver otro día
- **WHEN** el usuario cierra el navegador y abre la app más tarde
- **THEN** encuentra las estancias de su plano tal como las dejó

#### Scenario: Recarga inmediata
- **WHEN** el usuario escribe una nota y recarga justo después
- **THEN** la nota se conserva
