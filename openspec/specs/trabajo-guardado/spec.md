# trabajo-guardado Specification

## Purpose

Evita que el usuario pierda su plano y lo que ha hecho con él al recargar o cerrar la página, sin cuentas y sin que los datos salgan de su equipo.

## Requirements

### Requirement: Guardado automático
El sistema SHALL guardar en el navegador del usuario el plano leído, las estancias corregidas, los encargos y las medidas a medida que cambian, sin pedirle nada ni enviarlos fuera de su equipo.

#### Scenario: Recarga en la ficha
- **WHEN** el usuario mide «Dormitorio 2», elige un estilo y recarga la página
- **THEN** vuelve a la ficha de «Dormitorio 2» con las medidas y el estilo, sin leer otra vez el plano

#### Scenario: Volver otro día
- **WHEN** el usuario cierra el navegador y abre la app más tarde
- **THEN** encuentra la lista de estancias de su plano tal como la dejó

#### Scenario: Recarga inmediata
- **WHEN** el usuario escribe una nota y recarga justo después
- **THEN** la nota se conserva

### Requirement: Un solo trabajo
El sistema SHALL conservar un único plano y MUST pedir confirmación antes de sustituirlo si el usuario ha hecho cambios en él.

#### Scenario: Sustituir un plano con cambios
- **WHEN** el usuario elige o suelta otro plano después de corregir, medir o indicar algo
- **THEN** el sistema avisa de que se perderá ese trabajo y solo continúa si lo confirma

#### Scenario: Plano sin cambios
- **WHEN** el usuario elige otro plano sin haber cambiado nada del anterior
- **THEN** se sustituye sin preguntar

#### Scenario: El plano nuevo no se puede leer
- **WHEN** el usuario confirma el cambio y el archivo nuevo no se puede leer
- **THEN** se conservan el plano y el trabajo anteriores

### Requirement: Borrado del trabajo
El sistema SHALL permitir borrar de su navegador el plano y todo lo guardado, tras confirmarlo.

#### Scenario: Borrar
- **WHEN** el usuario pulsa «Borrar este plano» en el inicio y lo confirma
- **THEN** no queda nada guardado y la app muestra el inicio sin ningún plano, también al recargar

### Requirement: Guardado no disponible
El sistema SHALL seguir funcionando si el navegador no permite guardar, y MUST avisar de que el trabajo se perderá al cerrar o recargar.

#### Scenario: Navegador sin espacio o sin permiso
- **WHEN** no se puede guardar un cambio
- **THEN** aparece un aviso y el usuario puede continuar

#### Scenario: Datos guardados que no se pueden usar
- **WHEN** lo guardado está incompleto o es de una versión de la app que ya no es compatible
- **THEN** la app muestra el inicio y explica que no ha podido recuperar el trabajo anterior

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
