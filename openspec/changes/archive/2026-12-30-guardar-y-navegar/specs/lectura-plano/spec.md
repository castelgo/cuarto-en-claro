# Spec Delta

## MODIFIED Requirements

### Requirement: Proceso local
El sistema MUST analizar el plano en el equipo del usuario, sin enviarlo a servicios externos ni usar IA generativa.

#### Scenario: Sin conexión a internet
- **WHEN** se analiza un plano con la app abierta y sin conexión a internet
- **THEN** la detección funciona igual

#### Scenario: Recarga de la página
- **WHEN** el usuario recarga la página
- **THEN** el plano y las correcciones se conservan en su navegador, sin haberse enviado a ningún sitio
