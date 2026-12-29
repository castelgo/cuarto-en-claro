# Spec Delta

## MODIFIED Requirements

### Requirement: Conservación de las medidas
El sistema SHALL conservar por separado las medidas, puertas y ventanas de cada estancia en su navegador, sin enviarlas fuera del equipo del usuario.

#### Scenario: Volver a la ficha
- **WHEN** el usuario mide una estancia, vuelve al plano y abre otra vez su ficha
- **THEN** encuentra el rectángulo, las medidas, las puertas y las ventanas

#### Scenario: Plano nuevo o recarga
- **WHEN** el usuario lee otro plano o recarga la página
- **THEN** al recargar, todo lo medido se conserva; al leer otro plano, no
