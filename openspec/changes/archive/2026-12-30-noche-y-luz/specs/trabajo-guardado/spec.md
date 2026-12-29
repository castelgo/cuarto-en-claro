# Spec Delta

## ADDED Requirements

### Requirement: Confirmaciones
El sistema SHALL pedir las confirmaciones en un modal con el estilo de la app, que explique qué se pierde y nombre la acción en su botón. Mientras está abierto, el resto de la página MUST NOT poder usarse.

#### Scenario: Cancelar
- **WHEN** el usuario pulsa «Cancelar», la tecla Escape o fuera del modal
- **THEN** el modal se cierra, no cambia nada y el foco vuelve a donde estaba

#### Scenario: Confirmar el borrado
- **WHEN** el usuario pulsa «Borrar este plano»
- **THEN** el modal avisa de que no se puede deshacer y ofrece «Cancelar» y «Borrar plano», con el foco en «Cancelar»

#### Scenario: Uso con teclado y lector de pantalla
- **WHEN** se abre el modal
- **THEN** se anuncian su título y su explicación, y el foco no sale de él hasta que se cierra

#### Scenario: Pantalla pequeña
- **WHEN** la ventana mide 320 píxeles de ancho
- **THEN** el modal cabe entero, con su texto y sus dos botones
